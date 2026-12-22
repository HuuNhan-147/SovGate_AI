# PHASE 6 UPDATE — SOVEREIGN DIGITAL CREDENTIAL & QR AUDIT VERIFICATION (`VNPT SMARTCA READY`)

> **Mục tiêu:** Khép kín **mắt xích pháp lý cuối cùng** sau khi cán bộ bấm **Phê duyệt (`APPROVE`)**: tự động sinh **Giấy xác nhận số** theo mẫu động của từng `Tenant`, tích hợp **Mã QR xác thực công khai không lộ PII** trỏ thẳng về chuỗi băm Two-Layer SHA-256, và sẵn sàng cắm ký số từ xa **VNPT SmartCA** khi triển khai thực tế.

---

## 1. Bài toán & Giá trị Khép kín Vòng đời Số

Nếu chỉ dừng ở Phase 1–5, khâu tiếp nhận và tiền kiểm đã tự động hóa 100%, nhưng đầu ra vẫn phải hẹn sinh viên/người dân *"lên phòng nhận giấy ký tay đóng dấu"* — tạo nút thắt cổ chai ở cả trường đại học lẫn Bộ phận Một cửa.

**Phase 6** hoàn thiện mảnh ghép cuối cùng trong hệ sinh thái VNPT:

```mermaid
flowchart LR
    APP["Cán bộ bấm APPROVE<br/>(Tab 3 Admin Studio)"] --> AUDIT["Ghi Block Two-Layer SHA-256<br/>(nhận recordHash bất biến)"]
    AUDIT --> RENDER["Dynamic Document Renderer<br/>Render Giấy xác nhận từ procedure.printTemplate + formData"]
    RENDER --> SIGN["DigitalSignatureAdapter"]
    SIGN -->|"Demo MVP"| SEAL["Sandbox Digital Seal + QR Code<br/>(trỏ tới /verify/:recordHash)"]
    SIGN -->|"Production Sovereign"| SMARTCA["VNPT SmartCA (Ký số từ xa)<br/>Chứng thư số tổ chức hợp pháp"]
    SEAL & SMARTCA --> DELIVERY["Trả về Cổng Sinh viên + Gắn link vào Email (Phase 2)"]
    DELIVERY --> VERIFY["Bên thứ 3 (Ngân hàng / Bệnh viện / Đại sứ quán)<br/>Quét QR -> Xác thực Thật/Giả không lộ PII"]
```

---

## 2. Cơ chế Xác thực QR Công khai Không Lộ PII (Privacy-Preserving Verification)

Khi Ngân hàng, Bệnh viện thực tập hoặc Đại sứ quán quét mã QR in trên Giấy xác nhận số, trình duyệt mở trang công khai `GET /verify/:recordHash`:

### 2.1. Thông tin hiển thị công khai & Cơ chế `subjectMatchHash` khi Audit đã `EXPIRED`
- **Bộ 4 trạng thái chuẩn trên trang `/verify/:recordHash`:**
  - **`✅ VALID`:** Văn bản hợp lệ, chuỗi băm khớp và chưa bị thu hồi.
  - **`⚠️ REVOKED`:** Văn bản từng được cấp nhưng đã bị cán bộ thu hồi chính thức.
  - **`🚨 TAMPERED`:** Dữ liệu bị thay đổi trái phép hoặc lệch chuỗi băm / Anchored Checkpoint.
  - **`❌ NOT_FOUND`:** Mã `recordHash` không tồn tại trong hệ thống.
- **Bảo vệ PII tuyệt đối ngay cả sau khi xóa dữ liệu theo Nghị định 13 (`EXPIRED`):**
  - Bảng `DigitalCredential` **tuyệt đối không lưu PII thô** (không CCCD, không SĐT, không địa chỉ, không họ tên đầy đủ). Chỉ lưu:
    - `displayNameMasked` (VD: `N*** M*** A***`)
    - `subjectMatchHash = SHA256(normalizedFullName + "|" + caseCode + "|" + tenantSalt)`
  - Khi `piiPayload` gốc đã bị xóa theo hạn (`EXPIRED`), trang QR vẫn xác nhận **`✅ VALID (Đã ẩn danh PII theo Nghị định 13)`** và cho phép bên thứ 3 (Ngân hàng/Bệnh viện) nhập họ tên in trên giấy để đối chiếu **`Match / Not Match`** theo `subjectMatchHash` mà không hề lộ hay lưu trữ PII thô.
