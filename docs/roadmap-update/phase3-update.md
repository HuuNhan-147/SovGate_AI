# PHASE 3 UPDATE — KIẾN TRÚC MULTI-TENANT & DYNAMIC FORM (GỠ BỎ HOÀN TOÀN HARDCODE HUTECH)

> **Mục tiêu:** Chuyển đổi triệt để `EDUREF_AI` từ một ứng dụng đóng cứng 5 biểu mẫu của HUTECH sang **Nền tảng Multi-Tenant (Đa Trường / Đa Đơn Vị Hành Chính)** — nơi mỗi đơn vị tự định nghĩa **bộ biểu mẫu, trường dữ liệu, địa điểm tiếp nhận, gợi ý chat và quy chế hoàn toàn riêng biệt**, còn HUTECH chỉ là **1 bản ghi dữ liệu mẫu (`tenantId: "hutech"`)**.

---

## 1. Kiểm kê các điểm Hardcode HUTECH cần gỡ bỏ trong `EDUREF_AI`

Qua rà soát trực tiếp mã nguồn hiện tại, các điểm đóng cứng cần thay thế gồm:

| Tầng | File hiện tại đang Hardcode | Vấn đề chí mạng khi mở rộng sang trường khác | Hướng thay thế Multi-Tenant |
|---|---|---|---|
| **Backend** | `backend/services/PetitionFields.js` | Import cứng `HUTECH_FORMS`, đóng cứng 2 cơ sở HUTECH (`Sai Gon A-01.01`, `Thu Duc E1-01.05`), đóng cứng `DEFAULT_PURPOSES` và khóa `cleanDraftInput()` theo mảng tĩnh `FIELD_KEYS` $\rightarrow$ **trường mới của đơn vị khác bị lọc bỏ mất!** | Đổi sang `cleanDynamicDraftInput(input, procedureSchema)` validate động theo `procedure.requiredFields` của `tenantId` hiện tại. |
| **Backend** | `backend/services/StudentConfirmationDecisionService.js` | Hardcode 5 mã biểu mẫu & nhánh `if/else` quy chế HUTECH. | Thay bằng `DynamicPolicyExecutor` đọc `TenantPolicyVersion` (`ACTIVE`) của từng `tenantId`. |
| **Backend** | `backend/modules/ai-agent/core/PromptEngine.js` & `WorkflowPromptEngine.js` | Nhét cứng tên 5 biểu mẫu & quy chế HUTECH vào System Prompt. | Thay bằng `DynamicPromptCompiler` biên dịch prompt động từ `TenantPolicyBundle` của `tenantId`. |
| **Frontend** | `frontend/src/config/confirmationForms.js` & `chatSuggestions.js` | Fix cứng danh sách biểu mẫu, nhãn trường và câu hỏi gợi ý HUTECH. | Nạp động qua `GET /api/tenants/:slug/active-policy` khi vào cổng hoặc chuyển Tenant. |
| **Frontend** | `frontend/src/config/displayText.js`, `WelcomeOnboardingModal.jsx`, `CustomProfileModal.jsx` | Hardcode tên trường, phòng CTSV, cơ sở nhận giấy HUTECH. | Đọc từ `tenant.branding` (`tenantName`, `contactUnit`, `campuses[]`). |

---

## 2. Thiết kế Cơ sở Dữ liệu & Cô lập Multi-Tenant (Chuẩn Nghị định 13)

Mọi bảng dữ liệu nghiệp vụ đều bắt buộc mang khóa `tenantId` và được ép kiểm tra ngay từ **Tenant Middleware** (không bao giờ tin `tenantId` do client gửi lậu trong body khi đã đăng nhập):

