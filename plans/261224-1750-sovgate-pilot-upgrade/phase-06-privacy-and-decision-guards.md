---
title: "Bảo vệ dữ liệu và quyết định"
status: todo
priority: P1
dependencies: []
---

# Phase 6: Bảo vệ dữ liệu và quyết định

## Files
- Modify: `backend/modules/ai-agent/llm/LlmStreamRouter.js`, `VnptStreamClient.js`, `modules/ai-agent/core/AgentOrchestrator.js`
- Modify: `backend/routes/tenantRuntimeRoutes.js`, `backend/services/UiWidgetBuilder.js`
- Modify: `backend/services/CertificateVisionService.js`, `backend/routes/petitionRoutes.js`
- Create: `backend/test/outbound-pii-masking.test.js`, `backend/test/submission-decision-rules.test.js`

## Các bước
1. **knownPii:** truyền `fullName`, `studentCode`, `birthDate` từ phiên đăng nhập (vault đã hỗ trợ sẵn) xuống mọi nơi gọi `createPiiVault`. Test bắt nội dung request gửi đi.
2. **Fallback nước ngoài:** thêm biến `ALLOW_FOREIGN_LLM_FALLBACK`, mặc định `false`. <!-- Updated: Validation Session 1 - cờ, mặc định tắt --> Áp cho cả khi người dùng chọn model Gemini/OpenAI. Tắt thì báo lỗi rõ.
   `CertificateVisionService` gọi thẳng Gemini với ảnh chứng chỉ, không qua router: đường này cũng phải theo cờ trên, tắt thì chuyển cán bộ xem tệp.
3. **Nộp khi bị chặn:** cho gửi lên cán bộ kèm trạng thái bị chặn và lý do người nộp, đúng như proposal. **Đã chốt:** mọi mốc đều gửi được, kể cả `nonBypassable`; hồ sơ mang nhãn bị chặn để cán bộ quyết. Sửa cả hai đường: route nộp trả 422 và đường thao tác trực tiếp chặn mốc cấm cứng. Thiếu trường bắt buộc (`ASK_CLARIFICATION`) vẫn yêu cầu bổ sung. <!-- Updated: Validation Session 1 - gửi được hết -->
4. **Thiếu dữ kiện:** bỏ mặc định ACTIVE, đã đóng học phí, ERP ONLINE. Chỉ đòi những dữ kiện mà mốc của thủ tục đó dùng tới, nếu không mọi hồ sơ ngoài HUTECH sẽ bị treo. Thiếu dữ kiện cần thiết thì `WAITING_SOURCE` hoặc `ESCALATE_TO_STAFF`.
5. **Lưu dữ kiện lúc nộp:** ghi `serverFacts` vào `contextCapsule.factsSnapshot` (không chứa định danh); mô phỏng ưu tiên dùng snapshot.
6. **OCR:** token từ tên tệp không được tính là đã xác thực ngoài chế độ demo; ca đó chuyển cán bộ.

## Todo
- [ ] knownPii và test
- [ ] Chặn fallback
- [ ] Quy tắc nộp khi bị chặn
- [ ] Bỏ mặc định cho qua
- [ ] Snapshot dữ kiện
- [ ] OCR ngoài demo

## Kiểm chứng
- `cd backend && npm test`
- Test cho thấy request gửi đi không chứa họ tên, MSSV, CCCD, SĐT.

## Giới hạn còn lại
Tên người thân, bệnh lý, ngày sinh gõ tự do vẫn chưa che. Proposal phải nói đúng điều này.
