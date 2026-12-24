# BÁO CÁO ĐỀ XUẤT GIẢI PHÁP (PROPOSAL — BẢN TIẾNG VIỆT)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Nền tảng Mô phỏng Tác động, Tiền kiểm Quy chế Xác định & Chứng thư số QR trên Hệ sinh thái VNPT AI

> **Cuộc thi:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Lĩnh vực ứng dụng trọng điểm:** Giáo dục Đại học (`vnEdu`) & Hỗ trợ Tiền kiểm Một cửa Cấp xã/phường (`VNPT-iGate`)  
> **Đội thi:** **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH · 3 thành viên — chi tiết tại Mục 7.2)  
> **Trạng thái hiện tại:** Bản mẫu MVP (Demo Sandbox) đã triển khai 7 phân hệ cốt lõi (35/35 kiểm thử đơn vị & bảo mật đạt; sẵn sàng di chuyển toàn bộ lên **VNPT Cloud** và gắn API Key **VNPT AI** thật tại Vòng 2)  
> **Phiên bản tài liệu:** 3.0 — Bản Tiếng Việt (Song hành bản Tiếng Anh `PROPOSAL_SOVGATE_AI_EN.md` · Vòng 1 *Heat It Up*, 22–26/12/2026)

---

## 1. Tóm tắt Điều hành (Executive Summary)

> **Trước khi ký ban hành một quy chế mới, lãnh đạo đơn vị có thể biết trước chính xác quy chế đó sẽ ảnh hưởng tới bao nhiêu hồ sơ.** **SovGate AI** chuyển hóa văn bản quy chế PDF (lên tới **5.000 trang/file** qua `VNPT SmartReader`) thành **Trợ lý Tiền kiểm Quy chế Xác định**, tích hợp **Mô phỏng Tác động Chính sách (`Policy Time-Machine`)** trước khi xuất bản và **Chứng thư số QR không lộ dữ liệu cá nhân** — thiết kế cho hệ sinh thái **VNPT AI**, sẵn sàng tích hợp vào **`vnEdu`** và **`VNPT-iGate`**.

### 3 Nút thắt thực tế & 4 Trụ cột Giải pháp
Các trường đại học và bộ phận Một cửa cấp xã/phường hiện đối mặt với 3 rào cản lớn: **(1)** Chatbot RAG thuần dễ ảo giác, bỏ sót điều khoản ngoại lệ nên không đủ tin cậy cho quy trình hành chính; **(2)** Quy chế mỗi đơn vị một khác và thay đổi theo từng học kỳ/văn bản mới, khiến phần mềm viết cứng tốn 1–2 tuần sửa mã nguồn; **(3)** Đẩy dữ liệu cá nhân nhạy cảm (CCCD, thông tin tài chính, hồ sơ công dân) ra máy chủ nước ngoài tiềm ẩn rủi ro vi phạm **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** và **Nghị định 356/2025/NĐ-CP** (hiệu lực từ 01/01/2026, thay thế Nghị định 13/2023/NĐ-CP).

