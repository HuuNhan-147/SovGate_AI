# Việc cần quyền admin (Nhân, @HuuNhan-147)

## 1. Khóa `main`, bảo vệ `develop`

`main` chỉ nhận thay đổi qua PR có 1 người duyệt và check `hygiene` pass; chặn xóa và force-push; không ai được bỏ qua. Rule nằm ở `.github/rulesets/lock-main.json`.

Cách 1, trên web: Settings → Rules → Rulesets → New ruleset → Import a ruleset, chọn file trên.

Cách 2, chạy từ gốc repo:

```bash
gh api --method POST repos/HuuNhan-147/SovGate_AI/rulesets --input .github/rulesets/lock-main.json
```

`develop` chỉ chặn xóa và force-push:

```bash
gh api --method POST repos/HuuNhan-147/SovGate_AI/rulesets --input - <<JSON
{"name":"wpc-protect-develop","target":"branch","enforcement":"active",
 "conditions":{"ref_name":{"include":["refs/heads/develop"],"exclude":[]}},
 "rules":[{"type":"deletion"},{"type":"non_fast_forward"}]}
JSON
```

## 2. Secret scanning, push protection, báo cáo lỗ hổng riêng tư

```bash
gh api --method PATCH repos/HuuNhan-147/SovGate_AI --input - <<JSON
{"security_and_analysis":{"secret_scanning":{"status":"enabled"},
 "secret_scanning_push_protection":{"status":"enabled"}}}
JSON
gh api --method PUT repos/HuuNhan-147/SovGate_AI/private-vulnerability-reporting
```

## 3. Environments

```bash
gh api --method PUT repos/HuuNhan-147/SovGate_AI/environments/staging
gh api --method PUT repos/HuuNhan-147/SovGate_AI/environments/production
```

## 4. Bảng Kanban

Cần scope `project`: `gh auth refresh -s project`.

```bash
gh project create --owner HuuNhan-147 --title "SovGate_AI Delivery"
# Lấy số bảng vừa tạo, thay vào N
gh project link N --owner HuuNhan-147 --repo SovGate_AI
gh project field-create N --owner HuuNhan-147 --name Kanban \
  --data-type SINGLE_SELECT \
  --single-select-options "Triage,Ready,In Progress,Blocked,Review,Done"
```

Sau đó mời `DatTran26` và `taitestgame` trong Settings của bảng.
