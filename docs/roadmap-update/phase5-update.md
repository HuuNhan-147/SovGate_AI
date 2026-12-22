# PHASE 5 UPDATE — NĂNG LỰC VẬN HÀNH & CHỦ QUYỀN DỮ LIỆU (INCIDENT RECOVERY · APPEND-ONLY CHECK · TWO-LAYER SALTED AUDIT · MAKE IN VIETNAM RULES)

> **Mục tiêu:** Hoàn thiện **5 năng lực vận hành & giải trình thực chiến** để nâng tầm **SovGate AI** lên chuẩn triển khai thực tế tại các trường đại học & đơn vị hành chính Việt Nam — **trên nền tảng gọn nhẹ React/Vite + Express/Prisma + PostgreSQL**.

---

## 1. Xử lý Sự cố Nguồn theo Nhóm (`Incident Recovery` — 3 Trạng thái Kiểm tra)

Trong thực tế vận hành mùa cao điểm đầu học kỳ, cổng học phí/học vụ của trường thường chậm đồng bộ. Nếu hệ thống chỉ có 2 trạng thái *Đạt / Không đạt*, hàng chục sinh viên sẽ bị từ chối oan và phải nộp lại hồ sơ.

```mermaid
flowchart LR
    RUN["DynamicPolicyExecutor<br/>chạy RuleNodes[]"] --> R1["PASS (Đủ căn cứ đạt)"]
    RUN --> R2["FAIL (Đủ căn cứ chưa đạt)"]
    RUN --> R3["WAITING_SOURCE<br/>(Nguồn lỗi / rỗng / chưa đồng bộ)"]
    R3 -->|"Gom hồ sơ cùng nguồn + dấu hiệu lỗi + kỳ"| INC["Incident (Sự cố nhóm)<br/>Giữ nguyên mã hồ sơ sinh viên"]
    INC -->|"Nguồn phục hồi -> Cán bộ bấm Chạy lại nhóm (Tab 3)"| RECHECK["Re-check đúng tập hồ sơ còn mở<br/>(Loại ca đã xử lý thủ công)"]
    RECHECK -->|"Lưu CaseCheck mới (không đè Check cũ)"| STAFF["Đưa ca đủ căn cứ về bàn Cán bộ"]
```

- **Nguyên tắc bất biến:** *"Thiếu căn cứ thì CHỜ, tuyệt đối KHÔNG từ chối nhầm."*
- **Quy tắc `Version Pinning` (Chống hồi tố bất lợi):** Khi chạy lại kiểm tra nhóm `Incident Recovery` (kể cả khi Admin đã xuất bản quy chế mới `v1.1`), mọi hồ sơ đang `WAITING_SOURCE` mặc định được ghim chạy theo đúng `policyVersion` gốc tại thời điểm sinh viên nộp (`v1.0`) để đảm bảo công bằng pháp lý; mỗi lần chạy lại đều ghi `policyVersion` vào `Append-only CaseCheck`.
- **Vị trí trên UI:** Tích hợp trực tiếp tại **Tab 3 (`Hàng chờ Hồ sơ, Incident Recovery & CaseCheck Timeline`)** của Admin Policy Studio — hiển thị danh sách nhóm sự cố đang mở, số lượng hồ sơ bị ảnh hưởng và nút **"Phục hồi nguồn & Kiểm tra lại nhóm"**.

---

## 2. Lịch sử Kiểm tra Bất biến (`Append-only CaseCheck History`)

Thay vì chỉ lưu kết quả cuối cùng ghi đè lên hồ sơ, mỗi lần chạy `DynamicPolicyExecutor` đều tạo một bản ghi **`CaseCheck` chỉ thêm, không sửa**, hiển thị dạng Timeline ngay trong chi tiết hồ sơ ở **Tab 3**:

| Trường trong `CaseCheck` | Ý nghĩa giải trình |
|---|---|
| `checkIndex` | Số thứ tự lần kiểm tra (`#1`, `#2`, `#3`...) trên cùng 1 hồ sơ. |
| `policyVersion` | Phiên bản quy chế áp dụng tại đúng thời điểm kiểm tra (`v1.0`, `v1.1`...). |
| `factSource` & `fetchedAt` | Nguồn dữ liệu đã đọc (`ERP_ADAPTER`, `VNPT_OCR_RECEIPT`, `CSV_SYNC`) và mốc thời gian đọc. |
| `evaluatedNodes[]` | Chi tiết từng mốc `RuleNode` đã đi qua (`PASS` / `FAIL` / `WAITING_SOURCE`) kèm trích dẫn `sourceClause`. |
| `resultDecision` | Kết quả tổng hợp của lượt kiểm tra này. |

---

## 3. Chuỗi băm Audit 2 Lớp (`Two-Layer sha256-jcs-salted-v1`) — Giải Quyết Nghị Định 13

Giải quyết triệt để bài toán: *"Khi xóa payload PII theo Nghị định 13/2023/NĐ-CP, làm sao chuỗi băm `previousHash` không bị đứt gãy và không ai giả mạo được trạng thái `EXPIRED` để che giấu hành vi xóa dấu vết?"*

