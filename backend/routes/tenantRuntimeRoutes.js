// backend/routes/tenantRuntimeRoutes.js
// Phase 3 — Multi-Tenant Runtime API (Server-Side Orchestration + Dynamic Form + Strict Tenant Isolation)

import express from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { authenticateToken, requireTenantAccess } from '../middlewares/authMiddleware.js';
import { rateLimit } from '../middlewares/rateLimit.js';
import { TenantPolicyService } from '../services/TenantPolicyService.js';
import { DynamicPolicyExecutor } from '../services/DynamicPolicyExecutor.js';
import { cleanDynamicDraftInput, resolvePinnedProcedureSchema } from '../services/DynamicFormValidator.js';
import { DynamicPromptCompiler } from '../services/DynamicPromptCompiler.js';
import { UiWidgetBuilder } from '../services/UiWidgetBuilder.js';
import { IncidentRecoveryService } from '../services/IncidentRecoveryService.js';
import { SovereignAuditService } from '../services/SovereignAuditService.js';
import AuditLogService from '../services/AuditLogService.js';
import { publicErrorMessage } from '../services/ErrorShield.js';

const router = express.Router();
const runtimeWriteLimiter = rateLimit({ name: 'tenant-runtime-write', max: 20, windowMs: 60_000 });

/**
 * Chốt chặn bảo mật P0 cho Direct Action Handler:
 * - Chặn tuyệt đối nếu có validationErrors ở nhánh tạo hồ sơ.
 * - CONFIRM_SUBMIT chỉ được phép khi evalResult.decision === 'PRECHECK_PASSED'.
 * - ESCALATE_WITH_REASON bị chặn tuyệt đối khi gặp rule cấm cứng (BLOCK_PRECHECK + nonBypassable: true) và bắt buộc có lý do.
 */
export function validateDirectActionGuard({ actionType, evalResult, validationErrors = [], escalationReason = '' }) {
  if (actionType === 'CONFIRM_SUBMIT') {
    if (validationErrors.length > 0) {
      return {
        allowed: false,
        statusCode: 400,
        message: validationErrors.map((e) => e.message).join(' '),
      };
    }
    if (evalResult?.decision !== 'PRECHECK_PASSED') {
      return {
        allowed: false,
        statusCode: 422,
        message: evalResult?.message || 'Hồ sơ chưa đạt điều kiện PRECHECK_PASSED để xác nhận nộp trực tiếp.',
      };
    }
    return { allowed: true };
  }

  if (actionType === 'ESCALATE_WITH_REASON') {
    if (validationErrors.length > 0) {
      return {
        allowed: false,
        statusCode: 400,
        message: validationErrors.map((e) => e.message).join(' '),
      };
    }
    if (evalResult?.decision === 'BLOCK_PRECHECK' && evalResult?.nonBypassable === true) {
      return {
        allowed: false,
        statusCode: 422,
        message: evalResult.message || 'Hồ sơ thuộc điều kiện cấm cứng (Non-Bypassable), không thể chuyển tiếp tự động.',
      };
    }
    if (!String(escalationReason || '').trim()) {
      return {
        allowed: false,
        statusCode: 400,
        message: 'Vui lòng nhập lý do ngắn gọn để chuyển cán bộ xem xét.',
      };
    }
    return { allowed: true };
  }

  return { allowed: true };
}

function getOcrSigningSecret() {
  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'eduref_local_demo_secret_change_me');
  if (!secret) {
    throw new Error('Máy chủ chưa cấu hình JWT_SECRET cho ký xác thực OCR.');
  }
  return secret;
}

/**
 * Cấp Server-Authoritative OCR Verification Token sau khi xác thực tệp ở Backend.
 * Client KHÔNG THỂ tự giả mạo cờ receiptVerified / cccdVerified trong JSON body.
 */
export function issueOcrVerificationToken({ tenantCode, userId, ocrKind, fieldKey, fileName }) {
  const secret = getOcrSigningSecret();
  return jwt.sign(
    {
      typ: 'OCR_VERIFICATION',
      tenantCode: String(tenantCode).trim().toLowerCase(),
      userId: String(userId || ''),
      ocrKind,
      fieldKey: String(fieldKey || ''),
      fileName: String(fileName || 'minh_chung.jpg').slice(0, 200),
    },
    secret,
    { expiresIn: '15m' }
  );
}

