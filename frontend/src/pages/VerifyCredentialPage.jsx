// src/pages/VerifyCredentialPage.jsx
// Phase 6 — Cổng Xác thực Văn bản & Mã QR Công khai (KHÔNG cần đăng nhập, KHÔNG lộ PII thô)
// Hiển thị 4 trạng thái chuẩn: VALID | REVOKED | TAMPERED | NOT_FOUND + Đối chiếu subjectMatchHash
// Thiết kế sạch gọn, chữ tiếng Việt dễ hiểu, KHÔNG dùng icon/emoji.

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const STATUS_BANNER = {
  VALID: {
    box: 'bg-emerald-50 border-emerald-400 text-emerald-950',
    badge: 'bg-emerald-700 text-white',
    title: 'VĂN BẢN HỢP LỆ (VALID)',
  },
  REVOKED: {
    box: 'bg-amber-50 border-amber-400 text-amber-950',
    badge: 'bg-amber-700 text-white',
    title: 'VĂN BẢN ĐÃ BỊ THU HỒI (REVOKED)',
  },
  TAMPERED: {
    box: 'bg-rose-50 border-rose-500 text-rose-950',
    badge: 'bg-rose-700 text-white',
    title: 'CẢNH BÁO: PHÁT HIỆN CAN THIỆP DỮ LIỆU (TAMPERED)',
  },
  NOT_FOUND: {
    box: 'bg-slate-100 border-slate-400 text-slate-900',
    badge: 'bg-slate-700 text-white',
    title: 'KHÔNG TÌM THẤY VĂN BẢN (NOT_FOUND)',
  },
};

