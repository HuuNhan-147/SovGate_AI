// src/components/studio/PolicyImpactModal.jsx
// Phase 7 — Policy Time-Machine & Impact Simulator (Mô phỏng Tác động Quy chế trước khi Ban hành)
// Giao diện sạch gọn, dễ hiểu cho Lãnh đạo/Cán bộ, KHÔNG dùng icon/emoji.

const RISK_STYLE = {
  NO_DATA: { label: 'CHƯA CÓ DỮ LIỆU', box: 'bg-slate-50 border-slate-300 text-slate-900', badge: 'bg-slate-600 text-white' },
  LOW: { label: 'AN TOÀN (THẤP)', box: 'bg-emerald-50 border-emerald-300 text-emerald-950', badge: 'bg-emerald-700 text-white' },
  MEDIUM: { label: 'TRUNG BÌNH', box: 'bg-sky-50 border-sky-300 text-sky-950', badge: 'bg-sky-700 text-white' },
  HIGH: { label: 'RỦI RO CAO', box: 'bg-amber-50 border-amber-400 text-amber-950', badge: 'bg-amber-700 text-white' },
  CRITICAL: { label: 'CẢNH BÁO NGHIÊM TRỌNG', box: 'bg-rose-50 border-rose-500 text-rose-950', badge: 'bg-rose-700 text-white' },
};

const DECISION_LABEL = {
  PRECHECK_PASSED: 'Đủ điều kiện',
  BLOCK_PRECHECK: 'Bị chặn cứng',
  ESCALATE_TO_STAFF: 'Chuyển Cán bộ',
  ASK_CLARIFICATION: 'Cần bổ sung',
  WAITING_SOURCE: 'Chờ nguồn dữ liệu',
};

