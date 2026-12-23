# Release process

GitFlow: cut from `develop`, merge to `main`, then publish a GitHub Release.

```text
develop  →  release/x.y.z  →  main  →  tag vx.y.z + GitHub Release
hotfix/* from main  →  main  →  merge back to develop
```

Never release from a personal branch (`develop-<name>`).

## Notes content

1. Update `CHANGELOG.md` (`Unreleased` → version section).
2. Write `docs/releases/x.y.z.md` (human summary: why this ship, highlights, upgrade notes).
3. `.github/release.yml` drives `gh release` generated notes from PR labels.

## Publish

If runtime has `ak:ship`: from `release/x.y.z` run `ak:ship official`, then attach notes:

```bash
gh release create vX.Y.Z --target main --title "vX.Y.Z" --notes-file docs/releases/X.Y.Z.md --generate-notes
```

Else:

```bash
gh release create vX.Y.Z --target main --title "vX.Y.Z" --notes-file docs/releases/X.Y.Z.md --generate-notes
```

Idempotent: existing tag/release is skipped, not overwritten.
