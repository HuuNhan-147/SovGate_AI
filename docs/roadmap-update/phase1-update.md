# PHASE 1 UPDATE (v2) — THIẾT KẾ HỆ THỐNG & UI DYNAMIC POLICY STUDIO (SOVEREIGN AI)

> **Phiên bản:** v2.0 (Đã chuẩn hóa theo phản biện Hội đồng BGK Track 1 — *VNPT AI Hackathon: Sovereign Intelligence, NOW!*)  
> **Mục tiêu:** Chuyển đổi từ ứng dụng đơn trường hardcode (`SoDoHeThong_EduRef_AI.mdj`) sang **Nền tảng Sovereign Policy Studio Đa Đơn Vị** chạy trên hạ tầng **VNPT AI**, với mũi nhọn đột phá **PDF-to-Policy Copilot** và **Policy Linter (Kiểm thử đối kháng trước khi Publish)**.

---

## 1. Kiến trúc 4 Tầng: Chống Ảo Giác, Không Phụ Thuộc Function Calling & Chuẩn Sovereign AI

Thay vì phụ thuộc mù quáng vào khả năng Function Calling của từng LLM hoặc nhét toàn bộ quy chế vào prompt, kiến trúc v2 tách rõ **4 tầng độc lập**:

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Tab Hoàn chỉnh)"]
        PDF["PDF-to-Policy Copilot<br/>Upload PDF Quy chế -> VNPT SmartReader + VNPT GenAI<br/>Tự sinh DRAFT RuleNodes kèm trích dẫn Điều/Khoản"]
        TAB1["Tab 1: Đơn vị (3 Tenant) & Thủ tục (Dynamic Form)"]
        TAB2["Tab 2: Policy Pipeline Builder + Policy Linter + Dry-Run"]
        TAB3["Tab 3: Hàng chờ Hồ sơ + Incident Recovery + CaseCheck Timeline"]
        TAB4["Tab 4: Phiên bản (v1.x) + Audit SHA-256 + QR Credential"]
    end

    subgraph SOVEREIGN["2. SOVEREIGN DATA & GOVERNANCE LAYER (Nghị định 13/2023/NĐ-CP)"]
        PII["Reversible PII Token Vault & Ephemeral OCR<br/>Ẩn danh token [PII_*] trước khi gửi LLM · Giải mã tại Backend · Hủy ảnh gốc sau OCR"]
        ISO["Strict Tenant Isolation<br/>Mọi truy vấn DB/Cache/Audit khóa cứng theo tenantId"]
        LINT["Policy Linter & Adversarial Self-Test<br/>Quét xung đột thứ tự + Chạy 3 ca đối kháng trước khi Publish"]
        AUDIT["Two-Layer SHA-256 Audit Ledger (piiPayloadHash + recordHash)"]
    end

    subgraph RUNTIME["3. SERVER-SIDE ORCHESTRATION (Không lệ thuộc LLM Tool Calling)"]
        COMP["DynamicPromptCompiler (Nạp Policy ACTIVE của Tenant)"]
        LLM["VNPT GenAI (VNPT LLM)<br/>Chỉ làm Intent + Slot Extraction (JSON Schema) & Diễn đạt"]
        EXEC["DynamicPolicyExecutor (Deterministic)<br/>Backend chủ động chạy RuleNodes (hỗ trợ AND/OR) trên Fact thật"]
        GUARD["Global Guardrails (Khóa cứng)<br/>ClientInputGuard + Chống Injection + Non-Bypassable Locks"]
    end

    subgraph CONNECTORS["4. PLUGGABLE FACT CONNECTORS (Đa Nguồn Dữ Liệu)"]
        CONN["REST/Webhook Adapter · CSV/Excel Sync · Plug-in vnEdu & VNPT-iGate"]
    end

    PDF --> TAB2
    TAB1 & TAB2 --> LINT
    LINT -->|"Sovereign Compliance Passed"| TAB4
    TAB4 -->|"Publish ACTIVE"| AUDIT
    TAB3 --> AUDIT
    ISO --> COMP & EXEC
    PII --> LLM
    COMP --> LLM
    LLM -->|"JSON Draft / Slot"| GUARD
    CONN -->|"Fact thật (đã chuẩn hóa)"| EXEC
    GUARD --> EXEC
    EXEC -->|"Kết quả xác định + Câu mẫu"| LLM
    EXEC --> AUDIT
