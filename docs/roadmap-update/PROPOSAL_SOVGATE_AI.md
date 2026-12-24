# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Nền tảng Chuyển hóa Văn bản Quy chế thành Trợ lý Tiền kiểm Thủ tục AI có Chủ quyền & Xác thực Số QR trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Lĩnh vực ứng dụng trọng điểm:** Giáo dục (`vnEdu`) & Hỗ trợ Tiền kiểm Một cửa Hành chính công (`VNPT-iGate`)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — chi tiết tại Mục 7.2)  
> **Trạng thái sản phẩm:** **MVP 7/7 Phase đã triển khai chạy thật** (Supabase PostgreSQL · 35/35 Unit & Security Tests PASS · Frontend Production Build 0 errors)  
> **Phiên bản tài liệu:** 2.2 — Bản Tiếng Việt (Kèm bản Tiếng Anh bắt buộc `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)  

---

## 1. Tóm tắt điều hành (Executive Summary)

> **Tuyên ngôn sản phẩm:** **SovGate AI** là nền tảng **AI Policy Engine & Digital Credential có chủ quyền**, giúp các **Trường Đại học/Cao đẳng** và **Bộ phận Một cửa Hành chính công** chuyển hóa văn bản quy chế PDF (lên tới **5.000 trang/file** qua `VNPT SmartReader`) thành **Trợ lý Tiền kiểm Thủ tục AI đa phương thức tuân thủ 100% quy chế**, **mô phỏng trước tác động chính sách (`Policy Time-Machine < 1 giây`) trước khi ký ban hành**, và **phát hành Giấy xác nhận số xác thực QR (`VNPT SmartCA Ready`) chỉ trong 60 giây** — chạy hoàn toàn trên hạ tầng **VNPT AI** tại Việt Nam và sẵn sàng cắm trực tiếp vào **`vnEdu`** và **`VNPT-iGate`**.

Trong làn sóng ứng dụng Trí tuệ nhân tạo vào Giáo dục và Hành chính công, các tổ chức đối mặt với 3 rào cản chết người: **(1)** Dùng LLM/RAG thuần túy dễ ảo giác, cắt thiếu điều khoản ngoại lệ và tự ý duyệt sai quy chế; **(2)** Quy chế mỗi trường/địa phương mỗi khác và thay đổi liên tục theo học kỳ, khiến phần mềm code cứng `if/else` không thể nhân rộng; **(3)** Đẩy dữ liệu nhạy cảm (CCCD, học phí, hồ sơ cư trú) lên API nước ngoài vi phạm nghiêm trọng yêu cầu chủ quyền dữ liệu và **Nghị định 13/2023/NĐ-CP**.

**SovGate AI** giải quyết tận gốc cả 3 rào cản bằng 4 trụ cột công nghệ đột phá:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Tải lên file PDF quy chế nhiều trang (tối đa **5.000 trang/file**) $\rightarrow$ tự động bóc tách và sinh chuỗi mốc kiểm tra (`RuleNodes` hỗ trợ tổ hợp `AND/OR`) kèm trích dẫn Điều/Khoản nguồn $\rightarrow$ chạy **Policy Time-Machine** mô phỏng tác động trên dữ liệu lịch sử đã ẩn danh (`< 1 giây`, Zero-PII) kèm **1-Click Chuyển tiếp An toàn** $\rightarrow$ vượt qua **Policy Linter (3 ca đối kháng)** rồi xuất bản trong 60 giây mà không cần IT sửa code.
2. **Sovereign Bounded Autonomy & Tuân thủ Nghị định 13/2023/NĐ-CP (Điều 2, Điều 9, Điều 16):** Tách biệt hoàn toàn **VNPT GenAI** (chỉ làm trích xuất ý định/slot trên văn bản đã ẩn danh qua **Reversible PII Token Vault** có nonce chống Prompt Injection) khỏi **Dynamic Policy Executor** (xác định 100% ở Backend); hủy ảnh OCR/audio gốc ngay sau bóc tách; cô lập dữ liệu 3 lớp theo `tenantCode`; áp dụng **Nguyên tắc D2** (*AI chỉ thực hiện tiền kiểm, quyết định phê duyệt/từ chối chính thức luôn thuộc về Cán bộ có thẩm quyền*).
3. **Human-in-the-Loop 5 Nhánh, Incident Recovery & Two-Layer Audit SHA-256:** Phân luồng minh bạch qua đúng **5 nhánh tiền kiểm** (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE` + **Incident Recovery** gom lỗi nguồn để không từ chối oan), lưu lịch sử kiểm tra bất biến (`Append-only CaseCheck`) và chuỗi băm 2 lớp **`sha256-jcs-salted-v1`** phân biệt rạch ròi **`VALID` / `EXPIRED (PII Purged)` / `TAMPERED`**.
4. **Khép kín Vòng đời Số (`VNPT SmartCA Ready`):** Tự động gửi email thông báo chuẩn không lộ PII và cấp **Giấy xác nhận số gắn mã QR công khai** trỏ tới `recordHash`, cho phép bên thứ ba (Ngân hàng, Bệnh viện thực tập, Đại sứ quán) kiểm chứng thật/giả mà không lộ dữ liệu cá nhân.

