---
title: "Hồ sơ dự thi đúng sự thật"
status: in-progress
priority: P1
dependencies: [1]
---

# Phase 2: Hồ sơ dự thi đúng sự thật

## Files
- Modify: `docs/roadmap-update/PROPOSAL_SOVGATE_AI.md`, `PROPOSAL_SOVGATE_AI_EN.md`, `VIDEO_SCRIPT_SOVGATE_AI.md`, `README.md`
- Create: `backend/scripts/benchmark-local.mjs`, `docs/datasets/benchmark/`
- Modify: `frontend/scripts/lint-code.cjs`, `frontend/test/student-workspace-render.test.js`, `frontend/src/components/agent/AgentProgress.jsx`

## Các bước
1. **Số đo:** viết script chạy PII vault, executor, mô phỏng; commit bộ dữ liệu; thay số trong proposal bằng kết quả chạy thật. Không dựng dữ liệu để ra đúng số cũ. Số nào không chạy lại được thì xóa.
2. **Sửa các câu chưa đúng với mã tại thời điểm nộp:**
   - Che họ tên và MSSV: chưa nối (sửa ở phase 6).
   - Người bị chặn vẫn nộp được: route nộp đang trả 422 (đội sẽ sửa ở đợt 2; nếu chưa sửa lúc nộp thì ghi là kế hoạch). <!-- Updated: Validation Session 1 - gửi được hết -->
   - Suy luận bằng VNPT: còn fallback Gemini/OpenAI.
   - Chính sách lưu và xóa ảnh OCR: server chưa nhận ảnh.
   - Chuyển ca nhạy cảm sang cán bộ: chưa có.
   - Ảnh chứng chỉ đang được gửi sang Gemini Vision (`CertificateVisionService.js`).
3. Thống nhất "2 phỏng vấn độc lập và 1 thành viên đội", bỏ "3 cán bộ".
4. Video: 36.994 là tổng toàn hệ thống, không phải riêng một phòng.
5. Giảm cam kết Mục 4.1B xuống phần chắc đo được (đề xuất bỏ bộ 200 câu chat). **Cần cả đội đồng ý.**
6. README: 7 phase, định vị khớp proposal. Đổi "EduRef AI" trên giao diện.
7. Lint: thay `EDUREF_AI/...` bằng đường dẫn tương đối từ gốc repo.
8. Hai test frontend: trong test chọn tab trò chuyện rồi mới kiểm tra; không nới lỏng assertion.
9. Gọi tên phỏng vấn viên trong repo public: chỉ giữ khi họ đã đồng ý.

### Proposal v3.6 trên `develop` (25/12)
- Chỉnh sửa phải làm trên bản v3.6; giữ nội dung mới, chỉ sửa số liệu và câu chưa đúng với mã.
- Bản này còn `35/35`, `100/100`, `30/30`, `0,89 ms`, những số chưa chạy lại được từ repo.
- Chốt khung thời gian đào tạo, xác nhận từng mốc và lọc theo khóa tuyển sinh chưa có trong mã (xem phase 4): ghi là kế hoạch cho đến khi làm xong.

## Todo
- [ ] Script và dữ liệu benchmark
- [ ] Sửa proposal Việt, Anh, video, README
- [ ] Lint, test frontend, đổi tên
- [ ] Đối chiếu lần cuối với bản nộp trên portal

## Kiểm chứng
- `node backend/scripts/benchmark-local.mjs` in đúng các số trong proposal.
- `cd frontend && npm test && npm run lint && npm run build` đều xanh.
- `grep -rn "EduRef AI" frontend/src` không còn chuỗi hiển thị cho người dùng.

## Rủi ro
Nếu 26/12 không kịp benchmark, xóa số thay vì để số chưa kiểm được.

## Kết quả thực hiện (2026-12-25)
Đã xong: script đo, proposal Việt/Anh, video, README, lint, tên thương hiệu.
Còn lại: 2 test frontend. Nguyên nhân thật: tab chat không render danh sách tin nhắn, `WorkflowOutcome` và `ChatSuggestions` không được dùng ở đâu. Cần một việc riêng để dựng khung chat; không nới lỏng test.
Còn chờ đội: cắt cam kết đo ở Mục 4.1B.
