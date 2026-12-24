// src/components/studio/SovereignAuditPanel.jsx
// Phase 5 — Sổ cái Kiểm toán 2 Lớp (Two-Layer Salted SHA-256) + Xóa PII Nghị định 13 + Root Hash Anchoring
// Thiết kế sạch gọn, chữ tiếng Việt rõ ràng, KHÔNG dùng icon/emoji.

import { useState, useEffect } from 'react';
import api from '../../services/api';

const STATUS_BADGE = {
  VALID: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  EXPIRED: 'bg-amber-100 text-amber-900 border-amber-300',
  TAMPERED: 'bg-rose-100 text-rose-900 border-rose-300',
};

const STATUS_TEXT = {
  VALID: 'Hợp lệ (VALID)',
  EXPIRED: 'Đã xóa PII đúng hạn (EXPIRED)',
  TAMPERED: 'Cảnh báo bị can thiệp (TAMPERED)',
};

const ANCHOR_STATUS_TEXT = {
  VERIFIED: 'Khớp mốc neo (Đã xác thực)',
  NO_ANCHOR_YET: 'Chưa chốt mốc neo',
  TAMPERED: 'Cảnh báo lệch mốc neo (TAMPERED)',
};

const RETENTION_STATUS_TEXT = {
  ACTIVE: 'Đang lưu có kỳ hạn',
  PURGED_BY_POLICY: 'Đã xóa theo chính sách NĐ 13',
  SYSTEM: 'Bản ghi hệ thống (không chứa PII)',
  MISSING: 'Thiếu dữ liệu PII bất thường',
};

const ACTION_LABEL = {
  SOVEREIGN_CASE_VERIFIED: 'Ghi nhận thẩm định hồ sơ',
  DYNAMIC_PETITION_SUBMITTED: 'Tiếp nhận hồ sơ trực tuyến',
  DIRECT_ACTION_CONFIRM_SUBMIT: 'Xác nhận nộp trực tiếp',
  DIRECT_ACTION_ESCALATE_WITH_REASON: 'Chuyển cán bộ kèm giải trình',
  PII_PURGED_BY_RETENTION_JOB: 'Xóa PII đúng hạn Nghị định 13',
  INCIDENT_GROUP_RECOVERED: 'Phục hồi nhóm sự cố nguồn',
};