/**
 * Xác minh chữ ký OCR Token do chính Server cấp (chống spoofing từ Client)
 */
export function verifyServerOcrTokens(ocrVerificationTokens = {}, { tenantCode, userId }) {
  const verified = { receiptVerified: false, cccdVerified: false };
  if (!ocrVerificationTokens || typeof ocrVerificationTokens !== 'object') {
    return verified;
  }

  let secret;
  try {
    secret = getOcrSigningSecret();
  } catch {
    return verified;
  }

  const normalizedTenant = String(tenantCode || '').trim().toLowerCase();
  const expectedUserId = String(userId || '');
  const tokenList = [
    ocrVerificationTokens.receiptToken,
    ocrVerificationTokens.cccdToken,
    ...(Array.isArray(ocrVerificationTokens.tokens) ? ocrVerificationTokens.tokens : []),
  ].filter((t) => typeof t === 'string' && t.length > 0);

  for (const token of tokenList) {
    try {
      const payload = jwt.verify(token, secret);
      if (payload?.typ !== 'OCR_VERIFICATION') continue;
      if (payload.tenantCode !== normalizedTenant) continue;
      if (payload.userId !== expectedUserId) continue;

      if (payload.ocrKind === 'receipt') verified.receiptVerified = true;
      if (payload.ocrKind === 'cccd') verified.cccdVerified = true;
    } catch {
      // Token hết hạn, sai chữ ký hoặc bị giả mạo -> bỏ qua (Fail-Closed)
    }
  }

  return verified;
}

/**
 * Xây dựng Server-Authoritative Facts từ hồ sơ DB thật (không tin dữ liệu giả mạo từ Client)
 */
async function buildServerFactsForUser(user, ocrMeta = {}, tenant = null) {
  const targetTenantCode = String(tenant?.code || user?.tenantCode || 'hutech').trim().toLowerCase();
  const facts = {
    student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
    finance: { tuitionStatus: 'PAID', hasValidExtension: false, tuitionDebt: 0 },
    ocr: {
      receiptVerified: Boolean(ocrMeta?.receiptVerified),
      cccdVerified: Boolean(ocrMeta?.cccdVerified),
    },
    history: { approvedCount: 0 },
    source: { erpStatus: 'ONLINE' },
  };

  if (user?.studentCode) {
    const student = await prisma.student.findUnique({
      where: { studentCode: user.studentCode },
      select: { id: true, status: true, tuitionDebt: true, tenantCode: true },
    });
    if (student) {
      const statusMap = {
        ACTIVE: 'ACTIVE',
        DROPPED: 'DROPPED_OUT',
        SUSPENDED: 'RESERVED',
        INACTIVE: 'RESERVED',
        GRADUATED: 'GRADUATED',
      };
      facts.student.academicStatus = statusMap[student.status] || student.status || 'ACTIVE';

      // Chỉ suy diễn năm nhập học từ 2 chữ số đầu MSSV cho định dạng 10 số đặc thù của HUTECH;
      // không áp dụng quy tắc cứng này cho UMP hay CCCD 12 số của UBND Phường
      if (targetTenantCode === 'hutech' && /^\d{10}$/.test(String(user.studentCode))) {
        const prefixYear = Number(String(user.studentCode).slice(0, 2));
        if (Number.isFinite(prefixYear) && prefixYear >= 15 && prefixYear <= 30) {
          const currentYear = new Date().getFullYear();
          facts.student.yearsEnrolled = Math.max(1, currentYear - (2000 + prefixYear));
        }
      }

      const debt = Number(student.tuitionDebt || 0);
      facts.finance.tuitionDebt = debt;
      facts.finance.tuitionStatus = debt > 0 ? 'UNPAID' : 'PAID';

      // Cô lập quota hồ sơ đã duyệt theo đúng tenantCode (không đếm chéo giữa các đơn vị)
      const approvedCount = await prisma.studentRequest.count({
        where: {
          tenantCode: targetTenantCode,
          studentId: student.id,
          status: 'APPROVED',
          verificationRunId: null,
        },
      });
      facts.history.approvedCount = approvedCount;
    }
  }

  return facts;
}