### Minh bạch kế thừa & Bước nhảy vọt công nghệ
Đội thi kế thừa kinh nghiệm xây dựng khung giao tiếp và kiểm toán từ đồ án nguyên mẫu trước đây (`EduRef`), đồng thời tái kiến trúc và phát triển mới toàn diện cho **VNPT AI Hackathon**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây | **SovGate AI** (*VNPT AI Hackathon*) |
|---|---|---|
| **Phạm vi đơn vị** | Đóng cứng 5 biểu mẫu cho riêng 1 trường đại học. | **Multi-Tenant 100%:** Hỗ trợ mọi đơn vị với biểu mẫu & quy chế riêng biệt (minh chứng sẵn trên 3 đơn vị khác hẳn nhau: ĐH Công nghệ, ĐH Y Dược, UBND Phường). |
| **Chủ quyền AI & PII** | Gọi API LLM nước ngoài; chưa có lớp ẩn danh PII đa tenant. | **100% Hệ sinh thái VNPT AI** tại Việt Nam + **Reversible PII Token Vault** + Hủy ảnh OCR/audio gốc + **Two-Layer SHA-256 (`VALID / EXPIRED / TAMPERED`)**. |
| **Cập nhật quy chế** | Hardcode `if/else` trong mã nguồn (đổi quy chế tốn 1–2 tuần nhờ IT). | **PDF-to-Policy Copilot + 4-Tab Policy Studio:** Upload PDF $\rightarrow$ sinh RuleNodes (`AND/OR`) $\rightarrow$ Policy Linter & Dry-Run $\rightarrow$ Publish `v1.x` & Rollback 1-Click trong 60 giây. |
| **Trải nghiệm tương tác** | Chỉ nhập text – trả text thuần túy. | **Multi-Modal Chat 3 chế độ:** Natural Text + **Inline Automation TextField & 1-Click Action Card** (`<100ms`, không qua LLM) + **VNPT SmartVoice** (STT/TTS Kiosk). |
| **Đầu ra & Thương mại hóa** | Dừng ở trạng thái duyệt nội bộ cho 1 trường. | Khép kín **NotificationAdapter + Giấy xác nhận số QR (`VNPT SmartCA Ready`)**; định vị Plug-in cho **`vnEdu`** và **`VNPT-iGate`**. |

---

## 2. Đặt vấn đề: Nỗi đau thực tế trong Giáo dục & Hành chính công Một cửa

Qua khảo sát thực tế quy trình hành chính tại trường đại học (trên **36.994 lượt biểu mẫu/năm học** cho hơn 40.000 sinh viên) và quy trình tiếp nhận hồ sơ tại Bộ phận Một cửa cấp Phường/Xã, đội nhận diện **3 nút thắt mang tính hệ thống**:

```mermaid
flowchart TD
    Pain{"3 NÚT THẮT CHÍ MẠNG TRONG TIẾP NHẬN THỦ TỤC"}
    Pain --> P1["1. Nghịch lý Thẩm định & Quá tải Thủ công<br/>- Nới lỏng -> Lọt sai phạm pháp lý (NVQS, vay vốn, cư trú).<br/>- Siết chặt -> Cán bộ mở 2-3 phần mềm đối soát, ùn ứ 3-5 ngày.<br/>- Lỗi đồng bộ học phí/nguồn -> Từ chối oan hàng chục hồ sơ."]
    Pain --> P2["2. Quy chế Phân mảnh & Code Cứng Không Nhân Rộng Được<br/>- Mỗi trường (4 năm vs 6 năm Y Dược), mỗi địa phương 1 biểu mẫu riêng.<br/>- Đổi quy chế theo học kỳ/thông tư mới -> Tốn 1-2 tuần nhờ IT sửa code."]
    Pain --> P3["3. Rủi ro Ảo giác & Chủ quyền Dữ liệu (Nghị định 13)<br/>- Chatbot RAG thuần cắt thiếu điều khoản ngoại lệ, dễ bị Prompt Injection.<br/>- Gửi CCCD, biên lai, hồ sơ lên LLM nước ngoài vi phạm bảo vệ PII."]
```

- **Người dân / Sinh viên** không biết chọn biểu mẫu nào, nộp thiếu trường hoặc sai chuẩn địa giới hành chính 3 cấp sau sáp nhập, chờ 3–5 ngày mới nhận câu trả lời chung chung *"Không hợp lệ"* mà không rõ vi phạm Điều/Khoản nào.
- **Cán bộ Phòng CTSV / Bộ phận Một cửa** bị chôn vùi trong >70% hồ sơ thường quy lặp đi lặp lại, đồng thời không có công cụ gom xử lý khi nguồn dữ liệu (học phí/ERP) bị gián đoạn tạm thời.
- **Lãnh đạo đơn vị & Thanh tra** không có cơ chế giải trình minh bạch khi quy chế thay đổi qua từng học kỳ và khó cân bằng giữa lưu dấu vết kiểm toán với quy định xóa dữ liệu cá nhân theo kỳ hạn của Nghị định 13/2023/NĐ-CP.

---

## 3. Giải pháp `SovGate AI`: Kiến trúc 4 Tầng & 7 Mảnh ghép Công nghệ

### 3.1. Sơ đồ Kiến trúc Tổng thể (Server-Side Orchestration)

