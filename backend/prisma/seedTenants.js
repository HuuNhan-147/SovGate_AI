// backend/prisma/seedTenants.js
// Seed idempotent 3 đơn vị mẫu khác biệt 100% cho SovGate AI (Phase 1 & Phase 3):
// 1. hutech (ĐH Công nghệ TP.HCM — chuẩn 4 năm, Phòng CTSV)
// 2. ump_hcm (ĐH Y Dược TP.HCM — chuẩn 6 năm, Giấy giới thiệu Thực tập Bệnh viện + siết học phí OCR)
// 3. ward_one_stop (Bộ phận Một cửa UBND Phường — Thủ tục Hành chính công + đối chiếu CCCD eKYC OCR)

import crypto from 'crypto';
import prisma from '../config/prisma.js';
import AuditLogService from '../services/AuditLogService.js';
import { PolicyLinterService } from '../services/PolicyLinterService.js';

export const DEFAULT_TENANTS = [
  {
    code: 'hutech',
    name: 'Đại học Công nghệ TP.HCM (HUTECH)',
    contactUnit: 'Phòng Công tác Sinh viên (CTSV)',
    domainType: 'HIGHER_EDUCATION',
    settings: {
      slaBusinessDays: 2,
      workingHours: '07:30 - 16:30 (T2 - T6)',
      emailNotificationEnabled: true,
    },
    bundle: {
      tenantId: 'hutech',
      tenantName: 'Đại học Công nghệ TP.HCM (HUTECH)',
      domainType: 'HIGHER_EDUCATION',
      version: 'v1.0',
      status: 'ACTIVE',
      contactUnit: 'Phòng Công tác Sinh viên (CTSV)',
      procedures: [
        {
          code: 'XNSV_CHUNG',
          name: 'Giấy xác nhận sinh viên (Xe buýt / Visa / Học bổng)',
          intentKeywords: ['xe buýt', 'visa', 'học bổng', 'xác nhận sinh viên'],
          requiredFields: [
            { key: 'purpose', label: 'Mục đích sử dụng', type: 'text', required: true },
            { key: 'quantity', label: 'Số bản cần cấp', type: 'number', required: true, default: 1 },
            { key: 'receiptImage', label: 'Ảnh biên lai học phí (VNPT OCR)', type: 'file_ocr', required: false },
          ],
          ruleNodes: [
            {
              id: 'node_status_block',
              order: 1,
              label: 'Chặn tình trạng bảo lưu / thôi học',
              sourceClause: 'Quy chế CTSV HUTECH - Điều 3, Khoản 1',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [
                  { fact: 'student.academicStatus', operator: 'in', value: ['RESERVED', 'DROPPED_OUT', 'SUSPENDED'] },
                ],
              },
              onMatch: {
                decision: 'BLOCK_PRECHECK',
                nonBypassable: true,
                messageTemplate:
                  'Hồ sơ đang ở trạng thái {{student.academicStatus}} nên tạm chặn nộp tự động (không phải quyết định từ chối chính thức). Vui lòng gặp trực tiếp {{tenant.contactUnit}}.',
              },
            },
            {
              id: 'node_tuition_exception',
              order: 2,
              label: 'Kiểm tra nghĩa vụ học phí (có xét đơn gia hạn)',
              sourceClause: 'Quy chế CTSV HUTECH - Điều 4, Khoản 2',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [
                  { fact: 'finance.tuitionStatus', operator: '!=', value: 'PAID' },
                  { fact: 'finance.hasValidExtension', operator: '==', value: false },
                ],
              },
              onMatch: {
                decision: 'ESCALATE_TO_STAFF',
                nonBypassable: false,
                messageTemplate:
                  'Hệ thống ghi nhận chưa hoàn tất học phí kỳ hiện tại và chưa có đơn gia hạn. Hồ sơ được chuyển {{tenant.contactUnit}} kiểm tra cùng biên lai.',
              },
            },
            {
              id: 'node_study_duration',
              order: 3,
              label: 'Kiểm tra thời hạn đào tạo tối đa (4 năm)',
              sourceClause: 'Quy chế Đào tạo HUTECH - Điều 6',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [{ fact: 'student.yearsEnrolled', operator: '>', value: 4 }],
              },
              onMatch: {
                decision: 'ESCALATE_TO_STAFF',
                nonBypassable: false,
                redirectProcedureCode: 'XNSV_NO_MON',
                messageTemplate:
                  'Bạn đã học quá {{rule.value}} năm tiêu chuẩn. Hệ thống gợi ý chuyển sang Biểu mẫu Nợ môn hoặc chuyển {{tenant.contactUnit}} xem xét.',
              },
            },
          ],
          defaultPassAction: {
            decision: 'PRECHECK_PASSED',
            messageTemplate: 'Hồ sơ đủ điều kiện theo quy chế {{policy.version}}. Bạn có thể xác nhận nộp ngay!',
          },
          printTemplate:
            '<h1>{{tenant.name}}</h1><p>GIẤY XÁC NHẬN SINH VIÊN — Mã hồ sơ: {{case.code}} ({{policy.version}})</p>{{qrCodeImg}}',
        },
      ],
    },
  },
  {
    code: 'ump_hcm',
    name: 'Đại học Y Dược TP.HCM (UMP)',
    contactUnit: 'Phòng Đào tạo Đại học — Một cửa Y khoa',
    domainType: 'HEALTHCARE_EDU',
    settings: {
      slaBusinessDays: 3,
      workingHours: '07:30 - 16:00 (T2 - T6)',
      emailNotificationEnabled: true,
    },
    bundle: {
      tenantId: 'ump_hcm',
      tenantName: 'Đại học Y Dược TP.HCM (UMP)',
      domainType: 'HEALTHCARE_EDU',
      version: 'v1.0',
      status: 'ACTIVE',
      contactUnit: 'Phòng Đào tạo Đại học — Một cửa Y khoa',
      procedures: [
        {
          code: 'UMP_INTERNSHIP_REF',
          name: 'Giấy giới thiệu Thực tập Lâm sàng Bệnh viện',
          intentKeywords: ['thực tập', 'bệnh viện', 'lâm sàng', 'giấy giới thiệu'],
          requiredFields: [
            { key: 'hospitalName', label: 'Tên Bệnh viện tiếp nhận', type: 'select', required: true, options: ['BV Chợ Rẫy', 'BV Đại học Y Dược', 'BV Từ Dũ', 'BV Nhi Đồng 1'] },
            { key: 'clinicalDept', label: 'Khoa thực tập lâm sàng', type: 'text', required: true },
            { key: 'startDate', label: 'Ngày bắt đầu thực tập', type: 'date', required: true },
            { key: 'receiptImage', label: 'Ảnh biên lai học phí / BHYT (VNPT OCR)', type: 'file_ocr', required: true },
          ],
          ruleNodes: [
            {
              id: 'ump_status_block',
              order: 1,
              label: 'Chặn sinh viên bảo lưu / đình chỉ lâm sàng',
              sourceClause: 'Quy chế Lâm sàng UMP - Điều 2, Khoản 1',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [
                  { fact: 'student.academicStatus', operator: 'in', value: ['RESERVED', 'DROPPED_OUT', 'SUSPENDED'] },
                ],
              },
              onMatch: {
                decision: 'BLOCK_PRECHECK',
                nonBypassable: true,
                messageTemplate:
                  'Sinh viên đang ở trạng thái {{student.academicStatus}} không đủ điều kiện đi thực tập lâm sàng. Liên hệ {{tenant.contactUnit}}.',
              },
            },
            {
              id: 'ump_tuition_ocr_strict',
              order: 2,
              label: 'Siết học phí & Bắt buộc xác thực biên lai qua VNPT SmartReader',
              sourceClause: 'Quy chế Tài chính UMP - Điều 5, Khoản 3',
              enabled: true,
              conditionGroup: {
                logic: 'OR',
                conditions: [
                  { fact: 'finance.tuitionStatus', operator: '!=', value: 'PAID' },
                  { fact: 'ocr.receiptVerified', operator: '==', value: false },
                ],
              },
              onMatch: {
                decision: 'ESCALATE_TO_STAFF',
                nonBypassable: false,
                messageTemplate:
                  'Chưa hoàn tất học phí hoặc biên lai chưa được VNPT SmartReader xác thực. Chuyển {{tenant.contactUnit}} đối soát.',
              },
            },
            {
              id: 'ump_duration_6_years',
              order: 3,
              label: 'Kiểm tra thời hạn đào tạo Bác sĩ Đa khoa (6 năm)',
              sourceClause: 'Quy chế Đào tạo Y khoa - Điều 8',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [{ fact: 'student.yearsEnrolled', operator: '>', value: 6 }],
              },
              onMatch: {
                decision: 'ESCALATE_TO_STAFF',
                nonBypassable: false,
                messageTemplate:
                  'Thời gian theo học vượt ngưỡng chuẩn {{rule.value}} năm ngành Y khoa. Chuyển {{tenant.contactUnit}} thẩm định.',
              },
            },
          ],
          defaultPassAction: {
            decision: 'PRECHECK_PASSED',
            messageTemplate: 'Hồ sơ thực tập bệnh viện đạt đủ tiêu chuẩn quy chế {{policy.version}}. Sẵn sàng xác nhận nộp!',
          },
          printTemplate:
            '<h1>{{tenant.name}}</h1><p>GIẤY GIỚI THIỆU THỰC TẬP LÂM SÀNG — Mã hồ sơ: {{case.code}} ({{policy.version}})</p>{{qrCodeImg}}',
        },
      ],
    },
  },
  {
    code: 'ward_one_stop',
    name: 'Bộ phận Một cửa UBND Phường (VNPT-iGate Ready)',
    contactUnit: 'Bộ phận Tiếp nhận & Trả kết quả Một cửa',
    domainType: 'PUBLIC_ADMIN',
    settings: {
      slaBusinessDays: 2,
      workingHours: '07:30 - 17:00 (T2 - T6)',
      emailNotificationEnabled: true,
    },
    bundle: {
      tenantId: 'ward_one_stop',
      tenantName: 'Bộ phận Một cửa UBND Phường (VNPT-iGate Ready)',
      domainType: 'PUBLIC_ADMIN',
      version: 'v1.0',
      status: 'ACTIVE',
      contactUnit: 'Bộ phận Tiếp nhận & Trả kết quả Một cửa',
      procedures: [
        {
          code: 'WARD_RESIDENCE_CERT',
          name: 'Tiền kiểm Hồ sơ Một cửa (Chứng thực / Bảo trợ Xã hội)',
          intentKeywords: ['chứng thực', 'bảo trợ xã hội', 'một cửa', 'phường', 'tiền kiểm hồ sơ', 'cư trú'],
          requiredFields: [
            { key: 'citizenPurpose', label: 'Loại hồ sơ / Nội dung đề nghị tiếp nhận', type: 'text', required: true },
            { key: 'addressDetail', label: 'Địa chỉ liên hệ tại địa phương', type: 'text', required: true },
            { key: 'cccdImage', label: 'Ảnh CCCD gắn chip (VNPT eKYC OCR)', type: 'file_ocr', required: true },
          ],
          ruleNodes: [
            {
              id: 'ward_cccd_block',
              order: 1,
              label: 'Bắt buộc đối chiếu CCCD gắn chip qua VNPT eKYC OCR',
              sourceClause: 'Nghị định 61/2018/NĐ-CP - Điều 17',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [{ fact: 'ocr.cccdVerified', operator: '==', value: false }],
              },
              onMatch: {
                decision: 'BLOCK_PRECHECK',
                nonBypassable: true,
                messageTemplate:
                  'Chưa đối chiếu được CCCD hợp lệ qua VNPT eKYC OCR. Vui lòng chụp lại CCCD rõ nét hoặc đến trực tiếp {{tenant.contactUnit}}.',
              },
            },
            {
              id: 'ward_quota_check',
              order: 2,
              label: 'Kiểm tra số lần yêu cầu bất thường trong kỳ (>= 3 lần)',
              sourceClause: 'Quy trình Một cửa điện tử - Mục 4.2',
              enabled: true,
              conditionGroup: {
                logic: 'AND',
                conditions: [{ fact: 'history.approvedCount', operator: '>=', value: 3 }],
              },
              onMatch: {
                decision: 'ESCALATE_TO_STAFF',
                nonBypassable: false,
                messageTemplate:
                  'Công dân đã yêu cầu tiếp nhận từ {{rule.value}} lần trong kỳ. Chuyển cán bộ Một cửa kiểm tra xác minh trước khi đẩy lên VNPT-iGate.',
              },
            },
          ],
          defaultPassAction: {
            decision: 'PRECHECK_PASSED',
            messageTemplate: 'Thành phần hồ sơ Một cửa đạt tiền kiểm theo quy định {{policy.version}}. Sẵn sàng chuyển tiếp lên VNPT-iGate!',
          },
          printTemplate:
            '<h1>{{tenant.name}}</h1><p>PHIẾU TIẾP NHẬN & KIỂM CHỨNG HỒ SƠ MỘT CỬA — Mã hồ sơ: {{case.code}} ({{policy.version}})</p>{{qrCodeImg}}',
        },
      ],
    },
  },
];

