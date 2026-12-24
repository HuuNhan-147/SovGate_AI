// src/components/studio/CredentialRegistryPanel.jsx
// Phase 6 — Quản lý Giấy xác nhận số (Digital Credential), Thu hồi chứng thư (REVOKE) & Mở nhanh Cổng Xác thực QR
// Thiết kế sạch gọn, chữ tiếng Việt rõ ràng, KHÔNG dùng icon/emoji.

import { useState, useEffect } from 'react';
import api from '../../services/api';
import CredentialPreviewModal from '../credentials/CredentialPreviewModal';

export default function CredentialRegistryPanel({ tenantCode, isStaff, onOpenVerifyHash }) {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewRequestId, setPreviewRequestId] = useState('');
  const [revokingId, setRevokingId] = useState('');
  const [revokeReason, setRevokeReason] = useState('');
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState(null);

  const loadCredentials = async () => {
    if (!tenantCode || !isStaff) return;
    setLoading(true);
    try {
      const res = await api.get(`/credentials/${tenantCode}`);
      if (res.data?.success) setCredentials(res.data.data || []);
    } catch {
      setCredentials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFeedback(null);
    setRevokingId('');
    setRevokeReason('');
    loadCredentials();
  }, [tenantCode, isStaff]);

  const handleConfirmRevoke = async (credentialId) => {
    const cleanReason = revokeReason.trim();
    if (!cleanReason) {
      setFeedback({ ok: false, text: 'Vui lòng nhập lý do thu hồi văn bản.' });
      return;
    }
    setBusyId(credentialId);
    setFeedback(null);
    try {
      const res = await api.post(`/credentials/${tenantCode}/${credentialId}/revoke`, {
        reason: cleanReason,
      });
      if (res.data?.success) {
        setFeedback({
          ok: true,
          text: 'Đã thu hồi Giấy xác nhận số và ghi block CREDENTIAL_REVOKED vào sổ cái 2 lớp. Mọi lượt quét mã QR cũ sẽ lập tức báo ĐÃ THU HỒI.',
        });
        setRevokingId('');
        setRevokeReason('');
        await loadCredentials();
      }
    } catch (err) {
      setFeedback({ ok: false, text: err.response?.data?.message || 'Thu hồi văn bản thất bại.' });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            Sổ Cấp & Thu hồi Giấy Xác Nhận Số (QR Audit Verification · VNPT SmartCA Ready)
          </h4>
          <p className="text-xs text-slate-500">
            Mỗi hồ sơ được phê duyệt tự động sinh Giấy xác nhận số gắn mã QR trỏ về recordHash (không lộ PII). Cán bộ có thể thu hồi bất kỳ lúc nào kèm lý do.
          </p>
        </div>
        <button
          type="button"
          onClick={loadCredentials}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          Tải lại
        </button>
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
        <div className="text-xs text-slate-500">Đang tải danh sách Giấy xác nhận số...</div>
      ) : credentials.length === 0 ? (
        <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
          Chưa có Giấy xác nhận số nào được cấp cho đơn vị [{tenantCode}]. Khi Cán bộ phê duyệt hồ sơ (APPROVE), chứng thư số và mã QR sẽ tự động xuất hiện tại đây.
        </div>
      ) : (
        <div className="space-y-2">
          {credentials.map((cred) => {
            const isRevoked = cred.status === 'REVOKED';
            const isRevoking = revokingId === cred.id;
            return (
              <div
                key={cred.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-blue-900">{cred.caseCode}</span>
                      <span className="font-semibold text-slate-900">{cred.procedureName}</span>
                      <span className="font-mono text-[11px] text-slate-500">({cred.policyVersion})</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isRevoked ? 'bg-rose-100 text-rose-900' : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {isRevoked ? 'Đã thu hồi' : 'Đang hiệu lực'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Người được cấp (ẩn danh): <strong>{cred.displayNameMasked}</strong> · Chữ ký:{' '}
                      <strong>
                        {cred.signatureProvider === 'VNPT_SMARTCA' ? 'VNPT SmartCA' : 'Con dấu Sandbox'}
                      </strong>{' '}
                      · Cấp lúc: {new Date(cred.approvedAt).toLocaleString('vi-VN')}
                    </div>
                    {isRevoked && cred.revokeReason && (
                      <div className="text-[11px] text-rose-800 font-semibold">
                        Lý do thu hồi: {cred.revokeReason}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewRequestId(cred.requestId)}
                      className="px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold cursor-pointer"
                    >
                      Xem / In QR
                    </button>
                    {onOpenVerifyHash && (
                      <button
                        type="button"
                        onClick={() => onOpenVerifyHash(cred.recordHash)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        Kiểm chứng công khai
                      </button>
                    )}
                    {isStaff && !isRevoked && !isRevoking && (
                      <button
                        type="button"
                        onClick={() => {
                          setRevokingId(cred.id);
                          setRevokeReason('');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-bold cursor-pointer"
                      >
                        Thu hồi
                      </button>
                    )}
                  </div>
                </div>

                {isRevoking && (
                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={revokeReason}
                      onChange={(e) => setRevokeReason(e.target.value)}
                      placeholder="Nhập bắt buộc lý do thu hồi văn bản (VD: Phát hiện sai sót thông tin học vụ)..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-rose-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <button
                      type="button"
                      disabled={busyId === cred.id}
                      onClick={() => handleConfirmRevoke(cred.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-40 shrink-0"
                    >
                      {busyId === cred.id ? 'Đang thu hồi...' : 'Xác nhận thu hồi'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevokingId('');
                        setRevokeReason('');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Hủy
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {previewRequestId && (
        <CredentialPreviewModal
          requestId={previewRequestId}
          onClose={() => setPreviewRequestId('')}
          onOpenVerifyHash={(hash) => {
            setPreviewRequestId('');
            if (onOpenVerifyHash) onOpenVerifyHash(hash);
          }}
        />
      )}
    </div>
  );
}
