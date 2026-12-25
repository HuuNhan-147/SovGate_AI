---
title: "Tích hợp và đo trên VNPT"
status: todo
priority: P1
dependencies: [4, 6]
---

# Phase 7: Tích hợp và đo trên VNPT

## Chuẩn bị trước khi có key (27–29/12)
- Chọn PDF quy chế công khai, gán nhãn Điều/Khoản, mốc, ngoại lệ. **Commit đáp án trước khi gọi API.**
- Tách bộ chỉnh prompt khỏi bộ chấm; không sửa prompt trên bộ chấm.

## Files
- Create: `backend/services/VnptSmartReaderClient.js`, `backend/scripts/measure-vnpt.mjs`, `docs/datasets/regulations/`
- Modify: `backend/services/PdfToPolicyService.js`, `backend/modules/ai-agent/llm/VnptStreamClient.js`, `backend/.env.example`

## Các bước
1. Giờ đầu có key: gọi SmartReader và GenAI bằng một PDF; lưu cặp request/response đã bỏ khóa làm fixture.
2. Sửa adapter theo tài liệu thật (cách xác thực, endpoint, dạng kết quả, giới hạn trang). Định dạng đang viết là phỏng đoán.
3. Chạy trọn một thủ tục; sau đó mới thêm thủ tục thứ hai và thứ ba.
4. Đo theo thứ tự: tách Điều/Khoản, recall mốc và ngoại lệ, mô phỏng so với đối chiếu tay. Ghi model, ngày, số mẫu.
5. Cập nhật proposal và slide bằng số đo thật, kể cả số xấu.
6. Ngừng thêm tính năng từ 01/01. Ngày 02/01 chỉ quay, kiểm tra, nộp.

## Todo
- [ ] Bộ PDF và đáp án
- [ ] Gọi thử, lưu fixture
- [ ] Adapter
- [ ] Trọn một thủ tục
- [ ] Đo và công bố

## Kiểm chứng
- `node backend/scripts/measure-vnpt.mjs` tái lập được số đo.
- Một PDF thật đi hết luồng, log cho thấy không có fallback.

## Dự phòng
Không có key hoặc API lỗi: demo bản sandbox có nhãn, nói rõ chưa đo được. Không dùng model khác rồi gắn tên VNPT.