Khác với các chatbot phụ thuộc mù quáng vào khả năng Function Calling của LLM, **SovGate AI** đặt **Backend làm trung tâm điều phối xác định**:

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Tab Đồng bộ)"]
        PDF["PDF-to-Policy Copilot<br/>Upload PDF Quy chế -> VNPT SmartReader + VNPT GenAI<br/>Sinh DRAFT RuleNodes kèm trích dẫn Điều/Khoản"]
        T1["Tab 1: Đơn vị (3 Tenant) & Thủ tục (Dynamic Form)"]
        T2["Tab 2: Policy Pipeline (AND/OR) + Policy Linter + Dry-Run"]
        T3["Tab 3: Hàng chờ Hồ sơ + Incident Recovery + CaseCheck Timeline"]
        T4["Tab 4: Phiên bản (v1.x) + Two-Layer SHA-256 + QR Verify"]
    end

    subgraph SOVEREIGN["2. SOVEREIGN DATA & GOVERNANCE (Nghị định 13/2023/NĐ-CP)"]
        VAULT["Reversible PII Token Vault (RAM)<br/>Thay CCCD/SĐT bằng [PII_*] trước khi gọi LLM -> Giải mã tại Backend"]
        OCR["Ephemeral OCR & Audio<br/>VNPT SmartReader / eKYC OCR / SmartVoice -> Hủy file gốc ngay sau xử lý"]
        ISO["Strict Tenant Isolation 3 Lớp (DB · RAM · Audit)"]
        AUDIT["Two-Layer SHA-256 Audit Ledger (piiPayloadHash + recordHash)"]
    end

    subgraph RUNTIME["3. SERVER-SIDE ORCHESTRATION & MULTI-MODAL UX"]
        UI["Cổng Người dùng: Text · Inline Action Card (<100ms) · SmartVoice"]
        LLM["VNPT GenAI (Chỉ làm Intent/Slot JSON Schema & Diễn đạt)"]
        EXEC["DynamicPolicyExecutor (Deterministic AND/OR + 3 Trạng thái)"]
        GUARD["Global Guardrails Khóa Cứng (ClientInputGuard + Non-Bypassable)"]
    end

    subgraph OUTPUT["4. KHÉP KÍN VÒNG ĐỜI & HỆ SINH THÁI VNPT"]
        CONN["Pluggable Fact Connector (REST · CSV · vnEdu · VNPT-iGate)"]
        NOTIFY["NotificationAdapter (SMTP Demo -> VNPT Mail / Zalo ZNS)"]
        CRED["Digital Credential + QR Verify (VNPT SmartCA Ready)"]
    end

    PDF --> T2
    T1 & T2 -->|"Policy Linter Passed"| T4
    UI --> VAULT & OCR
    VAULT --> LLM --> GUARD
    UI -->|"1-Click Direct Action"| GUARD
    CONN --> EXEC
    GUARD --> EXEC --> AUDIT
    T3 -->|"APPROVE / REJECT"| NOTIFY & CRED
    CRED --> AUDIT
```

### 3.2. Chi tiết 7 Phân hệ Nâng cấp Cốt lõi

1. **PDF-to-Policy Copilot & Policy Linter (`Phase 1`):**
   - Admin tải lên file PDF/ảnh chụp Quyết định quy chế $\rightarrow$ **VNPT SmartReader** bóc tách văn bản có cấu trúc Điều/Khoản $\rightarrow$ **VNPT GenAI** tự đề xuất `requiredFields[]` + chuỗi `RuleNodes[]` dạng `DRAFT` kèm trích dẫn `sourceClause` (đối chiếu trực tiếp với đoạn văn gốc để cán bộ kiểm duyệt, tuyệt đối không tự Publish) và tự động gắn cảnh báo **`⚠️ External Reference Detected`** nếu văn bản có dẫn chiếu Thông tư/Nghị định bên ngoài.
   - **Policy Linter & Adversarial Self-Test:** Trước khi bấm **Publish**, hệ thống tự động quét lỗi xung đột thứ tự (VD: cảnh báo đỏ nếu mốc `ASK_CLARIFICATION` nằm trên mốc `BLOCK_PRECHECK` cấm cứng, hoặc xóa nhầm field đang bị rule tham chiếu) và chạy **3 ca kiểm thử đối kháng** (SV bảo lưu xin lách, SV giả mạo dữ kiện từ client, SV vượt hạn đào tạo) $\rightarrow$ đạt 3/3 mới cấp huy hiệu **`✅ Sovereign Compliance Passed`**.
2. **Multi-Tenant 100% & Dynamic Form bảo toàn phiên bản (`Phase 3`):**
   - Gỡ bỏ hoàn toàn biểu mẫu và trường dữ liệu hardcode. Mọi bảng DB (`Tenant`, `TenantPolicyVersion`, `Petition`, `AuditLog`) và khóa RAM (`tenantId::userId::sessionId`) đều cô lập chặt theo `tenantId`.
   - Giao diện sinh viên tự dựng biểu mẫu động theo danh mục trường của từng phiên bản quy chế; máy chủ xác thực dữ liệu tự động và chặn mọi khóa giả mạo từ phía trình duyệt.
   - **Immutable Schema Rendering:** Khi mở lại hồ sơ `Petition` cũ, giao diện luôn render theo đúng schema `ARCHIVED` của `policyVersion` tại thời điểm nộp — không bao giờ vỡ form dù Admin đã nâng cấp quy chế sang `v1.2`.
3. **Multi-Modal Interactive Chat 3 Chế độ (`Phase 4`):**
   - **Chế độ 1 — Natural Chat (Text):** Gõ tự do tiếng Việt $\rightarrow$ đi qua `Reversible PII Token Vault` $\rightarrow$ `VNPT GenAI` trích xuất Intent/Slot đồng bộ bản nháp.
   - **Chế độ 2 — Inline Automation TextField & 1-Click Action Cards (`<100ms`):** Thay vì bắt gõ lại, bong bóng chat tự render thẻ `QUICK_SELECT`, `INLINE_FIELDS` (kèm upload OCR) và `ACTION_BUTTONS` gọi thẳng `Direct Action Handler` **bỏ qua LLM** — nhanh tức thì, tiết kiệm token và triệt tiêu lỗi AI hiểu nhầm lúc xác nhận nộp.
   - **Chế độ 3 — `VNPT SmartVoice` (STT/TTS Kiosk):** Nói tiếng Việt 3 miền tự điền Form (*Voice-to-Form*), kèm nút loa đọc hướng dẫn / *Accessibility Mode* cho người lớn tuổi tại Một cửa (tự hủy audio gốc ngay sau nhận diện và có Graceful Fallback).
4. **Incident Recovery (`Version Pinning`), `Append-only CaseCheck` & Chuẩn hóa Việt Nam (`Phase 5`):**
   - **5 Nhánh Human-in-the-Loop & Incident Recovery:** Phân luồng minh bạch theo **5 trạng thái tiền kiểm** (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE`). Khi nguồn học phí/học vụ chậm đồng bộ, gom các hồ sơ cùng lỗi nguồn thành **1 `Incident`** tại Tab 3; khi nguồn phục hồi, cán bộ bấm **"Kiểm tra lại nhóm"** (ghim đúng `policyVersion` gốc — **Version Pinning** để không hồi tố bất lợi, không bắt sinh viên nộp lại và loại trừ các ca đã xử lý thủ công).
   - **Append-only `CaseCheck` Timeline:** Mỗi lần kiểm tra lưu thành 1 bản ghi riêng gắn nguồn, thời điểm và `policyVersion` để giải trình tức thì.
   - **Built-in Vietnam Rules:** Tích hợp tính ngày hẹn nhận kết quả chuẩn múi giờ Việt Nam (`UTC+7`) tự động trừ Thứ 7, Chủ Nhật và danh sách ngày lễ Tết (`holidays[]`) theo cấu hình từng Tenant *(và sẵn sàng mở rộng bảng tra chuẩn hóa địa giới hành chính 3 cấp ở Vòng 2)*.