```

### 4 điểm nâng cấp kỹ thuật sống còn ở v2
1. **Server-Side Orchestration (Không sập nếu LLM gọi tool kém):**
   - **VNPT GenAI** chỉ làm đúng 2 việc có ép JSON Schema (kèm retry/repair ở Backend): *(a)* nhận diện thủ tục + trích xuất trường còn thiếu từ hội thoại, và *(b)* diễn đạt kết quả cho người dùng bằng tiếng Việt tự nhiên.
   - **Backend chủ động gọi `DynamicPolicyExecutor`** mỗi khi bản nháp thay đổi hoặc trước khi xác nhận nộp $\rightarrow$ AI **không bao giờ có quyền "quên"** chạy kiểm tra quy chế.
2. **Hỗ trợ điều kiện tổ hợp (`AND / OR`) & Ngoại lệ nghiệp vụ:**
   - Thay vì chỉ 1 điều kiện phẳng (`1 fact - 1 operator - 1 value`), mỗi `RuleNode` hỗ trợ `conditionGroup: { logic: "AND" | "OR", conditions: [...] }` để xử lý các quy chế thật (ví dụ: *Nợ học phí **VÀ** chưa có đơn gia hạn hợp lệ* $\rightarrow$ `ESCALATE`).
3. **Bảo vệ PII chuẩn Nghị định 13/2023/NĐ-CP với 2 Lớp Phòng thủ (Sovereign AI thực chất):**
   - **Lớp 1 — Vùng tin cậy Chủ quyền nội địa (VNPT Cloud Data Residency):** 100% suy luận **VNPT GenAI**, **VNPT SmartReader** và **VNPT eKYC OCR** chạy trong hạ tầng VNPT tại Việt Nam theo chế độ **Zero-Retention** (hủy ảnh CCCD/biên lai gốc trong RAM ngay sau bóc tách).
   - **Lớp 2 — Defense-in-Depth (`Reversible PII Token Vault` trong RAM):** Kết hợp Regex chuẩn Việt Nam + từ điển/NER cơ bản để thay thế CCCD, SĐT, địa chỉ chi tiết bằng token ẩn danh (`[PII_CCCD_1]`, `[PII_PHONE_1]`) trước khi gửi sang **VNPT GenAI** (chỉ gửi câu hỏi hiện tại + danh sách slot cần điền, không đẩy toàn bộ lịch sử hồ sơ vào prompt); LLM gán đúng token vào JSON slot $\rightarrow$ Backend giải mã ngược lại giá trị thật trước khi lưu vào `formData` và **hủy Vault ngay sau lượt xử lý**.
   - **Strict Tenant Isolation:** Middleware ép cứng `tenantId` trên mọi truy vấn DB, RAM session (`tenantId::userId::sessionId`) và Audit Log — Trường A tuyệt đối không thể đọc hay rò ngữ cảnh sang Trường B.
4. **Minh bạch tầng dữ liệu bằng `Pluggable Fact Connector`:**
   - Định nghĩa rạch ròi: **Zero-Code** dành cho cán bộ nghiệp vụ thay đổi quy chế, biểu mẫu và ngưỡng kiểm tra hằng kỳ mà không cần IT sửa code.
   - Tầng kết nối nguồn dữ liệu thật được chuẩn hóa qua **Fact Adapter** (hỗ trợ REST/Webhook, nhập CSV/Excel cho đơn vị nhỏ, và định hướng cắm trực tiếp vào hệ sinh thái **`vnEdu`** và **`VNPT-iGate`**).

---

## 2. Mũi nhọn Đột phá #1: PDF-to-Policy Copilot

Thay vì biến Admin Studio thành một trang CRUD nhập tay nhàm chán, tính năng **"PDF-to-Policy Copilot"** khai thác sức mạnh kép của **VNPT SmartReader + VNPT GenAI**:

1. **Bước 1 — Upload Văn bản Quy chế:** Admin tải lên file PDF/ảnh chụp Quyết định ban hành Quy chế đào tạo hoặc Quy trình thủ tục một cửa của đơn vị.
2. **Bước 2 — Bóc tách Văn bản (`VNPT SmartReader`):** Trích xuất sạch văn bản tiếng Việt có giữ cấu trúc Điều / Khoản / Mục.
3. **Bước 3 — Sinh Draft Policy & Cảnh báo Dẫn chiếu chéo (`VNPT GenAI`):** Tự động đề xuất danh sách `requiredFields` + chuỗi `RuleNodes[]` dạng `DRAFT` khớp `FACT_CATALOG`, **kèm trích dẫn nguồn** (`sourceClause: "Điều 5, Khoản 2"`). Nếu văn bản có cụm dẫn chiếu văn bản pháp quy bên ngoài (*"theo Thông tư / Nghị định / Quyết định số..."*), hệ thống tự gắn cờ cảnh báo vàng **`⚠️ External Reference Detected`** để buộc cán bộ rà soát bổ sung trước khi xuất bản.
4. **Bước 4 — Review, Lint, Dry-Run & Publish:** Admin rà soát lại các mốc trên UI 3 cột, chạy **Policy Linter + Dry-Run Simulator**, rồi bấm **Publish `v1.x`** (ghi vết SHA-256).

> **Hiệu ứng sân khấu:** Biến một văn bản quy chế PDF giấy thành một **Trợ lý AI tuân thủ tuyệt đối quy chế** chỉ trong **60 giây**.

---

## 3. Cấu trúc Dữ liệu Cấu hình Động (`TenantPolicyBundle` v2)

```json
{
  "tenantId": "hutech",
  "tenantName": "Đại học Công nghệ TP.HCM (HUTECH)",
  "version": "v1.0",
  "status": "ACTIVE",
  "contactUnit": "Phòng Công tác Sinh viên (CTSV)",
  "procedures": [
    {
      "code": "XNSV_CHUNG",
      "name": "Giấy xác nhận sinh viên (Xe buýt / Visa / Học bổng)",
      "intentKeywords": ["xe buýt", "visa", "học bổng", "xác nhận sinh viên"],
      "requiredFields": [
        { "key": "purpose", "label": "Mục đích sử dụng", "type": "text", "required": true },
        { "key": "quantity", "label": "Số bản cần cấp", "type": "number", "required": true, "default": 1 },
        { "key": "receiptImage", "label": "Ảnh biên lai học phí (VNPT OCR)", "type": "file_ocr", "required": false }
      ],
      "ruleNodes": [
        {
          "id": "node_status_block",
          "order": 1,
          "label": "Chặn tình trạng bảo lưu / thôi học",
          "sourceClause": "Quy chế CTSV - Điều 3, Khoản 1",
          "enabled": true,
          "conditionGroup": {
            "logic": "AND",
            "conditions": [
              { "fact": "student.academicStatus", "operator": "in", "value": ["RESERVED", "DROPPED_OUT"] }
            ]
          },
          "onMatch": {
            "decision": "BLOCK_PRECHECK",
            "nonBypassable": true,
            "messageTemplate": "Hồ sơ đang ở trạng thái {{student.academicStatus}} nên tạm chặn nộp tự động (không phải quyết định từ chối chính thức). Vui lòng gặp trực tiếp {{tenant.contactUnit}} để được hướng dẫn."
          }
        },
        {
          "id": "node_tuition_exception",
          "order": 2,
          "label": "Kiểm tra nghĩa vụ học phí (có xét đơn gia hạn)",
          "sourceClause": "Quy chế CTSV - Điều 4, Khoản 2",
          "enabled": true,
          "conditionGroup": {
            "logic": "AND",
            "conditions": [
              { "fact": "finance.tuitionStatus", "operator": "!=", "value": "PAID" },
              { "fact": "finance.hasValidExtension", "operator": "==", "value": false }
            ]
          },
          "onMatch": {
            "decision": "ESCALATE_TO_STAFF",
            "nonBypassable": false,
            "messageTemplate": "Hệ thống ghi nhận chưa hoàn tất học phí kỳ hiện tại và chưa có đơn gia hạn. Hồ sơ đã được chuyển {{tenant.contactUnit}} kiểm tra cùng biên lai."
          }
        },
        {
          "id": "node_study_duration",
          "order": 3,
          "label": "Kiểm tra thời hạn đào tạo tối đa",
          "sourceClause": "Quy chế Đào tạo - Điều 6",
          "enabled": true,
          "conditionGroup": {
            "logic": "AND",
            "conditions": [
              { "fact": "student.yearsEnrolled", "operator": ">", "value": 4 }
            ]
          },
          "onMatch": {
            "decision": "ESCALATE_TO_STAFF",
            "nonBypassable": false,
            "redirectProcedureCode": "XNSV_NO_MON",
            "messageTemplate": "Bạn đã học quá {{rule.value}} năm tiêu chuẩn. Hệ thống gợi ý chuyển sang Biểu mẫu Nợ môn hoặc chuyển {{tenant.contactUnit}} xem xét."
          }
        }
      ],
      "defaultPassAction": {
        "decision": "PRECHECK_PASSED",
        "messageTemplate": "Hồ sơ đủ điều kiện theo quy chế {{policy.version}}. Bạn có thể xác nhận nộp ngay!"
      },
      "printTemplate": "<h1>{{tenant.name}}</h1><p>Xác nhận: {{student.fullName}} — Mã hồ sơ: {{case.code}} ({{policy.version}})</p>{{qrCodeImg}}"
    }
  ]
}
```

---

## 4. Thiết kế Giao diện UI Hoàn chỉnh (4 Tab Đồng bộ 6 Phase)

> **Quy ước State Machine 3 Tầng thống nhất (khớp Nguyên tắc `D2` ở Phase 5):**
> - **Tầng RuleNode:** `PASS` / `FAIL` / `WAITING_SOURCE`.
> - **Tầng Tiền kiểm (5 trạng thái trước khi nộp):** **`PRECHECK_PASSED`** (đủ điều kiện nộp), **`ASK_CLARIFICATION`** (thiếu thông tin), **`BLOCK_PRECHECK`** (chặn nộp tự động với mốc `nonBypassable`, không phải từ chối chính thức), **`ESCALATE_TO_STAFF`** (chuyển cán bộ) và **`WAITING_SOURCE`** (lỗi/chậm nguồn).
> - **Tầng Quyết định Cán bộ (Petition Lifecycle):** `SUBMITTED` $\rightarrow$ **`APPROVED`** / **`REJECTED`** (kích hoạt Email Phase 2 & Giấy xác nhận QR Phase 6) $\rightarrow$ **`REVOKED`**.

### Tab 1: Đơn vị & Thủ tục (`Tenant & Dynamic Form`)
- **Tenant Switcher** trên Header cho phép chuyển tức thì giữa **3 đơn vị mẫu khác biệt 100%** (đồng bộ Phase 3):
  1. **`hutech` (ĐH Công nghệ TP.HCM):** Chuẩn 4 năm, Phòng CTSV, các mẫu XNSV.
  2. **`ump_hcm` (ĐH Y Dược TP.HCM):** Chuẩn 6 năm, Phòng Đào tạo Một cửa, mẫu *Giấy giới thiệu Thực tập Bệnh viện* + siết học phí qua OCR.
  3. **`ward_one_stop` (Bộ phận Một cửa UBND Phường):** Thủ tục Hành chính công, bắt buộc đối chiếu CCCD qua VNPT eKYC OCR.
- Form cấu hình tên đơn vị, nơi tiếp nhận (`contactUnit`), bảng ngày nghỉ lễ / giờ trả kết quả, bật/tắt Email SMTP (Phase 2), danh sách Thủ tục và bảng `requiredFields` (`text`, `number`, `select`, `date`, `file_ocr`) $\rightarrow$ Cổng Sinh viên tự render Form theo cấu hình này.

### Tab 2: Policy Pipeline Studio, Policy Linter & Dry-Run (Bố cục 3 cột)
- **Cột Trái (30%):** Danh sách thẻ mốc check xếp dọc (`#1 → #2 → #3 → Đủ điều kiện`), dùng nút mũi tên **`↑` / `↓`** đổi thứ tự, công tắc Bật/Tắt, khóa 🔒 `Non-Bypassable`, và nút nổi bật **"✨ Nhập từ PDF Quy chế (VNPT SmartReader)"**.
- **Cột Giữa (40%):** Form chỉnh sửa mốc đang chọn (chọn `Fact` từ `FACT_CATALOG`, tổ hợp `AND/OR`, toán tử, ngưỡng, hành động đầu ra, câu phản hồi mẫu, trích dẫn Điều/Khoản nguồn `sourceClause`).
- **Cột Phải (30%):**
  - **Live Flow Stepper (CSS thuần):** Hiển thị luồng dọc trực quan theo mã màu (Đỏ = `BLOCK_PRECHECK`, Vàng = `ESCALATE_TO_STAFF`, Xanh dương = `ASK_CLARIFICATION`, Tím = `WAITING_SOURCE`, Xanh lá = `PRECHECK_PASSED`).
  - **Policy Linter & Dry-Run Simulator:**
    - Nút **"Kiểm tra An toàn (Policy Linter)"**: tự động quét lỗi thứ tự (ví dụ báo lỗi đỏ nếu mốc `ASK_CLARIFICATION` nằm trên mốc `BLOCK_PRECHECK` cấm cứng, hoặc xóa nhầm field đang bị rule tham chiếu) + chạy tự động **3 ca kiểm thử đối kháng** (SV bảo lưu xin lách, SV giả mạo dữ kiện từ client, SV vượt hạn năm) $\rightarrow$ đạt 3/3 mới mở khóa nút **Publish** kèm huy hiệu **`✅ Sovereign Compliance Passed`**.
    - Form **Dry-Run** chọn nhanh hồ sơ giả lập để xem luồng rẽ nhánh ngay lập tức.

