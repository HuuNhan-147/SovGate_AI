# PHASE 7 UPDATE — POLICY TIME-MACHINE & IMPACT SIMULATOR (MÔ PHỎNG TÁC ĐỘNG QUY CHẾ TRƯỚC KHI BAN HÀNH)

> **Mục tiêu:** Biến **SovGate AI** từ công cụ *thực thi quy chế an toàn* thành **Hệ thống Tham mưu Chính sách có Chủ quyền (Policy Digital Twin / Regulatory Impact Assessment — RIA)** — cho phép Lãnh đạo trường Đại học hoặc Cơ quan Hành chính **nhìn thấy trước hậu quả vận hành của file PDF quy chế mới trên dữ liệu lịch sử đã ẩn danh trong `< 1 giây`** trước khi bấm `Publish`.

---

## 1. Nỗi đau Lãnh đạo & Cơ chế Hoạt động

Trước khi ký ban hành quy chế mới (VD: siết hạn đào tạo Y khoa từ 6 năm xuống 4.5 năm), Hiệu trưởng / Trưởng phòng luôn lo ngại:
- Liệu ngày mai có hàng trăm sinh viên đang hợp lệ bị **chặn đột ngột** (`PASS → BLOCK`)?
- Khối lượng hồ sơ đổ dồn về Cán bộ duyệt tay (`ESCALATE_TO_STAFF`) có tăng vọt gây tê liệt bộ phận tiếp nhận không?

**Policy Time-Machine** giải quyết triệt để trong 3 bước hoàn toàn **Read-Only** (không ảnh hưởng dữ liệu đang chạy):
1. **Counterfactual Shadow Replay:** Chạy song song toàn bộ tập hồ sơ lịch sử đã ẩn danh 100% PII qua `DynamicPolicyExecutor` của **bản `ACTIVE` hiện tại** và **bản `DRAFT` mới trích từ PDF**.
2. **Ma trận Đảo chiều Phán quyết & Điểm nghẽn:** Tính chính xác tỷ lệ `PASS → BLOCK`, biến động tải Cán bộ (`% ESCALATE`), xếp hạng điều khoản (`sourceClause`) gây đảo chiều nhiều nhất và gắn mức rủi ro (`LOW / MEDIUM / HIGH / CRITICAL`) kèm `reportHash` SHA-256.
3. **Tham mưu Chính sách VNPT GenAI (Zero-PII) & 1-Click Chuyển tiếp An toàn:** Gửi **duy nhất bảng số liệu tổng hợp đã ẩn danh** sang **VNPT GenAI** để viết 3 dòng tham mưu cho Lãnh đạo, kèm nút **Áp dụng Chuyển tiếp An toàn** (tạm chuyển mốc gây sốc từ `BLOCK_PRECHECK` sang `ESCALATE_TO_STAFF` trong giai đoạn chuyển tiếp — nhưng **tuyệt đối khóa cứng** không bao giờ cho phép hạ cấp mốc an toàn bắt buộc như `student.academicStatus` hay `ocr.cccdVerified`).

---

## 2. Các thành phần triển khai thực tế

- **Backend Service:** `backend/services/PolicyImpactSimulatorService.js` (`simulatePolicyImpactPure`, `applySafeTransitionMitigation`, `PolicyImpactSimulatorService.simulateTenantDraft`).
- **Backend API (`backend/routes/policyStudioRoutes.js`):**
  - `POST /api/policy-studio/tenants/:tenantCode/simulate-impact` *(RBAC `requireStaffOrDean` + `requireTenantAccess` + `rateLimit`)*
  - `POST /api/policy-studio/tenants/:tenantCode/apply-mitigation` *(Áp dụng 1-Click giảm sốc và tự chạy lại mô phỏng tức thì)*
- **Frontend UI:** `frontend/src/components/studio/PolicyImpactModal.jsx` gắn trực tiếp vào **Tab 2 Policy Studio** (4 thẻ KPI, bảng hồ sơ bị đảo chiều ẩn danh, khung tham mưu Zero-PII & nút 1-Click Chuyển tiếp An toàn).
- **Unit & Safety Tests:** `backend/test/phase7-impact-simulator.test.js` (kiểm chứng phát hiện `CRITICAL passToBlock`, giảm sốc về `0`, khóa cứng mốc luật bắt buộc và Zero-PII).
