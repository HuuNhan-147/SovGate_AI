# SovGate AI — *Sovereign Policy & Digital Credential Engine*

> **Nền tảng Trợ lý Thủ tục Hành chính Giáo dục & Một Cửa có Chủ quyền (Sovereign AI) — Biến PDF Quy chế thành AI Tuân thủ Tuyệt đối & Giấy Xác nhận Số Xác thực QR trong 60 Giây trên Hệ sinh thái VNPT AI**  
> **Đội thi:** **AgentX Prime** · **Cuộc thi:** VNPT AI Hackathon — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)

---

## 1. Định vị Sản phẩm (Product Positioning)

**SovGate AI** là **lớp AI Policy Engine & Digital Credential có chủ quyền** giúp các **Trường Đại học/Cao đẳng** và **Bộ phận Một cửa Hành chính công** chuyển hóa văn bản quy chế (PDF/văn bản ban hành) thành **Trợ lý Tiền kiểm Thủ tục AI đa phương thức tuân thủ 100% quy chế** và **khép kín tới Giấy xác nhận số xác thực QR (`VNPT SmartCA Ready`)** — mà **không cần lập trình lại** và **không bao giờ để AI tự ý duyệt bừa hay lộ dữ liệu cá nhân (PII)**.

### 4 Trụ cột Khác biệt Cốt lõi
1. **PDF-to-Policy Copilot (`VNPT SmartReader` + `VNPT GenAI`):** Upload file PDF/ảnh Quyết định quy chế $\rightarrow$ tự động bóc tách và sinh chuỗi mốc kiểm tra (`RuleNodes[]` hỗ trợ `AND/OR` + `Dynamic Form`) kèm trích dẫn Điều/Khoản nguồn & cảnh báo dẫn chiếu chéo (`⚠️ External Reference Detected`) để cán bộ duyệt, chạy **Policy Linter (3 ca đối kháng)** và xuất bản.
2. **Sovereign Bounded Autonomy & Nghị định 13/2023/NĐ-CP:**
   - **Server-Side Orchestration:** `VNPT GenAI` chỉ làm Intent/Slot Extraction (trên text đã ẩn danh qua **Reversible PII Token Vault**) và diễn đạt câu chữ; mọi phán quyết điều kiện do **Deterministic Policy Executor** chạy trên dữ kiện thật quyết định; từ chối chính thức luôn thuộc con người (Nguyên tắc `D2`).
   - **Bảo vệ dữ liệu tuyệt đối:** 100% suy luận trên hạ tầng VNPT AI tại Việt Nam (Zero-Retention OCR/Audio), cô lập chặt 3 lớp theo `tenantId`, và xóa RAM chat sau 2 giờ.
3. **Vận hành Thực chiến & Two-Layer Audit SHA-256 + Root Hash Anchoring:**
   - **Incident Recovery (`Version Pinning`) & Append-only `CaseCheck`:** Thiếu căn cứ nguồn thì đưa vào `WAITING_SOURCE` và gom nhóm sự cố thay vì từ chối oan; lưu lịch sử mọi lần kiểm tra để giải trình.
   - **Two-Layer SHA-256 (`piiPayloadHash` + `recordHash`) + Periodic Root Hash Anchoring:** Phân biệt rạch ròi `VALID` / `EXPIRED (PII Purged)` / `TAMPERED` — xóa PII đúng hạn Nghị định 13 mà chuỗi Audit vẫn toàn vẹn 100%, chống DBA tự re-hash.
4. **Khép kín Vòng đời Số (`Phase 6 — VNPT SmartCA Ready`):** Sau khi cán bộ bấm `APPROVE`, tự động gửi Email thông báo (Phase 2) và phát hành **Giấy xác nhận số gắn mã QR xác thực công khai không lộ PII** (`displayNameMasked` + `subjectMatchHash`) trỏ thẳng về `recordHash` (4 trạng thái `VALID / REVOKED / TAMPERED / NOT_FOUND`, hỗ trợ `REVOKE` tức thì).

---

## 2. Bước nhảy vọt: Từ `EduRef` (MLAI 2026) sang `SovGate AI` (VNPT AI)

