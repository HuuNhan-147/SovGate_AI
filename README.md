# SovGate AI — *Sovereign Policy & Digital Credential Engine*

> **Mô phỏng tác động của quy chế mới trước khi ban hành, rồi tiền kiểm hồ sơ theo quy chế đã được cán bộ duyệt. Định hướng triển khai trên hệ sinh thái VNPT AI (bản hiện tại là Demo Sandbox, dữ liệu tổng hợp).**  
> **Đội thi:** **AgentX Prime** · **Cuộc thi:** VNPT AI Hackathon — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)

---

## 1. Cấu trúc Kho mã nguồn (`SovGate_AI`)

```text
SovGate_AI/
├── backend/                  # Express + Prisma + PostgreSQL (Nền lõi và 7 phân hệ)
├── frontend/                 # React + Vite + TailwindCSS (Cổng Người dùng & Admin Policy Studio)
├── docs/
│   └── roadmap-update/       # Proposal Vòng 1 & Bản thiết kế chi tiết 7 Phase
├── .gitignore                # Chặn tuyệt đối .env, node_modules, dist, logs
└── README.md
```

---

## 2. Tài liệu Dự thi & Thiết kế Kiến trúc (7 Phase)

- [PROPOSAL_SOVGATE_AI.md](./docs/roadmap-update/PROPOSAL_SOVGATE_AI.md) — **Báo cáo Đề xuất Giải pháp (Proposal Vòng 1 — *Heat It Up*)** hoàn chỉnh của đội **AgentX Prime**.
- [phase1-update.md](./docs/roadmap-update/phase1-update.md) — Kiến trúc 4 tầng, **PDF-to-Policy Copilot** (`⚠️ External Reference Detected`), **Policy Linter (3 ca đối kháng)**, `Reversible PII Token Vault`, `AND/OR` Rule Engine & UI **4 Tab Policy Studio**.
- [phase2-update.md](./docs/roadmap-update/phase2-update.md) — `NotificationAdapter` gửi email tự động qua SMTP (Gmail App Password cho Demo $\rightarrow$ `VNPT Mail` / SMTP nội bộ) cho `APPROVE` (kèm link QR) và `REJECT` chính thức.
- [phase3-update.md](./docs/roadmap-update/phase3-update.md) — Kiến trúc **Multi-Tenant & Dynamic Form**: gỡ sạch hardcode, ERD 8 thực thể, cô lập 3 lớp theo `tenantId`, bảo toàn render hồ sơ cũ theo `policyVersion`, và 3 đơn vị mẫu (`hutech`, `ump_hcm`, `ward_one_stop`).
- [phase4-update.md](./docs/roadmap-update/phase4-update.md) — **Multi-Modal Interactive Chat**: 3 chế độ song song (Natural Chat + `Reversible PII Vault` · Inline Automation TextField & 1-Click Action Card `<100ms` · `VNPT SmartVoice` STT/TTS Kiosk kèm Fallback).
- [phase5-update.md](./docs/roadmap-update/phase5-update.md) — 5 Năng lực Vận hành & Chủ quyền Dữ liệu: `Incident Recovery` (`Version Pinning`), `Append-only CaseCheck`, **Two-Layer Audit `sha256-jcs-salted-v1` + Periodic Root Hash Anchoring** (`VALID` / `EXPIRED` / `TAMPERED`), `DEMO/LIVE Mode Band` & Built-in Vietnam Rules.
- [phase6-update.md](./docs/roadmap-update/phase6-update.md) — **Sovereign Digital Credential & QR Audit Verification (`VNPT SmartCA Ready`):** Sinh Giấy xác nhận số theo `procedure.printTemplate`, xác thực QR 4 trạng thái (`VALID / REVOKED / TAMPERED / NOT_FOUND`) với `displayNameMasked` + `subjectMatchHash` và cơ chế `REVOKE` tức thì.
- [phase7-update.md](./docs/roadmap-update/phase7-update.md) — **Policy Time-Machine:** mô phỏng tác động bản dự thảo trên hồ sơ đã lưu của cùng thủ tục và phương án chuyển tiếp an toàn.

---

## 3. Khởi chạy cục bộ (Local Setup)

1. Sao chép `backend/.env.example` thành `backend/.env` và điền thông số DB, VNPT AI Gateway & SMTP (tuyệt đối không commit `.env`).
2. Cài đặt & chạy Backend:
   ```bash
   cd backend
   npm install
   npm test
   npm run dev
   ```
3. Cài đặt & chạy Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 4. Nhóm & Quy trình nhánh (GitFlow)

| Thành viên | GitHub | Nhánh cá nhân |
|---|---|---|
| Tài | @taitestgame | `develop-tai` |
| Nhân | @HuuNhan-147 | `develop-nhan` |
| Đạt | @DatTran26 | `develop-dat` |

`feature/<tên>/<mô-tả>` → PR → `develop` → `release/x.y.z` → `main`. Chi tiết: [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[Apache-2.0](./LICENSE)
