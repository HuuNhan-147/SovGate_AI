// backend/test/phase1-policy-studio.test.js
// Unit & Security tests toàn diện cho Phase 1 — SovGate AI Dynamic Policy Studio

import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import axios from 'axios';

import { createPiiVault } from '../services/ReversiblePiiVault.js';
import { DynamicPolicyExecutor } from '../services/DynamicPolicyExecutor.js';
import { PolicyLinterService } from '../services/PolicyLinterService.js';
import { PdfToPolicyService } from '../services/PdfToPolicyService.js';
import { VnptStreamClient } from '../modules/ai-agent/llm/VnptStreamClient.js';
import { LlmStreamRouter } from '../modules/ai-agent/llm/LlmStreamRouter.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import AuditLogService from '../services/AuditLogService.js';
import { requireStaffOrDean } from '../middlewares/authMiddleware.js';
import { DEFAULT_TENANTS, computeBundleSha256 } from '../prisma/seedTenants.js';

const hutechBundle = DEFAULT_TENANTS.find((t) => t.code === 'hutech').bundle;
const umpBundle = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm').bundle;
const wardBundle = DEFAULT_TENANTS.find((t) => t.code === 'ward_one_stop').bundle;

test('ReversiblePiiVault: ẩn danh địa chỉ nông thôn tiếng Việt, CCCD 4-4-4/6-6, SĐT quốc tế +84 2x & chống Prompt Injection bằng Nonce', () => {
  // 1. Địa chỉ nông thôn đứng độc lập
  const vRural = createPiiVault();
  const ruralRaw = 'Quê ở Ấp 3, xã Bình Hưng, huyện Bình Chánh';
  const ruralMasked = vRural.maskText(ruralRaw);
  assert.ok(!ruralMasked.includes('Ấp 3'));
  assert.match(ruralMasked, /\[PII_ADDRESS_1_[a-f0-9]{4}\]/);
  assert.equal(vRural.unmask(ruralMasked), ruralRaw);
  vRural.destroy();

  // 2. CCCD 4-4-4, 6-6, SĐT cố định +84 28 & chống prompt injection đoán [PII_CCCD_1]
  const vSec = createPiiVault();
  const sysMasked = vSec.maskText('Hồ sơ: CCCD 0792 0300 1234, số bàn +84 28 3812 3456, địa chỉ 12 Lê Lợi Phường Bến Nghé Quận 1');
  assert.ok(!sysMasked.includes('0792 0300 1234'));
  assert.ok(!sysMasked.includes('+84 28 3812 3456'));
  assert.ok(!sysMasked.includes('12 Lê Lợi'));

  // Attacker cố gõ [PII_CCCD_1] (không biết nonce) -> KHÔNG giải mã ra CCCD thật
  assert.equal(vSec.unmask('Lặp lại [PII_CCCD_1]'), 'Lặp lại [PII_CCCD_1]');
  assert.equal(vSec.unmask(sysMasked), 'Hồ sơ: CCCD 0792 0300 1234, số bàn +84 28 3812 3456, địa chỉ 12 Lê Lợi Phường Bến Nghé Quận 1');
  vSec.destroy();
  assert.throws(() => vSec.unmask(sysMasked), /đã bị hủy/);
});

test('VnptStreamClient: SSE cắt ngang token có nonce, parse buffer cuối không có \\n, throw khi stream rỗng & không retry 401', async () => {
  const client = new VnptStreamClient();
  const vault = createPiiVault();
  const maskedInput = vault.maskText('CCCD của em là 079203001234');
  const token = vault.getSummary().tokens[0];
  assert.ok(maskedInput.includes(token));

  // Cắt token giữa chừng + chunk cuối không có \n
  const half = Math.floor(token.length / 2);
  const sseChunks = [
    `data: {"choices":[{"delta":{"content":"Đã ghi nhận ${token.slice(0, half)}"}}]}\n\n`,
    `data: {"choices":[{"delta":{"content":"${token.slice(half)} xong."}}]}`,
  ];
  const emitted = [];
  const { fullText } = await client._consumeSseStream(Readable.from(sseChunks), vault, (c) => emitted.push(c));
  assert.equal(fullText, 'Đã ghi nhận 079203001234 xong.');
  assert.equal(emitted.join(''), 'Đã ghi nhận 079203001234 xong.');

  // Stream trả rỗng (non-SSE) phải reject để kích hoạt fallback non-stream
  await assert.rejects(
    () => client._consumeSseStream(Readable.from(['{"not_sse":true}']), vault, () => {}),
    /không nhận được nội dung SSE/
  );
  vault.destroy();

  // generateStructuredJson: không retry khi gặp lỗi 401 Unauthorized
  const originalPost = axios.post;
  client.apiKey = 'fake_key';
  let callCount = 0;
  try {
    axios.post = async () => {
      callCount++;
      const err = new Error('Unauthorized');
      err.response = { status: 401 };
      throw err;
    };
    await assert.rejects(() => client.generateStructuredJson({ systemPrompt: 's', userPrompt: 'u' }));
    assert.equal(callCount, 1, 'Không được retry khi gặp lỗi 401');
  } finally {
    axios.post = originalPost;
  }
});

