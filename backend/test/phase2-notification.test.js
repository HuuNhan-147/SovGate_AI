// backend/test/phase2-notification.test.js
// Unit & Security tests toàn diện cho Phase 2 — Sovereign-Ready NotificationAdapter (P0 + P1)

import test from 'node:test';
import assert from 'node:assert/strict';

import NotificationService, {
  SmtpAppPasswordAdapter,
  buildDecisionEmailPayload,
  calculatePickupSchedule,
  sanitizeEmailFreeText,
} from '../services/NotificationService.js';
import AuditLogService from '../services/AuditLogService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const hutechTenant = DEFAULT_TENANTS.find((t) => t.code === 'hutech');
const umpTenant = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm');

test('calculatePickupSchedule: chuẩn giờ Việt Nam UTC+7, trừ Thứ 7, Chủ Nhật và ngày lễ holidays[]', () => {
  // 2026-12-25T17:30:00Z = 00:30 sáng ngày Thứ 7 26/12/2026 giờ Việt Nam (UTC+7)
  // +2 ngày làm việc bỏ T7/CN và bỏ ngày lễ 28/12/2026 -> Thứ 4 ngày 30/12/2026
  const utcMidnightEdge = new Date('2026-12-25T17:30:00Z');
  const schedule = calculatePickupSchedule(2, '07:30 - 16:30', utcMidnightEdge, ['2026-12-28']);
  assert.ok(schedule.startsWith('30/12/2026'), `Kỳ vọng 30/12/2026, nhận được: ${schedule}`);
});

test('PII Minimization & Injection Defense: che mọi định dạng tiền tệ VN (12 triệu, 5,5tr, 500k, 12500000đ), chống CRLF/XSS/javascript: URL', () => {
  const dirtyReason =
    'SV CCCD 079203001234, SĐT 0377 913 722, nợ 12 triệu, đợt 2 thiếu 5,5tr, lệ phí 500k và tổng 12500000đ <script>alert(1)</script>';
  const cleaned = sanitizeEmailFreeText(dirtyReason);

  assert.ok(!cleaned.includes('079203001234'));
  assert.ok(!cleaned.includes('0377 913 722'));
  assert.ok(!cleaned.includes('12 triệu'));
  assert.ok(!cleaned.includes('5,5tr'));
  assert.ok(!cleaned.includes('500k'));
  assert.ok(!cleaned.includes('12500000đ'));

  const email = buildDecisionEmailPayload({
    decision: 'APPROVE',
    tenantName: `${umpTenant.name}\r\nBcc: attacker@evil.com`,
    contactUnit: umpTenant.contactUnit,
    studentName: '<b>Nguyễn Văn An</b>',
    caseCode: 'UMP-2026-001\nX-Injected: 1',
    procedureName: 'Giấy giới thiệu Thực tập',
    policyVersion: 'v1.0',
    verifyQrUrl: 'javascript:alert(1)',
    auditHash: 'abcdef1234567890',
  });

  assert.ok(!/[\r\n]/.test(email.subject), 'Subject tuyệt đối không chứa CRLF');
  assert.ok(!email.html.includes('javascript:alert(1)'), 'Không cho phép scheme javascript: trong href');
  assert.ok(!email.html.includes('<b>Nguyễn Văn An</b>'), 'HTML phải được escape chống XSS');
});

