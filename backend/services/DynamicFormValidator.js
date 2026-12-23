// backend/services/DynamicFormValidator.js
// Phase 3 — Validate & làm sạch dữ liệu Form động dựa theo procedure.requiredFields[] của Tenant hiện tại.
// Thay thế hoàn toàn danh sách trường cứng FIELD_KEYS, giữ nguyên hàng rào bảo mật ClientInputGuard.

import { stripServerAuthoritativeFields } from './ClientInputGuard.js';

const MAX_FIELD_LEN = 2000;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isValidCalendarDate(strVal) {
  let y, m, d;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(strVal);
  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else {
    const vnMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(strVal);
    if (!vnMatch) return false;
    d = Number(vnMatch[1]);
    m = Number(vnMatch[2]);
    y = Number(vnMatch[3]);
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Làm sạch và ép kiểu dữ liệu đầu vào từ Client theo đúng schema requiredFields[] của thủ tục.
 * Mọi khóa không khai báo trong requiredFields[] hoặc thuộc thẩm quyền máy chủ đều bị loại bỏ.
 */
export function cleanDynamicDraftInput(rawInput = {}, procedureSchema = null) {
  const safeRaw = stripServerAuthoritativeFields(rawInput);
  const fields = Array.isArray(procedureSchema?.requiredFields) ? procedureSchema.requiredFields : [];

  const cleaned = {};
  const validationErrors = [];

  for (const field of fields) {
    if (!field?.key) continue;
    const key = String(field.key);
    if (FORBIDDEN_KEYS.has(key)) continue;

    const hasOwnVal = Object.prototype.hasOwnProperty.call(safeRaw, key);
    const val = hasOwnVal ? safeRaw[key] : undefined;

    if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) {
      if (field.default !== undefined && field.default !== null) {
        cleaned[key] = field.default;
      }
      continue;
    }

    switch (field.type) {
      case 'number': {
        if (typeof val === 'boolean' || typeof val === 'object') {
          validationErrors.push({ key, label: field.label || key, message: `Trường "${field.label || key}" phải là số hợp lệ.` });
          break;
        }
        const num = Number(val);
        if (!Number.isFinite(num)) {
          validationErrors.push({ key, label: field.label || key, message: `Trường "${field.label || key}" phải là số hợp lệ.` });
        } else if (field.min !== undefined && num < Number(field.min)) {
          validationErrors.push({ key, label: field.label || key, message: `Trường "${field.label || key}" phải lớn hơn hoặc bằng ${field.min}.` });
        } else if (field.max !== undefined && num > Number(field.max)) {
          validationErrors.push({ key, label: field.label || key, message: `Trường "${field.label || key}" phải nhỏ hơn hoặc bằng ${field.max}.` });
        } else {
          cleaned[key] = num;
        }
        break;
      }
      case 'select': {
        if (typeof val === 'object') {
          validationErrors.push({ key, label: field.label || key, message: `Trường "${field.label || key}" không chấp nhận dữ liệu dạng đối tượng/mảng.` });
          break;
        }
        const strVal = String(val).trim().slice(0, MAX_FIELD_LEN);
        if (Array.isArray(field.options) && field.options.length > 0 && !field.options.includes(strVal)) {
          validationErrors.push({
            key,
            label: field.label || key,
            message: `Giá trị của "${field.label || key}" phải nằm trong danh sách cho phép.`,
          });
        } else {
          cleaned[key] = strVal;
        }
        break;
      }
      case 'date': {
        if (typeof val === 'object') {
          validationErrors.push({
            key,
            label: field.label || key,
            message: `Trường "${field.label || key}" cần định dạng ngày hợp lệ (YYYY-MM-DD hoặc DD/MM/YYYY).`,
          });
          break;
        }
        const strVal = String(val).trim().slice(0, 32);
        if (!isValidCalendarDate(strVal)) {
          validationErrors.push({
            key,
            label: field.label || key,
            message: `Trường "${field.label || key}" không phải ngày lịch hợp lệ (YYYY-MM-DD hoặc DD/MM/YYYY).`,
          });
        } else {
          cleaned[key] = strVal;
        }
        break;
      }
      case 'file_ocr': {
        // Zero-Retention NĐ 13: chỉ lưu metadata tên tệp, TUYỆT ĐỐI không tin cờ ocrVerified từ client
        if (typeof val === 'object' && !Array.isArray(val)) {
          cleaned[key] = {
            fileName: String(val.fileName || 'minh_chung.jpg').slice(0, 200),
            ocrVerified: false,
            extractedSummary: String(val.extractedSummary || '').slice(0, 500),
          };
        } else if (typeof val === 'string') {
          const strVal = val.trim();
          cleaned[key] = strVal.startsWith('data:') ? '[EPHEMERAL_OCR_PROCESSED]' : strVal.slice(0, 300);
        } else {
          validationErrors.push({
            key,
            label: field.label || key,
            message: `Trường tệp "${field.label || key}" không hợp lệ.`,
          });
        }
        break;
      }
      case 'text':
      default: {
        if (typeof val === 'object') {
          validationErrors.push({
            key,
            label: field.label || key,
            message: `Trường "${field.label || key}" phải là chuỗi văn bản hợp lệ.`,
          });
          break;
        }
        cleaned[key] = String(val).trim().slice(0, MAX_FIELD_LEN);
        break;
      }
    }
  }

  return { cleaned, validationErrors };
}

/**
 * Tìm schema thủ tục theo đúng policyVersion tại thời điểm hồ sơ được nộp (Immutable Schema Rendering)
 */
export function resolvePinnedProcedureSchema({ policyVersions = [], policyVersion = null, procedureCode = null }) {
  const targetVer =
    (policyVersion && policyVersions.find((v) => v.version === policyVersion)) ||
    policyVersions.find((v) => v.status === 'ACTIVE') ||
    policyVersions[0];

  const procedures = Array.isArray(targetVer?.bundle?.procedures) ? targetVer.bundle.procedures : [];
  const proc = procedureCode ? procedures.find((p) => p.code === procedureCode) : procedures[0];
  return {
    version: targetVer?.version || 'v1.0',
    procedure: proc || null,
  };
}

export default {
  cleanDynamicDraftInput,
  resolvePinnedProcedureSchema,
};
