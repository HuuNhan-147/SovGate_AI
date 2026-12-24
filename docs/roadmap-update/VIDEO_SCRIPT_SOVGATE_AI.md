# KỊCH BẢN VIDEO THUYẾT MINH CHI TIẾT (13 SLIDE) — **SOVGATE AI**
> **Định dạng:** Storytelling Tech Explainer + 30 giây Bằng chứng Thực thi thật (13 Slide · ~4 phút 00 giây · 16:9 · 1080p)  
> **Đội thi:** **AgentX Prime** · **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (Track 1: The Dreamer)  
> **Trạng thái sản phẩm:** 7/7 Phase chạy thật · 35/35 Unit & Security Tests PASS · Frontend Production Build 0 errors

---

## 1. Storyboard Chi tiết 13 Slide (0:00 → 4:45)

### SLIDE 1 (0:00 – 0:12) · MỞ ĐẦU & ĐỊNH VỊ SẢN PHẨM
- **Hình ảnh:** Bìa nền xanh VNPT (`#0B3B82`) sang trọng + Logo **SovGate AI** + tên đội **AgentX Prime**.
- **Chữ bật nổi:** `SOVGATE AI` · `Sovereign Policy & Digital Credential Engine` · `VNPT AI Hackathon 2026 — Track 1: The Dreamer`
- **Lời thuyết minh:**
  > "Xin chào Hội đồng Ban Giám khảo. Chúng tôi là đội **AgentX Prime** đến từ Đại học Công nghệ TP.HCM, mang đến giải pháp **SovGate AI** — Nền tảng Động cơ Quy chế và Chứng thư số có chủ quyền, phát triển trên hệ sinh thái **VNPT AI**."

---

### SLIDE 2 (0:15 – 0:35) · NỖI ĐAU THỰC TẾ CỦA SINH VIÊN & BỘ PHẬN MỘT CỬA
- **Hình ảnh:** `video-assets/scene1_problem.jpg`
- **Chữ bật nổi:** `36.994 LƯỢT / NĂM` · `CHỜ 3–5 NGÀY` · `ĐỔI QUY CHẾ = 1–2 TUẦN SỬA CODE`
- **Lời thuyết minh:**
  > "Hãy tưởng tượng bạn là một sinh viên đang cần gấp tờ Giấy xác nhận để kịp hạn vay vốn ngân hàng, hay một người dân đến Bộ phận Một cửa nộp hồ sơ. Chỉ riêng một trường đại học lớn đã phải xử lý gần **37.000 lượt biểu mẫu mỗi năm**. Quy chế mỗi nơi một khác, mỗi học kỳ lại thay đổi — khiến sinh viên phải chờ 3 đến 5 ngày, còn cán bộ thì chìm trong hàng núi hồ sơ đối soát thủ công."

---

### SLIDE 3 (0:35 – 0:55) · CÂU HỎI XOÁY #1: TẠI SAO CHATBOT RAG THÔNG THƯỜNG THẤT BẠI?
- **Hình ảnh:** `video-assets/scene2_rag_risk.jpg`
- **Chữ bật nổi:** `"VẬY SAO KHÔNG NÉM PDF VÀO CHATBOT AI (RAG) CHO XONG?"` · `ẢO GIÁC LUẬT` · `LỘ CCCD RA NƯỚC NGOÀI (VI PHẠM NĐ 13)`
- **Lời thuyết minh:**
  > "Nhiều người sẽ hỏi: *Vậy sao không ném file PDF quy chế vào một Chatbot RAG thông thường cho xong?*
  > Thực tế hoàn toàn ngược lại. Chatbot RAG thuần rất dễ ảo giác, cắt thiếu điều khoản ngoại lệ và tự ý duyệt sai luật. Nghiêm trọng hơn, việc đẩy thẳng CCCD, số điện thoại hay thông tin học phí lên các API nước ngoài sẽ vi phạm trực tiếp yêu cầu chủ quyền dữ liệu theo **Nghị định 13/2023**. Đó là lý do các tổ chức giáo dục và hành chính công chưa dám giao quy trình thật cho AI."

---