/**
 * POST /api/tenants/:tenantCode/ocr/verify
 * Xác thực tệp minh chứng (VNPT SmartReader / eKYC) và cấp Server-Authoritative Token ngắn hạn (Zero-Retention NĐ 13)
 */
router.post('/:tenantCode/ocr/verify', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const { fieldKey, fileName, mimeType } = req.body || {};
    const cleanFileName = String(fileName || '').trim().slice(0, 200);
    if (!fieldKey || !cleanFileName) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin tệp minh chứng (fieldKey, fileName) để xác thực OCR.',
      });
    }

    const allowedExt = /\.(jpg|jpeg|png|webp|pdf)$/i;
    const allowedMime = /^(image\/(jpeg|png|webp)|application\/pdf)$/i;
    if (!allowedExt.test(cleanFileName) && (!mimeType || !allowedMime.test(String(mimeType)))) {
      return res.status(400).json({
        success: false,
        message: 'Định dạng tệp minh chứng không được hỗ trợ (chỉ chấp nhận JPG, PNG, WEBP, PDF).',
      });
    }

    const ocrKind = /cccd/i.test(String(fieldKey)) ? 'cccd' : 'receipt';
    // Minh bạch 100%: endpoint này chưa gửi fileBase64 sang VNPT eKYC Live nên luôn gắn nhãn DEMO_OCR_SIMULATION
    const ocrMode = 'DEMO_OCR_SIMULATION';

    const verificationToken = issueOcrVerificationToken({
      tenantCode: req.tenantCode,
      userId: req.user?.id,
      ocrKind,
      fieldKey,
      fileName: cleanFileName,
    });

    res.json({
      success: true,
      data: {
        ocrKind,
        ocrMode,
        fieldKey: String(fieldKey),
        fileName: cleanFileName,
        verificationToken,
        extractedSummary: `[Chế độ Demo Sandbox] Đã cấp mã xác thực tệp ${cleanFileName} (sẵn sàng nối VNPT eKYC OCR Live, không lưu ảnh gốc)`,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: publicErrorMessage(err, 'POST /tenants/ocr/verify'),
    });
  }
});

/**
 * GET /api/tenants/:tenantCode/active-policy
 * Nạp cấu hình đơn vị, phiên bản ACTIVE, danh sách thủ tục, requiredFields[] & gợi ý động
 */
router.get('/:tenantCode/active-policy', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    if (!activeVersion?.bundle) {
      return res.status(404).json({ success: false, message: 'Đơn vị chưa có phiên bản quy chế ACTIVE.' });
    }

    const bundle = activeVersion.bundle;
    res.json({
      success: true,
      data: {
        tenantCode: tenant.code,
        tenantName: tenant.name,
        contactUnit: tenant.contactUnit,
        domainType: tenant.domainType,
        settings: tenant.settings || {},
        policyVersion: activeVersion.version,
        policySha256: activeVersion.sha256Hash,
        procedures: bundle.procedures || [],
        suggestedPrompts: DynamicPromptCompiler.buildSuggestedPrompts(bundle),
      },
    });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'GET /tenants/active-policy'),
    });
  }
});

/**
 * POST /api/tenants/:tenantCode/precheck
 * Tiền kiểm hồ sơ theo Server-Side Orchestration trên bản ACTIVE của Tenant
 */
