# Contributing

- Default branch: `main` (production). Integration branch: `develop` (GitFlow).
- Members: Tài `develop-tai`, Nhân `develop-nhan`, Đạt `develop-dat`.
- Each feature gets its own branch `<type>/<member>/<slug>` from `develop`, e.g. `feature/dat/p2-email-notification`, then a PR into `develop`. Full rule: [AGENTS.md](AGENTS.md).
- Do not push or PR personal branches into `main`.
- Cut `release/x.y.z` from `develop` when shipping. Branch `hotfix/<slug>` from `main`.
- Do not commit `.env` or secrets.
- Commit messages follow [docs/references/COMMIT.md](docs/references/COMMIT.md).
- Releases follow [docs/references/RELEASE.md](docs/references/RELEASE.md).

## Daily flow

```bash
git fetch origin
git switch -c feature/<tên>/<mô-tả> origin/develop
# làm việc, commit
git push -u origin HEAD
gh pr create --base develop
```