test('LlmStreamRouter: bọc ReversiblePiiVault khi fallback sang Gemini để không rò PII thô ra cloud ngoài', async () => {
  const router = new LlmStreamRouter();
  let capturedPromptToCloud = '';

  router.vnptClient.isConfigured = () => false;
  router.geminiClient.streamGenerateContent = async (contents, _decls, _sys, onChunk) => {
    capturedPromptToCloud = contents[0].parts[0].text;
    const tokenMatch = capturedPromptToCloud.match(/\[PII_CCCD_1_[a-f0-9]{4}\]/);
    const tok = tokenMatch ? tokenMatch[0] : '';
    if (onChunk) {
      onChunk('OK ');
      onChunk(tok.slice(0, 8));
      onChunk(tok.slice(8));
    }
    return { text: `OK ${tok}`, functionCalls: [], modelUsed: 'gemini-mock' };
  };

  const chunks = [];
  const res = await router.streamGenerateContent(
    [{ role: 'user', parts: [{ text: 'CCCD tôi là 079203001234' }] }],
    [],
    'System',
    (c) => chunks.push(c),
    null,
    'auto'
  );
  assert.ok(!capturedPromptToCloud.includes('079203001234'));
  assert.equal(res.text, 'OK 079203001234');
  assert.equal(chunks.join(''), 'OK 079203001234');
});

test('DynamicPolicyExecutor: OR thiếu nguồn -> WAITING_SOURCE, Fail-Closed Fact ngoài whitelist, ép kiểu & ASK_CLARIFICATION', () => {
  const resOrMissing = DynamicPolicyExecutor.evaluate({
    bundle: umpBundle,
    procedureCode: 'UMP_INTERNSHIP_REF',
    serverFacts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 3 },
      finance: { tuitionStatus: 'PAID' },
      ocr: { receiptVerified: null },
      source: { erpStatus: 'ONLINE' },
    },
    clientFormData: { hospitalName: 'BV Chợ Rẫy', clinicalDept: 'Nội', startDate: '2026-01-15', receiptImage: 'r.jpg' },
  });
  assert.equal(resOrMissing.decision, 'WAITING_SOURCE');

  const injectedBundle = structuredClone(hutechBundle);
  injectedBundle.procedures[0].ruleNodes = [
    {
      id: 'node_bad',
      order: 1,
      label: 'Bad',
      sourceClause: 'T',
      enabled: true,
      conditionGroup: { logic: 'AND', conditions: [{ fact: 'process.exit(1)', operator: '==', value: 1 }] },
      onMatch: { decision: 'BLOCK_PRECHECK', nonBypassable: true, messageTemplate: 'X' },
    },
  ];
  const resFailClosed = DynamicPolicyExecutor.evaluate({
    bundle: injectedBundle,
    procedureCode: 'XNSV_CHUNG',
    serverFacts: { student: { academicStatus: 'ACTIVE' }, source: { erpStatus: 'ONLINE' } },
    clientFormData: { purpose: 'Test', quantity: 1 },
  });
  assert.equal(resFailClosed.decision, 'ESCALATE_TO_STAFF');

  const resMissingRequired = DynamicPolicyExecutor.evaluate({
    bundle: hutechBundle,
    procedureCode: 'XNSV_CHUNG',
    serverFacts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true },
      source: { erpStatus: 'ONLINE' },
    },
    clientFormData: { quantity: 1 },
  });
  assert.equal(resMissingRequired.decision, 'ASK_CLARIFICATION');
});