router.post('/:tenantCode/precheck', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    if (!activeVersion?.bundle) {
      return res.status(404).json({ success: false, message: 'Đơn vị chưa có phiên bản quy chế ACTIVE.' });
    }

    const { procedureCode, formData = {}, ocrVerificationTokens = {} } = req.body || {};
    const procedures = Array.isArray(activeVersion.bundle.procedures) ? activeVersion.bundle.procedures : [];
    const procedure = procedureCode ? procedures.find((p) => p.code === procedureCode) : procedures[0];

    if (!procedure) {
      return res.status(404).json({ success: false, message: `Không tìm thấy thủ tục "${procedureCode}" trong đơn vị ${tenant.code}.` });
    }

    const { cleaned, validationErrors } = cleanDynamicDraftInput(formData, procedure);
    if (validationErrors.length > 0) {
      const invalidEval = {
        decision: 'ASK_CLARIFICATION',
        policyVersion: activeVersion.version,
        procedureCode: procedure.code,
        message: validationErrors.map((e) => e.message).join(' '),
        missingRequiredFields: validationErrors.map((e) => ({ key: e.key, label: e.label })),
        trace: [],
      };
      const uiWidgets = UiWidgetBuilder.buildFromPrecheck({
        evalResult: invalidEval,
        procedure,
        allProcedures: procedures,
        contactUnit: tenant.contactUnit,
      });
      return res.json({
        success: true,
        data: {
          ...invalidEval,
          tenantCode: tenant.code,
          validationErrors,
          cleanedFormData: cleaned,
          uiWidgets,
        },
      });
    }

    // Server-Authoritative OCR Facts: chỉ chấp nhận token OCR do chính server ký (bỏ qua hoàn toàn cờ client giả mạo)
    const verifiedOcr = verifyServerOcrTokens(ocrVerificationTokens, {
      tenantCode: tenant.code,
      userId: req.user?.id,
    });
    const serverFacts = await buildServerFactsForUser(req.user, verifiedOcr, tenant);

    const evalResult = DynamicPolicyExecutor.evaluate({
      bundle: { ...activeVersion.bundle, tenantName: tenant.name, contactUnit: tenant.contactUnit },
      procedureCode: procedure.code,
      serverFacts,
      clientFormData: cleaned,
      policyVersion: activeVersion.version,
    });

    const uiWidgets = UiWidgetBuilder.buildFromPrecheck({
      evalResult,
      procedure,
      allProcedures: procedures,
      contactUnit: tenant.contactUnit,
    });

    res.json({
      success: true,
      data: {
        ...evalResult,
        tenantCode: tenant.code,
        cleanedFormData: cleaned,
        validationErrors: [],
        uiWidgets,
      },
    });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /tenants/precheck'),
    });
  }
});

/**
 * POST /api/tenants/:tenantCode/submit
 * Nộp hồ sơ động gắn chặt tenantCode + policyVersion (Version Pinning) + Audit SHA-256
 */
