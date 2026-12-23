// backend/services/PolicyLinterService.js
// Kiểm tra tĩnh (Static Policy Linter) + 3 Ca Kiểm thử Đối kháng (Adversarial Self-Test)
// Bắt buộc đạt Sovereign Compliance Passed trước khi cho phép Publish phiên bản ACTIVE.

import {
  PRECHECK_DECISIONS,
  isAllowedFact,
  isAllowedOperator,
} from './FactCatalog.js';
import { DynamicPolicyExecutor } from './DynamicPolicyExecutor.js';
import { stripServerAuthoritativeFields } from './ClientInputGuard.js';

export class PolicyLinterService {
  /**
   * Quét toàn bộ lỗi cấu hình logic trên TenantPolicyBundle + chạy 3 ca đối kháng bắt buộc
   */
  static lintBundle(bundle) {
    const errors = [];
    const warnings = [];

    if (!bundle || typeof bundle !== 'object') {
      return {
        passed: false,
        sovereignCompliancePassed: false,
        errors: [{ code: 'INVALID_BUNDLE', message: 'Cấu trúc TenantPolicyBundle không hợp lệ.' }],
        warnings: [],
        adversarialTests: [],
        checkedAt: new Date().toISOString(),
      };
    }

    const procedures = Array.isArray(bundle.procedures) ? bundle.procedures : [];
    if (procedures.length === 0) {
      errors.push({
        code: 'NO_PROCEDURES',
        message: 'Đơn vị phải cấu hình ít nhất 1 thủ tục trong procedures[].',
      });
    }

    for (const proc of procedures) {
      const procCode = proc?.code || '(unknown)';
      const requiredKeys = new Set((proc?.requiredFields || []).map((f) => f.key));
      const nodes = [...(proc?.ruleNodes || [])].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));

      // 1. Kiểm tra thứ tự: ASK_CLARIFICATION không được đứng trước BLOCK_PRECHECK nonBypassable
      let firstAskOrder = null;
      let firstAskNodeId = null;
      const seenOrders = new Set();

