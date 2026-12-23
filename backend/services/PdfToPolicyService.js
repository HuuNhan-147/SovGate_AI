// backend/services/PdfToPolicyService.js
// Mũi nhọn Đột phá #1: PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)
// Bóc tách văn bản quy chế -> Sinh DRAFT RuleNodes[] chuẩn FACT_CATALOG kèm trích dẫn Điều/Khoản
// + Tự động gắn cảnh báo vàng "External Reference Detected" khi phát hiện dẫn chiếu văn bản ngoài.

import axios from 'axios';
import VnptStreamClient from '../modules/ai-agent/llm/VnptStreamClient.js';
import { FACT_CATALOG, PRECHECK_DECISIONS, isAllowedFact, isAllowedOperator } from './FactCatalog.js';

const EXTERNAL_REF_REGEX = /(?:theo|căn cứ|quy định tại)\s+(?:Thông tư|Nghị định|Quyết định|Luật|Công văn|Chỉ thị)\s+(?:số\s+)?[0-9A-Za-z/\-\.]+/gi;

export class PdfToPolicyService {
  /**
   * Bước 1: Bóc tách văn bản từ ảnh/PDF qua VNPT SmartReader (Zero-Retention)
   * Nếu chưa cấu hình VNPT_SMARTREADER_ENDPOINT (Demo Sandbox), dùng rawText truyền lên.
   */
  static async extractTextFromDocument({ rawText = '', fileBase64 = '', fileName = 'quy-che.pdf' }) {
    const smartReaderUrl = (process.env.VNPT_SMARTREADER_ENDPOINT || '').trim();
    const apiKey = (process.env.VNPT_AI_API_KEY || '').trim();

    if (fileBase64 && smartReaderUrl && apiKey) {
      try {
        const res = await axios.post(
          smartReaderUrl,
          { file_base64: fileBase64, file_name: fileName, zero_retention: true },
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 25000,
          }
        );
        const extracted = res?.data?.text || res?.data?.data?.text || '';
        if (extracted) {
          return { text: extracted, extractor: 'VNPT_SMARTREADER' };
        }
      } catch (err) {
        console.warn('⚠️ [PdfToPolicyService] VNPT SmartReader lỗi, chuyển sang đọc văn bản dự phòng:', err.message);
      }
    }