5. **NotificationAdapter Non-Blocking & Không lộ PII (`Phase 2`):**
   - Tự động gửi email khi cán bộ bấm **`APPROVE`** (kèm mã hồ sơ, lịch hẹn, link xác thực QR) hoặc **`REJECT` chính thức** (kèm lý do & trích dẫn `sourceClause`), không phát sinh email cho trạng thái tiền kiểm `BLOCK_PRECHECK`.
   - Chạy bất đồng bộ không làm treo luồng duyệt, chống gửi trùng (`Idempotency`), tuyệt đối không chứa CCCD/địa chỉ/số nợ; dùng SMTP App Password ở bản Demo và đổi cấu hình sang **VNPT Mail / SMTP nội bộ** ở Production không cần sửa code.
6. **Sovereign Digital Credential & QR Audit Verification (`Phase 6 — VNPT SmartCA Ready`):**
   - Sau nút `APPROVE`, tự động sinh **Giấy xác nhận số** theo mẫu chuẩn đơn vị, nhúng mã QR công khai trỏ tới `GET /verify/:recordHash` (4 trạng thái chuẩn: `VALID` / `REVOKED` / `TAMPERED` / `NOT_FOUND`).
   - Bảng `DigitalCredential` chỉ lưu `displayNameMasked` + `subjectMatchHash` (không lưu PII thô) nên ngay cả sau khi xóa PII theo Nghị định 13 (`EXPIRED`), bên thứ ba (Ngân hàng, Bệnh viện thực tập, Đại sứ quán) quét QR vẫn xác thực hợp lệ và đối chiếu khớp tên mà không lộ dữ liệu cá nhân; sẵn sàng cắm **VNPT SmartCA** ký số từ xa ở Production.
7. **Policy Time-Machine & Impact Simulator — Mô phỏng Tác động Quy chế trước khi Ban hành (`Phase 7 — Killer Feature`):**
   - Giải quyết nỗi sợ lớn nhất của Hiệu trưởng / Lãnh đạo đơn vị trước khi ký ban hành file PDF quy chế mới: chạy **Counterfactual Shadow Replay (Read-Only `< 1 giây`)** so sánh song song Quy chế `ACTIVE` cũ và bản `DRAFT` mới trên tập hồ sơ lịch sử đã ẩn danh 100% PII.
   - Trả về **Ma trận Đảo chiều Phán quyết** (`PASS → BLOCK`, biến động `%` tải việc Cán bộ, chỉ đích danh `sourceClause` gây nghẽn), **Bản Tham mưu Chính sách Zero-PII từ VNPT GenAI**, và nút **Áp dụng Chuyển tiếp An toàn (1-Click)** (tự động khóa cứng không bao giờ cho phép hạ cấp các mốc an toàn bắt buộc như trạng thái học vụ hoặc xác thực CCCD).

---

