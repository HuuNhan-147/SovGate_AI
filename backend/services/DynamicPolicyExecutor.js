// backend/services/DynamicPolicyExecutor.js
// Động cơ kiểm tra quy chế xác định (Deterministic Policy Executor — Server-Side Orchestration)
// Hỗ trợ tổ hợp điều kiện AND/OR, 5 trạng thái tiền kiểm chuẩn, tuyệt đối không dùng eval().

import {
  FACT_MAP,
  PRECHECK_DECISIONS,
  isAllowedFact,
  isAllowedOperator,
  resolveFactValue,
} from './FactCatalog.js';
import { stripServerAuthoritativeFields } from './ClientInputGuard.js';

function isFiniteNumeric(val) {
  if (val === null || val === undefined || typeof val === 'boolean' || Array.isArray(val)) {
    return false;
  }
  if (typeof val === 'string' && val.trim() === '') {
    return false;
  }
  return Number.isFinite(Number(val));
}

function scalarsEqual(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (Array.isArray(a) || Array.isArray(b) || typeof a === 'object' || typeof b === 'object') {
    return false;
  }
  if (typeof a === 'boolean' || typeof b === 'boolean') {
    return String(a).toLowerCase() === String(b).toLowerCase();
  }
  if (isFiniteNumeric(a) && isFiniteNumeric(b)) {
    return Number(a) === Number(b);
  }
  return String(a) === String(b);
}

function compareValues(actual, operator, expected) {
  switch (operator) {
    case '==':
      return scalarsEqual(actual, expected);
    case '!=':
      return !scalarsEqual(actual, expected);
    case '>':
      return isFiniteNumeric(actual) && isFiniteNumeric(expected) && Number(actual) > Number(expected);
    case '>=':
      return isFiniteNumeric(actual) && isFiniteNumeric(expected) && Number(actual) >= Number(expected);
    case '<':
      return isFiniteNumeric(actual) && isFiniteNumeric(expected) && Number(actual) < Number(expected);
    case '<=':
      return isFiniteNumeric(actual) && isFiniteNumeric(expected) && Number(actual) <= Number(expected);
    case 'in':
      return Array.isArray(expected) ? expected.some((item) => scalarsEqual(actual, item)) : false;
    case 'not_in':
      return Array.isArray(expected) ? !expected.some((item) => scalarsEqual(actual, item)) : false;
    case 'contains': {
      const needle = String(expected ?? '').trim().toLowerCase();
      if (!needle) return false;
      return String(actual || '').toLowerCase().includes(needle);
    }
    default:
      return false;
  }
}

function renderMessageTemplate(template, context) {
  if (!template) return '';
  return String(template).replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, expr) => {
    const key = String(expr || '').trim();
    const val = resolveFactValue(context, key);
    return val === undefined || val === null ? `{{${key}}}` : String(val);
  });
}

function normalizeConditions(ruleNode) {
  if (ruleNode?.conditionGroup && Array.isArray(ruleNode.conditionGroup.conditions)) {
    return {
      logic: String(ruleNode.conditionGroup.logic || 'AND').toUpperCase() === 'OR' ? 'OR' : 'AND',
      conditions: ruleNode.conditionGroup.conditions,
    };
  }
  if (ruleNode?.condition && ruleNode.condition.fact) {
    return {
      logic: 'AND',
      conditions: [ruleNode.condition],
    };
  }
  return { logic: 'AND', conditions: [] };
}

