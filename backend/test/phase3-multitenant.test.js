// backend/test/phase3-multitenant.test.js
// Unit tests cho Phase 3 — Multi-Tenant Runtime, Dynamic Form Validation, DynamicPromptCompiler & Immutable Schema Rendering

import test from 'node:test';
import assert from 'node:assert/strict';

import { cleanDynamicDraftInput, resolvePinnedProcedureSchema } from '../services/DynamicFormValidator.js';
import { DynamicPromptCompiler } from '../services/DynamicPromptCompiler.js';
import { scopeSessionId } from '../modules/ai-agent/memory/sessionScope.js';
import { requireTenantAccess } from '../middlewares/authMiddleware.js';
import { issueOcrVerificationToken, verifyServerOcrTokens } from '../routes/tenantRuntimeRoutes.js';
import AuditLogService from '../services/AuditLogService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const umpTenant = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm');
const wardTenant = DEFAULT_TENANTS.find((t) => t.code === 'ward_one_stop');

test('cleanDynamicDraftInput: chấp nhận trường động mới customFieldA, ép kiểu an toàn & loại bỏ khóa lạ / khóa thẩm quyền máy chủ', () => {
  const customProcedure = {
    code: 'CUSTOM_PROC',
    name: 'Thủ tục tùy biến mới',
    requiredFields: [
      { key: 'customFieldA', label: 'Trường tùy biến A', type: 'text', required: true },
      { key: 'copies', label: 'Số bản', type: 'number', required: true },
      { key: 'batch', label: 'Đợt', type: 'select', options: ['Đợt 1', 'Đợt 2'], required: true },
      { key: 'receiptImage', label: 'Biên lai OCR', type: 'file_ocr', required: false },
    ],
  };

  const { cleaned, validationErrors } = cleanDynamicDraftInput(
    {
      customFieldA: '  Giá trị mới hoàn toàn  ',
      copies: '3',
      batch: 'Đợt 1',
      receiptImage: 'data:image/png;base64,AAAA_HUGE_RAW_IMAGE',
      unknownHackerField: 'should_be_removed',
      existingApprovedCount: 0, // Server-authoritative key -> phải bị strip
    },
    customProcedure
  );

  assert.equal(validationErrors.length, 0);
  assert.equal(cleaned.customFieldA, 'Giá trị mới hoàn toàn');
  assert.equal(cleaned.copies, 3);
  assert.equal(cleaned.batch, 'Đợt 1');
  assert.equal(cleaned.receiptImage, '[EPHEMERAL_OCR_PROCESSED]', 'Không lưu base64 ảnh gốc vào DB');
  assert.equal(cleaned.unknownHackerField, undefined);
  assert.equal(cleaned.existingApprovedCount, undefined);

  // Kiểm tra bắt lỗi kiểu dữ liệu sai (number = "abc", select ngoài options)
  const badRes = cleanDynamicDraftInput({ customFieldA: 'OK', copies: 'abc', batch: 'Đợt 99' }, customProcedure);
  assert.equal(badRes.validationErrors.length, 2);
});

test('DynamicPromptCompiler: biên dịch prompt cho ĐH Y Dược (ump_hcm) và Một cửa Phường (ward_one_stop) 100% không dính chữ HUTECH / CTSV', () => {
  const umpPrompt = DynamicPromptCompiler.compile({
    tenant: umpTenant,
    policyVersion: 'v1.0',
    bundle: umpTenant.bundle,
  });
  assert.ok(umpPrompt.includes('Đại học Y Dược TP.HCM'));
  assert.ok(umpPrompt.includes('hospitalName'));
  assert.ok(!/HUTECH/i.test(umpPrompt), 'Prompt ĐH Y Dược không được dính chữ HUTECH');
  assert.ok(!/Phòng CTSV/i.test(umpPrompt));

  const wardPrompt = DynamicPromptCompiler.compile({
    tenant: wardTenant,
    policyVersion: 'v1.0',
    bundle: wardTenant.bundle,
  });
  assert.ok(wardPrompt.includes('Một cửa UBND Phường'));
  assert.ok(wardPrompt.includes('cccdImage'));
  assert.ok(!/HUTECH/i.test(wardPrompt));
});

test('scopeSessionId: cô lập RAM 3 lớp tenantCode::owner::sessionId giữa 2 đơn vị dù trùng MSSV và sessionId', () => {
  const user = { studentCode: '2280602154' };
  const sHutech = scopeSessionId(user, 'sess_01', 'hutech');
  const sUmp = scopeSessionId(user, 'sess_01', 'ump_hcm');
  assert.equal(sHutech, 'hutech::2280602154::sess_01');
  assert.equal(sUmp, 'ump_hcm::2280602154::sess_01');
  assert.notEqual(sHutech, sUmp);

  // Tương thích ngược khi không truyền tenantCode
  assert.equal(scopeSessionId(user, 'sess_01'), '2280602154::sess_01');
});