```mermaid
erDiagram
    TENANT ||--o{ TENANT_POLICY_VERSION : "owns versions"
    TENANT ||--o{ PETITION : "isolates cases"
    TENANT ||--o{ INCIDENT : "groups source outages"
    TENANT ||--o{ AUDIT_LOG : "isolates ledger"
    PETITION ||--o{ CASE_CHECK : "append-only history"
    INCIDENT ||--o{ PETITION : "tracks affected cases"
    PETITION ||--o| DIGITAL_CREDENTIAL : "issues QR credential"
    AUDIT_LOG ||--o| PII_RETENTION_STORE : "separates purgable PII"

    TENANT {
        string id PK
        string slug UK "hutech | ump_hcm | ward_one_stop"
        string name
        string domainType "UNIVERSITY | PUBLIC_ADMIN"
        string contactUnit "Phong CTSV | Bo phan Mot cua"
        jsonb campuses
        jsonb notificationConfig
    }

    TENANT_POLICY_VERSION {
        string id PK
        string tenantId FK
        string version "v1.0, v1.1..."
        string status "DRAFT | ACTIVE | ARCHIVED"
        jsonb bundleJson "procedures[], requiredFields[], ruleNodes[], printTemplate"
        string auditHash
    }

    PETITION {
        string id PK
        string tenantId FK
        string procedureCode
        string policyVersion "Version pinning"
        jsonb formData "Du lieu dong theo requiredFields"
        string status "SUBMITTED | WAITING_SOURCE | APPROVED | REJECTED | REVOKED"
    }

    CASE_CHECK {
        string id PK
        string petitionId FK
        int checkIndex
        string policyVersion
        string factSource
        jsonb evaluatedNodes
        string resultDecision
    }

    INCIDENT {
        string id PK
        string tenantId FK
        string sourceKey
        string status "OPEN | RESOLVED"
        int affectedCount
    }

    DIGITAL_CREDENTIAL {
        string id PK
        string petitionId FK
        string recordHash UK
        string displayNameMasked
        string subjectMatchHash
        string status "ACTIVE | REVOKED"
    }

    PII_RETENTION_STORE {
        string id PK
        string auditLogId FK
        jsonb piiPayload "Xoa khi het han Nghi dinh 13"
        string randomSalt "Xoa cung piiPayload"
        string retentionStatus "ACTIVE | PURGED_BY_POLICY"
    }
```

### Quy tắc Cô lập 3 Lớp (Strict Tenant Isolation)
1. **Database Layer:** Mọi truy vấn `findMany / findUnique / update` trên `Petition`, `PetitionDraft`, `TenantPolicyVersion`, `AuditLog` bắt buộc đi kèm điều kiện `where: { tenantId: req.tenantId }`.
2. **Memory Layer (RAM Chat):** Khóa phiên hội thoại đổi sang dạng 3 phần:
   ```text
   ${tenantId}::${userId}::${sessionId}
   ```
   $\rightarrow$ Tuyệt đối không thể rò rỉ ngữ cảnh chat giữa 2 đơn vị dù trùng mã sinh viên hay sessionId.
3. **Audit Layer (SHA-256):** Mỗi `Tenant` duy trì chuỗi băm `previousHash` độc lập gắn `tenantId` + `policyVersion` để mỗi trường tự kiểm chứng toàn vẹn dữ liệu của riêng mình mà không đụng tới dữ liệu trường khác.

---

## 3. Cơ chế Dynamic Form & Dynamic Input Validation

### 3.1. Schema trường dữ liệu động (`requiredFields[]`)
Mỗi thủ tục trong `TenantPolicyBundle` tự định nghĩa các trường cần thu thập:

```json
[
  { "key": "hospitalName", "label": "Tên bệnh viện thực tập", "type": "text", "required": true },
  { "key": "clinicalBatch", "label": "Đợt thực tập lâm sàng", "type": "select", "options": ["Đợt 1 (HK1)", "Đợt 2 (HK2)"], "required": true },
  { "key": "startDate", "label": "Ngày bắt đầu", "type": "date", "required": true },
  { "key": "tuitionReceipt", "label": "Ảnh biên lai học phí (VNPT OCR)", "type": "file_ocr", "required": true }
]
```

### 3.2. Validate động ở Backend (`cleanDynamicDraftInput`)
- Thay thế `FIELD_KEYS` cố định bằng hàm đọc danh sách `key` hợp lệ trực tiếp từ `procedure.requiredFields` của bản `ACTIVE` thuộc `tenantId` hiện tại.
- Ép kiểu dữ liệu an toàn theo `field.type` (`text`, `number`, `select` phải nằm trong `options`, `date`, `file_ocr` chỉ nhận metadata đã bóc tách — hủy ảnh gốc sau OCR), cắt độ dài tối đa 2.000 ký tự và tước bỏ mọi khóa lạ ngoài schema (giữ nguyên chuẩn bảo mật của `ClientInputGuard`).

