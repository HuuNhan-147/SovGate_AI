# Agent guide

- Preset: gitflow
- Visibility: public
- Default branch: main
- Integration branch: develop
- Member branches:
  - Tài (@taitestgame) -> develop-tai
  - Nhân (@HuuNhan-147, repo admin) -> develop-nhan
  - Đạt (@DatTran26) -> develop-dat
- Member branches use a hyphen: git cannot hold both `develop` and `develop/<name>`.
- PR target: develop (personal and feature branches). Never personal -> main.
- release/x.y.z from develop -> main. hotfix/* from main, then merge back to develop.
- Git ops:
  - Prefer ak:git cp / ak:git pr develop / ak:ship beta if present
  - Else: principled-git-commit + caveman-commit + wpc git-fallback
- License: apache-2.0
- Security file: SECURITY.md on
- Releases: see docs/references/RELEASE.md
- Do not commit .env or secrets

## Trước khi sửa code (bắt buộc với mọi agent)

1. Chạy `git branch --show-current`.
2. Nếu đang ở `main`, `develop` hoặc `develop-<tên>`, tạo nhánh tính năng trước khi sửa:
   `git fetch origin && git switch -c <loại>/<tên>/<mô-tả> origin/develop`
3. Nếu chưa biết người làm là ai hoặc đang làm tính năng gì, hỏi người dùng. Không tự đoán.
4. Mỗi nhánh chỉ làm một việc. Việc khác thì mở nhánh khác.
5. Không commit hay push thẳng vào `main` và `develop`. Đưa thay đổi vào bằng PR.

## Đặt tên nhánh

Dạng `<loại>/<tên>/<mô-tả>`:

- `<loại>`: `feature`, `fix`, `docs`, `refactor`, `test`, `chore`.
- `<tên>`: `tai`, `nhan`, `dat`.
- `<mô-tả>`: chữ thường không dấu, nối bằng `-`, nói rõ tính năng. Thuộc phase nào thì mở đầu bằng `p<N>-`.

Ví dụ: `feature/dat/p2-email-notification`, `fix/tai/p1-pii-vault-restore`, `docs/nhan/proposal-round-1`.

Ngoại lệ: `release/x.y.z` và `hotfix/<mô-tả>`. `develop-<tên>` là nhánh nháp cá nhân, không dùng để mở PR cho một tính năng.

## Map

- `backend/`: Express + Prisma + PostgreSQL. Run `npm test` there.
- `frontend/`: React + Vite + TailwindCSS. Run `npm test` and `npm run lint` there.
- `docs/roadmap-update/`: proposal and phase designs.