export function computeBundleSha256(bundle) {
  return crypto.createHash('sha256').update(AuditLogService.canonicalStringify(bundle)).digest('hex');
}

export async function ensureDefaultTenantsSeeded() {
  const results = [];
  for (const item of DEFAULT_TENANTS) {
    const tenant = await prisma.tenant.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        contactUnit: item.contactUnit,
        domainType: item.domainType,
        settings: item.settings,
      },
      create: {
        code: item.code,
        name: item.name,
        contactUnit: item.contactUnit,
        domainType: item.domainType,
        settings: item.settings,
      },
    });

    const existingActive = await prisma.tenantPolicyVersion.findFirst({
      where: { tenantId: tenant.id, status: 'ACTIVE' },
    });

    if (!existingActive) {
      const lintReport = PolicyLinterService.lintBundle(item.bundle);
      const sha256Hash = computeBundleSha256(item.bundle);
      await prisma.tenantPolicyVersion.upsert({
        where: { tenantId_version: { tenantId: tenant.id, version: 'v1.0' } },
        update: {
          status: 'ACTIVE',
          bundle: item.bundle,
          lintReport,
          sha256Hash,
          publishedAt: new Date(),
        },
        create: {
          tenantId: tenant.id,
          version: 'v1.0',
          status: 'ACTIVE',
          bundle: item.bundle,
          lintReport,
          sha256Hash,
          changeSummary: 'Phiên bản quy chế khởi tạo chuẩn SovGate AI',
          createdBy: 'system_seed',
          publishedAt: new Date(),
        },
      });
    }

    results.push(tenant.code);
  }
  return results;
}

// Chạy trực tiếp qua `node prisma/seedTenants.js`
if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  ensureDefaultTenantsSeeded()
    .then((codes) => {
      console.log('✅ Đã seed 3 đơn vị mẫu SovGate AI:', codes.join(', '));
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Lỗi seedTenants:', err);
      process.exit(1);
    });
}