**SovGate AI** giải quyết bằng 4 trụ cột:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Tải file PDF quy chế nhiều trang → bóc tách thành bản **Nháp (`DRAFT`)** các mốc điều kiện `AND/OR` kèm trích dẫn Điều/Khoản để **cán bộ rà soát** → chạy **Policy Time-Machine** mô phỏng tác động trên dữ liệu lịch sử đã ẩn danh (`< 1 giây`) trước khi xuất bản, đi kèm **Chuyển tiếp An toàn 1-Click** và **Policy Linter (3 ca đối kháng)**.
2. **Tự chủ có Giới hạn & Tuân thủ Luật BVDLCN 91/2025/QH15 + NĐ 356/2025/NĐ-CP:** Tách hoàn toàn **VNPT GenAI** (chỉ trích xuất ý định/thông tin trên văn bản đã ẩn danh qua **Reversible PII Vault**) khỏi **Dynamic Policy Executor** (chạy xác định ở máy chủ theo đúng bản quy chế đã được cán bộ phê duyệt); hủy ảnh OCR/âm thanh ngay sau xử lý; cô lập dữ liệu 3 lớp theo đơn vị.
3. **Human-in-the-Loop 5 Nhánh & Sổ cái 2 Lớp SHA-256:** Phân luồng minh bạch 5 trạng thái tiền kiểm (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE`), áp dụng **Nguyên tắc D2** (*quyết định phê duyệt/từ chối chính thức luôn thuộc về Cán bộ có thẩm quyền*), gom sự cố lỗi nguồn ERP (**Incident Recovery** + **Version Pinning**) và lưu sổ cái **Two-Layer SHA-256** phân biệt **`VALID` / `EXPIRED (Đã xóa PII đúng hạn)` / `TAMPERED`**.
4. **Khép kín Vòng đời Số (`VNPT SmartCA Ready`):** Tự động gửi email thông báo không chứa PII nhạy cảm và cấp **Giấy xác nhận số gắn mã QR công khai** (`/verify/:recordHash`) cho phép bên thứ ba (ngân hàng, bệnh viện) xác thực thật/giả mà không lộ dữ liệu cá nhân, hỗ trợ thu hồi (`REVOKE`) tức thì.

### Minh bạch kế thừa & Bước nhảy vọt
Đội thi kế thừa kinh nghiệm xây dựng khung giao tiếp từ đồ án nguyên mẫu đơn trường trước đây (`EduRef`), đồng thời tái kiến trúc toàn diện thành nền tảng đa đơn vị có chủ quyền cho **VNPT AI Hackathon 2026**:

| Tiêu chí | Nguyên mẫu đơn trường trước đây | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Phạm vi đơn vị** | Đóng cứng 5 biểu mẫu cho 1 trường duy nhất. | **Multi-Tenant:** Hỗ trợ nhiều đơn vị với biểu mẫu & quy chế độc lập (mô phỏng sẵn 3 đơn vị khác biệt: ĐH Công nghệ, ĐH Y Dược, Bộ phận Một cửa cấp Phường). |
| **Chủ quyền dữ liệu & Pháp lý** | Gọi LLM nước ngoài; chưa có lớp ẩn danh đa đơn vị. | Thiết kế theo **Luật BVDLCN 91/2025/QH15 & NĐ 356/2025/NĐ-CP**, ưu tiên hạ tầng **VNPT AI + VNPT Cloud**, có **Reversible PII Vault** & **Two-Layer SHA-256**. |
| **Quản trị quy chế** | Hardcode `if/else` tốn 1–2 tuần nhờ IT sửa code. | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Rà soát bản nháp, dự báo tác động trước khi ký ban hành, xuất bản & Rollback 1-Click. |
| **Trải nghiệm tương tác** | Chỉ nhập văn bản thuần túy. | **Đa phương thức 3 chế độ:** Chat tự nhiên + **Thẻ thao tác trực tiếp `<100ms` (bỏ qua LLM)** + **VNPT SmartVoice** Kiosk (REST batch). |
| **Đầu ra & Thương mại hóa** | Dừng ở màn hình duyệt nội bộ. | Khép kín **Email + Giấy xác nhận số QR (`VNPT SmartCA Ready`)**, định vị Plug-in cho **`vnEdu`** và **`VNPT-iGate`**. |

---

## 2. Đặt vấn đề: Nỗi đau Thực tế tại Trường Đại học & Bộ phận Một cửa Cấp xã/phường

Theo thống kê vận hành thực tế trong 1 năm học tại một trường đại học quy mô lớn (>40.000 sinh viên), phòng Công tác Sinh viên phải xử lý khoảng **36.994 lượt biểu mẫu/năm**; tương tự, tại Bộ phận Một cửa cấp xã/phường (trực thuộc cấp tỉnh theo **mô hình chính quyền địa phương 2 cấp** áp dụng từ 01/07/2025), cán bộ tiếp nhận phải kiểm tra thủ công nhiều loại thành phần hồ sơ lặp lại mỗi ngày:

1. **Quá tải đối soát thủ công & rủi ro từ chối oan:** Cán bộ phải mở 2–3 phần mềm đối chiếu điều kiện, gây tồn đọng 3–5 ngày. Khi hệ thống học phí/ERP tạm mất kết nối, nhiều hồ sơ hợp lệ bị từ chối nhầm thay vì giữ chờ đồng bộ.
2. **Quy chế phân mảnh & nỗi sợ khi ban hành quy chế mới:** Mỗi trường đại học (hệ 4 năm vs 6 năm Y khoa) hay mỗi địa phương có biểu mẫu và điều kiện riêng thay đổi liên tục. Lãnh đạo lo ngại ban hành quy chế mới quá gắt sẽ làm hàng loạt hồ sơ đang chuyển tiếp bị ách tắc, gây quá tải bộ phận tiếp nhận.
3. **Ảo giác AI & rào cản tuân thủ Luật Bảo vệ dữ liệu cá nhân 2025:** Chatbot RAG thuần dễ diễn giải sai điều khoản ngoại lệ, đồng thời việc gửi dữ liệu nhạy cảm ra máy chủ nước ngoài vi phạm quy định siết chặt chuyển dữ liệu xuyên biên giới của **Luật 91/2025/QH15 & Nghị định 356/2025/NĐ-CP**.

---

## 3. Giải pháp `SovGate AI`: Kiến trúc 4 Tầng & 7 Phân hệ Cốt lõi

### 3.1. Kiến trúc Tổng thể (Server-Side Orchestration)

Khác với chatbot phụ thuộc vào suy luận tự do của LLM, **SovGate AI** đặt **Máy chủ Quy chế xác định** làm trung tâm điều phối:

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Tab Đồng bộ)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (<1s Shadow Replay · Zero-PII RIA)"]
        LINT["Policy Linter (Quét xung đột + 3 Ca đối kháng)"]
        OPS["Hàng chờ · Incident Recovery · Sổ cái 2 Lớp · Sổ QR"]
    end

    subgraph SOVEREIGN["2. CHỦ QUYỀN DỮ LIỆU (LUẬT BVDLCN 91/2025 & NĐ 356/2025)"]
        VAULT["Reversible PII Vault (Ẩn danh RAM · Nonce chống đoán token)"]
        EPHEM["Xử lý OCR & Audio tức thời (Không lưu tệp gốc)"]
        ISO["Cô lập dữ liệu 3 lớp theo Đơn vị (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. ĐIỀU PHỐI MÁY CHỦ & TƯƠNG TÁC ĐA PHƯƠNG THỨC"]
        UI["Biểu mẫu động · Thẻ thao tác <100ms · VNPT SmartVoice"]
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

### 3.2. Chi tiết 7 Phân hệ Nâng cấp Cốt lõi

1. **Policy Time-Machine & Impact Simulator (Mô phỏng Tác động Quy chế trước khi Ban hành):**
   - Trước khi bấm **Xuất bản (`Publish`)** bản nháp quy chế mới từ PDF, hệ thống chạy **Counterfactual Shadow Replay (Read-Only, `< 1 giây`)** so sánh song song quy chế `ACTIVE` hiện tại và bản `DRAFT` mới trên tập hồ sơ lịch sử đã ẩn danh PII (kết hợp hồ sơ thực tế đã ẩn danh và tập mẫu chuẩn khi triển khai mới; nếu quy chế mới bổ sung trường dữ liệu chưa từng thu thập, hệ thống gắn nhãn rõ trạng thái *thiếu dữ kiện để mô phỏng*).
   - Trả về **Ma trận Đảo chiều Phán quyết** (số hồ sơ đang chuyển tiếp bị ảnh hưởng, biến động `%` tải việc cán bộ, điều khoản gây nghẽn), bản tham mưu chính sách Zero-PII từ **VNPT GenAI**, và nút **1-Click Chuyển tiếp An toàn** (tạm chuyển mốc gây sốc sang *Chuyển Cán bộ thẩm định* trong giai đoạn chuyển tiếp, đồng thời **khóa cứng** không bao giờ cho phép hạ cấp các mốc an toàn bắt buộc).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Tải PDF quy chế nhiều trang (lên tới **5.000 trang/file** qua `VNPT SmartReader`) → `VNPT GenAI` đề xuất bản **Nháp (`DRAFT`)** các mốc kiểm tra kèm trích dẫn Điều/Khoản nguồn và cảnh báo dẫn chiếu chéo để **cán bộ kiểm duyệt trước khi xuất bản** (AI không bao giờ tự kích hoạt quy chế).
   - **Policy Linter** quét xung đột thứ tự mốc kiểm tra và chạy 3 kịch bản kiểm thử đối kháng (phân biệt theo khối Giáo dục và Hành chính công, VD: kiểm tra bắt buộc đối chiếu CCCD ở khối Một cửa) trước khi cho phép Publish.
3. **Human-in-the-Loop 5 Nhánh & Nguyên tắc D2:**
   - Mọi hồ sơ được phân luồng xác định qua **5 trạng thái tiền kiểm**:
     - `PRECHECK_PASSED`: Hồ sơ sạch, đủ 100% điều kiện → sẵn sàng chuyển Cán bộ duyệt nhanh.
     - `ASK_CLARIFICATION`: Thiếu trường dữ liệu/minh chứng → nhắc bổ sung ngay trên form.
     - `BLOCK_PRECHECK`: Cảnh báo chưa đủ điều kiện tiền kiểm theo quy chế hiện hành; **người nộp vẫn giữ quyền gửi yêu cầu Cán bộ xem xét lại kèm giải trình** (đảm bảo tuân thủ **Nguyên tắc D2**: không có công dân/sinh viên nào bị AI từ chối cuối cùng mà không có con người chịu trách nhiệm).
     - `ESCALATE_TO_STAFF`: Ngoại lệ/vượt ngưỡng → chuyển thẳng lên bàn Cán bộ kèm trích dẫn Điều/Khoản.
     - `WAITING_SOURCE`: Mất kết nối nguồn dữ liệu (ERP/OCR) → giữ chờ phục hồi, tuyệt đối không từ chối oan.
4. **Multi-Tenant 100% & Bảo toàn Biểu mẫu theo Phiên bản (`Immutable Schema Rendering`):**
   - Gỡ bỏ hoàn toàn biểu mẫu đóng cứng. Mọi bảng dữ liệu, bộ nhớ phiên và chuỗi kiểm toán đều cô lập chặt theo `tenantCode`. Khi mở lại hồ sơ cũ, giao diện luôn dựng lại đúng cấu trúc trường của phiên bản quy chế tại thời điểm nộp.
5. **Tương tác Đa phương thức & Reversible PII Vault:**
   - Hỗ trợ 3 chế độ song song: Chat tự nhiên tiếng Việt · **Thẻ thao tác trực tiếp (`<100ms`, bỏ qua LLM)** · **VNPT SmartVoice Kiosk** (REST batch STT/TTS cho người lớn tuổi, nút bấm lớn ≥44px, xóa ngay vùng nhớ âm thanh sau xử lý).
   - **Reversible PII Vault** ẩn danh dữ liệu định danh (Họ tên/MSSV đã biết từ phiên đăng nhập, CCCD, SĐT, email, địa chỉ) bằng token có mã ngẫu nhiên (nonce) trong RAM trước khi gửi tới LLM và tự hủy bảng ánh xạ ngay sau lượt xử lý.
6. **Incident Recovery (`Version Pinning`) & Sổ cái Two-Layer SHA-256:**
   - Gom nhóm hồ sơ `WAITING_SOURCE` cùng lỗi nguồn thành 1 `Incident`; khi nguồn phục hồi, cán bộ bấm kiểm tra lại hàng loạt theo đúng phiên bản quy chế gốc lúc nộp (**Version Pinning**), đồng thời lưu lịch sử đối chiếu nối tiếp (`Append-only CaseCheck`).
   - **Two-Layer Salted SHA-256** (tách `piiPayloadHash` Lớp 1 khỏi `recordHash` Lớp 2) + **Periodic Root Hash Anchoring** (khóa ký HMAC tách khỏi DB, sẵn sàng neo ra vùng chỉ-ghi độc lập do đơn vị thanh tra/VNPT Cloud nắm giữ ở Production) giúp xóa PII đúng hạn luật định mà vẫn phân biệt chính xác **`VALID` / `EXPIRED` / `TAMPERED`**.
7. **NotificationAdapter & Chứng thư số QR Công khai (`VNPT SmartCA Ready`):**
   - Chỉ gửi Email khi Cán bộ bấm `APPROVE` (kèm lịch hẹn chuẩn giờ VN trừ cuối tuần/lễ Tết & link xác thực QR) hoặc `REJECT` chính thức; chạy bất đồng bộ, chống gửi trùng và lọc sạch PII/số tiền.
   - Tự động cấp **Giấy xác nhận số gắn mã QR** trỏ tới trang công khai `/verify/:recordHash` không cần đăng nhập (4 trạng thái `VALID / REVOKED / TAMPERED / NOT_FOUND`, tên hiển thị che mờ, hỗ trợ đối chiếu họ tên giới hạn tần suất chặt chống dò quét, tự động chuyển `REVOKED` khi Cán bộ thu hồi hoặc hoàn tác hồ sơ).

---

## 4. Khai thác Hệ sinh thái VNPT AI, Phương pháp Đo lường & Pháp lý 2026

### 4.1. Tập trung Làm sâu 2 API Cốt lõi VNPT AI & Bảng Kế hoạch Đo lường Hiệu quả

Tuân thủ định hướng của BTC (*chọn công nghệ có cơ sở, phối hợp hợp lý và có cách đo hiệu quả*), **SovGate AI** tập trung chiều sâu vào **2 API cốt lõi là `VNPT SmartReader` và `VNPT GenAI`**, kết hợp các dịch vụ mở rộng đúng giới hạn kỹ thuật công bố:

| Dịch vụ VNPT AI | Vai trò & Sự tương thích thông số BTC |
|---|---|
| **VNPT SmartReader** *(Cốt lõi #1)* | Đọc trực tiếp file **PDF quy chế nhiều trang (tối đa 5.000 trang/file)** & bảng biểu cho PDF-to-Policy Copilot; bóc tách biên lai/minh chứng. |
| **VNPT GenAI (LLM)** *(Cốt lõi #2)* | Trích xuất ý định/slot trên văn bản ẩn danh qua **Prompting ép chuẩn JSON + Bộ sửa/xác thực JSON tại máy chủ** (tương thích hoàn toàn API không hỗ trợ SSE/JSON Schema trực tiếp); sinh `DRAFT RuleNodes` và bản tham mưu Zero-PII trong Policy Time-Machine. |
| **VNPT SmartVoice** *(Mở rộng)* | **STT REST batch** (đa vùng miền, tối đa 250MB) & **TTS REST batch** cho chế độ Kiosk người lớn tuổi (không phụ thuộc WebSocket/streaming). |
| **VNPT eKYC OCR & SmartCA** *(Mở rộng)* | Quét CCCD tiền kiểm hồ sơ Một cửa trước `VNPT-iGate`; Adapter ký số từ xa PAdES sẵn sàng kết nối **VNPT SmartCA** ở Production. |

**Kế hoạch Đo lường Hiệu quả Định lượng (Triển khai chấm trên API VNPT AI thật ở Vòng 2: 30/12 – 02/01):**

| Hạng mục đo lường | Tập dữ liệu kiểm thử | Ngưỡng mục tiêu |
|---|---|---|
| **VNPT SmartReader:** Độ chính xác bóc tách Điều/Khoản & bảng biểu | 10 văn bản quy chế PDF thật (gán nhãn chuẩn) | **≥ 95%** |
| **VNPT GenAI (Copilot):** Tỷ lệ mốc `RuleNode` cán bộ duyệt giữ nguyên không cần sửa lại logic | Cùng 10 văn bản quy chế | **≥ 80%** |
| **VNPT GenAI (Runtime):** Độ chính xác trích xuất ý định & trường dữ liệu | 200 câu yêu cầu tiếng Việt tự nhiên (có nhiễu/viết tắt) | **≥ 90%** |
| **Reversible PII Vault:** Tỷ lệ phát hiện & ẩn danh PII (CCCD, SĐT, Email, Địa chỉ, Danh tính) | 200 câu hội thoại có chèn PII hỗn hợp | **≥ 98%** |
| **Dynamic Policy Executor:** Tỷ lệ hồ sơ vi phạm mốc cấm cứng bị lọt qua tiền kiểm | 100 ca đối kháng có đáp án chuẩn | **0 ca lọt (0%)** |

> **Minh bạch mã nguồn mở:** Các thành phần điều phối cục bộ dùng thư viện giấy phép **MIT / Apache-2.0** (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); toàn bộ suy luận AI cốt lõi sử dụng **VNPT AI** và sẽ xác nhận danh mục phụ trợ với BTC tại Vòng 2.

### 4.2. Tuân thủ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & Nghị định 356/2025/NĐ-CP
- **Chủ quyền hạ tầng (Data Residency):** Bản Demo Sandbox Vòng 1 sử dụng Supabase PostgreSQL & SMTP để kiểm chứng kiến trúc 7 phân hệ; khi bước vào **Vòng 2 và triển khai Production**, toàn bộ cơ sở dữ liệu PostgreSQL, dịch vụ email (`VNPT Mail`) và suy luận AI được vận hành **100% trên VNPT Cloud đặt tại Việt Nam** (không lưu dữ liệu công dân tại region nước ngoài).
- **Giải bài toán Xóa dữ liệu cá nhân vs. Lưu vết kiểm toán:** Áp dụng chuỗi băm 2 lớp `Two-Layer Salted SHA-256` (`piiPayloadHash` tách riêng khỏi `recordHash = SHA256(JCS({ tenantCode, previousHash, sequence, actorId, action, policyVersion, beforeState, afterState, piiPayloadHash, retentionPolicyId, targetAuditId, occurredAt }))`). Khi đến hạn xóa PII theo yêu cầu pháp luật, hệ thống xóa `piiPayload` + `randomSalt` và nối block `PII_PURGED_BY_RETENTION_JOB`, giữ toàn vẹn chuỗi kiểm toán (`EXPIRED`). Khóa bí mật của **Root Hash Anchor** được tách khỏi quyền DBA (do bộ phận thanh tra/VNPT Cloud KMS quản lý ở Production).

---

## 5. Minh chứng Đa đơn vị (Dữ liệu Mô phỏng) & Kịch bản Demo 90 Giây

### 5.1. Ba đơn vị mẫu mô phỏng khác biệt 100% trên cùng 1 nền tảng
*(Lưu ý: Dữ liệu và quy chế của 3 đơn vị dưới đây được xây dựng ở dạng **tập dữ liệu mô phỏng** nhằm chứng minh khả năng cấu hình đa đơn vị không hardcode).*

| Mã đơn vị | Đơn vị mô phỏng | Thủ tục tiêu biểu | Trường dữ liệu động | Mốc kiểm tra đặc thù |
|---|---|---|---|---|
| `hutech` | **ĐH Công nghệ TP.HCM** *(Mô phỏng ĐH 4 năm)* | Giấy xác nhận Sinh viên | `purpose`, `pickupCampus`, `quantity` | Bảo lưu/thôi học (`BLOCK_PRECHECK`), quá **4 năm**, hạn ngạch cấp lại. |
| `ump_hcm` | **ĐH Y Dược TP.HCM** *(Mô phỏng ĐH 6 năm)* | Giấy giới thiệu Thực tập Lâm sàng Bệnh viện | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | Thời hạn đào tạo **6 năm**; điều kiện ghép **`OR`**: Chưa đóng học phí **HOẶC** biên lai OCR chưa xác thực → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` | **Bộ phận Một cửa UBND Phường** *(Mô hình 2 cấp · Tiền kiểm trước VNPT-iGate)* | Tiền kiểm Thành phần Hồ sơ Một cửa (Chứng thực / Bảo trợ Xã hội) | `citizenPurpose`, `addressDetail`, `cccdImage` (eKYC OCR) | Bắt buộc đối chiếu CCCD gắn chip trước khi tiếp nhận, chuyển cán bộ xác minh nếu vượt ngưỡng tần suất. *Chỉ tiền kiểm thành phần hồ sơ trước khi đẩy lên VNPT-iGate, không can thiệp thẩm quyền luật định.* |

### 5.2. Kịch bản Demo 90 Giây Sân Khấu
1. **0–30 giây (*Policy Time-Machine & Publish 60s*):** Chọn đơn vị mô phỏng `ump_hcm` → tải PDF quy chế mới → bấm **"Mô phỏng Tác động"** thấy ngay tỷ lệ hồ sơ chuyển tiếp bị ảnh hưởng và tham mưu Zero-PII từ VNPT GenAI → bấm **1-Click Chuyển tiếp An toàn** → chạy **Policy Linter (3/3)** → bấm **Publish `v1.1`**.
2. **30–65 giây (*Đa đơn vị, Thao tác `<100ms` & Phê duyệt*):** Chuyển nhanh giữa 3 đơn vị trên Cổng Người dùng, nộp hồ sơ qua **Thẻ thao tác `<100ms`** / **VNPT SmartVoice Kiosk** → Cán bộ xem `CaseCheck Timeline` tại Tab 3 và bấm **`APPROVE`**.
3. **65–90 giây (*QR Công khai & Two-Layer SHA-256*):** Mở trang công khai `/verify/:recordHash` hiện **`VĂN BẢN HỢP LỆ`** không lộ PII; mở Tab 4 xóa PII theo kỳ hạn để chứng minh chuỗi vẫn toàn vẹn ở trạng thái **`EXPIRED`**.

---

## 6. Chiến lược Thương mại hóa & Giá trị Kinh tế Thực chất

### 6.1. Định vị Plug-in trong Hệ sinh thái VNPT
Thay vì bán phần mềm đứng cô lập, **SovGate AI** định vị là **lớp AI Policy & Compliance Plug-in** tích hợp qua REST/Webhook và định danh SSO (`VNPT ID` / `VNeID`) vào 2 nền tảng chủ lực của VNPT:
- **`vnEdu` (Khối Giáo dục & Đào tạo):** Đóng gói thành module nâng cấp quản trị quy chế & tiếp nhận thủ tục học vụ cho các trường ĐH/CĐ và cơ sở đào tạo.
- **`VNPT-iGate` (Khối Hành chính công Cấp tỉnh & Cấp xã/phường theo mô hình 2 cấp):** Đóng gói làm lớp tiền kiểm thành phần hồ sơ đầu vào trước khi bốc số/tiếp nhận chính thức, kết nối **VNPT SmartCA**.

| Tiêu chí so sánh | Chatbot RAG thuần | Phần mềm BPM / Code cứng | **SovGate AI** |
|---|---|---|---|
| **Độ tin cậy quy chế (`AND/OR`, ngoại lệ)** | Thấp (dễ ảo giác, sót ngoại lệ) | Cao nhưng cứng nhắc | **Xác định 100%** theo bản Cán bộ duyệt |
| **Dự báo tác động trước khi ban hành** | Không có | Không có | **Policy Time-Machine (`< 1 giây`)** |
| **Thời gian cập nhật quy chế mới** | Nhanh nhưng không kiểm chứng được | 1–2 tuần nhờ IT sửa code | **~60 giây** (*Copilot + Time-Machine + Linter*) |
| **Tuân thủ Luật BVDLCN 2025 & Giải trình** | Rủi ro lộ PII trong prompt/chunk | Log DB thường, dễ bị sửa | **PII Vault + Two-Layer SHA-256 + QR Verify** |

### 6.2. Giá trị Kinh tế Cốt lõi & Mô hình Triển khai
- **Lý do khách hàng trả tiền (ROI thực chất):** Giá trị lớn nhất không nằm ở vài chục triệu tiền token, mà nằm ở **giải phóng >70% giờ công đối soát thủ công của cán bộ** (tương đương hàng nghìn giờ làm việc/năm tại một trường đại học lớn), **rút ngắn thời gian chờ của sinh viên/người dân từ 3–5 ngày xuống vài phút**, và **giảm thiểu rủi ro pháp lý / tắc nghẽn vận hành** khi thay đổi quy chế.
- **Tối ưu chi phí vận hành AI (Unit Economics):** Nhờ cơ chế **Thẻ thao tác trực tiếp `<100ms` bỏ qua LLM**, hệ thống giảm **60–70% số lượt gọi LLM** so với chatbot thuần *(ước tính mô phỏng theo mặt bằng đơn giá token hiện hành: khoảng 120.000–180.000 VNĐ so với 450.000–600.000 VNĐ trên 1.000 hồ sơ; sẽ hiệu chỉnh theo biểu giá chính thức của VNPT AI ở Vòng 2)* — giúp mô hình bền vững khi nhân rộng toàn quốc.
- **Mô hình kinh doanh sát thực tế mua sắm công:**
  1. **Gói tích hợp theo Dự án (On-Premise / VNPT Cloud Private):** Đóng gói chung trong hợp đồng triển khai/bảo trì `vnEdu` và `VNPT-iGate` cho trường công lập và cơ quan nhà nước.
  2. **Thuê bao SaaS Multi-Tenant theo năm:** Dành cho khối ĐH/CĐ ngoài công lập và tổ chức đào tạo cần triển khai nhanh.

---

## 7. Hiện trạng Triển khai Thực tế (Sandbox vs. Production) & Đội ngũ

### 7.1. Minh bạch Hiện trạng Bản mẫu (Demo Sandbox) & Lộ trình Vòng 2 (30/12 – 02/01)

Đội **AgentX Prime** đã hoàn thiện bản mẫu MVP đầy đủ 7 phân hệ trên **Node.js (Express + Socket.IO + Prisma) + React (Vite + Tailwind)** với **35/35 bài kiểm thử đơn vị & bảo mật logic tự động đạt chuẩn** và bản dựng Frontend 0 lỗi.

| Hạng mục | Đã triển khai chạy thật (Demo Sandbox Vòng 1) | Kế hoạch Vòng 2 (30/12 – 02/01) & Production |
|---|---|---|
| **Hạ tầng & Chủ quyền Dữ liệu** | Chạy trên Supabase PostgreSQL + SMTP App Password để kiểm chứng kiến trúc End-to-End. | Di chuyển toàn bộ PostgreSQL & dịch vụ về **VNPT Cloud tại Việt Nam** + **VNPT Mail**; tách khóa Root Anchor vào KMS độc lập. |
| **VNPT AI Core (`SmartReader`, `GenAI`)** | Đã dựng hoàn chỉnh Adapter (**VNPT GenAI Client REST JSON Prompting**, SmartReader Copilot, SmartVoice REST Adapter, OCR Simulation minh bạch cờ `DEMO_OCR_SIMULATION`). | Gắn **Live API Key VNPT AI** do BTC cấp ở Vòng 2, chạy bộ đo lường định lượng (Mục 4.1) trên 10 quy chế PDF & 200 câu test thật. |
| **7 Phân hệ Nghiệp vụ** | Đã chạy thực tế: 4-Tab Policy Studio, Policy Time-Machine (`<1s`) + 1-Click Safe Transition, Policy Linter, 3 Tenant mô phỏng, Incident Recovery (Version Pinning), Two-Layer SHA-256, Public QR `/verify/:recordHash` + In PDF A4. | Nối trực tiếp **VNPT SmartCA** ký số PAdES và chuẩn hóa kết nối `Pluggable Fact Connector` với `vnEdu` / `VNPT-iGate`. |

### 7.2. Đội ngũ Thực hiện — **AgentX Prime** (ĐH Công nghệ TP.HCM — HUTECH)
*(Thông tin liên hệ cá nhân được lược bỏ khỏi tài liệu Proposal theo nguyên tắc tối thiểu hóa PII và đã đăng ký chính thức trên Portal BTC).*

| Thành viên | Chuyên ngành | Vai trò phụ trách chính |
|---|---|---|
| **Cao Hữu Nhân** | Công nghệ Thông tin (ĐH HUTECH) | **Trưởng nhóm · Kiến trúc sư AI & Hệ thống:** Thiết kế Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & UI 4-Tab Policy Studio. |
| **Trần Đức Tài** | Công nghệ Phần mềm (ĐH HUTECH) | **Kỹ sư Backend & An ninh Dữ liệu:** Cô lập Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & Hệ thống Chứng thư số QR. |
| **Trần Tấn Đạt** | Học máy và Ứng dụng (ĐH HUTECH) | **Kỹ sư AI/ML & Tích hợp VNPT AI:** Tích hợp VNPT SmartReader, VNPT GenAI, SmartVoice, xây dựng tập đánh giá đo lường Vòng 2 & mô hình hóa quy chế đa đơn vị. |

---

## 8. Kết luận

**SovGate AI** giải quyết trực diện bài toán cốt lõi của **Sovereign Intelligence, NOW!**: giúp các trường đại học và cơ quan hành chính Việt Nam **dự báo trước tác động quy chế trước khi ký ban hành**, **tiền kiểm xác định với con người giữ quyền quyết định cuối cùng**, và **tuân thủ chặt chẽ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 & Nghị định 356/2025/NĐ-CP** trên hạ tầng **VNPT AI**.

Với bản mẫu Sandbox 7 phân hệ đã sẵn sàng và lộ trình đo lường rõ ràng, đội **AgentX Prime** sẵn sàng bước vào **Vòng 2 (30/12 – 02/01)** để tích hợp API Key VNPT AI thật và đưa **SovGate AI** lên sân khấu Chung kết.

---
**ĐỘI THI AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
