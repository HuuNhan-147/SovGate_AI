# PHASE 2 UPDATE — NOTIFICATION ADAPTER (SMTP EMAIL CHO APPROVE / REJECT)

> **Mục tiêu:** Khép kín vòng đời xử lý hồ sơ sau khi cán bộ bấm **Phê duyệt (`APPROVE`)** hoặc **Từ chối chính thức (`REJECT`)** trên hồ sơ `Petition` đã nộp (không phát sinh email cho trạng thái tiền kiểm `BLOCK_PRECHECK`), tự động gửi email thông báo tức thì tới sinh viên/công dân mà **không làm chậm luồng nghiệp vụ**, **không lộ dữ liệu nhạy cảm (PII)** và **sẵn sàng chuyển đổi sang hạ tầng Sovereign (`VNPT Mail` / SMTP nội bộ)**.

---

## 1. Kiến trúc `NotificationAdapter` (Sovereign-Ready)

Tách hoàn toàn nghiệp vụ gửi thông báo khỏi logic duyệt hồ sơ bằng mẫu thiết kế **Adapter Pattern**:

```mermaid
flowchart LR
    ACT["Cán bộ bấm APPROVE / REJECT<br/>(trên hồ sơ Petition đã nộp)"] --> DB["1. Lưu Quyết định + policyVersion<br/>+ Ghi Audit SHA-256 (Transaction)"]
    DB -->|"Commit thành công"| QUEUE["2. Trigger Non-Blocking<br/>NotificationService.dispatchDecisionEmail()"]
    QUEUE --> PORT["NotificationAdapter (Interface)"]
    PORT -->|"Demo MVP"| GMAIL["SmtpAppPasswordAdapter<br/>(Nodemailer + Gmail App Password)"]
    PORT -->|"Production Sovereign"| VNPT["VnptMail / SchoolSmtp / ZaloZns Adapter<br/>(Hạ tầng nội địa Việt Nam)"]
    GMAIL & VNPT --> LOG["3. Ghi Audit Trạng thái<br/>EMAIL_SENT hoặc EMAIL_FAILED (không ảnh hưởng kết quả duyệt)"]
```

### Nguyên tắc an toàn bắt buộc
1. **Non-Blocking (Bất đồng bộ, không treo UI):** Quyết định `APPROVE`/`REJECT` và block Audit SHA-256 phải lưu thành công trước. Quá trình gửi SMTP chạy nền bên trong `try/catch` (timeout tối đa `8–10s`) — nếu SMTP lỗi mạng hoặc bị chặn cổng, quyết định duyệt vẫn giữ nguyên hiệu lực và hệ thống ghi nhận trạng thái `EMAIL_FAILED` để gửi lại sau.
2. **Chống gửi trùng (Idempotency):** Gắn khóa `notificationKey = "${caseId}:${decision}:${policyVersion}"` để tránh gửi lặp 2 email nếu cán bộ bấm nhầm hoặc hệ thống retry.
3. **PII Minimization (Nghị định 13/2023/NĐ-CP):** Tuyệt đối **không đưa số CCCD, địa chỉ nhà chi tiết, số tiền nợ học phí hay ảnh minh chứng gốc** vào nội dung email. Chỉ gửi thông tin trạng thái tối thiểu kèm đường dẫn tra cứu có xác thực.

---

## 2. Nội dung Mẫu Email (Dynamic theo `TenantPolicyBundle`)

Toàn bộ tên đơn vị (`tenantName`), phòng tiếp nhận (`contactUnit`), trích dẫn Điều/Khoản (`sourceClause`) và phiên bản quy chế (`policyVersion`) đều được **render động từ cấu hình trường** — không hardcode cho riêng HUTECH.