### SLIDE 4 (0:55 – 1:15) · KIẾN TRÚC 4 TẦNG: TÁCH AI NGÔN NGỮ KHỎI BỘ MÁY QUYẾT ĐỊNH
- **Hình ảnh:** Sơ đồ 2 khối tách biệt rõ ràng (Canva/Gamma).
- **Chữ bật nổi:** `SERVER-SIDE ORCHESTRATION` · `VNPT GenAI (Chỉ hiểu & trích slot ẩn danh)` + `Dynamic Policy Executor (AND/OR xác định 100%)`
- **Lời thuyết minh:**
  > "**SovGate AI** giải quyết tận gốc bằng kiến trúc **Server-Side Orchestration** chạy trên hệ sinh thái **VNPT AI**. Chúng tôi tách biệt hoàn toàn AI ngôn ngữ khỏi bộ máy ra quyết định: **VNPT GenAI** chỉ làm nhiệm vụ hiểu tiếng Việt và trích xuất dữ liệu đã ẩn danh; còn toàn bộ điều kiện quy chế đều chạy bằng bộ máy xác định 100% ở máy chủ, hoàn toàn không phụ thuộc suy luận cảm tính của mô hình ngôn ngữ."

---

### SLIDE 5 (1:15 – 1:48) · HUMAN-IN-THE-LOOP: 5 NHÁNH PHÂN LUỒNG TỰ CHỦ CÓ GIỚI HẠN
- **Hình ảnh:** Sơ đồ cây rẽ 5 nhánh màu sắc rõ ràng dẫn vào chốt **Cán bộ có thẩm quyền (`APPROVE / REJECT`)**.
- **Chữ bật nổi:** `BOUNDED AUTONOMY · HUMAN-IN-THE-LOOP` · `PRECHECK_PASSED` · `ASK_CLARIFICATION` · `BLOCK_PRECHECK` · `ESCALATE_TO_STAFF` · `WAITING_SOURCE` → `CÁN BỘ: APPROVE / REJECT`
- **Lời thuyết minh:**
  > "Vậy AI được phép làm tới đâu và con người kiểm soát ở đâu? Đó là cơ chế **Human-in-the-Loop — Tự chủ có giới hạn** với đúng **5 nhánh phân luồng tiền kiểm** minh bạch:
  > - **Hồ sơ đạt chuẩn:** Đủ 100% điều kiện quy chế, đóng gói sẵn để Cán bộ duyệt nhanh chỉ với 1 chạm.
  > - **Yêu cầu bổ sung:** Thiếu thông tin hoặc ảnh minh chứng thì nhắc bổ sung ngay trên màn hình.
  > - **Chặn cứng không thể lách:** Vi phạm mốc luật bắt buộc như thôi học hay chưa xác thực CCCD sẽ bị chặn ngay từ đầu, không tạo rác hồ sơ.
  > - **Chuyển cán bộ thẩm định:** Gặp ngoại lệ hay vượt ngưỡng sẽ chuyển thẳng lên bàn Cán bộ kèm trích dẫn đúng Điều khoản.
  > - **Giữ chờ nguồn dữ liệu:** Khi cổng ERP tạm gián đoạn, hồ sơ được giữ chờ phục hồi, tuyệt đối không từ chối oan.
  > Và theo **Nguyên tắc D2**, AI không bao giờ tự phê duyệt hay tự từ chối thay con người — chỉ Cán bộ có thẩm quyền mới bấm **Phê duyệt** hoặc **Từ chối** chính thức."

---

### SLIDE 6 (1:48 – 2:10) · PHASE 1: PDF-TO-POLICY COPILOT & POLICY LINTER
- **Hình ảnh:** Luồng PDF → VNPT SmartReader + VNPT GenAI → Policy Linter 3 ca đối kháng.
- **Chữ bật nổi:** `PDF QUY CHẾ → 60 GIÂY` · `TRÍCH DẪN ĐIỀU/KHOẢN NGUỒN` · `POLICY LINTER: 3 CA ĐỐI KHÁNG`
- **Lời thuyết minh:**
  > "Khi đơn vị ban hành quy chế mới, thay vì chờ IT sửa code 2 tuần, cán bộ chỉ cần tải file PDF lên **Policy Studio**. **VNPT SmartReader** xử lý trực tiếp PDF quy chế dài tới **5.000 trang kèm bảng biểu**, kết hợp **VNPT GenAI** tự động bóc tách thành chuỗi mốc kiểm tra dạng Nháp kèm trích dẫn Điều khoản. Trước khi xuất bản, **Policy Linter** tự động quét lỗi xung đột và chạy **3 ca kiểm thử đối kháng** — đạt 3 trên 3 mới cho phép kích hoạt."

---

