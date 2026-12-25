---
title: "SovGate AI: từ bản demo đến bản thí điểm"
description: "Sửa đúng trước, chứng minh trên API VNPT thật, rồi mới thí điểm."
status: pending
priority: P1
effort: "3 người, toàn thời gian đến 02/01, sau đó thí điểm"
tags: [hackathon, pilot, security]
created: 2026-12-25
---

# SovGate AI: từ bản demo đến bản thí điểm

## Mục tiêu
Một đơn vị chạy được trọn vòng với 2–3 thủ tục: PDF quy chế → bản nháp có trích dẫn → cán bộ duyệt → mô phỏng tác động → publish → sinh viên nộp → cán bộ duyệt → email và QR.

## Hoàn thành khi
1. Luồng trên chạy đầu cuối; bước giả lập nào cũng gắn nhãn.
2. Có lần chạy thật trên API VNPT, kèm số đo trên văn bản thật.
3. Mô phỏng chỉ tính trên nhóm hồ sơ được chọn.
4. Dữ liệu cá nhân không rời hệ thống ngoài những gì đã công bố.
5. Mọi con số trong hồ sơ dự thi chạy lại được từ repo.

## Ngoài phạm vi
Một cửa phường, SmartVoice, SmartCA, thêm đơn vị. Mã đã có giữ nguyên, không đầu tư thêm.

## Phases

| # | Phase | Đợt | Phụ trách đề xuất | Phụ thuộc | Status |
|---|-------|-----|-------------------|-----------|--------|
| 1 | [Sửa mô phỏng tác động](./phase-01-time-machine-fix.md) | 1 (đến 26/12) | Nhân | không | Completed |
| 2 | [Hồ sơ dự thi đúng sự thật](./phase-02-truthful-submission.md) | 1 | Đạt | 1 | In progress |
| 3 | [Dữ liệu cá nhân trong repo](./phase-03-public-repo-personal-data.md) | 1, **làm đầu tiên** | Tài | không | In progress |
| 4 | [Bản nháp quy chế đúng](./phase-04-policy-draft-correctness.md) | 2 (27–29/12) | Nhân | 1 | Pending |
| 5 | [Migration cơ sở dữ liệu](./phase-05-database-migrations.md) | 2 | Tài | không | Pending |
| 6 | [Bảo vệ dữ liệu và quyết định](./phase-06-privacy-and-decision-guards.md) | 2 | Tài | không | Pending |
| 7 | [Tích hợp và đo trên VNPT](./phase-07-vnpt-integration-and-measurement.md) | 3 (30/12–02/01) | Đạt | 4, 6, API key | Pending |
| 8 | [Sẵn sàng thí điểm](./phase-08-pilot-readiness.md) | 4 (sau thi) | cả đội | 5, 6, 7, văn bản đồng ý | Pending |

## Quy tắc làm việc
- Mỗi việc một nhánh `<loại>/<tên>/p<N>-<mô-tả>` từ `origin/develop`, PR vào `develop` (xem `AGENTS.md`). `p<N>` là số phase sản phẩm của repo, không phải số phase của plan này.
- Trước mỗi PR: `cd backend && npm test`; `cd frontend && npm test && npm run lint && npm run build`.
- Nền hiện tại (commit `51b7872`): backend 205/205, frontend 62/64, build được, lint hỏng.

## Cổng quyết định
- **Trước đợt 1:** hạn nộp và thể lệ đã kiểm tra trên portal.
- **Trước đợt 3:** có API key VNPT. Chưa có thì làm phase 4–6 cho xong và không công bố số đo VNPT.
- **Trước khi chạm dữ liệu thật:** văn bản đồng ý của đơn vị.

## Red Team Review (2026-12-25, tự rà đối chiếu mã)
| Phát hiện | Xử lý |
|---|---|
| Mô phỏng chỉ lấy 30 hồ sơ mới nhất, lọc sau sẽ sót | Phase 1, bước 5 |
| Đổi danh bạ sinh viên ảnh hưởng nhiều test và băm đánh giá | Phase 3 |
| Ảnh chứng chỉ gửi thẳng sang Gemini, không qua router | Phase 6, bước 2; Phase 2 |
| Bỏ mặc định dữ kiện có thể treo mọi hồ sơ | Phase 6, bước 4 |
| Phase 6 không cần chờ migration | Bỏ phụ thuộc vào Phase 5 |
| Đợt 1 có 3 phase trong chưa đầy 2 ngày | Đã chốt làm đủ cả 3 |

## Validation Log
### Session 1 (2026-12-25)
| Câu hỏi | Quyết định | Ảnh hưởng |
|---|---|---|
| Phạm vi đợt 1 | Làm đủ cả 3 phase | Phase 1, 2, 3 |
| Ưu tiên của danh bạ sinh viên viết cứng | Làm trước tiên | Phase 3 lên P0 |
| Nộp khi bị chặn | Sửa mã, gửi được hết | Phase 2, 6 |
| Fallback Gemini/OpenAI | Có cờ, mặc định tắt | Phase 6 |

### Session 2 (2026-12-25)
Proposal v3.6 được đưa lên `develop`. Không phase nào về mã bị mất hiệu lực. Phase 4 thêm ba chốt chặn mà proposal mô tả nhưng mã chưa có; phase 2 chỉnh lại trên bản v3.6.

### Còn mở
- Viết lại lịch sử git hay không (cần trưởng nhóm và repo admin).
- Cắt cam kết đo ở Mục 4.1B (cần cả đội).
- Hạn nộp và thể lệ trên portal.

### Rủi ro của phạm vi đã chốt
Ba phase trong chưa đầy 2 ngày là sát. Thứ tự: 3, rồi 1, rồi 2. Nếu hết giờ, xóa số đo chưa chạy lại được trước khi nộp.

### Rà nhất quán
Đã đối chiếu `plan.md` và 8 phase với bốn quyết định; không còn chỗ nêu trạng thái "chưa xác nhận" hay "cần đội quyết" cho các mục đã chốt.