### 2.1. Trường hợp `APPROVE` (Phê duyệt hồ sơ)
- **Tiêu đề:** `[{{tenantName}}] Hồ sơ {{caseCode}} ĐÃ ĐƯỢC PHÊ DUYỆT — {{procedureName}}`
- **Nội dung tối giản (không PII nhạy cảm):**
  - Xin chào **{{studentName}}**,
  - Hồ sơ **{{procedureName}}** (Mã theo dõi: **`{{caseCode}}`**) của bạn đã được **PHÊ DUYỆT** theo quy chế phiên bản **`{{policyVersion}}`**.
  - **Đơn vị tiếp nhận / Trả kết quả:** `{{contactUnit}}`
  - **Thời gian dự kiến nhận kết quả:** `{{pickupSchedule}}` *(tự động tính trừ cuối tuần/lễ Tết)*
  - **Bản xác nhận số & Xác thực QR (Phase 6):** `{{verifyQrUrl}}`
  - **Mã đối chiếu toàn vẹn (Audit Hash):** `{{auditHashShort}}`

### 2.2. Trường hợp `REJECT` (Từ chối hồ sơ)
- **Tiêu đề:** `[{{tenantName}}] Thông báo kết quả hồ sơ {{caseCode}} — Cần kiểm tra lại`
- **Nội dung tối giản (không PII nhạy cảm):**
  - Xin chào **{{studentName}}**,
  - Hồ sơ **{{procedureName}}** (Mã theo dõi: **`{{caseCode}}`**) hiện **CHƯA ĐƯỢC PHÊ DUYỆT** theo quy chế phiên bản **`{{policyVersion}}`**.
  - **Lý do & Căn cứ quy chế:** `{{decisionReason}}` *(Căn cứ: `{{sourceClause}}`)*
  - **Hướng dẫn xử lý tiếp theo:** Vui lòng đăng nhập cổng để bổ sung thông tin hoặc liên hệ trực tiếp **`{{contactUnit}}`**.
  - **Mã đối chiếu toàn vẹn (Audit Hash):** `{{auditHashShort}}`

---

## 3. Cấu hình Biến Môi Trường (`.env`)

Tái sử dụng trực tiếp cơ chế `Nodemailer` + **Gmail App Password** cho bản Demo MVP (và đổi 3 dòng `SMTP_*` sang **VNPT Mail / SMTP trường** khi chạy Production):

```env
# Notification Adapter Mode: smtp | disabled
NOTIFICATION_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
EMAIL_USER=your_demo_sender@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password
EMAIL_FROM_NAME="SovGate AI — Sovereign Policy Engine"
```

---

## 4. Hạng mục Triển khai Gọn (Tích hợp sau Phase 1)

| Bước | File dự kiến trong `EDUREF_AI/backend/` | Nội dung triển khai |
|---|---|---|
| **1. Adapter SMTP** | `services/NotificationService.js` | Khởi tạo transporter `nodemailer` với timeout an toàn, hàm `sendDecisionEmail({ tenant, caseRecord, decision, reason, sourceClause, auditHash })` bọc `try/catch` không chặn request chính. |
| **2. Gắn vào luồng Duyệt** | Route/Service xử lý `APPROVE` & `REJECT` của cán bộ | Sau khi commit DB + ghi `AuditLogService`, gọi `NotificationService.sendDecisionEmail(...)` ở chế độ non-blocking; ghi bổ sung log `EMAIL_SENT` / `EMAIL_FAILED`. |
| **3. Nút Test trên UI Admin** | Tab 1 (`Đơn vị & Thủ tục`) trong `Policy Studio` | Thêm nút nhỏ **"Gửi thử Email cấu hình"** và công tắc `Bật gửi email tự động khi duyệt/từ chối` theo từng `Tenant`. |
| **4. Kiểm thử** | Unit test mock transporter + Test thật với 1 email thử nghiệm | Xác nhận: (a) nhận đúng email cho cả 2 nhánh `APPROVE` và `REJECT`; (b) khi cố tình điền sai `EMAIL_PASS`, nút Duyệt vẫn thành công bình thường và ghi `EMAIL_FAILED`. |