test('Immutable Schema Rendering: hồ sơ nộp ở v1.0 giữ nguyên requiredFields của v1.0 kể cả khi v1.1 đã xóa trường cũ', () => {
  const v1 = {
    version: 'v1.0',
    status: 'ARCHIVED',
    bundle: {
      procedures: [
        {
          code: 'P1',
          name: 'Thủ tục P1',
          requiredFields: [
            { key: 'legacyField', label: 'Trường cũ v1.0', type: 'text', required: true },
          ],
        },
      ],
    },
  };
  const v2 = {
    version: 'v1.1',
    status: 'ACTIVE',
    bundle: {
      procedures: [
        {
          code: 'P1',
          name: 'Thủ tục P1',
          requiredFields: [
            { key: 'newFieldV2', label: 'Trường mới v1.1', type: 'text', required: true },
          ],
        },
      ],
    },
  };

  const pinnedOld = resolvePinnedProcedureSchema({
    policyVersions: [v2, v1],
    policyVersion: 'v1.0',
    procedureCode: 'P1',
  });
  assert.equal(pinnedOld.version, 'v1.0');
  assert.equal(pinnedOld.procedure.requiredFields[0].key, 'legacyField');
});

test('Strict Tenant Isolation (requireTenantAccess): chặn 403 khi user HUTECH truy cập /ump_hcm hoặc /ward_one_stop', () => {
  const invoke = (user, tenantCode) => {
    let statusCode = 200;
    let body = null;
    let nextCalled = false;
    const req = {
      user,
      params: { tenantCode },
      method: 'GET',
      originalUrl: `/api/tenants/${tenantCode}/petitions`,
    };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
        return this;
      },
    };
    requireTenantAccess(req, res, () => {
      nextCalled = true;
    });
    return { statusCode, body, nextCalled, req };
  };

  // STAFF thuộc hutech cố đọc PII của ward_one_stop -> BỊ CHẶN 403
  const crossStaff = invoke({ id: 'u1', username: 'staff_hutech', role: 'STAFF', tenantCode: 'hutech' }, 'ward_one_stop');
  assert.equal(crossStaff.nextCalled, false);
  assert.equal(crossStaff.statusCode, 403);
  assert.equal(crossStaff.body?.code, 'CROSS_TENANT_FORBIDDEN');

  // STUDENT thuộc hutech cố truy cập ump_hcm -> BỊ CHẶN 403
  const crossStudent = invoke({ id: 's1', studentCode: '2380600001', role: 'STUDENT', tenantCode: 'hutech' }, 'ump_hcm');
  assert.equal(crossStudent.nextCalled, false);
  assert.equal(crossStudent.statusCode, 403);

  // User đúng tenant ump_hcm -> ĐƯỢC PHÉP
  const sameTenant = invoke({ id: 's2', studentCode: 'UMP001', role: 'STUDENT', tenantCode: 'ump_hcm' }, 'ump_hcm');
  assert.equal(sameTenant.nextCalled, true);
  assert.equal(sameTenant.req.tenantCode, 'ump_hcm');

  // Platform ADMIN -> được quản trị đa đơn vị
  const adminAccess = invoke({ id: 'a1', username: 'admin', role: 'ADMIN', tenantCode: 'hutech' }, 'ward_one_stop');
  assert.equal(adminAccess.nextCalled, true);
});

test('Anti-spoofing OCR: từ chối cờ ocrVerified / token giả mạo hoặc token sai đơn vị/người dùng', () => {
  // 1. Client cố gửi ocrVerified: true trong file_ocr -> Validator phải ép về false
  const proc = {
    code: 'UMP_INTERN',
    requiredFields: [{ key: 'tuitionReceipt', label: 'Biên lai học phí', type: 'file_ocr', required: true }],
  };
  const { cleaned } = cleanDynamicDraftInput(
    { tuitionReceipt: { fileName: 'fake.jpg', ocrVerified: true } },
    proc
  );
  assert.equal(cleaned.tuitionReceipt.ocrVerified, false);

  // 2. Client giả mạo payload hoặc dùng token giả -> luôn false
  assert.deepEqual(
    verifyServerOcrTokens({ receiptToken: 'fake.jwt.token', cccdToken: 'forged' }, { tenantCode: 'ump_hcm', userId: 'u1' }),
    { receiptVerified: false, cccdVerified: false }
  );

  // 3. Token thật cấp cho ump_hcm + u1 -> hợp lệ cho đúng ump_hcm + u1, bị từ chối nếu dùng chéo tenant hoặc user khác
  const realReceiptToken = issueOcrVerificationToken({
    tenantCode: 'ump_hcm',
    userId: 'u1',
    ocrKind: 'receipt',
    fieldKey: 'tuitionReceipt',
    fileName: 'bien_lai.jpg',
  });
  assert.deepEqual(
    verifyServerOcrTokens({ receiptToken: realReceiptToken }, { tenantCode: 'ump_hcm', userId: 'u1' }),
    { receiptVerified: true, cccdVerified: false }
  );
  assert.deepEqual(
    verifyServerOcrTokens({ receiptToken: realReceiptToken }, { tenantCode: 'ward_one_stop', userId: 'u1' }),
    { receiptVerified: false, cccdVerified: false }
  );
  assert.deepEqual(
    verifyServerOcrTokens({ receiptToken: realReceiptToken }, { tenantCode: 'ump_hcm', userId: 'u2' }),
    { receiptVerified: false, cccdVerified: false }
  );
});

