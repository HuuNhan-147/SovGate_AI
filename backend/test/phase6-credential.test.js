// backend/test/phase6-credential.test.js
// Unit & Privacy Verification tests cho Phase 6:
// - Che mờ họ tên (maskVietnameseName) & đối chiếu 1 chiều subjectMatchHash (MATCH / NOT_MATCH)
// - 4 trạng thái công khai /verify/:recordHash: VALID | REVOKED | TAMPERED | NOT_FOUND
// - PII đã xóa theo Nghị định 13 (EXPIRED) vẫn trả VALID + piiPurged=true + đối chiếu tên chính xác mà KHÔNG lộ PII thô
// - DigitalSignatureAdapter (SandboxSealAdapter & VnptSmartCaAdapter fallback)

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  maskVietnameseName,
  computeSubjectMatchHash,
  verifySubjectNameMatch,
  evaluatePublicVerificationPure,
} from '../services/CredentialService.js';
import {
  SOVEREIGN_GENESIS_PREFIX,
  computeLayer1PiiHash,
  computeLayer2RecordHash,
  verifyTwoLayerChainPure,
} from '../services/SovereignAuditService.js';
import { SandboxSealAdapter } from '../services/DigitalSignatureAdapter.js';

function makeAuditEntry({ id, tenantCode, sequence, previousHash, action, targetAuditId = null, piiPayload = {}, randomSalt = 's1' }) {
  const occurredAt = new Date('2026-12-24T02:00:00Z');
  const piiPayloadHash = computeLayer1PiiHash(piiPayload, randomSalt);
  const recordHash = computeLayer2RecordHash({
    tenantCode,
    previousHash,
    sequence,
    actorId: 'staff_1',
    action,
    policyVersion: 'v1.0',
    beforeState: null,
    afterState: { status: 'APPROVED' },
    piiPayloadHash,
    retentionPolicyId: 'ND13_7D',
    targetAuditId,
    occurredAt,
  });
  return {
    id,
    tenantCode,
    sequence,
    previousHash,
    actorId: 'staff_1',
    action,
    policyVersion: 'v1.0',
    beforeState: null,
    afterState: { status: 'APPROVED' },
    piiPayloadHash,
    retentionPolicyId: 'ND13_7D',
    targetAuditId,
    recordHash,
    occurredAt,
    piiRetention:
      action === 'PII_PURGED_BY_RETENTION_JOB'
        ? null
        : { piiPayload, randomSalt, retentionStatus: 'ACTIVE' },
  };
}

test('maskVietnameseName & subjectMatchHash: che mờ chuẩn tiếng Việt & đối chiếu MATCH / NOT_MATCH không lộ PII', () => {
  assert.equal(maskVietnameseName('Nguyễn Văn Mẫu'), 'N**** V** M**');
  assert.equal(maskVietnameseName('Nguyễn Thị Minh Anh'), 'N**** T** M*** A**');

  const salt = 'a1b2c3d4e5f60708';
  const expectedHash = computeSubjectMatchHash('Nguyễn Văn Mẫu', 'HUTE-2026-001', salt);

  // Khớp dù khác hoa/thường hoặc dư khoảng trắng
  assert.equal(
    verifySubjectNameMatch({
      candidateName: '  nguyễn   văn   mẫu ',
      caseCode: 'HUTE-2026-001',
      subjectSalt: salt,
      expectedHash,
    }),
    'MATCH'
  );

  // Sai tên -> NOT_MATCH
  assert.equal(
    verifySubjectNameMatch({
      candidateName: 'Trần Đức Tài',
      caseCode: 'HUTE-2026-001',
      subjectSalt: salt,
      expectedHash,
    }),
    'NOT_MATCH'
  );
});