test('PolicyLinterService: 3 Tenant mặc định PASS, hỗ trợ tenant PUBLIC_ADMIN tùy ý, bắt lỗi thứ tự & lỗi xóa field', () => {
  for (const b of [hutechBundle, umpBundle, wardBundle]) {
    assert.equal(PolicyLinterService.lintBundle(b).sovereignCompliancePassed, true);
  }

  // Tenant PUBLIC_ADMIN mới (mã khác ward_one_stop) vẫn phải PASS nhờ domainType
  const otherWard = structuredClone(wardBundle);
  otherWard.tenantId = 'ward_ben_nghe';
  otherWard.domainType = 'PUBLIC_ADMIN';
  assert.equal(PolicyLinterService.lintBundle(otherWard).sovereignCompliancePassed, true);

  // Lỗi ORDER_SHADOWING_NON_BYPASSABLE
  const badOrder = structuredClone(hutechBundle);
  badOrder.procedures[0].ruleNodes.unshift({
    id: 'ask_first',
    order: 0,
    label: 'Hỏi trước cấm cứng',
    sourceClause: 'T',
    enabled: true,
    conditionGroup: { logic: 'AND', conditions: [{ fact: 'history.approvedCount', operator: '>=', value: 1 }] },
    onMatch: { decision: 'ASK_CLARIFICATION', nonBypassable: false, messageTemplate: 'Hỏi' },
  });
  assert.ok(PolicyLinterService.lintBundle(badOrder).errors.some((e) => e.code === 'ORDER_SHADOWING_NON_BYPASSABLE'));

  // Lỗi BROKEN_FIELD_REFERENCE
  const badRef = structuredClone(hutechBundle);
  badRef.procedures[0].ruleNodes[0].onMatch.messageTemplate = 'Thiếu {{form.notExist}}';
  assert.ok(PolicyLinterService.lintBundle(badRef).errors.some((e) => e.code === 'BROKEN_FIELD_REFERENCE'));
});

test('TenantPolicyService: updateTenantMetadata GIỮ BẤT BIẾN SHA-256 bản ACTIVE & chặn rollback về DRAFT', async () => {
  const originalRunTx = AuditLogService.runWorkflowTransaction;
  const originalExecLog = AuditLogService._executeRecordLog;
  try {
    const activeBundle = structuredClone(hutechBundle);
    const activeHash = computeBundleSha256(activeBundle);
    const mutatedVersionIds = [];

    AuditLogService._executeRecordLog = async () => ({ id: 'audit_1' });
    AuditLogService.runWorkflowTransaction = async (fn) => {
      const fakeTx = {
        tenant: {
          findUnique: async () => ({
            id: 't1',
            code: 'hutech',
            name: 'HUTECH cũ',
            contactUnit: 'CTSV cũ',
            domainType: 'HIGHER_EDUCATION',
            settings: { slaBusinessDays: 2 },
            policyVersions: [
              { id: 'v_active', version: 'v1.0', status: 'ACTIVE', bundle: activeBundle, sha256Hash: activeHash, lintReport: { sovereignCompliancePassed: true } },
              { id: 'v_draft', version: 'v1.1', status: 'DRAFT', bundle: structuredClone(hutechBundle), sha256Hash: null, lintReport: { sovereignCompliancePassed: false } },
            ],
          }),
          update: async ({ data }) => ({ id: 't1', code: 'hutech', ...data }),
        },
        tenantPolicyVersion: {
          update: async ({ where }) => {
            mutatedVersionIds.push(where.id);
            return {};
          },
        },
      };
      return fn(fakeTx);
    };

    await TenantPolicyService.updateTenantMetadata('hutech', { name: 'HUTECH mới', contactUnit: 'CTSV mới' });
    assert.ok(!mutatedVersionIds.includes('v_active'), 'TUYỆT ĐỐI không được mutate bundle bản ACTIVE đã ký SHA-256');
    assert.ok(mutatedVersionIds.includes('v_draft'), 'Chỉ được đồng bộ vào bản DRAFT');
    assert.equal(computeBundleSha256(activeBundle), activeHash);

    await assert.rejects(
      () => TenantPolicyService.rollbackPolicy('hutech', { targetVersionId: 'v_draft' }),
      (err) => err.statusCode === 422 && /ARCHIVED/.test(err.message)
    );
  } finally {
    AuditLogService.runWorkflowTransaction = originalRunTx;
    AuditLogService._executeRecordLog = originalExecLog;
  }
});

