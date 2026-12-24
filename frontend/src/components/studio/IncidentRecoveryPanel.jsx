// src/components/studio/IncidentRecoveryPanel.jsx
// Phase 5 — Quản lý Sự cố Nguồn (Incident Recovery) & Lịch sử Kiểm tra Bất biến (CaseCheck Timeline)
// Thiết kế sạch gọn, chữ tiếng Việt dễ hiểu, KHÔNG dùng icon/emoji.

import { useState, useEffect } from 'react';
import api from '../../services/api';

const DECISION_STYLE = {
  PRECHECK_PASSED: { label: 'Đủ điều kiện tiền kiểm', cls: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
  WAITING_SOURCE: { label: 'Đang chờ nguồn dữ liệu', cls: 'bg-amber-100 text-amber-900 border-amber-200' },
  ASK_CLARIFICATION: { label: 'Cần bổ sung thông tin', cls: 'bg-sky-100 text-sky-900 border-sky-200' },
  ESCALATE_TO_STAFF: { label: 'Chuyển cán bộ thẩm định', cls: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  BLOCK_PRECHECK: { label: 'Không đủ điều kiện', cls: 'bg-rose-100 text-rose-900 border-rose-200' },
};

const SOURCE_LABEL = {
  ERP_TUITION_GATEWAY: 'Cổng ERP Học phí',
  ERP_ADAPTER: 'Kết nối dữ liệu ERP',
  TIMEOUT: 'Hết thời gian phản hồi',
  WAITING_SOURCE: 'Thiếu dữ liệu nguồn',
};

function formatDecisionBadge(code) {
  return DECISION_STYLE[code] || { label: code || 'Không xác định', cls: 'bg-slate-100 text-slate-800 border-slate-200' };
}

function formatSourceText(key) {
  if (!key) return 'Nguồn hệ thống';
  if (key.startsWith('INCIDENT_RECOVERY:')) {
    const src = key.slice('INCIDENT_RECOVERY:'.length);
    return `Phục hồi nguồn (${SOURCE_LABEL[src] || src})`;
  }
  if (key.startsWith('DIRECT_ACTION:')) {
    return `Xử lý trực tiếp (${key.slice('DIRECT_ACTION:'.length)})`;
  }
  return SOURCE_LABEL[key] || key;
}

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
        Lịch sử Kiểm tra Quy chế Bất biến (chỉ ghi nối tiếp, không ghi đè)
      </div>
      {loading ? (
        <div className="text-xs text-slate-500">Đang tải lịch sử kiểm tra...</div>
      ) : checks.length === 0 ? (
        <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          Chưa có lượt kiểm tra nào được ghi nhận cho hồ sơ này.
        </div>
      ) : (
        <div className="space-y-2">
          {checks.map((c) => {
            const badge = formatDecisionBadge(c.resultDecision);
            const nodes = Array.isArray(c.evaluatedNodes) ? c.evaluatedNodes : [];
            return (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    Lần kiểm tra #{c.checkIndex} — Phiên bản quy chế ghim:{' '}
                    <span className="font-mono">{c.policyVersion}</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600">
                  Nguồn dữ liệu: <strong>{formatSourceText(c.factSource)}</strong> · Thời điểm:{' '}
                  {new Date(c.fetchedAt).toLocaleString('vi-VN')}
                </div>
                {nodes.length > 0 && (
                  <div className="pt-1.5 border-t border-slate-200/80 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-700">Các mốc điều kiện đã đối chiếu:</div>
                    {nodes.map((node, idx) => (
                      <div
                        key={node.nodeId || idx}
                        className="text-[11px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{node.label || node.nodeId || `Mốc #${idx + 1}`}</span>
                          {node.sourceClause && (
                            <span className="text-slate-500"> · Căn cứ: {node.sourceClause}</span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] font-bold text-slate-700">
                          {node.status || node.decision || 'ĐÃ KIỂM TRA'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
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
  const [recoveryResults, setRecoveryResults] = useState([]);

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
    setRecoveryResults([]);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/incidents/${incidentId}/recover`);
      if (res.data?.success) {
        const d = res.data.data;
        setRecoveryResults(Array.isArray(d.results) ? d.results : []);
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
          className={`p-3 rounded-xl text-xs border space-y-2 ${
            feedback.ok ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-rose-50 text-rose-900 border-rose-200'
          }`}
        >
          <div>{feedback.text}</div>
          {recoveryResults.length > 0 && (
            <div className="bg-white rounded-lg border border-emerald-200 overflow-x-auto">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-emerald-50/70 text-emerald-950 font-semibold border-b border-emerald-200">
                  <tr>
                    <th className="px-2.5 py-1.5">Mã hồ sơ</th>
                    <th className="px-2.5 py-1.5">Quy chế ghim</th>
                    <th className="px-2.5 py-1.5">Lượt kiểm tra</th>
                    <th className="px-2.5 py-1.5">Trước phục hồi</th>
                    <th className="px-2.5 py-1.5">Sau phục hồi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recoveryResults.map((row) => (
                    <tr key={row.requestId}>
                      <td className="px-2.5 py-1.5 font-mono font-bold text-slate-900">{row.requestCode}</td>
                      <td className="px-2.5 py-1.5 font-mono text-blue-900">{row.usedPolicyVersion}</td>
                      <td className="px-2.5 py-1.5">Lần #{row.checkIndex}</td>
                      <td className="px-2.5 py-1.5 text-amber-800">{formatDecisionBadge(row.previousDecision).label}</td>
                      <td className="px-2.5 py-1.5 font-semibold text-emerald-900">
                        {formatDecisionBadge(row.decision).label}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                    <span className="font-bold text-slate-900">{SOURCE_LABEL[inc.sourceKey] || inc.sourceKey}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900">
                      {SOURCE_LABEL[inc.errorSignature] || inc.errorSignature}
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
