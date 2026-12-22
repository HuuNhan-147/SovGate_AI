# PHASE 4 UPDATE — GIAO DIỆN TƯƠNG TÁC ĐA PHƯƠNG THỨC (TEXT · AUTOMATION ACTION CARDS · VNPT SMARTVOICE)

> **Mục tiêu:** Nâng cấp màn hình hội thoại sinh viên/công dân từ kiểu *"nhập text – trả text"* truyền thống lên **Multi-Modal Interactive Copilot** gồm **3 phương thức tương tác song song** trên cùng 1 khung chat, render hoàn toàn động theo `TenantPolicyBundle` (Phase 1 & Phase 3) và khai thác **VNPT SmartVoice** theo chuẩn Accessibility / Kiosk Một cửa.

---

## 1. Kiến trúc 3 Chế độ Tương tác Song song

```mermaid
flowchart LR
    subgraph INPUT["3 KÊNH TƯƠNG TÁC NGƯỜI DÙNG"]
        M1["1. Natural Chat (Text)<br/>Gõ tiếng Việt tự do / từ lóng"]
        M2["2. Inline Automation Card<br/>Quick Chips · Mini TextField · OCR · 1-Click Action"]
        M3["3. VNPT SmartVoice<br/>STT (Voice-to-Form) · TTS (Đọc hướng dẫn)"]
    end

    subgraph ORCH["BACKEND ORCHESTRATOR (Tenant-Scoped + Reversible PII Vault)"]
        STT["VNPT SmartVoice STT<br/>(Hủy audio thô ngay sau nhận diện)"]
        VAULT["Reversible PII Token Vault (RAM)<br/>Thay CCCD/SĐT bằng [PII_*] trước khi gọi LLM -> Giải mã trước khi lưu DB"]
        LLM["VNPT GenAI<br/>(Intent + Slot Extraction JSON)"]
        DIRECT["Direct Action Handler<br/>(Bỏ qua LLM khi bấm 1-Click Action)"]
        EXEC["DynamicPolicyExecutor<br/>(Chạy RuleNodes + Sinh uiWidgets[])"]
    end

    subgraph UI["SHARED LIVE WORKSPACE"]
        CHAT["Khung Chat + Bong bóng chứa Inline Action Card"]
        FORM["Dynamic Procedure Form (Đồng bộ 2 chiều tức thì)"]
        TTS["VNPT SmartVoice TTS (Tùy chọn Kiosk / Loa từng tin)"]
    end

    M1 --> VAULT --> LLM
    M3 --> STT --> VAULT
    M2 -->|"Gửi trường / Bấm Action trực tiếp"| DIRECT
    LLM -->|"Giải mã token PII tại Backend"| EXEC
    DIRECT --> EXEC
    EXEC --> CHAT & FORM
    CHAT -.->|"Bấm loa / Bật Kiosk Mode"| TTS
```

---

## 2. Chi tiết 3 Chế độ Tương tác

### 2.1. Chế độ 1 — Nhập Text tự nhiên (`Natural Chat` + `Reversible PII Token Vault`)
- Người dùng gõ nhu cầu tự do bằng tiếng Việt (*"em muốn xin giấy đi thực tập bệnh viện Chợ Rẫy đợt 1, CCCD 079203001234"*).
- **Reversible PII Token Vault (RAM):** Trước khi gửi sang **VNPT GenAI**, Backend tự động thay thế các chuỗi PII (CCCD, SĐT, địa chỉ chi tiết) bằng token tạm (`[PII_CCCD_1]`); LLM trích xuất `procedureCode` và gán đúng token đó vào JSON slot $\rightarrow$ Backend giải mã ngược lại giá trị thật để lưu vào **Bản nháp chung** rồi **xóa sạch Vault ngay lập tức**, sau đó kích hoạt `DynamicPolicyExecutor`.

### 2.2. Chế độ 2 — Automation TextField + Action Card ngay trong khung Chat (`Generative UI Widgets`)
Thay vì trả về đoạn text dài bắt người dùng gõ lại từng câu, Backend trả kèm mảng `uiWidgets[]` để Frontend render **thẻ tương tác động** ngay dưới bong bóng trả lời của AI:

1. **Thẻ chọn nhanh (`QUICK_SELECT`):** Hiện nút chip cho các lựa chọn (VD: chọn 1 trong các thủ tục của `Tenant`, chọn cơ sở nhận, chọn đợt thực tập).
2. **Inline Mini-Form (`INLINE_FIELDS` — Automation TextField):** Khi `DynamicPolicyExecutor` trả `ASK_CLARIFICATION` vì thiếu 1–2 trường bắt buộc trong `procedure.requiredFields`, khung chat hiện thẳng đúng 1–2 ô nhập (Text / Number / Select / Date / nút Upload **VNPT SmartReader & eKYC OCR** tự điền) ngay trong tin nhắn kèm nút **"Cập nhật & Kiểm tra ngay"**.
3. **Nút Hành động 1-Click (`ACTION_BUTTONS`):**
   - `CONFIRM_SUBMIT`: Xác nhận nộp hồ sơ (khi đủ điều kiện `PRECHECK_PASSED`).
   - `ESCALATE_WITH_REASON`: Hiện ô ngắn nhập lý do gấp/ngoại lệ + nút gửi thẳng lên hàng chờ cán bộ kèm Context Capsule.
   - `SWITCH_PROCEDURE`: Chuyển nhanh sang thủ tục được quy chế gợi ý (VD: chuyển sang *Biểu mẫu Nợ môn* khi quá hạn năm).