| Tiêu chí | Phiên bản cũ (`EduRef` — MLAI 2026) | Phiên bản mới (**SovGate AI** — VNPT AI) |
|---|---|---|
| **Phạm vi đơn vị** | Đóng cứng 5 mẫu giấy cho riêng 1 trường (HUTECH). | **Multi-Tenant 100%:** Seed sẵn 3 đơn vị khác biệt hoàn toàn (`hutech`, `ump_hcm`, `ward_one_stop`), render Dynamic Form theo `policyVersion`. |
| **Hạ tầng & Chủ quyền AI** | Phụ thuộc Gemini API nước ngoài; chưa có lớp ẩn danh PII đa tenant. | **100% Hệ sinh thái VNPT AI** (`VNPT GenAI`, `VNPT SmartReader`, `VNPT eKYC OCR`, `VNPT SmartVoice`, `VNPT SmartCA Ready`) + **Reversible PII Token Vault** + **Two-Layer SHA-256 + Root Hash Anchoring**. |
| **Cách cập nhật quy chế** | Hardcode `if/else` trong mã nguồn (đổi quy chế tốn 1–2 tuần nhờ IT). | **PDF-to-Policy Copilot + 4-Tab Policy Studio:** Upload PDF $\rightarrow$ tự sinh RuleNodes (`AND/OR`) $\rightarrow$ Policy Linter (3 ca đối kháng) $\rightarrow$ Publish `v1.x` & Rollback 1-Click trong 60 giây. |
| **Trải nghiệm tương tác** | Chỉ nhập text – trả text thuần túy. | **Multi-Modal Interactive Chat:** Text tự nhiên + **Inline Automation TextField & 1-Click Action Card** (`<100ms`, giảm 60–70% lượt gọi LLM) + **VNPT SmartVoice** (STT/TTS Kiosk). |
| **Đầu ra & Thương mại hóa** | Dừng ở trạng thái duyệt trên màn hình cho 1 trường. | Khép kín **Email Notification Adapter + Giấy xác nhận số QR**; định vị Plug-in cho **`vnEdu`** và **`VNPT-iGate`** (SSO `VNPT ID` / `VNeID`). |

---

## 3. Chiến lược Thương mại hóa & Tác động Kỳ vọng (Go-to-Market)

- **Kênh phân phối đột phá:** Định vị làm **AI Policy & Compliance Plug-in** cắm trực tiếp vào 2 hệ sinh thái sẵn có của VNPT thông qua **Pluggable Fact Connector** & hỗ trợ định danh **SSO (`VNPT ID` / `VNeID`)**:
  1. **`vnEdu` (Giáo dục):** Phục vụ các trường ĐH/CĐ và hệ thống quản lý đào tạo của VNPT.
  2. **`VNPT-iGate` (Hành chính công Một cửa):** Phục vụ bộ phận Một cửa cấp Phường/Xã/Quận.
- **Mô hình doanh thu & Unit Economics:** **SaaS Multi-Tenant** & **On-Premise License**; Chế độ 2 (*Inline Action Card* `<100ms` bỏ qua LLM) giúp cắt giảm **60–70% lượt gọi LLM** so với chatbot RAG thuần, tối ưu trực tiếp chi phí token/hồ sơ.
- **Chỉ số tác động mục tiêu (Target KPIs):** Rút ngắn thời gian cập nhật quy chế mới từ **1–2 tuần IT xuống ~60 giây**, giảm **>70% thời gian tiền kiểm thủ công** và đảm bảo **0% hồ sơ bị từ chối oan do lỗi nguồn** hoặc AI tự duyệt sai quy chế.

---

## 4. Kịch bản Demo 90 Giây Sân Khấu (Core Showcase)

