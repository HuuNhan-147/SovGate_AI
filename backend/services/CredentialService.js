// backend/services/CredentialService.js
// Phase 6 — Cấp Giấy xác nhận số, sinh Mã QR công khai không lộ PII & Kiểm chứng 4 trạng thái chuẩn
// Trạng thái công khai: VALID | REVOKED | TAMPERED | NOT_FOUND
// Khi Audit đã xóa PII theo Nghị định 13 (EXPIRED), trang QR vẫn báo VALID kèm đối chiếu subjectMatchHash (MATCH/NOT_MATCH).

import crypto from 'crypto';
import QRCode from 'qrcode';
import prisma from '../config/prisma.js';
import { TenantPolicyService } from './TenantPolicyService.js';
import { SovereignAuditService, verifyTwoLayerChainPure } from './SovereignAuditService.js';
import { DigitalSignatureAdapter } from './DigitalSignatureAdapter.js';

export function normalizeSubjectName(fullName = '') {
  return String(fullName || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Che mờ họ tên theo Nghị định 13 (VD: "Nguyễn Văn Mẫu" -> "C** H** N***")
 */
export function maskVietnameseName(fullName = '') {
  const cleaned = String(fullName || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '***';
  return cleaned
    .split(' ')
    .map((word) => {
      const chars = Array.from(word);
      if (chars.length <= 1) return '*';
      return chars[0] + '*'.repeat(Math.min(4, chars.length - 1));
    })
    .join(' ');
}

export function computeSubjectMatchHash(fullName, caseCode, salt) {
  const normalized = normalizeSubjectName(fullName);
  return crypto
    .createHash('sha256')
    .update(`${normalized}|${String(caseCode || '').trim()}|${String(salt || '')}`)
    .digest('hex');
}

export function verifySubjectNameMatch({ candidateName, caseCode, subjectSalt, expectedHash }) {
  if (!candidateName || !String(candidateName).trim() || !expectedHash) return null;
  const computed = computeSubjectMatchHash(candidateName, caseCode, subjectSalt);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(String(expectedHash), 'hex');
  if (a.length !== b.length) return 'NOT_MATCH';
  return crypto.timingSafeEqual(a, b) ? 'MATCH' : 'NOT_MATCH';
}

export function getPublicVerifyUrl(recordHash) {
  const base = (process.env.FRONTEND_PUBLIC_URL || 'http://localhost:5173').replace(/\/+$/, '');
  return `${base}/verify/${encodeURIComponent(recordHash)}`;
}

/**
 * Hàm thuần đánh giá 4 trạng thái công khai của trang /verify/:recordHash (dễ kiểm thử độc lập)
 */
export function evaluatePublicVerificationPure({
  credential,
  tenant,
  auditChainReport,
  subjectNameQuery = '',
}) {
  if (!credential) {
    return {
      status: 'NOT_FOUND',
      statusLabel: 'Không tìm thấy văn bản',
      message: 'Mã xác thực không tồn tại trong hệ thống SovGate AI.',
      verifiedAt: new Date().toISOString(),
    };
  }

  const matchedAudit = (auditChainReport?.entries || []).find(
    (e) => e.recordHash === credential.recordHash
  );

  // Kiểm tra toàn vẹn chuỗi băm 2 lớp & Root Hash Anchor
  const isTampered =
    !auditChainReport ||
    !auditChainReport.chainValid ||
    !matchedAudit ||
    matchedAudit.status === 'TAMPERED' ||
    auditChainReport.anchorStatus === 'TAMPERED';

  const piiPurged = matchedAudit?.status === 'EXPIRED';

  let status = 'VALID';
  let statusLabel = piiPurged
    ? 'Hợp lệ (Đã ẩn danh PII theo Nghị định 13)'
    : 'Văn bản hợp lệ';
  let message = piiPurged
    ? 'Văn bản được cấp hợp lệ và chuỗi băm nguyên vẹn. Dữ liệu định danh gốc đã được xóa đúng hạn theo Nghị định 13/2023/NĐ-CP.'
    : 'Văn bản được cấp hợp lệ, chuỗi băm Two-Layer SHA-256 nguyên vẹn và chưa bị thu hồi.';

  if (isTampered) {
    status = 'TAMPERED';
    statusLabel = 'Cảnh báo: Phát hiện can thiệp dữ liệu';
    message =
      auditChainReport?.tamperReason ||
      'Chuỗi băm kiểm toán hoặc mốc Root Hash Anchor không khớp. Không sử dụng văn bản này.';
  } else if (credential.status === 'REVOKED') {
    status = 'REVOKED';
    statusLabel = 'Văn bản đã bị thu hồi';
    message = `Văn bản từng được cấp nhưng đã bị cơ quan có thẩm quyền thu hồi${
      credential.revokeReason ? `: ${credential.revokeReason}` : '.'
    }`;
  }

  // P1: Chỉ cho phép đối chiếu họ tên qua subjectMatchHash khi văn bản đang VALID (tránh gây hiểu nhầm khi REVOKED/TAMPERED)
  const subjectMatch =
    status === 'VALID' && subjectNameQuery
      ? verifySubjectNameMatch({
          candidateName: subjectNameQuery,
          caseCode: credential.caseCode,
          subjectSalt: credential.subjectSalt,
          expectedHash: credential.subjectMatchHash,
        })
      : null;

  // Tuyệt đối không trả subjectSalt, subjectMatchHash, hay bất kỳ PII thô nào ra public response
  return {
    status,
    statusLabel,
    message,
    piiPurged,
    subjectMatch,
    credential: {
      caseCode: credential.caseCode,
      tenantCode: credential.tenantCode,
      tenantName: tenant?.name || credential.tenantCode,
      contactUnit: tenant?.contactUnit || 'Bộ phận Một cửa',
      procedureCode: credential.procedureCode,
      procedureName: credential.procedureName,
      policyVersion: credential.policyVersion,
      displayNameMasked: credential.displayNameMasked,
      signatureProvider: credential.signatureProvider,
      signatureLabel:
        credential.signatureReceipt?.label ||
        (credential.signatureProvider === 'VNPT_SMARTCA'
          ? 'Chữ ký số từ xa VNPT SmartCA'
          : 'Con dấu xác thực điện tử Sandbox'),
      sealCode: credential.signatureReceipt?.sealCode || credential.signatureReceipt?.transactionId || null,
      approvedAt: credential.approvedAt,
      revokedAt: credential.revokedAt || null,
      revokeReason: credential.status === 'REVOKED' ? credential.revokeReason || null : null,
      recordHash: credential.recordHash,
      anchorStatus: auditChainReport?.anchorStatus || 'NO_ANCHOR_YET',
    },
    verifiedAt: new Date().toISOString(),
  };
}

export class CredentialService {
  /**
   * Tự động cấp DigitalCredential + QR Code khi cán bộ bấm APPROVE (idempotent theo requestId)
   */
  static async issueCredentialForApprovedRequest({ requestId, actorName = 'Cán bộ phê duyệt', note = '' }) {
    const reqRecord = await prisma.studentRequest.findFirst({
      where: { OR: [{ id: requestId }, { requestCode: requestId }] },
      include: {
        student: true,
        requestType: true,
      },
    });

    if (!reqRecord) {
      const err = new Error('Không tìm thấy hồ sơ để cấp Giấy xác nhận số.');
      err.statusCode = 404;
      throw err;
    }

    const existing = await prisma.digitalCredential.findUnique({
      where: { requestId: reqRecord.id },
    });
    if (existing) {
      const verifyUrl = getPublicVerifyUrl(existing.recordHash);
      const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });
      return { credential: existing, verifyUrl, qrCodeDataUrl, alreadyIssued: true };
    }

    const tenantCode = (reqRecord.tenantCode || reqRecord.inputData?.tenantCode || 'hutech').trim().toLowerCase();
    const policyVersion = reqRecord.policyVersion || reqRecord.inputData?.policyVersion || 'v1.0';
    const procedureCode = reqRecord.inputData?.procedureCode || reqRecord.requestType?.code || 'STUDENT_CONFIRMATION';
    const procedureName =
      reqRecord.inputData?.procedureName || reqRecord.requestType?.name || 'Giấy xác nhận hồ sơ';
    const fullName = reqRecord.student?.fullName || reqRecord.inputData?.fullName || 'Người nộp hồ sơ';

    // 1. Ghi block CREDENTIAL_ISSUED vào Two-Layer Sovereign Audit Ledger để nhận recordHash bất biến
    const auditEntry = await SovereignAuditService.appendEntry({
      tenantCode,
      actorId: actorName,
      action: 'CREDENTIAL_ISSUED',
      policyVersion,
      beforeState: { status: 'ESCALATED', requestCode: reqRecord.requestCode },
      afterState: { status: 'APPROVED', requestCode: reqRecord.requestCode, procedureCode },
      piiPayload: {
        requestCode: reqRecord.requestCode,
        studentCode: reqRecord.student?.studentCode || null,
        fullName,
        reviewerNote: note || null,
      },
      retentionPolicyId: 'ND13_7D',
    });

    // 2. Ký số (SandboxSealAdapter hoặc VNPT SmartCA nếu đã bật cấu hình)
    const signatureReceipt = await DigitalSignatureAdapter.signDocument({
      tenantCode,
      caseCode: reqRecord.requestCode,
      recordHash: auditEntry.recordHash,
      signerName: actorName,
    });

    // 3. Tạo displayNameMasked + subjectMatchHash (KHÔNG lưu PII thô trong DigitalCredential)
    const subjectSalt = crypto.randomBytes(16).toString('hex');
    const displayNameMasked = maskVietnameseName(fullName);
    const subjectMatchHash = computeSubjectMatchHash(fullName, reqRecord.requestCode, subjectSalt);

    let credential;
    try {
      credential = await prisma.digitalCredential.create({
        data: {
          tenantCode,
          requestId: reqRecord.id,
          caseCode: reqRecord.requestCode,
          procedureCode,
          procedureName,
          policyVersion,
          recordHash: auditEntry.recordHash,
          displayNameMasked,
          subjectMatchHash,
          subjectSalt,
          signatureProvider: signatureReceipt.provider,
          signatureReceipt,
          status: 'ACTIVE',
          approvedBy: actorName,
          approvedAt: new Date(),
        },
      });
    } catch (createErr) {
      // P0: Bắt race condition P2002 khi 2 request cấp chứng thư đồng thời -> trả bản ghi đã tồn tại idempotently
      if (createErr?.code === 'P2002') {
        const raced = await prisma.digitalCredential.findUnique({ where: { requestId: reqRecord.id } });
        if (raced) {
          const racedUrl = getPublicVerifyUrl(raced.recordHash);
          const racedQr = await QRCode.toDataURL(racedUrl, { width: 220, margin: 1 });
          return { credential: raced, verifyUrl: racedUrl, qrCodeDataUrl: racedQr, alreadyIssued: true };
        }
      }
      throw createErr;
    }

    const verifyUrl = getPublicVerifyUrl(credential.recordHash);
    const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });

    return { credential, verifyUrl, qrCodeDataUrl, alreadyIssued: false };
  }

  /**
   * Thu hồi Giấy xác nhận số (bắt buộc nhập lý do) -> ghi block CREDENTIAL_REVOKED vào Two-Layer Audit
   */
  static async revokeCredential({ tenantCode, credentialId, actorName = 'STAFF', reason = '' }) {
    const trimmedReason = String(reason || '').trim();
    if (!trimmedReason) {
      const err = new Error('Bắt buộc phải nhập lý do thu hồi văn bản.');
      err.statusCode = 400;
      throw err;
    }

    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    const credential = await prisma.digitalCredential.findFirst({
      where: { id: credentialId, tenantCode: code },
    });
    if (!credential) {
      const err = new Error('Không tìm thấy Giấy xác nhận số thuộc đơn vị này.');
      err.statusCode = 404;
      throw err;
    }
    if (credential.status === 'REVOKED') {
      return { alreadyRevoked: true, credential };
    }

    const revokeAudit = await SovereignAuditService.appendEntry({
      tenantCode: code,
      actorId: actorName,
      action: 'CREDENTIAL_REVOKED',
      policyVersion: credential.policyVersion,
      beforeState: { caseCode: credential.caseCode, status: 'ACTIVE' },
      afterState: { caseCode: credential.caseCode, status: 'REVOKED', revokeReason: trimmedReason },
      piiPayload: { caseCode: credential.caseCode, revokeReason: trimmedReason },
      retentionPolicyId: 'ND13_7D',
    });

    const updated = await prisma.digitalCredential.update({
      where: { id: credential.id },
      data: {
        status: 'REVOKED',
        revokedAt: new Date(),
        revokedBy: actorName,
        revokeReason: trimmedReason,
        revokedRecordHash: revokeAudit.recordHash,
      },
    });

    return { alreadyRevoked: false, credential: updated, revokeAudit };
  }

  static async listCredentials(tenantCode = 'hutech') {
    const code = String(tenantCode || 'hutech').trim().toLowerCase();
    return prisma.digitalCredential.findMany({
      where: { tenantCode: code },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        tenantCode: true,
        requestId: true,
        caseCode: true,
        procedureCode: true,
        procedureName: true,
        policyVersion: true,
        recordHash: true,
        displayNameMasked: true,
        signatureProvider: true,
        signatureReceipt: true,
        status: true,
        approvedBy: true,
        approvedAt: true,
        revokedAt: true,
        revokedBy: true,
        revokeReason: true,
      },
    });
  }

  static async getCredentialByRequestId(requestId) {
    const credential = await prisma.digitalCredential.findFirst({
      where: { OR: [{ requestId }, { caseCode: requestId }] },
    });
    if (!credential) return null;

    const tenant = await TenantPolicyService.getTenantWithVersions(credential.tenantCode).catch(() => null);
    const verifyUrl = getPublicVerifyUrl(credential.recordHash);
    const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });

    return {
      credential: {
        id: credential.id,
        tenantCode: credential.tenantCode,
        tenantName: tenant?.name || credential.tenantCode,
        contactUnit: tenant?.contactUnit || 'Bộ phận Một cửa',
        requestId: credential.requestId,
        caseCode: credential.caseCode,
        procedureCode: credential.procedureCode,
        procedureName: credential.procedureName,
        policyVersion: credential.policyVersion,
        recordHash: credential.recordHash,
        displayNameMasked: credential.displayNameMasked,
        signatureProvider: credential.signatureProvider,
        signatureReceipt: credential.signatureReceipt,
        status: credential.status,
        approvedBy: credential.approvedBy,
        approvedAt: credential.approvedAt,
        revokedAt: credential.revokedAt,
        revokeReason: credential.revokeReason,
      },
      verifyUrl,
      qrCodeDataUrl,
    };
  }

  /**
   * Xác thực công khai không cần đăng nhập theo recordHash (trả về 4 trạng thái chuẩn, tuyệt đối không lộ PII thô)
   */
  static async verifyPublicByRecordHash(recordHash, { subjectNameQuery = '' } = {}) {
    const cleanHash = String(recordHash || '').trim();
    if (!cleanHash) {
      return evaluatePublicVerificationPure({ credential: null });
    }

    const credential = await prisma.digitalCredential.findUnique({
      where: { recordHash: cleanHash },
    });
    if (!credential) {
      return evaluatePublicVerificationPure({ credential: null });
    }

    const [tenant, auditChainReport] = await Promise.all([
      prisma.tenant.findUnique({
        where: { code: credential.tenantCode },
        select: { code: true, name: true, contactUnit: true },
      }),
      SovereignAuditService.verifyTenantChain(credential.tenantCode),
    ]);

    return evaluatePublicVerificationPure({
      credential,
      tenant,
      auditChainReport,
      subjectNameQuery,
    });
  }
}

export default CredentialService;