### SLIDE 7 (2:10 – 2:38) · PHASE 7 (ĐIỂM WOW): POLICY TIME-MACHINE & IMPACT SIMULATOR
- **Hình ảnh:** `video-assets/scene3_policy_timemachine.svg` + **CHÈN CLIP/ẢNH CHẠY THẬT (8–10 giây):** Quay màn hình bấm nút **"Mô phỏng Tác động"** trên Tab 2 → bấm **"Áp dụng Chuyển tiếp An toàn"** thấy số hồ sơ chặn oan tụt về `0`.
- **Chữ bật nổi:** `"LỠ KÝ QUY CHẾ MỚI QUÁ GẮT LÀM CHẶN OAN SINH VIÊN THÌ SAO?"` · `MÔ PHỎNG < 1 GIÂY` · `1-CLICK CHUYỂN TIẾP AN TOÀN (CHẶN OAN → 0)`
- **Lời thuyết minh:**
  > "Nhưng nỗi sợ lớn nhất của Hiệu trưởng hay Lãnh đạo cơ quan là: *Lỡ ký ban hành quy chế mới quá gắt, ngày mai hàng trăm sinh viên bị chặn oan và hồ sơ đổ dồn làm nghẽn phòng ban thì sao?*
  > **SovGate AI** mang đến tính năng đột phá **Policy Time-Machine**. Trước khi bấm Publish, hệ thống tua lại các hồ sơ lịch sử đã ẩn danh trong chưa đầy 1 giây để so sánh quy chế cũ và dự thảo mới, chỉ rõ tỷ lệ hồ sơ bị lật từ Đạt sang Chặn và mức tăng tải của cán bộ. **VNPT GenAI** chỉ đọc bảng số liệu ẩn danh để viết tham mưu cho lãnh đạo, kèm nút **1-Click Chuyển tiếp An toàn** giúp giảm số ca chặn oan về 0 — đồng thời khóa cứng không bao giờ cho phép hạ cấp các mốc an toàn bắt buộc."

---

### SLIDE 8 (2:38 – 2:58) · PHASE 3: MULTI-TENANT 100% & IMMUTABLE SCHEMA RENDERING
- **Hình ảnh:** `video-assets/scene4_multimodal_pii.svg` *(nửa trên: 3 đơn vị)*
- **Chữ bật nổi:** `3 ĐƠN VỊ KHÁC BIỆT 100%` · `CÔ LẬP 3 LỚP (DB · RAM · AUDIT)` · `IMMUTABLE SCHEMA RENDERING`
- **Lời thuyết minh:**
  > "Thoát hoàn toàn khỏi mô hình ứng dụng đóng cứng cho một trường, **SovGate AI** đạt chuẩn **Multi-Tenant 100%** với 3 đơn vị mẫu chạy song song: **ĐH Công nghệ** hệ 4 năm, **ĐH Y Dược** hệ 6 năm thực tập bệnh viện, và **Bộ phận Một cửa UBND Phường** hỗ trợ tiền kiểm hồ sơ trước khi đẩy lên VNPT-iGate. Dữ liệu được cô lập chặt 3 lớp theo đơn vị, và mọi hồ sơ cũ luôn hiển thị đúng cấu trúc biểu mẫu của phiên bản quy chế tại thời điểm nộp — không bao giờ vỡ dữ liệu khi nâng cấp."

---

### SLIDE 9 (2:58 – 3:22) · PHASE 4: TƯƠNG TÁC ĐA PHƯƠNG THỨC & REVERSIBLE PII VAULT
- **Hình ảnh:** `video-assets/scene4_multimodal_pii.svg` *(nửa dưới)* + **CHÈN CLIP/ẢNH CHẠY THẬT (8–10 giây):** Giao diện `DynamicProcedureForm` bấm **Thẻ thao tác `<100ms`** & chế độ **VNPT SmartVoice Kiosk**.
- **Chữ bật nổi:** `ACTION CARD < 100ms (-70% TOKEN)` · `VNPT SMARTVOICE KIOSK` · `REVERSIBLE PII VAULT (NONCE)`
- **Lời thuyết minh:**
  > "Vậy còn sinh viên hay người lớn tuổi ở Một cửa ngại gõ chữ và lo lộ CCCD thì sao? Cổng người dùng hỗ trợ 3 chế độ song song: gõ tự nhiên, **nói trực tiếp bằng VNPT SmartVoice** có chế độ Kiosk nút lớn và xóa sạch bộ nhớ âm thanh ngay sau xử lý, hoặc bấm **Thẻ thao tác trực tiếp dưới 100 mili giây bỏ qua LLM** giúp tiết kiệm tới 70% chi phí token. Đặc biệt, **Reversible PII Vault** ẩn danh ngay Họ tên, MSSV, CCCD, số điện thoại bằng token có mã ngẫu nhiên chống Prompt Injection ngay trong RAM."

