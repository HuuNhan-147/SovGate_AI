// backend/services/SovereignAuditService.js
// Phase 5 — Chuỗi băm kiểm toán 2 lớp (Two-Layer sha256-jcs-salted-v1) & Periodic Root Hash Anchoring
// Giải quyết triệt để Nghị định 13/2023/NĐ-CP:
// - Lớp 1: piiPayloadHash = SHA256(JCS(piiPayload) + "|" + randomSalt)
// - Lớp 2: recordHash = SHA256(JCS({ tenantCode, previousHash, sequence, actorId, action, policyVersion, piiPayloadHash, retentionPolicyId, targetAuditId, occurredAt }))
// - Khi hết hạn lưu trữ: xóa piiPayload + randomSalt và BẮT BUỘC nối thêm block PII_PURGED_BY_RETENTION_JOB vào chuỗi.
// - Verify phân loại chính xác 3 trạng thái: VALID | EXPIRED (PII Purged hợp lệ) | TAMPERED (kể cả khi DBA tự re-hash sai lệch với Anchor Checkpoint).

import crypto from 'crypto';
import prisma from '../config/prisma.js';
import AuditLogService from './AuditLogService.js';

export const SOVEREIGN_GENESIS_PREFIX = 'SOVGATE_GENESIS_V1::';

function sanitizeJsonValue(val) {
  if (val === undefined || val === null) return null;
  return JSON.parse(JSON.stringify(val));
}

function getAnchorSecret() {
  const configured = (process.env.AUDIT_ANCHOR_SECRET || '').trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUDIT_ANCHOR_SECRET bắt buộc phải được cấu hình trên môi trường production.');
  }
  return 'dev_local_anchor_secret_change_in_prod';
}

export function computeLayer1PiiHash(piiPayload, randomSalt) {
  const safePayload = sanitizeJsonValue(piiPayload ?? {});
  const canonical = AuditLogService.canonicalStringify(safePayload ?? {});
  return crypto.createHash('sha256').update(`${canonical}|${randomSalt}`).digest('hex');
}

export function computeLayer2RecordHash({
  tenantCode,
  previousHash,
  sequence,
  actorId,
  action,
  policyVersion,
  beforeState = null,
  afterState = null,
  piiPayloadHash,
  retentionPolicyId,
  targetAuditId,
  occurredAt,
}) {
  const isoTime = occurredAt instanceof Date ? occurredAt.toISOString() : new Date(occurredAt).toISOString();
  const envelope = {
    tenantCode: String(tenantCode || 'hutech'),
    previousHash: String(previousHash || ''),
    sequence: Number(sequence),
    actorId: actorId || null,
    action: String(action || ''),
    policyVersion: String(policyVersion || 'v1.0'),
    beforeState: sanitizeJsonValue(beforeState),
    afterState: sanitizeJsonValue(afterState),
    piiPayloadHash: String(piiPayloadHash || ''),
    retentionPolicyId: String(retentionPolicyId || 'ND13_7D'),
    targetAuditId: targetAuditId || null,
    occurredAt: isoTime,
  };
  return crypto.createHash('sha256').update(AuditLogService.canonicalStringify(envelope)).digest('hex');
}

export function signRootAnchor({ tenantCode, headSequence, headRecordHash }) {
  const msg = `${tenantCode}|${headSequence}|${headRecordHash}`;
  return crypto.createHmac('sha256', getAnchorSecret()).update(msg).digest('hex');
}

/**
 * Hàm thuần kiểm chứng toàn bộ danh sách SovereignAuditEntry + AuditRootAnchor (dễ dùng cho cả API lẫn Unit Test)
 */
