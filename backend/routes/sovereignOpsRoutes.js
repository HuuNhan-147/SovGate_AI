// backend/routes/sovereignOpsRoutes.js
// Phase 5 — API Vận hành & Chủ quyền Dữ liệu:
// - Append-only CaseCheck Timeline
// - Incident Recovery (Gom nhóm WAITING_SOURCE + Version Pinning)
// - Two-Layer Salted SHA-256 Audit (VALID / EXPIRED / TAMPERED) + Nghị định 13 PII Purge + Root Hash Anchoring

import express from 'express';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { authenticateToken, requireStaffOrDean, requireTenantAccess } from '../middlewares/authMiddleware.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { IncidentRecoveryService } from '../services/IncidentRecoveryService.js';
import { SovereignAuditService } from '../services/SovereignAuditService.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

const router = express.Router();

const opsReadLimiter = rateLimit({ name: 'sovereign-ops-read', max: 60, windowMs: 60_000 });
const opsWriteLimiter = rateLimit({ name: 'sovereign-ops-write', max: 20, windowMs: 60_000 });
const auditVerifyLimiter = rateLimit({ name: 'sovereign-audit-verify', max: 10, windowMs: 60_000 });

// 1. Lấy Append-only CaseCheck Timeline của 1 hồ sơ (chặn IDOR nếu là STUDENT xem hồ sơ người khác)
router.get('/:tenantCode/cases/:requestId/checks', authenticateToken, requireTenantAccess, opsReadLimiter, async (req, res) => {
  try {
    if (req.user?.role === 'STUDENT') {
      const targetReq = await prisma.studentRequest.findFirst({
        where: { id: req.params.requestId, tenantCode: req.tenantCode },
        select: { studentId: true },
      });
      if (!targetReq || targetReq.studentId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xem lịch sử kiểm tra của hồ sơ này.',
        });
      }
    }
    const checks = await IncidentRecoveryService.getCaseChecks(req.tenantCode, req.params.requestId);
    res.json({ success: true, data: checks });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/checks') });
  }
});

// 2. Lấy danh sách nhóm sự cố nguồn Incident của đơn vị (chỉ Cán bộ/Admin đơn vị)
router.get('/:tenantCode/incidents', authenticateToken, requireStaffOrDean, requireTenantAccess, opsReadLimiter, async (req, res) => {
  try {
    const incidents = await IncidentRecoveryService.listIncidents(req.tenantCode);
    res.json({ success: true, data: incidents });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/incidents') });
  }
});