    return {
      text: String(rawText || '').trim(),
      extractor: fileBase64 ? 'SANDBOX_TEXT_FALLBACK' : 'DIRECT_TEXT_INPUT',
    };
  }

  /**
   * Phát hiện dẫn chiếu văn bản pháp quy bên ngoài (Thông tư, Nghị định, Quyết định...)
   */
  static detectExternalReferences(text = '') {
    const matches = [...String(text || '').matchAll(EXTERNAL_REF_REGEX)].map((m) => m[0].trim());
    const unique = [...new Set(matches)];
    return {
      hasExternalReference: unique.length > 0,
      badge: unique.length > 0 ? 'External Reference Detected' : null,
      references: unique,
      warningMessage:
        unique.length > 0
          ? `Phát hiện ${unique.length} cụm dẫn chiếu văn bản pháp quy bên ngoài (${unique.join('; ')}). Cán bộ cần rà soát đối chiếu trước khi bấm Publish.`
          : null,
    };
  }

  /**
   * Phân tích văn bản quy chế tiếng Việt -> Sinh DRAFT Procedure + RuleNodes[]
   */
  static async generateDraftFromRegulation({
    tenantCode = 'hutech',
    tenantName = 'Đơn vị',
    contactUnit = 'Phòng Tiếp nhận',
    rawText = '',
    fileBase64 = '',
    fileName = 'quy-che.pdf',
  }) {
    const { text, extractor } = await this.extractTextFromDocument({ rawText, fileBase64, fileName });
    if (!text) {
      throw new Error('Vui lòng tải lên tệp PDF/ảnh hoặc dán nội dung văn bản quy chế để phân tích.');
    }

    const externalReferenceWarning = this.detectExternalReferences(text);
    const vnptClient = new VnptStreamClient();

    // 1. Ưu tiên gọi VNPT GenAI khi có VNPT_AI_API_KEY thật
    if (vnptClient.isConfigured()) {
      try {
        const factListStr = FACT_CATALOG.map((f) => `- ${f.key} (${f.valueType}): ${f.label}`).join('\n');
        const systemPrompt = `Bạn là SovGate AI PDF-to-Policy Copilot. Hãy chuyển văn bản quy chế tiếng Việt thành JSON Procedure chuẩn cho hệ thống Deterministic Policy Engine.
CHỈ ĐƯỢC DÙNG các Fact sau trong FACT_CATALOG:
${factListStr}
Các decision hợp lệ: PRECHECK_PASSED, ASK_CLARIFICATION, BLOCK_PRECHECK, ESCALATE_TO_STAFF, WAITING_SOURCE.
Trả về JSON: { "code": "...", "name": "...", "intentKeywords": [...], "requiredFields": [...], "ruleNodes": [...], "defaultPassAction": { "decision": "PRECHECK_PASSED", "messageTemplate": "..." } }.
Mỗi ruleNode bắt buộc có: id, order, label, sourceClause (trích dẫn Điều/Khoản từ văn bản), enabled: true, conditionGroup: { logic: "AND"|"OR", conditions: [{ fact, operator, value }] }, onMatch: { decision, nonBypassable, messageTemplate }.`;

        const aiResult = await vnptClient.generateStructuredJson({
          systemPrompt,
          userPrompt: `Đơn vị: ${tenantName} (${tenantCode})\nBộ phận tiếp nhận: ${contactUnit}\n\nVĂN BẢN QUY CHẾ:\n${text.slice(0, 12000)}`,
          maskPii: false,
        });

        if (aiResult?.data?.ruleNodes && Array.isArray(aiResult.data.ruleNodes)) {
          return {
            source: 'VNPT_GENAI',
            extractor,
            externalReferenceWarning,
            draftProcedure: this.normalizeDraftProcedure(aiResult.data, { tenantCode, contactUnit }),
          };
        }
      } catch (err) {
        console.warn('⚠️ [PdfToPolicyService] VNPT GenAI parse thất bại, dùng bộ trích xuất chuẩn hóa dự phòng:', err.message);
      }
    }

    // 2. Bộ phân tích văn bản quy chế tiếng Việt xác định (Sandbox / Fallback đảm bảo chạy 100% không lỗi)
    const draftProcedure = this.parseVietnameseRegulationHeuristic({
      text,
      tenantCode,
      contactUnit,
    });

    return {
      source: 'SOVGATE_COPILOT_PARSER',
      extractor,
      externalReferenceWarning,
      draftProcedure: this.normalizeDraftProcedure(draftProcedure, { tenantCode, contactUnit }),
    };
  }

  /**
   * Chuẩn hóa & Validate cấu trúc draftProcedure trả về từ LLM để đảm bảo Frontend Policy Studio không bao giờ crash
   */
  static normalizeDraftProcedure(rawProc = {}, { tenantCode = 'hutech', contactUnit = 'Bộ phận Tiếp nhận' } = {}) {
    const codePrefix = String(tenantCode || 'PROC').toUpperCase().replace(/[^A-Z0-9]/g, '_');
    const safeFields = Array.isArray(rawProc.requiredFields) && rawProc.requiredFields.length > 0
      ? rawProc.requiredFields.map((f, idx) => ({
          key: String(f?.key || `field_${idx + 1}`).replace(/[^a-zA-Z0-9_]/g, '_'),
          label: String(f?.label || f?.key || `Trường ${idx + 1}`),
          type: ['text', 'number', 'select', 'date', 'file_ocr'].includes(f?.type) ? f.type : 'text',
          required: f?.required !== false,
          ...(f?.default !== undefined ? { default: f.default } : {}),
          ...(Array.isArray(f?.options) ? { options: f.options } : {}),
        }))
      : [
          { key: 'purpose', label: 'Mục đích sử dụng', type: 'text', required: true },
          { key: 'quantity', label: 'Số bản cần cấp', type: 'number', required: true, default: 1 },
        ];

    const rawNodes = Array.isArray(rawProc.ruleNodes) ? rawProc.ruleNodes : [];
    const safeNodes = rawNodes.map((n, idx) => {
      const rawConds = Array.isArray(n?.conditionGroup?.conditions)
        ? n.conditionGroup.conditions
        : n?.condition?.fact
        ? [n.condition]
        : [];
      const normalizedConds = rawConds
        .filter((c) => c && isAllowedFact(c.fact) && isAllowedOperator(c.operator))
        .map((c) => ({
          fact: c.fact,
          operator: c.operator,
          value: c.value ?? '',
        }));

      const rawDecision = n?.onMatch?.decision;
      const decision = PRECHECK_DECISIONS.includes(rawDecision)
        ? rawDecision
        : rawDecision === 'REJECT_POLICY'
        ? 'BLOCK_PRECHECK'
        : rawDecision === 'AUTO_APPROVE'
        ? 'PRECHECK_PASSED'
        : 'ESCALATE_TO_STAFF';

      return {
        id: String(n?.id || `node_ai_${idx + 1}`),
        order: Number.isFinite(Number(n?.order)) ? Number(n.order) : idx + 1,
        label: String(n?.label || `Mốc kiểm tra #${idx + 1}`),
        sourceClause: String(n?.sourceClause || 'Trích xuất từ văn bản quy chế'),
        enabled: n?.enabled !== false,
        conditionGroup: {
          logic: String(n?.conditionGroup?.logic || 'AND').toUpperCase() === 'OR' ? 'OR' : 'AND',
          conditions:
            normalizedConds.length > 0
              ? normalizedConds
              : [{ fact: 'student.academicStatus', operator: '!=', value: 'ACTIVE' }],
        },
        onMatch: {
          decision,
          nonBypassable: Boolean(n?.onMatch?.nonBypassable),
          ...(n?.onMatch?.redirectProcedureCode ? { redirectProcedureCode: n.onMatch.redirectProcedureCode } : {}),
          messageTemplate: String(
            n?.onMatch?.messageTemplate || `Hồ sơ kích hoạt mốc "${n?.label || idx + 1}". Vui lòng liên hệ ${contactUnit}.`
          ),
        },
      };
    });

    return {
      code: String(rawProc.code || `${codePrefix}_COPILOT_${Date.now().toString().slice(-4)}`),
      name: String(rawProc.name || `Thủ tục từ Quy chế (${tenantCode.toUpperCase()})`),
      intentKeywords: Array.isArray(rawProc.intentKeywords) ? rawProc.intentKeywords : ['xác nhận', 'thủ tục'],
      requiredFields: safeFields,
      ruleNodes: safeNodes,
      defaultPassAction: {
        decision: 'PRECHECK_PASSED',
        messageTemplate: String(
          rawProc?.defaultPassAction?.messageTemplate ||
            'Hồ sơ đủ điều kiện theo quy chế {{policy.version}}. Bạn có thể xác nhận nộp ngay!'
        ),
      },
      printTemplate: String(
        rawProc.printTemplate ||
          `<h1>{{tenant.name}}</h1><p>Xác nhận hồ sơ: {{case.code}} — Phiên bản quy chế: {{policy.version}}</p>{{qrCodeImg}}`
      ),
    };
  }

  /**
   * Trích xuất RuleNodes từ văn bản quy chế tiếng Việt (bắt số năm đào tạo, bảo lưu/thôi học, học phí + gia hạn, CCCD/biên lai OCR, hạn ngạch)
   */
  static parseVietnameseRegulationHeuristic({ text, tenantCode = 'hutech', contactUnit = 'Bộ phận Tiếp nhận' }) {
    const normalized = String(text || '');
    const lower = normalized.toLowerCase();
    const ruleNodes = [];
    const requiredFields = [
      { key: 'purpose', label: 'Mục đích sử dụng', type: 'text', required: true },
      { key: 'quantity', label: 'Số bản cần cấp', type: 'number', required: true, default: 1 },
    ];

    const findClause = (keywordRegex, fallback) => {
      const lines = normalized.split(/\r?\n/);
      let currentClause = fallback;
      for (const line of lines) {
        const clauseMatch = line.match(/(Điều\s+\d+[^:.\n]{0,40}|Khoản\s+\d+[^:.\n]{0,30})/i);
        if (clauseMatch) currentClause = clauseMatch[1].trim();
        if (keywordRegex.test(line)) return currentClause;
      }
      return fallback;
    };

    let order = 1;

    // 1. Quy tắc chặn bảo lưu / thôi học (nonBypassable)
    if (/(bảo lưu|thôi học|đình chỉ|nghỉ học)/i.test(lower)) {
      ruleNodes.push({
        id: 'node_copilot_status_block',
        order: order++,
        label: 'Chặn hồ sơ đang bảo lưu / thôi học / đình chỉ',
        sourceClause: findClause(/(bảo lưu|thôi học|đình chỉ)/i, 'Điều 3, Khoản 1'),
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
          messageTemplate: `Hồ sơ đang ở trạng thái {{student.academicStatus}} nên tạm chặn nộp tự động. Vui lòng liên hệ trực tiếp ${contactUnit}.`,
        },
      });
    }

    // 2. Quy tắc học phí (hỗ trợ AND với đơn gia hạn nếu văn bản nhắc đến)
    if (/(học phí|công nợ|chưa đóng)/i.test(lower)) {
      const hasExtensionMention = /(gia hạn|miễn giảm)/i.test(lower);
      const conditions = [{ fact: 'finance.tuitionStatus', operator: '!=', value: 'PAID' }];
      if (hasExtensionMention) {
        conditions.push({ fact: 'finance.hasValidExtension', operator: '==', value: false });
      }
      ruleNodes.push({
        id: 'node_copilot_tuition',
        order: order++,
        label: hasExtensionMention
          ? 'Kiểm tra nghĩa vụ học phí (có xét ngoại lệ đơn gia hạn)'
          : 'Kiểm tra hoàn thành nghĩa vụ học phí',
        sourceClause: findClause(/(học phí|công nợ)/i, 'Điều 4, Khoản 2'),
        enabled: true,
        conditionGroup: { logic: 'AND', conditions },
        onMatch: {
          decision: 'ESCALATE_TO_STAFF',
          nonBypassable: false,
          messageTemplate: `Hệ thống ghi nhận chưa hoàn tất nghĩa vụ học phí. Hồ sơ được chuyển ${contactUnit} xem xét cùng biên lai.`,
        },
      });

      if (/(biên lai|ocr|minh chứng)/i.test(lower)) {
        requiredFields.push({
          key: 'receiptImage',
          label: 'Ảnh biên lai học phí (VNPT SmartReader OCR)',
          type: 'file_ocr',
          required: false,
        });
      }
    }

    // 3. Quy tắc CCCD / eKYC OCR
    if (/(cccd|căn cước|cmnd|ekyc)/i.test(lower)) {
      requiredFields.push({
        key: 'cccdImage',
        label: 'Ảnh CCCD đối chiếu (VNPT eKYC OCR)',
        type: 'file_ocr',
        required: true,
      });
      ruleNodes.push({
        id: 'node_copilot_cccd_ocr',
        order: order++,
        label: 'Bắt buộc đối chiếu CCCD hợp lệ qua VNPT eKYC OCR',
        sourceClause: findClause(/(cccd|căn cước|ekyc)/i, 'Điều 5, Khoản 1'),
        enabled: true,
        conditionGroup: {
          logic: 'AND',
          conditions: [{ fact: 'ocr.cccdVerified', operator: '==', value: false }],
        },
        onMatch: {
          decision: 'ESCALATE_TO_STAFF',
          nonBypassable: false,
          messageTemplate: `Chưa xác thực được CCCD qua VNPT eKYC OCR. Hồ sơ chuyển ${contactUnit} đối chiếu trực tiếp.`,
        },
      });
    }

    // 4. Quy tắc thời hạn đào tạo (bắt số năm: 4 năm, 5 năm, 6 năm...)
    const yearMatch = normalized.match(/(?:quá|vượt quá|tối đa|trên|hạn)\s*(\d+)\s*năm/i);
    if (yearMatch) {
      const maxYears = Number(yearMatch[1]);
      ruleNodes.push({
        id: 'node_copilot_max_years',
        order: order++,
        label: `Kiểm tra thời hạn đào tạo tối đa (${maxYears} năm)`,
        sourceClause: findClause(/\d+\s*năm/i, 'Điều 6, Khoản 1'),
        enabled: true,
        conditionGroup: {
          logic: 'AND',
          conditions: [{ fact: 'student.yearsEnrolled', operator: '>', value: maxYears }],
        },
        onMatch: {
          decision: 'ESCALATE_TO_STAFF',
          nonBypassable: false,
          messageTemplate: `Thời gian theo học vượt quá chuẩn {{rule.value}} năm. Hồ sơ được chuyển ${contactUnit} thẩm định.`,
        },
      });
    }

    // 5. Quy tắc hạn ngạch cấp giấy
    const quotaMatch = normalized.match(/(?:quá|tối đa)\s*(\d+)\s*(?:lần|bản)/i);
    if (quotaMatch) {
      const maxCount = Number(quotaMatch[1]);
      ruleNodes.push({
        id: 'node_copilot_quota',
        order: order++,
        label: `Kiểm tra hạn ngạch cấp lại (tối đa ${maxCount} lần/kỳ)`,
        sourceClause: findClause(/(?:lần|bản)/i, 'Điều 7'),
        enabled: true,
        conditionGroup: {
          logic: 'AND',
          conditions: [{ fact: 'history.approvedCount', operator: '>=', value: maxCount }],
        },
        onMatch: {
          decision: 'ESCALATE_TO_STAFF',
          nonBypassable: false,
          messageTemplate: `Đã vượt hạn ngạch cấp tự động (${maxCount} lần/kỳ). Chuyển ${contactUnit} phê duyệt ngoại lệ.`,
        },
      });
    }

    // Nếu văn bản ngắn chưa khớp rule nào, sinh 1 rule mặc định an toàn
    if (ruleNodes.length === 0) {
      ruleNodes.push({
        id: 'node_copilot_default_status',
        order: 1,
        label: 'Kiểm tra trạng thái hồ sơ hợp lệ',
        sourceClause: 'Điều 1 — Quy định chung',
        enabled: true,
        conditionGroup: {
          logic: 'AND',
          conditions: [{ fact: 'student.academicStatus', operator: '!=', value: 'ACTIVE' }],
        },
        onMatch: {
          decision: 'BLOCK_PRECHECK',
          nonBypassable: true,
          messageTemplate: `Hồ sơ không ở trạng thái ACTIVE. Vui lòng liên hệ ${contactUnit}.`,
        },
      });
    }

    const codePrefix = String(tenantCode || 'PROC').toUpperCase().replace(/[^A-Z0-9]/g, '_');
    return {
      code: `${codePrefix}_COPILOT_${Date.now().toString().slice(-4)}`,
      name: `Thủ tục trích xuất từ Quy chế (${tenantCode.toUpperCase()})`,
      intentKeywords: ['xác nhận', 'thủ tục', 'quy chế'],
      requiredFields,
      ruleNodes,
      defaultPassAction: {
        decision: 'PRECHECK_PASSED',
        messageTemplate: 'Hồ sơ đủ điều kiện theo quy chế {{policy.version}}. Bạn có thể xác nhận nộp ngay!',
      },
      printTemplate: `<h1>{{tenant.name}}</h1><p>Xác nhận hồ sơ: {{case.code}} — Phiên bản quy chế: {{policy.version}}</p>{{qrCodeImg}}`,
    };
  }
}

export default PdfToPolicyService;
