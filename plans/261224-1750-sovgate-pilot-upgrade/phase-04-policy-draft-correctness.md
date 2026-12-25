---
title: "Bản nháp quy chế đúng"
status: todo
priority: P1
dependencies: [1]
---

# Phase 4: Bản nháp quy chế đúng

## Files
- Modify: `backend/services/PdfToPolicyService.js`, `backend/services/PolicyLinterService.js`
- Modify: `frontend/src/pages/PolicyStudioPage.jsx`
- Create: `backend/test/policy-draft-extraction.test.js`

## Các bước
1. **Test trước** cho bốn lỗi: fact lạ bị thay điều kiện; trích dẫn bịa khi văn bản không có "Điều"; SmartReader lỗi mà vẫn trả nháp; văn bản dài bị cắt.
2. `normalizeDraftProcedure`: điều kiện ngoài `FACT_CATALOG` thì giữ mốc, đặt `unsupported: true`, `enabled: false`; không thay bằng `academicStatus`. Kể cả khi chỉ một phần điều kiện lạ, mốc cũng bị đánh dấu, vì bỏ một vế làm đổi nghĩa.
3. Linter chặn publish khi còn mốc `unsupported` chưa được cán bộ xử lý.
4. **Trích dẫn:** mỗi mốc kèm đoạn nguyên văn; đối chiếu chuỗi (chuẩn hóa khoảng trắng, Unicode NFC). Không khớp thì `citationVerified: false`. Bỏ giá trị mặc định "Điều 3, Khoản 1", "Điều 4, Khoản 2"...
5. **PDF lỗi:** có tệp mà SmartReader không đọc được thì trả lỗi, không lặng lẽ dùng ô văn bản.
6. **Văn bản dài:** chia theo Điều, gọi từng phần rồi gộp; loại mốc trùng.
7. **Áp nháp:** UI cho chọn "cập nhật thủ tục đang có" (giữ `code`) hoặc "tạo thủ tục mới".
8. Bộ phân tích bằng regex gắn nhãn rõ "không dùng AI".

### Bổ sung theo proposal v3.6 (25/12)
Proposal mô tả các chốt chặn sau nhưng mã chưa có:

9. **Khung thời gian đào tạo:** linter chặn publish khi cấu hình vượt trần `2×` hoặc dưới sàn `2/3` thời gian chuẩn. Đối chiếu văn bản Thông tư 56/2026 trước khi viết mã (`PolicyLinterService.js`).
10. **Xác nhận từng mốc:** publish yêu cầu danh sách mốc mới hoặc đã sửa mà cán bộ đã tick; máy chủ từ chối nếu thiếu (`policyStudioRoutes.js`, `PolicyStudioPage.jsx`).
11. **Phạm vi khóa tuyển sinh:** bản quy chế gắn khoảng khóa áp dụng; executor và mô phỏng lọc theo `admissionYear` (`DynamicPolicyExecutor.js`, `PolicyImpactSimulatorService.js`). Proposal hẹn xong ở Vòng 2.

Ba việc này làm phase rộng hơn đáng kể so với đợt 2 ban đầu. Nếu không kịp, proposal phải ghi là kế hoạch.

## Todo
- [ ] Test đỏ cho bốn lỗi
- [ ] Mốc chưa hỗ trợ và linter
- [ ] Đối chiếu trích dẫn
- [ ] Lỗi PDF, chia đoạn
- [ ] UI cập nhật thủ tục
- [ ] Chốt khung thời gian đào tạo
- [ ] Xác nhận từng mốc trước khi publish
- [ ] Lọc theo khóa tuyển sinh

## Kiểm chứng
- `cd backend && npm test`
- Nháp từ PDF cập nhật thủ tục đang chạy cho ma trận đảo chiều khác rỗng khi đổi một mốc.

## Đo cần báo riêng
Số mốc đọc đúng và số mốc hệ thống thực thi được, vì danh mục fact còn hẹp.