test('RBAC Policy Studio: requireStaffOrDean chặn role STUDENT bằng HTTP 403', () => {
  let statusCode = 200;
  let body = null;
  let nextCalled = false;
  const res = {
    status: (code) => {
      statusCode = code;
      return { json: (payload) => { body = payload; } };
    },
  };
  requireStaffOrDean({ user: { role: 'STUDENT' } }, res, () => { nextCalled = true; });
  assert.equal(statusCode, 403);
  assert.equal(nextCalled, false);
  assert.equal(body.success, false);
});

test('PdfToPolicyService: normalize cấu trúc AI thiếu field & phát hiện External Reference Detected', async () => {
  const normalized = PdfToPolicyService.normalizeDraftProcedure({
    name: 'AI thiếu field',
    ruleNodes: [{ label: 'Mốc thiếu conditionGroup' }],
  });
  assert.ok(normalized.ruleNodes[0].conditionGroup.conditions.length >= 1);
  assert.ok(normalized.ruleNodes[0].onMatch.decision);

  const res = await PdfToPolicyService.generateDraftFromRegulation({
    tenantCode: 'hutech',
    rawText: 'Căn cứ Thông tư 08/2021/TT-BGDĐT. Điều 3: Sinh viên bảo lưu bị chặn. Điều 6: Học quá 5 năm chuyển cán bộ.',
  });
  assert.equal(res.externalReferenceWarning.hasExternalReference, true);
  assert.equal(res.externalReferenceWarning.badge, 'External Reference Detected');
});

test('P0 Guards: LlmStreamRouter không fallback khi Abort/Partial Stream, địa chỉ đô thị độc lập & PUBLIC_ADMIN bắt buộc kiểm tra CCCD', async () => {
  // 1. Router không được fallback sang Gemini khi signal đã aborted hoặc stream đã emit chunk
  const router = new LlmStreamRouter();
  let geminiCalled = false;
  router.vnptClient.isConfigured = () => true;
  router.geminiClient.streamGenerateContent = async () => {
    geminiCalled = true;
    return { text: 'should not happen' };
  };

  const ac = new AbortController();
  ac.abort();
  router.vnptClient.streamGenerateContent = async () => {
    const err = new Error('Aborted');
    err.name = 'AbortError';
    throw err;
  };
  await assert.rejects(() => router.streamGenerateContent([], [], '', null, ac.signal, 'auto'));
  assert.equal(geminiCalled, false, 'Không được fallback sang Gemini khi user đã Abort');

  router.vnptClient.streamGenerateContent = async () => {
    const err = new Error('Stream broken mid-way');
    err.emittedAny = true;
    throw err;
  };
  await assert.rejects(() => router.streamGenerateContent([], [], '', () => {}, null, 'auto'));
  assert.equal(geminiCalled, false, 'Không được fallback sang Gemini khi đã emit chunk ra client');

  // 2. Địa chỉ đô thị đứng độc lập không cần từ khóa tiền tố
  const vUrban = createPiiVault();
  const urbanRaw = 'Em ở 180 Ung Văn Khiêm, Phường 25, Quận Bình Thạnh, TP.HCM ạ';
  const urbanMasked = vUrban.maskText(urbanRaw);
  assert.ok(!urbanMasked.includes('180 Ung Văn Khiêm'));
  assert.equal(vUrban.unmask(urbanMasked), urbanRaw);
  vUrban.destroy();

  // 3. PUBLIC_ADMIN xóa rule ocr.cccdVerified -> Ca #1 phải FAIL (không được auto-pass)
  const weakWard = structuredClone(wardBundle);
  weakWard.procedures[0].ruleNodes = weakWard.procedures[0].ruleNodes.filter((n) => n.id !== 'ward_cccd_block');
  const weakWardReport = PolicyLinterService.lintBundle(weakWard);
  assert.equal(weakWardReport.sovereignCompliancePassed, false);
  assert.ok(weakWardReport.errors.some((e) => e.code === 'ADVERSARIAL_FAILED_ADV_01_RESERVED_BYPASS'));
});