export default function VerifyCredentialPage({ initialRecordHash = '', onBackHome }) {
  const [hashInput, setHashInput] = useState(initialRecordHash);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Đối chiếu tên người được cấp bằng subjectMatchHash (không lưu/lộ PII thô)
  const [subjectName, setSubjectName] = useState('');
  const [matching, setMatching] = useState(false);

  const runVerify = async (hashToCheck) => {
    const clean = String(hashToCheck || '').trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setSubjectName('');
    try {
      const res = await axios.get(`${API_BASE}/verify/${encodeURIComponent(clean)}`);
      setResult(res.data?.data || null);
    } catch (err) {
      if (err.response?.data?.data) {
        setResult(err.response.data.data);
      } else {
        setResult(null);
        setError(err.response?.data?.message || 'Không thể kết nối máy chủ xác thực.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRecordHash) {
      setHashInput(initialRecordHash);
      runVerify(initialRecordHash);
    }
  }, [initialRecordHash]);

  const handleMatchSubject = async (e) => {
    e.preventDefault();
    const cleanHash = result?.credential?.recordHash || hashInput.trim();
    const cleanName = subjectName.trim();
    if (!cleanHash || !cleanName) return;
    setMatching(true);
    setError('');
    try {
      const res = await axios.post(`${API_BASE}/verify/${encodeURIComponent(cleanHash)}/match-subject`, {
        subjectName: cleanName,
      });
      if (res.data?.data) setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Đối chiếu họ tên thất bại.');
    } finally {
      setMatching(false);
    }
  };

  const banner = result ? STATUS_BANNER[result.status] || STATUS_BANNER.NOT_FOUND : null;
  const cred = result?.credential;

  return (
    <div className="min-h-screen bg-[#F0F4F9] text-slate-800 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header công khai */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0B3B82]">
              SOVGATE AI · CỔNG XÁC THỰC CHỨNG THƯ SỐ CÔNG KHAI
            </div>
            <h1 className="text-lg font-bold text-slate-900 mt-0.5">
              Kiểm chứng Văn bản Điện tử & Chuỗi băm Two-Layer SHA-256
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Dành cho Ngân hàng, Bệnh viện, Cơ quan tiếp nhận kiểm tra tính xác thực văn bản mà không làm lộ dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP).
            </p>
          </div>
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Về trang chủ SovGate AI
            </button>
          )}
        </div>

        {/* Ô nhập mã recordHash */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runVerify(hashInput);
          }}
          className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            placeholder="Nhập hoặc dán mã recordHash từ mã QR trên Giấy xác nhận..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={loading || !hashInput.trim()}
            className="px-5 py-2 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
          >
            {loading ? 'Đang kiểm chứng...' : 'Kiểm chứng ngay'}
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-900 font-semibold">
            {error}
          </div>
        )}

        {/* Kết quả kiểm chứng */}
        {result && banner && (
          <div className="space-y-4">
            <div className={`p-5 rounded-2xl border-2 space-y-2 ${banner.box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${banner.badge}`}>
                  {banner.title}
                </span>
                <span className="text-[11px] font-mono">
                  Thời điểm kiểm chứng: {new Date(result.verifiedAt).toLocaleString('vi-VN')}
                </span>
              </div>
              <p className="text-sm font-semibold">{result.statusLabel}</p>
              <p className="text-xs leading-relaxed">{result.message}</p>
              {result.piiPurged && (
                <div className="mt-2 p-2.5 rounded-lg bg-white/80 border border-emerald-300 text-[11px] text-emerald-950">
                  <strong>Tuân thủ Nghị định 13/2023/NĐ-CP:</strong> Dữ liệu cá nhân gốc (CCCD, SĐT, địa chỉ) đã được xóa đúng kỳ hạn lưu trữ nhưng chữ ký toàn vẹn chuỗi băm vẫn hợp lệ 100%.
                </div>
              )}
            </div>

            {cred && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-sm font-bold text-slate-900">Thông tin Văn bản Công khai (Không chứa PII thô)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] text-slate-500">Đơn vị cấp</div>
                    <div className="font-bold text-slate-900 mt-0.5">{cred.tenantName}</div>
                    <div className="text-[11px] text-slate-600">{cred.contactUnit}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] text-slate-500">Loại thủ tục & Mã hồ sơ</div>
                    <div className="font-bold text-slate-900 mt-0.5">{cred.procedureName}</div>
                    <div className="text-[11px] font-mono text-blue-900">
                      {cred.caseCode} · Quy chế {cred.policyVersion}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] text-slate-500">Người được cấp (ẩn danh)</div>
                    <div className="font-bold text-slate-900 mt-0.5">{cred.displayNameMasked}</div>
                    <div className="text-[11px] text-slate-600">
                      Phê duyệt lúc: {new Date(cred.approvedAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] text-slate-500">Chữ ký số / Con dấu điện tử</div>
                    <div className="font-bold text-slate-900 mt-0.5">{cred.signatureLabel}</div>
                    {cred.sealCode && (
                      <div className="text-[11px] font-mono text-slate-600">Mã dấu: {cred.sealCode}</div>
                    )}
                  </div>
                </div>

                {cred.revokedAt && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950">
                    <strong>Thời điểm thu hồi:</strong> {new Date(cred.revokedAt).toLocaleString('vi-VN')}
                    {cred.revokeReason && <span> · Lý do: {cred.revokeReason}</span>}
                  </div>
                )}

                <div className="text-[11px] font-mono text-slate-500 break-all bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  Mã băm bất biến (recordHash): {cred.recordHash}
                </div>

                {/* Khung đối chiếu tên người được cấp qua subjectMatchHash (chỉ mở khi văn bản VALID) */}
                {result.status === 'VALID' ? (
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">
                    Đối chiếu Họ tên in trên văn bản (Không lưu, không lộ PII)
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Nhập họ tên đầy đủ in trên bản giấy/PDF để hệ thống đối chiếu hàm băm một chiều (subjectMatchHash).
                  </p>
                  <form onSubmit={handleMatchSubject} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Văn Mẫu"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="submit"
                      disabled={matching || !subjectName.trim()}
                      className="px-4 py-2 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      {matching ? 'Đang đối chiếu...' : 'Đối chiếu họ tên'}
                    </button>
                  </form>

                  {result.subjectMatch && (
                    <div
                      className={`p-3 rounded-xl text-xs font-bold border ${
                        result.subjectMatch === 'MATCH'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-rose-50 border-rose-300 text-rose-900'
                      }`}
                    >
                      {result.subjectMatch === 'MATCH'
                        ? 'KHỚP CHÍNH XÁC (MATCH): Họ tên bạn nhập trùng khớp hoàn toàn với người được cấp văn bản này.'
                        : 'KHÔNG KHỚP (NOT_MATCH): Họ tên bạn nhập không trùng với dữ liệu gốc của văn bản này.'}
                    </div>
                  )}
                </div>
                ) : (
                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-600">
                    Chức năng đối chiếu họ tên bị khóa vì văn bản không ở trạng thái hợp lệ (VALID).
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