- **Lợi thế kỹ thuật cực lớn:** Các nút bấm và mini-form ở Chế độ 2 gọi **trực tiếp API Backend (`Direct Action Handler`)** — phản hồi `< 100ms`, **không tốn thêm lượt gọi LLM**, triệt tiêu 100% rủi ro AI hiểu nhầm khi người dùng xác nhận nộp!

#### Hợp đồng JSON `uiWidgets` (Backend trả về cho Frontend render động)
```json
{
  "reply": "Hồ sơ Giấy giới thiệu Thực tập của bạn còn thiếu 2 thông tin bắt buộc. Bạn có thể điền nhanh ngay bên dưới hoặc nói qua Micro:",
  "decision": "ASK_CLARIFICATION",
  "policyVersion": "v1.1",
  "uiWidgets": [
    {
      "type": "INLINE_FIELDS",
      "procedureCode": "THUC_TAP_BV",
      "fields": [
        { "key": "hospitalName", "label": "Tên bệnh viện thực tập", "type": "text", "required": true },
        { "key": "tuitionReceipt", "label": "Ảnh biên lai học phí (VNPT OCR)", "type": "file_ocr", "required": true }
      ],
      "submitLabel": "Điền & Kiểm tra ngay"
    },
    {
      "type": "ACTION_BUTTONS",
      "actions": [
        { "id": "ESCALATE_WITH_REASON", "label": "Gặp cán bộ Bộ phận Một cửa", "variant": "secondary" }
      ]
    }
  ]
}
```

### 2.3. Chế độ 3 — Tương tác Giọng nói với `VNPT SmartVoice` (Voice-to-Form & Accessibility)
- **Speech-to-Text (`VNPT SmartVoice STT`):**
  - Nút Micro đặt cạnh ô nhập chat (hỗ trợ bấm để nói / dừng, hiển thị sóng âm trực quan).
  - Sau khi `VNPT SmartVoice STT` chuyển giọng nói 3 miền sang văn bản, text hiện vào ô preview (hoặc tự gửi) $\rightarrow$ **VNPT GenAI** tự bóc tách điền đồng thời vào **Inline TextField** lẫn **Dynamic Form** bên cạnh (*Voice-to-Form*).
  - **Bảo vệ PII (Nghị định 13):** File âm thanh thô (`audio/webm` / `wav`) chỉ xử lý trong RAM và **hủy ngay sau khi nhận text**, tuyệt đối không lưu trữ file ghi âm của người dùng.
- **Text-to-Speech (`VNPT SmartVoice TTS`):**
  - Nút biểu tượng loa 🔊 trên mỗi bong bóng phản hồi của AI (bấm để nghe đọc lại câu hướng dẫn).
  - Công tắc **"Chế độ Kiosk / Hỗ trợ tiếp cận (Auto-Read)"** trên góc khung chat: tự động đọc câu trả lời bằng giọng tiếng Việt tự nhiên của VNPT SmartVoice (rất thuyết phục khi demo bài toán **Hành chính công Một cửa cho người lớn tuổi / sinh viên khiếm thị**).
- **Graceful Fallback (Không bao giờ làm hỏng Demo):**
  - Kiểm tra tự động `navigator.mediaDevices` và trạng thái cấu hình `VNPT_SMARTVOICE_ENABLED`. Nếu máy không có micro hoặc dịch vụ Voice tạm quá tải, nút Micro tự chuyển sang tooltip thông báo nhẹ, còn Chế độ 1 (Text) và Chế độ 2 (Automation TextField + Action Card) vẫn vận hành 100% không gián đoạn.

---

## 3. Hạng mục Triển khai Gọn

| Bước | Vị trí | Nội dung triển khai |
|---|---|---|
| **1. Widget Contract** | Backend (`AgentOrchestrator` / `DynamicPolicyExecutor`) | Bổ sung trường `uiWidgets[]` vào response chat và tạo endpoint `POST /api/tenants/:slug/cases/direct-action` xử lý trực tiếp `INLINE_FIELDS` & `ACTION_BUTTONS` không qua LLM. |
| **2. Interactive Bubble UI** | Frontend (`components/chat/MessageWidgetRenderer.jsx`) | Xây component render động 3 loại widget (`QUICK_SELECT`, `INLINE_FIELDS` + OCR upload, `ACTION_BUTTONS`) đồng bộ 2 chiều với `<DynamicProcedureForm />`. |
| **3. VNPT SmartVoice Adapter** | Backend (`services/VnptVoiceService.js`) + Frontend (`VoiceRecorderButton.jsx`) | Tạo 2 endpoint `POST /api/voice/stt` (nhận audio buffer, trả text, hủy buffer ngay) và `POST /api/voice/tts` (nhận text ngắn, trả audio stream) kèm cờ bật/tắt an toàn. |
| **4. Kiểm thử 3 Chế độ** | Test E2E trên UI | Kiểm tra: (a) Gõ text tự do; (b) Điền trực tiếp 1–2 ô trên Inline Card trong chat + bấm `Xác nhận nộp` thấy Form bên cạnh cập nhật theo tức thì; (c) Bấm Micro nói câu yêu cầu tiếng Việt $\rightarrow$ tự điền trường; (d) Tắt quyền Micro kiểm tra Fallback không crash UI. |
