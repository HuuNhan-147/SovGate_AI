---
title: "Migration cơ sở dữ liệu"
status: todo
priority: P1
dependencies: []
---

# Phase 5: Migration cơ sở dữ liệu

## Hiện trạng
`schema.prisma` có 8 model và cột `tenantCode` mà không migration nào trong `backend/prisma/migrations/` tạo ra. Chú thích trong `testSupport/securityTestEnv.js` cho biết `.env` của máy dev trỏ vào DB dùng chung với bản demo công khai.

## Files
- Create: `backend/prisma/migrations/<timestamp>_tenant_runtime_tables/migration.sql`

## Các bước
1. **Sao lưu DB dùng chung** (`pg_dump`) và thử khôi phục vào một DB trống.
2. Xem DB đó đang có gì (`prisma migrate diff` từ DB sang schema). Nhiều khả năng bảng đã được tạo bằng `db push`.
3. Sinh SQL từ thư mục migration sang schema; đọc kỹ, không để lệnh `DROP`.
4. DB trống: `prisma migrate deploy` rồi seed, chạy được ứng dụng.
5. DB đã có bảng: không chạy lại SQL tạo bảng; đánh dấu bằng `prisma migrate resolve --applied` sau khi xác nhận diff rỗng.
6. Ghi quy trình vào `README.md`; từ đây không dùng `db push` với DB dùng chung.

## Todo
- [ ] Sao lưu và thử khôi phục
- [ ] Migration mới, thử trên DB trống
- [ ] Đồng bộ lịch sử migration trên DB dùng chung

## Kiểm chứng
- DB trống sau `migrate deploy`: `prisma migrate diff` so với schema ra rỗng.
- `prisma migrate status` sạch trên DB dùng chung.

## Rủi ro
Thao tác trên DB dùng chung có thể làm hỏng bản demo đang chạy. Không làm trong ngày quay hoặc nộp.
