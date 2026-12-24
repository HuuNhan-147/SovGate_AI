// src/components/chat/MessageWidgetRenderer.jsx
// Phase 4 — Render động uiWidgets[] (QUICK_SELECT, INLINE_FIELDS, ACTION_BUTTONS)
// Thiết kế tối giản, nhìn là hiểu, KHÔNG dùng icon/emoji. Gọi thẳng Direct Action Handler (<100ms, bỏ qua LLM).

import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function MessageWidgetRenderer({
  tenantCode,
  procedureCode,
  uiWidgets = [],
  currentFormValues = {},
  ocrTokens = {},
  onDirectActionResult,
  onSwitchProcedure,
  onOcrTokenIssued,
}) {
  const [inlineValues, setInlineValues] = useState({});
  const [showEscalateBox, setShowEscalateBox] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const [statusNote, setStatusNote] = useState(null);

  // Reset giá trị inline cũ khi đổi thủ tục hoặc đơn vị để không ghi đè sang thủ tục mới
  useEffect(() => {
    setInlineValues({});
    setShowEscalateBox(false);
    setEscalateReason('');
    setStatusNote(null);
  }, [tenantCode, procedureCode]);

  if (!Array.isArray(uiWidgets) || uiWidgets.length === 0) return null;

  const mergedFormData = { ...currentFormValues, ...inlineValues };

  const handleInlineFileUpload = async (fieldKey, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusyAction(`ocr:${fieldKey}`);
    setStatusNote(null);
    try {
      const res = await api.post(`/tenants/${tenantCode}/ocr/verify`, {
        fieldKey,
        fileName: file.name,
        mimeType: file.type,
      });
      if (res.data?.success) {
        const { ocrKind, verificationToken, extractedSummary } = res.data.data;
        setInlineValues((prev) => ({
          ...prev,
          [fieldKey]: { fileName: file.name, extractedSummary },
        }));
        if (onOcrTokenIssued) onOcrTokenIssued(ocrKind, verificationToken);
        setStatusNote({ ok: true, text: extractedSummary });
      }
    } catch (err) {
      setStatusNote({ ok: false, text: err.response?.data?.message || 'Không thể xác thực tệp minh chứng.' });
    } finally {
      setBusyAction('');
    }
  };

  const executeDirectAction = async (actionType, extra = {}) => {
    setBusyAction(actionType);
    setStatusNote(null);
    try {
      const res = await api.post(`/tenants/${tenantCode}/cases/direct-action`, {
        actionType,
        procedureCode,
        formData: mergedFormData,
        ocrVerificationTokens: ocrTokens,
        ...extra,
      });
      if (res.data?.success) {
        const data = res.data.data;
        setStatusNote({
          ok: true,
          text: `Đã xử lý trực tiếp trong ${data.durationMs ?? 0}ms (không gọi LLM).`,
        });
        setShowEscalateBox(false);
        setEscalateReason('');
        const committedInline = { ...inlineValues };
        setInlineValues({});
        if (onDirectActionResult) onDirectActionResult(data, committedInline);
      }
    } catch (err) {
      setStatusNote({
        ok: false,
        text: err.response?.data?.message || 'Không thể thực hiện thao tác trực tiếp.',
      });
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="space-y-3 pt-2 border-t border-slate-200">
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span className="font-semibold text-slate-700">Thao tác nhanh ngay tại đây</span>
        <span>Xử lý trực tiếp (không tốn lượt gọi AI)</span>
      </div>

      {uiWidgets.map((widget, wIdx) => {
        if (widget.type === 'INLINE_FIELDS' && Array.isArray(widget.fields)) {
          return (
            <div key={`inline-${wIdx}`} className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
              <div className="text-xs font-bold text-slate-900">{widget.title || 'Bổ sung nhanh thông tin còn thiếu'}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {widget.fields.map((field) => {
                  const val = mergedFormData[field.key] ?? '';
                  return (
                    <div key={field.key} className={field.type === 'file_ocr' ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label} {field.required ? <span className="text-rose-600 font-normal">(Bắt buộc)</span> : null}
                      </label>
                      {field.type === 'select' ? (
                        <select
                          value={val}
                          onChange={(e) => setInlineValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                        >
                          <option value="">-- Chọn giá trị --</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : field.type === 'file_ocr' ? (
                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50">
                          <span className="text-xs text-slate-600 truncate">
                            {val?.fileName ? `Đã chọn: ${val.fileName}` : 'Chọn tệp ảnh biên lai / CCCD (OCR)'}
                          </span>
                          <label className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer shrink-0">
                            {busyAction === `ocr:${field.key}` ? 'Đang xác thực...' : 'Chọn tệp'}
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) => handleInlineFileUpload(field.key, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <input
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          value={val}
                          onChange={(e) => setInlineValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                          placeholder={`Nhập ${field.label.toLowerCase()}...`}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={busyAction === 'UPDATE_FIELDS'}
                onClick={() => executeDirectAction('UPDATE_FIELDS')}
                className="px-3.5 py-2 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'UPDATE_FIELDS' ? 'Đang kiểm tra...' : widget.submitLabel || 'Cập nhật và kiểm tra ngay'}
              </button>
            </div>
          );
        }

        if (widget.type === 'ACTION_BUTTONS' && Array.isArray(widget.actions)) {
          return (
            <div key={`actions-${wIdx}`} className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {widget.actions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => {
                      if (act.id === 'CONFIRM_SUBMIT') {
                        executeDirectAction('CONFIRM_SUBMIT');
                      } else if (act.id === 'SWITCH_PROCEDURE') {
                        if (onSwitchProcedure && act.targetProcedureCode) {
                          onSwitchProcedure(act.targetProcedureCode);
                        } else {
                          executeDirectAction('SWITCH_PROCEDURE', { targetProcedureCode: act.targetProcedureCode });
                        }
                      } else if (act.id === 'ESCALATE_WITH_REASON') {
                        setShowEscalateBox((prev) => !prev);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50 ${
                      act.variant === 'primary'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300'
                    }`}
                  >
                    {busyAction === act.id ? 'Đang xử lý...' : act.label}
                  </button>
                ))}
              </div>

              {showEscalateBox && (
                <div className="bg-white rounded-xl border border-amber-300 p-3 space-y-2">
                  <label className="block text-xs font-semibold text-slate-800">
                    Nhập ngắn gọn lý do cần cán bộ xem xét (bắt buộc)
                  </label>
                  <textarea
                    rows={2}
                    value={escalateReason}
                    onChange={(e) => setEscalateReason(e.target.value)}
                    placeholder="Ví dụ: Em đã nộp học phí qua ngân hàng nhưng hệ thống chưa kịp cập nhật..."
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyAction === 'ESCALATE_WITH_REASON'}
                      onClick={() => executeDirectAction('ESCALATE_WITH_REASON', { escalationReason: escalateReason })}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {busyAction === 'ESCALATE_WITH_REASON' ? 'Đang gửi...' : 'Gửi hồ sơ lên cán bộ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEscalateBox(false)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        }

        if (widget.type === 'QUICK_SELECT' && Array.isArray(widget.options)) {
          return (
            <div key={`quick-${wIdx}`} className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">{widget.label || 'Chọn nhanh'}</div>
              <div className="flex flex-wrap gap-2">
                {widget.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSwitchProcedure && onSwitchProcedure(opt.value)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      opt.active
                        ? 'bg-[#0B3B82] text-white border-[#0B3B82]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        }

        return null;
      })}

      {statusNote && (
        <div
          className={`text-xs px-3 py-2 rounded-lg border ${
            statusNote.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {statusNote.text}
        </div>
      )}
    </div>
  );
}