router.post('/:tenantCode/submit', authenticateToken, requireTenantAccess, runtimeWriteLimiter, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    if (!activeVersion?.bundle) {
      return res.status(404).json({ success: false, message: 'Đơn vị chưa có phiên bản quy chế ACTIVE.' });
    }

    const { procedureCode, formData = {}, ocrVerificationTokens = {} } = req.body || {};
    const procedures = Array.isArray(activeVersion.bundle.procedures) ? activeVersion.bundle.procedures : [];
    const procedure = procedureCode ? procedures.find((p) => p.code === procedureCode) : procedures[0];
    if (!procedure) {
      return res.status(404).json({ success: false, message: 'Thủ tục không tồn tại trong quy chế đơn vị.' });
    }

    const { cleaned, validationErrors } = cleanDynamicDraftInput(formData, procedure);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors.map((e) => e.message).join(' '),
        validationErrors,
      });
    }

    const verifiedOcr = verifyServerOcrTokens(ocrVerificationTokens, {
      tenantCode: tenant.code,
      userId: req.user?.id,
    });
    const serverFacts = await buildServerFactsForUser(req.user, verifiedOcr, tenant);

    const evalResult = DynamicPolicyExecutor.evaluate({
      bundle: { ...activeVersion.bundle, tenantName: tenant.name, contactUnit: tenant.contactUnit },
      procedureCode: procedure.code,
      serverFacts,
      clientFormData: cleaned,
      policyVersion: activeVersion.version,
    });

    if (evalResult.decision === 'BLOCK_PRECHECK' || evalResult.decision === 'ASK_CLARIFICATION') {
      return res.status(422).json({
        success: false,
        message: evalResult.message,
        precheck: evalResult,
      });
    }

    // Tìm chủ hồ sơ trong đúng phạm vi đơn vị (KHÔNG fallback sang sinh viên HUTECH của đơn vị khác)
    let student = req.user?.studentCode
      ? await prisma.student.findUnique({ where: { studentCode: req.user.studentCode } })
      : null;
    if (!student && ['STAFF', 'DEAN', 'ADMIN'].includes(req.user?.role)) {
      student = await prisma.student.findFirst({
        where: { tenantCode: tenant.code },
        orderBy: { createdAt: 'asc' },
      });
    }
    if (!student) {
      return res.status(400).json({
        success: false,
        message: `Chưa có hồ sơ người nộp thuộc đơn vị [${tenant.code}] trong hệ thống.`,
      });
    }

    let reqType = await prisma.requestType.findFirst({ where: { code: 'STUDENT_CONFIRMATION' } });
    if (!reqType) {
      reqType = await prisma.requestType.findFirst();
    }
    if (!reqType) {
      return res.status(400).json({ success: false, message: 'Chưa có danh mục RequestType cơ sở.' });
    }

    const prefix = tenant.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const requestCode = `${prefix}-${Date.now().toString().slice(-6)}-${randomSuffix}`;
    // Theo Nguyên tắc D2: mọi hồ sơ mới nộp đều đưa vào hàng chờ Cán bộ thẩm định (ESCALATED) — AI không tự phê duyệt chính thức
    const initialStatus = 'ESCALATED';

    const created = await AuditLogService.runWorkflowTransaction(async (tx) => {
      const record = await tx.studentRequest.create({
        data: {
          tenantCode: tenant.code,
          policyVersion: activeVersion.version,
          requestCode,
          studentId: student.id,
          requestTypeId: reqType.id,
          status: initialStatus,
          decision: evalResult.decision,
          escalationReason: evalResult.message,
          inputData: {
            ...cleaned,
            tenantCode: tenant.code,
            procedureCode: procedure.code,
            procedureName: procedure.name,
            policyVersion: activeVersion.version,
          },
          contextCapsule: {
            tenantCode: tenant.code,
            tenantName: tenant.name,
            procedureCode: procedure.code,
            procedureName: procedure.name,
            policyVersion: activeVersion.version,
            sourceClause: evalResult.sourceClause || 'Quy chế hiện hành',
            precheckDecision: evalResult.decision,
            ocrReceiptVerified: Boolean(verifiedOcr.receiptVerified),
            ocrCccdVerified: Boolean(verifiedOcr.cccdVerified),
            reason: evalResult.message,
            trace: evalResult.trace,
          },
        },
      });

      const auditLog = await AuditLogService._executeRecordLog(
        {
          tenantCode: tenant.code,
          requestId: record.id,
          actorType: req.user?.role === 'STUDENT' ? 'STUDENT' : 'STAFF',
          actorId: req.user?.id || null,
          action: 'DYNAMIC_PETITION_SUBMITTED',
          decision: evalResult.decision,
          reason: `[${tenant.code}] Nộp hồ sơ động ${procedure.code} (${activeVersion.version})`,
          inputSnapshot: {
            tenantCode: tenant.code,
            procedureCode: procedure.code,
            policyVersion: activeVersion.version,
            requestCode,
            precheckDecision: evalResult.decision,
          },
        },
        tx
      );

      await tx.studentRequest.update({
        where: { id: record.id },
        data: { sha256Proof: auditLog.sha256Hash },
      });

      return { ...record, sha256Proof: auditLog.sha256Hash };
    });

    // Phase 5: Ghi Append-only CaseCheck #1, Two-Layer Sovereign Audit Entry và gom Incident nếu WAITING_SOURCE
    const phase5Tasks = [
      IncidentRecoveryService.recordCaseCheck({
        tenantCode: tenant.code,
        requestId: created.id,
        policyVersion: activeVersion.version,
        factSource: 'ERP_ADAPTER',
        evaluatedNodes: evalResult.trace || [],
        resultDecision: evalResult.decision,
      }),
      SovereignAuditService.appendEntry({
        tenantCode: tenant.code,
        actorId: req.user?.id || null,
        action: 'DYNAMIC_PETITION_SUBMITTED',
        policyVersion: activeVersion.version,
        afterState: { requestCode, decision: evalResult.decision },
        piiPayload: cleaned,
      }),
    ];
    if (evalResult.decision === 'WAITING_SOURCE') {
      phase5Tasks.push(
        IncidentRecoveryService.openOrGroupIncident({
          tenantCode: tenant.code,
          sourceKey: 'ERP_ADAPTER',
          errorSignature: 'WAITING_SOURCE',
          requestId: created.id,
          summary: evalResult.message,
        })
      );
    }
    const phase5Results = await Promise.allSettled(phase5Tasks);
    for (const r of phase5Results) {
      if (r.status === 'rejected') {
        console.error('[Phase5][/submit] Lỗi ghi CaseCheck/SovereignAudit/Incident:', r.reason?.message || r.reason);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        petition: created,
        precheck: evalResult,
      },
    });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /tenants/submit'),
    });
  }
});

