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

## Map

- `backend/`: Express + Prisma + PostgreSQL. Run `npm test` there.
- `frontend/`: React + Vite + TailwindCSS. Run `npm test` and `npm run lint` there.
- `docs/roadmap-update/`: proposal and phase designs.