---

### SLIDE 10 (3:22 – 3:42) · PHASE 5A: VẬN HÀNH BỀN VỮNG (INCIDENT RECOVERY & VERSION PINNING)
- **Hình ảnh:** Sơ đồ 3 bước: ERP Timeout → `WAITING_SOURCE` → Phục hồi nhóm giữ nguyên `v1.0` + `CaseCheck Timeline`.
- **Chữ bật nổi:** `"CỔNG HỌC PHÍ LỖI ĐÚNG LÚC NỘP ĐƠN THÌ SAO?"` · `WAITING_SOURCE` · `VERSION PINNING`
- **Lời thuyết minh:**
  > "Trong vận hành thực tế, một câu hỏi rất hay gặp là: *Nếu cổng học phí hay ERP bị mất kết nối đúng lúc người dân nộp hồ sơ thì sao?*
  > Nhờ nhánh **`WAITING_SOURCE`**, SovGate AI giữ nguyên hồ sơ và tự gom thành một nhóm sự cố. Khi nguồn phục hồi, cán bộ chỉ cần bấm kiểm tra lại hàng loạt — hệ thống tự động ghim đúng phiên bản quy chế gốc tại thời điểm nộp (**Version Pinning**) để tuyệt đối không gây hồi tố bất lợi, đồng thời lưu toàn bộ lịch sử đối chiếu bất biến."

---

### SLIDE 11 (3:42 – 4:04) · PHASE 5B: GIẢI NGHỊCH LÝ NGHỊ ĐỊNH 13 (TWO-LAYER SHA-256 & ROOT ANCHOR)
- **Hình ảnh:** `video-assets/scene5_two_layer_qr.jpg` *(zoom phần chuỗi băm 2 lớp)*
- **Chữ bật nổi:** `"XÓA PII THEO NĐ 13 — CHUỖI KIỂM TOÁN CÓ BỊ VỠ?"` · `VALID | EXPIRED | TAMPERED` · `ROOT HASH ANCHOR`
- **Lời thuyết minh:**
  > "Tiếp theo là nghịch lý lớn nhất của **Nghị định 13** tại Điều 9 và Điều 16: *Pháp luật yêu cầu xóa dữ liệu cá nhân khi hết hạn lưu trữ, vậy làm sao chứng minh sổ cái lịch sử không bị sửa lén?*
  > **SovGate AI** giải quyết bằng **Chuỗi băm 2 lớp Salted SHA-256** kết hợp **Mốc neo Root Hash Anchor**. Dữ liệu cá nhân được tách riêng ở Lớp 1; khi xóa PII đúng hạn, hệ thống nối thêm một block xác nhận vào chuỗi nên sổ cái vẫn nguyên vẹn 100%, phân biệt rạch ròi giữa **Hợp lệ**, **Đã xóa PII đúng hạn** và **Bị can thiệp trái phép** — kể cả khi quản trị viên cố tình sửa database và tính lại hash."

---

### SLIDE 12 (4:04 – 4:26) · PHASE 2 & PHASE 6: EMAIL NON-BLOCKING & CHỨNG THƯ SỐ QR (`VNPT SMARTCA READY`)
- **Hình ảnh:** `video-assets/scene5_two_layer_qr.jpg` + **CHÈN CLIP/ẢNH CHẠY THẬT (8–10 giây):** Trang công khai `/verify/:recordHash` hiện **`VĂN BẢN HỢP LỆ`** + nhập họ tên đối chiếu hiện **`KHỚP CHÍNH XÁC`**.
- **Chữ bật nổi:** `EMAIL TỰ ĐỘNG KHÔNG LỘ PII` · `QR CÔNG KHAI /verify/:recordHash` · `ĐỐI CHIẾU TÊN subjectMatchHash` · `VNPT SMARTCA READY`
- **Lời thuyết minh:**
  > "Khép kín mắt xích cuối cùng: ngay khi cán bộ bấm **Phê duyệt**, hệ thống tự động gửi Email thông báo không lộ PII kèm lịch hẹn chuẩn múi giờ Việt Nam trừ lễ Tết, đồng thời phát hành **Giấy xác nhận số gắn mã QR** sẵn sàng tích hợp ký số từ xa **VNPT SmartCA**. Ngân hàng hay bệnh viện chỉ cần quét QR mở trang công khai không cần đăng nhập — xem trạng thái thật giả và đối chiếu khớp họ tên qua hàm băm một chiều mà tuyệt đối không lộ dữ liệu cá nhân. Nếu phát hiện sai sót, cán bộ bấm **Thu hồi**, mã QR cũ lập tức chuyển cảnh báo đỏ."