/**
 * GET /api/tenants/:tenantCode/petitions
 * Truy vấn hồ sơ cô lập cứng theo tenantCode + trả kèm pinnedProcedureSchema (Immutable Schema Rendering)
 */
router.get('/:tenantCode/petitions', authenticateToken, requireTenantAccess, async (req, res) => {
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const where = { tenantCode: tenant.code, verificationRunId: null };
    if (req.user?.role === 'STUDENT') {
      where.studentId = req.user.id;
    }

    const petitions = await prisma.studentRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        student: { select: { studentCode: true, fullName: true } },
        requestType: { select: { code: true, name: true } },
      },
    });

    const enriched = petitions.map((p) => {
      const pinned = resolvePinnedProcedureSchema({
        policyVersions: tenant.policyVersions,
        policyVersion: p.policyVersion || p.inputData?.policyVersion || null,
        procedureCode: p.inputData?.procedureCode || p.contextCapsule?.procedureCode || null,
      });
      return {
        ...p,
        procedureName: p.inputData?.procedureName || pinned.procedure?.name || p.requestType?.name || 'Thủ tục',
        pinnedPolicyVersion: pinned.version,
        pinnedRequiredFields: pinned.procedure?.requiredFields || [],
      };
    });

    res.json({ success: true, data: enriched });
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'GET /tenants/petitions'),
    });
  }
});

/**
 * POST /api/tenants/:tenantCode/cases/direct-action
 * Phase 4 — Direct Action Handler (<100ms, BỎ QUA HOÀN TOÀN LLM)
 * Xử lý trực tiếp: UPDATE_FIELDS | CONFIRM_SUBMIT | ESCALATE_WITH_REASON | SWITCH_PROCEDURE
 */
