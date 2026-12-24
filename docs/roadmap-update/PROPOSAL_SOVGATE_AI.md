# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL — BẢN TIẾNG VIỆT)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Nền tảng Mô phỏng Tác động Quy chế trước khi Ban hành & Tiền kiểm Xác định trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Thị trường thí điểm ưu tiên 1:** Giáo dục Đại học (định hướng plug-in cho **`vnEdu`**) · **Hướng mở rộng kiến trúc (Ưu tiên 2):** Hỗ trợ tiền kiểm Một cửa cấp xã/phường (**`VNPT-iGate`**)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — chi tiết tại Mục 7.3)  
> **Trạng thái hiện tại:** Bản mẫu Demo Sandbox chạy trên **100% dữ liệu tổng hợp** (35/35 kiểm thử tự động đạt; đã đo benchmark cục bộ trên bộ dữ liệu thử nghiệm cho PII Vault, Policy Executor và Policy Time-Machine; sẵn sàng tích hợp API Key **VNPT AI** thật tại Vòng 2)  
> **Phiên bản tài liệu:** 3.4 — Bản Chốt Nộp Vòng 1 (Song hành bản Tiếng Anh `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)

---

## 1. Tóm tắt Điều hành (Executive Summary)

> **Sắp ký một quy chế mới, lãnh đạo đơn vị có biết bao nhiêu hồ sơ đang dở sẽ bị ảnh hưởng?**  
> **Định vị cốt lõi:** **SovGate AI** giúp đơn vị thử nghiệm tác động của một quy chế mới trên tập hồ sơ lịch sử trước khi ban hành (**`Policy Time-Machine`**), sau đó chuyển quy chế đã được cán bộ phê duyệt thành **bộ máy tiền kiểm xác định có con người giám sát** — khai thác chiều sâu **`VNPT SmartReader`** và **`VNPT GenAI`**.

### Giá trị Trung tâm vs. Các Lớp Hỗ trợ
Thay vì xây một chatbot RAG trả lời văn bản dễ ảo giác, **SovGate AI** tập trung vào **1 luồng giá trị cốt lõi** và **3 lớp hỗ trợ bảo vệ**:
- **Luồng giá trị cốt lõi (Core Product):** Tải văn bản PDF quy chế → `VNPT SmartReader` + `VNPT GenAI` trích xuất bản **Nháp (`DRAFT`)** có trích dẫn Điều/Khoản để **cán bộ rà soát** → chạy **`Policy Time-Machine`** mô phỏng tác động trên tập hồ sơ lịch sử đã giả danh, tối thiểu hóa PII (phát hiện hồ sơ chuyển tiếp bị đảo chiều phán quyết, điều khoản gây nghẽn, gợi ý phương án chuyển tiếp an toàn) → xuất bản vào **`Dynamic Policy Executor`** chạy tiền kiểm xác định theo 5 trạng thái, giữ quyền quyết định cuối cùng cho cán bộ có thẩm quyền.
- **Ba lớp hỗ trợ triển khai an toàn:**
  1. **Lớp bảo vệ dữ liệu & quản trị AI:** Giả danh trong RAM (`Reversible PII Vault`), cô lập dữ liệu theo đơn vị (`Multi-Tenant`) và sổ cái nhật ký kiểm toán 2 lớp phát hiện sửa đổi (`Two-Layer SHA-256`).
  2. **Lớp vận hành chịu lỗi:** Gom nhóm hồ sơ chờ khi nguồn ERP gặp sự cố (`Incident Recovery` + `Version Pinning`) và tương tác đa phương thức (`Thẻ thao tác <100ms`, tùy chọn `VNPT SmartVoice Kiosk`).
  3. **Lớp đầu ra số:** Thông báo bất đồng bộ tối thiểu hóa PII và mã QR tra cứu công khai đối chiếu bản ghi (`/verify/:recordHash`, có adapter dự kiến tích hợp `VNPT SmartCA`).

### Minh bạch kế thừa & Bước nhảy vọt
Đội thi kế thừa kinh nghiệm xây dựng khung giao tiếp từ đồ án nguyên mẫu đơn trường trước đây (`EduRef`), và tái kiến trúc toàn diện cho **VNPT AI Hackathon 2026**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Trọng tâm sản phẩm** | Chatbot hỏi đáp & 5 biểu mẫu viết cứng cho 1 trường. | **Policy Time-Machine + Bộ máy Tiền kiểm Xác định** từ văn bản PDF quy chế, hỗ trợ đa đơn vị không hardcode. |
| **Quản trị quy chế** | Hardcode `if/else` tốn 1–2 tuần nhờ IT sửa mã nguồn. | Trích xuất bản Nháp có trích dẫn Điều/Khoản → **Mô phỏng tác động trước khi ký** → Cán bộ duyệt, xuất bản & Rollback. |
| **Chủ quyền & Pháp lý 2026** | Gọi LLM nước ngoài; chưa có lớp giả danh dữ liệu. | Thiết kế hướng tới xử lý nội địa trên **VNPT AI**, bám sát khung **Luật BVDLCN 91/2025/QH15**, **Luật AI 134/2025/QH15** & **TT 56/2026/TT-BGDĐT**. |
| **Định hướng thương mại** | Dừng ở đồ án nội bộ. | Tập trung thí điểm trước tại **Giáo dục Đại học (`vnEdu`)**, mở rộng kiến trúc sang **Một cửa (`VNPT-iGate`)**. |

---

## 2. Đặt vấn đề: Nỗi đau Thực tế & Khảo sát Nhân sự Chuyên môn (Ưu tiên 1: Giáo dục Đại học · Mở rộng: Một cửa 2 cấp)

Bài toán được xây dựng từ **phỏng vấn trực tiếp 2 cán bộ quản lý chuyên môn** kết hợp **kinh nghiệm vận hành thực tế của thành viên đội** tại Trường ĐH Công nghệ TP.HCM — HUTECH (quy mô >40.000 sinh viên, khảo sát tháng 09–10/2026):
- **Phỏng vấn độc lập #1 — ThS. Đỗ Trần Thành** *(Phó Trưởng phòng Công tác Sinh viên, Giám đốc Trung tâm Hỗ trợ Sinh viên HUTECH)*: Cho biết quy trình xử lý hồ sơ thủ công ngày thường giải quyết trong **24 giờ**, nhưng vào đợt cao điểm (NVQS, vay vốn) đơn dồn hàng nghìn hồ sơ kéo dài **3 ngày** và lên tới **5 ngày làm việc** nếu vướng Thứ Bảy/Chủ Nhật; mỗi tờ giấy cán bộ tốn **3–5 phút đối soát thủ công** trên 3 phần mềm (CSDL Đào tạo, Cổng Tài chính, Sổ công văn CTSV).
- **Phỏng vấn độc lập #2 — Thầy Lê Trung Hiếu** *(Trợ lý Trưởng phòng Phòng Đào tạo HUTECH, phụ trách Hệ thống Học vụ Điện tử)*: Ghi nhận tình trạng sinh viên nộp sai biểu mẫu hoặc thiếu dữ kiện chiếm gần **30% nguyên nhân trả hồ sơ**.
- **Số liệu bối cảnh nội bộ từ thành viên đội:** Số liệu tham chiếu **36.994 biểu mẫu/năm học** (tổng lưu lượng các loại biểu mẫu trên toàn hệ thống dịch vụ sinh viên) do thành viên **Trần Tấn Đạt** *(người từng có 3 năm tham gia quản trị tiếp nhận & xử lý hồ sơ học vụ tại HUTECH)* cung cấp làm ngữ cảnh thiết kế — đội công bố minh bạch đây là số liệu bối cảnh từ thành viên (**không tính là phỏng vấn độc lập**) và sẽ đối chiếu lại baseline chính thức cùng nhà trường khi triển khai thí điểm.

Từ thực tiễn khảo sát trên nổi lên 3 nút thắt cốt lõi:

1. **Nỗi sợ tác động khi ban hành quy chế mới:** Quy chế đào tạo (theo khung **Thông tư 56/2026/TT-BGDĐT**, hiệu lực 07/07/2026, thay thế Thông tư 08/2021/TT-BGDĐT) và biểu mẫu của từng trường thay đổi theo năm học/học kỳ. Lãnh đạo khó ước lượng trước một điều chỉnh mới sẽ làm gián đoạn bao nhiêu hồ sơ đang chuyển tiếp hay làm tăng đột biến tải việc của cán bộ tiếp nhận.
2. **Quá tải tiền kiểm lặp lại & rủi ro từ chối nhầm khi lỗi nguồn:** Cán bộ mất nhiều giờ kiểm tra các điều kiện lặp lại; khi cổng học phí/ERP tạm ngắt kết nối, hồ sơ hợp lệ dễ bị xử lý nhầm thay vì giữ chờ đồng bộ.
3. **Giới hạn của Chatbot RAG & nghĩa vụ pháp lý 2026:** Chatbot RAG thuần dễ diễn giải sai điều khoản ngoại lệ; đồng thời việc đẩy dữ liệu cá nhân ra nền tảng nước ngoài làm phát sinh nghĩa vụ lập hồ sơ đánh giá tác động chuyển dữ liệu xuyên biên giới và rủi ro tuân thủ theo **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** (Điều 20) và **Luật Trí tuệ nhân tạo 134/2025/QH15**.

*(Hướng mở rộng kiến trúc: Nỗi đau tương tự xuất hiện ở lớp tiền kiểm thành phần hồ sơ tại Bộ phận Một cửa cấp xã/phường theo mô hình chính quyền 2 cấp và Nghị định 118/2025/NĐ-CP, sửa đổi bởi Nghị định 309/2026/NĐ-CP).*

---

## 3. Giải pháp `SovGate AI`: Kiến trúc 4 Tầng & Các Thành phần Cốt lõi

### 3.1. Kiến trúc Tổng thể (Server-Side Orchestration)

Khác với chatbot phụ thuộc vào suy luận tự do của LLM, **SovGate AI** tách hoàn toàn **AI đọc/đề xuất** khỏi **Bộ máy Quy chế xác định** và **Con người quyết định**:

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (Lõi Quản trị Quy chế)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (Shadow Replay · Zero-PII)"]
        LINT["Policy Linter (Quét xung đột + 3 Ca đối kháng)"]
        OPS["Hàng chờ Cán bộ · Incident Recovery · Sổ cái 2 Lớp · Sổ QR"]
    end

    subgraph SOVEREIGN["2. LỚP BẢO VỆ DỮ LIỆU & QUẢN TRỊ RỦI RO AI"]
        VAULT["Reversible PII Vault (Giả danh RAM · Nonce phiên)"]
        EPHEM["OCR & Audio tức thời (TTL mã hóa ngắn cho ca Escalate)"]
        ISO["Cô lập dữ liệu theo Đơn vị (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. BỘ MÁY TIỀN KIỂM XÁC ĐỊNH & TƯƠNG TÁC"]
        UI["Biểu mẫu động · Thẻ thao tác <100ms · SmartVoice Kiosk (tùy chọn)"]
        LLM["VNPT GenAI (Trích xuất ý định/slot qua Prompting + Validator)"]
        EXEC["Dynamic Policy Executor (AND/OR xác định · 5 Nhánh HITL)"]
    end

    subgraph OUTPUT["4. ĐẦU RA SỐ & ADAPTER TÍCH HỢP VNPT"]
        NOTIFY["NotificationAdapter (Sandbox SMTP -> VNPT Mail)"]
        CRED["QR Tra cứu (/verify/:recordHash · Adapter dự kiến VNPT SmartCA)"]
    end

    PDF --> SIM --> LINT --> OPS
    UI --> VAULT & EPHEM
    VAULT --> LLM --> EXEC
    UI -->|"Thao tác 1-Click (Bỏ qua LLM)"| EXEC
    EXEC --> LEDGER
    OPS -->|"Cán bộ bấm APPROVE / REJECT"| NOTIFY & CRED
    CRED --> LEDGER
```

### 3.2. Chi tiết Luồng Sản phẩm Cốt lõi & Các Lớp Hỗ trợ

1. **Policy Time-Machine & Impact Simulator *(Điểm khác biệt trung tâm)*:**
   - Trước khi xuất bản bản nháp quy chế mới từ PDF, hệ thống chạy mô phỏng đối chứng chỉ-đọc so sánh song song bản `ACTIVE` hiện tại và bản `DRAFT` mới trên tập hồ sơ lịch sử đã giả danh, tối thiểu hóa PII. *Lưu ý phạm vi:* Theo **Thông tư 56/2026/TT-BGDĐT**, quy chế mới áp dụng theo **phạm vi khóa tuyển sinh** (khóa cũ về cơ bản theo quy chế đã công bố trừ khi trường áp dụng quy định có lợi hơn); do đó mỗi bản quy chế gắn trường phạm vi khóa áp dụng để Time-Machine chỉ mô phỏng trên nhóm đối tượng thuộc diện áp dụng *(hoặc ghi nhãn rõ là phân tích giả định khi trường cân nhắc áp dụng cho khóa cũ — bộ lọc tự động theo khóa tuyển sinh nằm trong hạng mục hoàn thiện ở Vòng 2)*. Nếu bản nháp thêm trường dữ liệu chưa từng thu thập, hệ thống gắn nhãn rõ *thiếu dữ kiện để mô phỏng*.
   - Xuất ra **Ma trận Đảo chiều Phán quyết** (số hồ sơ trong tập lịch sử bị đổi trạng thái, ước lượng biến động `%` tải việc cán bộ, điều khoản gây nghẽn), bản tóm tắt thống kê đã tối thiểu hóa PII từ **VNPT GenAI**, và hỗ trợ **Chuyển tiếp An toàn** (chuyển mốc gây sốc sang *Chuyển Cán bộ thẩm định* kèm nhắc bổ sung điều khoản chuyển tiếp vào văn bản ban hành; không hạ cấp các mốc an toàn bắt buộc).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Đọc văn bản PDF quy chế qua `VNPT SmartReader` và trích xuất bản **Nháp (`DRAFT`)** bằng `VNPT GenAI` kèm trích dẫn Điều/Khoản nguồn và cảnh báo dẫn chiếu chéo/ngoại lệ để **cán bộ rà soát, chỉnh sửa và chịu trách nhiệm phê duyệt** (AI không tự xuất bản).
   - **Policy Linter** kiểm tra xung đột thứ tự mốc kiểm tra và chạy 3 ca kiểm thử đối kháng trước khi cho phép Publish.
3. **Dynamic Policy Executor — 5 Nhánh Human-in-the-Loop & Quyền Nộp Hồ sơ:**
   - Toàn bộ điều kiện chạy xác định trên máy chủ theo đúng phiên bản quy chế đã duyệt qua 5 nhánh: `PRECHECK_PASSED` (đủ điều kiện tiền kiểm, sẵn sàng duyệt nhanh), `ASK_CLARIFICATION` (thiếu trường/minh chứng, nhắc bổ sung ngay), `BLOCK_PRECHECK` (cảnh báo chưa đáp ứng điều kiện tiền kiểm kèm Điều/Khoản — **người nộp vẫn giữ quyền gửi hồ sơ chính thức lên cán bộ tiếp nhận** để nhận phiếu tiếp nhận hoặc văn bản từ chối đúng mẫu; ở khối Một cửa, SovGate chỉ là lớp hỗ trợ tiền kiểm nằm trước hệ thống Một cửa, không tự tạo cơ chế từ chối độc lập), `ESCALATE_TO_STAFF` (ngoại lệ, VD: vượt thời gian đào tạo chuẩn cần kiểm tra quyết định gia hạn), và `WAITING_SOURCE` (mất kết nối ERP/CSDL, giữ chờ đồng bộ).
4. **Lớp Bảo vệ Dữ liệu & Giả danh trong RAM (`Reversible PII Vault`):**
   - Thực hiện **giả danh có đảo ngược (`pseudonymization`, không đánh đồng với ẩn danh tuyệt đối `anonymization`)** trong RAM đối với PII có cấu trúc (CCCD/CMND, SĐT, email, địa chỉ) và định danh đã biết từ phiên đăng nhập (họ tên, MSSV) bằng token kèm nonce phiên trước khi gọi LLM, sau đó hủy bảng ánh xạ ngay sau lượt xử lý.
   - **Nguyên tắc phòng vệ giới hạn:** Các thực thể tự do ngoài phạm vi regex hiện tại (tên người thân, mô tả bệnh lý/khuyết tật gõ tự do) khi phát hiện dấu hiệu chứa dữ liệu nhạy cảm sẽ được định tuyến sang cán bộ xử lý thay vì mặc định gửi lên LLM, đồng thời nằm trong lộ trình bổ sung bộ lọc NER tiếng Việt ở giai đoạn sau.
   - **Chính sách ảnh OCR:** Ảnh đã xác thực tự động bị xóa khỏi RAM ngay sau xử lý; ảnh chưa xác thực chuyển `ESCALATE_TO_STAFF` được lưu tạm có mã hóa với thời hạn ngắn (TTL) để cán bộ đối chiếu rồi tự xóa khi hoàn tất.
5. **Incident Recovery (`Version Pinning`) & Sổ cái Nhật ký Kiểm toán Two-Layer SHA-256:**
   - Gom nhóm hồ sơ `WAITING_SOURCE` thành 1 `Incident` để kiểm tra lại hàng loạt theo đúng `policyVersion` gốc lúc nộp (**Version Pinning**) với lịch sử đối chiếu nối tiếp (`Append-only CaseCheck`).
   - **Two-Layer Salted SHA-256** tách `piiPayloadHash` (Lớp 1) khỏi `recordHash` (Lớp 2, chỉ chứa mã định danh nội bộ `actorId` và mã trạng thái nghiệp vụ `beforeState`/`afterState`, không chứa PII thô) kèm **Root Hash Anchor** ký HMAC (tách khóa sang KMS/bên giám sát độc lập ở Production). *Phân biệt rõ phạm vi:* Cơ chế này phục vụ **phát hiện sửa đổi nhật ký kiểm toán (`VALID / EXPIRED / TAMPERED`) sau khi xóa payload PII** (ở Sandbox khóa ký chưa tách độc lập khỏi môi trường chạy), không tự động thay thế quy trình xóa bản sao/backup theo chính sách vận hành của bên kiểm soát dữ liệu.
6. **Multi-Tenant, Đa phương thức & QR Tra cứu Công khai:**
   - Cô lập dữ liệu theo `tenantCode` và giữ nguyên cấu trúc biểu mẫu lịch sử (`Immutable Schema Rendering`).
   - Hỗ trợ **Thẻ thao tác trực tiếp `<100ms`** (bỏ qua LLM) và tùy chọn **VNPT SmartVoice Kiosk** (REST batch STT/TTS).
   - Gửi Email bất đồng bộ tối thiểu hóa PII khi cán bộ bấm `APPROVE`/`REJECT` chính thức và xuất mã QR trỏ tới `/verify/:recordHash` (trả về tối thiểu thông tin, tên che mờ, rate-limit chặt chống dò quét trên endpoint đối chiếu tên và chỉ bật khi `VALID`, hỗ trợ `REVOKE`). Màn hình tra cứu hiển thị rõ trạng thái **"Bản ghi phê duyệt khớp hệ thống — chưa thay thế chữ ký số hoặc bản đóng dấu"**; phần dự kiến tích hợp **`VNPT SmartCA`** mới ở mức adapter kiến trúc ký số PAdES, chưa phải chứng thư đã được SmartCA ký trong bản Sandbox.

---

## 4. Khai thác 2 API Cốt lõi VNPT AI, Đo lường & Pháp lý 2026

### 4.1. Tập trung 2 API Cốt lõi & Minh bạch Số đo Cục bộ (Vòng 1) vs. Kế hoạch Đo Thật (Vòng 2)

| Dịch vụ VNPT AI | Vai trò & Mức độ sử dụng |
|---|---|
| **VNPT SmartReader** *(Cốt lõi #1)* | Đọc PDF quy chế nhiều trang & bảng biểu cho PDF-to-Policy Copilot *(giới hạn số trang thực tế mỗi request đơn lẻ sẽ được kiểm chứng trực tiếp khi nhận API Key Vòng 2)*. |
| **VNPT GenAI (LLM)** *(Cốt lõi #2)* | Trích xuất ý định/slot trên văn bản đã giả danh qua **Prompting ép chuẩn JSON + Validator máy chủ**; sinh `DRAFT RuleNodes` và tóm tắt thống kê đã tối thiểu hóa PII trong Policy Time-Machine. |
| **VNPT SmartVoice, eKYC OCR, SmartCA** *(Mở rộng / Adapter)* | SmartVoice REST batch (tùy chọn trợ năng Ki-ốt); eKYC OCR (kênh dự phòng hồ sơ giấy); SmartCA (adapter dự kiến tích hợp ký số PAdES ở giai đoạn Pilot/Production). |

**A. Kết quả Kiểm thử Cục bộ Vòng 1** *(Môi trường: Node.js v20 cục bộ, chạy trên bộ dữ liệu tổng hợp do đội xây dựng, không cần API Key VNPT — chỉ phản ánh độ đúng của logic cục bộ trên tập test, chưa đại diện cho độ chính xác ngoài thực tế)*:

| Thành phần cục bộ | Bộ dữ liệu thử nghiệm (Tổng hợp) | Kết quả đo trên bộ test | Phạm vi & Giới hạn thống kê |
|---|---|---|---|
| **Reversible PII Vault** *(Giả danh RAM)* | 60 câu tiếng Việt (15 CCCD/CMND, 15 SĐT `+84/0/02x`, 10 Email, 10 Địa chỉ, 10 định danh phiên) | **Recall 60/60** · 0 ca lọt · Hoàn nguyên 60/60 · **19,8 ms** (~0,33 ms/lượt) | Chỉ đo Recall trên 60 mẫu cấu trúc; **chưa đo Precision / False Positive** trên văn bản tự do và chưa bao phủ tên người thân/bệnh lý. |
| **Dynamic Policy Executor** *(5 nhánh HITL)* | 100 ca gán nhãn chuẩn trải đều 5 trạng thái | Khớp **100/100** · 0 ca lọt mốc cấm cứng · **15,8 ms** (~0,16 ms/hồ sơ) | Theo xấp xỉ quy tắc `3/n`, 0/100 lỗi tương ứng cận trên một phía ~3% (độ tin cậy 95%) dưới giả định mẫu độc lập, không phải bảo đảm tuyệt đối cho mọi quy chế. |
| **Policy Time-Machine** *(Shadow Replay)* | 30 hồ sơ tổng hợp đối chiếu `v1.0` vs `v1.1` | Khớp đáp án gán tay **30/30** · Phát hiện **7/7** ca đảo chiều · **8,35 ms** | Đo tốc độ & độ khớp logic cục bộ; chưa bao gồm sai số trích xuất PDF từ API thật. |
| **Luồng Tiền kiểm & Sinh QR** *(End-to-End cục bộ)* | 50 lượt lặp trọn luồng tiền kiểm (`Vault + Validator + Executor + Widgets`), `Direct Action` & `QRCode.toDataURL` | Tiền kiểm: **0,89 ms** (P95 `1,04 ms`) · Direct Action: **0,29 ms** · Sinh QR: **14,80 ms** | Độ trễ xử lý cục bộ trên Node.js v20, chưa bao gồm độ trễ mạng, DB sản xuất và API VNPT AI thật. |

**B. Kế hoạch Đo lường trên API VNPT AI Thật (Vòng 2: 30/12 – 02/01):**

| Hạng mục đo | Chỉ số cụ thể | Tập kiểm thử giữ riêng | KPI mục tiêu |
|---|---|---|---|
| **VNPT SmartReader** | **F1 tách Điều/Khoản** & **Độ chính xác ô bảng** | 10 văn bản quy chế PDF thật có gán nhãn | **F1 ≥ 0,95** · Bảng **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Recall mốc điều kiện** & **Recall điều khoản ngoại lệ** | Cùng 10 quy chế (cán bộ đối chiếu tay) | Mốc **≥ 90%** · Ngoại lệ **≥ 85%** |
| **VNPT GenAI (Runtime)** | **Độ chính xác theo từng trường** (`Precision / Recall / Slot Accuracy`) | 200 câu yêu cầu tiếng Việt tự nhiên giữ riêng | **≥ 90%** trên các trường chính |
| **Reversible PII Vault (Mở rộng)** | **Precision, Recall, False Positive & False Negative** | 200 câu hội thoại tự do có nhiễu | Recall **≥ 98%** · FP **≤ 2%** |
| **Policy Time-Machine (E2E)** | **Tỷ lệ khớp đối chiếu tay** trên bản nháp do SmartReader + GenAI tạo | 50 hồ sơ đối chiếu song song 2 phiên bản | **100%** khớp trên bản nháp đã cán bộ duyệt |

> **Minh bạch mã nguồn mở:** Lớp điều phối cục bộ dùng thư viện **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); suy luận AI cốt lõi sử dụng **VNPT AI** (sẽ xác nhận danh mục phụ trợ với BTC tại Vòng 2).

### 4.2. Khung Pháp lý 2026, Ranh giới Bên thứ 3 & Kiến trúc Triển khai Linh hoạt
1. **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Điều 20) & NĐ 356/2025/NĐ-CP (01/01/2026) — Phân định Bên kiểm soát vs. Bên xử lý:**
   - Sandbox Vòng 1 chỉ dùng **100% dữ liệu tổng hợp** trên Supabase + SMTP. Trong vận hành thật, **Trường đại học là Bên kiểm soát dữ liệu** và **VNPT (khi gọi VNPT AI Cloud API) là Bên xử lý dữ liệu (bên thứ 3)** cần thỏa thuận xử lý dữ liệu (DPA).
   - **Tối thiểu hóa dữ liệu sang bên thứ 3:** `VNPT GenAI` **không bao giờ đọc trực tiếp CSDL sinh viên** (trạng thái học vụ, công nợ chỉ chạy tại `Dynamic Policy Executor` nội bộ); dữ liệu gửi sang LLM chỉ gồm văn bản quy chế công khai, số liệu tổng hợp Time-Machine, hoặc câu chat đã giả danh qua `Reversible PII Vault` *(luồng Biểu mẫu động / Thẻ thao tác `<100ms` bỏ qua hoàn toàn LLM)*.
   - **2 tùy chọn triển khai qua Adapter Pattern:** (a) **VNPT Cloud / VNPT Cloud Private tại Việt Nam** (kèm DPA và kiểm soát log/cache/backup), hoặc (b) **On-Premise trên hạ tầng máy chủ trường / VNPT AI On-Premise** cho đơn vị yêu cầu dữ liệu không rời khỏi tường lửa nội bộ.
2. **Luật Trí tuệ nhân tạo 134/2025/QH15, NĐ 142/2026/NĐ-CP & QĐ 33/2026/QĐ-TTg (15/08/2026):** Đội đã rà soát **Quyết định 33/2026/QĐ-TTg** (Danh mục hệ thống AI có rủi ro cao); theo đánh giá sơ bộ, tiền kiểm biểu mẫu hành chính sinh viên **không thuộc 3 nhóm rủi ro cao trong giáo dục** (tự học không kiểm soát, tự động xếp hạng/đánh giá người học, giám sát hành vi). Đội sẽ hoàn tất **tự phân loại chính thức theo NĐ 142/2026/NĐ-CP** trước khi đưa vào sử dụng thực tế, đồng thời **tự nguyện áp dụng các biện pháp giám sát chặt**: Human-in-the-Loop bắt buộc & quyền ghi đè của cán bộ, nhật ký phiên bản mô hình/quy chế kèm trích dẫn Điều/Khoản, gắn nhãn minh bạch đề xuất AI, và quy trình tiếp nhận khiếu nại/kiểm thử sai lệch ở giai đoạn Pilot.
3. **Thông tư 56/2026/TT-BGDĐT (07/07/2026, thay thế TT 08/2021/TT-BGDĐT):** Thời gian đào tạo chuẩn và thời gian tối đa được cấu hình linh hoạt theo từng chương trình đào tạo của cơ sở giáo dục (các mốc 4 năm / 6 năm trong kịch bản demo là **tham số cấu hình mẫu**, không phải quy định cứng chung của Thông tư).
4. **Nghị định 118/2025/NĐ-CP & NĐ 309/2026/NĐ-CP (05/08/2026) về Một cửa 2 cấp:** Định vị SovGate ở khối hành chính công là **lớp hỗ trợ tiền kiểm trước `VNPT-iGate`**, tôn trọng nguyên tắc không yêu cầu nộp lại giấy tờ đã có trong CSDL số (OCR ảnh CCCD chỉ là kênh dự phòng cho hồ sơ giấy); phần **VNPT SmartVoice Kiosk** là lựa chọn thiết kế bổ trợ thân thiện trên định hướng Ki-ốt thông minh của NĐ 309/2026.

---

## 5. Minh chứng Đa đơn vị (Dữ liệu Tổng hợp) & Kịch bản Demo 90 Giây

### 5.1. Ba kịch bản mô phỏng trên dữ liệu tổng hợp (Ưu tiên 1: Đại học · Mở rộng: Một cửa)

| Mã đơn vị | Kịch bản mô phỏng | Thủ tục mẫu | Tham số cấu hình đặc thù (Không hardcode) |
|---|---|---|---|
| `hutech` *(Ưu tiên 1)* | **Trường ĐH Công nghệ** *(chương trình mẫu cấu hình chuẩn 4 năm)* | Giấy xác nhận Sinh viên | Tình trạng bảo lưu/thôi học (`BLOCK_PRECHECK`, vẫn giữ quyền nộp cán bộ xem xét); vượt thời gian đào tạo chuẩn cấu hình → chuyển cán bộ kiểm tra quyết định gia hạn theo quy chế trường; kiểm tra hạn ngạch. |
| `ump_hcm` *(Ưu tiên 1)* | **Trường ĐH Y Dược** *(chương trình mẫu cấu hình chuẩn 6 năm)* | Giấy giới thiệu Thực tập Lâm sàng | Vượt thời gian đào tạo chuẩn cấu hình → chuyển cán bộ kiểm tra gia hạn; điều kiện **`OR`**: chưa hoàn thành học phí **HOẶC** biên lai OCR chưa xác thực → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` *(Mở rộng)* | **Bộ phận Một cửa cấp Phường** *(hướng mở rộng tiền kiểm trước `VNPT-iGate`)* | Tiền kiểm Thành phần Hồ sơ (Chứng thực / Bảo trợ Xã hội) | Ưu tiên đối chiếu dữ liệu số theo NĐ 309/2026 (OCR ảnh CCCD chỉ là kênh dự phòng cho hồ sơ giấy); chuyển cán bộ xác minh khi có dấu hiệu bất thường tần suất. *Không thay thế tiếp nhận chính thức của `VNPT-iGate`.* |

### 5.2. Kịch bản Demo 90 Giây Sân Khấu *(Gắn nhãn rõ Demo Sandbox)*
1. **0–35 giây (*Policy Time-Machine*):** Chọn kịch bản `ump_hcm` → tải PDF quy chế mẫu → bấm **"Mô phỏng Tác động"** xem Ma trận Đảo chiều & tóm tắt Zero-PII → áp dụng **Chuyển tiếp An toàn** → qua **Policy Linter (3/3)** → Publish `v1.1`.
2. **35–65 giây (*Tiền kiểm xác định & Duyệt bởi Cán bộ*):** Nộp hồ sơ qua Biểu mẫu động / Thẻ thao tác `<100ms` → Cán bộ xem `CaseCheck Timeline` tại Tab 3 và bấm **`APPROVE`**.
3. **65–90 giây (*QR Tra cứu & Sổ cái 2 Lớp*):** Mở `/verify/:recordHash` hiện **`Bản ghi phê duyệt khớp hệ thống`** (ghi rõ chưa thay thế chữ ký số/bản đóng dấu, không lộ PII thô); chạy xóa payload PII đúng hạn tại Tab 4 chứng minh chuỗi kiểm toán giữ trạng thái **`EXPIRED`**.

---

## 6. Chiến lược Thương mại hóa & Kế hoạch Thí điểm Tập trung

### 6.1. Chiến lược Thị trường Có Thứ tự Ưu tiên
Thay vì bán dàn trải 2 thị trường cùng lúc, đội xác định lộ trình thương mại hóa 2 bước:
- **Ưu tiên 1 — Thị trường Thí điểm Đầu tiên: Giáo dục Đại học (định hướng Policy Intelligence Plug-in cho `vnEdu`):** Bắt đầu từ **1 phòng Công tác Sinh viên** của 1 trường đại học (đề xuất ĐH HUTECH hoặc đối tác `vnEdu`) với **2–3 thủ tục có tần suất cao nhất**, vì quy chế đào tạo có cấu trúc rõ và dễ đo baseline giờ công.
- **Ưu tiên 2 — Hướng Mở rộng Kiến trúc: Bộ phận Một cửa (`VNPT-iGate`):** Triển khai sau khi hoàn tất thí điểm khối Giáo dục và có khảo sát quy trình, thẩm quyền tích hợp dữ liệu cụ thể từng địa phương.
- *Minh bạch phụ thuộc tích hợp:* Sơ đồ kết nối `SovGate AI → Adapter → API được cấp quyền → vnEdu / VNPT-iGate` hiện ở trạng thái **thiết kế kiến trúc** (chưa được cấp quyền kết nối hệ thống sản xuất); nếu chưa có quyền API lõi, giai đoạn thí điểm vẫn chạy độc lập trên dữ liệu được đơn vị phê duyệt.

### 6.2. Đối chiếu SLA 2 Phần (Thủ công vs. SovGate AI) & Kế hoạch Thí điểm 12 Tuần (Đề xuất)

Để phản ánh trung thực vận hành thực tế tại trường đại học (nơi nhiều cơ quan tiếp nhận như Ban Chỉ huy Quân sự vẫn yêu cầu **bản giấy có chữ ký sống & mộc đỏ**), bảng đối chiếu SLA dưới đây **tách bạch 2 phần** và phân định rõ **3 mức độ dữ liệu**: *(1) Baseline khảo sát thực tế từ 3 cán bộ HUTECH*, *(2) Độ trễ lõi backend đo cục bộ trên Sandbox (50 lượt, Node.js v20, dữ liệu tổng hợp — chưa gồm độ trễ API VNPT AI thật)*, và *(3) Kịch bản ước lượng mục tiêu cho Pilot 12 tuần*:

| Giai đoạn / Tiêu chí SLA | Quy trình Thủ công *(Baseline khảo sát thực tế HUTECH)* | Quy trình có **SovGate AI** *(Đo lõi cục bộ 50 lượt + Ước lượng mục tiêu Pilot)* | Khác biệt thực chất |
|---|---|---|---|
| **PHẦN 1: Tiếp nhận, tiền kiểm & Phê duyệt điện tử** | | | |
| • Sinh viên nhập liệu & gửi hồ sơ trên cổng web | **~1–2 phút** nhập biểu mẫu *(nếu sai/thiếu form sẽ bị trả sau nhiều ngày và phải nhập lại từ đầu)* | **~1–2 phút** nhập biểu mẫu / chat; ngay khi gửi, lỗi thiếu/sai form *(~30% ca trả đơn — Thầy Lê Trung Hiếu)* được báo **tức thì** *(lõi tiền kiểm: **0,89 ms**; Direct Action: **0,29 ms**)* | Triệt tiêu cảnh chờ 24 giờ – 5 ngày mới biết sai biểu mẫu phải làm lại |
| • Thời gian cán bộ đối soát 1 hồ sơ thường quy *(ThS. Đỗ Trần Thành)* | **3 – 5 phút/hồ sơ** (mở 3 phần mềm: Đào tạo, Tài chính, Sổ công văn) | Lõi tiền kiểm **0,89 ms** + **Cán bộ rà soát & bấm `APPROVE` 1-Click** *(ước lượng mục tiêu Pilot: ~1,5 phút/hồ sơ, gồm rà soát ngoại lệ)* | Giảm ~50–70% thao tác lặp lại; cán bộ tập trung xử lý ca ngoại lệ (`ESCALATE`) |
| • Tổng thời gian chờ kết quả duyệt điện tử *(tính sau khi sinh viên bấm gửi)* | **24 giờ** (ngày thường) → **3 – 5 ngày** (cao điểm / vướng T7, CN) | **Phản hồi tiền kiểm tức thì** sau khi gửi; duyệt chính thức phụ thuộc nhịp bấm duyệt của cán bộ *(sinh mã QR cục bộ: **14,80 ms**)* | Minh bạch trạng thái thời gian thực kèm trích dẫn Điều/Khoản |
| **PHẦN 2: In ấn, đóng mộc đỏ & Sinh viên lên văn phòng nhận bản cứng** | | | |
| • Nhận bản giấy có chữ ký sống & mộc đỏ tại văn phòng CTSV | Chờ sau khi duyệt + dễ đi lại mất công vì chưa rõ lịch hoặc bị trả đơn | **Vẫn giữ bước lên văn phòng nhận bản cứng theo lịch hẹn trên Email** *(giả định vận hành **0,5 – 1 ngày làm việc**, tự trừ T7/CN & lễ Tết — sẽ chốt theo SLA văn phòng khi Pilot)* | Không còn đi lại nhiều lần vì hồ sơ sai; với nơi chấp nhận tra cứu QR *(hoặc khi tích hợp **VNPT SmartCA**)*, Phần 2 có thể rút về **0 ngày** |

- **KPI mục tiêu thí điểm:** Thống nhất 1 mục tiêu giảm **50–70% thời gian tiền kiểm lặp lại** (từ 3–5 phút xuống **~1,5 phút/hồ sơ**, đã tính thời gian cán bộ rà soát kết quả AI). *Ví dụ giả định chuẩn hóa theo đơn vị 1.000 hồ sơ:* Giảm từ 4 phút xuống 1,5 phút giúp tiết kiệm **~42 giờ công / 1.000 hồ sơ** *(kịch bản giả định lập mô hình KPI, chưa phải kết quả thực nghiệm; chi phí vận hành/hồ sơ và đơn giá gói sẽ được tính cụ thể sau khi có biểu giá VNPT AI ở Vòng 2)*.
- **Lộ trình Nghiệm thu Thí điểm 12 Tuần *(Kế hoạch đề xuất sau Hackathon, chưa phải cam kết đã ký)*:**

| Giai đoạn | Đầu ra nghiệm thu bắt buộc |
|---|---|
| **Tuần 1–3** | Phỏng vấn nghiệp vụ, đo baseline thời gian xử lý/hồ sơ và chốt 2–3 quy chế thí điểm. |
| **Tuần 4–5** | Chạy `VNPT SmartReader` + `VNPT GenAI` sinh bản nháp quy chế có trích dẫn, cán bộ đối chiếu độ chính xác. |
| **Tuần 6–8** | Chạy **Shadow Replay (`Policy Time-Machine`)** trên tập hồ sơ lịch sử được đơn vị phê duyệt sử dụng. |
| **Tuần 9–10** | Đo thực tế 5 KPI: thời gian tiền kiểm trung bình, tỷ lệ phân loại đúng, tỷ lệ sót ngoại lệ, số lần cán bộ phải sửa kết quả AI, và chi phí xử lý/hồ sơ. |
| **Tuần 11–12** | Báo cáo nghiệm thu KPI, xác định ranh giới vận hành/chủ thể chịu trách nhiệm dữ liệu và đề xuất đóng gói tích hợp (`Dự án On-Premise / VNPT Cloud Private` hoặc `SaaS năm` cho trường ngoài công lập). |

---

## 7. Minh bạch Hiện trạng Sandbox, Phân kỳ Vòng 2 (4 Ngày) & Đội ngũ

### 7.1. Phân kỳ Thực tế: Sandbox Vòng 1 → Vòng 2 (30/12 – 02/01) → Sau Vòng 2

| Mức độ / Giai đoạn | Phạm vi thực hiện khả thi |
|---|---|
| **Đã xong — Demo Sandbox Vòng 1** | Bản mẫu 7 phân hệ chạy trên **100% dữ liệu tổng hợp** (Supabase + SMTP); 35/35 kiểm thử tự động đạt; 0 lỗi build Frontend; adapter Copilot/OCR ở chế độ mô phỏng cục bộ (`DEMO_OCR_SIMULATION`); đã đo benchmark cục bộ cho PII Vault, Executor và Time-Machine. |
| **Vòng 2 — Must-have** *(30/12 – 02/01)* | Tích hợp trực tiếp API Key thật **`VNPT SmartReader` & `VNPT GenAI`** vào luồng MVP lõi: `PDF quy chế → Bản nháp có trích dẫn → Cán bộ duyệt → Policy Time-Machine & Executor chạy thật`. |
| **Vòng 2 — Measurement** *(30/12 – 02/01)* | Hoàn tất bảng đo Mục 4.1B (F1 Điều/Khoản, Recall ngoại lệ, độ chính xác từng trường, Precision/Recall PII Vault, đối chiếu Time-Machine E2E trên 50 hồ sơ). |
| **Vòng 2 — Stretch goal & Sau Vòng 2** | Triển khai trên VNPT Cloud (phụ thuộc tài nguyên BTC cấp), kết nối **VNPT SmartVoice**, **VNPT Mail**, **VNPT SmartCA** (PAdES), Cloud KMS/HSM, bổ sung **NER tiếng Việt** và `Pluggable Fact Connector` cho `vnEdu` / `VNPT-iGate`. |

### 7.2. Quản trị Rủi ro Kỹ thuật & Triển khai

| Rủi ro chính | Tác động | Phương án phòng ngừa & Fallback |
|---|---|---|
| **Trích xuất PDF sai / Prompt injection từ tài liệu** | Bản nháp `DRAFT` thiếu điều kiện ngoại lệ hoặc chèn điều kiện sai | AI chỉ sinh bản `DRAFT` (tuyệt đối không tự Publish); bắt buộc cán bộ đối chiếu trích dẫn Điều/Khoản + chạy **Policy Linter (3 ca đối kháng)** & **Policy Time-Machine** trước khi xuất bản. |
| **API VNPT AI chậm, timeout hoặc lỗi kết nối** | Gián đoạn luồng chat / bóc tách PDF | Luồng nộp hồ sơ ưu tiên **Biểu mẫu động & Thẻ thao tác `<100ms` (không phụ thuộc LLM)**; khi lỗi nguồn ERP/OCR thì chuyển trạng thái `WAITING_SOURCE` (không từ chối nhầm). |
| **Lộ PII nhạy cảm tự do ngoài bộ lọc regex** | Tên người thân/bệnh lý trong chat gửi sang bên thứ 3 | Định tuyến hồ sơ nghi chứa dữ liệu nhạy cảm tự do sang cán bộ xử lý thay vì mặc định gửi LLM; hỗ trợ triển khai **On-Premise** trên server trường và bổ sung NER tiếng Việt ở giai đoạn sau. |
| **Trường chưa cấp quyền kết nối dữ liệu thật (`vnEdu`/ERP)** | Chậm tiến độ thí điểm | Triển khai Shadow Pilot độc lập trên tập dữ liệu được nhà trường phê duyệt hoặc dữ liệu tổng hợp trước, tách rời khỏi tiến độ cấp quyền API lõi. |

### 7.3. Đội ngũ Thực hiện — **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH)
*(Thông tin liên hệ cá nhân được lược bỏ khỏi Proposal theo nguyên tắc tối thiểu hóa PII và đã đăng ký chính thức trên Portal BTC).*

| Thành viên | Chuyên ngành | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | Công nghệ Thông tin (ĐH HUTECH) | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Thiết kế Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & giao diện Policy Studio. |
| **Trần Đức Tài** | Công nghệ Phần mềm (ĐH HUTECH) | **Kỹ sư Backend & An ninh Dữ liệu:** Cô lập Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Tra cứu. |
| **Trần Tấn Đạt** | Học máy và Ứng dụng (ĐH HUTECH) | **Kỹ sư AI/ML & Chuyên gia Nghiệp vụ (3 năm tham gia quản trị tiếp nhận hồ sơ HUTECH):** Tích hợp VNPT SmartReader, VNPT GenAI, xây dựng bộ dữ liệu đánh giá Vòng 2 & chuẩn hóa quy chế thực chiến. |

---

## 8. Kết luận

**SovGate AI** không xây thêm một chatbot hỏi đáp quy chế. Dự án giải quyết một bài toán quản trị thực tế: **giúp lãnh đạo cơ sở giáo dục thử nghiệm tác động của quy chế mới trên hồ sơ lịch sử trước khi ký ban hành (`Policy Time-Machine`), và vận hành bộ máy tiền kiểm xác định với con người giữ quyền quyết định cuối cùng** trên nền tảng **`VNPT SmartReader`** và **`VNPT GenAI`**.

Với phạm vi Vòng 2 thực tế, minh bạch tuyệt đối giữa Sandbox và kế hoạch đo kiểm thật, đội **AgentX Prime** sẵn sàng bước vào **Vòng 2 (30/12 – 02/01)** để chứng minh năng lực luồng cốt lõi trên API VNPT AI thật.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