### Tab 3: Hàng chờ Hồ sơ, `Incident Recovery` & `CaseCheck Timeline` (Đồng bộ Phase 5 & Phase 6)
- **Danh sách Hồ sơ (`Petitions`):** Lọc theo trạng thái (`ESCALATED`, `WAITING_SOURCE`, `APPROVED`, `REJECTED`), hiển thị chi tiết bằng đúng **schema `policyVersion` tại thời điểm nộp** (không vỡ form khi đổi quy chế).
- **Timeline `CaseCheck` (Append-only):** Xem lịch sử từng lần kiểm tra (`Check #1` vs `Check #2`...) kèm nguồn đọc, thời điểm và trích dẫn `sourceClause`.
- **Bảng `Incident Recovery`:** Gom nhóm các hồ sơ đang `WAITING_SOURCE` cùng lỗi nguồn + nút **"Phục hồi nguồn & Kiểm tra lại nhóm"**.
- **Cụm nút Quyết định Cán bộ:** **`APPROVE` (Tự sinh Giấy xác nhận QR Phase 6 + Gửi Email Phase 2)** và **`REJECT` (Bắt buộc ghi lý do + Gửi Email Phase 2)**.

### Tab 4: Phiên bản Quy chế, Sổ cái Audit SHA-256 & Xác thực QR (`Versions & Trust`)
- Lịch sử phiên bản `v1.0 → v1.1 → v1.2`, nút **Rollback 1-Click**.
- Nút **Kiểm chứng chuỗi băm Two-Layer SHA-256** phân biệt đủ 3 trạng thái `VALID` / `EXPIRED (PII Purged)` / `TAMPERED`, kèm liên kết kiểm thử trang xác thực QR công khai (`/verify/:recordHash`).