export default function SovereignAuditPanel({ tenantCode, isStaff }) {
  const [entries, setEntries] = useState([]);
  const [anchors, setAnchors] = useState([]);
  const [verifyReport, setVerifyReport] = useState(null);
  const [busyAction, setBusyAction] = useState('');
  const [confirmPurgeId, setConfirmPurgeId] = useState('');
  const [feedback, setFeedback] = useState(null);

  const loadLedger = async () => {
    if (!tenantCode) return;
    try {
      const res = await api.get(`/sovereign-ops/${tenantCode}/audit/entries`);
      if (res.data?.success) {
        setEntries(res.data.data.entries || []);
        setAnchors(res.data.data.anchors || []);
      }
    } catch {
      setEntries([]);
      setAnchors([]);
    }
  };

  useEffect(() => {
    setVerifyReport(null);
    setFeedback(null);
    loadLedger();
  }, [tenantCode]);

  const handleAddSample = async () => {
    setBusyAction('sample');
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/audit/sample`);
      if (res.data?.success) {
        setFeedback({ ok: true, text: `Đã ghi bản ghi Two-Layer Audit #${res.data.data.sequence} có lưu PII trong PiiRetentionStore.` });
        await loadLedger();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Không thể tạo bản ghi mẫu.' });
    } finally {
      setBusyAction('');
    }
  };

  const handleVerify = async () => {
    setBusyAction('verify');
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/audit/verify`);
      if (res.data?.success) {
        setVerifyReport(res.data.data);
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Kiểm chứng chuỗi thất bại.' });
    } finally {
      setBusyAction('');
    }
  };

  const handleAnchor = async () => {
    setBusyAction('anchor');
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/audit/anchor`);
      if (res.data?.success) {
        setFeedback({
          ok: true,
          text: `Đã chốt mốc Root Hash Anchor tại bản ghi #${res.data.data.headSequence} (ký HMAC-SHA256 tách khỏi dữ liệu chuỗi).`,
        });
        await loadLedger();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Không thể chốt mốc Anchor.' });
    } finally {
      setBusyAction('');
    }
  };

  const handlePurgePii = async (entryId) => {
    setBusyAction(`purge:${entryId}`);
    setConfirmPurgeId('');
    setFeedback(null);
    try {
      const res = await api.post(`/sovereign-ops/${tenantCode}/audit/${entryId}/purge-pii`);
      if (res.data?.success) {
        setFeedback({
          ok: true,
          text: 'Đã xóa dữ liệu PII theo Nghị định 13 và nối block PII_PURGED_BY_RETENTION_JOB vào chuỗi. Bấm "Kiểm chứng toàn vẹn chuỗi" để thấy trạng thái EXPIRED không đứt gãy.',
        });
        await loadLedger();
        await handleVerify();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Không thể xóa PII bản ghi này.' });
    } finally {
      setBusyAction('');
    }
  };

  const verifyMap = new Map((verifyReport?.entries || []).map((e) => [e.id, e]));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            Sổ cái Kiểm toán 2 Lớp (Two-Layer Salted SHA-256 · Nghị định 13 · Root Hash Anchor)
          </h4>
          <p className="text-xs text-slate-500">
            Tách piiPayloadHash (Lớp 1) khỏi recordHash (Lớp 2) để xóa PII đúng hạn mà không đứt chuỗi băm, kèm mốc Root Hash Anchor chống sửa lén và tự re-hash DB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!isStaff || busyAction === 'sample'}
            onClick={handleAddSample}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-40 cursor-pointer"
          >
            {busyAction === 'sample' ? 'Đang ghi...' : 'Ghi bản ghi mẫu có PII'}
          </button>
          <button
            type="button"
            disabled={!isStaff || busyAction === 'anchor' || entries.length === 0}
            onClick={handleAnchor}
            className="px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-xs font-bold text-blue-900 disabled:opacity-40 cursor-pointer"
          >
            {busyAction === 'anchor' ? 'Đang chốt...' : 'Chốt mốc Root Hash Anchor'}
          </button>
          <button
            type="button"
            disabled={busyAction === 'verify'}
            onClick={handleVerify}
            className="px-3.5 py-1.5 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
          >
            {busyAction === 'verify' ? 'Đang kiểm chứng...' : 'Kiểm chứng toàn vẹn chuỗi'}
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

      {verifyReport && (
        <div
          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
            verifyReport.chainValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
            <span>
              Kết quả kiểm chứng chuỗi ({verifyReport.totalEntries} bản ghi):{' '}
              {verifyReport.chainValid ? 'TOÀN VẸN 100%' : 'PHÁT HIỆN CAN THIỆP (TAMPERED)'}
            </span>
            <span className="text-[11px]">
              Mốc neo Root Hash: <strong>{ANCHOR_STATUS_TEXT[verifyReport.anchorStatus] || verifyReport.anchorStatus}</strong>
            </span>
          </div>
          <div>
            Hợp lệ (VALID): <strong>{verifyReport.summary.validCount}</strong> · Đã xóa PII đúng hạn (EXPIRED):{' '}
            <strong>{verifyReport.summary.expiredCount}</strong> · Can thiệp (TAMPERED):{' '}
            <strong>{verifyReport.summary.tamperedCount}</strong>
          </div>
          {verifyReport.tamperReason && <div className="font-semibold text-rose-800">{verifyReport.tamperReason}</div>}
        </div>
      )}

      {anchors.length > 0 && (
        <div className="text-[11px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700">
          Mốc Root Hash Anchor gần nhất: <strong>Bản ghi #{anchors[0].headSequence}</strong> · Hash:{' '}
          <span className="font-mono">{String(anchors[0].headRecordHash).slice(0, 20)}...</span>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
          Chưa có bản ghi Two-Layer Audit nào của đơn vị [{tenantCode}]. Bấm "Ghi bản ghi mẫu có PII" hoặc nộp 1 hồ sơ mới để kiểm thử.
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => {
            const v = verifyMap.get(entry.id);
            const retStatus = entry.piiRetention?.retentionStatus || (entry.action === 'PII_PURGED_BY_RETENTION_JOB' ? 'SYSTEM' : 'MISSING');
            const canPurge = isStaff && retStatus === 'ACTIVE' && entry.action !== 'PII_PURGED_BY_RETENTION_JOB';
            const isConfirming = confirmPurgeId === entry.id;
            return (
              <div
                key={entry.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">#{entry.sequence}</span>
                    <span className="font-semibold text-blue-900">{ACTION_LABEL[entry.action] || entry.action}</span>
                    <span className="font-mono text-[11px] text-slate-500">({entry.policyVersion})</span>
                    {v && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_BADGE[v.status] || ''}`}>
                        {STATUS_TEXT[v.status] || v.status}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    Mã băm (recordHash): {entry.recordHash}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Trạng thái PII (Nghị định 13): <strong>{RETENTION_STATUS_TEXT[retStatus] || retStatus}</strong>
                    {entry.targetAuditId && (
                      <span className="ml-2 text-slate-500">
                        · Tham chiếu bản ghi xóa: <span className="font-mono">{entry.targetAuditId}</span>
                      </span>
                    )}
                  </div>
                  {v?.detail && (
                    <div
                      className={`text-[11px] ${
                        v.status === 'TAMPERED' ? 'text-rose-800 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      Chi tiết kiểm chứng: {v.detail}
                    </div>
                  )}
                </div>

                {canPurge && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={busyAction === `purge:${entry.id}`}
                          onClick={() => handlePurgePii(entry.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
                        >
                          {busyAction === `purge:${entry.id}` ? 'Đang xóa...' : 'Xác nhận xóa vĩnh viễn'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmPurgeId('')}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={busyAction === `purge:${entry.id}`}
                        onClick={() => setConfirmPurgeId(entry.id)}
                        className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        Xóa PII theo hạn NĐ 13
                      </button>
                    )}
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
