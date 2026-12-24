// src/components/forms/DynamicProcedureForm.jsx
// Phase 3 — Giao diện Nộp hồ sơ Đa đơn vị & Biểu mẫu Động (Tối giản, dễ thao tác, KHÔNG dùng icon/emoji)

import { useState, useEffect } from 'react';
import api from '../../services/api';
import MessageWidgetRenderer from '../chat/MessageWidgetRenderer';
import VoiceControlBar from '../chat/VoiceControlBar';

const TENANT_OPTIONS = [
  { code: 'hutech', title: 'Đại học Công nghệ TP.HCM (HUTECH)', subtitle: 'Chuẩn 4 năm — Phòng Công tác Sinh viên' },
  { code: 'ump_hcm', title: 'Đại học Y Dược TP.HCM (UMP)', subtitle: 'Chuẩn 6 năm — Thực tập Bệnh viện & Học phí OCR' },
  { code: 'ward_one_stop', title: 'Bộ phận Một cửa UBND Phường', subtitle: 'Hành chính công — Đối chiếu CCCD eKYC OCR' },
];

const DECISION_LABELS = {
  PRECHECK_PASSED: {
    title: 'Đủ điều kiện nộp hồ sơ',
    shortLabel: 'Đạt điều kiện',
    box: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    badge: 'bg-emerald-600 text-white',
  },
  ASK_CLARIFICATION: {
    title: 'Cần bổ sung thông tin',
    shortLabel: 'Cần bổ sung',
    box: 'bg-blue-50 border-blue-300 text-blue-900',
    badge: 'bg-blue-600 text-white',
  },
  BLOCK_PRECHECK: {
    title: 'Tạm chặn nộp tự động theo quy chế',
    shortLabel: 'Chưa đạt quy chế',
    box: 'bg-rose-50 border-rose-300 text-rose-900',
    badge: 'bg-rose-600 text-white',
  },
  ESCALATE_TO_STAFF: {
    title: 'Cần chuyển Cán bộ thẩm định',
    shortLabel: 'Chuyển cán bộ xem',
    box: 'bg-amber-50 border-amber-300 text-amber-900',
    badge: 'bg-amber-600 text-white',
  },
  WAITING_SOURCE: {
    title: 'Đang chờ nguồn dữ liệu gốc (không từ chối oan)',
    shortLabel: 'Đang chờ dữ liệu',
    box: 'bg-purple-50 border-purple-300 text-purple-900',
    badge: 'bg-purple-600 text-white',
  },
};

const TRACE_STATUS_LABELS = {
  PASS: 'Đạt',
  FAIL: 'Chưa đạt',
  WAITING_SOURCE: 'Chờ dữ liệu',
};