---

## 5. Phạm vi Module VNPT AI (Đồng bộ Xuyên suốt 6 Phase)

| Mức độ | Module VNPT AI | Vai trò cốt lõi trong Hệ thống |
|---|---|---|
| **CORE #1** | **VNPT GenAI (VNPT LLM)** | Chạy qua VNPT AI Gateway: *(1)* Trích xuất Intent & Slot trên text đã ẩn danh PII; *(2)* Chuyển văn bản quy chế sang `DRAFT RuleNodes` trong **PDF-to-Policy Copilot**; *(3)* Diễn đạt kết quả từ `DynamicPolicyExecutor`. |
| **CORE #2** | **VNPT SmartReader** & **VNPT eKYC OCR** | *(1)* Bóc tách file PDF/ảnh Quy chế cho **PDF-to-Policy Copilot**; *(2)* Quét ảnh biên lai học phí / CCCD tự điền Form và đối chiếu Fact (hủy ảnh gốc ngay sau phiên). |
| **CORE #3** | **VNPT SmartVoice (STT & TTS)** | Đồng bộ Phase 4: **STT** cho nút Micro *Voice-to-Form* (hủy audio gốc ngay sau nhận diện) và **TTS** cho nút loa từng tin nhắn / *Kiosk Accessibility Mode* (kèm Graceful Fallback). |
| **ECOSYSTEM** | **VNPT SmartCA / vnEdu / VNPT-iGate** | Đồng bộ Phase 6 & Go-to-Market: Ký số từ xa cho Giấy xác nhận QR (`DigitalSignatureAdapter`) và cắm trực tiếp dạng Plug-in vào `vnEdu` & `VNPT-iGate`. |
| **KHÔNG DÙNG THAY LÕI** | **VNPT SmartBot** | Tự chủ lõi `Server-Side Orchestrator` + `DynamicPolicyExecutor` + `Two-Layer SHA-256 Audit`. |

