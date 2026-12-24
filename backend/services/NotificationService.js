// backend/services/NotificationService.js
// Phase 2 — Sovereign-Ready NotificationAdapter (SMTP Email cho APPROVE / REJECT)
// Nguyên tắc bắt buộc:
// 1. Non-Blocking: Chạy nền sau khi transaction APPROVE/REJECT đã commit, lỗi SMTP tuyệt đối không làm hỏng quyết định duyệt.
// 2. Idempotency bền vững: Chuẩn hóa APPROVE/REJECT -> check RAM cache (bounded) + DB AuditLog chống gửi trùng qua restart.
// 3. PII Minimization (Nghị định 13/2023/NĐ-CP): Che CCCD, SĐT, địa chỉ, mọi định dạng số tiền VNĐ (12 triệu, 5tr, 500k, 12500000đ);
//    chống CRLF Header Injection & chỉ cho phép URL http(s).
// 4. Adapter Pattern: Demo dùng Gmail App Password, Production chỉ đổi 3 dòng SMTP_* sang VNPT Mail / SMTP nội bộ.

import nodemailer from 'nodemailer';
import prisma from '../config/prisma.js';
import AuditLogService from './AuditLogService.js';
import { createPiiVault } from './ReversiblePiiVault.js';

const MAX_SENT_CACHE_SIZE = 1000;
const sentKeysCache = new Set();