### 3.1. Công thức Băm 2 Lớp (Two-Layer Hash)
1. **Lớp 1 — Hash dữ liệu nhạy cảm (`piiPayloadHash`):**
   ```text
   piiPayloadHash = SHA256(JCS(piiPayload) + "|" + randomSalt)
   ```
   *(Lưu riêng `piiPayload` và `randomSalt` trong bảng dữ liệu có kỳ hạn lưu trữ).*
2. **Lớp 2 — Hash bản ghi nối chuỗi (`recordHash`):**
   ```text
   recordHash = SHA256(JCS({
     tenantId, previousHash, sequence, actorId, action,
     policyVersion, beforeState, afterState, piiPayloadHash,
     retentionPolicyId, occurredAt
   }))
   ```

### 3.2. Cơ chế Xóa PII Đúng Hạn & Chống Giả Mạo `EXPIRED`
- Khi hết thời hạn lưu trữ (VD: 7 ngày hoặc hết học kỳ), tiến trình định kỳ chỉ xóa `piiPayload` và `randomSalt` (giữ nguyên `piiPayloadHash`), đồng thời **bắt buộc ghi thêm 1 block hệ thống `PII_PURGED_BY_RETENTION_JOB`** nối đuôi vào chính chuỗi `AuditLog` (tham chiếu tới `targetAuditId`).
- Khi bấm **Kiểm chứng toàn vẹn chuỗi (Tab 4)**:
  - **`✅ VALID`:** `recordHash` khớp chuỗi liên kết **VÀ** `piiPayload` còn nguyên vẹn khớp `piiPayloadHash`.
  - **`🕒 EXPIRED (PII Purged)`:** `recordHash` vẫn khớp chuỗi liên kết 100%, `piiPayload` đã xóa **VÀ** tồn tại block `PII_PURGED_BY_RETENTION_JOB` hợp lệ trong chuỗi.
  - **`🚨 TAMPERED`:** Bất kỳ sai lệch nào ở `recordHash`, `piiPayloadHash`, hoặc `piiPayload` bị xóa lén mà **không có** block `PII_PURGED_BY_RETENTION_JOB`!

### 3.3. Chống DBA tự Re-hash toàn bộ chuỗi (`Periodic Root Hash Anchoring`)
- Cuối mỗi ngày (hoặc sau mỗi đợt `Publish` / lô duyệt), hệ thống tự xuất **`headRecordHash` (Checkpoint)** ký bằng khóa riêng tách khỏi DB (hoặc ký qua **VNPT SmartCA** / lưu vào vùng lưu trữ chỉ-ghi WORM độc lập).
- Khi bấm **Kiểm chứng toàn vẹn chuỗi (Tab 4)**, hệ thống vừa duyệt nội chuỗi `previousHash → recordHash` vừa đối chiếu khớp với **Anchored Checkpoint** $\rightarrow$ ngay cả khi DBA có quyền ghi DB sửa lén bản ghi quá khứ và chạy script re-hash lại toàn bộ chuỗi, hệ thống vẫn phát hiện **`🚨 TAMPERED`** ngay lập tức.

---

## 4. Nguyên tắc `D2` & Thanh Chế độ (`DEMO / LIVE Mode Band`)

- **Nguyên tắc `D2` (Human-in-the-loop tuyệt đối):** Mọi kết quả từ AI trước khi nộp chỉ mang tính **tư vấn / tiền kiểm** (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE`). **Quyết định `APPROVE` / `REJECT` chính thức luôn thuộc về cán bộ có thẩm quyền** trên hồ sơ `Petition`.
- **Mode Band cố định trên mọi màn hình:** Hiển thị dải nhãn nổi bật **`DEMO SANDBOX · DỮ LIỆU GIẢ LẬP`** trên cả Cổng Sinh viên lẫn Admin Policy Studio để tách bạch tuyệt đối môi trường thử nghiệm và vận hành thật.

---

## 5. Bộ Công cụ Chuẩn hóa Đặc thù Việt Nam (`Make in Vietnam Built-in Helpers`)

Tích hợp sẵn vào `FACT_CATALOG` của `Dynamic Policy Studio` để mọi đơn vị bật dùng ngay:
1. **Chuẩn hóa Địa giới Hành chính Việt Nam 3 cấp sau sáp nhập:** Kiểm tra và chuẩn hóa địa chỉ thường trú (kết hợp **VNPT eKYC OCR** đọc CCCD) phân biệt địa chỉ thường trú hợp lệ với địa chỉ tạm trú/KTX; cấu trúc danh mục sẵn sàng đồng bộ từ nguồn Hành chính công quốc gia.
2. **Tính Ngày hẹn nhận kết quả (trừ cuối tuần & lễ Tết):** Cấu hình ngay tại Tab 1 của từng `Tenant` (số ngày làm việc, giờ trả kết quả, bảng ngày nghỉ lễ) $\rightarrow$ tự tính ngày hẹn chính xác hiển thị trên khung chat, Email (Phase 2) và Giấy xác nhận số (Phase 6).