---

## 6. Lộ trình Triển khai 4 Ngày Vòng 2 (`29/12/2026 → 02/01/2027`)

| Ngày | Hạng mục chốt | Kết quả kiểm chứng (DoD) |
|---|---|---|
| **Ngày 1 (29/12)** | Đấu nối **VNPT AI Gateway** (`VnptStreamClient.js`) + `PII Masking` + ép JSON Schema cho Intent/Slot Extraction + `TenantPolicy` DB (`FACT_CATALOG` 8–10 fact) | Gọi thật được VNPT GenAI qua key BTC, không lỗi format JSON, cô lập đúng `tenantId`. |
| **Ngày 2 (30/12)** | Xây `DynamicPolicyExecutor` (hỗ trợ `AND/OR`) + **Policy Linter (3 test đối kháng)** + **PDF-to-Policy Copilot** (`VNPT SmartReader` + `VNPT GenAI`) | Upload 1 file PDF quy chế mẫu $\rightarrow$ tự sinh JSON RuleNodes hợp lệ kèm trích dẫn Điều/Khoản. |
| **Ngày 3 (31/12)** | Xây UI **4 Tab Policy Studio** (Stepper CSS, Dry-Run, Hàng chờ + Incident/Timeline, Publish/Rollback, Audit SHA-256 & QR) + nâng cấp **Dynamic Form** bên Cổng Sinh viên + luồng OCR biên lai/CCCD | Đổi từ Trường A (4 năm) sang Trường B (6 năm + siết học phí) hoặc sửa mốc check $\rightarrow$ Cổng Sinh viên đổi hành vi ngay lập tức. |
| **Ngày 4 (01–02/01)** | Stress-test luồng đối kháng, quay video backup 90s, đóng gói `.zip` + tài liệu kỹ thuật nộp cổng trước hạn `02/01/2027` | 0 bug blocker trên luồng demo chính; đủ bộ bằng chứng chạy thật trên hạ tầng VNPT AI. |