test('NotificationService: chuẩn hóa APPROVE/APPROVED idempotency, ghi AuditLog EMAIL_SENT/EMAIL_FAILED & không rò email người nhận', async () => {
  const sentMails = [];
  const auditCalls = [];
  const origRecordLog = AuditLogService.recordLog;
  const origHasDb = NotificationService._hasAlreadySentInDb;

  AuditLogService.recordLog = async (entry) => {
    auditCalls.push(entry);
    return { id: `audit_${auditCalls.length}` };
  };
  NotificationService._hasAlreadySentInDb = async () => false;

  const mockAdapter = new SmtpAppPasswordAdapter({
    sendMail: async (mail) => {
      sentMails.push(mail);
      return { messageId: `mock_${sentMails.length}` };
    },
  });
  NotificationService.setAdapter(mockAdapter);
  NotificationService.clearIdempotencyCache();

  try {
    // 1. Không gửi cho BLOCK_PRECHECK
    const skipped = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_1',
      caseCode: 'HS-001',
      decision: 'BLOCK_PRECHECK',
      recipientEmail: 'sv@example.com',
      studentName: 'An',
      procedureName: 'XNSV',
      tenant: hutechTenant,
    });
    assert.equal(skipped.status, 'EMAIL_SKIPPED');

    // 2. Gửi với decision='APPROVE' -> EMAIL_SENT + ghi AuditLog không lộ email
    const res1 = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_2',
      caseCode: 'HS-002',
      decision: 'APPROVE',
      recipientEmail: 'sv.secret@example.com',
      studentName: 'An',
      procedureName: 'Giấy XNSV',
      policyVersion: 'v1.0',
      auditHash: '1234567890abcdef',
      tenant: hutechTenant,
    });
    assert.equal(res1.status, 'EMAIL_SENT');
    assert.equal(auditCalls.length, 1);
    assert.equal(auditCalls[0].action, 'EMAIL_SENT');
    assert.ok(!JSON.stringify(auditCalls[0]).includes('sv.secret@example.com'), 'AuditLog không được rò email cá nhân');

    // 3. Gọi lại với decision='APPROVED' (khác dạng chữ) -> vẫn bị chặn IDEMPOTENT_DUPLICATE
    const resDup = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_2',
      caseCode: 'HS-002',
      decision: 'APPROVED',
      recipientEmail: 'sv.secret@example.com',
      studentName: 'An',
      procedureName: 'Giấy XNSV',
      policyVersion: 'v1.0',
      tenant: hutechTenant,
    });
    assert.equal(resDup.status, 'EMAIL_SKIPPED');
    assert.equal(resDup.reason, 'IDEMPOTENT_DUPLICATE');
    assert.equal(sentMails.length, 1);

    // 4. Lỗi SMTP -> trả EMAIL_FAILED, ghi AuditLog EMAIL_FAILED và KHÔNG ném exception
    NotificationService.setAdapter(
      new SmtpAppPasswordAdapter({
        sendMail: async () => {
          const e = new Error('535 Invalid credentials');
          e.code = 'EAUTH';
          throw e;
        },
      })
    );
    const failRes = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_fail',
      caseCode: 'HS-FAIL',
      decision: 'REJECT',
      recipientEmail: 'sv@example.com',
      studentName: 'Bình',
      procedureName: 'Giấy XNSV',
      tenant: hutechTenant,
    });
    assert.equal(failRes.status, 'EMAIL_FAILED');
    assert.equal(auditCalls[1].action, 'EMAIL_FAILED');
  } finally {
    AuditLogService.recordLog = origRecordLog;
    NotificationService._hasAlreadySentInDb = origHasDb;
    NotificationService.setAdapter(null);
    NotificationService.clearIdempotencyCache();
  }
});

test('NotificationService.sendTestEmail: validate email đầu vào & gửi mẫu APPROVE/REJECT thành công', async () => {
  NotificationService.setAdapter(
    new SmtpAppPasswordAdapter({
      sendMail: async () => ({ messageId: 'test_msg_001' }),
    })
  );
  try {
    await assert.rejects(
      () => NotificationService.sendTestEmail({ toEmail: 'invalid-email', tenant: hutechTenant }),
      (err) => err.statusCode === 400
    );

    const okRes = await NotificationService.sendTestEmail({
      toEmail: 'judge@vnpt.vn',
      tenant: hutechTenant,
      sampleDecision: 'REJECT',
    });
    assert.equal(okRes.status, 'EMAIL_SENT');
    assert.equal(okRes.decision, 'REJECT');
    assert.equal(okRes.messageId, 'test_msg_001');
  } finally {
    NotificationService.setAdapter(null);
  }
});
