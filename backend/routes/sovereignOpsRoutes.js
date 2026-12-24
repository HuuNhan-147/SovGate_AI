// backend/routes/sovereignOpsRoutes.js
// Phase 5 — API Vận hành & Chủ quyền Dữ liệu:
// - Append-only CaseCheck Timeline
// - Incident Recovery (Gom nhóm WAITING_SOURCE + Version Pinning)
// - Two-Layer Salted SHA-256 Audit (VALID / EXPIRED / TAMPERED) + Nghị định 13 PII Purge + Root Hash Anchoring

import express from 'express';
import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { authenticateToken, requireStaffOrDean, requireTenantAccess } from '../middlewares/authMiddleware.js';
import { IncidentRecoveryService } from '../services/IncidentRecoveryService.js';
import { SovereignAuditService } from '../services/SovereignAuditService.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

const router = express.Router();

// 1. Lấy Append-only CaseCheck Timeline của 1 hồ sơ
router.get('/:tenantCode/cases/:requestId/checks', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const checks = await IncidentRecoveryService.getCaseChecks(req.tenantCode, req.params.requestId);
    res.json({ success: true, data: checks });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/checks') });
  }
});

// 2. Lấy danh sách nhóm sự cố nguồn Incident của đơn vị (Tab 3)
router.get('/:tenantCode/incidents', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const incidents = await IncidentRecoveryService.listIncidents(req.tenantCode);
    res.json({ success: true, data: incidents });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/incidents') });
  }
});

// 3. Tạo 1 sự cố nguồn mẫu (WAITING_SOURCE) cho mục đích kiểm thử / demo Incident Recovery trên Tab 3
router.post('/:tenantCode/incidents/simulate', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    const firstProc = activeVersion?.bundle?.procedures?.[0];

    const student =
      (await prisma.student.findFirst({ where: { tenantCode: tenant.code }, orderBy: { createdAt: 'asc' } })) ||
      (await prisma.student.findFirst({ orderBy: { createdAt: 'asc' } }));
    const reqType =
      (await prisma.requestType.findFirst({ where: { code: 'STUDENT_CONFIRMATION' } })) ||
      (await prisma.requestType.findFirst());

    if (!student || !reqType) {
      return res.status(400).json({ success: false, message: 'Chưa có dữ liệu nền sinh viên/loại hồ sơ để giả lập sự cố.' });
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
router.post('/:tenantCode/incidents/:incidentId/recover', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const result = await IncidentRecoveryService.recoverIncidentGroup({
      tenantCode: req.tenantCode,
      incidentId: req.params.incidentId,
      actor: req.user?.username || req.user?.fullName || 'STAFF',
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

// 5. Danh sách Sổ cái Two-Layer SHA-256 & các Root Hash Anchors (Tab 4)
router.get('/:tenantCode/audit/entries', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const data = await SovereignAuditService.listEntries(req.tenantCode);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /sovereign-ops/audit/entries') });
  }
});

// 6. Ghi 1 bản ghi mẫu có PII vào Two-Layer Ledger (dùng để kiểm thử luồng VALID -> PURGE -> EXPIRED ngay trên Tab 4)
router.post('/:tenantCode/audit/sample', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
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

// 7. Kiểm chứng toàn vẹn chuỗi Two-Layer SHA-256 + Root Hash Anchoring (VALID / EXPIRED / TAMPERED)
router.post('/:tenantCode/audit/verify', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const report = await SovereignAuditService.verifyTenantChain(req.tenantCode);
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'POST /sovereign-ops/audit/verify') });
  }
});

// 8. Xóa PII đúng hạn Nghị định 13 (chuyển sang EXPIRED hợp lệ kèm block PII_PURGED_BY_RETENTION_JOB)
router.post('/:tenantCode/audit/:entryId/purge-pii', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const result = await SovereignAuditService.purgeExpiredPii({
      tenantCode: req.tenantCode,
      targetEntryId: req.params.entryId,
      actorId: req.user?.username || 'RETENTION_JOB',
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
router.post('/:tenantCode/audit/anchor', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const anchor = await SovereignAuditService.createRootAnchor({
      tenantCode: req.tenantCode,
      anchoredBy: req.user?.username || req.user?.fullName || 'STAFF',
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