---

### SLIDE 13 (4:26 – 4:45) · THƯƠNG MẠI HÓA (`vnEdu` · `VNPT-iGate`) & BẰNG CHỨNG THỰC THI
- **Hình ảnh:** `video-assets/scene6_vnpt_ecosystem.svg`
- **Chữ bật nổi:** `PLUG-IN vnEdu & VNPT-iGate` · `120–180K VNĐ / 1.000 HỒ SƠ (-70%)` · `7/7 PHASE · 35/35 TESTS PASS`
- **Lời thuyết minh:**
  > "Thay vì bán lẻ phần mềm đứng cô lập, **SovGate AI** được thiết kế như một Plug-in tích hợp trực tiếp vào **`vnEdu`** và **`VNPT-iGate`**, giảm chi phí AI từ 500 nghìn xuống còn 120 đến 180 nghìn đồng trên 1.000 hồ sơ. Toàn bộ **7 phân hệ** đã chạy thực tế với **35/35 bài kiểm thử tự động đạt chuẩn**, sẵn sàng kích hoạt Live trên hạ tầng VNPT AI.
  > **SovGate AI** — Biến quy chế giấy thành Trí tuệ nhân tạo có chủ quyền, ngay hôm nay!"

---

## 2. Prompt 13 Slide Dán thẳng vào **Gamma.app** hoặc **Canva AI**