// 3. Tạo 1 sự cố nguồn mẫu (WAITING_SOURCE) cho mục đích kiểm thử / demo Incident Recovery trên Tab 3
router.post('/:tenantCode/incidents/simulate', authenticateToken, requireStaffOrDean, requireTenantAccess, opsWriteLimiter, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    const firstProc = activeVersion?.bundle?.procedures?.[0];

    // Chỉ lấy sinh viên thuộc ĐÚNG đơn vị (không fallback sang đơn vị khác để tránh rò rỉ Cross-Tenant)
    const student = await prisma.student.findFirst({
      where: { tenantCode: tenant.code },
      orderBy: { createdAt: 'asc' },
    });
    const reqType =
      (await prisma.requestType.findFirst({ where: { code: 'STUDENT_CONFIRMATION' } })) ||
      (await prisma.requestType.findFirst());

    if (!student || !reqType) {
      return res.status(400).json({
        success: false,
        message: `Chưa có dữ liệu nền sinh viên thuộc đơn vị [${tenant.code}] để giả lập sự cố.`,
      });
    }

    const prefix = tenant.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    const requestCode = `${prefix}-WS-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const waitingReq = await prisma.studentRequest.create({
      data: {
        tenantCode: tenant.code,
        policyVersion: activeVersion?.version || 'v1.0',
        requestCode,
        studentId: student.id,
        requestTypeId: reqType.id,
        status: 'PENDING',
        decision: 'WAITING_SOURCE',
        escalationReason: 'Cổng ERP Học phí đang TIMEOUT — giữ nguyên hồ sơ chờ kiểm tra lại (không từ chối oan).',
        inputData: {
          tenantCode: tenant.code,
          procedureCode: firstProc?.code || 'PROC_1',
          procedureName: firstProc?.name || 'Thủ tục hành chính',
          policyVersion: activeVersion?.version || 'v1.0',
          purpose: 'Hồ sơ gặp lỗi nguồn ERP tạm thời',
          quantity: 1,
        },
        contextCapsule: {
          tenantCode: tenant.code,
          procedureCode: firstProc?.code || 'PROC_1',
          policyVersion: activeVersion?.version || 'v1.0',
          precheckDecision: 'WAITING_SOURCE',
          sourceClause: 'Nguyên tắc vận hành D2 — Bảo vệ hồ sơ khi lỗi nguồn',
        },
      },
    });

    const check1 = await IncidentRecoveryService.recordCaseCheck({
      tenantCode: tenant.code,
      requestId: waitingReq.id,
      policyVersion: activeVersion?.version || 'v1.0',
      factSource: 'ERP_TUITION_GATEWAY',
      evaluatedNodes: [
        {
          nodeId: 'SYSTEM_SOURCE_GUARD',
          label: 'Kiểm tra kết nối cổng ERP học phí',
          status: 'WAITING_SOURCE',
          decision: 'WAITING_SOURCE',
        },
      ],
      resultDecision: 'WAITING_SOURCE',
    });

    const incident = await IncidentRecoveryService.openOrGroupIncident({
      tenantCode: tenant.code,
      sourceKey: 'ERP_TUITION_GATEWAY',
      errorSignature: 'TIMEOUT',
      requestId: waitingReq.id,
    });

    res.status(201).json({
      success: true,
      data: { incident, request: waitingReq, initialCheck: check1 },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'POST /sovereign-ops/incidents/simulate') });
  }
});

// 4. Phục hồi nguồn & Kiểm tra lại nhóm Incident (Version Pinning + Append-only CaseCheck)
router.post('/:tenantCode/incidents/:incidentId/recover', authenticateToken, requireStaffOrDean, requireTenantAccess, opsWriteLimiter, async (req, res) => {
  try {
    const result = await IncidentRecoveryService.recoverIncidentGroup({
      tenantCode: req.tenantCode,
      incidentId: req.params.incidentId,
      actor: req.user?.username || req.user?.id || 'STAFF',
    });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /sovereign-ops/incidents/recover'),
    });
  }
});

// 5. Danh sách Sổ cái Two-Layer SHA-256 & các Root Hash Anchors (chỉ Cán bộ/Admin đơn vị)
router.get('/:tenantCode/audit/entries', authenticateToken, requireStaffOrDean, requireTenantAccess, opsReadLimiter, async (req, res) => {
  try {
    const data = await SovereignAuditService.listEntries(req.tenantCode);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/audit/entries') });
  }
});

// 6. Ghi 1 bản ghi mẫu có PII vào Two-Layer Ledger (dùng để kiểm thử luồng VALID -> PURGE -> EXPIRED ngay trên Tab 4)
router.post('/:tenantCode/audit/sample', authenticateToken, requireStaffOrDean, requireTenantAccess, opsWriteLimiter, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE');
    const entry = await SovereignAuditService.appendEntry({
      tenantCode: tenant.code,
      actorId: req.user?.username || req.user?.id || 'STAFF',
      action: 'SOVEREIGN_CASE_VERIFIED',
      policyVersion: activeVersion?.version || 'v1.0',
      afterState: { status: 'PRECHECK_PASSED', tenantCode: tenant.code },
      piiPayload: {
        cccdMaskedNote: 'Dữ liệu định danh lưu trong bảng PiiRetentionStore có kỳ hạn Nghị định 13',
        sampleCode: `CASE-${Date.now().toString().slice(-4)}`,
      },
      retentionPolicyId: 'ND13_7D',
    });
    res.status(201).json({ success: true, data: entry });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'POST /sovereign-ops/audit/sample') });
  }
});

// 7. Kiểm chứng toàn vẹn chuỗi Two-Layer SHA-256 + Root Hash Anchoring (chỉ Cán bộ/Admin + Rate Limit)
router.post('/:tenantCode/audit/verify', authenticateToken, requireStaffOrDean, requireTenantAccess, auditVerifyLimiter, async (req, res) => {
  try {
    const report = await SovereignAuditService.verifyTenantChain(req.tenantCode);
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'POST /sovereign-ops/audit/verify') });
  }
});

// 8. Xóa PII đúng hạn Nghị định 13 (chuyển sang EXPIRED hợp lệ kèm block PII_PURGED_BY_RETENTION_JOB)
router.post('/:tenantCode/audit/:entryId/purge-pii', authenticateToken, requireStaffOrDean, requireTenantAccess, opsWriteLimiter, async (req, res) => {
  try {
    const result = await SovereignAuditService.purgeExpiredPii({
      tenantCode: req.tenantCode,
      targetEntryId: req.params.entryId,
      actorId: req.user?.username || req.user?.id || 'STAFF',
    });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 || status === 400 ? err.message : publicErrorMessage(err, 'POST /sovereign-ops/audit/purge-pii'),
    });
  }
});

// 9. Chốt mốc Periodic Root Hash Anchoring (chống DBA tự re-hash toàn bộ chuỗi)
router.post('/:tenantCode/audit/anchor', authenticateToken, requireStaffOrDean, requireTenantAccess, opsWriteLimiter, async (req, res) => {
  try {
    const anchor = await SovereignAuditService.createRootAnchor({
      tenantCode: req.tenantCode,
      anchoredBy: req.user?.username || req.user?.id || 'STAFF',
    });
    res.status(201).json({ success: true, data: anchor });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 400 ? err.message : publicErrorMessage(err, 'POST /sovereign-ops/audit/anchor'),
    });
  }
});

export default router;
