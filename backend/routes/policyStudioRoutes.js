// backend/routes/policyStudioRoutes.js
// API Routes cho SovGate AI — Dynamic Policy Studio (Phase 1)

import express from 'express';
import { authenticateToken, requireStaffOrDean, requireTenantAccess } from '../middlewares/authMiddleware.js';
import { FACT_CATALOG, ALLOWED_OPERATORS, PRECHECK_DECISIONS } from '../services/FactCatalog.js';
import { PolicyLinterService } from '../services/PolicyLinterService.js';
import { PdfToPolicyService } from '../services/PdfToPolicyService.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import { NotificationService } from '../services/NotificationService.js';
import {
  PolicyImpactSimulatorService,
  applySafeTransitionMitigation,
} from '../services/PolicyImpactSimulatorService.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

const router = express.Router();
const testEmailLimiter = rateLimit({ name: 'policy-studio-test-email', max: 5, windowMs: 60_000 });
const pdfCopilotLimiter = rateLimit({ name: 'policy-studio-pdf-copilot', max: 10, windowMs: 60_000 });
const impactSimLimiter = rateLimit({ name: 'policy-studio-impact-sim', max: 20, windowMs: 60_000 });

// 1. Lấy danh sách Whitelist FACT_CATALOG, Toán tử & 5 trạng thái tiền kiểm
router.get('/fact-catalog', authenticateToken, (_req, res) => {
  res.json({
    success: true,
    data: {
      facts: FACT_CATALOG,
      operators: ALLOWED_OPERATORS,
      decisions: PRECHECK_DECISIONS,
    },
  });
});

// 2. Lấy danh sách 3 Tenant mẫu + phiên bản ACTIVE (ẩn DRAFT & lintReport với role STUDENT)
router.get('/tenants', authenticateToken, async (req, res) => {
  try {
    const isStaff = ['STAFF', 'DEAN', 'ADMIN'].includes(req.user?.role);
    const isAdmin = req.user?.role === 'ADMIN';
    const userTenant = String(req.user?.tenantCode || 'hutech').trim().toLowerCase();
    const tenants = await TenantPolicyService.listTenants();
    const safeTenants = tenants.map((t) => {
      const canSeeDraft = isAdmin || (isStaff && String(t.code || '').toLowerCase() === userTenant);
      return canSeeDraft
        ? t
        : {
            ...t,
            draftVersion: null,
            activeVersion: t.activeVersion ? { ...t.activeVersion, lintReport: null } : null,
          };
    });
    res.json({ success: true, data: safeTenants });
  } catch (err) {
    res.status(500).json({ success: false, message: publicErrorMessage(err, 'GET /policy-studio/tenants') });
  }
});

// 3. Lấy lịch sử phiên bản của 1 Tenant (ẩn DRAFT & lintReport nội bộ nếu là STUDENT)
router.get('/tenants/:tenantCode/versions', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const isStaff = ['STAFF', 'DEAN', 'ADMIN'].includes(req.user?.role);
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const safeTenant = isStaff
      ? tenant
      : {
          ...tenant,
          policyVersions: (tenant.policyVersions || [])
            .filter((v) => v.status !== 'DRAFT')
            .map((v) => ({ ...v, lintReport: null })),
        };
    res.json({ success: true, data: safeTenant });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'GET /policy-studio/versions'),
    });
  }
});

// 4. Cập nhật thông tin đơn vị (Tab 1)
router.patch('/tenants/:tenantCode', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const updated = await TenantPolicyService.updateTenantMetadata(req.params.tenantCode, {
      ...(req.body || {}),
      user: req.user,
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'PATCH /policy-studio/tenants'),
    });
  }
});

