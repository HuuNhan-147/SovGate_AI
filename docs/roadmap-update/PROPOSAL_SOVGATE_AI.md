# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL — BẢN TIẾNG VIỆT)
## **SovGate AI** — *Sovereign Policy Impact & Pre-Check Engine*
### Nền tảng Tiền kiểm Quy chế Xác định & Mô phỏng Tác động Chính sách trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Thị trường thí điểm ưu tiên 1:** Giáo dục Đại học (mở rộng mảnh ghép ĐH–CĐ cho Hệ sinh thái Giáo dục Số VNPT / `vnEdu`)  
> **Hướng mở rộng kiến trúc (Ưu tiên 2):** Hỗ trợ tiền kiểm thành phần hồ sơ Một cửa 2 cấp (`VNPT-iGate`)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — chi tiết tại Mục 7.3)  
> **Trạng thái hiện tại:** Đã hoàn thiện bản mẫu Demo Sandbox trên dữ liệu tổng hợp (phần trích xuất PDF đang ở chế độ adapter mô phỏng, sẵn sàng gắn API Key **VNPT AI** thật tại Vòng 2)  
> **Phiên bản tài liệu:** 4.0 — Bản Đầy Đủ Nộp Vòng 1 (Song hành bản Tiếng Anh `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)

---

## 1. Tóm tắt Điều hành (Executive Summary)

> **Mỗi mùa cao điểm vay vốn hay nghĩa vụ quân sự, sinh viên chờ 3–5 ngày mới biết đơn bị trả do sai mẫu, trong khi cán bộ Phòng Công tác Sinh viên (CTSV) quá tải đối soát thủ công trên 3 phần mềm rời rạc — và từ năm 2027, sau hạn sửa quy chế của Thông tư 56/2026/TT-BGDĐT, các trường đại học còn phải vận hành song song nhiều phiên bản quy chế theo từng khóa tuyển sinh.**  
> **Định vị cốt lõi:** **SovGate AI** giải quyết trọn vẹn 2 tầng bài toán trên một nền tảng có chủ quyền: **(1) Vận hành hàng ngày:** chạy **bộ máy tiền kiểm xác định 5 nhánh** tách biệt AI khỏi quyền phán quyết để con người duyệt 1 chạm; **(2) Quản trị quy chế đa đơn vị:** thay vì chờ kỹ sư sửa mã nguồn mỗi lần đổi quy chế, cán bộ tải thẳng văn bản PDF để `VNPT SmartReader` + `VNPT GenAI` trích xuất bản nháp có trích dẫn Điều/Khoản và chạy **mô phỏng tác động trên hồ sơ lịch sử trước khi ban hành (`Policy Time-Machine`)**.

### Minh bạch kế thừa & Bước nhảy vọt
Đội thi kế thừa kinh nghiệm thực tế từ đồ án nguyên mẫu đơn trường trước đây (`EduRef`), đồng thời tái kiến trúc toàn diện thành nền tảng quản trị quy chế động có chủ quyền cho **VNPT AI Hackathon 2026**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây (`EduRef`) | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Phạm vi đơn vị** | Đóng cứng 5 biểu mẫu học vụ cho 1 trường duy nhất. | **Đa đơn vị (Multi-Tenant):** Hỗ trợ nhiều trường/đơn vị với biểu mẫu & quy chế độc lập không hardcode. |
| **Quản trị quy chế** | Viết cứng `if/else`, mỗi lần đổi quy chế tốn 1–2 tuần nhờ IT sửa code. | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Tải PDF sinh bản nháp có trích dẫn, mô phỏng tác động trước khi ký, xuất bản & thu hồi trên giao diện quản trị. |
| **Chủ quyền & Pháp lý 2026** | Gọi LLM nước ngoài; chưa có lớp giả danh dữ liệu. | Thiết kế hướng tới xử lý nội địa trên **VNPT AI**, đối chiếu **Luật BVDLCN 91/2025/QH15**, **Luật AI 134/2025/QH15** & **TT 56/2026/TT-BGDĐT**. |
| **Tương tác & Đầu ra** | Chỉ có khung chat văn bản & màn hình duyệt nội bộ. | **3 chế độ tương tác** (Biểu mẫu động · Thẻ thao tác trực tiếp · Tùy chọn SmartVoice Kiosk) + Email hẹn bản cứng + QR đối chiếu bản ghi + Sổ cái 2 lớp SHA-256. |

---

## 2. Đặt vấn đề: Nỗi đau Thực tế, Nghịch lý Thẩm định & Bài toán năm 2027

### 2.1. Bằng chứng Khảo sát Thực tế tại ĐH HUTECH (tháng 09–10/2026)
Xuất phát điểm của dự án không phải là bài toán công nghệ trên giấy, mà từ thực tiễn vận hành tại Trường ĐH Công nghệ TP.HCM — HUTECH (quy mô >40.000 sinh viên):
- **Phỏng vấn độc lập #1 — ThS. Đỗ Trần Thành** *(Phó Trưởng phòng Công tác Sinh viên, Giám đốc Trung tâm Hỗ trợ Sinh viên HUTECH)*: Quy trình xử lý thủ công ngày thường giải quyết trong **24 giờ**, nhưng vào đợt cao điểm (nghĩa vụ quân sự, vay vốn ngân hàng chính sách) đơn dồn hàng nghìn hồ sơ kéo dài **3 ngày** và lên tới **5 ngày làm việc** nếu vướng Thứ Bảy/Chủ Nhật; mỗi tờ giấy cán bộ phải mở tay **3 phần mềm** (CSDL Đào tạo, Cổng Tài chính, Sổ công văn CTSV), tốn **3–5 phút đối soát/hồ sơ**.
- **Phỏng vấn độc lập #2 — Thầy Lê Trung Hiếu** *(Trợ lý Trưởng phòng Đào tạo HUTECH, phụ trách Hệ thống Học vụ Điện tử)*: Tình trạng sinh viên nộp sai biểu mẫu hoặc thiếu dữ kiện chiếm gần **30% nguyên nhân trả hồ sơ**.
- **Số liệu bối cảnh từ thành viên đội:** Lưu lượng tham chiếu **36.994 biểu mẫu/năm học** trên toàn cổng dịch vụ sinh viên HUTECH do thành viên **Trần Tấn Đạt** *(3 năm tham gia quản trị tiếp nhận & xử lý hồ sơ học vụ tại HUTECH)* cung cấp — công bố minh bạch đây là số liệu bối cảnh nội bộ (**không tính là phỏng vấn độc lập**) và sẽ đối chiếu lại baseline chính thức cùng nhà trường khi triển khai thí điểm.

### 2.2. Nghịch lý Thẩm định Học vụ (The Verification Dilemma)
Công tác tiếp nhận và xét duyệt đơn hành chính truyền thống luôn mắc kẹt giữa hai cực:
- **Nếu nới lỏng quy trình để duyệt nhanh cho kịp hạn của sinh viên:** Nguy cơ bỏ lọt sinh viên đang nợ học phí, đang bảo lưu hoặc đã thôi học (`DROPPED_OUT`). Đặc biệt với *Giấy xác nhận tạm hoãn Nghĩa vụ Quân sự* gửi Ban Chỉ huy Quân sự địa phương, việc cấp sai đối tượng gây hậu quả pháp lý trực tiếp cho Nhà trường.
- **Nếu siết chặt đối soát thủ công trên 3 phần mềm:** Hàng nghìn đơn dồn ứ vào mùa cao điểm khiến thời gian chờ kéo dài **3–5 ngày**. Nhiều sinh viên chỉ biết đơn bị trả về sau nhiều ngày chờ đợi mà không rõ sai ở điều khoản nào, dẫn tới đi lại nhiều lần và bức xúc.
- **Nếu đưa Chatbot RAG thông thường vào thay thế:** Các mô hình ngôn ngữ trả lời tự do dễ bị ảo giác, bỏ sót điều khoản ngoại lệ, dễ bị sinh viên dùng kỹ thuật dẫn dắt (*"Trưởng phòng đã đồng ý miệng"*) để ép duyệt, đồng thời việc đẩy dữ liệu cá nhân ra hạ tầng nước ngoài làm phát sinh rủi ro tuân thủ pháp luật Việt Nam.

### 2.3. Lý do "Vì sao lúc này?" & Cấu trúc 2 Tầng Giá trị
- **Bài toán vận hành đa phiên bản từ năm 2027:** **Thông tư 56/2026/TT-BGDĐT** (hiệu lực 07/07/2026, thay thế Thông tư 08/2021/TT-BGDĐT; quy định khung thời gian đào tạo tối đa `2×` và tối thiểu `2/3` thời gian chuẩn) yêu cầu các trường đại học ban hành quy chế đào tạo mới trước **31/12/2026**, trong khi các khóa tuyển sinh cũ vẫn áp dụng quy chế tại thời điểm tuyển sinh. Do đó, từ năm 2027 trở đi, các trường buộc phải **vận hành song song nhiều phiên bản quy chế theo từng khóa tuyển sinh**.
- **Cấu trúc 2 tầng giá trị bổ trợ lẫn nhau:**
  1. **Tầng Vận hành Hàng ngày:** **Bộ máy Tiền kiểm Xác định & Duyệt 1-Click** giải quyết trực tiếp bài toán quá tải lặp lại mỗi ngày cho Phòng CTSV.
  2. **Tầng Quản trị Quy chế Định kỳ:** **PDF-to-Policy Copilot & Policy Time-Machine** giúp nhà trường cập nhật quy chế không cần sửa code và xem trước tác động mỗi khi mở phiên bản mới theo kỳ/năm học. *(Ghi chú trung thực: Nỗi đau "lãnh đạo lo ngại tác động đột ngột khi siết quy chế nội bộ" hiện là **giả thuyết sản phẩm** sẽ được phỏng vấn kiểm chứng trực tiếp cùng lãnh đạo Phòng CTSV trong Tuần 1–3 của giai đoạn thí điểm).*

---

## 3. Giải pháp `SovGate AI`: Kiến trúc 2 Tầng & Giải thích Trực quan

### 3.1. Kiến trúc Điều phối Máy chủ (Server-Side Orchestration)
**SovGate AI** tách bạch tuyệt đối 3 vai trò: **AI chỉ đọc ngôn ngữ & đề xuất bản nháp** → **Máy chủ chạy luật xác định** → **Cán bộ có thẩm quyền giữ quyền quyết định cuối cùng**.

```text
[TẦNG 1: VẬN HÀNH HÀNG NGÀY — TIỀN KIỂM XÁC ĐỊNH TRÊN 1 HỒ SƠ]
  Sinh viên (Biểu mẫu động / Thẻ thao tác trực tiếp / Chat)
        │                                       │
        │ (Chat: qua PII Vault giả danh RAM)    │ (Biểu mẫu & Thẻ trực tiếp: bỏ qua LLM)
        ▼                                       │
  VNPT GenAI (chỉ trích xuất ý định & trường)   │
        └───────────────┬───────────────────────┘
                        ▼
  Dynamic Policy Executor (AND/OR xác định · 5 nhánh HITL · đọc CSDL nội bộ trường)
                        │
                        ▼
  Cán bộ bấm APPROVE / REJECT ──► Email hẹn bản cứng mộc đỏ + QR đối chiếu bản ghi + Sổ cái 2 lớp

[TẦNG 2: NHÂN RỘNG ĐA ĐƠN VỊ & CẤU HÌNH ĐỘNG TỪ PDF — POLICY STUDIO]
  Mỗi trường một quy chế (không hardcode) ──► Tải PDF quy chế ──► VNPT SmartReader + VNPT GenAI (DRAFT + trích dẫn)
                                                                          │
                                                                          ▼
  Cán bộ rà soát & đối chiếu ──► Policy Linter (3 ca đối kháng + khung TT 56) ──► Policy Time-Machine ──► Publish
```

### 3.2. Giải thích 6 Khái niệm Cốt lõi bằng Hình tượng Đời thường
Để cả lãnh đạo nghiệp vụ lẫn hội đồng kỹ thuật dễ dàng hình dung cách hệ thống vận hành:
1. **`VNPT GenAI` (Nhân viên tiếp nhận tại quầy số 1):** Chỉ lắng nghe câu hỏi tiếng Việt của sinh viên và ghi chép lại ý định, thông tin vào phiếu; **tuyệt đối không có quyền tra trực tiếp sổ học phí hay tự ký duyệt đơn**.
2. **`Reversible PII Vault` (Phong bì che thông tin cá nhân trong RAM):** Trước khi chuyển câu chat sang `VNPT GenAI`, phong bì này tạm che CCCD, số điện thoại, email, địa chỉ bằng mã giả danh ngẫu nhiên (nonce) trong bộ nhớ RAM và **tự hủy bảng ánh xạ ngay sau lượt xử lý**.
3. **`Dynamic Policy Executor` (Cuốn sổ tay quy chế chạy bằng máy chủ):** Đọc đúng các điều kiện `AND/OR` đã được Nhà trường phê duyệt để đối chiếu với dữ liệu gốc (tình trạng học vụ, học phí, hạn ngạch). Dù người nộp có dùng lời lẽ thuyết phục hay tìm cách ép quyền qua khung chat, quyết định tiền kiểm vẫn tuân thủ tuyệt đối theo luật đã công bố.
4. **`PDF-to-Policy Copilot` (Trợ lý soạn thảo quy chế):** Thay vì để kỹ sư viết tay hàng trăm dòng `if/else` mỗi khi đổi quy chế, cán bộ tải thẳng văn bản PDF lên để `VNPT SmartReader` và `VNPT GenAI` đề xuất bản nháp cấu trúc kèm trích dẫn Điều/Khoản cho cán bộ rà soát.
5. **`Policy Time-Machine` (Phòng thử nghiệm quy chế trước khi ban hành):** Trước khi lãnh đạo ký ban hành bản quy chế mới, hệ thống chạy thử bản dự thảo trên tập hồ sơ lịch sử đã tối thiểu hóa PII để thấy ngay bao nhiêu hồ sơ chuyển tiếp bị đổi kết quả và điều khoản nào dễ gây nghẽn.
6. **`Human-in-the-Loop` (Vòng kiểm soát của Con người):** AI chỉ là trợ lý tiền kiểm và soạn thảo; mọi quyết định ban hành quy chế mới (`Publish`), phê duyệt (`APPROVE`), từ chối (`REJECT`) hay thu hồi hồ sơ (`ROLLBACK`) đều do **cán bộ có thẩm quyền trực tiếp thực hiện và chịu trách nhiệm**.

### 3.3. Chi tiết Luồng Sản phẩm Cốt lõi (Theo mạch Nhân → Quả)
1. **Bước 1 — Tiền kiểm Xác định 5 Nhánh (`Dynamic Policy Executor`):** Giải quyết ngay nút thắt hàng ngày bằng cách phân loại minh bạch mọi hồ sơ ngay khi sinh viên bấm gửi (chi tiết 5 nhánh tại Mục 4.1).
2. **Bước 2 — Nhân rộng Đa đơn vị (`Multi-Tenant`) & `PDF-to-Policy Copilot` + `Policy Linter`:**
   - Vì mỗi trường đại học có chương trình đào tạo và quy chế khác nhau (VD: chương trình mẫu 4 năm ở ĐH Công nghệ vs. 6 năm kèm kiểm tra biên lai thực tập bệnh viện ở ĐH Y Dược mẫu, hay mở rộng sang tiền kiểm Một cửa) và thay đổi theo từng năm học nên không thể viết cứng bằng mã nguồn.
   - Khi cán bộ tải PDF quy chế lên, `VNPT SmartReader` đọc văn bản nhiều trang kèm bảng biểu theo cấu trúc Chương/Điều/Khoản, `VNPT GenAI` sinh bản **Nháp (`DRAFT`)** `RuleNode JSON` có trích dẫn nguồn.
   - **4 chốt chặn lỗi trích xuất AI:** (a) *Citation Grounding* đối chiếu chuỗi trích dẫn có tồn tại thật trong văn bản gốc; (b) *Fail-Closed Schema & `FactCatalog` Whitelist* chặn mọi trường/toán tử ngoài danh mục cho phép; (c) *TT 56 Bounds Guard* chặn cấu hình vượt trần `2×` hoặc dưới sàn `2/3` thời gian chuẩn; (d) *Anti-Rubber-Stamping Checklist* buộc cán bộ tick xác nhận từng mốc mới/sửa trước khi Publish để chống rủi ro duyệt lướt.
   - **Xử lý điều khoản tham chiếu chéo phức tạp:** Vòng 2 tập trung bóc tách điều khoản đơn và điều kiện phẳng `AND`/`OR` nối tiếp; mọi điều khoản lồng ghép hoặc **tham chiếu chéo giữa nhiều Điều** *(VD: "trừ trường hợp quy định tại Khoản 3 Điều 12")* được tự động gắn cờ **`MANUAL_REVIEW`** để cán bộ biên tập trực tiếp trên Policy Studio thay vì để AI tự suy diễn.
   - **Policy Linter (3 ca kiểm thử đối kháng):** Trước khi xuất bản, Linter quét xung đột thứ tự luật (shadowing) và chạy **3 ca đối kháng bắt buộc**: (1) *Ca cấm cứng* (`DROPPED_OUT`/`RESERVED` không lọt `PRECHECK_PASSED`), (2) *Ca ngoại lệ/học phí* (phải rẽ nhánh `ESCALATE_TO_STAFF`), và (3) *Ca lỗi nguồn ERP* (`TIMEOUT` phải vào `WAITING_SOURCE`, không từ chối nhầm).
3. **Bước 3 — `Policy Time-Machine` (Mô phỏng Tác động trước khi Ban hành):**
   - **Phạm vi đúng Thông tư 56/2026:** Do quy chế đào tạo mới áp dụng cho khóa tuyển sinh từ 2026 (khóa cũ giữ quy chế tại thời điểm tuyển sinh trừ khi trường áp dụng quy định có lợi hơn), `Policy Time-Machine` phục vụ **quy chế hành chính nội bộ CTSV áp dụng cho sinh viên hiện hành** và **phân tích giả định (what-if)** khi trường cân nhắc mở rộng điều khoản mới cho khóa cũ. Mỗi bản quy chế gắn trường phạm vi khóa tuyển sinh (bộ lọc khóa tự động hoàn thiện ở Vòng 2).
   - Chạy mô phỏng chỉ-đọc so sánh bản `ACTIVE` và `DRAFT` trên tập hồ sơ lịch sử đã giả danh, tối thiểu hóa PII → xuất **Ma trận Đảo chiều Phán quyết** và gợi ý **Chuyển tiếp An toàn** (chuyển mốc gây sốc sang *Chuyển Cán bộ thẩm định* kèm nhắc bổ sung điều khoản chuyển tiếp vào văn bản ban hành; mốc an toàn bắt buộc giữ khóa cứng).

### 3.4. Minh họa End-to-End Phương pháp AI (Từ Điều khoản PDF → Luật JSON → Thay đổi `v1.0 → v1.1`)
*(Minh bạch: Ở Demo Sandbox Vòng 1, bước bóc tách PDF→JSON dùng adapter mô phỏng; từ `RuleNode JSON` → `Policy Linter` → `Policy Time-Machine` vận hành trực tiếp trên mã nguồn `DynamicPolicyExecutor.js` hỗ trợ điều kiện phẳng `AND`/`OR` trên từng mốc và nối tuần tự nhiều mốc).*

**Bước 1 — Đoạn quy chế đầu vào (PDF) & Cấu trúc `RuleNode JSON` khớp logic:**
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

**Bước 2 — Chạy thử `Policy Time-Machine` (`v1.0 → v1.1`) trên tập hồ sơ mô phỏng:**
- Khi so sánh `v1.0` (chưa có `node_duration_v1_1`) với `v1.1` (đặt `BLOCK_PRECHECK` cho `yearsEnrolled > 4`), Ma trận Đảo chiều cảnh báo ngay nhóm hồ sơ sinh viên năm 4,5–6 đang từ `PRECHECK_PASSED` bị chuyển sang `BLOCK_PRECHECK` đột ngột tại Điều 4, Khoản 2.
- Cán bộ bấm **Chuyển tiếp An toàn** → chuyển `onMatch.decision` thành `ESCALATE_TO_STAFF` (đưa số ca bị chặn đột ngột về `0` trong khi mốc cấm cứng `DROPPED_OUT` giữ nguyên khóa) → qua **Policy Linter (3/3 ca đối kháng)** → Publish `v1.1`.

---

## 4. Cơ chế 5 Nhánh Phán quyết & Vòng Kiểm soát Tối cao của Con người

### 4.1. Chi tiết 5 Nhánh Tiền kiểm của `Dynamic Policy Executor`

| Nhánh tiền kiểm | Dấu hiệu nhận diện | Hành vi của hệ thống | Trách nhiệm giải trình |
|---|---|---|---|
| **1. `PRECHECK_PASSED`** *(Đủ điều kiện)* | Hồ sơ đầy đủ trường bắt buộc, thỏa mãn mọi điều kiện quy chế của phiên bản đang hiệu lực. | Đưa vào nhóm sẵn sàng để cán bộ bấm **`APPROVE` 1-Click**, không cần mở tay 3 phần mềm đối soát lại. | Lưu vết từng mốc điều kiện đã kiểm tra kèm `policyVersion` áp dụng. |
| **2. `ASK_CLARIFICATION`** *(Thiếu / sai mẫu)* | Thiếu trường bắt buộc, sai định dạng hoặc thiếu minh chứng đính kèm. | Dừng ngay lúc sinh viên bấm gửi, tô sáng đúng ô thiếu/sai để bổ sung tức thì. | Ngăn hồ sơ thiếu sót lọt vào hàng chờ cán bộ, giải quyết sớm nguyên nhân trả đơn. |
| **3. `BLOCK_PRECHECK`** *(Chưa đạt điều kiện)* | Chạm điều kiện chặn trong quy chế (VD: tình trạng thôi học/bảo lưu). | Hiển thị cảnh báo rõ căn cứ Điều/Khoản; **người nộp vẫn giữ quyền gửi hồ sơ chính thức lên cán bộ tiếp nhận**. | Bảo đảm quyền nộp hồ sơ và nhận phản hồi từ con người có thẩm quyền. |
| **4. `ESCALATE_TO_STAFF`** *(Ngoại lệ)* | Vượt thời gian đào tạo chuẩn cần xét gia hạn, chưa đóng học phí kèm chưa xác thực biên lai, hoặc vượt hạn ngạch cấp lại. | Đóng gói toàn bộ dữ kiện thành **Context Capsule** chuyển thẳng lên hàng đợi của Cán bộ. | Bảo vệ ranh giới thẩm quyền: AI tuyệt đối không tự duyệt ngoại lệ. |
| **5. `WAITING_SOURCE`** *(Lỗi nguồn dữ liệu)* | Cổng ERP/học phí tạm timeout hoặc mất kết nối. | Gom nhóm hồ sơ thành `Incident` chờ nguồn phục hồi, tuyệt đối không từ chối nhầm. | Khi nguồn phục hồi, cán bộ kiểm tra lại hàng loạt theo đúng `policyVersion` gốc (`Version Pinning`). |

### 4.2. Hàng đợi Cán bộ, Minh họa `Context Capsule` & 3 Quyền năng của Con người
Khi một hồ sơ được chuyển lên bàn Cán bộ (`ESCALATE_TO_STAFF`), cán bộ không phải đọc lại toàn bộ lịch sử trò chuyện mà nhìn thấy ngay một **Context Capsule** súc tích:
> **Minh họa Context Capsule trên màn hình Cán bộ:**  
> - **Mã hồ sơ:** `XNSV-2026-0412` · Phiên bản quy chế áp dụng: `v1.1`  
> - **Căn cứ chuyển tiếp:** Chạm mốc *Điều 4, Khoản 2* (chưa ghi nhận hoàn thành học phí trên ERP và biên lai OCR chưa xác thực tự động).  
> - **Tài liệu đính kèm:** Ảnh biên lai lưu tạm mã hóa thời hạn ngắn (TTL) để cán bộ trực tiếp đối chiếu, tự xóa ngay sau khi xử lý xong.  
> - **Thao tác 1 chạm:** `[Phê duyệt (APPROVE)]` · `[Yêu cầu bổ sung]` · `[Từ chối có lý do (REJECT)]`

Con người nắm giữ **3 quyền kiểm soát tối cao** trong toàn bộ vòng đời hồ sơ:
1. **Quyền Phê duyệt (`APPROVE`):** Cán bộ duyệt nhanh hồ sơ sạch hoặc phê duyệt ngoại lệ có ghi chú; hệ thống gửi Email hẹn lịch nhận bản cứng có mộc đỏ (tự trừ cuối tuần/lễ Tết) và sinh mã QR đối chiếu bản ghi.
2. **Quyền Từ chối có căn cứ (`REJECT`):** Nhập lý do chính thức kèm điều khoản quy chế gửi phản hồi minh bạch cho sinh viên.
3. **Quyền Hoàn tác & Thu hồi tức thì (`ROLLBACK / REVOKE`):** Nếu phát hiện gian lận hoặc sai sót sau khi duyệt, cán bộ bấm thu hồi 1 chạm → hồ sơ chuyển trạng thái hủy, mã QR tra cứu lập tức chuyển sang trạng thái **`REVOKED`** và ghi nối block thu hồi vào sổ cái kiểm toán.

---

## 5. Các Phân hệ Chức năng, Công nghệ & Chủ quyền Dữ liệu (Pháp lý 2026)

### 5.1. Bốn Phân hệ Giao diện & Bảng Phân công Công nghệ
Hệ thống được tổ chức thành 4 phân hệ đồng bộ trên kiến trúc **Zero-Trust Client** (toàn bộ logic kiểm tra quyền, chạy luật và ghi sổ cái nằm hoàn toàn tại máy chủ):

| Phân hệ giao diện | Đối tượng sử dụng | Chức năng trọng tâm |
|---|---|---|
| **1. Cổng Người dùng Đa phương thức** | Sinh viên / Công dân | 3 chế độ tương tác song song: **Biểu mẫu động** theo phiên bản quy chế, **Thẻ thao tác trực tiếp** (bỏ qua LLM), Chat tiếng Việt qua `PII Vault`, và tùy chọn **VNPT SmartVoice Kiosk** (REST batch). |
| **2. Admin Policy Studio (4 Tab)** | Quản trị viên / Lãnh đạo phòng | Cấu hình đa đơn vị (`hutech`, `med_uni_sample` — ĐH Y Dược mẫu 6 năm, `ward_one_stop` — mở rộng Một cửa); tải PDF sinh bản Nháp; chạy **Policy Time-Machine**, **Policy Linter**, xuất bản & Rollback phiên bản. |
| **3. Trung tâm Vận hành Cán bộ & Incident Recovery** | Cán bộ CTSV / Tiếp nhận | Xử lý hàng đợi duyệt 1-Click, xem **Context Capsule**, đối chiếu lịch sử kiểm tra nối tiếp (`CaseCheck Timeline`), gom lỗi nguồn ERP (`Incident Recovery` + `Version Pinning`) và cấu trúc biểu mẫu cũ (`Immutable Schema Rendering`). |
| **4. Sổ cái Two-Layer SHA-256 & Cổng QR Đối chiếu** | Thanh tra / Bên thứ ba | Chuỗi băm 2 lớp tách payload PII khỏi chuỗi băm trạng thái nghiệp vụ để phát hiện sửa đổi nhật ký ngay cả khi xóa PII đúng hạn; trang công khai `/verify/:recordHash` hiển thị rõ **"Bản ghi phê duyệt khớp hệ thống — chưa thay thế chữ ký số hoặc bản đóng dấu"** *(adapter dự kiến tích hợp ký số PAdES `VNPT SmartCA` ở Pilot/Production)*. |

- **Ngăn xếp công nghệ:** Giao diện **React 18 + Vite + TailwindCSS**; Máy chủ **Node.js (Express + Socket.IO + Prisma ORM)**; Cơ sở dữ liệu **PostgreSQL**; Bảo mật **JWT + RBAC + Cô lập 3 lớp theo `tenantCode` + Two-Layer Salted SHA-256**; Lõi AI sử dụng **VNPT SmartReader** và **VNPT GenAI**.
- **Minh bạch mã nguồn mở:** Các thư viện điều phối cục bộ dùng giấy phép **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); toàn bộ suy luận AI cốt lõi sử dụng **VNPT AI** (sẽ xác nhận danh mục phụ trợ với BTC tại Vòng 2).

### 5.2. Khung Pháp lý 2026 & Ranh giới Trách nhiệm Dữ liệu
1. **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & NĐ 356/2025/NĐ-CP (01/01/2026):**
   - **Phân định chủ thể, căn cứ xử lý & hạ tầng:** Bản Demo Sandbox Vòng 1 đang chạy trên **Supabase (AWS region ngoài Việt Nam) và chỉ chứa 100% dữ liệu tổng hợp**; khi xử lý dữ liệu thật ở Pilot/Production, toàn bộ CSDL được chuyển về hạ tầng đặt tại Việt Nam (**VNPT Cloud Private** hoặc **On-Premise trên máy chủ trường**) để tránh chuyển dữ liệu xuyên biên giới (**Điều 20**). Trong vận hành thật, **Trường đại học là Bên kiểm soát dữ liệu**, **VNPT (theo hợp đồng AI/Cloud)** là **Bên xử lý dữ liệu**; căn cứ xử lý tuân thủ **Điều 19 Luật 91/2025** (tách rõ nhiệm vụ quản lý đào tạo theo luật định với trường hợp cần sự đồng ý minh bạch của người nộp), đi kèm **Đánh giá tác động xử lý dữ liệu cá nhân (Điều 21)**.
   - **Tối thiểu hóa dữ liệu sang AI:** `VNPT GenAI` **không đọc trực tiếp CSDL sinh viên** (chỉ đọc PDF quy chế công khai, số liệu tổng hợp Time-Machine hoặc câu chat đã giả danh RAM; biểu mẫu động và thẻ thao tác trực tiếp bỏ qua hoàn toàn LLM). *Giới hạn hiện tại:* `Reversible PII Vault` dùng regex cho PII cấu trúc và chưa có NER tiếng Việt cho văn bản tự do; giao diện khuyến cáo không nhập dữ liệu nhạy cảm tự do trong chat, ưu tiên biểu mẫu cấu trúc và bổ sung NER sau Vòng 1.
2. **Luật Trí tuệ nhân tạo 134/2025/QH15, NĐ 142/2026 & QĐ 33/2026/QĐ-TTg (ban hành 30/06/2026, hiệu lực 15/08/2026):** Tiền kiểm thủ tục hành chính sinh viên chỉ đối chiếu thành phần hồ sơ và điều kiện quy chế, **không thực hiện tự động kiểm tra, đánh giá kết quả học tập hay xếp hạng người học**, nên theo rà soát sơ bộ **không thuộc Danh mục rủi ro cao tại QĐ 33/2026**. Tuy nhiên, kênh Chatbot và Kiosk giọng nói cần được xét **mức rủi ro trung bình** theo tiêu chí khả năng gây nhầm lẫn về tương tác AI (**Điều 9 NĐ 142/2026**): đội sẽ hoàn tất tự phân loại, **thực hiện nghĩa vụ thông báo kết quả phân loại cho Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng theo NĐ 142/2026**, gắn nhãn minh bạch tương tác AI và tự nguyện duy trì giám sát HITL.
3. **Thông tư 56/2026/TT-BGDĐT (07/07/2026) & NĐ 118/2025 – NĐ 309/2026 (05/08/2026):** Policy Linter kiểm tra giới hạn khung trần `2×` / sàn `2/3` thời gian chuẩn của Thông tư 56; ở hướng mở rộng Một cửa, SovGate chỉ là lớp hỗ trợ tiền kiểm trước `VNPT-iGate`, ưu tiên đối chiếu dữ liệu số (OCR là kênh dự phòng hồ sơ giấy).

---

## 6. Kế hoạch Đo lường Vòng 2, Đối chiếu SLA 2 Phần & Thương mại hóa

### 6.1. Hiện trạng Sandbox Vòng 1 & Kế hoạch Đánh giá trên Live API VNPT AI (Vòng 2: 30/12 – 02/01)
- **Trạng thái hiện tại (Vòng 1):** Bản mẫu Demo Sandbox đã hoàn tất kiểm thử phần mềm tự động cho luồng logic lõi trên dữ liệu tổng hợp; phần trích xuất PDF và suy luận ngôn ngữ đang ở dạng adapter sẵn sàng, **chưa có kết quả đánh giá độ chính xác AI trên API VNPT AI thật**.
- **Kế hoạch Đánh giá Định lượng Vòng 2 (4 ngày · chuẩn bị sẵn bộ gán nhãn cho 3–5 quy chế PDF thật trước ngày 30/12):**

| Hạng mục đo | Chỉ số cụ thể (Đủ Precision & Recall) | Tập kiểm thử & Baseline (chuẩn bị trước 30/12) | KPI mục tiêu |
|---|---|---|---|
| **VNPT SmartReader** | **F1 tách Điều/Khoản** & **Độ đúng ô bảng** | 3–5 quy chế PDF thật (so sánh với **baseline tách bằng regex truyền thống**) | **F1 ≥ 0,95** (vượt baseline) · Bảng **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Precision & Recall mốc điều kiện**, **Precision & Recall ngoại lệ** & **Độ đúng ngữ nghĩa trích dẫn** *(do người chấm)* | Cùng 3–5 quy chế (cán bộ đối chiếu tay) | Mốc **P/R ≥ 90%** · Ngoại lệ **P/R ≥ 85%** · Trích dẫn đúng nghĩa **≥ 90%** |
| **VNPT GenAI (Runtime)** | **Precision / Recall / Slot Accuracy** theo từng trường | 150–200 câu tiếng Việt tự nhiên giữ riêng | **≥ 90%** trên các trường chính |
| **Policy Time-Machine (E2E)** | **Độ khớp đối chiếu tay** trên bản nháp AI đã cán bộ duyệt | 50 hồ sơ đối chiếu 2 phiên bản | **100%** khớp đáp án gán tay |

> **Phương án khi không đạt KPI ở Vòng 2:** Hệ thống **không bao giờ tự Publish** — mọi bản nháp đều qua bước cán bộ chỉnh tay trên Policy Studio; đồng thời đội tách nhỏ đoạn PDF theo từng Điều, bổ sung ví dụ few-shot theo loại bảng bị lỗi và báo cáo minh bạch tỷ lệ lỗi thực tế ở Vòng 2.

### 6.2. Định vị Thị trường, Đối chiếu SLA 2 Phần & Kế hoạch Thí điểm 12 Tuần
- **Ưu tiên 1 — Giáo dục Đại học (Hệ sinh thái Giáo dục Số VNPT):** Do `vnEdu` hiện tập trung chủ yếu ở khối phổ thông/mầm non (~30.000 trường), **SovGate AI** định vị là **module Policy Intelligence cho khối Đại học – Cao đẳng**, mở rộng mảnh ghép Giáo dục Đại học cho hệ sinh thái Giáo dục Số VNPT, bắt đầu từ **1 Phòng CTSV** (2–3 thủ tục tần suất cao).
- **Ưu tiên 2 — Hướng mở rộng Một cửa (`VNPT-iGate`):** Triển khai sau khi hoàn tất thí điểm khối Đại học. Sơ đồ tích hợp `SovGate AI → Adapter → API được cấp quyền → Hệ thống trường / VNPT-iGate` hiện ở mức thiết kế kiến trúc.
- **So sánh nhanh với giải pháp thay thế:** Khác với **Chatbot RAG thuần** (dễ ảo giác, không có mô phỏng tác động) và **BPM / Rule Engine truyền thống** (phải thuê kỹ sư vẽ luồng thủ công mỗi khi đổi quy chế), **SovGate AI** nối trực tiếp đọc PDF tiếng Việt (`VNPT SmartReader` + `VNPT GenAI`) với **Policy Time-Machine** chạy thử tác động trước khi ban hành.

**Đối chiếu SLA 2 Phần (Thủ công từ Khảo sát HUTECH vs. Mục tiêu Pilot với SovGate AI):**

| Giai đoạn / Tiêu chí SLA | Quy trình Thủ công *(Baseline khảo sát HUTECH)* | Quy trình có **SovGate AI** *(Thiết kế vận hành & Mục tiêu Pilot)* | Khác biệt thực chất |
|---|---|---|---|
| **PHẦN 1: Tiếp nhận, tiền kiểm & Phê duyệt điện tử** | | | |
| • Sinh viên nhập liệu & bắt lỗi thiếu/sai mẫu *(chiếm ~30% nguyên nhân trả hồ sơ — Thầy Lê Trung Hiếu; tỷ lệ trả trên tổng hồ sơ chưa đo baseline)* | **~1–2 phút** nhập; nếu sai/thiếu thường chờ **24h – 5 ngày** mới bị trả đơn | **~1–2 phút** nhập; lỗi thiếu/sai mẫu được bắt **tức thì** ngay khi bấm gửi | Xử lý sớm nguyên nhân trả đơn do sai/thiếu mẫu ngay bước nhập |
| • Thao tác cán bộ đối soát 1 hồ sơ *(ThS. Đỗ Trần Thành)* | **3 – 5 phút/hồ sơ** (mở tay 3 phần mềm) | Tiền kiểm tự động + **Cán bộ rà soát & bấm `APPROVE` 1-Click** *(mục tiêu Pilot: ~1,5 phút/hồ sơ)* | Mục tiêu giảm **50–70%** giờ công đối soát lặp lại (**~42 giờ/1.000 hồ sơ**; quy đổi giả định trên ~37.000 lượt/năm ≈ **~1.550 giờ công/năm**, tương đương gần 1 nhân sự toàn thời gian) |
| • Chờ duyệt điện tử *(sau khi bấm gửi)* | **24 giờ** → **3–5 ngày** (cao điểm / cuối tuần) | Phản hồi tiền kiểm tức thì; duyệt chính thức theo hàng chờ cán bộ | Minh bạch trạng thái & trích dẫn Điều/Khoản |
| **PHẦN 2: In ấn, đóng mộc đỏ & Nhận bản cứng tại văn phòng** | | | |
| • Sinh viên lên văn phòng CTSV nhận bản giấy có mộc đỏ | Chờ thêm sau duyệt + dễ đi lại mất công khi bị trả đơn | **Vẫn giữ bước lên văn phòng nhận bản cứng theo lịch hẹn Email** *(giả định **0,5–1 ngày làm việc**, chốt theo SLA trường)* | Giảm đi lại nhiều lần; khi bên thứ ba chấp nhận QR *(hoặc tích hợp **VNPT SmartCA**)*, Phần 2 có thể rút về 0 |

- **Lộ trình Nghiệm thu Thí điểm 12 Tuần *(Kế hoạch đề xuất sau Hackathon, chưa có đơn vị ký xác nhận; đơn giá gói & chi phí/hồ sơ hoàn thiện sau khi có biểu giá VNPT AI Vòng 2)*:**
  - *Tuần 1–3:* Phỏng vấn lãnh đạo phòng (kiểm chứng giả thuyết Policy Time-Machine), đo baseline và chốt 2–3 quy chế thí điểm.
  - *Tuần 4–5:* Chạy `VNPT SmartReader` + `VNPT GenAI` sinh bản nháp có trích dẫn, cán bộ đối chiếu độ chính xác.
  - *Tuần 6–8:* Chạy Shadow Replay (`Policy Time-Machine`) trên tập hồ sơ được đơn vị phê duyệt.
  - *Tuần 9–12:* Nghiệm thu 5 KPI (thời gian tiền kiểm, tỷ lệ phân loại đúng, tỷ lệ sót ngoại lệ, số lần cán bộ sửa AI, chi phí/hồ sơ) và đề xuất gói Dự án (`VNPT Cloud Private` / `On-Premise`) hoặc SaaS năm.

---

## 7. Phân kỳ Vòng 2 (4 Ngày), Quản trị Rủi ro & Đội ngũ

### 7.1. Kế hoạch Vòng 2 Khả thi (30/12 – 02/01 · Chuẩn bị Bộ nhãn trước 30/12)
- **Must-have (30/12 – 01/01):** Gắn Live API **`VNPT SmartReader` & `VNPT GenAI`** vào luồng cốt lõi `PDF quy chế → RuleNode JSON có trích dẫn → Cán bộ rà soát → Policy Time-Machine & Executor` + hoàn thiện bộ lọc khóa tuyển sinh.
- **Measurement (01/01 – 02/01):** Chạy bảng đo Mục 6.1 trên **3–5 quy chế PDF thật** (đã gán nhãn trước 30/12), 150–200 câu test và 50 hồ sơ Time-Machine E2E.
- **Stretch goal & Sau Vòng 2:** Triển khai VNPT Cloud (tùy tài nguyên BTC), `VNPT SmartVoice`, `VNPT Mail`, `VNPT SmartCA` PAdES, Cloud KMS, NER tiếng Việt.

### 7.2. Quản trị Rủi ro Kỹ thuật & Vận hành

| Rủi ro chính | Tác động | Phương án phòng ngừa & Fallback |
|---|---|---|
| **Trích xuất PDF sai / Prompt injection trong PDF** | Bản nháp thiếu ngoại lệ hoặc chèn điều kiện sai | AI chỉ sinh `DRAFT`; chạy *Citation Grounding* + *Fail-Closed Whitelist* + chặn ngoài khung TT 56 + gắn cờ `MANUAL_REVIEW` tham chiếu chéo + **Policy Linter (3 ca đối kháng)**. |
| **Cán bộ duyệt lướt bản nháp AI trích sai** | Đưa luật sai vào vận hành chính thức | Giao diện bắt buộc **tick xác nhận từng mốc mới/sửa** + chạy **Policy Time-Machine** hiển thị trực quan các hồ sơ bị đảo chiều trước khi mở nút Publish. |
| **API VNPT AI chậm, timeout hoặc lỗi kết nối** | Gián đoạn chat / bóc tách PDF | Nộp hồ sơ ưu tiên **Biểu mẫu động & Thẻ thao tác trực tiếp (không phụ thuộc LLM)**; lỗi ERP/OCR chuyển `WAITING_SOURCE` (không từ chối nhầm). |
| **Dữ liệu nhạy cảm tự do ngoài phạm vi regex** | Nguy cơ gửi PII nhạy cảm qua khung chat | Khuyến cáo không nhập dữ liệu nhạy cảm tự do trong chat, ưu tiên biểu mẫu cấu trúc; hỗ trợ **On-Premise** trên server trường và bổ sung NER tiếng Việt sau Vòng 1. |
| **Trường chưa cấp quyền kết nối dữ liệu thật** | Chậm khởi động thí điểm | Chạy Shadow Pilot độc lập trên dữ liệu được phê duyệt hoặc dữ liệu tổng hợp trước khi nối API lõi. |

### 7.3. Đội ngũ Thực hiện — **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH)
*(Thông tin liên hệ cá nhân được lược bỏ khỏi Proposal theo nguyên tắc tối thiểu hóa PII và đã đăng ký chính thức trên Portal BTC).*

| Thành viên | Chuyên ngành | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | Công nghệ Thông tin (HUTECH) | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & Policy Studio UI. |
| **Trần Đức Tài** | Công nghệ Phần mềm (HUTECH) | **Kỹ sư Backend & An ninh Dữ liệu:** Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Đối chiếu. |
| **Trần Tấn Đạt** | Học máy và Ứng dụng (HUTECH) | **Kỹ sư AI/ML & Chuyên gia Nghiệp vụ (3 năm quản trị tiếp nhận hồ sơ HUTECH):** Tích hợp VNPT SmartReader, VNPT GenAI, xây dựng bộ nhãn đánh giá Vòng 2 & chuẩn hóa quy chế thực chiến. |

---

## 8. Kết luận

Từ năm 2027, khi các trường đại học đồng thời vận hành nhiều phiên bản quy chế theo từng khóa tuyển sinh dưới khung **Thông tư 56/2026/TT-BGDĐT**, **SovGate AI** giải quyết trực diện cả hai tầng bài toán quản trị học vụ: **vận hành bộ máy tiền kiểm xác định 5 nhánh giúp giải phóng giờ công hàng ngày với con người giữ quyền quyết định cuối cùng, đồng thời chuyển văn bản PDF thành bản nháp có trích dẫn và mô phỏng tác động trước khi ban hành (`Policy Time-Machine`)** trên **`VNPT SmartReader`** và **`VNPT GenAI`**. Đội **AgentX Prime** sẵn sàng bước vào **Vòng 2 (30/12 – 02/01)** với bộ nhãn chuẩn bị sẵn để kiểm chứng trực tiếp trên API VNPT AI thật.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy Impact & Pre-Check Engine*
