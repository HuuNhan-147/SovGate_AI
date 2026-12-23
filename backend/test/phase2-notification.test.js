// backend/test/phase2-notification.test.js
// Unit tests cho Phase 2 — Sovereign-Ready NotificationAdapter (SMTP Email cho APPROVE / REJECT)

import test from 'node:test';
import assert from 'node:assert/strict';

import NotificationService, {
  SmtpAppPasswordAdapter,
  buildDecisionEmailPayload,
  calculatePickupSchedule,
  sanitizeEmailFreeText,
} from '../services/NotificationService.js';
import { DEFAULT_TENANTS } from '../prisma/seedTenants.js';

const hutechTenant = DEFAULT_TENANTS.find((t) => t.code === 'hutech');
const umpTenant = DEFAULT_TENANTS.find((t) => t.code === 'ump_hcm');

test('calculatePickupSchedule: cộng ngày làm việc bỏ qua Thứ 7 và Chủ Nhật', () => {
  // Thứ 6 ngày 25/12/2026 + 2 ngày làm việc -> Thứ 3 ngày 29/12/2026
  const friday = new Date(2026, 11, 25, 10, 0, 0);
  const schedule = calculatePickupSchedule(2, '07:30 - 16:30', friday);
  assert.ok(schedule.startsWith('29/12/2026'), `Kỳ vọng 29/12/2026, nhận được: ${schedule}`);
});

test('PII Minimization (Nghị định 13): sanitizeEmailFreeText & buildDecisionEmailPayload tuyệt đối không để lộ CCCD, SĐT, địa chỉ, số nợ học phí', () => {
  const dirtyReason =
    'Sinh viên CCCD 079203001234, SĐT 0377 913 722, ở 180 Ung Văn Khiêm, Phường 25, Quận Bình Thạnh, còn nợ 12.500.000 VNĐ học phí';
  const cleaned = sanitizeEmailFreeText(dirtyReason);

  assert.ok(!cleaned.includes('079203001234'), 'Không được lộ CCCD trong email');
  assert.ok(!cleaned.includes('0377 913 722'), 'Không được lộ SĐT trong email');
  assert.ok(!cleaned.includes('180 Ung Văn Khiêm'), 'Không được lộ địa chỉ nhà trong email');
  assert.ok(!cleaned.includes('12.500.000 VNĐ'), 'Không được lộ số tiền nợ học phí trong email');

  const email = buildDecisionEmailPayload({
    decision: 'REJECT',
    tenantName: umpTenant.name,
    contactUnit: umpTenant.contactUnit,
    studentName: 'Nguyễn Văn An',
    caseCode: 'UMP-2026-001',
    procedureName: 'Giấy giới thiệu Thực tập Lâm sàng Bệnh viện',
    policyVersion: 'v1.0',
    decisionReason: dirtyReason,
    sourceClause: 'Quy chế Tài chính UMP - Điều 5, Khoản 3',
    auditHash: 'abcdef1234567890abcdef1234567890',
  });

  assert.ok(email.subject.includes(umpTenant.name));
  assert.ok(!email.text.includes('079203001234'));
  assert.ok(!email.html.includes('12.500.000 VNĐ'));
  assert.ok(email.text.includes('Quy chế Tài chính UMP'));
});

test('NotificationService: gửi APPROVE/REJECT thành công, chống gửi trùng (Idempotency) & chặn gửi cho BLOCK_PRECHECK', async () => {
  const sentMails = [];
  const mockAdapter = new SmtpAppPasswordAdapter({
    sendMail: async (mail) => {
      sentMails.push(mail);
      return { messageId: `mock_${sentMails.length}` };
    },
  });
  NotificationService.setAdapter(mockAdapter);
  NotificationService.clearIdempotencyCache();

  try {
    // 1. Không gửi email cho BLOCK_PRECHECK (Nguyên tắc D2)
    const skippedBlock = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_1',
      caseCode: 'HS-001',
      decision: 'BLOCK_PRECHECK',
      recipientEmail: 'sv@example.com',
      studentName: 'An',
      procedureName: 'XNSV',
      tenant: hutechTenant,
      recordAudit: false,
    });
    assert.equal(skippedBlock.status, 'EMAIL_SKIPPED');
    assert.equal(sentMails.length, 0);

    // 2. Gửi APPROVE lần 1 -> EMAIL_SENT
    const res1 = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_2',
      caseCode: 'HS-002',
      decision: 'APPROVE',
      recipientEmail: 'sv@example.com',
      studentName: 'An',
      procedureName: 'Giấy XNSV',
      policyVersion: 'v1.0',
      auditHash: '1234567890abcdef1234567890abcdef',
      tenant: hutechTenant,
      recordAudit: false,
    });
    assert.equal(res1.status, 'EMAIL_SENT');
    assert.equal(sentMails.length, 1);
    assert.ok(sentMails[0].subject.includes('ĐÃ ĐƯỢC PHÊ DUYỆT'));

    // 3. Gửi trùng cùng caseId + decision + policyVersion -> IDEMPOTENT_DUPLICATE
    const resDup = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_2',
      caseCode: 'HS-002',
      decision: 'APPROVE',
      recipientEmail: 'sv@example.com',
      studentName: 'An',
      procedureName: 'Giấy XNSV',
      policyVersion: 'v1.0',
      tenant: hutechTenant,
      recordAudit: false,
    });
    assert.equal(resDup.status, 'EMAIL_SKIPPED');
    assert.equal(resDup.reason, 'IDEMPOTENT_DUPLICATE');
    assert.equal(sentMails.length, 1);

    // 4. Tenant tắt emailNotificationEnabled -> DISABLED_BY_TENANT
    const disabledRes = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_3',
      caseCode: 'HS-003',
      decision: 'REJECT',
      recipientEmail: 'sv@example.com',
      studentName: 'An',
      procedureName: 'Giấy XNSV',
      tenant: { ...hutechTenant, settings: { emailNotificationEnabled: false } },
      recordAudit: false,
    });
    assert.equal(disabledRes.status, 'EMAIL_SKIPPED');
    assert.equal(disabledRes.reason, 'DISABLED_BY_TENANT');
  } finally {
    NotificationService.setAdapter(null);
    NotificationService.clearIdempotencyCache();
  }
});

test('NotificationService (Non-Blocking Fail-Safe): khi SMTP sai mật khẩu/timeout, trả EMAIL_FAILED và KHÔNG ném exception', async () => {
  const failingAdapter = new SmtpAppPasswordAdapter({
    sendMail: async () => {
      const err = new Error('Invalid login: 535-5.7.8 Username and Password not accepted');
      err.code = 'EAUTH';
      throw err;
    },
  });
  NotificationService.setAdapter(failingAdapter);
  NotificationService.clearIdempotencyCache();

  try {
    const res = await NotificationService.dispatchDecisionEmail({
      requestId: 'req_fail_1',
      caseCode: 'HS-FAIL-01',
      decision: 'APPROVE',
      recipientEmail: 'sv@example.com',
      studentName: 'Bình',
      procedureName: 'Giấy XNSV',
      policyVersion: 'v1.0',
      tenant: hutechTenant,
      recordAudit: false,
    });
    assert.equal(res.status, 'EMAIL_FAILED');
    assert.match(res.error, /Invalid login/);
  } finally {
    NotificationService.setAdapter(null);
    NotificationService.clearIdempotencyCache();
  }
});
