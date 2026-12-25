---
title: "Sẵn sàng thí điểm"
status: todo
priority: P2
dependencies: [5, 6, 7]
---

# Phase 8: Sẵn sàng thí điểm (sau cuộc thi)

## Điều kiện vào
Văn bản đồng ý, người chịu trách nhiệm dữ liệu, và 30 dòng mẫu đã ẩn danh. Nên xin 30 dòng này ngay từ bây giờ: nếu thiếu trạng thái học vụ, học phí tại thời điểm nộp thì mô phỏng không đáng tin, phải đổi thủ tục hoặc thu dữ kiện từ đầu.

## Các hạng mục
1. **Đăng nhập thật:** SSO của trường hoặc OTP qua email trường. Hiện ngoài demo sinh viên không vào được.
2. **Tài khoản cán bộ:** tạo, khóa, đổi mật khẩu; tắt `ALLOW_DEMO_ROLE_SWITCH`.
3. **Nhập dữ liệu:** import CSV có thời điểm cập nhật và kiểm tra lỗi; dữ liệu cũ quá hạn thì `WAITING_SOURCE`.
4. **Publish an toàn:** bắt buộc báo cáo mô phỏng đúng băm của bản nháp và người duyệt thứ hai.
5. **Lọc theo khóa tuyển sinh** trong mô phỏng.
6. **Loại hồ sơ:** bỏ việc gán mọi đơn động vào `STUDENT_CONFIRMATION`.
7. **Vận hành:** triển khai tách khỏi demo, sao lưu, log không chứa PII, khóa ký audit tách riêng.
8. **Chạy bóng:** cán bộ xử lý như cũ, hệ thống chấm song song, không gửi kết quả cho sinh viên.

Mỗi hạng mục cần plan con trước khi làm.

## Ngưỡng mở cho sinh viên (chốt với đơn vị trước khi chạy bóng)
Tỷ lệ khớp quyết định cán bộ, số ca cho qua sai (mục tiêu 0 ở mốc cấm), số phút mỗi hồ sơ so với trước thí điểm.