```text
Tạo bộ 13 slide thuyết trình phong cách Tech Explainer hiện đại (16:9, tông màu chủ đạo xanh dương đậm công nghệ #0B3B82, nền sáng sạch #F0F4F9, điểm nhấn xanh ngọc #10B981, vàng #F59E0B và đỏ cảnh báo #EF4444). Mỗi slide tập trung 1 ý chính, ít chữ, nhiều số liệu to, câu hỏi nổi bật và sơ đồ luồng trực quan cho dự án SovGate AI — Đội AgentX Prime (VNPT AI Hackathon, Track 1: The Dreamer).

Slide 1 — Trang bìa: SovGate AI (Sovereign Policy & Digital Credential Engine) | Nền tảng Chuyển hóa PDF Quy chế thành AI Tiền kiểm có Chủ quyền & Chứng thư số QR trên Hệ sinh thái VNPT AI | Đội thi AgentX Prime (ĐH HUTECH).

Slide 2 — Nỗi đau thực tế: "1 tờ Giấy xác nhận — 36.994 lượt/năm" | 3 thẻ số lớn: 36.994 lượt biểu mẫu/năm | Chờ đợi 3–5 ngày | Đổi quy chế tốn 1–2 tuần nhờ IT sửa code.

Slide 3 — Câu hỏi xoáy #1: "Tại sao không ném PDF quy chế vào Chatbot AI (RAG) cho xong?" | 3 cột cảnh báo đỏ: (1) Ảo giác luật & cắt thiếu ngoại lệ | (2) Đẩy CCCD/PII lên API nước ngoài vi phạm Nghị định 13/2023 | (3) Code cứng if/else không nhân rộng được.

Slide 4 — Kiến trúc 4 Tầng (Server-Side Orchestration): Sơ đồ tách biệt 2 khối trên hệ sinh thái VNPT AI: VNPT GenAI (Chỉ hiểu tiếng Việt & trích slot trên dữ liệu đã ẩn danh) + Dynamic Policy Executor (Chạy luật AND/OR xác định 100%, không eval).

Slide 5 — Human-in-the-Loop & 5 Nhánh Phân luồng Tự chủ có Giới hạn: Sơ đồ cây rẽ 5 nhánh tiền kiểm rõ ràng: (1) PRECHECK_PASSED (Hồ sơ thường quy sạch → duyệt nhanh 1 chạm) | (2) ASK_CLARIFICATION (Thiếu trường/minh chứng → hỏi bổ sung ngay) | (3) BLOCK_PRECHECK (Vi phạm mốc cấm cứng Non-Bypassable → chặn ngay từ đầu) | (4) ESCALATE_TO_STAFF (Ngoại lệ/vượt ngưỡng → chuyển Cán bộ kèm Context Capsule) | (5) WAITING_SOURCE (Lỗi nguồn ERP → giữ chờ, không từ chối oan). Chốt Nguyên tắc D2: Chỉ Cán bộ có thẩm quyền mới bấm APPROVE / REJECT chính thức.

Slide 6 — Phase 1: PDF-to-Policy Copilot & Policy Linter: Luồng 3 bước: Upload PDF Quy chế → VNPT SmartReader + VNPT GenAI tự sinh RuleNodes kèm trích dẫn Điều/Khoản → Policy Linter quét xung đột thứ tự & chạy 3 ca kiểm thử đối kháng (đạt 3/3 mới cho Publish trong 60 giây).

Slide 7 — Phase 7 (Đột phá): Policy Time-Machine & Impact Simulator: Câu hỏi "Lỡ ký quy chế mới quá gắt làm chặn oan sinh viên thì sao?" | Mô phỏng song song Quy chế cũ vs Dự thảo mới trên hồ sơ lịch sử ẩn danh (< 1 giây) → Ma trận Đảo chiều (% Đạt→Chặn, % tải Cán bộ) → VNPT GenAI tham mưu Zero-PII → Nút 1-Click Chuyển tiếp An toàn (chặn oan tụt về 0, khóa cứng mốc an toàn bắt buộc).

Slide 8 — Phase 3: Multi-Tenant 100% & Bảo toàn Phiên bản: 3 thẻ đơn vị chạy song song trên 1 nền tảng: ĐH Công nghệ (4 năm) | ĐH Y Dược (6 năm thực tập bệnh viện) | Bộ phận Một cửa Phường (Tiền kiểm trước VNPT-iGate). Cô lập dữ liệu 3 lớp (DB · RAM · Audit) & Immutable Schema Rendering giữ nguyên form hồ sơ cũ.

Slide 9 — Phase 4: Đa phương thức & Reversible PII Vault: 3 chế độ tương tác: (1) Chat tiếng Việt | (2) Inline Action Card < 100ms bỏ qua LLM (tiết kiệm 60–70% token) | (3) VNPT SmartVoice Kiosk (nút lớn ≥44px, xóa RAM audio ngay sau xử lý) + Reversible PII Vault ẩn danh Họ tên, MSSV, CCCD bằng Nonce chống Prompt Injection.

Slide 10 — Phase 5a: Vận hành Bền vững (Incident Recovery): Câu hỏi "Cổng học phí lỗi đúng lúc nộp đơn thì sao?" | Luồng 3 bước: Lỗi nguồn ERP → Giữ WAITING_SOURCE (tuyệt đối không từ chối oan) → Gom nhóm sự cố & Phục hồi hàng loạt giữ đúng phiên bản quy chế gốc (Version Pinning) + Append-only CaseCheck Timeline.

Slide 11 — Phase 5b: Giải Nghịch lý Nghị định 13 (Two-Layer SHA-256): Câu hỏi "Xóa dữ liệu cá nhân theo Nghị định 13 — Chuỗi kiểm toán có bị vỡ?" | Sơ đồ Two-Layer Salted SHA-256 (Lớp 1 piiPayloadHash tách riêng Lớp 2 recordHash) + Periodic Root Hash Anchor → 3 trạng thái rõ ràng: VALID | EXPIRED (Xóa PII đúng hạn) | TAMPERED.

Slide 12 — Phase 2 & Phase 6: Email Non-Blocking & Chứng thư số QR (VNPT SmartCA Ready): Cán bộ bấm APPROVE → Gửi Email không lộ PII (lịch hẹn trừ cuối tuần & lễ Tết) + Sinh Giấy xác nhận số QR → Trang công khai /verify/:recordHash (4 trạng thái VALID/REVOKED/TAMPERED/NOT_FOUND, đối chiếu họ tên subjectMatchHash không lộ PII, hỗ trợ Thu hồi tức thì).

Slide 13 — Thương mại hóa & Bằng chứng Thực thi: Plug-in tích hợp trọn gói vào vnEdu (Giáo dục) & VNPT-iGate (Hành chính công) | Unit Economics: giảm từ 450–600k xuống 120–180k VNĐ / 1.000 hồ sơ | Proof-of-Work: 7/7 Phase chạy thật · 35/35 Unit & Security Tests PASS | Đội AgentX Prime — "Sovereign Intelligence, NOW!".
```

---

## 3. Bản Lời thoại Liền mạch 13 Slide (Copy Dán thẳng vào Vbee / ElevenLabs)