function validateBundlePayloadLimits(bundle) {
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) return 'Bundle phải là JSON object hợp lệ.';
  const procs = Array.isArray(bundle.procedures) ? bundle.procedures : [];
  if (procs.length > 20) return 'Vượt giới hạn tối đa 20 thủ tục trong một bundle.';
  for (const p of procs) {
    if (Array.isArray(p?.ruleNodes) && p.ruleNodes.length > 50) {
      return `Thủ tục "${p.code || ''}" vượt giới hạn tối đa 50 mốc kiểm tra.`;
    }
  }
  return null;
}

// 5. Lưu bản nháp DRAFT (Tab 1 & Tab 2)
router.post('/tenants/:tenantCode/draft', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const { bundle, changeSummary } = req.body || {};
    const limitErr = validateBundlePayloadLimits(bundle);
    if (limitErr) return res.status(400).json({ success: false, message: limitErr });

    const draft = await TenantPolicyService.saveDraft(req.params.tenantCode, {
      bundle,
      changeSummary,
      actor: req.user?.username || req.user?.fullName || 'staff',
    });
    res.json({ success: true, data: draft });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 || status === 400 ? err.message : publicErrorMessage(err, 'POST /policy-studio/draft'),
    });
  }
});

// 6. Chạy Policy Linter + 3 Ca Kiểm thử Đối kháng (Tab 2)
router.post('/tenants/:tenantCode/lint', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const { bundle } = req.body || {};
    const limitErr = validateBundlePayloadLimits(bundle);
    if (limitErr) return res.status(400).json({ success: false, message: limitErr });

    const report = PolicyLinterService.lintBundle({
      ...bundle,
      domainType: bundle.domainType || tenant.domainType,
    });
    res.json({ success: true, data: report });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /policy-studio/lint'),
    });
  }
});

// 7. Chạy Dry-Run Simulator (Tab 2)
router.post('/tenants/:tenantCode/dry-run', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const { bundle, procedureCode, serverFacts, clientFormData } = req.body || {};
    if (bundle) {
      const limitErr = validateBundlePayloadLimits(bundle);
      if (limitErr) return res.status(400).json({ success: false, message: limitErr });
    }
    const result = await TenantPolicyService.dryRun(req.params.tenantCode, {
      bundle,
      procedureCode,
      serverFacts,
      clientFormData,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /policy-studio/dry-run'),
    });
  }
});

// 8. PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)
router.post('/tenants/:tenantCode/pdf-to-policy', authenticateToken, requireStaffOrDean, requireTenantAccess, pdfCopilotLimiter, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const { rawText, fileBase64, fileName } = req.body || {};
    const result = await PdfToPolicyService.generateDraftFromRegulation({
      tenantCode: tenant.code,
      tenantName: tenant.name,
      contactUnit: tenant.contactUnit,
      rawText,
      fileBase64,
      fileName,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /policy-studio/pdf-to-policy'),
    });
  }
});

// 9. Publish phiên bản ACTIVE (Bắt buộc đạt Linter + Ghi Audit SHA-256)
router.post('/tenants/:tenantCode/publish', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const { bundle, changeSummary } = req.body || {};
    if (bundle) {
      const limitErr = validateBundlePayloadLimits(bundle);
      if (limitErr) return res.status(400).json({ success: false, message: limitErr });
    }
    const result = await TenantPolicyService.publishPolicy(req.params.tenantCode, {
      bundle,
      changeSummary,
      user: req.user,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    const isBusinessValidation = err.statusCode === 422 || err.statusCode === 404;
    res.status(err.statusCode || 400).json({
      success: false,
      message: isBusinessValidation ? err.message : publicErrorMessage(err, 'POST /policy-studio/publish'),
      lintReport: err.lintReport || null,
    });
  }
});

