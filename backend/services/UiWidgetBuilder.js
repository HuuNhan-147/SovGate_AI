// backend/services/UiWidgetBuilder.js
// Phase 4 — Hợp đồng JSON uiWidgets[] cho Multi-Modal Interactive Copilot
// Sinh thẻ tương tác động (QUICK_SELECT, INLINE_FIELDS, ACTION_BUTTONS) theo kết quả DynamicPolicyExecutor.

export class UiWidgetBuilder {
  /**
   * Xây dựng mảng uiWidgets[] từ kết quả tiền kiểm & cấu hình thủ tục hiện tại
   */
  static buildFromPrecheck({ evalResult, procedure, allProcedures = [], contactUnit = 'Bộ phận Tiếp nhận' }) {
    const widgets = [];
    if (!evalResult) return widgets;

    const decision = evalResult.decision;
    const requiredFields = Array.isArray(procedure?.requiredFields) ? procedure.requiredFields : [];

    // 1. INLINE_FIELDS: Khi ASK_CLARIFICATION thiếu trường bắt buộc -> hiện đúng các ô còn thiếu ngay trong khung tương tác
    if (decision === 'ASK_CLARIFICATION') {
      const missingKeys = new Set((evalResult.missingRequiredFields || []).map((f) => f.key));
      const missingFieldDefs = requiredFields.filter((f) => missingKeys.has(f.key));

      if (missingFieldDefs.length > 0) {
        widgets.push({
          type: 'INLINE_FIELDS',
          procedureCode: procedure?.code || evalResult.procedureCode || '',
          title: 'Bổ sung nhanh thông tin còn thiếu',
          fields: missingFieldDefs.map((f) => ({
            key: f.key,
            label: f.label,
            type: f.type || 'text',
            required: Boolean(f.required),
            ...(Array.isArray(f.options) ? { options: f.options } : {}),
            ...(f.default !== undefined ? { default: f.default } : {}),
          })),
          submitLabel: 'Cập nhật và kiểm tra ngay',
        });
      }
    }

    // 2. ACTION_BUTTONS: Sinh các nút hành động 1-Click gọi Direct Action Handler (<100ms, bỏ qua LLM)
    const actions = [];

    if (decision === 'PRECHECK_PASSED') {
      actions.push({
        id: 'CONFIRM_SUBMIT',
        label: 'Xác nhận nộp hồ sơ ngay',
        variant: 'primary',
      });
    }

    if (evalResult.redirectProcedureCode) {
      const targetProc = allProcedures.find((p) => p.code === evalResult.redirectProcedureCode);
      actions.push({
        id: 'SWITCH_PROCEDURE',
        label: `Chuyển sang thủ tục: ${targetProc?.name || evalResult.redirectProcedureCode}`,
        targetProcedureCode: evalResult.redirectProcedureCode,
        variant: 'secondary',
      });
    }

    if (['ASK_CLARIFICATION', 'ESCALATE_TO_STAFF', 'WAITING_SOURCE'].includes(decision)) {
      actions.push({
        id: 'ESCALATE_WITH_REASON',
        label: `Gửi cán bộ ${contactUnit} xem xét`,
        variant: decision === 'ESCALATE_TO_STAFF' ? 'primary' : 'secondary',
        requiresReason: true,
      });
    }

    if (actions.length > 0) {
      widgets.push({
        type: 'ACTION_BUTTONS',
        actions,
      });
    }

    // 3. QUICK_SELECT: Nếu đơn vị có nhiều hơn 1 thủ tục, cung cấp nút chuyển nhanh
    if (allProcedures.length > 1 && decision !== 'PRECHECK_PASSED') {
      widgets.push({
        type: 'QUICK_SELECT',
        label: 'Hoặc chọn nhanh thủ tục khác của đơn vị',
        options: allProcedures.map((p) => ({
          value: p.code,
          label: p.name,
          active: p.code === procedure?.code,
        })),
      });
    }

    return widgets;
  }
}

export default UiWidgetBuilder;