> Xin chào Hội đồng Ban Giám khảo. Chúng tôi là đội AgentX Prime đến từ Đại học Công nghệ TP.HCM, mang đến giải pháp SovGate AI — Nền tảng Động cơ Quy chế và Chứng thư số có chủ quyền, phát triển trên hệ sinh thái VNPT AI.
>
> Hãy tưởng tượng bạn là một sinh viên đang cần gấp tờ Giấy xác nhận để kịp hạn vay vốn ngân hàng, hay một người dân đến Bộ phận Một cửa nộp hồ sơ. Chỉ riêng một trường đại học lớn đã phải xử lý gần 37.000 lượt biểu mẫu mỗi năm. Quy chế mỗi nơi một khác, mỗi học kỳ lại thay đổi, khiến sinh viên phải chờ 3 đến 5 ngày, còn cán bộ thì chìm trong hàng núi hồ sơ đối soát thủ công.
>
> Nhiều người sẽ hỏi: Vậy sao không ném file PDF quy chế vào một Chatbot RAG thông thường cho xong? Thực tế hoàn toàn ngược lại. Chatbot RAG thuần rất dễ ảo giác, cắt thiếu điều khoản ngoại lệ và tự ý duyệt sai luật. Nghiêm trọng hơn, việc đẩy thẳng CCCD, số điện thoại hay thông tin học phí lên các API nước ngoài sẽ vi phạm trực tiếp yêu cầu chủ quyền dữ liệu theo Nghị định 13 năm 2023. Đó là lý do các tổ chức giáo dục và hành chính công chưa dám giao quy trình thật cho AI.
>
> SovGate AI giải quyết tận gốc bằng kiến trúc Server-Side Orchestration chạy trên hệ sinh thái VNPT AI. Chúng tôi tách biệt hoàn toàn AI ngôn ngữ khỏi bộ máy ra quyết định: VNPT GenAI chỉ làm nhiệm vụ hiểu tiếng Việt và trích xuất dữ liệu đã ẩn danh; còn toàn bộ điều kiện quy chế đều chạy bằng bộ máy xác định 100% ở máy chủ, hoàn toàn không phụ thuộc suy luận cảm tính của mô hình ngôn ngữ.
>
> Vậy AI được phép làm tới đâu và con người kiểm soát ở đâu? Đó là cơ chế Human-in-the-Loop — Tự chủ có giới hạn với đúng 5 nhánh phân luồng tiền kiểm minh bạch: Hồ sơ đạt chuẩn được đóng gói sẵn để Cán bộ duyệt nhanh chỉ với một chạm; Thiếu thông tin hoặc ảnh minh chứng thì hệ thống nhắc bổ sung ngay trên màn hình; Vi phạm mốc luật bắt buộc như thôi học hay chưa xác thực CCCD sẽ bị chặn cứng ngay từ đầu; Gặp ngoại lệ hay vượt ngưỡng sẽ chuyển thẳng lên bàn Cán bộ kèm trích dẫn đúng Điều khoản; và Khi cổng ERP tạm gián đoạn, hồ sơ được giữ chờ nguồn dữ liệu, tuyệt đối không từ chối oan. Theo Nguyên tắc D2, AI không bao giờ tự phê duyệt hay tự từ chối thay con người — chỉ Cán bộ có thẩm quyền mới bấm Phê duyệt hoặc Từ chối chính thức.
>
> Khi đơn vị ban hành quy chế mới, thay vì chờ IT sửa code 2 tuần, cán bộ chỉ cần tải file PDF lên Policy Studio. VNPT SmartReader xử lý trực tiếp PDF quy chế dài tới 5.000 trang kèm bảng biểu, kết hợp VNPT GenAI tự động bóc tách thành chuỗi mốc kiểm tra dạng Nháp kèm trích dẫn Điều khoản. Trước khi xuất bản, Policy Linter tự động quét lỗi xung đột và chạy 3 ca kiểm thử đối kháng, đạt 3 trên 3 mới cho phép kích hoạt.
>
> Nhưng nỗi sợ lớn nhất của Hiệu trưởng hay Lãnh đạo cơ quan là: Lỡ ký ban hành quy chế mới quá gắt, ngày mai hàng trăm sinh viên bị chặn oan và hồ sơ đổ dồn làm nghẽn phòng ban thì sao? SovGate AI mang đến tính năng đột phá Policy Time-Machine. Trước khi bấm Publish, hệ thống tua lại các hồ sơ lịch sử đã ẩn danh trong chưa đầy 1 giây để so sánh quy chế cũ và dự thảo mới, chỉ rõ tỷ lệ hồ sơ bị lật từ Đạt sang Chặn và mức tăng tải của cán bộ. VNPT GenAI chỉ đọc bảng số liệu ẩn danh để viết tham mưu cho lãnh đạo, kèm nút 1-Click Chuyển tiếp An toàn giúp giảm số ca chặn oan về 0, đồng thời khóa cứng không bao giờ cho phép hạ cấp các mốc an toàn bắt buộc.
>
> Thoát hoàn toàn khỏi mô hình ứng dụng đóng cứng cho một trường, SovGate AI đạt chuẩn Multi-Tenant 100% với 3 đơn vị mẫu chạy song song: Đại học Công nghệ hệ 4 năm, Đại học Y Dược hệ 6 năm thực tập bệnh viện, và Bộ phận Một cửa UBND Phường hỗ trợ tiền kiểm hồ sơ trước khi đẩy lên VNPT-iGate. Dữ liệu được cô lập chặt 3 lớp theo đơn vị, và mọi hồ sơ cũ luôn hiển thị đúng cấu trúc biểu mẫu của phiên bản quy chế tại thời điểm nộp, không bao giờ vỡ dữ liệu khi nâng cấp.
>
> Vậy còn sinh viên hay người lớn tuổi ở Một cửa ngại gõ chữ và lo lộ CCCD thì sao? Cổng người dùng hỗ trợ 3 chế độ song song: gõ tự nhiên, nói trực tiếp bằng VNPT SmartVoice có chế độ Kiosk nút lớn và xóa sạch bộ nhớ âm thanh ngay sau xử lý, hoặc bấm Thẻ thao tác trực tiếp dưới 100 mili giây bỏ qua LLM giúp tiết kiệm tới 70% chi phí token. Đặc biệt, Reversible PII Vault ẩn danh ngay Họ tên, MSSV, CCCD, số điện thoại bằng token có mã ngẫu nhiên chống Prompt Injection ngay trong RAM.
>
> Trong vận hành thực tế, một câu hỏi rất hay gặp là: Nếu cổng học phí hay ERP bị mất kết nối đúng lúc người dân nộp hồ sơ thì sao? Nhờ nhánh WAITING_SOURCE, SovGate AI giữ nguyên hồ sơ và tự gom thành một nhóm sự cố. Khi nguồn phục hồi, cán bộ chỉ cần bấm kiểm tra lại hàng loạt — hệ thống tự động ghim đúng phiên bản quy chế gốc tại thời điểm nộp để tuyệt đối không gây hồi tố bất lợi, đồng thời lưu toàn bộ lịch sử đối chiếu bất biến.
>
> Tiếp theo là nghịch lý lớn nhất của Nghị định 13 tại Điều 9 và Điều 16: Pháp luật yêu cầu xóa dữ liệu cá nhân khi hết hạn lưu trữ, vậy làm sao chứng minh sổ cái lịch sử không bị sửa lén? SovGate AI giải quyết bằng Chuỗi băm 2 lớp Salted SHA-256 kết hợp Mốc neo Root Hash Anchor. Dữ liệu cá nhân được tách riêng ở Lớp 1; khi xóa PII đúng hạn, hệ thống nối thêm một block xác nhận vào chuỗi nên sổ cái vẫn nguyên vẹn 100%, phân biệt rạch ròi giữa Hợp lệ, Đã xóa PII đúng hạn và Bị can thiệp trái phép, kể cả khi quản trị viên cố tình sửa database và tính lại hash.
>
> Khép kín mắt xích cuối cùng: ngay khi cán bộ bấm Phê duyệt, hệ thống tự động gửi Email thông báo không lộ PII kèm lịch hẹn chuẩn múi giờ Việt Nam trừ lễ Tết, đồng thời phát hành Giấy xác nhận số gắn mã QR sẵn sàng tích hợp ký số từ xa VNPT SmartCA. Ngân hàng hay bệnh viện chỉ cần quét QR mở trang công khai không cần đăng nhập — xem trạng thái thật giả và đối chiếu khớp họ tên qua hàm băm một chiều mà tuyệt đối không lộ dữ liệu cá nhân. Nếu phát hiện sai sót, cán bộ bấm Thu hồi, mã QR cũ lập tức chuyển cảnh báo đỏ.
>
> Thay vì bán lẻ phần mềm đứng cô lập, SovGate AI được thiết kế như một Plug-in tích hợp trực tiếp vào vnEdu và VNPT-iGate, giảm chi phí AI từ 500 nghìn xuống còn 120 đến 180 nghìn đồng trên 1.000 hồ sơ. Toàn bộ 7 phân hệ đã chạy thực tế với 35 trên 35 bài kiểm thử tự động đạt chuẩn, sẵn sàng kích hoạt Live trên hạ tầng VNPT AI. SovGate AI — Biến quy chế giấy thành Trí tuệ nhân tạo có chủ quyền, ngay hôm nay!
