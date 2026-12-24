// src/components/studio/IncidentRecoveryPanel.jsx
// Phase 5 — Quản lý Sự cố Nguồn (Incident Recovery) & Lịch sử Kiểm tra Bất biến (CaseCheck Timeline)
// Thiết kế sạch gọn, chữ tiếng Việt dễ hiểu, KHÔNG dùng icon/emoji.

import { useState, useEffect } from 'react';
import api from '../../services/api';

export function CaseCheckTimeline({ tenantCode, requestId }) {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!tenantCode || !requestId) return;
    let mounted = true;
    setLoading(true);
    api
      .get(`/sovereign-ops/${tenantCode}/cases/${requestId}/checks`)
      .then((res) => {
        if (mounted && res.data?.success) setChecks(res.data.data || []);
      })
      .catch(() => {
        if (mounted) setChecks([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [tenantCode, requestId]);

  return (
    <div className="space-y-2 pt-3 border-t border-slate-200">
      <div className="text-xs font-bold text-slate-900">
        Lịch sử Kiểm tra Bất biến (Append-only CaseCheck Timeline)
      </div>
      {loading ? (
        <div className="text-xs text-slate-500">Đang tải lịch sử kiểm tra...</div>
      ) : checks.length === 0 ? (
        <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          Chưa có bản ghi CaseCheck nào cho hồ sơ này.
        </div>
      ) : (
        <div className="space-y-2">
          {checks.map((c) => (
            <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  Lần kiểm tra #{c.checkIndex} — Quy chế ghim: <span className="font-mono">{c.policyVersion}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900">
                  {c.resultDecision}
                </span>
              </div>
              <div className="text-[11px] text-slate-600">
                Nguồn dữ liệu: <span className="font-mono">{c.factSource}</span> · Thời điểm:{' '}
                {new Date(c.fetchedAt).toLocaleString('vi-VN')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function IncidentRecoveryPanel({ tenantCode, isStaff, onRecovered }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState(null);

  const loadIncidents = async () => {
    if (!tenantCode) return;
    setLoading(true);
    try {
      const res = await api.get(`/sovereign-ops/${tenantCode}/incidents`);
      if (res.data?.success) setIncidents(res.data.data || []);
    } catch {
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, [tenantCode]);

  const handleSimulate = async () => {
    setBusyId('simulate');
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/incidents/simulate`);
      if (res.data?.success) {
        setFeedback({
          ok: true,
          text: `Đã tạo hồ sơ chờ nguồn ${res.data.data.request.requestCode} và gom vào nhóm sự cố ${res.data.data.incident.sourceKey}.`,
        });
        await loadIncidents();
        if (onRecovered) onRecovered();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Không thể giả lập sự cố nguồn.' });
    } finally {
      setBusyId('');
    }
  };

  const handleRecover = async (incidentId) => {
    setBusyId(incidentId);
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/incidents/${incidentId}/recover`);
      if (res.data?.success) {
        const d = res.data.data;
        setFeedback({
          ok: true,
          text: `Đã phục hồi nguồn và kiểm tra lại ${d.recheckedCount} hồ sơ theo đúng phiên bản quy chế gốc (Version Pinning). Bỏ qua ${d.skippedManualCount} hồ sơ đã xử lý thủ công.`,
        });
        await loadIncidents();
        if (onRecovered) onRecovered();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Phục hồi nhóm sự cố thất bại.' });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Quản lý Sự cố Nguồn theo Nhóm (Incident Recovery)</h4>
          <p className="text-xs text-slate-500">
            Nguyên tắc: Thiếu căn cứ từ nguồn gốc thì giữ hồ sơ ở trạng thái chờ (WAITING_SOURCE), tuyệt đối không từ chối oan. Khi nguồn phục hồi, kiểm tra lại theo đúng phiên bản quy chế lúc nộp.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!isStaff || busyId === 'simulate'}
            onClick={handleSimulate}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-40 cursor-pointer"
          >
            {busyId === 'simulate' ? 'Đang tạo...' : 'Giả lập sự cố nguồn ERP'}
          </button>
          <button
            type="button"
            onClick={loadIncidents}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Tải lại
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs border ${
            feedback.ok ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-rose-50 text-rose-900 border-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="text-xs text-slate-500">Đang tải danh sách sự cố nguồn...</div>
      ) : incidents.length === 0 ? (
        <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
          Hiện chưa có nhóm sự cố nguồn nào của đơn vị [{tenantCode}]. Bấm "Giả lập sự cố nguồn ERP" để kiểm thử luồng phục hồi theo nhóm.
        </div>
      ) : (
        <div className="space-y-2">
          {incidents.map((inc) => {
            const count = Array.isArray(inc.affectedRequestIds) ? inc.affectedRequestIds.length : 0;
            const isOpen = inc.status === 'OPEN';
            return (
              <div
                key={inc.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-900">{inc.sourceKey}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900">
                      {inc.errorSignature}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isOpen ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {isOpen ? 'Đang mở' : 'Đã phục hồi'}
                    </span>
                    <span className="text-slate-600 font-semibold">{count} hồ sơ bị ảnh hưởng</span>
                  </div>
                  <div className="text-[11px] text-slate-600">{inc.summary}</div>
                </div>

                {isOpen && (
                  <button
                    type="button"
                    disabled={!isStaff || busyId === inc.id}
                    onClick={() => handleRecover(inc.id)}
                    className="px-3.5 py-2 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {busyId === inc.id ? 'Đang kiểm tra lại...' : 'Phục hồi nguồn và kiểm tra lại nhóm'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