1. **Giây 0–30 (PDF-to-Policy Copilot → Policy Time-Machine → Policy Linter):** Chọn Tenant `ump_hcm` (ĐH Y Dược — 6 năm), nạp PDF Quy chế mới $\rightarrow$ **VNPT SmartReader + VNPT GenAI** tự sinh `RuleNodes` kèm trích dẫn Điều/Khoản $\rightarrow$ bấm **"Mô phỏng Tác động" (`Policy Time-Machine`)** thấy ngay cảnh báo `Đạt → Chặn` + bản tham mưu Zero-PII $\rightarrow$ bấm **"Áp dụng Chuyển tiếp An toàn (1-Click)"** giảm chặn oan về `0` $\rightarrow$ chạy **Policy Linter** bật huy hiệu **`Sovereign Compliance Passed`** $\rightarrow$ bấm **Publish `v1.1`**.
2. **Giây 30–65 (Multi-Modal Dynamic Form, Direct Action `<100ms` & Phê duyệt):** Ở Cổng Người dùng (Form tự render động), tương tác qua **Inline Action Card `<100ms` / VNPT SmartVoice Kiosk** (ẩn danh PII qua Token Vault). Thử ca vi phạm mốc cấm cứng (`BLOCK_PRECHECK`) bị chặn ngay; với hồ sơ hợp lệ, cán bộ xem `CaseCheck Timeline` / `Incident Recovery` ở Tab 3 và bấm **`APPROVE`** (kích hoạt Email SMTP + sinh Giấy xác nhận QR).
3. **Giây 65–90 (Quét QR & Two-Layer Audit SHA-256):** Mở **Giấy xác nhận số** và trang công khai `/verify/:recordHash` hiện **`VALID`** (không lộ CCCD/SĐT, đối chiếu `subjectMatchHash`); chuyển sang Tab 4 bấm **Kiểm chứng Two-Layer SHA-256** chứng minh đủ 3 trạng thái `VALID` / `EXPIRED (PII Purged)` / `TAMPERED`.

---

## 5. Bộ Tài liệu Kiến trúc & Hồ sơ Dự thi (Đồng bộ 7 Phase · 210 kiểm thử backend đạt)

- [PROPOSAL_SOVGATE_AI.md](./PROPOSAL_SOVGATE_AI.md) — **Báo cáo Đề xuất Giải pháp (Proposal Vòng 1 — *Heat It Up*)** hoàn chỉnh của đội **AgentX Prime** cho dự án **SovGate AI** (*Sovereign Policy & Digital Credential Engine*).
- [phase1-update.md](./phase1-update.md) — Kiến trúc 4 tầng, **PDF-to-Policy Copilot** (`⚠️ External Reference Detected`), **Policy Linter (3 ca đối kháng)**, `Reversible PII Token Vault`, `AND/OR` Rule Engine & UI **4 Tab Policy Studio**.
- [phase2-update.md](./phase2-update.md) — `NotificationAdapter` gửi email tự động qua SMTP (Gmail App Password cho Demo $\rightarrow$ `VNPT Mail` / SMTP nội bộ) cho hai nhánh `APPROVE` (kèm link QR) và `REJECT` chính thức của cán bộ.
- [phase3-update.md](./phase3-update.md) — Kiến trúc **Multi-Tenant & Dynamic Form**: gỡ sạch hardcode HUTECH, ERD đầy đủ 8 thực thể, cô lập 3 lớp theo `tenantId`, bảo toàn render hồ sơ cũ theo `policyVersion`, và 3 đơn vị mẫu khác biệt 100% (`hutech`, `ump_hcm`, `ward_one_stop`).
- [phase4-update.md](./phase4-update.md) — **Multi-Modal Interactive Chat**: 3 chế độ song song (Natural Chat + `Reversible PII Vault` · Inline Automation TextField & 1-Click Action Card `<100ms` · `VNPT SmartVoice` STT/TTS Kiosk kèm Fallback an toàn).
- [phase5-update.md](./phase5-update.md) — 5 Năng lực Vận hành & Chủ quyền Dữ liệu: `Incident Recovery` (`Version Pinning`), `Append-only CaseCheck`, **Two-Layer Audit `sha256-jcs-salted-v1` + Periodic Root Hash Anchoring** (`VALID` / `EXPIRED` / `TAMPERED`), `DEMO/LIVE Mode Band` & Built-in Vietnam Rules.
- [phase6-update.md](./phase6-update.md) — **Sovereign Digital Credential & QR Audit Verification (`VNPT SmartCA Ready`):** Tự sinh Giấy xác nhận số theo `procedure.printTemplate`, xác thực QR 4 trạng thái (`VALID / REVOKED / TAMPERED / NOT_FOUND`) với `displayNameMasked` + `subjectMatchHash` và cơ chế `REVOKE` tức thì.
- [phase7-update.md](./phase7-update.md) — **Policy Time-Machine & Impact Simulator (Killer Feature):** Chạy mô phỏng đối chiếu (Counterfactual Shadow Replay `< 1 giây`, Read-Only, Zero-PII) giữa quy chế `ACTIVE` và bản `DRAFT` mới từ PDF, trả về Ma trận Đảo chiều Phán quyết, Bản Tham mưu Chính sách VNPT GenAI và nút **Áp dụng Chuyển tiếp An toàn (1-Click)** có khóa cứng mốc luật bắt buộc.
