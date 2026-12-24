# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL — BẢN TIẾNG VIỆT)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Nền tảng Mô phỏng Tác động Quy chế, Tiền kiểm Xác định & Chứng thư số QR trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Lĩnh vực ứng dụng trọng điểm:** Giáo dục Đại học (`vnEdu`) & Hỗ trợ Tiền kiểm Một cửa Cấp xã/phường (`VNPT-iGate`)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — chi tiết tại Mục 7.2)  
> **Trạng thái hiện tại:** Bản mẫu Demo Sandbox (7 phân hệ, chạy trên 100% dữ liệu tổng hợp; 35/35 kiểm thử tự động đạt & đã đo benchmark cục bộ cho PII Vault, Policy Executor và Policy Time-Machine; sẵn sàng gắn API Key **VNPT AI** thật tại Vòng 2)  
> **Phiên bản tài liệu:** 3.1 — Bản Tiếng Việt (Song hành bản Tiếng Anh `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)

---

## 1. Tóm tắt Điều hành (Executive Summary)

> **Sắp ký một quy chế mới, lãnh đạo đơn vị có biết bao nhiêu hồ sơ đang dở sẽ bị ảnh hưởng?** **SovGate AI** chạy thử bản dự thảo quy chế mới (được trích xuất từ văn bản PDF qua `VNPT SmartReader` & `VNPT GenAI`) trên tập hồ sơ lịch sử đã loại bỏ dữ liệu định danh trước khi ban hành, đồng thời tách bộ máy tiền kiểm xác định khỏi mô hình ngôn ngữ để con người giữ quyền quyết định cuối cùng và xuất **Giấy xác nhận số gắn mã QR** không lộ dữ liệu cá nhân — định vị làm plug-in cho **`vnEdu`** và **`VNPT-iGate`**.

### 3 Nút thắt thực tế & 4 Trụ cột Giải pháp
Các trường đại học và bộ phận Một cửa cấp xã/phường hiện đối mặt với 3 nút thắt: **(1)** Chatbot RAG thuần dễ ảo giác, bỏ sót điều khoản ngoại lệ nên không đủ tin cậy cho quy trình hành chính; **(2)** Quy chế mỗi đơn vị một khác và thay đổi thường xuyên theo học kỳ hoặc văn bản mới, khiến phần mềm viết cứng tốn 1–2 tuần sửa mã nguồn và khiến lãnh đạo lo ngại phát sinh ách tắc khi ban hành; **(3)** Đẩy trực tiếp dữ liệu cá nhân nhạy cảm (CCCD, tài chính, hồ sơ công dân) ra máy chủ nước ngoài làm phát sinh nghĩa vụ lập hồ sơ đánh giá tác động chuyển dữ liệu xuyên biên giới và rủi ro tuân thủ theo **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** (và **Nghị định 356/2025/NĐ-CP**, hiệu lực 01/01/2026) cùng **Luật Trí tuệ nhân tạo số 134/2025/QH15** (hiệu lực 01/03/2026).

**SovGate AI** giải quyết bằng 4 trụ cột:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Tải file PDF quy chế nhiều trang → bóc tách thành bản **Nháp (`DRAFT`)** các điều kiện `AND/OR` kèm trích dẫn Điều/Khoản để **cán bộ rà soát** → chạy **Policy Time-Machine** ước lượng tác động trên tập hồ sơ lịch sử đã loại bỏ định danh (`< 1 giây`) trước khi xuất bản, đi kèm gợi ý **Chuyển tiếp An toàn** (chuyển mốc gây sốc sang luồng cán bộ thẩm định kèm nhắc cập nhật điều khoản chuyển tiếp trong văn bản ban hành) và **Policy Linter (3 ca kiểm thử đối kháng)**.
2. **Tách AI khỏi Bộ máy Quyết định & Tuân thủ Pháp lý 2026:** Tách hoàn toàn **VNPT GenAI** (chỉ trích xuất ý định/trường dữ liệu trên văn bản đã được giả danh trong RAM bởi **Reversible PII Vault**) khỏi **Dynamic Policy Executor** (chạy xác định ở máy chủ theo đúng phiên bản quy chế cán bộ đã duyệt); cô lập dữ liệu 3 lớp theo đơn vị.
3. **Human-in-the-Loop 5 Nhánh & Sổ cái 2 Lớp SHA-256:** Phân luồng minh bạch 5 trạng thái tiền kiểm, giữ vững nguyên tắc **Cán bộ có thẩm quyền là người quyết định phê duyệt hoặc từ chối cuối cùng**, xử lý lỗi kết nối ERP bằng **Incident Recovery (Version Pinning)** và ghi sổ cái **Two-Layer SHA-256** cho phép xóa PII đúng hạn mà vẫn giữ toàn vẹn chuỗi kiểm toán (`VALID / EXPIRED / TAMPERED`).
4. **Khép kín Đầu ra Số (`VNPT SmartCA Ready`):** Gửi thông báo bất đồng bộ không chứa PII nhạy cảm và cấp **Giấy xác nhận số gắn mã QR công khai** (`/verify/:recordHash`) cho phép bên thứ ba (ngân hàng, bệnh viện) xác thực thật/giả mà không lộ dữ liệu cá nhân, hỗ trợ thu hồi (`REVOKE`) tức thì.

### Minh bạch kế thừa & Bước nhảy vọt
Đội thi kế thừa kinh nghiệm xây dựng khung giao tiếp từ đồ án nguyên mẫu đơn trường trước đây (`EduRef`), đồng thời tái kiến trúc toàn diện thành nền tảng đa đơn vị có chủ quyền cho **VNPT AI Hackathon 2026**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Phạm vi đơn vị** | Đóng cứng 5 biểu mẫu cho 1 trường duy nhất. | **Multi-Tenant:** Hỗ trợ nhiều đơn vị với biểu mẫu & quy chế độc lập (dựng sẵn 3 kịch bản mô phỏng trên dữ liệu tổng hợp: ĐH Công nghệ, ĐH Y Dược, Bộ phận Một cửa cấp Phường). |
| **Chủ quyền dữ liệu & Pháp lý** | Gọi LLM nước ngoài; chưa có lớp giả danh đa đơn vị. | Thiết kế theo **Luật BVDLCN 91/2025/QH15**, **Luật AI 134/2025/QH15** & **NĐ 309/2026/NĐ-CP**; kiến trúc mục tiêu **VNPT AI + VNPT Cloud**, có **Reversible PII Vault** & **Two-Layer SHA-256**. |
| **Quản trị quy chế** | Hardcode `if/else` tốn 1–2 tuần nhờ IT sửa code. | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Rà soát bản nháp, ước lượng tác động trước khi ký ban hành, xuất bản & Rollback trên giao diện quản trị. |
| **Trải nghiệm tương tác** | Chỉ nhập văn bản thuần túy. | **Đa phương thức 3 chế độ:** Chat tự nhiên + **Thẻ thao tác trực tiếp `<100ms` (bỏ qua LLM)** + **VNPT SmartVoice** Kiosk (REST batch). |
| **Đầu ra & Thương mại hóa** | Dừng ở màn hình duyệt nội bộ. | Khép kín **Email + Giấy xác nhận số QR (`VNPT SmartCA Ready`)**, định vị Plug-in cho **`vnEdu`** và **`VNPT-iGate`**. |

---

## 2. Đặt vấn đề: Nỗi đau Thực tế tại Trường Đại học & Bộ phận Một cửa Cấp xã/phường

Theo thống kê vận hành thực tế trong 1 năm học tại Trường ĐH Công nghệ TP.HCM — HUTECH (quy mô >40.000 sinh viên, nơi đội thi học tập và khảo sát bối cảnh), phòng Công tác Sinh viên phải xử lý khoảng **36.994 lượt biểu mẫu/năm**; tương tự, tại Bộ phận Một cửa cấp xã/phường (trực thuộc cấp tỉnh theo **mô hình chính quyền địa phương 2 cấp** áp dụng từ 01/07/2025 và **Nghị định 118/2025/NĐ-CP**, sửa đổi bởi **Nghị định 309/2026/NĐ-CP** hiệu lực 05/08/2026), cán bộ tiếp nhận phải kiểm tra thủ công nhiều loại thành phần hồ sơ lặp lại mỗi ngày:

1. **Quá tải đối soát thủ công & rủi ro từ chối nhầm:** Cán bộ phải mở 2–3 phần mềm đối chiếu điều kiện, khiến hồ sơ thiếu sót thường phải chờ 3–5 ngày mới nhận phản hồi bổ sung. Khi hệ thống học phí/ERP tạm mất kết nối, hồ sơ hợp lệ dễ bị từ chối nhầm thay vì giữ chờ đồng bộ.
2. **Quy chế phân mảnh & nỗi sợ tác động khi ban hành văn bản mới:** Mỗi trường đại học (thời gian đào tạo chuẩn 4 năm vs 6 năm Y khoa theo khung Thông tư 08/2021/TT-BGDĐT) hay mỗi địa phương có biểu mẫu và điều kiện riêng thay đổi liên tục. Lãnh đạo lo ngại ban hành quy chế mới quá chặt sẽ làm gián đoạn hàng loạt hồ sơ đang chuyển tiếp, gây dồn ứ đột biến tại bộ phận tiếp nhận.
3. **Ảo giác AI & nghĩa vụ tuân thủ pháp lý 2026:** Chatbot RAG thuần dễ diễn giải sai điều khoản ngoại lệ; đồng thời việc đẩy dữ liệu công dân ra hạ tầng nước ngoài làm phát sinh nghĩa vụ đánh giá tác động chuyển dữ liệu xuyên biên giới và rủi ro tuân thủ theo **Luật BVDLCN 91/2025/QH15** và **Luật Trí tuệ nhân tạo 134/2025/QH15**.

---

## 3. Giải pháp `SovGate AI`: Kiến trúc 4 Tầng & 7 Phân hệ Cốt lõi

### 3.1. Kiến trúc Tổng thể (Server-Side Orchestration)

Khác với chatbot phụ thuộc vào suy luận tự do của LLM, **SovGate AI** đặt **Máy chủ Quy chế xác định** làm trung tâm điều phối:

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Tab Đồng bộ)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (<1s Shadow Replay · Zero-PII)"]
        LINT["Policy Linter (Quét xung đột + 3 Ca đối kháng)"]
        OPS["Hàng chờ · Incident Recovery · Sổ cái 2 Lớp · Sổ QR"]
    end

    subgraph SOVEREIGN["2. CHỦ QUYỀN DỮ LIỆU & PHÁP LÝ 2026"]
        VAULT["Reversible PII Vault (Giả danh RAM · Nonce chống đoán token)"]
        EPHEM["Xử lý OCR & Audio tức thời (TTL ngắn cho ca Escalate)"]
        ISO["Cô lập dữ liệu 3 lớp theo Đơn vị (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. ĐIỀU PHỐI MÁY CHỦ & TƯƠNG TÁC ĐA PHƯƠNG THỨC"]
        UI["Biểu mẫu động · Thẻ thao tác <100ms · VNPT SmartVoice Kiosk"]
        LLM["VNPT GenAI (Trích xuất ý định/slot qua Prompting + Validator)"]
        EXEC["Dynamic Policy Executor (AND/OR xác định · 5 Nhánh HITL)"]
    end

    subgraph OUTPUT["4. HỆ SINH THÁI VNPT & ĐẦU RA SỐ"]
        NOTIFY["NotificationAdapter (SMTP Sandbox -> VNPT Mail)"]
        CRED["Giấy xác nhận số QR (/verify/:recordHash · VNPT SmartCA Ready)"]
    end

    PDF --> SIM --> LINT --> OPS
    UI --> VAULT & EPHEM
    VAULT --> LLM --> EXEC
    UI -->|"Thao tác 1-Click (Bỏ qua LLM)"| EXEC
    EXEC --> LEDGER
    OPS -->|"Cán bộ bấm APPROVE / REJECT"| NOTIFY & CRED
    CRED --> LEDGER
```

### 3.2. Chi tiết 7 Phân hệ Cốt lõi

1. **Policy Time-Machine & Impact Simulator (Ước lượng Tác động Quy chế trước khi Ban hành):**
   - Trước khi xuất bản bản nháp quy chế mới từ PDF, hệ thống chạy mô phỏng đối chứng chỉ-đọc (`< 1 giây`) so sánh song song bản `ACTIVE` hiện tại và bản `DRAFT` mới trên tập hồ sơ lịch sử đã loại bỏ định danh (nếu quy chế mới yêu cầu trường dữ liệu chưa từng thu thập trước đó, hệ thống gắn nhãn rõ trạng thái *thiếu dữ kiện để mô phỏng* thay vì suy đoán).
   - Trả về **Ma trận Đảo chiều Phán quyết** (số hồ sơ đang chuyển tiếp bị ảnh hưởng, biến động `%` tải việc cán bộ, điều khoản gây nghẽn), bản tóm tắt tham mưu Zero-PII từ **VNPT GenAI**, và nút **Chuyển tiếp An toàn** giúp chuyển các mốc gây sốc sang trạng thái *Chuyển Cán bộ thẩm định* (kèm khuyến nghị bổ sung điều khoản chuyển tiếp tương ứng vào văn bản ký ban hành, không làm biến mất tải việc mà chuyển từ chặn đột ngột sang thẩm định có kiểm soát; các mốc an toàn bắt buộc không được hạ cấp).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Tải PDF quy chế nhiều trang (lên tới **5.000 trang/file** qua `VNPT SmartReader`) → `VNPT GenAI` đề xuất bản **Nháp (`DRAFT`)** kèm trích dẫn Điều/Khoản nguồn và cảnh báo dẫn chiếu chéo để **cán bộ rà soát, chỉnh sửa và chịu trách nhiệm phê duyệt** (AI không tự xuất bản quy chế).
   - **Policy Linter** quét xung đột thứ tự mốc kiểm tra và chạy 3 ca kiểm thử đối kháng theo đặc thù từng khối (Giáo dục và Một cửa) trước khi cho phép xuất bản.
3. **Human-in-the-Loop 5 Nhánh & Quyền nộp hồ sơ của Công dân:**
   - Mọi hồ sơ đi qua **5 trạng thái tiền kiểm xác định**:
     - `PRECHECK_PASSED`: Đủ điều kiện tiền kiểm → chuyển Cán bộ duyệt nhanh.
     - `ASK_CLARIFICATION`: Thiếu trường dữ liệu/minh chứng → nhắc bổ sung ngay trên biểu mẫu.
     - `BLOCK_PRECHECK`: Cảnh báo chưa đáp ứng điều kiện tiền kiểm theo quy chế hiện hành kèm căn cứ Điều/Khoản. **Quan trọng:** Để bảo đảm đúng quy trình tiếp nhận theo **Nghị định 118/2025/NĐ-CP**, công dân/sinh viên **vẫn giữ quyền nộp hồ sơ chính thức lên Cán bộ tiếp nhận** để được cấp giấy tiếp nhận hoặc nhận thông báo từ chối đúng mẫu do con người chịu trách nhiệm.
     - `ESCALATE_TO_STAFF`: Ngoại lệ (VD: vượt thời gian đào tạo chuẩn cần kiểm tra quyết định gia hạn, hoặc vượt ngưỡng cấp lại theo quy chế đơn vị) → chuyển thẳng lên bàn Cán bộ kèm trích dẫn Điều/Khoản.
     - `WAITING_SOURCE`: Mất kết nối cổng ERP/CSDL → giữ chờ nguồn dữ liệu phục hồi, không từ chối nhầm.
4. **Đa đơn vị (Multi-Tenant) & Bảo toàn Biểu mẫu theo Phiên bản (`Immutable Schema Rendering`):**
   - Toàn bộ dữ liệu nghiệp vụ, bộ nhớ phiên và chuỗi kiểm toán được cô lập theo `tenantCode`. Khi mở lại hồ sơ cũ, giao diện dựng lại đúng cấu trúc biểu mẫu của phiên bản quy chế tại thời điểm nộp.
5. **Tương tác Đa phương thức & Lớp Giả danh PII trong RAM (`Reversible PII Vault`):**
   - Hỗ trợ 3 chế độ song song: Chat tiếng Việt · **Thẻ thao tác trực tiếp (`<100ms`, bỏ qua LLM)** · **VNPT SmartVoice Kiosk** (REST batch STT/TTS cho người lớn tuổi, phù hợp định hướng **Ki-ốt thông minh tại Nghị định 309/2026/NĐ-CP**).
   - **Reversible PII Vault** thực hiện **giả danh có đảo ngược (`pseudonymization`)** trong RAM đối với dữ liệu định danh có cấu trúc (CCCD/CMND, SĐT, email, địa chỉ) và định danh đã biết từ phiên đăng nhập (họ tên, MSSV) bằng token kèm nonce ngẫu nhiên trước khi gọi LLM, sau đó hủy bảng ánh xạ ngay sau lượt xử lý. *Minh bạch giới hạn:* Các thông tin nhạy cảm viết tự do ngoài mẫu (như tên người thân, tình trạng sức khỏe/khuyết tật gõ tự do trong ô chat) chưa thuộc phạm vi regex hiện tại và nằm trong lộ trình bổ sung bộ lọc NER tiếng Việt ở giai đoạn tiếp theo.
   - **Chính sách ảnh OCR:** Với hồ sơ đã xác thực tự động, ảnh OCR bị hủy khỏi RAM ngay sau trích xuất; với hồ sơ chưa xác thực và chuyển sang `ESCALATE_TO_STAFF`, ảnh chỉ được lưu tạm có mã hóa với thời hạn ngắn (TTL) để cán bộ trực tiếp đối chiếu, sau đó tự động xóa ngay khi cán bộ xử lý xong.
6. **Incident Recovery (`Version Pinning`) & Sổ cái Two-Layer SHA-256:**
   - Gom nhóm hồ sơ `WAITING_SOURCE` cùng lỗi nguồn thành 1 `Incident`; khi nguồn phục hồi, cán bộ kiểm tra lại hàng loạt theo đúng `policyVersion` gốc lúc nộp (**Version Pinning**) với lịch sử đối chiếu nối tiếp (`Append-only CaseCheck`).
   - **Two-Layer Salted SHA-256** tách `piiPayloadHash` (Lớp 1) khỏi `recordHash` (Lớp 2). Để bảo đảm không sót PII sau khi xóa, trường `actorId` chỉ lưu mã định danh nội bộ và `beforeState`/`afterState` chỉ lưu mã trạng thái nghiệp vụ (không chứa PII). Khi xóa `piiPayload` + `randomSalt` đúng hạn luật định và nối block `PII_PURGED_BY_RETENTION_JOB`, chuỗi kiểm toán vẫn giữ nguyên vẹn ở trạng thái **`EXPIRED`**, đồng thời phát hiện hành vi chỉnh sửa trái phép (`TAMPERED`) nhờ **Root Hash Anchor** tách khóa khỏi quyền quản trị DB.
7. **NotificationAdapter & Chứng thư số QR Công khai (`VNPT SmartCA Ready`):**
   - Chỉ gửi Email khi Cán bộ bấm `APPROVE` (kèm lịch hẹn giờ VN trừ cuối tuần/lễ Tết & link QR) hoặc `REJECT` chính thức; chạy bất đồng bộ, chống gửi trùng và lọc sạch PII/số tiền.
   - Tự động cấp **Giấy xác nhận số gắn mã QR** trỏ tới trang công khai `/verify/:recordHash` không cần đăng nhập (4 trạng thái `VALID / REVOKED / TAMPERED / NOT_FOUND`, tên hiển thị che mờ, giới hạn tần suất chặt chống dò quét trên endpoint đối chiếu tên và chỉ cho phép đối chiếu khi chứng thư `VALID`, tự động chuyển `REVOKED` khi thu hồi/hoàn tác).

---

## 4. Khai thác Hệ sinh thái VNPT AI, Đo lường Hiệu quả & Tuân thủ Pháp lý 2026

### 4.1. Tập trung Làm sâu 2 API Cốt lõi VNPT AI & Kết quả / Kế hoạch Đo lường

Tuân thủ định hướng của BTC (*chọn công nghệ có cơ sở, phối hợp hợp lý và có phương pháp đo hiệu quả*), **SovGate AI** tập trung vào **2 API cốt lõi là `VNPT SmartReader` và `VNPT GenAI`**, kết hợp các dịch vụ mở rộng đúng giới hạn kỹ thuật công bố:

| Dịch vụ VNPT AI | Vai trò & Sự tương thích thông số BTC |
|---|---|
| **VNPT SmartReader** *(Cốt lõi #1)* | Đọc trực tiếp file **PDF quy chế nhiều trang (tối đa 5.000 trang/file)** & bảng biểu cho PDF-to-Policy Copilot; hỗ trợ đọc biên lai/minh chứng giấy chưa số hóa. |
| **VNPT GenAI (LLM)** *(Cốt lõi #2)* | Trích xuất ý định/trường dữ liệu trên văn bản đã giả danh qua **Prompting ép chuẩn JSON + Bộ xác thực/sửa JSON tại máy chủ** (tương thích API REST không hỗ trợ SSE/JSON Schema gốc); sinh `DRAFT RuleNodes` và tóm tắt tham mưu Zero-PII trong Policy Time-Machine. |
| **VNPT SmartVoice** *(Mở rộng)* | **STT REST batch** (đa vùng miền, tối đa 250MB) & **TTS REST batch** cho chế độ Ki-ốt người lớn tuổi (không phụ thuộc WebSocket/streaming). |
| **VNPT eKYC OCR & SmartCA** *(Mở rộng)* | Kênh dự phòng đọc CCCD cho hồ sơ giấy chưa có trong CSDL số; Adapter ký số từ xa PAdES sẵn sàng kết nối **VNPT SmartCA** ở giai đoạn Production. |

**A. Kết quả Đo kiểm Thực tế tại Vòng 1 (Các thành phần chạy cục bộ không cần API Key VNPT):**

| Thành phần đã đo trực tiếp trên mã nguồn | Bộ kiểm thử thực tế | Kết quả đo được | Ghi chú trung thực về phạm vi & giới hạn |
|---|---|---|---|
| **Reversible PII Vault** *(Giả danh RAM)* | 60 câu tiếng Việt đa dạng (15 CCCD/CMND, 15 SĐT +84/0/02x, 10 Email, 10 Địa chỉ đô thị & nông thôn, 10 Họ tên/MSSV theo phiên) | **Recall 60/60 (100%)** · **0 ca lọt** · Hoàn nguyên **60/60** · Độ trễ **19,8 ms** (~0,33 ms/lượt) | Đạt trên nhóm PII có cấu trúc & định danh phiên; **chưa bao phủ** tên người thân/bệnh lý gõ tự do (kế hoạch bổ sung NER ở giai đoạn sau). |
| **Dynamic Policy Executor** *(5 nhánh HITL)* | 100 ca gán nhãn chuẩn trải đều 5 trạng thái (`BLOCK_PRECHECK`, `WAITING_SOURCE`, `ESCALATE_TO_STAFF`, `ASK_CLARIFICATION`, `PRECHECK_PASSED`) | Khớp **100/100** · **0 ca lọt mốc cấm cứng** · Độ trễ **15,8 ms** (~0,16 ms/hồ sơ) | Về mặt thống kê, 0/100 lỗi tương ứng cận trên tỷ lệ lỗi `< 3%` ở độ tin cậy 95% trên phạm vi bộ test này. |
| **Policy Time-Machine** *(Shadow Replay)* | 30 hồ sơ tổng hợp so sánh `v1.0` vs `v1.1` (đối chiếu tay từng hồ sơ đảo chiều) | Khớp đáp án gán tay **30/30 (100%)** · Phát hiện đúng **7/7** ca đảo chiều · **8,35 ms** | Áp dụng cho quy chế dùng tập `Fact` đã có trong lịch sử; trường mới hoàn toàn được gắn nhãn *thiếu dữ kiện*. |

**B. Kế hoạch Đo lường Định lượng khi nhận API Key VNPT AI thật (Vòng 2: 30/12 – 02/01):**

| Hạng mục đo lường | Chỉ số cụ thể | Tập dữ liệu kiểm thử (giữ riêng) | Ngưỡng mục tiêu |
|---|---|---|---|
| **VNPT SmartReader** | **F1 tách Điều/Khoản** & **Độ chính xác ô bảng** | 10 văn bản quy chế PDF thật có gán nhãn chuẩn | **F1 ≥ 0,95** · Bảng **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Recall mốc điều kiện** & **Recall điều khoản ngoại lệ** (tránh bỏ sót ngoại lệ) | Cùng 10 văn bản quy chế (cán bộ đối chiếu tay) | Recall mốc **≥ 90%** · Recall ngoại lệ **≥ 85%** |
| **VNPT GenAI (Runtime)** | **Độ chính xác theo từng trường (`slot-level`)** | 200 câu yêu cầu tiếng Việt tự nhiên (tập kiểm thử giữ riêng) | **≥ 90%** theo từng trường chính |
| **Policy Time-Machine (End-to-End)** | **Tỷ lệ khớp đối chiếu tay** trên bản nháp do SmartReader + GenAI sinh ra | 50 hồ sơ đối chiếu song song 2 phiên bản | **100%** khớp đáp án gán tay trên bộ quy chế đã duyệt |

> **Minh bạch mã nguồn mở:** Các thành phần điều phối cục bộ dùng thư viện giấy phép **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); toàn bộ suy luận AI cốt lõi sử dụng **VNPT AI** và sẽ xác nhận danh mục phụ trợ với BTC tại Vòng 2.

### 4.2. Khung Tuân thủ Pháp lý 2026 (3 Trụ cột Văn bản Quy phạm Pháp luật)
1. **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026):** Bản Demo Sandbox Vòng 1 chỉ sử dụng **100% dữ liệu tổng hợp (không chứa dữ liệu thật của công dân/sinh viên)** trên Supabase PostgreSQL & SMTP. Khi triển khai Vòng 2 và Production, toàn bộ dữ liệu và suy luận AI được đặt trên **VNPT Cloud tại Việt Nam** nhằm tránh phát sinh nghĩa vụ chuyển dữ liệu xuyên biên giới; áp dụng **Two-Layer SHA-256** để giải bài toán xóa PII đúng hạn vẫn bảo toàn vết kiểm toán.
2. **Luật Trí tuệ nhân tạo 134/2025/QH15 (hiệu lực 01/03/2026) & Nghị định 142/2026/NĐ-CP (hiệu lực 01/05/2026):** Vì hệ thống hỗ trợ quy trình giáo dục và hành chính công có tác động trực tiếp đến quyền lợi cá nhân, **SovGate AI** tự định vị quản trị theo chuẩn **rủi ro cao**: bắt buộc con người giám sát & quyết định cuối cùng (Human-in-the-Loop), mọi kết quả tiền kiểm đều giải trình rõ căn cứ Điều/Khoản, và mọi nội dung do AI đề xuất (bản nháp `DRAFT`, tham mưu Time-Machine) đều gắn nhãn minh bạch nguồn gốc AI trước khi cán bộ phê duyệt.
3. **Nghị định 118/2025/NĐ-CP & Nghị định 309/2026/NĐ-CP (hiệu lực 05/08/2026) về Cơ chế Một cửa:** Tuân thủ nguyên tắc **không yêu cầu công dân nộp lại giấy tờ đã có trong CSDL quốc gia/đã số hóa** (trong tích hợp thực tế với `VNPT-iGate`, ưu tiên đối chiếu định danh điện tử/VNeID; OCR ảnh CCCD chỉ đóng vai trò kênh dự phòng cho hồ sơ giấy chưa số hóa), đồng thời thiết kế **VNPT SmartVoice Kiosk** bám sát định hướng triển khai **Ki-ốt thông minh** tại Bộ phận Một cửa.

---

## 5. Minh chứng Đa đơn vị (Dữ liệu Tổng hợp) & Kịch bản Demo 90 Giây

### 5.1. Ba đơn vị mẫu mô phỏng khác biệt trên cùng 1 nền tảng
*(Toàn bộ dữ liệu sinh viên, công dân và quy chế trong Demo Sandbox Vòng 1 là **dữ liệu tổng hợp (synthetic data)** nhằm kiểm chứng kiến trúc đa đơn vị không hardcode).*

| Mã đơn vị | Đơn vị mô phỏng | Thủ tục tiêu biểu | Trường dữ liệu động | Mốc kiểm tra đặc thù (Chuẩn nghiệp vụ) |
|---|---|---|---|---|
| `hutech` | **ĐH Công nghệ TP.HCM** *(Mô phỏng ĐH hệ 4 năm)* | Giấy xác nhận Sinh viên | `purpose`, `pickupCampus`, `quantity` | Tình trạng bảo lưu/thôi học (`BLOCK_PRECHECK` — vẫn cho gửi yêu cầu cán bộ xem xét); vượt **thời gian đào tạo chuẩn 4 năm** (theo khung Thông tư 08/2021) → chuyển cán bộ kiểm tra quyết định gia hạn; hạn ngạch cấp lại. |
| `ump_hcm` | **ĐH Y Dược TP.HCM** *(Mô phỏng ĐH hệ 6 năm)* | Giấy giới thiệu Thực tập Lâm sàng Bệnh viện | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | Vượt **thời gian đào tạo chuẩn 6 năm** → chuyển cán bộ kiểm tra gia hạn; điều kiện ghép **`OR`**: Chưa hoàn thành học phí **HOẶC** biên lai OCR chưa xác thực → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` | **Bộ phận Một cửa UBND Phường** *(Mô hình 2 cấp · Tiền kiểm trước VNPT-iGate)* | Tiền kiểm Thành phần Hồ sơ (Chứng thực / Bảo trợ Xã hội) | `citizenPurpose`, `addressDetail`, `cccdImage` *(kênh dự phòng khi chưa có dữ liệu số)* | Ưu tiên đối chiếu định danh điện tử theo NĐ 309/2026 (OCR ảnh CCCD chỉ là kênh dự phòng cho hồ sơ giấy); chuyển cán bộ xác minh khi có dấu hiệu bất thường tần suất theo quy chế nội bộ. *Chỉ tiền kiểm thành phần hồ sơ trước khi tiếp nhận lên VNPT-iGate.* |

### 5.2. Kịch bản Demo 90 Giây Sân Khấu (Gắn nhãn rõ Demo Sandbox)
1. **0–30 giây (*Policy Time-Machine & Xuất bản trên Policy Studio*):** Chọn đơn vị mô phỏng `ump_hcm` → tải PDF quy chế mẫu → bấm **"Mô phỏng Tác động"** thấy ngay bảng hồ sơ chuyển tiếp bị ảnh hưởng và tham mưu Zero-PII → bấm **Chuyển tiếp An toàn** (chuyển mốc gây sốc sang luồng cán bộ thẩm định) → chạy **Policy Linter (3/3)** → bấm **Publish `v1.1`**.
2. **30–65 giây (*Đa đơn vị, Thẻ thao tác `<100ms` & Phê duyệt*):** Chuyển nhanh giữa 3 đơn vị, nộp hồ sơ qua **Thẻ thao tác `<100ms`** / **VNPT SmartVoice Kiosk** → Cán bộ xem `CaseCheck Timeline` tại Tab 3 và bấm **`APPROVE`**.
3. **65–90 giây (*QR Công khai & Two-Layer SHA-256*):** Mở trang công khai `/verify/:recordHash` hiện **`VĂN BẢN HỢP LỆ`** không lộ PII; mở Tab 4 chạy xóa PII đúng hạn để chứng minh sổ cái giữ toàn vẹn trạng thái **`EXPIRED`**.

---

## 6. Chiến lược Thương mại hóa & Kế hoạch Thí điểm

### 6.1. Định vị Plug-in trong Hệ sinh thái VNPT
**SovGate AI** định vị là **lớp AI Policy & Compliance Plug-in** tích hợp qua REST/Webhook và SSO (`VNPT ID` / `VNeID`) vào **`vnEdu`** (khối ĐH/CĐ) và **`VNPT-iGate`** (Bộ phận Một cửa cấp tỉnh & cấp xã/phường theo mô hình 2 cấp), kết nối **VNPT SmartCA**.

| Tiêu chí so sánh | Chatbot RAG thuần | Phần mềm BPM / Rule Engine truyền thống | **SovGate AI** |
|---|---|---|---|
| **Độ tin cậy điều kiện (`AND/OR`, ngoại lệ)** | Thấp (dễ ảo giác, sót ngoại lệ) | Cao, hỗ trợ quản lý phiên bản | **Xác định theo bản Cán bộ duyệt** |
| **Chuyển hóa văn bản PDF thành luật** | Không sinh luật có cấu trúc | Đòi hỏi kỹ sư nghiệp vụ tự vẽ luồng thủ công | **PDF-to-Policy Copilot** đọc trực tiếp PDF tiếng Việt (tới 5.000 trang) |
| **Ước lượng tác động trước khi ban hành** | Không có | Một số công cụ có, nhưng tách rời quy chế PDF | **Policy Time-Machine** tích hợp ngay luồng duyệt bản nháp PDF |
| **Tuân thủ Luật BVDLCN 91/2025 & Luật AI 134/2025** | Rủi ro lộ PII trong prompt | Log DB thông thường | **PII Vault + Two-Layer SHA-256 + QR Verify + Nhãn AI minh bạch** |

### 6.2. Giá trị Kinh tế, Kế hoạch Thí điểm 8–12 Tuần & Mô hình Bán hàng
- **Động lực mua hàng thực chất:** Giá trị cốt lõi không nằm ở khoản tiết kiệm nhỏ về chi phí token, mà ở **giảm giờ công đối soát thủ công của cán bộ** (đặt mục tiêu giảm **50–70% thời gian tiền kiểm lặp lại**, đo trực tiếp bằng so sánh thời gian xử lý trung bình/hồ sơ trước và sau thí điểm), **rút ngắn thời gian tiền kiểm và phản hồi thiếu hồ sơ từ 3–5 ngày xuống vài phút** (quyết định phê duyệt chính thức vẫn theo SLA của cán bộ), và **giảm rủi ro ách tắc pháp lý** khi ban hành quy chế mới.
- **Lộ trình Thí điểm (Pilot 8–12 tuần — Sau Hackathon):**
  - *Tuần 1–3:* Phỏng vấn nghiệp vụ & khảo sát baseline giờ công tại 1 đơn vị thí điểm (đề xuất Phòng CTSV ĐH HUTECH hoặc 1 trường đối tác `vnEdu`) trên 2–3 thủ tục có tần suất cao nhất.
  - *Tuần 4–8:* Chạy song song (Shadow Pilot) trên dữ liệu đã ẩn danh để hiệu chỉnh độ chính xác `SmartReader`/`GenAI` và đo thực tế thời gian tiền kiểm.
  - *Tuần 9–12:* Nghiệm thu KPI thí điểm và đóng gói tích hợp vào hợp đồng **Dự án On-Premise / VNPT Cloud Private** (`vnEdu`, `VNPT-iGate`) hoặc **Thuê bao SaaS theo năm** cho khối trường ngoài công lập.

---

## 7. Minh bạch Hiện trạng Sandbox, Phân kỳ Vòng 2 & Đội ngũ

### 7.1. Phân kỳ Thực tế: Sandbox Vòng 1 → Bắt buộc ở Vòng 2 → Sau Vòng 2 (Production)

Đội **AgentX Prime** đã hoàn thiện bản mẫu 7 phân hệ trên **Node.js (Express + Socket.IO + Prisma) + React (Vite + Tailwind)** với **35/35 bài kiểm thử tự động đạt** và bản dựng Frontend 0 lỗi.

| Giai đoạn | Phạm vi thực hiện rõ ràng & khả thi |
|---|---|
| **Đã xong — Demo Sandbox Vòng 1** *(Hiện tại)* | Chạy 7 phân hệ trên **100% dữ liệu tổng hợp** (Supabase PostgreSQL + SMTP App Password). Phần Copilot/Time-Machine/OCR dùng adapter mô phỏng cục bộ (chưa gọi API key VNPT AI thật, gắn cờ `DEMO_OCR_SIMULATION`). Đã đo benchmark cục bộ cho PII Vault (60/60), Executor (100/100) và Time-Machine (30/30). |
| **Bắt buộc ở Vòng 2** *(30/12 – 02/01 · 4 ngày)* | **(1)** Gắn **Live API Key `VNPT SmartReader` & `VNPT GenAI`** do BTC cấp (thay thế hoàn toàn lớp mô phỏng); **(2)** Chạy bộ đo lường định lượng (Mục 4.1B: F1 Điều/Khoản, Recall ngoại lệ, độ chính xác từng trường, Time-Machine E2E); **(3)** Triển khai bản demo chạy thật trên môi trường máy chủ đặt tại Việt Nam (VNPT Cloud nếu được BTC cấp phát). |
| **Sau Vòng 2 — Pilot & Production** *(Q1–Q2/2027)* | Tích hợp **VNPT Mail**, **VNPT SmartCA** (ký số PAdES), tách khóa **Root Hash Anchor** vào VNPT Cloud KMS/HSM, bổ sung **NER tiếng Việt** lọc dữ liệu nhạy cảm tự do trong chat, và chuẩn hóa `Pluggable Fact Connector` nối trực tiếp với `vnEdu` / `VNPT-iGate` / `VNeID`. |

### 7.2. Đội ngũ Thực hiện — **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH)
*(Thông tin liên hệ cá nhân được lược bỏ khỏi tài liệu Proposal theo nguyên tắc tối thiểu hóa PII và đã đăng ký chính thức trên Portal BTC).*

| Thành viên | Chuyên ngành | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | Công nghệ Thông tin (ĐH HUTECH) | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Thiết kế Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & UI 4-Tab Policy Studio. |
| **Trần Đức Tài** | Công nghệ Phần mềm (ĐH HUTECH) | **Kỹ sư Backend & An ninh Dữ liệu:** Cô lập Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & Hệ thống Chứng thư số QR. |
| **Trần Tấn Đạt** | Học máy và Ứng dụng (ĐH HUTECH) | **Kỹ sư AI/ML & Tích hợp VNPT AI:** Tích hợp VNPT SmartReader, VNPT GenAI, SmartVoice, xây dựng bộ đánh giá đo lường Vòng 2 & mô hình hóa quy chế đa đơn vị. |

---

## 8. Kết luận

**SovGate AI** giải quyết trực diện bài toán **Sovereign Intelligence, NOW!**: giúp trường đại học và cơ quan hành chính Việt Nam **ước lượng trước tác động quy chế trước khi ký ban hành**, **tiền kiểm xác định với con người giữ quyền quyết định cuối cùng**, và **tuân thủ khung pháp lý 2026 (Luật BVDLCN 91/2025/QH15, Luật AI 134/2025/QH15, NĐ 309/2026/NĐ-CP)** trên hệ sinh thái **VNPT AI**.

Với bản mẫu Sandbox 7 phân hệ đã kiểm chứng, số đo thực tế bước đầu cho các lõi cục bộ và lộ trình Vòng 2 thực tế, đội **AgentX Prime** sẵn sàng nhận API Key VNPT AI thật tại **Vòng 2 (30/12 – 02/01)** để kiểm chứng toàn diện trên dữ liệu quy chế thực tế.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