test('Public Verify 4 trạng thái chuẩn: VALID -> VALID (EXPIRED PII Purged) -> REVOKED -> TAMPERED -> NOT_FOUND & Zero PII Leak', () => {
  const tenantCode = 'hutech';
  const genesis = `${SOVEREIGN_GENESIS_PREFIX}${tenantCode}`;
  const tenant = { code: 'hutech', name: 'Đại học HUTECH', contactUnit: 'Phòng Công tác Sinh viên' };

  const e1 = makeAuditEntry({
    id: 'cred_audit_1',
    tenantCode,
    sequence: 1,
    previousHash: genesis,
    action: 'CREDENTIAL_ISSUED',
    piiPayload: { cccd: '079000000011', fullName: 'Nguyễn Văn Mẫu', phone: '0900000011' },
    randomSalt: 'salt_cred_1',
  });

  const subjectSalt = 'sub_salt_001';
  const credential = {
    id: 'cred_1',
    tenantCode,
    caseCode: 'HUTE-999001',
    procedureCode: 'XNSV_CHUNG',
    procedureName: 'Giấy xác nhận sinh viên',
    policyVersion: 'v1.0',
    recordHash: e1.recordHash,
    displayNameMasked: maskVietnameseName('Nguyễn Văn Mẫu'),
    subjectMatchHash: computeSubjectMatchHash('Nguyễn Văn Mẫu', 'HUTE-999001', subjectSalt),
    subjectSalt,
    signatureProvider: 'SANDBOX_SEAL',
    signatureReceipt: { sealCode: 'SOVSEAL-HUTE-ABC1234567' },
    status: 'ACTIVE',
    approvedAt: new Date('2026-12-24T02:00:00Z'),
  };

  // 1. NOT_FOUND
  const notFound = evaluatePublicVerificationPure({ credential: null });
  assert.equal(notFound.status, 'NOT_FOUND');

  // 2. VALID bình thường + kiểm tra tuyệt đối không lộ PII thô hay salt/hash bí mật
  const validChain = verifyTwoLayerChainPure({ tenantCode, entries: [e1], anchors: [] });
  const validRes = evaluatePublicVerificationPure({
    credential,
    tenant,
    auditChainReport: validChain,
    subjectNameQuery: 'Nguyễn Văn Mẫu',
  });
  assert.equal(validRes.status, 'VALID');
  assert.equal(validRes.piiPurged, false);
  assert.equal(validRes.subjectMatch, 'MATCH');
  const serialized = JSON.stringify(validRes);
  assert.equal(serialized.includes('079000000011'), false);
  assert.equal(serialized.includes('0900000011'), false);
  assert.equal(serialized.includes(subjectSalt), false);
  assert.equal(serialized.includes('Nguyễn Văn Mẫu'), false);

  // 3. Sau khi xóa PII đúng hạn Nghị định 13 (EXPIRED) -> vẫn báo VALID + piiPurged=true + đối chiếu tên vẫn MATCH!
  const e1Purged = structuredClone(e1);
  e1Purged.piiRetention = { piiPayload: null, randomSalt: null, retentionStatus: 'PURGED_BY_POLICY' };
  const e2PurgeBlock = makeAuditEntry({
    id: 'cred_purge_2',
    tenantCode,
    sequence: 2,
    previousHash: e1.recordHash,
    action: 'PII_PURGED_BY_RETENTION_JOB',
    targetAuditId: e1.id,
    piiPayload: { purgedTargetId: e1.id },
    randomSalt: 'SYSTEM_PURGE_SALT',
  });
  const expiredChain = verifyTwoLayerChainPure({ tenantCode, entries: [e1Purged, e2PurgeBlock], anchors: [] });
  const expiredRes = evaluatePublicVerificationPure({
    credential,
    tenant,
    auditChainReport: expiredChain,
    subjectNameQuery: 'Nguyễn Văn Mẫu',
  });
  assert.equal(expiredRes.status, 'VALID');
  assert.equal(expiredRes.piiPurged, true);
  assert.equal(expiredRes.subjectMatch, 'MATCH');

  // 4. Khi cán bộ thu hồi (REVOKED) -> báo REVOKED kèm lý do & KHÔNG chạy đối chiếu subjectMatch
  const revokedCred = {
    ...credential,
    status: 'REVOKED',
    revokedAt: new Date('2026-12-24T03:00:00Z'),
    revokeReason: 'Sai thông tin học kỳ',
  };
  const revokedRes = evaluatePublicVerificationPure({
    credential: revokedCred,
    tenant,
    auditChainReport: expiredChain,
    subjectNameQuery: 'Nguyễn Văn Mẫu',
  });
  assert.equal(revokedRes.status, 'REVOKED');
  assert.equal(revokedRes.subjectMatch, null);
  assert.equal(revokedRes.credential.revokeReason, 'Sai thông tin học kỳ');

  // 5. Khi dữ liệu bị sửa lén (TAMPERED) -> báo TAMPERED & KHÔNG chạy đối chiếu subjectMatch
  const e1Tampered = structuredClone(e1);
  e1Tampered.afterState = { status: 'FAKE_MODIFIED' };
  const tamperedChain = verifyTwoLayerChainPure({ tenantCode, entries: [e1Tampered], anchors: [] });
  const tamperedRes = evaluatePublicVerificationPure({
    credential,
    tenant,
    auditChainReport: tamperedChain,
    subjectNameQuery: 'Nguyễn Văn Mẫu',
  });
  assert.equal(tamperedRes.status, 'TAMPERED');
  assert.equal(tamperedRes.subjectMatch, null);
});

test('SandboxSealAdapter: sinh con dấu điện tử có sealCode và chữ ký HMAC hợp lệ', async () => {
  const receipt = await SandboxSealAdapter.sign({
    tenantCode: 'ward_one_stop',
    caseCode: 'WARD-1234',
    recordHash: 'abc123def456',
    signerName: 'Cán bộ Một cửa',
  });
  assert.equal(receipt.provider, 'SANDBOX_SEAL');
  assert.match(receipt.sealCode, /^SOVSEAL-WARD-[A-F0-9]{10}$/);
  assert.equal(receipt.sealSignature.length, 64);
});