### 3.3. Render động ở Frontend (`<DynamicProcedureForm />`) & Bảo toàn Hồ sơ cũ theo `policyVersion`
- Cổng Sinh viên không còn file cấu hình cứng `confirmationForms.js`; khi người dùng chọn (hoặc AI nhận diện) 1 thủ tục, giao diện tự động render toàn bộ ô nhập liệu từ `procedure.requiredFields`.
- Khi Admin thêm 1 trường mới ở **Tab 1 Policy Studio** và bấm **Publish**, sinh viên F5 (hoặc nhận sự kiện cập nhật) là thấy ngay ô nhập mới xuất hiện trên Form và AI tự động hỏi thêm đúng trường đó!
- **Chống vỡ Form với hồ sơ cũ (Immutable Schema Rendering):** Mỗi hồ sơ `Petition` đã nộp lưu kèm `policyVersion` + `formData` (JSONB). Khi cán bộ mở xem lại hồ sơ cũ ở Tab 3, giao diện luôn nạp schema `requiredFields` từ đúng bản **`ARCHIVED` của `policyVersion` tại thời điểm nộp** — tuyệt đối không dùng schema `ACTIVE` mới để render hồ sơ cũ, đảm bảo dù Admin có thêm/xóa trường thì lịch sử hồ sơ cũ vẫn hiển thị nguyên vẹn 100%.

---

## 4. Bộ 3 Đơn vị Mẫu chứng minh Multi-Tenant 100% khác biệt (Dùng cho Demo)

Để BGK VNPT AI thấy rõ sản phẩm **không hề hardcode cho HUTECH**, hệ thống seed sẵn **3 Tenant** có biểu mẫu, trường nhập và quy chế hoàn toàn khác nhau chạy trên cùng 1 codebase:

| Tenant Slug | Tên Đơn vị | Thủ tục tiêu biểu (Khác hẳn nhau) | Trường dữ liệu riêng | Mốc Check đặc thù |
|---|---|---|---|---|
| `hutech` | ĐH Công nghệ TP.HCM (HUTECH) | Giấy xác nhận SV (Xe buýt / Visa / Vay vốn / Nợ môn) | `purpose`, `pickupCampus` (Sài Gòn / Thủ Đức), `debtCourses` | Bảo lưu/thôi học (Cấm cứng), Quá **4 năm**, Chưa có TKB, Trùng mẫu. |
| `ump_hcm` | ĐH Y Dược TP.HCM (Mẫu Demo) | **Giấy giới thiệu Thực tập Lâm sàng Bệnh viện** | `hospitalName`, `clinicalDepartment`, `clinicalBatch`, `tuitionReceipt` (VNPT OCR) | Thời hạn đào tạo **6 năm**, Bắt buộc đóng đủ **100% học phí** (trừ khi có đơn gia hạn `AND`), Phòng Đào tạo tiếp nhận. |
| `ward_one_stop` | Bộ phận Một cửa UBND Phường (Mẫu Hành chính công) | **Giấy xác nhận tình trạng hồ sơ / Bổ sung thủ tục cư trú** | `cccdNumber` (VNPT eKYC OCR), `permanentAddress`, `wardZone`, `urgencyReason` | Bắt buộc khớp địa chỉ thường trú từ OCR CCCD, chuyển cán bộ Tư pháp – Hộ tịch nếu thiếu giấy tờ gốc. |

---

## 5. Checklist Kiểm thử Bắt buộc cho Phase 3

- [ ] **Dynamic Form Test:** Tạo 1 thủ tục hoàn toàn mới có trường `customFieldA` trên UI Admin $\rightarrow$ Publish $\rightarrow$ Cổng Sinh viên hiển thị đúng ô `customFieldA`, lưu draft thành công và không bị `cleanDynamicDraftInput` lọc mất.
- [ ] **AI Zero-Hardcode Test:** Chuyển sang `ump_hcm`, gõ *"Em muốn xin giấy đi thực tập bệnh viện Chợ Rẫy đợt 1"* $\rightarrow$ VNPT GenAI nhận đúng thủ tục mới và hỏi đúng các trường `clinicalDepartment` / `tuitionReceipt` mà không hề nhắc nhở chữ "HUTECH" hay "Phòng CTSV".
- [ ] **Cross-Tenant Security Test:** Đăng nhập user thuộc `hutech`, cố gọi API lấy `Petition` hoặc `AuditLog` thuộc `ump_hcm` $\rightarrow$ Backend chặn `403 / 404` và ghi nhận log cảnh báo bảo mật.
- [ ] **Zero-Code Audit:** Grep toàn bộ thư mục `backend/services` và `frontend/src` (ngoài file `seedTenants.js`) xác nhận không còn hằng số hardcode tên trường hay tên biểu mẫu HUTECH.
