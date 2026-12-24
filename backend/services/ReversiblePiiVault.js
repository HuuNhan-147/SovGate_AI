// backend/services/ReversiblePiiVault.js
// Lớp bảo vệ PII Defense-in-Depth trong RAM theo Nghị định 13/2023/NĐ-CP.
// - Ẩn danh CCCD/CMND (liền, 3-3-3-3, 4-4-4, 6-6), SĐT (di động & cố định kể cả +84 2x), Email, Địa chỉ (đô thị & nông thôn).
// - Mỗi phiên Vault sinh một nonce ngẫu nhiên 4 ký tự hex ([PII_CCCD_1_a9f2]) chống Prompt Injection đoán token.
// - Giải mã ngược single-pass + Streaming Holdback Buffer chống đứt token giữa các chunk SSE.

import crypto from 'crypto';

const PII_PATTERNS = [
  {
    type: 'EMAIL',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  },
  {
    type: 'CCCD',
    // CCCD 12 số chuẩn VN: hỗ trợ liền (079203001234), 3-3-3-3, 4-4-4 (0792 0300 1234), 6-6 (079203 001234)
    regex: /(?<!\d)0(?:[\s.-]?\d){11}(?!\d)/g,
  },
  {
    type: 'CCCD',
    // CMND 9 số cũ khi đi kèm nhãn nhận diện
    regex: /(?:(?:cmnd|cccd|căn cước)\s*(?:số|:|-)?\s*)(\d{9})(?!\d)/gi,
    groupIndex: 1,
  },
  {
    type: 'PHONE',
    // SĐT di động VN (+84/84/0 + 3/5/7/8/9) hoặc số cố định (02x / +84 2x / 84 2x)
    regex: /(?<!\d)(?:(?:\+84|84|0)[\s.-]?(?:3|5|7|8|9)\d(?:[\s.-]?\d){7}|(?:\+84|84|0)[\s.-]?2\d(?:[\s.-]?\d){8})(?!\d)/g,
  },
  {
    type: 'ADDRESS',
    // Địa chỉ có nhãn (hỗ trợ cả có dấu phẩy lẫn không dấu phẩy khi chat/voice STT)
    regex: /(?:(?:địa chỉ|thường trú|tạm trú|ở tại)\s*[:\-]?\s*)((?:\d+[A-Za-z0-9/\-]*|(?:ấp|thôn|tổ|khu phố|xóm|bản)\s+[A-Za-zÀ-ỹ0-9]+)\s+[^,.\n]{2,60}(?:(?:,\s*|\s+(?=(?:phường|xã|thị trấn|quận|huyện|thành phố|tp\.?|tỉnh)\b))[^,.\n]{2,45}){1,3})/gi,
    groupIndex: 1,
  },
  {
    type: 'ADDRESS',
    // Địa chỉ đô thị đứng độc lập không cần từ khóa tiền tố (VD: "180 Ung Văn Khiêm, Phường 25, Quận Bình Thạnh, TP.HCM")
    regex: /(?<=^|[\s,.;:(\-])(\d+[A-Za-z0-9/\-]*\s+[^,.\n]{2,45},\s*(?:phường|xã|thị trấn)\s+[^,.\n]{1,35}(?:,\s*(?:quận|huyện|thành phố|tp\.?|tỉnh)\s*[^,.\n]{1,35}){1,2})/gi,
    groupIndex: 1,
  },
  {
    type: 'ADDRESS',
    // Địa chỉ nông thôn đứng độc lập (lookbehind hỗ trợ ký tự tiếng Việt có dấu như "Ấp")
    regex: /(?<=^|[\s,.;:(\-])((?:ấp|thôn|xóm|khu phố|tổ)\s+[A-Za-zÀ-ỹ0-9]+(?:,\s*|\s+)(?:xã|phường|thị trấn)\s+[^,.\n]{2,40}(?:(?:,\s*|\s+)(?:huyện|quận|thành phố|tp\.?|tỉnh)\s+[^,.\n]{2,40})?)/gi,
    groupIndex: 1,
  },
];

const TOKEN_REGEX = /\[PII_[A-Z]+_\d+_[a-f0-9]{4}\]/g;
const MAX_TOKEN_PREFIX_LEN = 32;

export class ReversiblePiiVault {
  constructor({ knownPii = null } = {}) {
    this._nonce = crypto.randomBytes(2).toString('hex');
    this._tokenToValue = new Map();
    this._valueToToken = new Map();
    this._counters = { CCCD: 0, EMAIL: 0, PHONE: 0, ADDRESS: 0, NAME: 0, IDCODE: 0 };
    this._knownPii = knownPii && typeof knownPii === 'object' ? knownPii : null;
    this._destroyed = false;
  }

  _register(type, rawValue) {
    if (this._destroyed) {
      throw new Error('PII Vault đã bị hủy, không thể tái sử dụng.');
    }
    const normalized = String(rawValue);
    if (this._valueToToken.has(normalized)) {
      return this._valueToToken.get(normalized);
    }
    this._counters[type] = (this._counters[type] || 0) + 1;
    const token = `[PII_${type}_${this._counters[type]}_${this._nonce}]`;
    this._tokenToValue.set(token, normalized);
    this._valueToToken.set(normalized, token);
    return token;
  }

  /**
   * Ẩn danh chuỗi văn bản trước khi gửi sang LLM (VNPT GenAI hoặc Fallback Cloud)
   */
  maskText(inputText) {
    if (inputText == null) return '';
    let masked = String(inputText);

    // Ẩn danh chính xác 100% dữ liệu cá nhân cơ bản đã biết (Họ tên, MSSV, Ngày sinh — Điều 2 NĐ 13)
    if (this._knownPii) {
      const pairs = [
        ['NAME', this._knownPii.fullName],
        ['IDCODE', this._knownPii.studentCode],
        ['IDCODE', this._knownPii.birthDate],
      ];
      for (const [type, rawVal] of pairs) {
        const clean = String(rawVal || '').trim();
        if (clean.length >= 4) {
          const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          masked = masked.replace(new RegExp(escaped, 'gi'), (m) => this._register(type, m));
        }
      }
    }

    for (const rule of PII_PATTERNS) {
      masked = masked.replace(rule.regex, (...args) => {
        const fullMatch = args[0];
        if (rule.groupIndex && args[rule.groupIndex]) {
          const captured = args[rule.groupIndex];
          const token = this._register(rule.type, captured);
          const idx = fullMatch.lastIndexOf(captured);
          if (idx !== -1) {
            return fullMatch.slice(0, idx) + token + fullMatch.slice(idx + captured.length);
          }
          return fullMatch.replace(captured, token);
        }
        return this._register(rule.type, fullMatch);
      });
    }

    return masked;
  }

  /**
   * Giải mã ngược token [PII_*_<nonce>] về giá trị thật bằng Single-Pass Regex (chống double-unmask & prompt injection)
   */
  unmask(data) {
    if (this._destroyed) {
      throw new Error('PII Vault đã bị hủy, không thể giải mã.');
    }
    if (data == null) return data;
    if (typeof data === 'string') {
      return data.replace(TOKEN_REGEX, (match) => {
        return this._tokenToValue.has(match) ? this._tokenToValue.get(match) : match;
      });
    }
    if (Array.isArray(data)) {
      return data.map((item) => this.unmask(item));
    }
    if (typeof data === 'object') {
      const out = {};
      for (const [key, value] of Object.entries(data)) {
        out[key] = this.unmask(value);
      }
      return out;
    }
    return data;
  }

  /**
   * Tạo Streaming Unmasker có Holdback Buffer chống cắt đôi token giữa các chunk SSE
   */
  createStreamUnmasker(emitFn) {
    let pending = '';
    return {
      push: (chunk) => {
        if (!chunk) return '';
        const combined = pending + String(chunk);
        const lastOpen = combined.lastIndexOf('[');
        const lastClose = combined.lastIndexOf(']');

        if (lastOpen !== -1 && lastOpen > lastClose && combined.length - lastOpen <= MAX_TOKEN_PREFIX_LEN) {
          const tail = combined.slice(lastOpen);
          if (/^\[(?:P(?:I(?:I(?:_[A-Z]*(?:_\d*(?:_[a-f0-9]{0,4})?)?)?)?)?)?$/.test(tail)) {
            const safePart = combined.slice(0, lastOpen);
            pending = tail;
            const out = safePart ? this.unmask(safePart) : '';
            if (out && emitFn) emitFn(out);
            return out;
          }
        }

        pending = '';
        const out = this.unmask(combined);
        if (out && emitFn) emitFn(out);
        return out;
      },
      flush: () => {
        if (!pending) return '';
        const out = this.unmask(pending);
        pending = '';
        if (out && emitFn) emitFn(out);
        return out;
      },
    };
  }

  /**
   * Trả về thống kê loại PII đã che (tuyệt đối KHÔNG trả về giá trị thật)
   */
  getSummary() {
    return {
      maskedCount: this._tokenToValue.size,
      byType: { ...this._counters },
      tokens: Array.from(this._tokenToValue.keys()),
    };
  }

  /**
   * Hủy hoàn toàn bảng ánh xạ trong RAM ngay sau lượt xử lý
   */
  destroy() {
    this._tokenToValue.clear();
    this._valueToToken.clear();
    this._destroyed = true;
  }
}

export function createPiiVault(options = {}) {
  return new ReversiblePiiVault(options);
}

export default ReversiblePiiVault;