// 10. Rollback 1-Click về phiên bản cũ (Tab 4)
router.post('/tenants/:tenantCode/rollback', authenticateToken, requireStaffOrDean, requireTenantAccess, async (req, res) => {
  try {
    const { targetVersionId } = req.body || {};
    const restored = await TenantPolicyService.rollbackPolicy(req.params.tenantCode, {
      targetVersionId,
      user: req.user,
    });
    res.json({ success: true, data: restored });
  } catch (err) {
    const isBusinessValidation = err.statusCode === 422 || err.statusCode === 404;
    res.status(err.statusCode || 400).json({
      success: false,
      message: isBusinessValidation ? err.message : publicErrorMessage(err, 'POST /policy-studio/rollback'),
    });
  }
});

// 11. Gửi thử Email cấu hình SMTP (Phase 2 — Tab 1 Policy Studio)
router.post('/tenants/:tenantCode/test-email', authenticateToken, requireStaffOrDean, requireTenantAccess, testEmailLimiter, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const { toEmail, sampleDecision = 'APPROVE' } = req.body || {};
    const result = await NotificationService.sendTestEmail({
      toEmail,
      tenant,
      sampleDecision: sampleDecision === 'REJECT' ? 'REJECT' : 'APPROVE',
    });
    res.json({ success: true, data: result });
  } catch (err) {
    // P0 Security: Không lộ raw lỗi SMTP/Nodemailer ra client — chỉ trả err.message cho lỗi validation 400/404 có chủ đích
    const isClientError = err.statusCode === 400 || err.statusCode === 404;
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: isClientError ? err.message : publicErrorMessage(err, 'POST /policy-studio/test-email'),
    });
  }
});

// 12. Phase 7 — Policy Time-Machine: Mô phỏng Tác động Quy chế Dự thảo trên dữ liệu lịch sử (Read-Only, Zero-PII)
router.post('/tenants/:tenantCode/simulate-impact', authenticateToken, requireStaffOrDean, requireTenantAccess, impactSimLimiter, async (req, res) => {
  try {
    const { bundle, procedureCode = null, includeSandbox = false } = req.body || {};
    if (bundle) {
      const limitErr = validateBundlePayloadLimits(bundle);
      if (limitErr) return res.status(400).json({ success: false, message: limitErr });
    }
    const report = await PolicyImpactSimulatorService.simulateTenantDraft({
      tenantCode: req.tenantCode,
      draftBundle: bundle,
      procedureCode,
      includeSandbox: includeSandbox === true,
    });
    res.json({ success: true, data: report });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: [400, 404, 422].includes(status) ? err.message : publicErrorMessage(err, 'POST /policy-studio/simulate-impact'),
    });
  }
});

// 13. Phase 7 — Áp dụng Chuyển tiếp An toàn (1-Click Mitigation) vào bản dự thảo & chạy lại mô phỏng tức thì
router.post('/tenants/:tenantCode/apply-mitigation', authenticateToken, requireStaffOrDean, requireTenantAccess, impactSimLimiter, async (req, res) => {
  try {
    const { bundle, procedureCode = null, ruleId, includeSandbox = false } = req.body || {};
    const limitErr = validateBundlePayloadLimits(bundle);
    if (limitErr) return res.status(400).json({ success: false, message: limitErr });
    if (!ruleId) {
      return res.status(400).json({ success: false, message: 'Thiếu ruleId để áp dụng chuyển tiếp an toàn.' });
    }

    const { updatedBundle, modifiedRuleId, modifiedRuleLabel } = applySafeTransitionMitigation({
      draftBundle: bundle,
      procedureCode,
      ruleId,
    });

    const newReport = await PolicyImpactSimulatorService.simulateTenantDraft({
      tenantCode: req.tenantCode,
      draftBundle: updatedBundle,
      procedureCode,
      includeSandbox: includeSandbox === true,
    });

    res.json({
      success: true,
      data: {
        updatedBundle,
        modifiedRuleId,
        modifiedRuleLabel,
        report: newReport,
      },
    });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: [400, 404, 422].includes(status)
        ? err.message
        : publicErrorMessage(err, 'POST /policy-studio/apply-mitigation'),
    });
  }
});

export default router;