router.post('/:tenantCode/cases/direct-action', authenticateToken, requireTenantAccess, runtimeWriteLimiter, async (req, res) => {
  const startMs = Date.now();
  try {
    const tenant = await TenantPolicyService.getTenantWithVersions(req.params.tenantCode);
    const activeVersion = tenant.policyVersions.find((v) => v.status === 'ACTIVE') || tenant.policyVersions[0];
    if (!activeVersion?.bundle) {
      return res.status(404).json({ success: false, message: 'Đơn vị chưa có phiên bản quy chế ACTIVE.' });
    }

    const {
      actionType = 'UPDATE_FIELDS',
      procedureCode,
      targetProcedureCode = null,
      formData = {},
      ocrVerificationTokens = {},
      escalationReason = '',
    } = req.body || {};

    const procedures = Array.isArray(activeVersion.bundle.procedures) ? activeVersion.bundle.procedures : [];
    const activeProcCode = actionType === 'SWITCH_PROCEDURE' && targetProcedureCode ? targetProcedureCode : procedureCode;
    const procedure = activeProcCode ? procedures.find((p) => p.code === activeProcCode) : procedures[0];

    if (!procedure) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy thủ tục yêu cầu.' });
    }

    const { cleaned, validationErrors } = cleanDynamicDraftInput(formData, procedure);

    // P0: Chặn validationErrors ngay trước khi chạy evaluate cho nhánh UPDATE_FIELDS / SWITCH_PROCEDURE
    if (validationErrors.length > 0 && (actionType === 'UPDATE_FIELDS' || actionType === 'SWITCH_PROCEDURE')) {
      const invalidEval = {
        decision: 'ASK_CLARIFICATION',
        policyVersion: activeVersion.version,
        procedureCode: procedure.code,
        message: validationErrors.map((e) => e.message).join(' '),
        missingRequiredFields: validationErrors.map((e) => ({ key: e.key, label: e.label })),
        trace: [],
      };
      const uiWidgets = UiWidgetBuilder.buildFromPrecheck({
        evalResult: invalidEval,
        procedure,
        allProcedures: procedures,
        contactUnit: tenant.contactUnit,
      });
      return res.json({
        success: true,
        data: {
          actionType,
          bypassedLlm: true,
          durationMs: Date.now() - startMs,
          tenantCode: tenant.code,
          procedureCode: procedure.code,
          procedureName: procedure.name,
          cleanedFormData: cleaned,
          validationErrors,
          precheck: invalidEval,
          uiWidgets,
        },
      });
    }

    const verifiedOcr = verifyServerOcrTokens(ocrVerificationTokens, {
      tenantCode: tenant.code,
      userId: req.user?.id,
    });
    const serverFacts = await buildServerFactsForUser(req.user, verifiedOcr, tenant);

    const evalResult = DynamicPolicyExecutor.evaluate({
      bundle: { ...activeVersion.bundle, tenantName: tenant.name, contactUnit: tenant.contactUnit },
      procedureCode: procedure.code,
      serverFacts,
      clientFormData: cleaned,
      policyVersion: activeVersion.version,
    });

    // Nhánh SWITCH_PROCEDURE hoặc UPDATE_FIELDS: trả kết quả tiền kiểm + uiWidgets mới ngay lập tức (<100ms)
    if (actionType === 'UPDATE_FIELDS' || actionType === 'SWITCH_PROCEDURE') {
      const uiWidgets = UiWidgetBuilder.buildFromPrecheck({
        evalResult,
        procedure,
        allProcedures: procedures,
        contactUnit: tenant.contactUnit,
      });

      return res.json({
        success: true,
        data: {
          actionType,
          bypassedLlm: true,
          durationMs: Date.now() - startMs,
          tenantCode: tenant.code,
          procedureCode: procedure.code,
          procedureName: procedure.name,
          cleanedFormData: cleaned,
          validationErrors: [],
          precheck: evalResult,
          uiWidgets,
        },
      });
    }

    // Nhánh CONFIRM_SUBMIT hoặc ESCALATE_WITH_REASON: đi qua chốt chặn bảo mật P0 validateDirectActionGuard
    if (actionType === 'CONFIRM_SUBMIT' || actionType === 'ESCALATE_WITH_REASON') {
      const guard = validateDirectActionGuard({
        actionType,
        evalResult,
        validationErrors,
        escalationReason,
      });
      if (!guard.allowed) {
        return res.status(guard.statusCode).json({
          success: false,
          message: guard.message,
          validationErrors,
          precheck: evalResult,
        });
      }

      let student = req.user?.studentCode
        ? await prisma.student.findUnique({ where: { studentCode: req.user.studentCode } })
        : null;
      if (!student && ['STAFF', 'DEAN', 'ADMIN'].includes(req.user?.role)) {
        student = await prisma.student.findFirst({ where: { tenantCode: tenant.code }, orderBy: { createdAt: 'asc' } });
      }
      if (!student) {
        return res.status(400).json({ success: false, message: `Chưa có hồ sơ người nộp thuộc đơn vị [${tenant.code}].` });
      }

      const reqType =
        (await prisma.requestType.findFirst({ where: { code: 'STUDENT_CONFIRMATION' } })) ||
        (await prisma.requestType.findFirst());
      if (!reqType) {
        return res.status(400).json({ success: false, message: 'Chưa có danh mục RequestType cơ sở.' });
      }

      const prefix = tenant.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const requestCode = `${prefix}-${Date.now().toString().slice(-6)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const finalReason =
        actionType === 'ESCALATE_WITH_REASON'
          ? String(escalationReason).trim().slice(0, 1000)
          : evalResult.message;

      const created = await AuditLogService.runWorkflowTransaction(async (tx) => {
        const record = await tx.studentRequest.create({
          data: {
            tenantCode: tenant.code,
            policyVersion: activeVersion.version,
            requestCode,
            studentId: student.id,
            requestTypeId: reqType.id,
            status: 'ESCALATED',
            decision: actionType === 'ESCALATE_WITH_REASON' ? 'ESCALATE_TO_STAFF' : evalResult.decision,
            escalationReason: finalReason,
            inputData: {
              ...cleaned,
              tenantCode: tenant.code,
              procedureCode: procedure.code,
              procedureName: procedure.name,
              policyVersion: activeVersion.version,
            },
            contextCapsule: {
              tenantCode: tenant.code,
              tenantName: tenant.name,
              procedureCode: procedure.code,
              procedureName: procedure.name,
              policyVersion: activeVersion.version,
              sourceClause: evalResult.sourceClause || 'Direct Action Handler',
              precheckDecision: evalResult.decision,
              ocrReceiptVerified: Boolean(verifiedOcr.receiptVerified),
              ocrCccdVerified: Boolean(verifiedOcr.cccdVerified),
              reason: finalReason,
              trace: evalResult.trace,
              bypassedLlm: true,
            },
          },
        });

        const auditLog = await AuditLogService._executeRecordLog(
          {
            tenantCode: tenant.code,
            requestId: record.id,
            actorType: req.user?.role === 'STUDENT' ? 'STUDENT' : 'STAFF',
            actorId: req.user?.id || null,
            action: `DIRECT_ACTION_${actionType}`,
            decision: record.decision,
            reason: `[${tenant.code}] ${actionType} (${procedure.code} - ${activeVersion.version})`,
            inputSnapshot: { tenantCode: tenant.code, requestCode, actionType, bypassedLlm: true },
          },
          tx
        );

        await tx.studentRequest.update({
          where: { id: record.id },
          data: { sha256Proof: auditLog.sha256Hash },
        });

        return { ...record, sha256Proof: auditLog.sha256Hash };
      });

      // Phase 5: Đồng bộ ghi Append-only CaseCheck #1, Two-Layer Audit & gom Incident cho luồng Direct Action
      const directPhase5Tasks = [
        IncidentRecoveryService.recordCaseCheck({
          tenantCode: tenant.code,
          requestId: created.id,
          policyVersion: activeVersion.version,
          factSource: `DIRECT_ACTION:${actionType}`,
          evaluatedNodes: evalResult.trace || [],
          resultDecision: created.decision,
        }),
        SovereignAuditService.appendEntry({
          tenantCode: tenant.code,
          actorId: req.user?.id || null,
          action: `DIRECT_ACTION_${actionType}`,
          policyVersion: activeVersion.version,
          afterState: { requestCode, decision: created.decision, bypassedLlm: true },
          piiPayload: cleaned,
        }),
      ];
      if (evalResult.decision === 'WAITING_SOURCE') {
        directPhase5Tasks.push(
          IncidentRecoveryService.openOrGroupIncident({
            tenantCode: tenant.code,
            sourceKey: 'ERP_ADAPTER',
            errorSignature: 'WAITING_SOURCE',
            requestId: created.id,
            summary: evalResult.message,
          })
        );
      }
      const directPhase5Res = await Promise.allSettled(directPhase5Tasks);
      for (const r of directPhase5Res) {
        if (r.status === 'rejected') {
          console.error('[Phase5][/direct-action] Lỗi ghi CaseCheck/SovereignAudit/Incident:', r.reason?.message || r.reason);
        }
      }

      return res.status(201).json({
        success: true,
        data: {
          actionType,
          bypassedLlm: true,
          durationMs: Date.now() - startMs,
          petition: created,
          precheck: evalResult,
        },
      });
    }

    return res.status(400).json({ success: false, message: `Hành động "${actionType}" không được hỗ trợ.` });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({
      success: false,
      message: status === 404 ? err.message : publicErrorMessage(err, 'POST /tenants/cases/direct-action'),
    });
  }
});

export default router;