export default function DynamicProcedureForm({ onSubmitted, onViewPetitions }) {
  const [tenantCode, setTenantCode] = useState('hutech');
  const [policy, setPolicy] = useState(null);
  const [selectedProcCode, setSelectedProcCode] = useState('');
  const [formValues, setFormValues] = useState({});
  const [ocrTokens, setOcrTokens] = useState({ receiptToken: null, cccdToken: null });
  const [fieldErrors, setFieldErrors] = useState({});
  const [verifyingField, setVerifyingField] = useState('');

  const [loadingPolicy, setLoadingPolicy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [precheckResult, setPrecheckResult] = useState(null);
  const [submitReceipt, setSubmitReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [kioskMode, setKioskMode] = useState(false);

  const buildDefaultValues = (proc) => {
    const defaults = {};
    for (const f of proc?.requiredFields || []) {
      if (f.default !== undefined) defaults[f.key] = f.default;
    }
    return defaults;
  };

  const loadActivePolicy = async (code = tenantCode) => {
    setLoadingPolicy(true);
    setErrorMsg('');
    setPrecheckResult(null);
    setSubmitReceipt(null);
    setFieldErrors({});
    try {
      const res = await api.get(`/tenants/${code}/active-policy`);
      if (res.data?.success) {
        const data = res.data.data;
        setPolicy(data);
        const firstProc = data.procedures?.[0];
        setSelectedProcCode(firstProc?.code || '');
        setFormValues(buildDefaultValues(firstProc));
        setOcrTokens({ receiptToken: null, cccdToken: null });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Không thể tải cấu hình quy chế của đơn vị.');
    } finally {
      setLoadingPolicy(false);
    }
  };

  useEffect(() => {
    loadActivePolicy(tenantCode);
  }, [tenantCode]);

  const currentProcedure = (policy?.procedures || []).find((p) => p.code === selectedProcCode) || policy?.procedures?.[0] || null;

  const handleSelectProcedure = (code) => {
    setSelectedProcCode(code);
    const proc = (policy?.procedures || []).find((p) => p.code === code);
    setFormValues(buildDefaultValues(proc));
    setOcrTokens({ receiptToken: null, cccdToken: null });
    setFieldErrors({});
    setPrecheckResult(null);
    setSubmitReceipt(null);
    setErrorMsg('');
  };

  const handleResetForNewPetition = () => {
    setFormValues(buildDefaultValues(currentProcedure));
    setOcrTokens({ receiptToken: null, cccdToken: null });
    setFieldErrors({});
    setPrecheckResult(null);
    setSubmitReceipt(null);
    setErrorMsg('');
  };

  const handleFieldChange = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setPrecheckResult(null);
  };

  const handleFileOcrChange = async (fieldKey, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setVerifyingField(fieldKey);
    setErrorMsg('');
    try {
      const res = await api.post(`/tenants/${tenantCode}/ocr/verify`, {
        fieldKey,
        fileName: file.name,
        mimeType: file.type,
      });
      if (res.data?.success) {
        const { ocrKind, verificationToken, extractedSummary, fileName } = res.data.data;
        handleFieldChange(fieldKey, {
          fileName,
          extractedSummary,
        });
        setOcrTokens((prev) => ({
          ...prev,
          ...(ocrKind === 'cccd' ? { cccdToken: verificationToken } : { receiptToken: verificationToken }),
        }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Không thể xác thực tệp minh chứng qua máy chủ OCR.');
    } finally {
      setVerifyingField('');
    }
  };

  const mapErrorsFromPrecheck = (result) => {
    const nextErrors = {};
    for (const item of result?.validationErrors || []) {
      if (item?.key) {
        nextErrors[item.key] = item.message || `Vui lòng kiểm tra lại trường "${item.label || item.key}".`;
      }
    }
    for (const item of result?.missingRequiredFields || []) {
      if (item?.key && !nextErrors[item.key]) {
        nextErrors[item.key] = `Vui lòng điền thông tin "${item.label || item.key}".`;
      }
    }
    return nextErrors;
  };

  const handlePrecheck = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!currentProcedure) return;
    setChecking(true);
    setErrorMsg('');
    setSubmitReceipt(null);
    try {
      const res = await api.post(`/tenants/${tenantCode}/precheck`, {
        procedureCode: currentProcedure.code,
        formData: formValues,
        ocrVerificationTokens: ocrTokens,
      });
      if (res.data?.success) {
        setPrecheckResult(res.data.data);
        setFieldErrors(mapErrorsFromPrecheck(res.data.data));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Không thể kiểm tra điều kiện hồ sơ.');
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentProcedure) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.post(`/tenants/${tenantCode}/submit`, {
        procedureCode: currentProcedure.code,
        formData: formValues,
        ocrVerificationTokens: ocrTokens,
      });
      if (res.data?.success) {
        setSubmitReceipt(res.data.data.petition);
        setFieldErrors({});
        if (onSubmitted) onSubmitted(res.data.data.petition);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Không thể nộp hồ sơ.');
      if (err.response?.data?.precheck) {
        setPrecheckResult(err.response.data.precheck);
        setFieldErrors(mapErrorsFromPrecheck(err.response.data.precheck));
      } else if (err.response?.data?.validationErrors) {
        setFieldErrors(mapErrorsFromPrecheck({ validationErrors: err.response.data.validationErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const decisionMeta = precheckResult ? DECISION_LABELS[precheckResult.decision] || DECISION_LABELS.ESCALATE_TO_STAFF : null;
  const hasDirectConfirmAction = Boolean(
    precheckResult?.uiWidgets?.some(
      (w) => w.type === 'ACTION_BUTTONS' && Array.isArray(w.actions) && w.actions.some((a) => a.id === 'CONFIRM_SUBMIT')
    )
  );
  const canSubmit =
    precheckResult &&
    !hasDirectConfirmAction &&
    ['PRECHECK_PASSED', 'ESCALATE_TO_STAFF', 'WAITING_SOURCE'].includes(precheckResult.decision);

  return (
    <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-5 overflow-y-auto">
      {/* Tiêu đề gọn gàng */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Nộp hồ sơ trực tuyến</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Chọn đúng đơn vị tiếp nhận, điền thông tin theo hướng dẫn và kiểm tra điều kiện trước khi gửi hồ sơ.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadActivePolicy(tenantCode)}
          disabled={loadingPolicy}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
        >
          {loadingPolicy ? 'Đang cập nhật...' : 'Làm mới biểu mẫu'}
        </button>
      </div>

      {/* Thanh điều khiển Giọng nói VNPT SmartVoice & Chế độ Kiosk (Không icon) */}
      <VoiceControlBar
        lastReplyText={precheckResult?.message || ''}
        kioskMode={kioskMode}
        onToggleKioskMode={setKioskMode}
        onTranscriptReady={(spokenText) => {
          const firstTextField = (currentProcedure?.requiredFields || []).find((f) => f.type === 'text');
          if (firstTextField) {
            handleFieldChange(firstTextField.key, spokenText);
          }
        }}
      />

      {/* BƯỚC 1: CHỌN ĐƠN VỊ & THỦ TỤC */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900">Bước 1. Chọn đơn vị tiếp nhận và thủ tục</div>
          {policy?.policyVersion && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              Quy chế áp dụng: {policy.policyVersion}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {TENANT_OPTIONS.map((t) => {
            const active = t.code === tenantCode;
            return (
              <button
                key={t.code}
                type="button"
                onClick={() => setTenantCode(t.code)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-950'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="text-xs font-bold">{t.title}</div>
                <div className="text-[11px] text-slate-500 mt-1">{t.subtitle}</div>
              </button>
            );
          })}
        </div>

        {policy && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="text-xs font-semibold text-slate-600">
              Bộ phận tiếp nhận: <span className="text-slate-900 font-bold">{policy.contactUnit}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(policy.procedures || []).map((proc) => {
                const selected = currentProcedure?.code === proc.code;
                return (
                  <button
                    key={proc.code}
                    type="button"
                    onClick={() => handleSelectProcedure(proc.code)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'bg-[#0B3B82] text-white border-[#0B3B82]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {proc.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* BƯỚC 2: ĐIỀN THÔNG TIN HỒ SƠ ĐỘNG */}
      {currentProcedure && (
        <form onSubmit={handlePrecheck} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <div className="text-sm font-bold text-slate-900">Bước 2. Điền thông tin hồ sơ — {currentProcedure.name}</div>
            <p className="text-xs text-slate-500 mt-0.5">
              Các trường dưới đây được tạo tự động từ cấu hình quy chế ({currentProcedure.requiredFields?.length || 0} trường).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(currentProcedure.requiredFields || []).map((field) => {
              const val = formValues[field.key] ?? '';
              const fieldError = fieldErrors[field.key];
              const borderClass = fieldError
                ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
                : 'border-slate-300 bg-white';
              return (
                <div key={field.key} className={field.type === 'file_ocr' ? 'md:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    {field.label}{' '}
                    {field.required ? (
                      <span className="text-rose-600 font-normal">(Bắt buộc)</span>
                    ) : (
                      <span className="text-slate-400 font-normal">(Tùy chọn)</span>
                    )}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={val}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-xs text-slate-900 ${borderClass}`}
                    >
                      <option value="">-- Chọn giá trị --</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'file_ocr' ? (
                    <div
                      className={`p-3.5 rounded-xl border border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        fieldError ? 'border-rose-500 bg-rose-50/40' : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      <div className="text-xs text-slate-700">
                        {verifyingField === field.key ? (
                          <span className="font-semibold text-blue-700">Đang xác thực tệp qua máy chủ OCR...</span>
                        ) : val?.fileName ? (
                          <div>
                            <div className="font-semibold text-emerald-800">Đã chọn tệp: {val.fileName}</div>
                            <div className="text-[11px] text-slate-500">{val.extractedSummary}</div>
                          </div>
                        ) : (
                          <span>Chọn ảnh biên lai hoặc CCCD để đối chiếu OCR (ảnh gốc hủy ngay sau xử lý)</span>
                        )}
                      </div>
                      <label className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer shrink-0">
                        {verifyingField === field.key ? 'Đang xử lý...' : 'Chọn tệp ảnh'}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          disabled={verifyingField === field.key}
                          onChange={(e) => handleFileOcrChange(field.key, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                      value={val}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      placeholder={`Nhập ${field.label.toLowerCase()}...`}
                      className={`w-full rounded-xl border px-3 py-2 text-xs text-slate-900 ${borderClass}`}
                    />
                  )}

                  {fieldError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldError}</p>
                  )}
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {errorMsg}
            </div>
          )}

          {/* BƯỚC 3: KIỂM TRA ĐIỀU KIỆN & NỘP HỒ SƠ */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={checking}
              className="px-4 py-2.5 rounded-xl bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {checking ? 'Đang kiểm tra điều kiện...' : 'Bước 3. Kiểm tra điều kiện theo quy chế'}
            </button>

            {canSubmit && !submitReceipt && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Đang nộp hồ sơ...' : 'Xác nhận nộp hồ sơ'}
              </button>
            )}
          </div>
        </form>
      )}

      {/* KẾT QUẢ TIỀN KIỂM */}
      {precheckResult && decisionMeta && (
        <div className={`rounded-2xl border p-5 space-y-3 ${decisionMeta.box}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">{decisionMeta.title}</div>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${decisionMeta.badge}`}>
              {decisionMeta.shortLabel}
            </span>
          </div>
          <p className="text-xs leading-relaxed">{precheckResult.message}</p>
          {precheckResult.sourceClause && (
            <div className="text-xs font-semibold">Căn cứ quy chế: {precheckResult.sourceClause}</div>
          )}

          {Array.isArray(precheckResult.trace) && precheckResult.trace.length > 0 && (
            <div className="pt-2 border-t border-black/10 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">Chi tiết các mốc đã kiểm tra</div>
              {precheckResult.trace.map((step, idx) => (
                <div key={`${step.nodeId}-${idx}`} className="flex items-center justify-between text-xs bg-white/70 px-3 py-1.5 rounded-lg">
                  <span>
                    {idx + 1}. {step.label}
                  </span>
                  <span className="text-[11px] font-bold">
                    {TRACE_STATUS_LABELS[step.status] || step.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Phase 4: Inline Automation Card & 1-Click Action Handler (<100ms, bỏ qua LLM) */}
          {Array.isArray(precheckResult.uiWidgets) && precheckResult.uiWidgets.length > 0 && !submitReceipt && (
            <MessageWidgetRenderer
              tenantCode={tenantCode}
              procedureCode={currentProcedure?.code}
              uiWidgets={precheckResult.uiWidgets}
              currentFormValues={formValues}
              ocrTokens={ocrTokens}
              onOcrTokenIssued={(ocrKind, token) => {
                setOcrTokens((prev) => ({
                  ...prev,
                  ...(ocrKind === 'cccd' ? { cccdToken: token } : { receiptToken: token }),
                }));
              }}
              onSwitchProcedure={(targetCode) => handleSelectProcedure(targetCode)}
              onDirectActionResult={(data, updatedInlineFields) => {
                if (updatedInlineFields && Object.keys(updatedInlineFields).length > 0) {
                  setFormValues((prev) => ({ ...prev, ...updatedInlineFields }));
                }
                if (Array.isArray(data.validationErrors) && data.validationErrors.length > 0) {
                  setFieldErrors(mapErrorsFromPrecheck(data));
                } else {
                  setFieldErrors({});
                }
                if (data.petition) {
                  setSubmitReceipt(data.petition);
                  if (onSubmitted) onSubmitted(data.petition);
                } else if (data.precheck) {
                  setPrecheckResult({ ...data.precheck, uiWidgets: data.uiWidgets || [] });
                }
              }}
            />
          )}
        </div>
      )}

      {/* BIÊN NHẬN NỘP THÀNH CÔNG */}
      {submitReceipt && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 space-y-3 text-emerald-950">
          <div className="space-y-1.5">
            <div className="text-sm font-bold">Đã nộp hồ sơ thành công vào hàng chờ tiếp nhận</div>
            <div className="text-xs">
              Mã theo dõi hồ sơ: <span className="font-mono font-bold">{submitReceipt.requestCode}</span> — Phiên bản quy chế đã ghim:{' '}
              <span className="font-mono font-bold">{submitReceipt.policyVersion}</span>
            </div>
            {submitReceipt.sha256Proof && (
              <div className="text-[11px] font-mono text-emerald-800 break-all">
                Mã kiểm toán SHA-256: {submitReceipt.sha256Proof}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-emerald-200">
            {onViewPetitions && (
              <button
                type="button"
                onClick={onViewPetitions}
                className="px-4 py-2 rounded-xl bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer"
              >
                Xem hồ sơ đã nộp
              </button>
            )}
            <button
              type="button"
              onClick={handleResetForNewPetition}
              className="px-4 py-2 rounded-xl border border-emerald-400 bg-white hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer"
            >
              Tạo hồ sơ mới
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
