// backend/services/FactCatalog.js
// Whitelist FACT_CATALOG chuẩn SovGate AI — Chống Code Injection (tuyệt đối không eval)

export const PRECHECK_DECISIONS = Object.freeze([
  'PRECHECK_PASSED',
  'ASK_CLARIFICATION',
  'BLOCK_PRECHECK',
  'ESCALATE_TO_STAFF',
  'WAITING_SOURCE',
]);

export const ALLOWED_OPERATORS = Object.freeze([
  { id: '==', label: 'Bằng (==)' },
  { id: '!=', label: 'Khác (!=)' },
  { id: '>', label: 'Lớn hơn (>)' },
  { id: '>=', label: 'Lớn hơn hoặc bằng (>=)' },
  { id: '<', label: 'Nhỏ hơn (<)' },
  { id: '<=', label: 'Nhỏ hơn hoặc bằng (<=)' },
  { id: 'in', label: 'Thuộc danh sách (in)' },
  { id: 'not_in', label: 'Không thuộc danh sách (not_in)' },
  { id: 'contains', label: 'Chứa chuỗi (contains)' },
]);

export const ALLOWED_OPERATOR_IDS = new Set(ALLOWED_OPERATORS.map((op) => op.id));

export const FACT_CATALOG = Object.freeze([
  {
    key: 'student.academicStatus',
    label: 'Tình trạng học vụ / hồ sơ',
    group: 'Học vụ / Nhân thân',
    valueType: 'enum',
    options: ['ACTIVE', 'RESERVED', 'SUSPENDED', 'DROPPED_OUT', 'GRADUATED'],
    serverAuthoritative: true,
    description: 'Trạng thái học vụ thật đọc từ ERP/CTSV (không cho client tự ghi đè).',
  },
  {
    key: 'student.yearsEnrolled',
    label: 'Số năm đã theo học',
    group: 'Học vụ / Nhân thân',
    valueType: 'number',
    serverAuthoritative: true,
    description: 'Số năm từ khóa nhập học đến thời điểm nộp hồ sơ (VD: > 4 ở HUTECH, > 6 ở ĐH Y Dược).',
  },
  {
    key: 'student.enrolledCredits',
    label: 'Số tín chỉ đăng ký học kỳ hiện tại',
    group: 'Học vụ / Nhân thân',
    valueType: 'number',
    serverAuthoritative: true,
    description: 'Tổng số tín chỉ sinh viên đang theo học trong học kỳ hiện tại.',
  },
  {
    key: 'finance.tuitionStatus',
    label: 'Trạng thái nghĩa vụ học phí',
    group: 'Tài chính / Học phí',
    valueType: 'enum',
    options: ['PAID', 'UNPAID', 'PARTIAL', 'UNKNOWN'],
    serverAuthoritative: true,
    description: 'Trạng thái đóng học phí từ hệ thống kế toán / vnEdu.',
  },
  {
    key: 'finance.hasValidExtension',
    label: 'Có đơn gia hạn học phí hợp lệ',
    group: 'Tài chính / Học phí',
    valueType: 'boolean',
    serverAuthoritative: true,
    description: 'Ngoại lệ nghiệp vụ: nợ học phí NHƯNG đã được duyệt gia hạn.',
  },
  {
    key: 'finance.tuitionDebt',
    label: 'Số tiền nợ học phí (VNĐ)',
    group: 'Tài chính / Học phí',
    valueType: 'number',
    serverAuthoritative: true,
    description: 'Số dư công nợ học phí hiện tại tính bằng VNĐ.',
  },
  {
    key: 'ocr.receiptVerified',
    label: 'Biên lai học phí đã xác thực (VNPT SmartReader)',
    group: 'Minh chứng OCR (VNPT AI)',
    valueType: 'boolean',
    serverAuthoritative: true,
    description: 'Kết quả bóc tách và đối chiếu biên lai qua VNPT SmartReader.',
  },
  {
    key: 'ocr.cccdVerified',
    label: 'CCCD đã đối chiếu hợp lệ (VNPT eKYC OCR)',
    group: 'Minh chứng OCR (VNPT AI)',
    valueType: 'boolean',
    serverAuthoritative: true,
    description: 'Kết quả xác thực căn cước công dân qua VNPT eKYC OCR (ảnh gốc bị hủy ngay sau phiên).',
  },
  {
    key: 'history.approvedCount',
    label: 'Số lần đã được cấp giấy trong kỳ',
    group: 'Lịch sử hồ sơ',
    valueType: 'number',
    serverAuthoritative: true,
    description: 'Dùng kiểm tra hạn ngạch cấp lại trong cùng một học kỳ/năm.',
  },
  {
    key: 'source.erpStatus',
    label: 'Trạng thái kết nối nguồn ERP / CSDL gốc',
    group: 'Hệ thống nguồn',
    valueType: 'enum',
    options: ['ONLINE', 'TIMEOUT', 'OFFLINE'],
    serverAuthoritative: true,
    description: 'Khi nguồn trả TIMEOUT/OFFLINE, chuyển WAITING_SOURCE (tuyệt đối không từ chối oan).',
  },
]);

export const FACT_MAP = new Map(FACT_CATALOG.map((item) => [item.key, item]));

export function isAllowedFact(factKey) {
  return FACT_MAP.has(String(factKey || '').trim());
}

export function isAllowedOperator(operator) {
  return ALLOWED_OPERATOR_IDS.has(String(operator || '').trim());
}

export function resolveFactValue(facts = {}, factKey = '') {
  if (!facts || typeof facts !== 'object' || !factKey) return undefined;
  if (Object.prototype.hasOwnProperty.call(facts, factKey)) {
    return facts[factKey];
  }
  const parts = String(factKey).split('.');
  let current = facts;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

export default {
  PRECHECK_DECISIONS,
  ALLOWED_OPERATORS,
  ALLOWED_OPERATOR_IDS,
  FACT_CATALOG,
  FACT_MAP,
  isAllowedFact,
  isAllowedOperator,
  resolveFactValue,
};