test('AuditLogService._executeRecordLog: lưu đúng tenantCode và cô lập chuỗi previousHash SHA-256 theo từng Tenant', async () => {
  const storedLogs = [];
  const mockDb = {
    auditLog: {
      findFirst: async ({ where }) => {
        const filtered = storedLogs.filter((l) => l.tenantCode === where?.tenantCode);
        return filtered.length > 0 ? filtered[filtered.length - 1] : null;
      },
      create: async ({ data }) => {
        const rec = { id: `log_${storedLogs.length + 1}`, ...data };
        storedLogs.push(rec);
        return rec;
      },
    },
  };

  const umpLog1 = await AuditLogService._executeRecordLog(
    { tenantCode: 'ump_hcm', action: 'DYNAMIC_PETITION_SUBMITTED', decision: 'PRECHECK_PASSED', inputSnapshot: { a: 1 } },
    mockDb
  );
  const wardLog1 = await AuditLogService._executeRecordLog(
    { tenantCode: 'ward_one_stop', action: 'DYNAMIC_PETITION_SUBMITTED', decision: 'ESCALATE_TO_STAFF', inputSnapshot: { b: 2 } },
    mockDb
  );
  const umpLog2 = await AuditLogService._executeRecordLog(
    { tenantCode: 'ump_hcm', action: 'DYNAMIC_PETITION_SUBMITTED', decision: 'PRECHECK_PASSED', inputSnapshot: { a: 2 } },
    mockDb
  );

  assert.equal(umpLog1.tenantCode, 'ump_hcm');
  assert.equal(wardLog1.tenantCode, 'ward_one_stop');
  assert.equal(umpLog1.previousHash, 'GENESIS_HASH_EDUREF_2026');
  assert.equal(wardLog1.previousHash, 'GENESIS_HASH_EDUREF_2026', 'Tenant ward_one_stop phải có chuỗi băm độc lập từ Genesis');
  assert.equal(umpLog2.previousHash, umpLog1.sha256Hash, 'Block 2 của ump_hcm phải nối đúng Block 1 của ump_hcm, không dính ward_one_stop');
});

test('DynamicFormValidator edge-cases: chặn boolean/Array ở number, ngày lịch ảo (2026-99-99, 31/02/2026), nested object và prototype keys', () => {
  const proc = {
    code: 'EDGE_TEST',
    requiredFields: [
      { key: 'copies', label: 'Số bản', type: 'number', min: 1, max: 10 },
      { key: 'startDate', label: 'Ngày bắt đầu', type: 'date' },
      { key: 'note', label: 'Ghi chú', type: 'text' },
      { key: 'batch', label: 'Đợt', type: 'select', options: ['Đợt 1'] },
      { key: '__proto__', label: 'Bad', type: 'text' },
    ],
  };

  // boolean & Array ở number phải báo lỗi
  assert.equal(cleanDynamicDraftInput({ copies: true }, proc).validationErrors.length, 1);
  assert.equal(cleanDynamicDraftInput({ copies: [] }, proc).validationErrors.length, 1);
  assert.equal(cleanDynamicDraftInput({ copies: 0 }, proc).validationErrors.length, 1);

  // Ngày lịch không tồn tại phải báo lỗi
  assert.equal(cleanDynamicDraftInput({ startDate: '2026-99-99' }, proc).validationErrors.length, 1);
  assert.equal(cleanDynamicDraftInput({ startDate: '31/02/2026' }, proc).validationErrors.length, 1);
  assert.equal(cleanDynamicDraftInput({ startDate: '28/02/2026' }, proc).validationErrors.length, 0);

  // Nested object / Array ở text & select phải báo lỗi (không ép thành "[object Object]")
  assert.equal(cleanDynamicDraftInput({ note: { nested: 1 } }, proc).validationErrors.length, 1);
  assert.equal(cleanDynamicDraftInput({ batch: ['Đợt 1'] }, proc).validationErrors.length, 1);

  // Không đọc từ prototype chain (ví dụ toString) và bỏ qua __proto__
  const resProto = cleanDynamicDraftInput({ copies: 2, note: 'OK' }, proc);
  assert.equal(resProto.validationErrors.length, 0);
  assert.equal(Object.prototype.hasOwnProperty.call(resProto.cleaned, '__proto__'), false);
});