export class DynamicPolicyExecutor {
  /**
   * Đánh giá 1 thủ tục dựa trên TenantPolicyBundle + Server-Authoritative Facts + Client Form Data
   */
  static evaluate({
    bundle,
    procedureCode,
    serverFacts = {},
    clientFormData = {},
    policyVersion = null,
  }) {
    const startMs = Date.now();
    const sanitizedClientInput = stripServerAuthoritativeFields(clientFormData);
    const procedures = Array.isArray(bundle?.procedures) ? bundle.procedures : [];
    const procedure = procedureCode
      ? procedures.find((p) => p.code === procedureCode)
      : procedures[0];

    if (!procedure) {
      return {
        decision: 'ASK_CLARIFICATION',
        matchedNodeId: null,
        nonBypassable: false,
        policyVersion: policyVersion || bundle?.version || 'v1.0',
        message: 'Không tìm thấy thủ tục phù hợp trong cấu hình quy chế của đơn vị.',
        trace: [],
        missingRequiredFields: [],
        durationMs: Date.now() - startMs,
      };
    }

    // 1. Kiểm tra nguồn ERP / CSDL gốc trước (Nguyên tắc D2: thiếu căn cứ thì WAITING_SOURCE, không từ chối oan)
    const erpStatus = resolveFactValue(serverFacts, 'source.erpStatus');
    if (erpStatus === 'TIMEOUT' || erpStatus === 'OFFLINE') {
      return {
        decision: 'WAITING_SOURCE',
        matchedNodeId: 'SYSTEM_SOURCE_GUARD',
        nonBypassable: false,
        policyVersion: policyVersion || bundle?.version || 'v1.0',
        procedureCode: procedure.code,
        sourceClause: 'Nguyên tắc vận hành D2 — Bảo vệ hồ sơ khi lỗi nguồn',
        message: `Hệ thống nguồn dữ liệu đang ${erpStatus}. Hồ sơ đã được tạm giữ ở trạng thái WAITING_SOURCE để tự động kiểm tra lại khi nguồn phục hồi (không từ chối oan).`,
        trace: [
          {
            nodeId: 'SYSTEM_SOURCE_GUARD',
            label: 'Kiểm tra tính sẵn sàng của nguồn dữ liệu gốc',
            status: 'WAITING_SOURCE',
            matched: true,
            decision: 'WAITING_SOURCE',
          },
        ],
        missingRequiredFields: [],
        durationMs: Date.now() - startMs,
      };
    }

    // 2. Sắp xếp các mốc theo thứ tự tăng dần
    const sortedNodes = [...(procedure.ruleNodes || [])]
      .filter((n) => n && n.enabled !== false)
      .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));

    const trace = [];
    const templateContextBase = {
      ...serverFacts,
      tenant: {
        id: bundle?.tenantId,
        name: bundle?.tenantName || bundle?.tenantId,
        contactUnit: bundle?.contactUnit || 'Bộ phận Tiếp nhận',
      },
      policy: {
        version: policyVersion || bundle?.version || 'v1.0',
      },
      form: sanitizedClientInput,
    };

    // 3. Chạy tuần tự từng RuleNode trên Server-Authoritative Facts
    for (const node of sortedNodes) {
      const { logic, conditions } = normalizeConditions(node);
      if (conditions.length === 0) {
        trace.push({
          nodeId: node.id,
          order: node.order,
          label: node.label,
          sourceClause: node.sourceClause || null,
          status: 'PASS',
          matched: false,
          reason: 'Mốc không có điều kiện kích hoạt.',
        });
        continue;
      }

      const conditionResults = [];
      let hasMissingSourceFact = false;
      let hasInvalidCondition = false;

      for (const cond of conditions) {
        if (!isAllowedFact(cond.fact) || !isAllowedOperator(cond.operator)) {
          hasInvalidCondition = true;
          conditionResults.push({
            fact: cond.fact,
            operator: cond.operator,
            expected: cond.value,
            actual: undefined,
            matched: false,
            invalid: true,
          });
          continue;
        }

        const actual = resolveFactValue(serverFacts, cond.fact);
        if (actual === undefined || actual === null) {
          const meta = FACT_MAP.get(cond.fact);
          if (meta?.serverAuthoritative) {
            hasMissingSourceFact = true;
          }
          conditionResults.push({
            fact: cond.fact,
            operator: cond.operator,
            expected: cond.value,
            actual: null,
            matched: false,
            missingFact: true,
          });
          continue;
        }

        const matched = compareValues(actual, cond.operator, cond.value);
        conditionResults.push({
          fact: cond.fact,
          operator: cond.operator,
          expected: cond.value,
          actual,
          matched,
        });
      }

      // Fail-Closed (An toàn tuyệt đối): Nếu rule chứa Fact/Operator không hợp lệ -> không bao giờ cho qua PASS mà chuyển ESCALATE_TO_STAFF
      if (hasInvalidCondition) {
        trace.push({
          nodeId: node.id,
          order: node.order,
          label: node.label,
          sourceClause: node.sourceClause || null,
          logic,
          status: 'FAIL',
          matched: true,
          decision: 'ESCALATE_TO_STAFF',
          conditionResults,
        });
        return {
          decision: 'ESCALATE_TO_STAFF',
          matchedNodeId: node.id,
          matchedNodeLabel: node.label,
          nonBypassable: false,
          policyVersion: policyVersion || bundle?.version || 'v1.0',
          procedureCode: procedure.code,
          sourceClause: node.sourceClause || 'Fail-Closed Security Guard',
          message: `Phát hiện điều kiện không hợp lệ tại mốc "${node.label}" (Fact/Toán tử ngoài FACT_CATALOG). Hệ thống áp dụng nguyên tắc Fail-Closed và chuyển ${templateContextBase.tenant.contactUnit} xem xét.`,
          trace,
          missingRequiredFields: [],
          durationMs: Date.now() - startMs,
        };
      }

      // Nguyên tắc D2: Khi thiếu dữ liệu căn cứ từ nguồn gốc mà kết quả nhánh chưa thể chốt dứt khoát
      // - AND: không có điều kiện nào đã chắc chắn FALSE -> chưa thể kết luận PASS -> WAITING_SOURCE
      // - OR : không có điều kiện nào đã chắc chắn TRUE  -> chưa thể kết luận PASS -> WAITING_SOURCE
      const inconclusiveAnd = logic === 'AND' && hasMissingSourceFact && !conditionResults.some((r) => !r.missingFact && !r.matched);
      const inconclusiveOr = logic === 'OR' && hasMissingSourceFact && !conditionResults.some((r) => r.matched);

      if (inconclusiveAnd || inconclusiveOr) {
        trace.push({
          nodeId: node.id,
          order: node.order,
          label: node.label,
          sourceClause: node.sourceClause || null,
          logic,
          status: 'WAITING_SOURCE',
          matched: true,
          conditionResults,
        });
        return {
          decision: 'WAITING_SOURCE',
          matchedNodeId: node.id,
          nonBypassable: false,
          policyVersion: policyVersion || bundle?.version || 'v1.0',
          procedureCode: procedure.code,
          sourceClause: node.sourceClause || null,
          message: `Thiếu dữ liệu căn cứ từ nguồn gốc để đánh giá mốc "${node.label}". Hồ sơ được đặt ở trạng thái WAITING_SOURCE (không từ chối oan).`,
          trace,
          missingRequiredFields: [],
          durationMs: Date.now() - startMs,
        };
      }

      const nodeMatched = logic === 'OR'
        ? conditionResults.some((r) => r.matched)
        : conditionResults.every((r) => r.matched);

      const rawDecision = node?.onMatch?.decision || 'ESCALATE_TO_STAFF';
      const normalizedDecision = PRECHECK_DECISIONS.includes(rawDecision)
        ? rawDecision
        : (rawDecision === 'REJECT_POLICY' ? 'BLOCK_PRECHECK' : rawDecision === 'AUTO_APPROVE' ? 'PRECHECK_PASSED' : 'ESCALATE_TO_STAFF');

      trace.push({
        nodeId: node.id,
        order: node.order,
        label: node.label,
        sourceClause: node.sourceClause || null,
        logic,
        nonBypassable: Boolean(node?.onMatch?.nonBypassable),
        status: nodeMatched ? 'FAIL' : 'PASS',
        matched: nodeMatched,
        decision: nodeMatched ? normalizedDecision : null,
        conditionResults,
      });

      if (nodeMatched) {
        const matchedCond = conditionResults.find((r) => r.matched) || conditions[0] || {};
        const message = renderMessageTemplate(node?.onMatch?.messageTemplate, {
          ...templateContextBase,
          rule: {
            value: matchedCond.expected ?? matchedCond.value,
            fact: matchedCond.fact,
            label: node.label,
          },
        });
        return {
          decision: normalizedDecision,
          matchedNodeId: node.id,
          matchedNodeLabel: node.label,
          nonBypassable: Boolean(node?.onMatch?.nonBypassable),
          redirectProcedureCode: node?.onMatch?.redirectProcedureCode || null,
          sourceClause: node.sourceClause || null,
          policyVersion: policyVersion || bundle?.version || 'v1.0',
          procedureCode: procedure.code,
          message: message || `Kích hoạt mốc "${node.label}" (${normalizedDecision}).`,
          trace,
          missingRequiredFields: [],
          durationMs: Date.now() - startMs,
        };
      }
    }

    // 4. Kiểm tra trường bắt buộc trên Form động
    const missingRequiredFields = [];
    for (const field of procedure.requiredFields || []) {
      if (!field?.required) continue;
      const val = sanitizedClientInput[field.key];
      const isEmpty = val === undefined || val === null || String(val).trim() === '';
      if (isEmpty && field.default === undefined) {
        missingRequiredFields.push({ key: field.key, label: field.label, type: field.type });
      }
    }

    if (missingRequiredFields.length > 0) {
      const labels = missingRequiredFields.map((f) => f.label).join(', ');
      return {
        decision: 'ASK_CLARIFICATION',
        matchedNodeId: 'SYSTEM_REQUIRED_FIELDS',
        nonBypassable: false,
        policyVersion: policyVersion || bundle?.version || 'v1.0',
        procedureCode: procedure.code,
        sourceClause: 'Kiểm tra biểu mẫu bắt buộc',
        message: `Hồ sơ đạt các điều kiện quy chế nhưng còn thiếu thông tin bắt buộc: ${labels}. Vui lòng bổ sung để tiếp tục.`,
        trace,
        missingRequiredFields,
        durationMs: Date.now() - startMs,
      };
    }

    // 5. Vượt qua tất cả mốc check & đủ trường -> PRECHECK_PASSED
    const defaultAction = procedure.defaultPassAction || {};
    const passDecision = PRECHECK_DECISIONS.includes(defaultAction.decision)
      ? defaultAction.decision
      : 'PRECHECK_PASSED';
    const passMessage = renderMessageTemplate(
      defaultAction.messageTemplate || 'Hồ sơ đủ điều kiện theo quy chế {{policy.version}}. Bạn có thể xác nhận nộp ngay!',
      templateContextBase
    );

    return {
      decision: passDecision,
      matchedNodeId: null,
      nonBypassable: false,
      policyVersion: policyVersion || bundle?.version || 'v1.0',
      procedureCode: procedure.code,
      sourceClause: null,
      message: passMessage,
      trace,
      missingRequiredFields: [],
      durationMs: Date.now() - startMs,
    };
  }
}

export default DynamicPolicyExecutor;
