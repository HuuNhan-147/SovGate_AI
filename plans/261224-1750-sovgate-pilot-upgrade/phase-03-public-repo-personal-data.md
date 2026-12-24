---
title: "Dữ liệu cá nhân trong repo"
status: todo
priority: P1
dependencies: []
---

# Phase 3: Dữ liệu cá nhân trong repo

## Bối cảnh
Repo public có tệp danh bạ sinh viên viết cứng trong `backend/config/`. Chưa xác nhận dữ liệu là thật hay giả.

## Files
- Modify: `backend/config/studentRegistry.js`, `backend/prisma/seed.js`
- Modify: các test và service đang dựa vào giá trị trong tệp đó

## Phạm vi ảnh hưởng (lớn hơn một lần thay giá trị)
- Khoảng 18 tệp test, 2 màn hình frontend và seed dùng các MSSV trong tệp này.
- `services/EvaluationProtocol.js` băm nội dung tệp vào `RUNTIME_CODE_HASH`, nên báo cáo đánh giá đã lưu sẽ thành cũ sau khi sửa.
- Cách rẻ nhất: giữ nguyên MSSV (nếu không định danh ai), chỉ thay họ tên, ngày sinh, SĐT, CCCD, địa chỉ.

## Các bước
1. Người có liên quan xác nhận từng hồ sơ là thật hay giả.
2. Thay mọi giá trị thật bằng giá trị tổng hợp rõ ràng là giả.
3. `grep` MSSV cũ trong toàn repo, sửa nơi phụ thuộc.
4. **Quyết định riêng:** có viết lại lịch sử git không. Việc này phá nhánh của cả đội, cần trưởng nhóm đồng ý và mọi người clone lại. Không tự làm.

## Todo
- [ ] Xác nhận dữ liệu
- [ ] Thay dữ liệu giả, test xanh
- [ ] Quyết định về lịch sử git

## Kiểm chứng
- `cd backend && npm test`
- Không còn giá trị thật nào trong cây làm việc.