function rememberSentKey(key) {
  if (sentKeysCache.size >= MAX_SENT_CACHE_SIZE) {
    const oldest = sentKeysCache.values().next().value;
    if (oldest !== undefined) sentKeysCache.delete(oldest);
  }
  sentKeysCache.add(key);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderControls(str) {
  return String(str ?? '')
    .replace(/[\r\n<>"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeHttpUrl(url) {
  const val = String(url || '').trim();
  if (/^https?:\/\/[^\s]+$/i.test(val)) return val;
  return '';
}

function canonicalDecision(decision) {
  const upper = String(decision || '').toUpperCase().trim();
  if (upper === 'APPROVE' || upper === 'APPROVED') return 'APPROVE';
  if (upper === 'REJECT' || upper === 'REJECTED') return 'REJECT';
  return '';
}

/**
 * Loại bỏ mọi PII nhạy cảm (CCCD, SĐT, địa chỉ, số tiền nợ nhiều định dạng VN) khỏi nội dung tự do trước khi đưa vào Email
 */
export function sanitizeEmailFreeText(text = '') {
  if (!text) return '';
  const vault = createPiiVault();
  try {
    let masked = vault.maskText(String(text));
    // Thay token có nonce thành nhãn ẩn danh thân thiện để không lộ thông tin nội bộ
    masked = masked.replace(/\[PII_(?:CCCD|PHONE|EMAIL|ADDRESS)_\d+_[a-f0-9]{4}\]/g, '[ĐÃ ẨN DANH THEO NĐ 13]');
    // Che số tiền VNĐ: có/không dấu phân tách hàng nghìn (12.500.000 VNĐ, 12500000đ) và dạng viết tắt (12 triệu, 5,5tr, 500k, 500 nghìn/ngàn)
    masked = masked.replace(
      /(?<!\d)\d+(?:[.,]\d+)*\s*(?:vnđ|vnd|đồng|đ|triệu|tr|nghìn|ngàn|k)(?=$|[\s,.;:)\-])/gi,
      '[ĐÃ ẨN DANH SỐ TIỀN]'
    );
    return masked.trim();
  } finally {
    vault.destroy();
  }
}

/**
 * Tính ngày hẹn nhận kết quả theo giờ Việt Nam (UTC+7 / Asia/Ho_Chi_Minh),
 * tự động cộng số ngày làm việc bỏ qua Thứ 7, Chủ Nhật và danh sách ngày lễ (YYYY-MM-DD hoặc DD/MM/YYYY)
 */
export function calculatePickupSchedule(
  slaBusinessDays = 2,
  workingHours = '07:30 - 16:30 (T2 - T6)',
  fromDate = new Date(),
  holidays = []
) {
  const daysToAdd = Math.max(1, Math.min(30, Number(slaBusinessDays) || 2));
  const holidaySet = new Set(
    (Array.isArray(holidays) ? holidays : []).map((h) => {
      const s = String(h || '').trim();
      const dmy = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      return dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : s;
    })
  );

  // Chuyển sang mốc UTC+7 rồi thao tác bằng getUTC* để độc lập hoàn toàn với timezone máy chủ (Render/Linux UTC)
  const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
  const target = new Date(fromDate.getTime() + VN_OFFSET_MS);
  let added = 0;

  while (added < daysToAdd) {
    target.setUTCDate(target.getUTCDate() + 1);
    const day = target.getUTCDay(); // 0 = CN, 6 = T7
    const isoDate = `${target.getUTCFullYear()}-${String(target.getUTCMonth() + 1).padStart(2, '0')}-${String(target.getUTCDate()).padStart(2, '0')}`;
    if (day !== 0 && day !== 6 && !holidaySet.has(isoDate)) {
      added++;
    }
  }

  const dd = String(target.getUTCDate()).padStart(2, '0');
  const mm = String(target.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = target.getUTCFullYear();
  return `${dd}/${mm}/${yyyy} (${workingHours})`;
}

/**
 * Dựng nội dung Email động theo cấu hình TenantPolicyBundle (100% không hardcode HUTECH, chống CRLF/XSS/URL Injection)
 */
export function buildDecisionEmailPayload({
  decision,
  tenantName = 'SovGate AI',
  contactUnit = 'Bộ phận Tiếp nhận',
  studentName = 'Sinh viên / Công dân',
  caseCode = 'HS-000000',
  procedureName = 'Thủ tục hành chính số',
  policyVersion = 'v1.0',
  decisionReason = '',
  sourceClause = '',
  auditHash = '',
  pickupSchedule = '',
  verifyQrUrl = '',
}) {
  const canon = canonicalDecision(decision);
  const isApprove = canon === 'APPROVE';
  const safeTenantName = stripHeaderControls(tenantName);
  const safeCaseCode = stripHeaderControls(caseCode);
  const safeProcName = stripHeaderControls(procedureName);
  const safeReason = sanitizeEmailFreeText(decisionReason);
  const safeClause = sanitizeEmailFreeText(sourceClause);
  const auditHashShort = auditHash ? `${String(auditHash).slice(0, 16)}...` : 'N/A';

  const baseVerifyUrl = (process.env.PUBLIC_VERIFY_BASE_URL || 'http://localhost:5173/verify').replace(/\/+$/, '');
  const rawVerifyUrl = verifyQrUrl || (auditHash ? `${baseVerifyUrl}/${auditHash}` : '');
  const finalVerifyUrl = sanitizeHttpUrl(rawVerifyUrl);

  if (isApprove) {
    const subject = stripHeaderControls(`[${safeTenantName}] Hồ sơ ${safeCaseCode} ĐÃ ĐƯỢC PHÊ DUYỆT — ${safeProcName}`);
    const text = [
      `Xin chào ${studentName},`,
      '',
      `Hồ sơ "${safeProcName}" (Mã theo dõi: ${safeCaseCode}) của bạn đã được PHÊ DUYỆT theo quy chế phiên bản ${policyVersion}.`,
      `- Đơn vị tiếp nhận / Trả kết quả: ${contactUnit}`,
      `- Thời gian dự kiến nhận kết quả: ${pickupSchedule || calculatePickupSchedule()}`,
      finalVerifyUrl ? `- Bản xác nhận số & Xác thực QR: ${finalVerifyUrl}` : '',
      `- Mã đối chiếu toàn vẹn (Audit Hash): ${auditHashShort}`,
      '',
      'Lưu ý bảo mật (Nghị định 13/2023/NĐ-CP): Email này không chứa CCCD, SĐT hay dữ liệu tài chính nhạy cảm.',
    ]
      .filter(Boolean)
      .join('\n');

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: #0B3B82; color: #ffffff; padding: 18px 24px;">
          <div style="font-size: 12px; opacity: 0.85; text-transform: uppercase; letter-spacing: 0.5px;">${escapeHtml(safeTenantName)}</div>
          <h2 style="margin: 6px 0 0; font-size: 18px;">✅ Hồ sơ ${escapeHtml(safeCaseCode)} ĐÃ ĐƯỢC PHÊ DUYỆT</h2>
        </div>
        <div style="padding: 20px 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
          <p>Xin chào <strong>${escapeHtml(studentName)}</strong>,</p>
          <p>Hồ sơ <strong>${escapeHtml(safeProcName)}</strong> (Mã theo dõi: <code>${escapeHtml(safeCaseCode)}</code>) của bạn đã được <strong>PHÊ DUYỆT</strong> theo quy chế phiên bản <code>${escapeHtml(policyVersion)}</code>.</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 14px 0;">
            <div><strong>Đơn vị trả kết quả:</strong> ${escapeHtml(contactUnit)}</div>
            <div><strong>Thời gian dự kiến nhận:</strong> ${escapeHtml(pickupSchedule || calculatePickupSchedule())}</div>
            ${finalVerifyUrl ? `<div><strong>Xác thực Giấy số & QR:</strong> <a href="${escapeHtml(finalVerifyUrl)}">${escapeHtml(finalVerifyUrl)}</a></div>` : ''}
            <div><strong>Mã đối chiếu Audit SHA-256:</strong> <code>${escapeHtml(auditHashShort)}</code></div>
          </div>
          <p style="font-size: 12px; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 12px;">
            Tuân thủ Nghị định 13/2023/NĐ-CP (PII Minimization): Email tự động không chứa số CCCD, địa chỉ nhà hay số dư học phí.
          </p>
        </div>
      </div>
    `;
    return { subject, text, html };
  }

  const subject = stripHeaderControls(`[${safeTenantName}] Thông báo kết quả hồ sơ ${safeCaseCode} — Cần kiểm tra lại`);
  const text = [
    `Xin chào ${studentName},`,
    '',
    `Hồ sơ "${safeProcName}" (Mã theo dõi: ${safeCaseCode}) hiện CHƯA ĐƯỢC PHÊ DUYỆT theo quy chế phiên bản ${policyVersion}.`,
    `- Lý do & Căn cứ quy chế: ${safeReason || 'Hồ sơ chưa đáp ứng đầy đủ điều kiện hiện hành.'}${safeClause ? ` (Căn cứ: ${safeClause})` : ''}`,
    `- Hướng dẫn xử lý tiếp theo: Vui lòng đăng nhập cổng SovGate AI để bổ sung thông tin hoặc liên hệ trực tiếp ${contactUnit}.`,
    `- Mã đối chiếu toàn vẹn (Audit Hash): ${auditHashShort}`,
    '',
    'Lưu ý bảo mật (Nghị định 13/2023/NĐ-CP): Email này không chứa CCCD, SĐT hay dữ liệu tài chính nhạy cảm.',
  ].join('\n');

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #9f1239; color: #ffffff; padding: 18px 24px;">
        <div style="font-size: 12px; opacity: 0.85; text-transform: uppercase; letter-spacing: 0.5px;">${escapeHtml(safeTenantName)}</div>
        <h2 style="margin: 6px 0 0; font-size: 18px;">Thông báo kết quả hồ sơ ${escapeHtml(safeCaseCode)}</h2>
      </div>
      <div style="padding: 20px 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
        <p>Xin chào <strong>${escapeHtml(studentName)}</strong>,</p>
        <p>Hồ sơ <strong>${escapeHtml(safeProcName)}</strong> (Mã theo dõi: <code>${escapeHtml(safeCaseCode)}</code>) hiện <strong>CHƯA ĐƯỢC PHÊ DUYỆT</strong> theo quy chế phiên bản <code>${escapeHtml(policyVersion)}</code>.</p>
        <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 14px; margin: 14px 0;">
          <div><strong>Lý do:</strong> ${escapeHtml(safeReason || 'Hồ sơ chưa đáp ứng đầy đủ điều kiện quy chế.')}</div>
          ${safeClause ? `<div><strong>Căn cứ quy chế:</strong> ${escapeHtml(safeClause)}</div>` : ''}
          <div><strong>Hướng dẫn tiếp theo:</strong> Vui lòng đăng nhập cổng để bổ sung hoặc liên hệ <strong>${escapeHtml(contactUnit)}</strong>.</div>
          <div><strong>Mã đối chiếu Audit SHA-256:</strong> <code>${escapeHtml(auditHashShort)}</code></div>
        </div>
        <p style="font-size: 12px; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 12px;">
          Tuân thủ Nghị định 13/2023/NĐ-CP (PII Minimization): Email tự động không chứa số CCCD, địa chỉ nhà hay số dư học phí.
        </p>
      </div>
    </div>
  `;
  return { subject, text, html };
}

/**
 * Adapter SMTP chuẩn (Nodemailer — Gmail App Password cho Demo / VNPT Mail & SMTP trường cho Production)
 */
export class SmtpAppPasswordAdapter {
  constructor(customTransporter = null) {
    this.customTransporter = customTransporter;
  }

  isConfigured() {
    if (this.customTransporter) return true;
    const provider = String(process.env.NOTIFICATION_PROVIDER || 'smtp').toLowerCase().trim();
    if (provider === 'disabled') return false;
    return Boolean((process.env.EMAIL_USER || '').trim() && (process.env.EMAIL_PASS || '').trim());
  }

  _getTransporter() {
    if (this.customTransporter) return this.customTransporter;
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
      auth: {
        user: (process.env.EMAIL_USER || '').trim(),
        pass: (process.env.EMAIL_PASS || '').trim(),
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
  }

  async send({ to, subject, text, html }) {
    const transporter = this._getTransporter();
    const shouldClose = !this.customTransporter && typeof transporter.close === 'function';
    const fromName = stripHeaderControls(process.env.EMAIL_FROM_NAME || 'SovGate AI - Sovereign Policy Engine');
    const fromUser = stripHeaderControls(process.env.EMAIL_USER || 'no-reply@sovgate.vn');
    try {
      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromUser}>`,
        to: stripHeaderControls(to),
        subject: stripHeaderControls(subject),
        text,
        html,
      });
      return { messageId: info?.messageId || `msg_${Date.now()}` };
    } finally {
      if (shouldClose) {
        try {
          transporter.close();
        } catch {
          // Ignore close error
        }
      }
    }
  }
}

export class NotificationService {
  static _adapter = null;

  static setAdapter(adapter) {
    this._adapter = adapter;
  }

  static getAdapter() {
    if (this._adapter) return this._adapter;
    return new SmtpAppPasswordAdapter();
  }

  static clearIdempotencyCache() {
    sentKeysCache.clear();
  }

  /**
   * Kiểm tra DB AuditLog bền vững chống gửi trùng khi restart server / chạy đa instance
   */
  static async _hasAlreadySentInDb(requestId, notificationKey) {
    if (!requestId) return false;
    try {
      const existing = await prisma.auditLog.findFirst({
        where: {
          requestId,
          action: 'EMAIL_SENT',
          inputSnapshot: { path: ['notificationKey'], equals: notificationKey },
        },
        select: { id: true },
      });
      return Boolean(existing);
    } catch {
      return false;
    }
  }

  /**
   * Gửi email thông báo quyết định APPROVE / REJECT (Non-Blocking, Idempotent, PII-Minimized)
   * KHÔNG bao giờ ném lỗi làm ảnh hưởng luồng nghiệp vụ chính.
   */
  static async dispatchDecisionEmail({
    requestId = null,
    caseCode,
    decision,
    recipientEmail,
    studentName,
    procedureName,
    policyVersion = 'v1.0',
    decisionReason = '',
    sourceClause = '',
    auditHash = '',
    verifyUrl = '',
    tenant = null,
    recordAudit = true,
  }) {
    const canon = canonicalDecision(decision);
    // Chỉ gửi email cho quyết định chính thức APPROVE hoặc REJECT của cán bộ (Nguyên tắc D2)
    if (!canon) {
      return { status: 'EMAIL_SKIPPED', reason: 'UNSUPPORTED_DECISION' };
    }

    const email = String(recipientEmail || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { status: 'EMAIL_SKIPPED', reason: 'MISSING_RECIPIENT_EMAIL' };
    }

    // Kiểm tra công tắc bật/tắt email của từng Tenant
    if (tenant?.settings?.emailNotificationEnabled === false) {
      return { status: 'EMAIL_SKIPPED', reason: 'DISABLED_BY_TENANT' };
    }

    const notificationKey = `${requestId || caseCode}:${canon}:${policyVersion}`;
    if (sentKeysCache.has(notificationKey)) {
      return { status: 'EMAIL_SKIPPED', reason: 'IDEMPOTENT_DUPLICATE', notificationKey };
    }

    if (recordAudit && (await this._hasAlreadySentInDb(requestId, notificationKey))) {
      rememberSentKey(notificationKey);
      return { status: 'EMAIL_SKIPPED', reason: 'IDEMPOTENT_DUPLICATE_DB', notificationKey };
    }

    const adapter = this.getAdapter();
    if (!adapter.isConfigured()) {
      return { status: 'EMAIL_SKIPPED', reason: 'SMTP_NOT_CONFIGURED', notificationKey };
    }

    const tenantName = tenant?.name || 'SovGate AI';
    const contactUnit = tenant?.contactUnit || 'Phòng Công tác Sinh viên (CTSV)';
    const slaDays = tenant?.settings?.slaBusinessDays ?? 2;
    const workingHours = tenant?.settings?.workingHours || '07:30 - 16:30 (T2 - T6)';
    const holidays = tenant?.settings?.holidays || [];
    const pickupSchedule = calculatePickupSchedule(slaDays, workingHours, new Date(), holidays);

    const payload = buildDecisionEmailPayload({
      decision: canon,
      tenantName,
      contactUnit,
      studentName,
      caseCode,
      procedureName,
      policyVersion,
      decisionReason,
      sourceClause,
      auditHash,
      verifyQrUrl: verifyUrl || undefined,
      pickupSchedule,
    });

    try {
      const sendResult = await adapter.send({
        to: email,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      });

      rememberSentKey(notificationKey);

      if (recordAudit) {
        try {
          await AuditLogService.recordLog({
            requestId: requestId || null,
            actorType: 'AI_AGENT',
            action: 'EMAIL_SENT',
            decision: canon,
            reason: `Đã gửi email thông báo ${canon} tới người nộp hồ sơ (${caseCode})`,
            inputSnapshot: {
              notificationKey,
              provider: process.env.NOTIFICATION_PROVIDER || 'smtp',
              messageId: sendResult.messageId,
              tenantCode: tenant?.code || 'hutech',
            },
          });
        } catch (auditErr) {
          console.warn('⚠️ [NotificationService] Ghi audit EMAIL_SENT thất bại:', auditErr.message);
        }
      }

      return {
        status: 'EMAIL_SENT',
        notificationKey,
        messageId: sendResult.messageId,
        subject: payload.subject,
      };
    } catch (err) {
      console.error('❌ [NotificationService] Gửi email thất bại (non-blocking):', err.message);

      if (recordAudit) {
        try {
          await AuditLogService.recordLog({
            requestId: requestId || null,
            actorType: 'AI_AGENT',
            action: 'EMAIL_FAILED',
            decision: canon,
            reason: `Gửi email thất bại cho hồ sơ ${caseCode} (không ảnh hưởng quyết định duyệt)`,
            inputSnapshot: {
              notificationKey,
              errorCode: err.code || 'SMTP_ERROR',
              tenantCode: tenant?.code || 'hutech',
            },
          });
        } catch (auditErr) {
          console.warn('⚠️ [NotificationService] Ghi audit EMAIL_FAILED thất bại:', auditErr.message);
        }
      }

      return {
        status: 'EMAIL_FAILED',
        notificationKey,
        error: err.message,
      };
    }
  }

  /**
   * Gửi thử email cấu hình từ Tab 1 Policy Studio (không dùng cache idempotency)
   */
  static async sendTestEmail({ toEmail, tenant, sampleDecision = 'APPROVE' }) {
    const email = String(toEmail || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const err = new Error('Địa chỉ email nhận thử không hợp lệ.');
      err.statusCode = 400;
      throw err;
    }

    const adapter = this.getAdapter();
    if (!adapter.isConfigured()) {
      const err = new Error('SMTP chưa được cấu hình (EMAIL_USER / EMAIL_PASS trống hoặc NOTIFICATION_PROVIDER=disabled).');
      err.statusCode = 400;
      throw err;
    }

    const activeVersion = tenant?.policyVersions?.find((v) => v.status === 'ACTIVE');
    const firstProc = activeVersion?.bundle?.procedures?.[0];
    const pickupSchedule = calculatePickupSchedule(
      tenant?.settings?.slaBusinessDays ?? 2,
      tenant?.settings?.workingHours || '07:30 - 16:30 (T2 - T6)',
      new Date(),
      tenant?.settings?.holidays || []
    );

    const canon = canonicalDecision(sampleDecision) || 'APPROVE';
    const payload = buildDecisionEmailPayload({
      decision: canon,
      tenantName: tenant?.name || 'SovGate AI',
      contactUnit: tenant?.contactUnit || 'Bộ phận Tiếp nhận',
      studentName: 'Nguyễn Văn An (Email Kiểm thử)',
      caseCode: `TEST-${String(tenant?.code || 'SG').toUpperCase()}-001`,
      procedureName: firstProc?.name || 'Thủ tục hành chính mẫu',
      policyVersion: activeVersion?.version || 'v1.0',
      decisionReason:
        canon === 'REJECT'
          ? 'Hồ sơ kiểm thử nhánh REJECT — cần bổ sung biên lai học phí hợp lệ.'
          : 'Hồ sơ kiểm thử nhánh APPROVE đạt đủ điều kiện quy chế.',
      sourceClause: firstProc?.ruleNodes?.[0]?.sourceClause || 'Quy chế hiện hành',
      auditHash: activeVersion?.sha256Hash || 'demo_sha256_hash_sovgate_ai_2026',
      pickupSchedule,
    });

    const result = await adapter.send({
      to: email,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });

    return {
      status: 'EMAIL_SENT',
      to: email,
      decision: canon,
      messageId: result.messageId,
      subject: payload.subject,
    };
  }
}

export default NotificationService;