export default function PolicyImpactModal({
  isOpen,
  loading,
  applyingRuleId,
  report,
  error,
  onClose,
  onApplyMitigation,
  onProceedPublish,
  includeSandbox,
  onToggleSandbox,
}) {
  if (!isOpen) return null;

  const s = report?.summary;
  const risk = RISK_STYLE[s?.riskLevel || 'LOW'] || RISK_STYLE.LOW;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B3B82]">
              PHASE 7 · POLICY TIME-MACHINE &amp; IMPACT SIMULATOR
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Mô phỏng Tác động Quy chế Dự thảo trước khi Ban hành
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Đóng
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <label className="flex items-center gap-2 text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeSandbox}
              disabled={loading}
              onChange={(e) => onToggleSandbox(e.target.checked)}
            />
            <span>Thêm hồ sơ mẫu tổng hợp (không phải hồ sơ thật)</span>
          </label>
          {loading ? (
            <div className="py-12 text-center text-slate-600 font-medium">
              Đang chạy mô phỏng song song Quy chế hiện tại và Dự thảo mới trên tập hồ sơ lịch sử đã ẩn danh...
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-semibold">{error}</div>
          ) : report && s ? (
            <>
              {/* Banner Rủi ro tổng quan */}
              <div className={`p-4 rounded-xl border-2 flex flex-wrap items-center justify-between gap-3 ${risk.box}`}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${risk.badge}`}>{risk.label}</span>
                    <span className="font-bold">
                      So sánh bản {report.baselineVersion} (đang chạy) → Dự thảo DRAFT ({report.procedureName})
                    </span>
                  </div>
                  <div className="text-[11px]">
                    Đối chiếu trên <strong>{s.sampleSize} hồ sơ</strong> ({report.datasetMeta?.realDbCount || 0} trong hệ thống, đã bỏ định danh +{' '}
                    {report.datasetMeta?.sandboxCohortCount || 0} mẫu tổng hợp) · Thời gian mô phỏng: <strong>{report.durationMs}ms</strong>
                  </div>
                  {report.datasetMeta?.truncatedCount > 0 && (
                    <div className="text-[11px]">Còn {report.datasetMeta.truncatedCount} hồ sơ cũ hơn chưa đưa vào mô phỏng.</div>
                  )}
                  {report.datasetMeta?.assumptions && <div className="text-[11px]">{report.datasetMeta.assumptions}</div>}
                </div>
                <div className="text-[10px] font-mono opacity-80">
                  Mã băm báo cáo: {String(report.reportHash).slice(0, 16)}...
                </div>
              </div>

              {/* 4 Thẻ KPI Tác động */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Hồ sơ bị đảo chiều kết quả</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">
                    {s.flippedCount} / {s.sampleSize}
                  </div>
                  <div className="text-[11px] text-slate-600">Giữ nguyên: {s.unchangedCount} hồ sơ</div>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                  <div className="text-[11px] text-rose-800">Nguy cơ chặn đột ngột (Đạt → Chặn)</div>
                  <div className="text-xl font-extrabold text-rose-900 mt-1">
                    {s.passToBlock} hồ sơ ({s.passToBlockPct}%)
                  </div>
                  <div className="text-[11px] text-rose-700">Trên tổng {s.baselinePassCount} hồ sơ từng đạt</div>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <div className="text-[11px] text-amber-900">Biến động tải Cán bộ duyệt tay</div>
                  <div className="text-xl font-extrabold text-amber-950 mt-1">
                    {s.escalateDeltaPct >= 0 ? `+${s.escalateDeltaPct}%` : `${s.escalateDeltaPct}%`}
                  </div>
                  <div className="text-[11px] text-amber-800">
                    Từ {s.baselineEscalateCount} → {s.draftEscalateCount} hồ sơ chuyển cán bộ
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                  <div className="text-[11px] text-blue-900">Nới lỏng (Chặn → Đạt)</div>
                  <div className="text-xl font-extrabold text-blue-950 mt-1">{s.blockToPass} hồ sơ</div>
                  <div className="text-[11px] text-blue-800">Chuyển Cán bộ → Chặn: {s.escalateToBlock}</div>
                </div>
              </div>

              {/* Tham mưu Chính sách VNPT GenAI (Zero-PII RIA Brief) + 1-Click Giảm sốc */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-blue-950">
                    Bản Tham mưu Tác động Chính sách cho Lãnh đạo (Zero-PII · Không gửi dữ liệu cá nhân)
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-blue-200 text-blue-900">
                    {report.advisory?.provider === 'VNPT_GENAI_ZERO_PII' ? 'VNPT GenAI Live' : 'SovGate RIA Engine'}
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-slate-800">
                  {(report.advisory?.bullets || []).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>

                {Array.isArray(report.mitigationSuggestions) && report.mitigationSuggestions.length > 0 && (
                  <div className="pt-2 border-t border-blue-200 space-y-2">
                    <div className="font-bold text-slate-900">Phương án Chuyển tiếp An toàn đề xuất (1-Click):</div>
                    {report.mitigationSuggestions.map((m) => (
                      <div
                        key={m.ruleId}
                        className="p-3 rounded-xl bg-white border border-blue-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-900">{m.reason}</div>
                          <div className="text-[11px] text-slate-500">Căn cứ: {m.sourceClause}</div>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(applyingRuleId)}
                          onClick={() => onApplyMitigation && onApplyMitigation(m.ruleId)}
                          className="px-3.5 py-2 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold shrink-0 cursor-pointer disabled:opacity-40"
                        >
                          {applyingRuleId === m.ruleId ? 'Đang áp dụng...' : 'Áp dụng Chuyển tiếp An toàn'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bảng chi tiết hồ sơ bị lật phán quyết (ẩn danh) */}
              <div className="space-y-2">
                <div className="font-bold text-slate-900">
                  Danh sách Hồ sơ bị Đảo chiều Phán quyết ({report.flippedCases?.length || 0} hồ sơ · Đã ẩn danh PII)
                </div>
                {!report.flippedCases || report.flippedCases.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center font-medium">
                    Không có hồ sơ nào bị đảo chiều phán quyết. Dự thảo tương thích an toàn với dữ liệu vận hành hiện tại.
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <tr>
                          <th className="px-3 py-2">Mã ẩn danh</th>
                          <th className="px-3 py-2">Hồ sơ tóm tắt</th>
                          <th className="px-3 py-2">Bản {report.baselineVersion}</th>
                          <th className="px-3 py-2">Dự thảo mới</th>
                          <th className="px-3 py-2">Điều khoản tác động</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {report.flippedCases.map((c) => (
                          <tr key={c.caseRef}>
                            <td className="px-3 py-2 font-mono font-bold text-slate-900">{c.caseRef}</td>
                            <td className="px-3 py-2 text-slate-700">{c.profileSummary}</td>
                            <td className="px-3 py-2 font-semibold text-emerald-800">
                              {DECISION_LABEL[c.oldDecision] || c.oldDecision}
                            </td>
                            <td className="px-3 py-2 font-bold text-rose-800">
                              {DECISION_LABEL[c.newDecision] || c.newDecision}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              <div className="font-semibold text-slate-800">{c.triggerNodeLabel}</div>
                              <div className="text-[10px] text-slate-500">{c.sourceClause}</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-slate-500">
            Mô phỏng chạy ở chế độ chỉ đọc (Read-Only), không làm thay đổi dữ liệu hồ sơ đang vận hành.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Quay lại chỉnh sửa
            </button>
            {report && onProceedPublish && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedPublish();
                }}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                Tiếp tục Xuất bản Quy chế
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
