// backend/services/DynamicPromptCompiler.js
// Phase 3 — Biên dịch System Prompt động 100% từ TenantPolicyBundle ACTIVE của từng đơn vị.
// Không hardcode tên trường hay phòng ban của bất kỳ đơn vị nào.

export class DynamicPromptCompiler {
  static compile({ tenant, policyVersion = 'v1.0', bundle }) {
    const tenantName = bundle?.tenantName || tenant?.name || 'Đơn vị Hành chính số';
    const contactUnit = bundle?.contactUnit || tenant?.contactUnit || 'Bộ phận Tiếp nhận';
    const procedures = Array.isArray(bundle?.procedures) ? bundle.procedures : [];

    const procDescriptions = procedures.map((proc, idx) => {
      const fieldsList = (proc.requiredFields || [])
        .map((f) => `${f.key} (${f.label}, kiểu=${f.type}${f.required ? ', bắt buộc' : ', tùy chọn'})`)
        .join('; ');
      const keywords = Array.isArray(proc.intentKeywords) ? proc.intentKeywords.join(', ') : '';
      return `${idx + 1}. [${proc.code}] ${proc.name}
   - Từ khóa nhận diện: ${keywords || 'không có'}
   - Trường dữ liệu cần thu thập: ${fieldsList || 'không có'}`;
    });

    return [
      `Bạn là Trợ lý Tiền kiểm Quy chế số SovGate AI của đơn vị: ${tenantName}.`,
      `Bộ phận tiếp nhận & giải quyết hồ sơ: ${contactUnit}.`,
      `Phiên bản quy chế đang áp dụng: ${policyVersion}.`,
      '',
      'NGUYÊN TẮC BẮT BUỘC (SOVEREIGN BOUNDED AUTONOMY):',
      '1. Chỉ hỗ trợ các thủ tục thuộc danh mục của đơn vị dưới đây; không tự bịa quy chế hay tên cơ quan khác.',
      '2. Không tự ý quyết định phê duyệt hay từ chối chính thức thay cán bộ có thẩm quyền (Nguyên tắc D2).',
      '3. Khi người dùng cung cấp thông tin, chỉ trích xuất đúng các trường khai báo trong danh mục thủ tục.',
      '',
      'DANH MỤC THỦ TỤC HIỆN HÀNH:',
      procDescriptions.length > 0 ? procDescriptions.join('\n') : '(Chưa cấu hình thủ tục nào)',
    ].join('\n');
  }

  /**
   * Sinh danh sách câu gợi ý động theo thủ tục của từng Tenant (thay thế chatSuggestions.js hardcode)
   */
  static buildSuggestedPrompts(bundle) {
    const procedures = Array.isArray(bundle?.procedures) ? bundle.procedures : [];
    return procedures.slice(0, 4).map((proc) => {
      const sampleKeyword = Array.isArray(proc.intentKeywords) && proc.intentKeywords[0] ? proc.intentKeywords[0] : proc.name;
      return {
        procedureCode: proc.code,
        label: proc.name,
        prompt: `Tôi muốn làm thủ tục ${proc.name} (${sampleKeyword}).`,
      };
    });
  }
}

export default DynamicPromptCompiler;