export function verifyTwoLayerChainPure({ tenantCode = 'hutech', entries = [], anchors = [] }) {
  const sorted = [...entries].sort((a, b) => Number(a.sequence) - Number(b.sequence));
  const genesis = `${SOVEREIGN_GENESIS_PREFIX}${tenantCode}`;

  // Thu thập tất cả targetAuditId -> sequence của block PII_PURGED_BY_RETENTION_JOB hợp lệ trong chuỗi
  const validPurgeTargetSeq = new Map();
  const pass1Results = new Map();
  const entryResults = [];
  let expectedPrevHash = genesis;
  let expectedSeq = 1;
  let chainTampered = false;
  let firstTamperReason = null;

  // Vòng 1: kiểm chứng chuỗi liên kết Layer 2 và xác định các block purge hợp lệ
  for (const entry of sorted) {
    const recalcRecordHash = computeLayer2RecordHash({
      tenantCode: entry.tenantCode,
      previousHash: entry.previousHash,
      sequence: entry.sequence,
      actorId: entry.actorId,
      action: entry.action,
      policyVersion: entry.policyVersion,
      beforeState: entry.beforeState ?? null,
      afterState: entry.afterState ?? null,
      piiPayloadHash: entry.piiPayloadHash,
      retentionPolicyId: entry.retentionPolicyId,
      targetAuditId: entry.targetAuditId,
      occurredAt: entry.occurredAt,
    });

    const seqOk = Number(entry.sequence) === expectedSeq;
    const linkOk = entry.previousHash === expectedPrevHash;
    const hashOk = recalcRecordHash === entry.recordHash;
    pass1Results.set(entry.id, { seqOk, linkOk, hashOk });

    if (seqOk && linkOk && hashOk && entry.action === 'PII_PURGED_BY_RETENTION_JOB' && entry.targetAuditId) {
      validPurgeTargetSeq.set(entry.targetAuditId, Number(entry.sequence));
    }

    if (!seqOk || !linkOk || !hashOk) {
      chainTampered = true;
      if (!firstTamperReason) {
        firstTamperReason = !linkOk
          ? `Đứt gãy liên kết previousHash tại bản ghi #${entry.sequence}`
          : !seqOk
          ? `Sai thứ tự chuỗi sequence tại bản ghi #${entry.sequence}`
          : `Sai lệch recordHash (Layer 2) tại bản ghi #${entry.sequence}`;
      }
    }

    expectedPrevHash = entry.recordHash;
    expectedSeq = Number(entry.sequence) + 1;
  }

  // Vòng 2: kiểm chứng từng bản ghi (Layer 2 link/seq/hash + Layer 1 PII Retention) -> VALID | EXPIRED | TAMPERED
  let validCount = 0;
  let expiredCount = 0;
  let tamperedCount = 0;

  for (const entry of sorted) {
    const p1 = pass1Results.get(entry.id) || { seqOk: false, linkOk: false, hashOk: false };
    const purgeSeq = validPurgeTargetSeq.get(entry.id);
    const hasValidPurgeBlock = Number.isFinite(purgeSeq) && purgeSeq > Number(entry.sequence);

    let status = 'VALID';
    let detail = 'Chuỗi băm 2 lớp khớp 100% và dữ liệu PII gốc còn nguyên vẹn.';

    if (!p1.seqOk) {
      status = 'TAMPERED';
      detail = `Cảnh báo: Sai thứ tự sequence tại bản ghi #${entry.sequence}.`;
    } else if (!p1.linkOk) {
      status = 'TAMPERED';
      detail = `Cảnh báo: Đứt gãy liên kết previousHash tại bản ghi #${entry.sequence}.`;
    } else if (!p1.hashOk) {
      status = 'TAMPERED';
      detail = 'Cảnh báo: recordHash (Lớp 2) không khớp nội dung bản ghi (bao gồm beforeState/afterState).';
    } else if (entry.action !== 'PII_PURGED_BY_RETENTION_JOB') {
      const ret = entry.piiRetention;
      if (!ret) {
        // P0: Chặn kịch bản DBA chạy DELETE xóa hẳn dòng PiiRetentionStore không có block purge hợp lệ
        if (hasValidPurgeBlock) {
          status = 'EXPIRED';
          detail = 'Đã xóa bản ghi PII đúng hạn theo Nghị định 13 (có block PII_PURGED_BY_RETENTION_JOB hợp lệ).';
        } else {
          status = 'TAMPERED';
          detail = 'Cảnh báo: Bản ghi PiiRetentionStore bị xóa lén mà KHÔNG có block PII_PURGED_BY_RETENTION_JOB hợp lệ!';
        }
      } else if (ret.retentionStatus === 'PURGED_BY_POLICY' || (ret.piiPayload === null && ret.randomSalt === null)) {
        if (hasValidPurgeBlock) {
          status = 'EXPIRED';
          detail = 'Đã xóa PII đúng hạn theo Nghị định 13 (có block PII_PURGED_BY_RETENTION_JOB hợp lệ, chuỗi hash nguyên vẹn).';
        } else {
          status = 'TAMPERED';
          detail = 'Cảnh báo: PII đã bị xóa lén mà KHÔNG có block PII_PURGED_BY_RETENTION_JOB hợp lệ trong chuỗi!';
        }
      } else {
        const recalcPiiHash = computeLayer1PiiHash(ret.piiPayload, ret.randomSalt);
        if (recalcPiiHash !== entry.piiPayloadHash) {
          status = 'TAMPERED';
          detail = 'Cảnh báo: piiPayload gốc đã bị sửa đổi trái phép (sai lệch piiPayloadHash Lớp 1)!';
        }
      }
    } else {
      detail = `Block hệ thống ghi nhận xóa PII đúng hạn cho bản ghi đích ${entry.targetAuditId || 'N/A'}.`;
    }

    if (status === 'VALID') validCount++;
    else if (status === 'EXPIRED') expiredCount++;
    else {
      tamperedCount++;
      chainTampered = true;
      if (!firstTamperReason) firstTamperReason = `${detail} (Bản ghi #${entry.sequence})`;
    }

    entryResults.push({
      id: entry.id,
      sequence: entry.sequence,
      action: entry.action,
      policyVersion: entry.policyVersion,
      targetAuditId: entry.targetAuditId || null,
      recordHash: entry.recordHash,
      piiPayloadHash: entry.piiPayloadHash,
      retentionStatus: entry.piiRetention?.retentionStatus || (entry.action === 'PII_PURGED_BY_RETENTION_JOB' ? 'SYSTEM' : 'MISSING'),
      status,
      detail,
      occurredAt: entry.occurredAt,
    });
  }

  // Vòng 3: Đối chiếu Periodic Root Hash Anchoring (Chống DBA sửa DB rồi tự re-hash lại toàn bộ chuỗi)
  let anchorStatus = anchors.length > 0 ? 'VERIFIED' : 'NO_ANCHOR_YET';
  for (const anchor of anchors) {
    const expectedSig = signRootAnchor({
      tenantCode: anchor.tenantCode,
      headSequence: anchor.headSequence,
      headRecordHash: anchor.headRecordHash,
    });
    const actualSigBuf = Buffer.from(String(anchor.hmacSignature || ''), 'utf8');
    const expectedSigBuf = Buffer.from(expectedSig, 'utf8');
    const sigMatches =
      actualSigBuf.length === expectedSigBuf.length &&
      crypto.timingSafeEqual(actualSigBuf, expectedSigBuf);
    const matchedEntry = sorted.find((e) => Number(e.sequence) === Number(anchor.headSequence));
    if (!sigMatches || !matchedEntry || matchedEntry.recordHash !== anchor.headRecordHash) {
      anchorStatus = 'TAMPERED';
      chainTampered = true;
      firstTamperReason =
        'Cảnh báo Root Hash Anchor không khớp: Chuỗi Audit đã bị sửa đổi hoặc re-hash lại sau khi chốt Checkpoint!';
      break;
    }
  }

  const overallStatus = chainTampered ? 'TAMPERED' : expiredCount > 0 ? 'VALID_WITH_EXPIRED_PII' : 'VALID';

  return {
    tenantCode,
    overallStatus,
    chainValid: !chainTampered,
    anchorStatus,
    totalEntries: sorted.length,
    summary: { validCount, expiredCount, tamperedCount },
    tamperReason: firstTamperReason,
    entries: entryResults,
    verifiedAt: new Date().toISOString(),
  };
}

