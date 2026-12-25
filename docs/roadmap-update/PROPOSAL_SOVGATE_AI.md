# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL — BẢN TIẾNG VIỆT)
## **SovGate AI** — *Sovereign Policy Impact & Pre-Check Engine*
### Nền tảng Mô phỏng Tác động Quy chế trước khi Ban hành & Tiền kiểm Xác định trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Thị trường thí điểm ưu tiên 1:** Giáo dục Đại học (định hướng mở rộng hệ sinh thái Giáo dục Số VNPT / `vnEdu` lên khối ĐH–CĐ) · **Hướng mở rộng (Ưu tiên 2):** Hỗ trợ tiền kiểm Một cửa 2 cấp (`VNPT-iGate`)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — Mục 6.3)  
> **Trạng thái hiện tại:** Bản mẫu Demo Sandbox trên **100% dữ liệu tổng hợp** (210/210 kiểm thử backend và 62/64 kiểm thử frontend đạt; phần trích xuất PDF đang ở chế độ mô phỏng cục bộ, sẵn sàng gắn API Key **VNPT AI** thật tại Vòng 2)  
> **Phiên bản tài liệu:** 3.6 — Bản Chốt Nộp Vòng 1 (Song hành bản Tiếng Anh `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)

---

## 1. Tóm tắt Điều hành (Executive Summary)

> **Từ năm 2027, sau hạn sửa quy chế của Thông tư 56/2026/TT-BGDĐT (31/12/2026), các trường đại học phải vận hành song song nhiều phiên bản quy chế theo từng khóa tuyển sinh — làm sao biết trước mỗi lần điều chỉnh sẽ tác động ra sao tới hồ sơ sinh viên?**  
> **Định vị cốt lõi:** **SovGate AI** giúp cơ sở giáo dục đại học chuyển hóa văn bản quy chế PDF thành bản nháp luật có trích dẫn Điều/Khoản (`VNPT SmartReader` + `VNPT GenAI`), chạy **mô phỏng tác động trên tập hồ sơ lịch sử trước khi ban hành (`Policy Time-Machine`)**, rồi vận hành **bộ máy tiền kiểm xác định có con người giữ quyền quyết định cuối cùng**.

### Minh bạch kế thừa & Bước nhảy vọt
Đội thi kế thừa kinh nghiệm từ đồ án nguyên mẫu đơn trường trước đây (`EduRef`), tái kiến trúc thành nền tảng quản trị quy chế động có chủ quyền cho **VNPT AI Hackathon 2026**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Sản phẩm cốt lõi** | Chatbot hỏi đáp & 5 biểu mẫu viết cứng cho 1 trường. | **PDF-to-Policy Copilot + Policy Time-Machine + Bộ máy Tiền kiểm Xác định** (đa đơn vị, không hardcode). |
| **Quản trị quy chế** | Hardcode `if/else` tốn 1–2 tuần nhờ IT sửa code. | Trích xuất bản Nháp có trích dẫn → **Mô phỏng tác động trước khi ban hành** → Cán bộ duyệt, xuất bản & Rollback. |
| **Chủ quyền & Pháp lý 2026** | Gọi LLM nước ngoài; chưa có lớp giả danh dữ liệu. | Thiết kế hướng tới xử lý nội địa trên **VNPT AI**, đối chiếu **Luật BVDLCN 91/2025/QH15**, **Luật AI 134/2025/QH15** & **TT 56/2026/TT-BGDĐT**. |

---

## 2. Đặt vấn đề, Bằng chứng Khảo sát & Lý do "Vì sao lúc này?"

### 2.1. Bằng chứng Khảo sát Thực tế tại ĐH HUTECH (tháng 09–10/2026)
- **Phỏng vấn độc lập #1 — ThS. Đỗ Trần Thành** *(Phó Trưởng phòng Công tác Sinh viên, Giám đốc Trung tâm Hỗ trợ Sinh viên HUTECH)*: Quy trình thủ công giải quyết trong **24 giờ** ngày thường, kéo dài **3 ngày** vào đợt cao điểm (NVQS, vay vốn) và lên tới **5 ngày làm việc** nếu vướng cuối tuần; cán bộ tốn **3–5 phút/hồ sơ** đối soát thủ công trên 3 phần mềm (CSDL Đào tạo, Cổng Tài chính, Sổ công văn).
- **Phỏng vấn độc lập #2 — Thầy Lê Trung Hiếu** *(Trợ lý Trưởng phòng Đào tạo HUTECH, phụ trách Hệ thống Học vụ Điện tử)*: Sinh viên nộp sai biểu mẫu hoặc thiếu dữ kiện chiếm gần **30% nguyên nhân trả hồ sơ**.
- **Số liệu bối cảnh từ thành viên đội:** Lưu lượng tham chiếu **36.994 biểu mẫu/năm học** (toàn cổng dịch vụ sinh viên HUTECH, quy mô >40.000 sinh viên) do thành viên **Trần Tấn Đạt** *(3 năm tham gia quản trị tiếp nhận hồ sơ học vụ tại HUTECH)* cung cấp — công bố minh bạch đây là số liệu bối cảnh nội bộ (**không tính là phỏng vấn độc lập**) và sẽ đối chiếu baseline chính thức khi thí điểm.

### 2.2. Lý do "Vì sao lúc này?" & Giả thuyết Sản phẩm Lõi
- **Bài toán vận hành đa phiên bản từ năm 2027:** **Thông tư 56/2026/TT-BGDĐT** (hiệu lực 07/07/2026, thay thế Thông tư 08/2021/TT-BGDĐT; khung thời gian tối đa `2×` và tối thiểu `2/3` thời gian chuẩn) yêu cầu các trường ban hành quy chế đào tạo mới trước **31/12/2026**, trong khi các khóa tuyển sinh cũ vẫn áp dụng quy chế tại thời điểm tuyển sinh. Do đó từ năm 2027, các trường buộc phải **vận hành song song nhiều phiên bản quy chế theo từng khóa**. **SovGate AI** hướng tới quản trị đa phiên bản theo khóa (hoàn thiện bộ lọc khóa ở Vòng 2) và cho xem trước tác động mỗi lần điều chỉnh quy chế.
- **3 Nút thắt giải quyết:** (1) Quá tải đối soát thủ công trên 3 phần mềm & ~30% hồ sơ bị trả vì thiếu/sai mẫu; (2) Phần mềm viết cứng không theo kịp quy chế thay đổi theo học kỳ; (3) Chatbot RAG thuần dễ ảo giác, bỏ sót ngoại lệ và thiếu kiểm soát dữ liệu cá nhân.
- **Giả thuyết sản phẩm cần kiểm chứng ở Pilot:** Nỗi đau *"lãnh đạo lo ngại tác động đột ngột khi siết quy chế nội bộ (như quy chế CTSV, điều kiện gia hạn học phí, hạn ngạch cấp lại giấy tờ) lên các khóa sinh viên đang theo học"* hiện là **giả thuyết giá trị cốt lõi** của `Policy Time-Machine`, sẽ được phỏng vấn kiểm chứng trực tiếp cùng lãnh đạo phòng CTSV trong Tuần 1–3 của giai đoạn thí điểm.

---

## 3. Kiến trúc Giải pháp & Phương pháp AI (Cốt lõi + Ví dụ End-to-End)

### 3.1. Kiến trúc Điều phối Máy chủ (Server-Side Orchestration)
**SovGate AI** tách tuyệt đối 3 vai trò: **AI chỉ đọc & đề xuất** → **Máy chủ chạy luật xác định** → **Cán bộ có thẩm quyền quyết định cuối cùng**.

```text
[1. QUẢN TRỊ QUY CHẾ — POLICY STUDIO]
  PDF Quy chế ──► VNPT SmartReader (đọc trang/bảng) + VNPT GenAI (sinh DRAFT JSON + trích dẫn)
                         │
                         ▼
  Cán bộ rà soát & đối chiếu trích dẫn ──► Policy Linter (3 ca đối kháng + khung TT 56)
                         │
                         ▼
  Policy Time-Machine (Shadow Replay trên hồ sơ lịch sử) ──► Chuyển tiếp An toàn ──► Publish v1.1

[2. VẬN HÀNH TIỀN KIỂM — RUNTIME]
  Sinh viên (Biểu mẫu động / Thẻ <100ms / Chat)
        │                                    │
        │ (Chat: qua PII Vault giả danh RAM) │ (Biểu mẫu & Thẻ <100ms: bỏ qua LLM)
        ▼                                    │
  VNPT GenAI (chỉ trích xuất ý định/slot)    │
        └──────────────┬─────────────────────┘
                       ▼
  Dynamic Policy Executor (AND/OR xác định · 5 nhánh HITL · đọc CSDL nội bộ trường)
                       │
                       ▼
  Cán bộ bấm APPROVE / REJECT ──► Email hẹn bản cứng mộc đỏ + QR đối chiếu bản ghi + Sổ cái 2 lớp
```

### 3.2. Chi tiết Luồng Sản phẩm Cốt lõi
1. **PDF-to-Policy Copilot (`VNPT SmartReader` + `VNPT GenAI`):** Thiết kế chia tài liệu PDF dài theo cấu trúc Chương/Điều/Khoản (bảo toàn bảng biểu qua `VNPT SmartReader`), dùng `VNPT GenAI` sinh bản **Nháp (`DRAFT`)** `RuleNode JSON` kèm trích dẫn Điều/Khoản nguồn. **4 chốt chặn lỗi trích xuất AI (thiết kế, hoàn thiện ở Vòng 2):** (a) *Citation Grounding* đối chiếu chuỗi trích dẫn có tồn tại thật trong văn bản gốc; (b) *Fail-Closed Schema & `FactCatalog` Whitelist* chặn trường/toán tử lạ; (c) *TT 56 Bounds Guard* chặn cấu hình vượt trần `2×` hoặc dưới sàn `2/3` thời gian chuẩn; (d) *Anti-Rubber-Stamping Checklist* buộc cán bộ tick xác nhận từng mốc mới/sửa trước khi Publish. *Hiện trạng Sandbox:* đã có danh mục `FactCatalog`, nhưng trường lạ đang bị thay bằng điều kiện trạng thái học vụ thay vì bị chặn; (a), (c), (d) chưa có.
2. **Policy Linter (3 Ca Kiểm thử Đối kháng):** Trước khi xuất bản, Linter báo trùng thứ tự mốc và chạy **3 ca đối kháng** qua `Dynamic Policy Executor`: (1) sinh viên bảo lưu/thôi học không được lọt `PRECHECK_PASSED`, (2) dữ kiện giả do máy khách gửi lên bị loại, (3) hồ sơ vượt hạn đào tạo, nợ học phí hoặc chưa OCR không được tự qua. Quét xung đột che khuất giữa các mốc và ca lỗi nguồn ERP là kế hoạch.
3. **Policy Time-Machine (Mô phỏng Tác động trước khi Ban hành):**
   - **Phạm vi áp dụng đúng Thông tư 56/2026:** Vì quy chế đào tạo mới áp dụng cho khóa tuyển sinh từ 2026 (khóa cũ theo quy chế tại thời điểm tuyển sinh trừ khi áp dụng quy định có lợi hơn), `Policy Time-Machine` tập trung phục vụ **quy chế hành chính nội bộ CTSV áp dụng cho sinh viên hiện hành** (điều kiện xác nhận, hạn ngạch cấp lại, kiểm tra học phí/gia hạn) và **phân tích giả định (what-if)** khi trường cân nhắc áp dụng điều khoản mới có lợi hơn cho khóa cũ. Phạm vi khóa tuyển sinh cho từng bản quy chế và bộ lọc khóa là kế hoạch Vòng 2.
   - Chạy mô phỏng chỉ-đọc so sánh bản `ACTIVE` và `DRAFT` trên tập hồ sơ lịch sử đã giả danh, tối thiểu hóa PII → trả về **Ma trận Đảo chiều** (số hồ sơ bị đổi phán quyết, điều khoản gây nghẽn, ước lượng biến động tải cán bộ) và gợi ý **Chuyển tiếp An toàn** (chuyển mốc gây sốc sang *Chuyển Cán bộ thẩm định*, khóa cứng mốc bắt buộc).
4. **Dynamic Policy Executor (5 Nhánh Human-in-the-Loop):** Phân luồng xác định ở máy chủ: `PRECHECK_PASSED` (sẵn sàng duyệt nhanh), `ASK_CLARIFICATION` (nhắc bổ sung ngay), `BLOCK_PRECHECK` (cảnh báo Điều/Khoản nhưng **người nộp vẫn giữ quyền gửi hồ sơ chính thức lên cán bộ** — theo thiết kế; Sandbox hiện còn từ chối nộp ca này, sẽ sửa ở Vòng 2), `ESCALATE_TO_STAFF` (ngoại lệ chuyển cán bộ), và `WAITING_SOURCE` (lỗi ERP giữ chờ phục hồi).

### 3.3. Minh họa End-to-End Phương pháp AI (Từ Điều khoản PDF → Luật JSON → Thay đổi `v1.0 → v1.1`)
*(Minh bạch: Ở Sandbox Vòng 1, bước bóc tách PDF→JSON dùng adapter mô phỏng; các bước từ `RuleNode JSON` → `Policy Linter` → `Time-Machine` chạy trực tiếp trên mã nguồn thật `DynamicPolicyExecutor.js` — hỗ trợ điều kiện phẳng `AND`/`OR` trên từng mốc và nối tuần tự nhiều mốc).*

**Bước 1 — Đoạn quy chế đầu vào (PDF) & Cấu trúc `RuleNode JSON` khớp logic 100%:**
> *"Điều 4, Khoản 2: Sinh viên chưa hoàn thành nghĩa vụ học phí **và** chưa có biên lai OCR xác thực phải chuyển Phòng CTSV kiểm tra quyết định gia hạn. (Cập nhật `v1.1`: bổ sung mốc kiểm tra sinh viên vượt thời gian đào tạo chuẩn 4 năm)."*

```json
[
  {
    "id": "node_tuition_unverified",
    "sourceClause": "Quy chế CTSV — Điều 4, Khoản 2",
    "conditionGroup": {
      "logic": "AND",
      "conditions": [
        { "fact": "finance.tuitionStatus", "operator": "==", "value": "UNPAID" },
        { "fact": "ocr.receiptVerified", "operator": "==", "value": false }
      ]
    },
    "onMatch": { "decision": "ESCALATE_TO_STAFF", "nonBypassable": false }
  },
  {
    "id": "node_duration_v1_1",
    "sourceClause": "Dự thảo v1.1 — Mốc thời gian chuẩn 4 năm",
    "conditionGroup": {
      "logic": "AND",
      "conditions": [{ "fact": "student.yearsEnrolled", "operator": ">", "value": 4 }]
    },
    "onMatch": { "decision": "BLOCK_PRECHECK", "nonBypassable": false }
  }
]
```
*(Nhờ điều kiện `AND` tại `node_tuition_unverified`, sinh viên đã có biên lai xác thực `ocr.receiptVerified == true` sẽ **không** bị chuyển nhầm sang cán bộ).*

**Bước 2 — Mô phỏng bằng Policy Time-Machine (`v1.0` → `v1.1`):**
- So sánh `v1.0` (chưa có `node_duration_v1_1`) với `v1.1` (bổ sung mốc `yearsEnrolled > 4` đặt `BLOCK_PRECHECK`): Ma trận Đảo chiều liệt kê hồ sơ đổi phán quyết và điều khoản gây ra. Số ca phụ thuộc tập hồ sơ; đội chưa công bố số cho ví dụ này.
- Cán bộ bấm **Chuyển tiếp An toàn** → đổi `onMatch.decision` của `node_duration_v1_1` thành `ESCALATE_TO_STAFF` (các ca bị chặn đột ngột chuyển sang cán bộ, mốc cấm cứng giữ nguyên) → qua **Policy Linter** → Publish `v1.1`.

### 3.4. Các Lớp Hỗ trợ & Hướng Mở rộng (Tóm gọn)
- **Bảo vệ Dữ liệu & Kiểm toán:** `Reversible PII Vault` giả danh có đảo ngược trong RAM đối với PII cấu trúc (CCCD, SĐT, email, địa chỉ; che họ tên và MSSV đã có trong bộ che nhưng chưa nối vào luồng chạy) và hủy bảng ánh xạ ngay sau lượt gọi LLM *(chưa có NER tiếng Việt cho văn bản tự do; giao diện khuyến cáo ưu tiên biểu mẫu cấu trúc, bổ sung NER sau Vòng 1)*. Sổ cái **Two-Layer SHA-256** tách payload PII khỏi chuỗi băm trạng thái nghiệp vụ để phát hiện sửa đổi nhật ký sau khi xóa PII đúng hạn; **Incident Recovery** gom lỗi ERP và kiểm tra lại đúng phiên bản gốc (`Version Pinning`).
- **Tương tác & Đầu ra số:** Thẻ thao tác `<100ms` (bỏ qua LLM), tùy chọn `VNPT SmartVoice Kiosk` (REST batch), và QR đối chiếu `/verify/:recordHash` ghi rõ **"Bản ghi phê duyệt khớp hệ thống — chưa thay thế chữ ký số hoặc bản đóng dấu"** (adapter dự kiến tích hợp `VNPT SmartCA` PAdES ở Pilot/Production).
- **Mở rộng Đa đơn vị:** Chứng minh trên 3 cấu hình mẫu không hardcode: `hutech` (ĐH Công nghệ mẫu, 4 năm), Trường ĐH Y Dược mẫu (6 năm), và `ward_one_stop` (hướng mở rộng tiền kiểm Một cửa trước `VNPT-iGate` theo NĐ 118/2025 & NĐ 309/2026).

---

## 4. Khai thác 2 API Cốt lõi VNPT AI, Đo lường & Khung Pháp lý 2026

### 4.1. Tập trung 2 API Cốt lõi & Phân định Kiểm thử Phần mềm (Vòng 1) vs. Đánh giá AI (Vòng 2)

**A. Kiểm thử Phần mềm Cục bộ Vòng 1** *(Node.js v20 trên bộ dữ liệu tổng hợp do đội tự tạo — chỉ xác minh logic phần mềm, **không phải** kết quả đánh giá độ chính xác AI ngoài thực tế)*:
- Kiểm thử tự động: backend **210/210**, frontend **62/64**; frontend build 0 lỗi.
- `Reversible PII Vault`: che và hoàn nguyên **60/60** mẫu có cấu trúc (họ tên chỉ che được khi truyền sẵn); che nhầm **0/10** câu không chứa PII; ngoài phạm vi (tên người thân, ngày sinh, bệnh lý, số tài khoản) che được **0/4**.
- `Policy Time-Machine` trên 10 hồ sơ tổng hợp, 50 lượt: trung vị khoảng **0,1 ms**, P95 **dưới 1 ms** (chỉ đo tính toán, chưa gồm database và API).
- Chạy lại: `node backend/scripts/benchmark-local.mjs` (dữ liệu: `docs/datasets/benchmark/`). Chưa có bộ nhãn độc lập nên chưa công bố độ chính xác của Executor.

**B. Kế hoạch Đánh giá AI trên Live API `VNPT SmartReader` & `VNPT GenAI` (Vòng 2: 30/12 – 02/01):**
*(Để đảm bảo khả thi trong 4 ngày trùng Tết Dương lịch, đội chuẩn bị sẵn bộ gán nhãn chuẩn trước ngày 30/12 và thu gọn quy mô chấm xuống 3–5 văn bản quy chế PDF thật)*:

| Hạng mục đo | Chỉ số cụ thể (Đủ Precision & Recall) | Tập kiểm thử & Baseline (chuẩn bị trước 30/12) | KPI mục tiêu |
|---|---|---|---|
| **VNPT SmartReader** | **F1 tách Điều/Khoản** & **Độ đúng ô bảng** | 3–5 quy chế PDF thật (so sánh với **baseline tách bằng regex truyền thống**) | **F1 ≥ 0,95** (vượt baseline) · Bảng **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Precision & Recall mốc điều kiện**, **Precision & Recall ngoại lệ** & **Độ đúng ngữ nghĩa trích dẫn** *(do người chấm)* | Cùng 3–5 quy chế (cán bộ đối chiếu tay) | Mốc **P/R ≥ 90%** · Ngoại lệ **P/R ≥ 85%** · Trích dẫn đúng nghĩa **≥ 90%** |
| **VNPT GenAI (Runtime)** | **Precision / Recall / Slot Accuracy** theo từng trường | 150–200 câu tiếng Việt tự nhiên giữ riêng | **≥ 90%** trên các trường chính |
| **Policy Time-Machine (E2E)** | **Độ khớp đối chiếu tay** trên bản nháp AI đã cán bộ duyệt | 50 hồ sơ đối chiếu 2 phiên bản | **100%** khớp đáp án gán tay |

> **Phương án khi không đạt KPI ở Vòng 2:** Hệ thống **không bao giờ tự Publish** — mọi bản nháp đều qua bước cán bộ chỉnh tay trên Policy Studio; đồng thời đội tách nhỏ đoạn PDF theo từng Điều, bổ sung ví dụ few-shot theo loại bảng bị lỗi và ghi nhận minh bạch tỷ lệ lỗi thực tế trong báo cáo Vòng 2.  
> **Minh bạch mã nguồn mở:** Lớp điều phối cục bộ dùng thư viện **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); suy luận AI cốt lõi dùng **VNPT AI** (xác nhận danh mục phụ trợ với BTC tại Vòng 2).

### 4.2. Khung Pháp lý 2026 & Ranh giới Trách nhiệm Dữ liệu
1. **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & NĐ 356/2025/NĐ-CP (01/01/2026):**
   - **Phân định chủ thể, căn cứ xử lý & hạ tầng:** Sandbox Vòng 1 đang chạy trên **Supabase (AWS region ngoài Việt Nam) và chỉ chứa 100% dữ liệu tổng hợp**; khi xử lý dữ liệu thật ở giai đoạn Pilot/Production, toàn bộ cơ sở dữ liệu được chuyển về hạ tầng đặt tại Việt Nam (**VNPT Cloud Private** hoặc **On-Premise tại trường**) để tránh chuyển dữ liệu xuyên biên giới (**Điều 20**). Trong vận hành thật, **Trường đại học là Bên kiểm soát dữ liệu**, **VNPT (theo hợp đồng cung cấp AI/Cloud)** là **Bên xử lý dữ liệu**; căn cứ xử lý áp dụng theo **Điều 19 Luật 91/2025** (tách rõ trường hợp thực hiện nhiệm vụ quản lý đào tạo theo quy định pháp luật với trường hợp cần sự đồng ý minh bạch của người nộp), đi kèm **Đánh giá tác động xử lý dữ liệu cá nhân (Điều 21)**.
   - **Tối thiểu hóa dữ liệu sang AI:** `VNPT GenAI` **không đọc trực tiếp CSDL sinh viên** (chỉ đọc PDF công khai, số liệu tổng hợp Time-Machine hoặc câu chat đã giả danh RAM; biểu mẫu/thẻ `<100ms` bỏ qua LLM).
   - **Hiện trạng Sandbox:** khi chưa cấu hình API Key VNPT, hệ thống tự chuyển sang Gemini/OpenAI; chức năng đối soát chứng chỉ kế thừa gửi ảnh tới Google Gemini Vision. Vòng 2 sẽ đặt cả hai sau cờ cấu hình, mặc định tắt.
2. **Luật Trí tuệ nhân tạo 134/2025/QH15, NĐ 142/2026 & QĐ 33/2026/QĐ-TTg (ban hành 30/06/2026, hiệu lực 15/08/2026):** Tiền kiểm thủ tục hành chính sinh viên chỉ đối chiếu thành phần hồ sơ và trạng thái quy chế, **không thực hiện tự động kiểm tra, đánh giá kết quả học tập hay xếp hạng người học**, nên theo rà soát sơ bộ **không thuộc Danh mục rủi ro cao tại QĐ 33/2026**. Tuy nhiên, kênh Chatbot và Kiosk giọng nói cần được xét **mức rủi ro trung bình** theo tiêu chí khả năng gây nhầm lẫn về tương tác AI (**Điều 9 NĐ 142/2026**): đội sẽ hoàn tất tự phân loại, **thực hiện nghĩa vụ thông báo kết quả phân loại cho Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng theo NĐ 142/2026**, gắn nhãn minh bạch tương tác AI và tự nguyện duy trì giám sát HITL.
3. **Thông tư 56/2026/TT-BGDĐT (07/07/2026) & NĐ 118/2025 – NĐ 309/2026 (05/08/2026):** Policy Linter sẽ kiểm tra khung trần `2×` / sàn `2/3` thời gian chuẩn của TT 56 (kế hoạch Vòng 2); ở hướng mở rộng Một cửa, SovGate chỉ là lớp hỗ trợ tiền kiểm trước `VNPT-iGate`, ưu tiên đối chiếu dữ liệu số (OCR là kênh dự phòng hồ sơ giấy).

---

## 5. Đối chiếu SLA 2 Phần, Thương mại hóa & Kế hoạch Thí điểm 12 Tuần

### 5.1. Chiến lược Thị trường & Vị trí trong Hệ sinh thái VNPT
- **Ưu tiên 1 — Giáo dục Đại học (Hệ sinh thái Giáo dục Số VNPT):** Do `vnEdu` hiện tập trung mạnh ở khối phổ thông/mầm non (~30.000 trường), **SovGate AI** định vị là **module Policy Intelligence cho khối Đại học – Cao đẳng**, mở rộng mảnh ghép Giáo dục Đại học cho hệ sinh thái Giáo dục Số của VNPT, bắt đầu thí điểm từ **1 Phòng CTSV** với 2–3 thủ tục tần suất cao.
- **Ưu tiên 2 — Hướng mở rộng Một cửa (`VNPT-iGate`):** Triển khai sau khi hoàn tất thí điểm khối Đại học. Kết nối `SovGate AI → Adapter → API được cấp quyền → Hệ thống trường / VNPT-iGate` hiện ở mức thiết kế kiến trúc.
- **So sánh nhanh với giải pháp thay thế:** Khác với **Chatbot RAG thuần** (dễ ảo giác, không có mô phỏng tác động) và **BPM / Rule Engine truyền thống** (phải thuê kỹ sư vẽ luồng thủ công mỗi khi đổi quy chế), **SovGate AI** kết nối trực tiếp đọc PDF tiếng Việt (`VNPT SmartReader` + `VNPT GenAI`) với **Policy Time-Machine** chạy thử tác động trước khi ban hành.

### 5.2. Đối chiếu SLA 2 Phần (Thủ công vs. SovGate AI) & Kế hoạch Thí điểm 12 Tuần
*(Phân định rõ 3 nguồn: (1) Baseline từ 2 phỏng vấn độc lập tại HUTECH + số liệu bối cảnh từ thành viên đội; (2) Hành vi quan sát trên Sandbox với dữ liệu tổng hợp; (3) Mục tiêu giả định cho Pilot 12 tuần).*

| Giai đoạn / Tiêu chí SLA | Quy trình Thủ công *(Baseline khảo sát HUTECH)* | Quy trình có **SovGate AI** *(Lõi cục bộ + Mục tiêu Pilot)* | Khác biệt thực chất |
|---|---|---|---|
| **PHẦN 1: Tiếp nhận, tiền kiểm & Phê duyệt điện tử** | | | |
| • Sinh viên nhập liệu & bắt lỗi thiếu/sai mẫu *(chiếm ~30% nguyên nhân trả hồ sơ — Thầy Lê Trung Hiếu; tỷ lệ trả trên tổng hồ sơ chưa đo baseline)* | **~1–2 phút** nhập; nếu sai/thiếu thường chờ **24h – 5 ngày** mới bị trả đơn | **~1–2 phút** nhập; lỗi thiếu/sai mẫu được bắt **tức thì** khi bấm gửi  | Xử lý sớm nguyên nhân trả đơn do sai/thiếu mẫu ngay bước nhập |
| • Thao tác cán bộ đối soát 1 hồ sơ *(ThS. Đỗ Trần Thành)* | **3 – 5 phút/hồ sơ** (mở 3 phần mềm) | Tiền kiểm tự động + **Cán bộ rà soát & bấm `APPROVE` 1-Click** *(mục tiêu Pilot: ~1,5 phút/hồ sơ)* | Mục tiêu giảm **50–70%** giờ công đối soát lặp lại (**~42 giờ công / 1.000 hồ sơ**) |
| • Chờ duyệt điện tử *(sau khi bấm gửi)* | **24 giờ** → **3–5 ngày** (cao điểm / cuối tuần) | Phản hồi tiền kiểm tức thì; duyệt chính thức theo hàng chờ cán bộ | Minh bạch trạng thái & trích dẫn Điều/Khoản |
| **PHẦN 2: In ấn, đóng mộc đỏ & Nhận bản cứng tại văn phòng** | | | |
| • Sinh viên lên văn phòng CTSV nhận bản giấy có mộc đỏ | Chờ thêm sau duyệt + dễ đi lại mất công khi bị trả đơn | **Vẫn giữ bước lên văn phòng nhận bản cứng theo lịch hẹn Email** *(giả định **0,5–1 ngày làm việc**, chốt theo SLA trường)* | Giảm đi lại nhiều lần; khi bên thứ ba chấp nhận QR *(hoặc tích hợp **VNPT SmartCA**)*, Phần 2 có thể rút về 0 |

- **Lộ trình Nghiệm thu Thí điểm 12 Tuần *(Kế hoạch đề xuất sau Hackathon, chưa có đơn vị ký xác nhận; đơn giá gói & chi phí/hồ sơ hoàn thiện sau khi có biểu giá VNPT AI Vòng 2)*:**
  - *Tuần 1–3:* Phỏng vấn lãnh đạo phòng (kiểm chứng giả thuyết Policy Time-Machine), đo baseline và chốt 2–3 quy chế thí điểm.
  - *Tuần 4–5:* Chạy `VNPT SmartReader` + `VNPT GenAI` sinh bản nháp có trích dẫn, cán bộ đối chiếu độ chính xác.
  - *Tuần 6–8:* Chạy Shadow Replay (`Policy Time-Machine`) trên tập hồ sơ được đơn vị phê duyệt.
  - *Tuần 9–12:* Nghiệm thu 5 KPI (thời gian tiền kiểm, tỷ lệ phân loại đúng, tỷ lệ sót ngoại lệ, số lần cán bộ sửa AI, chi phí/hồ sơ) và đề xuất gói Dự án (`VNPT Cloud Private` / `On-Premise`) hoặc SaaS năm.

---

## 6. Phân kỳ Vòng 2 (4 Ngày), Quản trị Rủi ro & Đội ngũ

### 6.1. Kế hoạch Vòng 2 Khả thi (30/12 – 02/01 · Chuẩn bị Bộ nhãn trước 30/12)
- **Must-have (30/12 – 01/01):** Gắn Live API **`VNPT SmartReader` & `VNPT GenAI`** vào luồng cốt lõi `PDF quy chế → RuleNode JSON có trích dẫn → Cán bộ rà soát → Policy Time-Machine & Executor` + hoàn thiện bộ lọc khóa tuyển sinh.
- **Measurement (01/01 – 02/01):** Chạy bảng đo Mục 4.1B trên **3–5 quy chế PDF thật** (đã gán nhãn trước 30/12), 150–200 câu test và 50 hồ sơ Time-Machine E2E.
- **Stretch goal & Sau Vòng 2:** Triển khai VNPT Cloud (tùy tài nguyên BTC), `VNPT SmartVoice`, `VNPT Mail`, `VNPT SmartCA` PAdES, Cloud KMS, NER tiếng Việt.

### 6.2. Quản trị Rủi ro Kỹ thuật & Vận hành

| Rủi ro chính | Tác động | Phương án phòng ngừa & Fallback |
|---|---|---|
| **Trích xuất PDF sai / Prompt injection trong PDF** | Bản nháp thiếu ngoại lệ hoặc chèn điều kiện sai | AI chỉ sinh `DRAFT`; cán bộ rà từng mốc + **Policy Linter (3 ca đối kháng)**; *Citation Grounding*, chặn trường lạ và khung TT 56 hoàn thiện ở Vòng 2. |
| **Cán bộ duyệt lướt bản nháp AI trích sai** | Đưa luật sai vào vận hành chính thức | Kế hoạch Vòng 2: **tick xác nhận từng mốc mới/sửa**; khuyến nghị chạy **Policy Time-Machine** hiển thị trực quan các hồ sơ bị đảo chiều trước khi Publish. |
| **API VNPT AI chậm, timeout hoặc lỗi kết nối** | Gián đoạn chat / bóc tách PDF | Nộp hồ sơ ưu tiên **Biểu mẫu động & Thẻ `<100ms` (không phụ thuộc LLM)**; lỗi ERP/OCR chuyển `WAITING_SOURCE` (không từ chối nhầm). |
| **Dữ liệu nhạy cảm tự do ngoài phạm vi regex** | Nguy cơ gửi PII nhạy cảm qua khung chat | Khuyến cáo không nhập dữ liệu nhạy cảm tự do trong chat, ưu tiên biểu mẫu cấu trúc; hỗ trợ **On-Premise** và bổ sung NER tiếng Việt sau Vòng 1. |
| **Trường chưa cấp quyền kết nối dữ liệu thật** | Chậm khởi động thí điểm | Chạy Shadow Pilot độc lập trên dữ liệu được phê duyệt hoặc dữ liệu tổng hợp trước khi nối API lõi. |

### 6.3. Đội ngũ Thực hiện — **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH)
*(Thông tin liên hệ cá nhân được lược bỏ theo nguyên tắc tối thiểu hóa PII và đã đăng ký trên Portal BTC).*

| Thành viên | Chuyên ngành | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | Công nghệ Thông tin (HUTECH) | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & Policy Studio UI. |
| **Trần Đức Tài** | Công nghệ Phần mềm (HUTECH) | **Kỹ sư Backend & An ninh Dữ liệu:** Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Tra cứu. |
| **Trần Tấn Đạt** | Học máy và Ứng dụng (HUTECH) | **Kỹ sư AI/ML & Chuyên gia Nghiệp vụ (3 năm quản trị tiếp nhận hồ sơ HUTECH):** Tích hợp VNPT SmartReader, VNPT GenAI, xây dựng bộ nhãn đánh giá Vòng 2 & chuẩn hóa quy chế. |

---

## 7. Kết luận

Từ năm 2027, khi các trường đại học đồng thời vận hành nhiều phiên bản quy chế theo từng khóa tuyển sinh dưới khung **Thông tư 56/2026/TT-BGDĐT**, **SovGate AI** giải quyết trực diện bài toán quản trị quy chế: **chuyển văn bản PDF thành bản nháp có trích dẫn, chạy mô phỏng tác động trước khi ban hành (`Policy Time-Machine`), và vận hành tiền kiểm xác định với con người giữ quyền quyết định cuối cùng** trên **`VNPT SmartReader`** và **`VNPT GenAI`**. Đội **AgentX Prime** sẵn sàng bước vào **Vòng 2 (30/12 – 02/01)** với bộ nhãn chuẩn bị sẵn để kiểm chứng trực tiếp trên API VNPT AI thật.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy Impact & Pre-Check Engine*
