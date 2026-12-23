# Contributing

- Default branch: `main` (production). Integration branch: `develop` (GitFlow).
- Members: Tài `develop-tai`, Nhân `develop-nhan`, Đạt `develop-dat`.
- Work on your own branch or `feature/<slug>` from `develop`, then open a PR into `develop`.
- Do not push or PR personal branches into `main`.
- Cut `release/x.y.z` from `develop` when shipping. Branch `hotfix/<slug>` from `main`.
- Do not commit `.env` or secrets.
- Commit messages follow [docs/references/COMMIT.md](docs/references/COMMIT.md).
- Releases follow [docs/references/RELEASE.md](docs/references/RELEASE.md).

## Daily flow

```bash
git fetch origin
git switch develop-<tên>
git merge origin/develop
# làm việc, commit
git push
gh pr create --base develop
```