export class SovereignAuditService {
  static async appendEntry({
    tenantCode = 'hutech',
    actorId = null,
    action,
    policyVersion = 'v1.0',
    beforeState = null,
    afterState = null,
    piiPayload = {},
    retentionPolicyId = 'ND13_7D',
    targetAuditId = null,
  }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const last = await tx.sovereignAuditEntry.findFirst({
        where: { tenantCode: code },
        orderBy: { sequence: 'desc' },
      });

      const safeBefore = sanitizeJsonValue(beforeState);
      const safeAfter = sanitizeJsonValue(afterState);
      const safePii = sanitizeJsonValue(piiPayload ?? {});

      const sequence = last ? last.sequence + 1 : 1;
      const previousHash = last ? last.recordHash : `${SOVEREIGN_GENESIS_PREFIX}${code}`;
      const randomSalt = crypto.randomBytes(16).toString('hex');
      const piiPayloadHash = computeLayer1PiiHash(safePii, randomSalt);
      const occurredAt = new Date();

      const recordHash = computeLayer2RecordHash({
        tenantCode: code,
        previousHash,
        sequence,
        actorId,
        action,
        policyVersion,
        beforeState: safeBefore,
        afterState: safeAfter,
        piiPayloadHash,
        retentionPolicyId,
        targetAuditId,
        occurredAt,
      });

      const entry = await tx.sovereignAuditEntry.create({
        data: {
          tenantCode: code,
          sequence,
          previousHash,
          actorId,
          action,
          policyVersion,
          beforeState: safeBefore,
          afterState: safeAfter,
          piiPayloadHash,
          retentionPolicyId,
          targetAuditId,
          recordHash,
          occurredAt,
          piiRetention:
            action === 'PII_PURGED_BY_RETENTION_JOB'
              ? undefined
              : {
                  create: {
                    piiPayload: safePii,
                    randomSalt,
                    retentionStatus: 'ACTIVE',
                  },
                },
        },
        include: { piiRetention: true },
      });

      return entry;
    });
  }

  /**
   * Xóa PII đúng hạn Nghị định 13: xóa piiPayload + randomSalt, giữ nguyên piiPayloadHash,
   * và BẮT BUỘC nối thêm block PII_PURGED_BY_RETENTION_JOB vào chuỗi để Verify công nhận EXPIRED hợp lệ.
   */
  static async purgeExpiredPii({ tenantCode = 'hutech', targetEntryId, actorId = 'RETENTION_JOB' }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    return AuditLogService.runWorkflowTransaction(async (tx) => {
      const target = await tx.sovereignAuditEntry.findFirst({
        where: { id: targetEntryId, tenantCode: code },
        include: { piiRetention: true },
      });
      if (!target) {
        const err = new Error('Không tìm thấy bản ghi kiểm toán thuộc đơn vị này.');
        err.statusCode = 404;
        throw err;
      }
      if (!target.piiRetention) {
        const err = new Error('Bản ghi này không chứa payload PII cần xóa.');
        err.statusCode = 400;
        throw err;
      }
      if (target.piiRetention.retentionStatus === 'PURGED_BY_POLICY') {
        return { alreadyPurged: true, targetEntryId };
      }

      // 1. Xóa piiPayload và randomSalt (giữ nguyên piiPayloadHash ở SovereignAuditEntry)
      await tx.piiRetentionStore.update({
        where: { id: target.piiRetention.id },
        data: {
          piiPayload: null,
          randomSalt: null,
          retentionStatus: 'PURGED_BY_POLICY',
          purgedAt: new Date(),
        },
      });

      // 2. Nối đuôi block PII_PURGED_BY_RETENTION_JOB vào chuỗi
      const last = await tx.sovereignAuditEntry.findFirst({
        where: { tenantCode: code },
        orderBy: { sequence: 'desc' },
      });
      const sequence = (last?.sequence || 0) + 1;
      const previousHash = last ? last.recordHash : `${SOVEREIGN_GENESIS_PREFIX}${code}`;
      const piiPayloadHash = computeLayer1PiiHash({ purgedTargetId: target.id }, 'SYSTEM_PURGE_SALT');
      const occurredAt = new Date();

      const recordHash = computeLayer2RecordHash({
        tenantCode: code,
        previousHash,
        sequence,
        actorId,
        action: 'PII_PURGED_BY_RETENTION_JOB',
        policyVersion: target.policyVersion,
        beforeState: null,
        afterState: null,
        piiPayloadHash,
        retentionPolicyId: target.retentionPolicyId,
        targetAuditId: target.id,
        occurredAt,
      });

      const purgeBlock = await tx.sovereignAuditEntry.create({
        data: {
          tenantCode: code,
          sequence,
          previousHash,
          actorId,
          action: 'PII_PURGED_BY_RETENTION_JOB',
          policyVersion: target.policyVersion,
          piiPayloadHash,
          retentionPolicyId: target.retentionPolicyId,
          targetAuditId: target.id,
          recordHash,
          occurredAt,
        },
      });

      return { alreadyPurged: false, targetEntryId: target.id, purgeBlock };
    });
  }

  /**
   * Chốt mốc Periodic Root Hash Anchoring (ký HMAC-SHA256 tách khỏi DB)
   */
  static async createRootAnchor({ tenantCode = 'hutech', anchoredBy = 'SYSTEM' }) {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const head = await prisma.sovereignAuditEntry.findFirst({
      where: { tenantCode: code },
      orderBy: { sequence: 'desc' },
    });
    if (!head) {
      const err = new Error('Chưa có bản ghi Two-Layer Audit nào để chốt mốc Root Hash Anchor.');
      err.statusCode = 400;
      throw err;
    }

    const hmacSignature = signRootAnchor({
      tenantCode: code,
      headSequence: head.sequence,
      headRecordHash: head.recordHash,
    });

    return prisma.auditRootAnchor.create({
      data: {
        tenantCode: code,
        headSequence: head.sequence,
        headRecordHash: head.recordHash,
        hmacSignature,
        anchoredBy,
      },
    });
  }

  static async listEntries(tenantCode = 'hutech') {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const entries = await prisma.sovereignAuditEntry.findMany({
      where: { tenantCode: code },
      orderBy: { sequence: 'desc' },
      take: 50,
      include: {
        piiRetention: {
          select: { retentionStatus: true, purgedAt: true },
        },
      },
    });
    const anchors = await prisma.auditRootAnchor.findMany({
      where: { tenantCode: code },
      orderBy: { headSequence: 'desc' },
      take: 10,
    });
    return { entries, anchors };
  }

  static async verifyTenantChain(tenantCode = 'hutech') {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const [entries, anchors] = await Promise.all([
      prisma.sovereignAuditEntry.findMany({
        where: { tenantCode: code },
        orderBy: { sequence: 'asc' },
        include: { piiRetention: true },
      }),
      prisma.auditRootAnchor.findMany({
        where: { tenantCode: code },
        orderBy: { headSequence: 'asc' },
      }),
    ]);

    return verifyTwoLayerChainPure({ tenantCode: code, entries, anchors });
  }
}

export default SovereignAuditService;
