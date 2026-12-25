---
title: "Dữ liệu cá nhân trong repo"
status: in-progress
priority: P0
dependencies: []
---

# Phase 3: Dữ liệu cá nhân trong repo

## Bối cảnh
Repo public có tệp danh bạ sinh viên viết cứng trong `backend/config/`. Toàn bộ giá trị trong tệp phải là dữ liệu tổng hợp. Làm trước mọi việc khác.
<!-- Updated: Validation Session 1 - ưu tiên cao nhất -->

## Files
- Modify: `backend/config/studentRegistry.js`, `backend/prisma/seed.js`
- Modify: các test và service đang dựa vào giá trị trong tệp đó

## Phạm vi ảnh hưởng (lớn hơn một lần thay giá trị)
- Khoảng 18 tệp test, 2 màn hình frontend và seed dùng các MSSV trong tệp này.
- `services/EvaluationProtocol.js` băm nội dung tệp vào `RUNTIME_CODE_HASH`, nên báo cáo đánh giá đã lưu sẽ thành cũ sau khi sửa.
- Cách rẻ nhất: giữ nguyên MSSV (nếu không định danh ai), chỉ thay họ tên, ngày sinh, SĐT, CCCD, địa chỉ.

## Các bước
1. Rà từng hồ sơ cùng người liên quan.
2. Thay mọi giá trị thật bằng giá trị tổng hợp rõ ràng là giả.
3. `grep` MSSV cũ trong toàn repo, sửa nơi phụ thuộc.
4. Đưa bản sửa tới **mọi nhánh đang public**, gồm cả `main` (nhánh mặc định): sửa trên `develop` chưa làm nội dung cũ biến mất khỏi trang repo. Có thể cân nhắc tạm chuyển repo sang private trong lúc xử lý, nếu thể lệ cho phép (repo admin quyết).
5. **Quyết định riêng:** có viết lại lịch sử git không. Việc này phá nhánh của cả đội, cần trưởng nhóm đồng ý và mọi người clone lại. Không tự làm.

## Todo
- [ ] Rà hồ sơ cùng người liên quan
- [ ] Bản sửa lên cả `main`
- [ ] Thay dữ liệu giả, test xanh
- [ ] Quyết định về lịch sử git

## Kiểm chứng
- `cd backend && npm test`
- Không còn giá trị thật nào trong cây làm việc.

## Kết quả thực hiện (2026-12-25)
Đã xong trên nhánh làm việc: thay hồ sơ và ảnh chứng chỉ bằng dữ liệu tổng hợp.
Còn lại: đưa lên `develop` và `main`, quyết định viết lại lịch sử git.