## 4. Khai thác Hệ sinh thái VNPT AI & Tuân thủ Nghị định 13/2023/NĐ-CP

### 4.1. Ma trận Khai thác Hệ sinh thái VNPT AI (Tập trung làm sâu 2 API cốt lõi + Lớp mở rộng có cơ sở)

Tuân thủ định hướng của Ban Tổ chức (*không chạy theo số lượng API mà tập trung làm sâu 1–2 API cốt lõi có cơ sở và có cách đo hiệu quả*), **SovGate AI** tập trung khai thác chiều sâu **2 API cốt lõi là `VNPT SmartReader` và `VNPT GenAI`**, kết hợp các dịch vụ mở rộng (`eKYC`, `SmartVoice`, `SmartCA`) đúng theo thông số kỹ thuật thực tế:

| Dịch vụ VNPT AI / VNPT | Cấp độ & Vai trò cụ thể trong `SovGate AI` | Cơ sở kỹ thuật & Cách đo hiệu quả |
|---|---|---|
| **VNPT SmartReader** *(API Cốt lõi #1)* | *(1)* Đọc trực tiếp file **PDF quy chế nhiều trang (hỗ trợ tối đa 5.000 trang/file)** & bảng biểu cho **PDF-to-Policy Copilot**; *(2)* Bóc tách biên lai học phí/minh chứng cấp dữ kiện `Fact`. | Rút ngắn thời gian số hóa quy chế từ 1–2 tuần IT xuống **~60 giây**; đo chính xác tỷ lệ bóc tách Điều/Khoản nguồn. |
| **VNPT GenAI (VNPT LLM)** *(API Cốt lõi #2)* | *(1)* Trích xuất Intent/Slot trên văn bản đã ẩn danh PII bằng **Prompting ép chuẩn JSON + Server-Side JSON Repair/Validator** (tương thích hoàn toàn giới hạn API hiện hành); *(2)* Sinh `DRAFT RuleNodes` kèm `sourceClause`; *(3)* Viết bản tham mưu Zero-PII trong **Policy Time-Machine**. | 100% suy luận tại Việt Nam (Data Residency); đo trực tiếp **giảm 60–70% lượt gọi LLM** nhờ Direct Action `<100ms` & kiểm chứng `35/35` test tự động. |
| **VNPT SmartVoice** *(Mở rộng có cơ sở)* | **STT REST batch** (hỗ trợ nhiều vùng miền, file tối đa 250MB) cho *Voice-to-Form* và **TTS REST batch** cho chế độ *Kiosk / Accessibility* người lớn tuổi tại Một cửa (hủy RAM audio ngay sau xử lý). | Phù hợp chính xác kiến trúc REST batch của API VNPT SmartVoice (không lệ thuộc WebSocket/streaming server). |
| **VNPT eKYC (OCR)** *(Mở rộng có cơ sở)* | Quét CCCD / Thẻ sinh viên đối chiếu định danh & thành phần hồ sơ Một cửa trước khi đẩy lên `VNPT-iGate`, hủy ảnh gốc ngay sau bóc tách. | Triệt tiêu sai sót nhập tay; minh bạch cờ `DEMO_OCR_SIMULATION` ở Sandbox và sẵn sàng nối Live Key ở Vòng 2. |
| **VNPT SmartCA · `vnEdu` · `VNPT-iGate`** *(Khép kín thương mại)* | `DigitalSignatureAdapter` sẵn sàng ký số từ xa (`SmartCA`) cho Giấy xác nhận QR; `Pluggable Fact Connector` cắm thẳng vào `vnEdu` & `VNPT-iGate`. | Khép kín chuỗi giá trị thương mại hóa trong chính hệ sinh thái VNPT. |

> **Minh bạch mã nguồn mở & thư viện cục bộ (theo quy định BTC):** Các thành phần điều phối cục bộ sử dụng thư viện mã nguồn mở giấy phép chuẩn **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); toàn bộ suy luận AI cốt lõi dành cho hệ sinh thái **VNPT AI** (sẵn sàng xác nhận danh mục phụ trợ với BTC khi vào Vòng 2: `30/12 – 02/01`).

### 4.2. Chuỗi băm Two-Layer SHA-256 giải quyết Nghị định 13/2023/NĐ-CP

Để giải quyết mâu thuẫn kinh điển giữa **tính bất biến của Audit** và **quyền xóa dữ liệu cá nhân theo kỳ hạn của Nghị định 13**, `SovGate AI` áp dụng cơ chế băm 2 lớp:
- **Lớp 1 (`piiPayloadHash`):** `SHA256(JCS(piiPayload) + "|" + randomSalt)` — dùng muối ngẫu nhiên lưu ngoài hash để chống dò ngược dữ liệu định danh.
- **Lớp 2 (`recordHash`):** `SHA256(JCS({ tenantCode, previousHash, sequence, actorId, action, policyVersion, beforeState, afterState, piiPayloadHash, retentionPolicyId, targetAuditId, occurredAt }))`.
- Khi đến hạn xóa PII, hệ thống chỉ xóa `piiPayload` và `randomSalt` (giữ nguyên `piiPayloadHash`), đồng thời **bắt buộc nối đuôi 1 block hệ thống `PII_PURGED_BY_RETENTION_JOB`** vào chuỗi Audit.
- **Chống DBA tự Re-hash toàn bộ chuỗi (`Periodic Root Hash Anchoring`):** Sau mỗi đợt vận hành/Publish, `headRecordHash` (Checkpoint) được ký bằng khóa HMAC-SHA256 tách biệt (`AUDIT_ANCHOR_SECRET`, sẵn sàng neo ra vùng chỉ-ghi WORM độc lập hoặc ký số qua **VNPT SmartCA** khi triển khai Production). Nhờ đó, màn hình kiểm chứng tại Tab 4 đối chiếu cả nội chuỗi lẫn Anchored Checkpoint và phân biệt chính xác tuyệt đối 3 trạng thái:
  - **`✅ VALID`:** Chuỗi `recordHash` khớp Anchored Checkpoint 100% và `piiPayload` còn nguyên vẹn.
  - **`🕒 EXPIRED (PII Purged)`:** Chuỗi `recordHash` vẫn khớp Anchored Checkpoint 100%, `piiPayload` đã xóa **và có block `PII_PURGED_BY_RETENTION_JOB` hợp lệ** (trang QR vẫn đối chiếu khớp họ tên qua `subjectMatchHash`).
  - **`🚨 TAMPERED`:** Bất kỳ sự sửa đổi, re-hash lén từ DBA hoặc xóa dữ liệu thiếu block hợp lệ nào.

---

## 5. Minh chứng Không Hardcode: 3 Đơn vị Mẫu & Kịch bản Demo 90 Giây

### 5.1. Ba đơn vị mẫu (`Multi-Tenant`) khác biệt 100% chạy trên cùng 1 nền tảng

| Tenant Slug | Đơn vị mẫu | Thủ tục tiêu biểu | Trường dữ liệu động riêng | Mốc Check đặc thù |
|---|---|---|---|---|
| `hutech` | **ĐH Công nghệ TP.HCM (HUTECH)** | Giấy xác nhận SV (Hệ 4 năm) | `purpose`, `pickupCampus`, `quantity` | Bảo lưu/thôi học (`BLOCK_PRECHECK` cấm cứng), Quá **4 năm**, Chưa có TKB, Hạn ngạch cấp lại. |
| `ump_hcm` | **ĐH Y Dược TP.HCM** *(Mẫu Giáo dục 6 năm)* | **Giấy giới thiệu Thực tập Lâm sàng Bệnh viện** | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | Thời hạn đào tạo **6 năm**, Điều kiện ghép **`OR`**: Chưa đóng học phí **HOẶC** biên lai OCR chưa được xác thực $\rightarrow$ `ESCALATE_TO_STAFF`. |
| `ward_one_stop` | **Bộ phận Một cửa UBND Phường** *(Hỗ trợ Tiền kiểm trước VNPT-iGate)* | **Tiền kiểm Thành phần Hồ sơ Một cửa (Chứng thực / Bảo trợ Xã hội)** | `citizenPurpose`, `addressDetail`, `cccdImage` (VNPT eKYC OCR) | Bắt buộc đối chiếu CCCD gắn chip trước khi tiếp nhận (`BLOCK_PRECHECK` cấm cứng), cảnh báo vượt ngưỡng tiếp nhận (`>= 3` lần/kỳ $\rightarrow$ `ESCALATE_TO_STAFF`). *Lưu ý pháp lý: không tự sửa quy định của Bộ Công an/Bộ Tư pháp, chỉ tiền kiểm đủ thành phần hồ sơ trước khi đẩy lên VNPT-iGate.* |

### 5.2. Kịch bản Demo 90 Giây Sân Khấu
1. **Giây 0–30 (*PDF-to-Policy Copilot → Policy Time-Machine → Policy Linter*):** Chọn Tenant `ump_hcm` $\rightarrow$ tải lên PDF Quy chế mới (siết hạn đào tạo) $\rightarrow$ **VNPT SmartReader + VNPT GenAI** tự sinh chuỗi `RuleNodes` kèm trích dẫn Điều/Khoản $\rightarrow$ bấm **"Mô phỏng Tác động" (`Policy Time-Machine`)** thấy ngay cảnh báo số hồ sơ bị lật `Đạt → Chặn` và bản tham mưu Zero-PII $\rightarrow$ bấm **"Áp dụng Chuyển tiếp An toàn (1-Click)"** thấy rủi ro chặn oan tụt về `0` $\rightarrow$ chạy **Policy Linter (3 ca đối kháng)** hiện **`Sovereign Compliance Passed`** $\rightarrow$ bấm **Publish `v1.1`**.
2. **Giây 30–65 (*Multi-Modal Dynamic Form, Direct Action `<100ms` & Phê duyệt*):** Mở Cổng Người dùng (Form tự render động theo `v1.1` cho 3 đơn vị mẫu), tương tác qua **Inline Action Card `<100ms` / VNPT SmartVoice Kiosk** (dữ liệu đi qua `Reversible PII Token Vault`). Thử ca vi phạm mốc cấm cứng (`BLOCK_PRECHECK`) bị chặn ngay; với hồ sơ hợp lệ, cán bộ mở Tab 3 xem `CaseCheck Timeline` / `Incident Recovery` và bấm **`APPROVE`** (tự động gửi Email không lộ PII + cấp Giấy xác nhận số QR).
3. **Giây 65–90 (*Quét QR Công khai & Kiểm chứng Two-Layer SHA-256*):** Mở trang công khai `/verify/:recordHash` không cần đăng nhập hiện **`VĂN BẢN HỢP LỆ`** không lộ CCCD/SĐT kèm đối chiếu họ tên `MATCH` qua `subjectMatchHash`; mở Tab 4 chứng minh xóa PII đúng hạn Nghị định 13 chuyển sang **`EXPIRED`** mà chuỗi băm Two-Layer SHA-256 & Root Hash Anchor vẫn toàn vẹn 100%.

---

## 6. Chiến lược Thương mại hóa (Go-to-Market) & Tác động Định lượng

### 6.1. Kênh phân phối chiến lược & Lợi thế cạnh tranh trong Hệ sinh thái VNPT
Thay vì tự đi bán lẻ phần mềm đứng cô lập cho từng đơn vị, **SovGate AI** định vị làm **Plug-in AI Policy & Compliance Engine** cắm trực tiếp vào 2 nền tảng hàng đầu của VNPT thông qua **Pluggable Fact Connector** (hỗ trợ REST/Webhook, CSV/Excel) và tích hợp định danh **SSO (`VNPT ID` / `VNeID`)**:
- **`vnEdu` (Khối Giáo dục):** Tiếp cận trực tiếp mạng lưới hàng chục nghìn cơ sở giáo dục và các trường ĐH/CĐ đang sử dụng hệ sinh thái VNPT.
- **`VNPT-iGate` (Khối Hành chính công Một cửa):** Mở rộng sang Bộ phận Một cửa cấp Phường/Xã/Quận/Tỉnh, kết nối trực tiếp chữ ký số **VNPT SmartCA**.

| Tiêu chí so sánh | Chatbot RAG thuần | Phần mềm BPM / Code cứng | **SovGate AI** |
|---|---|---|---|
| **Độ chính xác quy chế (`AND/OR`, ngoại lệ)** | Thấp (dễ cắt thiếu điều khoản & ảo giác) | Cao nhưng cứng nhắc | **100% xác định** (`DynamicPolicyExecutor`) |
| **Thời gian cập nhật quy chế mới** | Nhanh nhưng không kiểm chứng được logic | 1–2 tuần nhờ IT sửa code | **~60 giây** (*PDF-to-Policy* + *Policy Linter*) |
| **Chi phí vận hành LLM / hồ sơ** | Cao (mọi lượt đều gọi LLM + Vector DB) | 0đ AI nhưng thiếu tương tác tự nhiên | **Giảm 60–70% lượt gọi LLM** (Chế độ 2 bypass LLM) |
| **Tuân thủ Nghị định 13 & Giải trình** | Dễ lộ PII trong chunk/prompt | Log DB thường, dễ bị sửa hồi tố | **PII Vault + Two-Layer SHA-256 + QR Verify** |

### 6.2. Mô hình thương mại sát thực tế mua sắm công, Unit Economics (VNĐ) & Chỉ số Tác động
- **Mô hình triển khai & Doanh thu (phù hợp đặc thù Giáo dục & Hành chính công Việt Nam):**
  1. **Tích hợp trọn gói theo Dự án / Plug-in `vnEdu` & `VNPT-iGate` (Khối công lập & Cơ quan Nhà nước):** Đóng gói thành module nâng cấp AI trong hợp đồng triển khai/bảo trì `vnEdu` và `VNPT-iGate` (On-Premise hoặc VNPT Cloud Private), phù hợp cơ chế đấu thầu & mua sắm công thay vì yêu cầu cơ quan tự quẹt thẻ SaaS.
  2. **Thuê bao SaaS Multi-Tenant theo đơn vị/năm (Khối ĐH/CĐ ngoài công lập & Tổ chức đào tạo):** Triển khai nhanh trong 1 ngày, tính phí theo gói lưu lượng hồ sơ + hạn mức API VNPT AI.
- **Unit Economics ước tính (VNĐ / 1.000 hồ sơ):** *(Ước tính mô phỏng theo số lượt gọi LLM trung bình/hồ sơ và mặt bằng đơn giá token thị trường; sẽ hiệu chỉnh chính xác theo biểu giá thực tế của VNPT AI ở Vòng 2).*
  - *Chatbot RAG thuần túy:* Trung bình 5–7 lượt gọi LLM + truy vấn Vector DB/hồ sơ $\approx$ **450.000 – 600.000 VNĐ / 1.000 hồ sơ**.
  - *`SovGate AI` (Chế độ 2 Direct Action `<100ms` bỏ qua LLM):* Chỉ tốn 1–2 lượt gọi `VNPT GenAI` ở bước đầu (hoặc 0 lượt khi thao tác trực tiếp trên Dynamic Form & Action Card) $\approx$ **120.000 – 180.000 VNĐ / 1.000 hồ sơ** $\rightarrow$ **tiết kiệm 60–70% chi phí token** ở quy mô hàng chục nghìn hồ sơ/năm.
- **Chỉ số tác động mục tiêu:**
  - **Cập nhật quy chế mới:** Rút ngắn từ **1–2 tuần nhờ IT sửa code** xuống còn **~60 giây** trên Policy Studio.
  - **Tiết kiệm thời gian tiền kiểm:** Giảm **>70% thời gian tra cứu & lọc hồ sơ thường quy** của cán bộ.
  - **An toàn pháp lý & trải nghiệm:** **0%** hồ sơ bị AI tự từ chối oan khi lỗi nguồn (`WAITING_SOURCE`), **0%** hồ sơ bị lọt sai quy chế ở các mốc `Non-Bypassable`, và **100%** quyết định có dấu vết đối chiếu SHA-256 + QR xác thực.

---

## 7. Kế hoạch Thực thi & Năng lực Đội thi `AgentX Prime`

### 7.1. Bằng chứng Thực thi Thực tế (Proof-of-Work 7/7 Phase) & Minh bạch Sandbox vs Production

Toàn bộ 7 Phase đã được đội **AgentX Prime** triển khai chạy thật trên nền tảng **Node.js (Express + Socket.IO + Prisma) + Supabase PostgreSQL + React (Vite + Tailwind)** với kết quả xác minh tự động: **35/35 Unit & Security Tests PASS** (`fail: 0`) và **Frontend Production Build 0 errors**.

| Hạng mục | Đã chạy thực tế trong MVP (Demo Sandbox) | Sẵn sàng cắm Live VNPT AI / Lộ trình Vòng 2 |
|---|---|---|
| **Policy Studio, Linter & Multi-Tenant** | Đã chạy thật 4 Tab, 3 Tenant (`hutech`, `ump_hcm`, `ward_one_stop`), Policy Linter 3 ca đối kháng, Publish/Rollback SHA-256, khóa cô lập `requireTenantAccess`. | Nối trực tiếp API ERP thật của từng trường / `vnEdu` / `VNPT-iGate` qua `Pluggable Fact Connector`. |
| **VNPT AI Ecosystem & PII Vault** | Đã dựng trọn bộ Adapter (**VNPT GenAI Client REST JSON Prompting**, SmartReader Copilot, SmartVoice REST Adapter, Digital Signature Adapter), **Reversible PII Vault** chống Prompt Injection & che danh tính cơ bản, mặc định `VNPT GenAI (Sovereign-First)` + Graceful Fallback. | Gắn **Live API Key VNPT AI** (GenAI, SmartReader, eKYC OCR, SmartVoice, SmartCA) do BTC cấp ở Vòng 2 để chuyển ngay từ `DEMO SANDBOX` sang `LIVE`. |
| **Two-Layer SHA-256, Incident Recovery & QR** | Đã chạy thật chuỗi 2 lớp (`VALID/EXPIRED/TAMPERED`), `AuditRootAnchor` HMAC, Incident Recovery giữ Version Pinning, Email SMTP thật, cổng công khai `/verify/:recordHash` + `subjectMatchHash` + In PDF A4. | Đẩy `AuditRootAnchor` ra vùng WORM độc lập ngoài DB, ký PDF chuẩn PAdES qua **VNPT SmartCA Live**, và bổ sung bảng tra chuẩn hóa địa giới 3 cấp. |

### 7.2. Phân công Nhân sự Đội thi `AgentX Prime`

| Thành viên | Thông tin | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | 22DTHE4 · ĐH HUTECH · `huuxnhan.dev@gmail.com` · `0377913722` | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Thiết kế Server-Side Orchestration, PDF-to-Policy Copilot, Multi-Modal Chat & UI 4-Tab Policy Studio. |
| **Trần Đức Tài** | Ngành Công nghệ phần mềm · 23DTHD5 · ĐH HUTECH (07/12/2005) · `taichinhpro123@gmail.com` · `0359876711` | **Kỹ sư Backend & An ninh Dữ liệu:** Multi-Tenant Isolation, `DynamicPolicyExecutor`, `Reversible PII Vault`, Two-Layer Audit SHA-256, `NotificationAdapter` & Digital Credential QR. |
| **Trần Tấn Đạt** | ĐH HUTECH · Ngành Học máy và Ứng dụng (26/09/2005) · `trantandatt.26@gmail.com` · `0387271815` | **Kỹ sư AI/ML & Tích hợp VNPT AI:** Đấu nối hệ sinh thái VNPT AI (`VNPT GenAI`, `SmartReader`, `eKYC OCR`, `SmartVoice`), xây dựng Policy Linter, kịch bản đối kháng và bộ quy chế 3 đơn vị mẫu. |

---

## 8. Kết luận

**SovGate AI** không chỉ trả lời bài toán tự động hóa thủ tục hành chính bằng AI, mà giải quyết trực diện câu hỏi cốt lõi của kỷ nguyên **Sovereign Intelligence**: *"Làm thế nào để các Trường Đại học và Cơ quan Nhà nước Việt Nam làm chủ hoàn toàn AI theo đúng quy chế pháp lý, bảo vệ tuyệt đối dữ liệu công dân theo Nghị định 13 và nhân rộng nhanh chóng trên hạ tầng Make in Vietnam?"*

Với kiến trúc 4 tầng và **toàn bộ 7 Phase đã triển khai thực tế (`35/35` test đạt, build sạch 0 lỗi)**, đội **AgentX Prime** sẵn sàng trình diễn trực tiếp trọn vẹn chuỗi giá trị từ **PDF Quy chế $\rightarrow$ Policy Time-Machine Mô phỏng Tác động $\rightarrow$ Trợ lý Tiền kiểm Đa phương thức $\rightarrow$ Giấy xác nhận số QR & Kiểm chứng Two-Layer SHA-256** và chuyển sang chế độ **LIVE** ngay khi nhận bộ API Key hệ sinh thái **VNPT AI** tại Vòng 2.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
