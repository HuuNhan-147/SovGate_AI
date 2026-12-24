// backend/test/phase5-sovereign-ops.test.js
// Unit & Cryptographic Integrity tests cho Phase 5:
// - Two-Layer Salted SHA-256 (VALID / EXPIRED sau purge hợp lệ / TAMPERED khi xóa lén PII)
// - Periodic Root Hash Anchoring (phát hiện DBA sửa DB và tự re-hash toàn bộ chuỗi)
// - Incident Recovery + Version Pinning (không hồi tố bất lợi khi Admin đã Publish v1.1)

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SOVEREIGN_GENESIS_PREFIX,
  computeLayer1PiiHash,
  computeLayer2RecordHash,
  signRootAnchor,
  verifyTwoLayerChainPure,
} from '../services/SovereignAuditService.js';
import { IncidentRecoveryService } from '../services/IncidentRecoveryService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

function buildEntry({ id, tenantCode, sequence, previousHash, action, policyVersion = 'v1.0', piiPayload = {}, randomSalt = 'salt123', targetAuditId = null, occurredAt = new Date('2026-12-24T01:00:00Z') }) {
  const piiPayloadHash = computeLayer1PiiHash(piiPayload, randomSalt);
  const recordHash = computeLayer2RecordHash({
    tenantCode,
    previousHash,
    sequence,
    actorId: 'staff_1',
    action,
    policyVersion,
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
    policyVersion,
    piiPayloadHash,
    retentionPolicyId: 'ND13_7D',
    targetAuditId,
    recordHash,
    occurredAt,
    piiRetention:
      action === 'PII_PURGED_BY_RETENTION_JOB'
        ? null
        : {
            piiPayload,
            randomSalt,
            retentionStatus: 'ACTIVE',
          },
  };
}

test('Two-Layer Salted SHA-256 (Nghị định 13): VALID -> EXPIRED khi purge có block PII_PURGED_BY_RETENTION_JOB -> TAMPERED khi xóa lén PII', () => {
  const tenantCode = 'hutech';
  const genesis = `${SOVEREIGN_GENESIS_PREFIX}${tenantCode}`;

  const e1 = buildEntry({
    id: 'e1',
    tenantCode,
    sequence: 1,
    previousHash: genesis,
    action: 'DYNAMIC_PETITION_SUBMITTED',
    piiPayload: { cccd: '079203001234', fullName: 'Nguyễn Văn An' },
    randomSalt: 'salt_e1_secret',
  });
  const e2 = buildEntry({
    id: 'e2',
    tenantCode,
    sequence: 2,
    previousHash: e1.recordHash,
    action: 'STAFF_APPROVED',
    piiPayload: { note: 'Đã duyệt' },
    randomSalt: 'salt_e2_secret',
  });

  // 1. Trạng thái ban đầu -> VALID 100%
  const rValid = verifyTwoLayerChainPure({ tenantCode, entries: [e1, e2], anchors: [] });
  assert.equal(rValid.chainValid, true);
  assert.equal(rValid.overallStatus, 'VALID');
  assert.equal(rValid.summary.validCount, 2);

  // 2. Xóa lén PII ở e1 KHÔNG có block PII_PURGED_BY_RETENTION_JOB -> phải báo TAMPERED!
  const e1SilentPurged = structuredClone(e1);
  e1SilentPurged.piiRetention.piiPayload = null;
  e1SilentPurged.piiRetention.randomSalt = null;
  e1SilentPurged.piiRetention.retentionStatus = 'PURGED_BY_POLICY';

  const rSilentTamper = verifyTwoLayerChainPure({ tenantCode, entries: [e1SilentPurged, e2], anchors: [] });
  assert.equal(rSilentTamper.chainValid, false);
  assert.equal(rSilentTamper.overallStatus, 'TAMPERED');
  assert.equal(rSilentTamper.entries[0].status, 'TAMPERED');

  // 3. Xóa PII đúng hạn CÓ nối block PII_PURGED_BY_RETENTION_JOB -> e1 chuyển EXPIRED, toàn chuỗi vẫn VALID (không đứt)!
  const e3PurgeBlock = buildEntry({
    id: 'e3',
    tenantCode,
    sequence: 3,
    previousHash: e2.recordHash,
    action: 'PII_PURGED_BY_RETENTION_JOB',
    targetAuditId: 'e1',
    piiPayload: { purgedTargetId: 'e1' },
    randomSalt: 'SYSTEM_PURGE_SALT',
  });

  const rExpiredOk = verifyTwoLayerChainPure({ tenantCode, entries: [e1SilentPurged, e2, e3PurgeBlock], anchors: [] });
  assert.equal(rExpiredOk.chainValid, true);
  assert.equal(rExpiredOk.overallStatus, 'VALID_WITH_EXPIRED_PII');
  assert.equal(rExpiredOk.entries[0].status, 'EXPIRED');
  assert.equal(rExpiredOk.summary.expiredCount, 1);
  assert.equal(rExpiredOk.summary.tamperedCount, 0);
});

test('Periodic Root Hash Anchoring: phát hiện TAMPERED ngay lập tức nếu DBA sửa dữ liệu quá khứ và tự re-hash toàn bộ chuỗi', () => {
  const tenantCode = 'ump_hcm';
  const genesis = `${SOVEREIGN_GENESIS_PREFIX}${tenantCode}`;

  const e1 = buildEntry({
    id: 'u1',
    tenantCode,
    sequence: 1,
    previousHash: genesis,
    action: 'DYNAMIC_PETITION_SUBMITTED',
    piiPayload: { status: 'ORIGINAL' },
    randomSalt: 'salt1',
  });
  const e2 = buildEntry({
    id: 'u2',
    tenantCode,
    sequence: 2,
    previousHash: e1.recordHash,
    action: 'STAFF_APPROVED',
    piiPayload: { approved: true },
    randomSalt: 'salt2',
  });

  // Chốt Root Anchor tại sequence #2
  const anchor = {
    tenantCode,
    headSequence: 2,
    headRecordHash: e2.recordHash,
    hmacSignature: signRootAnchor({ tenantCode, headSequence: 2, headRecordHash: e2.recordHash }),
  };

  // Verify bình thường -> VERIFIED
  const okReport = verifyTwoLayerChainPure({ tenantCode, entries: [e1, e2], anchors: [anchor] });
  assert.equal(okReport.chainValid, true);
  assert.equal(okReport.anchorStatus, 'VERIFIED');

  // DBA gian lận: sửa e1 thành TAMPERED_DATA rồi chạy script tính lại toàn bộ hash từ e1 -> e2!
  const fakeE1 = buildEntry({
    id: 'u1',
    tenantCode,
    sequence: 1,
    previousHash: genesis,
    action: 'DYNAMIC_PETITION_SUBMITTED',
    piiPayload: { status: 'DBA_MODIFIED' },
    randomSalt: 'salt1',
  });
  const fakeE2 = buildEntry({
    id: 'u2',
    tenantCode,
    sequence: 2,
    previousHash: fakeE1.recordHash,
    action: 'STAFF_APPROVED',
    piiPayload: { approved: true },
    randomSalt: 'salt2',
  });

  // Nội chuỗi tự khớp với nhau, NHƯNG đối chiếu với Root Anchor -> BẮT NGAY TAMPERED!
  const caughtReport = verifyTwoLayerChainPure({ tenantCode, entries: [fakeE1, fakeE2], anchors: [anchor] });
  assert.equal(caughtReport.chainValid, false);
  assert.equal(caughtReport.anchorStatus, 'TAMPERED');
  assert.equal(caughtReport.overallStatus, 'TAMPERED');
});

test('Incident Recovery + Version Pinning: hồ sơ WAITING_SOURCE nộp ở v1.0 (hạn 4 năm) KHÔNG bị hồi tố bất lợi khi Admin Publish v1.1 (siết xuống 3 năm)', () => {
  const hutechV1 = structuredClone(DEFAULT_TENANTS.find((t) => t.code === 'hutech').bundle); // chuẩn 4 năm
  const hutechV11 = structuredClone(hutechV1);
  hutechV11.version = 'v1.1';
  // v1.1 siết thời hạn từ 4 năm xuống 3 năm
  const durationNode = hutechV11.procedures[0].ruleNodes.find((n) => n.id === 'node_study_duration');
  durationNode.conditionGroup.conditions[0].value = 3;

  const policyVersions = [
    { version: 'v1.1', status: 'ACTIVE', bundle: hutechV11 },
    { version: 'v1.0', status: 'ARCHIVED', bundle: hutechV1 },
  ];

  // Sinh viên năm 4 đã nộp từ lúc v1.0 đang có hiệu lực -> khi phục hồi nguồn phải chạy theo v1.0 (PRECHECK_PASSED), không bị v1.1 (3 năm) chặn!
  const { usedPolicyVersion, evalResult } = IncidentRecoveryService.evaluatePinnedPolicy({
    policyVersions,
    pinnedVersion: 'v1.0',
    procedureCode: 'XNSV_CHUNG',
    serverFacts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 4, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    clientFormData: { purpose: 'Vé xe buýt', quantity: 1 },
  });

  assert.equal(usedPolicyVersion, 'v1.0');
  assert.equal(evalResult.decision, 'PRECHECK_PASSED');
});