- **Thông tin công khai tối thiểu kèm theo:** Đơn vị cấp (`tenantName`, `contactUnit`), loại thủ tục (`procedureName`), mã hồ sơ (`caseCode`), phiên bản quy chế (`policyVersion`), thời điểm phê duyệt (`approvedAt`), trạng thái chữ ký số (`Sandbox Seal` / `VNPT SmartCA Verified`) và `recordHash`.

### 2.2. Luồng Thu hồi Văn bản (`Revoke`)
- Nếu phát hiện sai sót sau khi cấp, cán bộ có quyền bấm **Thu hồi (`REVOKE`)** tại Tab 3 (bắt buộc nhập lý do) $\rightarrow$ ghi thêm 1 block `CREDENTIAL_REVOKED` vào chuỗi Audit SHA-256.
- Ngay lập tức, mọi lượt quét QR cũ trên bản PDF đã tải về trước đó sẽ chuyển sang cảnh báo đỏ **`⚠️ VĂN BẢN ĐÃ BỊ THU HỒI`** kèm thời điểm thu hồi!

---

## 3. Kiến trúc `DigitalSignatureAdapter` (`VNPT SmartCA Ready`)

| Môi trường | Adapter kích hoạt | Hành vi kỹ thuật |
|---|---|---|
| **Demo MVP** | `SandboxSealAdapter` | Sinh bản xem trước & tải PDF Giấy xác nhận từ `procedure.printTemplate` (HTML/CSS Print-ready), nhúng con dấu xác thực điện tử Sandbox + mã QR động trỏ tới `/verify/:recordHash`. |
| **Production Sovereign** | `VnptSmartCaAdapter` | Gọi API **VNPT SmartCA** (ký số từ xa không cần USB Token) dùng chứng thư số của Hiệu trưởng / Lãnh đạo đơn vị để ký trực tiếp vào file PDF theo chuẩn PAdES/PKCS#7, lưu biên nhận ký số vào `AuditLog`. |

---

## 4. Hạng mục Triển khai Gọn

| Bước | Vị trí | Nội dung triển khai |
|---|---|---|
| **1. Print Template theo Tenant** | `TenantPolicyBundle` (`procedure.printTemplate`) | Mỗi thủ tục của từng `Tenant` có mẫu văn bản HTML/Markdown chứa biến động (`{{studentName}}`, `{{caseCode}}`, `{{formData.*}}`, `{{qrCodeDataUrl}}`). |
| **2. Credential & Verify API** | `backend/services/CredentialService.js` + `GET /api/verify/:recordHash` | Sinh QR Code (thư viện `qrcode`), lưu bản ghi `DigitalCredential` gắn `recordHash` + `status (ACTIVE/REVOKED)`; mở endpoint xác thực công khai không lộ PII. |
| **3. Trang Xem & Xác thực QR** | `frontend/src/pages/VerifyCredentialPage.jsx` + Modal xem Giấy xác nhận | Sinh viên xem/in Giấy xác nhận kèm mã QR ngay sau khi được duyệt; quét QR hoặc bấm link mở ngay trang kiểm chứng 4 trạng thái chuẩn `VALID` / `REVOKED` / `TAMPERED` / `NOT_FOUND` (kèm ô đối chiếu `subjectMatchHash`). |
| **4. Kiểm thử End-to-End** | Test toàn luồng Approve $\rightarrow$ QR $\rightarrow$ Revoke | Xác nhận: (a) Quét QR sau khi `APPROVE` báo `✅ HỢP LỆ` không lộ CCCD/SĐT; (b) Bấm `REVOKE` bên Admin $\rightarrow$ tải lại link QR lập tức báo `⚠️ ĐÃ THU HỒI`. |
