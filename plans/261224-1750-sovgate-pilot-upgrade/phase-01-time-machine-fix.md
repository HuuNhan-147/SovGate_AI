---
title: "Sửa mô phỏng tác động"
status: completed
priority: P1
dependencies: []
---

# Phase 1: Sửa mô phỏng tác động

## Hiện trạng (đã tái hiện)
`PolicyImpactSimulatorService.simulateTenantDraft` ném `TypeError: VnptStreamClient.isConfigured is not a function` ở mọi lần gọi. Test hiện có chỉ kiểm tra hàm thuần `simulatePolicyImpactPure`.

## Files
- Modify: `backend/services/PolicyImpactSimulatorService.js`
- Modify: `backend/routes/policyStudioRoutes.js` (route `simulate-impact`)
- Modify: `frontend/src/components/studio/PolicyImpactModal.jsx`, `frontend/src/pages/PolicyStudioPage.jsx`
- Create: `backend/test/policy-impact-simulation-service.test.js`

## Các bước
1. **Viết test trước:** gọi `simulateTenantDraft` với `TenantPolicyService.getTenantWithVersions` và `prisma.studentRequest.findMany` được stub. Chạy, xác nhận test đỏ đúng lỗi `TypeError`.
2. Tạo `const client = new VnptStreamClient()`, dùng `client.isConfigured()`.
3. Gọi `client.generateStructuredJson({ systemPrompt, userPrompt })`; đọc `result.data.bullets`. Giữ `maskPii` mặc định.
4. Lỗi GenAI: giữ bản tư vấn xác định, ghi `console.warn` kèm thông báo lỗi (hiện đang nuốt lỗi).
5. **Lọc theo thủ tục:** chỉ lấy hồ sơ có `inputData.procedureCode` trùng thủ tục đang mô phỏng. Lọc **trong truy vấn**, trước giới hạn: hiện truy vấn chỉ lấy 30 hồ sơ mới nhất (`take: 30`), nên lọc sau sẽ bỏ sót. Nâng giới hạn, và báo rõ khi tập bị cắt.
6. **Không tự trộn mẫu:** thêm tham số `includeSandbox` (mặc định `false`). UI có ô chọn "Dùng hồ sơ mẫu tổng hợp" và hiện số lượng theo từng nguồn. Đơn vị demo chưa có hồ sơ thì UI hướng dẫn bật ô này.
7. Tập rỗng: trả `sampleSize: 0` và thông báo "chưa có hồ sơ để mô phỏng", không kết luận "đủ điều kiện xuất bản".
8. Đổi nhãn `REAL_DB_ANONYMIZED` thành nhãn nói đúng nguồn; hiện số ca phải dùng giá trị mặc định (số năm, tín chỉ).
9. Thủ tục nháp không có trong bản ACTIVE: trả 422 "thủ tục mới, không có bản cũ để so".

## Todo
- [ ] Test đỏ tái hiện lỗi
- [ ] Sửa client, tham số, dạng kết quả
- [ ] Lọc theo thủ tục và bỏ trộn mẫu
- [ ] Xử lý tập rỗng và thủ tục mới
- [ ] Cập nhật UI

## Kiểm chứng
- `cd backend && npm test`
- Bấm "Mô phỏng Tác động" trên Policy Studio với bản demo: có ma trận, không có lỗi 400.

## Rủi ro
Bỏ trộn mẫu làm demo có thể ra 0 ca. Phải chuẩn bị dữ liệu demo hoặc bật ô mẫu trước khi quay video.

## Kết quả thực hiện (2026-12-25)
Đã sửa và thêm 5 test; backend 210/210. Chưa bấm thử trên giao diện vì máy không có database.
