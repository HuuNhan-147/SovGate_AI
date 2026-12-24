# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Transforming Static Policy PDFs into Sovereign AI Pre-Check Copilots, Policy Impact Simulators & QR-Verified Digital Credentials on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Target Domains:** Higher Education (`vnEdu`) & Public Administration One-Stop Pre-Check (`VNPT-iGate`)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — details in Section 7.2)  
> **Current Delivery Status:** **Full 7/7 Phase MVP Implemented & Verified** (Supabase PostgreSQL · 35/35 Unit & Security Tests PASS · Frontend Production Build 0 errors)  
> **Document Version:** 2.2 — English Version (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **Product Statement:** **SovGate AI** is a **Sovereign AI Policy Engine & Digital Credential Platform** that enables **Universities/Colleges** and **Municipal One-Stop Service Centers** to transform official regulatory PDFs into **100% policy-compliant multi-modal AI pre-check copilots**, **simulate policy impact on anonymized historical cases before publishing**, and **issue privacy-preserving QR digital credentials (`VNPT SmartCA Ready`) in 60 seconds** — built for the **VNPT AI** ecosystem in Vietnam and engineered as a native plug-in for **`vnEdu`** and **`VNPT-iGate`**.

In adopting AI for Education and Public Administration, institutions face three critical barriers: **(1)** Pure LLM/RAG chatbots hallucinate, miss exception clauses, and cannot be trusted with binding administrative decisions; **(2)** Regulations vary across institutions and change every semester, making hardcoded `if/else` software unscalable; **(3)** Sending sensitive citizen PII (National ID/CCCD, tuition records, addresses) to foreign LLM APIs violates data sovereignty and **Decree 13/2023/ND-CP**.

**SovGate AI** solves all three barriers through four foundational pillars:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Upload multi-page regulatory PDFs (up to 5,000 pages via `VNPT SmartReader`) $\rightarrow$ extract structured `DRAFT RuleNodes` (`AND/OR`) with exact article citations $\rightarrow$ run **Policy Time-Machine** counterfactual shadow replay (`< 1s`, Zero-PII) to forecast operational impact before publishing $\rightarrow$ pass **Policy Linter (3 adversarial tests)** and publish in 60 seconds without engineering intervention.
2. **Sovereign Bounded Autonomy & Decree 13/2023/ND-CP Compliance (Articles 2, 9, 16):** Strictly decouple **VNPT GenAI** (intent/slot extraction on PII-masked text via **Reversible PII Token Vault** with anti-injection session nonce) from **Dynamic Policy Executor** (100% deterministic backend engine, no `eval`); zero-retention ephemeral OCR/Audio processing; 3-layer tenant isolation (`DB · RAM · Audit`); enforce **Principle D2** (*AI only performs pre-checks; official approval/rejection always belongs to authorized human staff*).
3. **Operational Resilience & Two-Layer SHA-256 Audit:** Support 5 deterministic pre-check states (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE`), **Incident Recovery** with **Version Pinning** (preventing unfair rejections during ERP outages), append-only `CaseCheck` history, and **Two-Layer Salted SHA-256 (`sha256-jcs-salted-v1`) + Periodic Root Hash Anchoring** accurately distinguishing **`VALID` / `EXPIRED (PII Purged)` / `TAMPERED`**.
4. **End-to-End Digital Lifecycle (`VNPT SmartCA Ready`):** Automatically dispatch non-blocking PII-minimized email notifications and issue **QR-verified Digital Credentials** pointing to public `/verify/:recordHash` (Zero-PII with one-way `subjectMatchHash` verification for banks/hospitals/third parties and instant `REVOKE` support).

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds upon lessons learned from an earlier single-university academic prototype (`EduRef`) and completely re-architected the platform for **VNPT AI Hackathon**:

| Dimension | Legacy Single-School Prototype | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Institutional Scope** | Hardcoded 5 forms for 1 university only. | **100% Multi-Tenant:** Supports any organization with isolated dynamic forms & rules (pre-seeded with 3 completely distinct tenants: Tech University, Medical University, Municipal One-Stop Center). |
| **AI Sovereignty & PII** | Foreign LLM dependency; no multi-tenant PII vault. | **VNPT AI Ecosystem First** (`VNPT SmartReader` + `VNPT GenAI` core) + **Reversible PII Token Vault** (nonce + `knownPii`) + **Two-Layer SHA-256 + Root Hash Anchor**. |
| **Policy Updates** | Hardcoded `if/else` (1–2 weeks of IT rework per update). | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Upload PDF $\rightarrow$ simulate historical impact `<1s` $\rightarrow$ 1-Click Safe Transition $\rightarrow$ Publish `v1.x` in 60s. |
| **User Interaction** | Plain text chat only. | **Multi-Modal 3-Mode UX:** Natural Text + **Inline Automation Action Cards (`<100ms`, bypassing LLM to cut 60–70% tokens)** + **VNPT SmartVoice Kiosk** (REST batch STT/TTS). |
| **Output & Commercialization** | Internal approval screen only. | Full **NotificationAdapter + Public QR Digital Credential (`VNPT SmartCA Ready`)**; native plug-in for **`vnEdu`** and **`VNPT-iGate`**. |

---

## 2. Problem Statement: Real-World Bottlenecks in Education & Public Administration

Based on real operational data from a large university (**36,994 administrative form requests/academic year** across >40,000 students) and municipal one-stop intake workflows, three systemic bottlenecks persist:

1. **Verification Overload & Unfair Rejections:** Manual cross-checking across 2–3 disconnected systems creates 3–5 day queues; temporary ERP/tuition sync outages cause dozens of valid applications to be wrongly rejected.
2. **Fragmented Regulations & Unscalable Hardcoding:** A 4-year Tech University, a 6-year Medical University (clinical hospital internships), and a Municipal One-Stop Center have completely different rules and forms that change every term.
3. **LLM Hallucinations & Decree 13 Data Sovereignty Risks:** Standard RAG chatbots hallucinate edge-case rules and leak sensitive citizen PII to offshore cloud endpoints, preventing institutional adoption.

---

## 3. Solution Architecture: 4-Layer Server-Side Orchestration & 7 Core Modules

### 3.1. High-Level Architecture

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Synchronized Tabs)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine & Impact Simulator (<1s Zero-PII Shadow Replay)"]
        LINT["Policy Linter (Static Guard + 3 Adversarial Tests)"]
        OPS["Queue · Incident Recovery · Two-Layer Audit · QR Registry"]
    end

    subgraph SOVEREIGN["2. SOVEREIGN DATA & DECREE 13 GOVERNANCE"]
        VAULT["Reversible PII Token Vault (RAM Nonce + knownPii)"]
        EPHEM["Ephemeral Zero-Retention OCR & Voice Buffer Wipe"]
        ISO["3-Layer Strict Tenant Isolation (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Periodic Root Hash Anchor"]
    end

    subgraph RUNTIME["3. SERVER-SIDE ORCHESTRATION & MULTI-MODAL UX"]
        UI["Dynamic Form · Direct Action Cards (<100ms) · VNPT SmartVoice"]
        LLM["VNPT GenAI (Intent/Slot Extraction via Prompting + JSON Repair)"]
        EXEC["DynamicPolicyExecutor (Deterministic AND/OR · 5 Pre-Check States)"]
    end

    subgraph OUTPUT["4. VNPT ECOSYSTEM INTEGRATION & OUTPUT"]
        NOTIFY["NotificationAdapter (Non-Blocking SMTP -> VNPT Mail)"]
        CRED["Digital Credential + Public QR /verify/:recordHash (VNPT SmartCA Ready)"]
    end

    PDF --> SIM --> LINT --> OPS
    UI --> VAULT & EPHEM
    VAULT --> LLM --> EXEC
    UI -->|"1-Click Direct Action (No LLM)"| EXEC
    EXEC --> LEDGER
    OPS -->|"Human Staff APPROVE / REJECT"| NOTIFY & CRED
    CRED --> LEDGER
```

### 3.2. Seven Core Functional Modules (All Implemented in MVP)

1. **Phase 1 — PDF-to-Policy Copilot & Policy Linter:** Ingests multi-page regulatory PDFs via `VNPT SmartReader` + `VNPT GenAI` into structured `DRAFT` rules with `sourceClause` citations and `External Reference Detected` warnings. Blocks publishing until **Policy Linter** passes static checks + **3 adversarial self-tests** across all procedures.
2. **Phase 2 — Non-Blocking PII-Minimized NotificationAdapter:** Automatically dispatches idempotent emails (RAM + DB `AuditLog` deduplication) strictly on official human `APPROVE` (with QR verification link & Vietnam `UTC+7` holiday-aware pickup schedule) or `REJECT` (with `sourceClause`), stripping all PII and Vietnamese currency amounts.
3. **Phase 3 — 100% Multi-Tenant Runtime & Immutable Schema Rendering:** Enforces 3-layer strict tenant isolation (Database, RAM session scoping, and per-tenant SHA-256 chains). Historical petitions always render using the exact archived schema of their `policyVersion`.
4. **Phase 4 — Multi-Modal Interactive Copilot & VNPT SmartVoice:** Combines natural chat, **Inline Direct Action Cards (`<100ms`, bypassing LLM completely)** protected by server-side security guards, and **VNPT SmartVoice** Kiosk mode (44px accessible buttons, TTS PII masking, immediate audio buffer wipe in RAM).
5. **Phase 5 — Operational Resilience & Two-Layer SHA-256 Audit:** Groups `WAITING_SOURCE` ERP outages into `Incident` records for batch re-check with **Version Pinning** (fail-closed if pinned version is missing, zero retroactive harm), append-only `CaseCheck` timeline, and **Two-Layer Salted SHA-256 (`VALID` / `EXPIRED` / `TAMPERED`) + constant-time HMAC Root Hash Anchoring**.
6. **Phase 6 — Sovereign Digital Credential & Public QR Verification (`VNPT SmartCA Ready`):** Auto-issues `DigitalCredential` on `APPROVE` storing zero raw PII (only `displayNameMasked` + one-way `subjectMatchHash`). Public `/verify/:recordHash` requires no login, returns 4 states (`VALID` / `REVOKED` / `TAMPERED` / `NOT_FOUND`), supports rate-limited constant-time subject name matching even after Decree 13 PII purge (`EXPIRED`), and auto-revokes on rollback.
7. **Phase 7 — Policy Time-Machine & Impact Simulator (Breakthrough Killer Feature):** Before publishing any new regulatory PDF, runs read-only **Counterfactual Shadow Replay (`<1s`)** comparing `ACTIVE` vs `DRAFT` policies on anonymized historical cases. Surfaces the **Decision Flip Matrix** (`PASS → BLOCK`, staff workload delta `%`, bottleneck `sourceClause`), generates a **Zero-PII Regulatory Impact Advisory** via `VNPT GenAI`, and offers **1-Click Safe Transition** (shifting shock rules to `ESCALATE_TO_STAFF` while strictly locking statutory safety rules like `student.academicStatus` and `ocr.cccdVerified`).

---

## 4. VNPT AI Ecosystem Strategy & Decree 13/2023/ND-CP Compliance

### 4.1. Focused Deep-Dive on 2 Core VNPT AI APIs + Structured Extensions
Aligned with the organizers' guidance (*quality and measurable impact over API count*), **SovGate AI** goes deep on **2 core VNPT AI APIs** (`VNPT SmartReader` & `VNPT GenAI`), with modular adapters for ecosystem extensions:

| VNPT AI Service | Tier & Exact Role in `SovGate AI` | Technical Alignment & Measurable KPI |
|---|---|---|
| **VNPT SmartReader** *(Core API #1)* | Parses multi-page regulatory PDFs (**up to 5,000 pages/file**, including tables) for PDF-to-Policy Copilot and tuition/evidence receipts. | Cuts policy digitization from 1–2 weeks to **~60 seconds**; exact article citation trace. |
| **VNPT GenAI (LLM)** *(Core API #2)* | Intent/slot extraction on masked text using **structured JSON prompting + server-side JSON repair/validation** (100% aligned with VNPT LLM API specs), `DRAFT RuleNodes` generation, and Zero-PII Policy Time-Machine RIA briefs. | 100% Vietnam Data Residency; **60–70% fewer LLM calls** via Direct Action `<100ms`; verified by `35/35` automated tests. |
| **VNPT SmartVoice** *(Extension)* | **REST batch STT** (multi-regional Vietnamese dialects, up to 250MB audio) & **REST batch TTS** for Kiosk Accessibility (zero-retention RAM wipe). | Built natively for VNPT SmartVoice REST batch specs (no WebSocket/streaming dependency). |
| **VNPT eKYC (OCR)** *(Extension)* | Verifies National ID (CCCD) / Student ID for one-stop intake pre-checks before routing to `VNPT-iGate` (ephemeral image discard). | Transparent `DEMO_OCR_SIMULATION` flag in Sandbox; plug-and-play for Round 2 Live Key. |
| **VNPT SmartCA · `vnEdu` · `VNPT-iGate`** *(Commercial Bridge)* | `DigitalSignatureAdapter` (Fail-Closed on production) ready for remote PAdES signing via **VNPT SmartCA**; `Pluggable Fact Connector` for `vnEdu` & `VNPT-iGate`. | Closes the full commercial & legal loop within VNPT's national infrastructure. |

> **Open-Source Disclosure:** Local orchestration uses standard **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the primary AI backbone (ready for organizer confirmation in Round 2: Dec 30 – Jan 2).

### 4.2. Resolving the Decree 13/2023/ND-CP Audit Paradox (Articles 2, 9, 16)
- **Layer 1 (`piiPayloadHash`):** `SHA256(JCS(piiPayload) + "|" + randomSalt)` stored separately from `PiiRetentionStore`.
- **Layer 2 (`recordHash`):** `SHA256(JCS({ tenantCode, previousHash, sequence, actorId, action, policyVersion, beforeState, afterState, piiPayloadHash, retentionPolicyId, targetAuditId, occurredAt }))`.
- Upon retention expiry (Articles 9 & 16), `piiPayload` and `randomSalt` are purged while appending a mandatory `PII_PURGED_BY_RETENTION_JOB` block. Combined with **Periodic Root Hash Anchoring** (HMAC-SHA256 verified via `crypto.timingSafeEqual`, ready for external WORM / VNPT SmartCA anchoring in production), the verifier cleanly distinguishes **`VALID`**, **`EXPIRED` (compliant purge)**, and **`TAMPERED`**.

---

## 5. Multi-Tenant Proof & 90-Second Stage Demo Flow

### 5.1. Three Pre-Seeded Distinct Tenants Running on One Codebase

| Tenant Code | Institution | Sample Procedure | Dynamic Fields | Signature Policy Logic |
|---|---|---|---|---|
| `hutech` | **HUTECH University** | Student Confirmation (4-year program) | `purpose`, `pickupCampus`, `quantity` | Statutory `BLOCK_PRECHECK` for reserved/dropped status; >4-year duration check; quota guard. |
| `ump_hcm` | **UMP Ho Chi Minh City** | Clinical Hospital Internship Referral (6-year program) | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | 6-year duration check; compound `OR` tuition & receipt OCR verification. |
| `ward_one_stop` | **Municipal One-Stop Center (`VNPT-iGate` Pre-Check)** | One-Stop Document Intake Pre-Check (Certification / Social Assistance) | `citizenPurpose`, `addressDetail`, `cccdImage` (eKYC OCR) | Mandatory CCCD OCR `BLOCK_PRECHECK` + frequency escalation (`>= 3/term`). *Legally scoped strictly to intake pre-checking prior to `VNPT-iGate` submission, respecting statutory authority.* |

### 5.2. 90-Second Live Stage Demo
1. **0–30s (*PDF-to-Policy Copilot → Policy Time-Machine → Policy Linter*):** Select `ump_hcm` $\rightarrow$ upload new regulation PDF $\rightarrow$ extract `RuleNodes` $\rightarrow$ run **Policy Time-Machine** (`<1s`) revealing `PASS → BLOCK` shock + Zero-PII advisory $\rightarrow$ click **1-Click Safe Transition** dropping unfair blocks to `0` $\rightarrow$ pass **Policy Linter (3/3)** $\rightarrow$ Publish `v1.1`.
2. **30–65s (*Multi-Modal Dynamic Form, `<100ms` Action Card & Approval*):** Switch across 3 tenants on the User Portal, interact via Direct Action `<100ms` / SmartVoice Kiosk (masked by PII Vault), trigger `BLOCK_PRECHECK` vs valid submission, and click **`APPROVE`** on Staff Queue (auto-email + QR credential).
3. **65–90s (*Public QR Verification & Two-Layer SHA-256*):** Open `/verify/:recordHash` anonymously showing **`VALID`** (zero PII, `subjectMatchHash` = `MATCH`); demonstrate Decree 13 PII purge turning record to **`EXPIRED`** while the Two-Layer SHA-256 chain & Root Anchor remain 100% intact.

---

## 6. Go-to-Market Strategy & Unit Economics

- **Public-Sector-Aligned Distribution:** Positioned as a native **AI Policy & Compliance Plug-in** bundled into **`vnEdu`** (Higher Education) and **`VNPT-iGate`** (Public Administration) project deployments (On-Premise / VNPT Cloud Private) for public institutions, alongside annual Multi-Tenant SaaS subscriptions for private universities.

| Comparison Dimension | Pure RAG Chatbot | Hardcoded BPM / Legacy App | **SovGate AI** |
|---|---|---|---|
| **Rule Accuracy (`AND/OR`, exceptions)** | Low (hallucinations & missed clauses) | High but rigid | **100% Deterministic** (`DynamicPolicyExecutor`) |
| **Policy Update Turnaround** | Fast but unverified logic | 1–2 weeks of IT rework | **~60 seconds** (*PDF-to-Policy* + *Time-Machine* + *Linter*) |
| **LLM Operating Cost / Case** | High (every turn hits LLM + Vector DB) | Zero AI, poor UX | **60–70% fewer LLM calls** (Direct Action `<100ms`) |
| **Decree 13 & Audit Compliance** | High PII leak risk in prompts/chunks | Mutable DB logs | **PII Vault + Two-Layer SHA-256 + Public QR Verify** |

- **Quantified Unit Economics (VND / 1,000 Cases):** *(Estimated simulation based on average LLM turns per case and prevailing token pricing benchmarks; will be calibrated against official VNPT AI pricing in Round 2).*
  - *Standard RAG Chatbot (5–7 LLM turns/case):* **~450,000 – 600,000 VND / 1,000 cases**.
  - *`SovGate AI` (Direct Action `<100ms` bypassing LLM):* **~120,000 – 180,000 VND / 1,000 cases** $\rightarrow$ **60–70% token cost reduction**.
- **Target Operational KPIs:** Policy update time cut from **1–2 weeks to ~60 seconds**; **>70% reduction** in manual routine pre-checking; **0%** unfair AI rejections during ERP outages.

---

## 7. Proof-of-Work (7/7 Phases Verified) & Team `AgentX Prime`

### 7.1. Real Implementation Status: Demo Sandbox vs. Round 2 Live Production
All 7 Phases are implemented and running on **Node.js (Express + Socket.IO + Prisma) + Supabase PostgreSQL + React (Vite + Tailwind)** with **35/35 Unit & Security Tests PASS (`fail: 0`)** and **Frontend Production Build 0 errors**.

| Capability | Verified Live in Current MVP (Demo Sandbox) | Ready for Round 2 Live VNPT AI Keys (Dec 30 – Jan 2) |
|---|---|---|
| **Policy Studio, Time-Machine & Multi-Tenant** | 4-Tab Studio, 3 Tenants, Policy Time-Machine (`<1s`) + 1-Click Safe Transition, Policy Linter (3 adversarial tests), strict `requireTenantAccess` isolation. | Connect live university ERP / `vnEdu` / `VNPT-iGate` APIs via `Pluggable Fact Connector`. |
| **VNPT AI Adapters & PII Protection** | Full adapters (**VNPT GenAI Client REST JSON Prompting**, SmartReader Copilot, SmartVoice REST Adapter, Digital Signature Adapter), **Reversible PII Vault** (anti-injection nonce + known identity masking), `VNPT GenAI` default + Graceful Fallback. | Plug in organizer-issued **Live VNPT AI API Keys** (`SmartReader`, `GenAI`, `eKYC`, `SmartVoice`, `SmartCA`) to switch seamlessly from `DEMO SANDBOX` to `LIVE`. |
| **Two-Layer Audit, Recovery & QR** | Two-Layer SHA-256 (`VALID/EXPIRED/TAMPERED`), constant-time HMAC Root Anchor, Version-Pinned Incident Recovery, live SMTP email, public `/verify/:recordHash` + A4 PDF print. | Anchor Root Hashes to external WORM storage & enable remote PAdES signing via **VNPT SmartCA Live**. |

### 7.2. Team `AgentX Prime` (HUTECH University)

| Member | Profile & Contact | Core Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Class 22DTHE4 · HUTECH · `huuxnhan.dev@gmail.com` · `0377913722` | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine, Multi-Modal UX & 4-Tab Policy Studio. |
| **Trần Đức Tài** | Software Engineering · Class 23DTHD5 · HUTECH (07/12/2005) · `taichinhpro123@gmail.com` · `0359876711` | **Backend & Data Security Engineer:** Multi-Tenant Isolation, `DynamicPolicyExecutor`, `Reversible PII Vault`, Two-Layer Audit SHA-256, NotificationAdapter & QR Credentials. |
| **Trần Tấn Đạt** | Machine Learning & Applications · HUTECH (26/09/2005) · `trantandatt.26@gmail.com` · `0387271815` | **AI/ML & VNPT Ecosystem Engineer:** VNPT AI API integrations (`SmartReader`, `GenAI`, `eKYC`, `SmartVoice`), Policy Linter adversarial scenarios & 3-tenant regulatory modeling. |

---

## 8. Conclusion

**SovGate AI** answers the defining question of **Sovereign Intelligence, NOW!**: *How can Vietnamese universities and public institutions harness AI with 100% regulatory precision, zero-leak compliance with Decree 13/2023/ND-CP, and predictive policy governance before signing new regulations?*

With **all 7 Phases built and verified (`35/35` tests PASS, clean production build)**, Team **AgentX Prime** is ready to plug in live **VNPT AI** keys in Round 2 and deliver a production-ready Sovereign AI showcase at the Grand Finals.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
