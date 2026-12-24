// backend/routes/credentialRoutes.js
// Phase 6 — API Giấy xác nhận số (Digital Credential) & Xác thực QR Công khai không lộ PII
// - Public: GET /api/verify/:recordHash và POST /api/verify/:recordHash/match-subject (không cần đăng nhập)
// - Protected: GET /api/credentials/:tenantCode, GET /api/credentials/by-request/:requestId, POST /api/credentials/:tenantCode/:credentialId/revoke

import express from 'express';
import prisma from '../config/prisma.js';
import { authenticateToken, requireStaffOrDean, requireTenantAccess } from '../middlewares/authMiddleware.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { CredentialService } from '../services/CredentialService.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

export const publicVerifyRouter = express.Router();
export const credentialRouter = express.Router();

const publicVerifyLimiter = rateLimit({ name: 'public-verify-qr', max: 30, windowMs: 60_000 });
const publicMatchLimiter = rateLimit({ name: 'public-verify-match-subject', max: 8, windowMs: 60_000 });
const credReadLimiter = rateLimit({ name: 'credential-read', max: 60, windowMs: 60_000 });
const credWriteLimiter = rateLimit({ name: 'credential-write', max: 20, windowMs: 60_000 });

// =========================================================================
// PUBLIC QR VERIFICATION ROUTES (KHÔNG CẦN ĐĂNG NHẬP, KHÔNG LỘ PII THÔ)
// =========================================================================

// GET /api/verify/:recordHash
publicVerifyRouter.get('/:recordHash', publicVerifyLimiter, async (req, res) => {
  try {
    const result = await CredentialService.verifyPublicByRecordHash(req.params.recordHash);
    const httpCode = result.status === 'NOT_FOUND' ? 404 : 200;
    res.status(httpCode).json({ success: result.status !== 'NOT_FOUND', data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /api/verify/:recordHash') });
  }
});

// POST /api/verify/:recordHash/match-subject (dùng POST + rate limiter chặt 8 req/phút chống brute-force đoán tên)
publicVerifyRouter.post('/:recordHash/match-subject', publicMatchLimiter, async (req, res) => {
  try {
    const subjectName = String(req.body?.subjectName || '').trim();
    if (!subjectName || subjectName.length > 120) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập họ tên người được cấp (tối đa 120 ký tự) để đối chiếu.',
      });
    }
    const result = await CredentialService.verifyPublicByRecordHash(req.params.recordHash, {
      subjectNameQuery: subjectName,
    });
    const httpCode = result.status === 'NOT_FOUND' ? 404 : 200;
    res.status(httpCode).json({ success: result.status !== 'NOT_FOUND', data: result });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: publicErrorMessage(err, 'POST /api/verify/:recordHash/match-subject'),
    });
  }
});

// =========================================================================
// PROTECTED CREDENTIAL MANAGEMENT ROUTES
// =========================================================================

// GET /api/credentials/by-request/:requestId (Sinh viên chủ hồ sơ hoặc Cán bộ cùng đơn vị)
credentialRouter.get('/by-request/:requestId', authenticateToken, credReadLimiter, async (req, res) => {
  try {
    const reqRecord = await prisma.studentRequest.findFirst({
      where: { OR: [{ id: req.params.requestId }, { requestCode: req.params.requestId }] },
      select: { id: true, tenantCode: true, studentId: true, status: true, contextCapsule: true },
    });
    if (!reqRecord) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ.' });
    }

    const userRole = req.user?.role;
    const userTenant = String(req.user?.tenantCode || 'hutech').trim().toLowerCase();
    const reqTenant = String(reqRecord.tenantCode || 'hutech').trim().toLowerCase();

    if (userRole === 'STUDENT') {
      if (reqRecord.studentId !== req.user.id || userTenant !== reqTenant) {
        return res.status(403).json({ success: false, message: 'Bạn không có quyền xem Giấy xác nhận số của hồ sơ này.' });
      }
    } else if (userRole !== 'ADMIN' && userTenant !== reqTenant) {
      return res.status(403).json({ success: false, message: 'Không được phép truy cập chéo đơn vị.' });
    }

    let payload = await CredentialService.getCredentialByRequestId(reqRecord.id);
    // Nếu hồ sơ đã APPROVED từ trước Phase 6 nhưng chưa có DigitalCredential -> cấp bù tự động (KHÔNG bao giờ lấy tên STUDENT làm người duyệt!)
    if (!payload && reqRecord.status === 'APPROVED') {
      const realReviewer =
        reqRecord.contextCapsule?.reviewedBy ||
        (userRole !== 'STUDENT' ? req.user?.fullName || req.user?.username : null) ||
        'Hệ thống SovGate (Cấp bù từ hồ sơ đã duyệt)';
      await CredentialService.issueCredentialForApprovedRequest({
        requestId: reqRecord.id,
        actorName: realReviewer,
      });
      payload = await CredentialService.getCredentialByRequestId(reqRecord.id);
    }

    if (!payload) {
      return res.status(404).json({
        success: false,
        message: 'Hồ sơ này chưa được phê duyệt để cấp Giấy xác nhận số.',
      });
    }

    res.json({ success: true, data: payload });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /credentials/by-request') });
  }
});

// GET /api/credentials/:tenantCode (Cán bộ/Admin xem danh sách Chứng thư số của đơn vị)
credentialRouter.get('/:tenantCode', authenticateToken, requireStaffOrDean, requireTenantAccess, credReadLimiter, async (req, res) => {
  try {
    const list = await CredentialService.listCredentials(req.tenantCode);
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /credentials/:tenantCode') });
  }
});

// POST /api/credentials/:tenantCode/:credentialId/revoke (Cán bộ/Admin thu hồi chứng thư số, bắt buộc lý do)
credentialRouter.post(
  '/:tenantCode/:credentialId/revoke',
  authenticateToken,
  requireStaffOrDean,
  requireTenantAccess,
  credWriteLimiter,
  async (req, res) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      const result = await CredentialService.revokeCredential({
        tenantCode: req.tenantCode,
        credentialId: req.params.credentialId,
        actorName: req.user?.username || req.user?.fullName || 'STAFF',
        reason,
      });
      res.json({ success: true, data: result });
    } catch (err) {
      const status = err.statusCode || 400;
      res.status(status).json({
        success: false,
        message: status === 400 || status === 404 ? err.message : publicErrorMessage(err, 'POST /credentials/revoke'),
      });
    }
  }
);

export default { publicVerifyRouter, credentialRouter };
