// src/components/credentials/CredentialPreviewModal.jsx
// Phase 6 — Modal Xem & In/Lưu PDF Giấy xác nhận số có mã QR động + Con dấu điện tử (KHÔNG dùng icon/emoji)

import { useState, useEffect } from 'react';
import api from '../../services/api';

export default function CredentialPreviewModal({ requestId, onClose, onOpenVerifyHash }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!requestId) return;
    let mounted = true;
    setLoading(true);
    setError('');
    api
      .get(`/credentials/by-request/${encodeURIComponent(requestId)}`)
      .then((res) => {
        if (mounted && res.data?.success) {
          setData(res.data.data);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Chưa có Giấy xác nhận số cho hồ sơ này.');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [requestId]);

  const handlePrint = () => {
    window.print();
  };

  const cred = data?.credential;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden">
        {/* Thanh công cụ modal (ẩn khi in) */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="text-sm font-bold text-slate-900">Giấy Xác Nhận Số & Mã QR Kiểm Chứng</div>
          <div className="flex items-center gap-2">
            {cred && (
              <>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1.5 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer"
                >
                  In / Lưu PDF
                </button>
                {onOpenVerifyHash && (
                  <button
                    type="button"
                    onClick={() => onOpenVerifyHash(cred.recordHash)}
                    className="px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold cursor-pointer"
                  >
                    Mở trang xác thực QR
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-10 text-center text-xs text-slate-500">Đang tải Giấy xác nhận số và mã QR...</div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">{error}</div>
          ) : cred ? (
            <div className="sovgate-printable-credential border-2 border-slate-300 rounded-xl p-6 space-y-5 bg-white">
              {/* Quốc hiệu & Đơn vị cấp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-center border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-900">{cred.tenantName}</div>
                  <div className="text-[11px] font-semibold text-slate-700 mt-0.5">{cred.contactUnit}</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-1">Số: {cred.caseCode}</div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-slate-900">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="text-[11px] font-semibold text-slate-700 mt-0.5">Độc lập - Tự do - Hạnh phúc</div>
                </div>
              </div>

              {/* Tiêu đề văn bản */}
              <div className="text-center space-y-1">
                <h2 className="text-base font-extrabold uppercase text-slate-900">{cred.procedureName}</h2>
                <div className="text-[11px] text-slate-500">
                  Cấp theo phiên bản quy chế <span className="font-mono font-semibold">{cred.policyVersion}</span> · Trạng thái:{' '}
                  <strong className={cred.status === 'REVOKED' ? 'text-rose-700' : 'text-emerald-800'}>
                    {cred.status === 'REVOKED' ? 'ĐÃ THU HỒI' : 'CÒN HIỆU LỰC'}
                  </strong>
                </div>
              </div>

              {/* Nội dung xác nhận không lộ PII nhạy cảm */}
              <div className="space-y-2 text-xs text-slate-800 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <div>
                  Đơn vị <strong>{cred.tenantName}</strong> ({cred.contactUnit}) xác nhận hồ sơ mã{' '}
                  <span className="font-mono font-bold text-blue-900">{cred.caseCode}</span> của người nộp đơn{' '}
                  <strong>{cred.displayNameMasked}</strong> đã được thẩm định và phê duyệt chính thức.
                </div>
                <div>
                  <strong>Người phê duyệt:</strong> {cred.approvedBy || 'Cán bộ có thẩm quyền'} ·{' '}
                  <strong>Thời điểm cấp:</strong> {new Date(cred.approvedAt).toLocaleString('vi-VN')}
                </div>
                {cred.status === 'REVOKED' && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 font-semibold">
                    Cảnh báo: Văn bản này đã bị thu hồi lúc {new Date(cred.revokedAt).toLocaleString('vi-VN')} — Lý do:{' '}
                    {cred.revokeReason}
                  </div>
                )}
              </div>

              {/* Khu vực QR + Con dấu điện tử */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-3">
                  {data.qrCodeDataUrl && (
                    <img
                      src={data.qrCodeDataUrl}
                      alt="Mã QR xác thực văn bản"
                      className="w-28 h-28 border border-slate-300 rounded-lg p-1 bg-white"
                    />
                  )}
                  <div className="text-[11px] text-slate-600 space-y-1 max-w-xs">
                    <div className="font-bold text-slate-900">Quét mã QR để kiểm chứng Thật / Giả</div>
                    <div>
                      Bên thứ 3 có thể đối chiếu tên trên văn bản qua hàm băm 1 chiều mà không cần đăng nhập và không lộ dữ liệu cá nhân (Nghị định 13).
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 break-all">
                      Hash: {String(cred.recordHash).slice(0, 28)}...
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border-2 border-blue-900/40 bg-blue-50/40 text-center min-w-[200px]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-900">
                    {cred.signatureProvider === 'VNPT_SMARTCA' ? 'VNPT SMARTCA VERIFIED' : 'SOVGATE SANDBOX SEAL'}
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-1">{cred.tenantName}</div>
                  <div className="text-[10px] font-mono text-slate-600 mt-1">
                    {cred.signatureReceipt?.sealCode || cred.signatureReceipt?.transactionId || 'SIGNED'}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(cred.approvedAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