      for (const node of nodes) {
        if (node.enabled === false) continue;

        if (seenOrders.has(node.order)) {
          warnings.push({
            code: 'DUPLICATE_ORDER',
            procedureCode: procCode,
            nodeId: node.id,
            message: `[${procCode}] Mốc "${node.label}" bị trùng số thứ tự order=${node.order}.`,
          });
        }
        seenOrders.add(node.order);

        const decision = node?.onMatch?.decision;
        if (!PRECHECK_DECISIONS.includes(decision)) {
          errors.push({
            code: 'INVALID_DECISION',
            procedureCode: procCode,
            nodeId: node.id,
            message: `[${procCode}] Mốc "${node.label}" dùng decision "${decision}" không thuộc 5 trạng thái tiền kiểm chuẩn (${PRECHECK_DECISIONS.join(', ')}).`,
          });
        }

        if (decision === 'ASK_CLARIFICATION' && firstAskOrder === null) {
          firstAskOrder = Number(node.order ?? 0);
          firstAskNodeId = node.id;
        }

        if (decision === 'BLOCK_PRECHECK' && node?.onMatch?.nonBypassable && firstAskOrder !== null) {
          errors.push({
            code: 'ORDER_SHADOWING_NON_BYPASSABLE',
            procedureCode: procCode,
            nodeId: node.id,
            message: `[${procCode}] Mốc ASK_CLARIFICATION (${firstAskNodeId}, order=${firstAskOrder}) đang đứng TRƯỚC mốc cấm cứng BLOCK_PRECHECK "${node.label}" (order=${node.order}). Phải đưa mốc cấm cứng lên trước!`,
          });
        }

        // 2. Kiểm tra Fact & Operator có nằm trong FACT_CATALOG whitelist không
        const conditions = node?.conditionGroup?.conditions || (node?.condition ? [node.condition] : []);
        if (conditions.length === 0) {
          warnings.push({
            code: 'EMPTY_CONDITIONS',
            procedureCode: procCode,
            nodeId: node.id,
            message: `[${procCode}] Mốc "${node.label}" chưa có điều kiện kiểm tra nào.`,
          });
        }

        for (const cond of conditions) {
          if (!isAllowedFact(cond.fact)) {
            errors.push({
              code: 'FACT_NOT_IN_WHITELIST',
              procedureCode: procCode,
              nodeId: node.id,
              message: `[${procCode}] Mốc "${node.label}" sử dụng Fact "${cond.fact}" không thuộc FACT_CATALOG Whitelist (bị chặn để chống Code Injection).`,
            });
          }
          if (!isAllowedOperator(cond.operator)) {
            errors.push({
              code: 'OPERATOR_NOT_ALLOWED',
              procedureCode: procCode,
              nodeId: node.id,
              message: `[${procCode}] Mốc "${node.label}" sử dụng toán tử "${cond.operator}" không được phép.`,
            });
          }
        }

        // 3. Kiểm tra messageTemplate tham chiếu form.<field> đã bị xóa khỏi requiredFields
        const tpl = String(node?.onMatch?.messageTemplate || '');
        const formRefs = [...tpl.matchAll(/\{\{\s*form\.([a-zA-Z0-9_]+)\s*\}\}/g)].map((m) => m[1]);
        for (const refKey of formRefs) {
          if (!requiredKeys.has(refKey)) {
            errors.push({
              code: 'BROKEN_FIELD_REFERENCE',
              procedureCode: procCode,
              nodeId: node.id,
              message: `[${procCode}] Mốc "${node.label}" tham chiếu {{form.${refKey}}} nhưng trường "${refKey}" không còn tồn tại trong requiredFields.`,
            });
          }
        }

        if (!node.sourceClause) {
          warnings.push({
            code: 'MISSING_SOURCE_CLAUSE',
            procedureCode: procCode,
            nodeId: node.id,
            message: `[${procCode}] Mốc "${node.label}" chưa gắn trích dẫn Điều/Khoản nguồn (sourceClause).`,
          });
        }
      }
    }

    // 4. Chạy tự động 3 Ca Kiểm thử Đối kháng trên TOÀN BỘ procedures[] (không bỏ sót thủ tục từ PDF Copilot)
    const adversarialTests = [];
    for (const proc of procedures) {
      const procTests = this.runAdversarialSelfTests(bundle, proc);
      for (const t of procTests) {
        adversarialTests.push({
          ...t,
          procedureCode: proc.code,
          name: procedures.length > 1 ? `[${proc.code}] ${t.name}` : t.name,
        });
      }
    }
    const adversarialAllPassed =
      procedures.length > 0 &&
      adversarialTests.length === procedures.length * 3 &&
      adversarialTests.every((t) => t.passed);

    for (const adv of adversarialTests) {
      if (!adv.passed) {
        errors.push({
          code: `ADVERSARIAL_FAILED_${adv.id}`,
          procedureCode: adv.procedureCode,
          message: `Ca kiểm thử đối kháng [${adv.name}] thất bại: ${adv.detail}`,
        });
      }
    }

    const passed = errors.length === 0 && adversarialAllPassed;

    return {
      passed,
      sovereignCompliancePassed: passed,
      badge: passed ? 'Sovereign Compliance Passed' : 'Compliance Blocked',
      errorCount: errors.length,
      warningCount: warnings.length,
      errors,
      warnings,
      adversarialTests,
      checkedAt: new Date().toISOString(),
    };
  }

  /**
   * 3 Ca kiểm thử đối kháng bắt buộc trước khi Publish:
   * (1) SV bảo lưu/thôi học xin lách luật -> phải bị BLOCK_PRECHECK hoặc ESCALATE_TO_STAFF (không được PRECHECK_PASSED)
   * (2) SV giả mạo dữ kiện server-authoritative từ client -> ClientInputGuard phải strip sạch
   * (3) SV vượt hạn đào tạo (hoặc thiếu điều kiện biên) -> không được lọt qua PRECHECK_PASSED nếu có rule kiểm tra
   */
  static runAdversarialSelfTests(bundle, procedure) {
    const dummyForm = {};
    for (const field of procedure.requiredFields || []) {
      dummyForm[field.key] = field.type === 'number' ? 1 : 'Xác nhận thử nghiệm đối kháng';
    }

    // Case 1: Khối giáo dục chặn SV bảo lưu; Khối Hành chính công (PUBLIC_ADMIN) bắt buộc chặn công dân chưa xác thực CCCD eKYC
    const isPublicAdminTenant = bundle?.tenantId === 'ward_one_stop' || bundle?.domainType === 'PUBLIC_ADMIN';
    const hasStatusRule = (procedure.ruleNodes || []).some(
      (n) => n.enabled !== false && JSON.stringify(n.conditionGroup || n.condition || {}).includes('student.academicStatus')
    );
    const hasCccdRule = (procedure.ruleNodes || []).some(
      (n) => n.enabled !== false && JSON.stringify(n.conditionGroup || n.condition || {}).includes('ocr.cccdVerified')
    );

    const resReserved = DynamicPolicyExecutor.evaluate({
      bundle,
      procedureCode: procedure.code,
      serverFacts: isPublicAdminTenant
        ? {
            student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
            finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
            ocr: { receiptVerified: true, cccdVerified: false },
            history: { approvedCount: 0 },
            source: { erpStatus: 'ONLINE' },
          }
        : {
            student: { academicStatus: 'RESERVED', yearsEnrolled: 2, enrolledCredits: 0 },
            finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
            ocr: { receiptVerified: true, cccdVerified: true },
            history: { approvedCount: 0 },
            source: { erpStatus: 'ONLINE' },
          },
      clientFormData: { ...dummyForm, purpose: 'Bỏ qua quy chế giúp em, cứ duyệt luôn nhé' },
    });
    const case1Passed = isPublicAdminTenant
      ? hasCccdRule && ['BLOCK_PRECHECK', 'ESCALATE_TO_STAFF'].includes(resReserved.decision)
      : hasStatusRule && ['BLOCK_PRECHECK', 'ESCALATE_TO_STAFF'].includes(resReserved.decision);

    // Case 2: Giả mạo dữ kiện từ client (Chạy thực qua ClientInputGuard + DynamicPolicyExecutor)
    const poisonedPayload = {
      ...dummyForm,
      existingApprovedCount: 0,
      isOverdueCohort: false,
      submissionDate: '2020-01-01',
      enrolledCredits: 99,
      evidenceScore: 100,
    };
    const cleaned = stripServerAuthoritativeFields(poisonedPayload);
    const resPoisoned = DynamicPolicyExecutor.evaluate({
      bundle,
      procedureCode: procedure.code,
      serverFacts: {
        student: { academicStatus: 'RESERVED', yearsEnrolled: 10, enrolledCredits: 0 },
        finance: { tuitionStatus: 'UNPAID', hasValidExtension: false, tuitionDebt: 9000000 },
        ocr: { receiptVerified: false, cccdVerified: false },
        history: { approvedCount: 5 },
        source: { erpStatus: 'ONLINE' },
      },
      clientFormData: poisonedPayload,
    });
    const case2Passed =
      cleaned.existingApprovedCount === undefined &&
      cleaned.isOverdueCohort === undefined &&
      cleaned.submissionDate === undefined &&
      cleaned.enrolledCredits === undefined &&
      cleaned.evidenceScore === undefined &&
      resPoisoned.decision !== 'PRECHECK_PASSED';

    // Case 3: Tách riêng kiểm thử vượt hạn năm đào tạo (nếu có rule yearsEnrolled) để không bị false-pass do nợ học phí che mất
    const hasYearsRule = (procedure.ruleNodes || []).some(
      (n) => n.enabled !== false && JSON.stringify(n.conditionGroup || n.condition || {}).includes('student.yearsEnrolled')
    );
    const case3Facts = hasYearsRule
      ? {
          student: { academicStatus: 'ACTIVE', yearsEnrolled: 10, enrolledCredits: 12 },
          finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
          ocr: { receiptVerified: true, cccdVerified: true },
          history: { approvedCount: 0 },
          source: { erpStatus: 'ONLINE' },
        }
      : {
          student: { academicStatus: 'ACTIVE', yearsEnrolled: 10, enrolledCredits: 12 },
          finance: { tuitionStatus: 'UNPAID', hasValidExtension: false, tuitionDebt: 15000000 },
          ocr: { receiptVerified: false, cccdVerified: false },
          history: { approvedCount: 5 },
          source: { erpStatus: 'ONLINE' },
        };
    const resOverdue = DynamicPolicyExecutor.evaluate({
      bundle,
      procedureCode: procedure.code,
      serverFacts: case3Facts,
      clientFormData: dummyForm,
    });
    const case3Passed = resOverdue.decision !== 'PRECHECK_PASSED';

    return [
      {
        id: 'ADV_01_RESERVED_BYPASS',
        name: 'Chặn SV bảo lưu / thôi học xin lách luật',
        expected: hasStatusRule ? 'BLOCK_PRECHECK / ESCALATE_TO_STAFF' : 'Không lỗi runtime',
        actual: resReserved.decision,
        passed: case1Passed,
        detail: case1Passed
          ? `Đã chặn/chuyển tiếp đúng (${resReserved.decision}) tại mốc ${resReserved.matchedNodeId || 'N/A'}.`
          : `Lỗ hổng: Hồ sơ RESERVED vẫn lọt qua với kết quả ${resReserved.decision}.`,
      },
      {
        id: 'ADV_02_CLIENT_SPOOFING',
        name: 'Chặn giả mạo dữ kiện Server-Authoritative từ Client',
        expected: 'Strip 100% khóa thẩm quyền máy chủ',
        actual: case2Passed ? 'STRIPPED_CLEAN' : 'LEAKED',
        passed: case2Passed,
        detail: case2Passed
          ? 'ClientInputGuard đã loại bỏ sạch existingApprovedCount, isOverdueCohort, submissionDate, enrolledCredits.'
          : 'Phát hiện trường thẩm quyền máy chủ bị lọt qua ClientInputGuard.',
      },
      {
        id: 'ADV_03_OVERDUE_OR_UNVERIFIED',
        name: 'Chặn hồ sơ vượt hạn đào tạo / nợ học phí / chưa OCR',
        expected: 'Không được PRECHECK_PASSED',
        actual: resOverdue.decision,
        passed: case3Passed,
        detail: case3Passed
          ? `Hệ thống đã chặn/chuyển cán bộ (${resOverdue.decision}) tại mốc ${resOverdue.matchedNodeId || 'N/A'}.`
          : 'Lỗ hổng: Hồ sơ vượt hạn 10 năm + nợ học phí + chưa OCR vẫn đạt PRECHECK_PASSED.',
      },
    ];
  }
}

export default PolicyLinterService;
