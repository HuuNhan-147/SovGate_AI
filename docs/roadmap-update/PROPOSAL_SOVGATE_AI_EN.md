# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Predictive Policy Impact Simulation, Deterministic Pre-Checking & Privacy-Preserving QR Credentials on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Target Domains:** Higher Education (`vnEdu`) & Commune/Ward One-Stop Intake Pre-Check (`VNPT-iGate`)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — Section 7.2)  
> **Current Status:** 7-Module Sandbox MVP implemented & verified (35/35 automated unit & security tests PASS; ready to migrate fully to **VNPT Cloud** and bind live **VNPT AI** keys in Round 2)  
> **Document Version:** 3.0 — English Version (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **Before signing a new regulation, institutional leaders can know in advance exactly how many applications it will impact.** **SovGate AI** transforms multi-page regulatory PDFs (up to **5,000 pages/file** via `VNPT SmartReader`) into a **Deterministic Policy Pre-Check Copilot**, featuring a **Policy Time-Machine** impact simulator prior to publication and **privacy-preserving QR Digital Credentials** — engineered for the **VNPT AI** ecosystem and designed as a plug-in for **`vnEdu`** and **`VNPT-iGate`**.

### Core Barriers & 4 Architectural Pillars
Universities and commune/ward one-stop centers face three recurring barriers: **(1)** Pure RAG chatbots hallucinate and miss exception clauses, making them unsuitable for formal procedures; **(2)** Regulations differ across institutions and change frequently, making hardcoded `if/else` software costly to maintain; **(3)** Sending citizen PII (National ID, financial status, addresses) to offshore cloud APIs risks violating Vietnam's **Personal Data Protection Law No. 91/2025/QH15** and **Decree 356/2025/ND-CP** (effective January 1, 2026, replacing Decree 13/2023/ND-CP).

**SovGate AI** addresses all three via four pillars:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Ingests regulatory PDFs → extracts structured `DRAFT` rules (`AND/OR`) with article citations for **human staff review** → runs **Policy Time-Machine** counterfactual shadow replay (`< 1s`, Zero-PII) before publication, paired with **1-Click Safe Transition** and **Policy Linter (3 adversarial tests)**.
2. **Bounded Autonomy & Compliance with Law 91/2025/QH15 & Decree 356/2025/ND-CP:** Strictly separates **VNPT GenAI** (intent/slot extraction on PII-masked text via **Reversible PII Vault**) from **Dynamic Policy Executor** (deterministic backend execution strictly following staff-approved policy versions); zero-retention OCR/Audio processing; 3-layer tenant isolation.
3. **5-State Human-in-the-Loop & Two-Layer SHA-256 Ledger:** Routes every case transparently through 5 pre-check states (`PRECHECK_PASSED`, `ASK_CLARIFICATION`, `BLOCK_PRECHECK`, `ESCALATE_TO_STAFF`, `WAITING_SOURCE`), enforces **Principle D2** (*official approval/rejection always belongs to authorized human staff*), handles ERP outages via **Incident Recovery + Version Pinning**, and maintains a **Two-Layer SHA-256** ledger distinguishing **`VALID` / `EXPIRED (Compliant PII Purge)` / `TAMPERED`**.
4. **End-to-End Digital Lifecycle (`VNPT SmartCA Ready`):** Dispatches non-blocking PII-minimized email notifications and issues **public QR Digital Credentials** (`/verify/:recordHash`) enabling banks/hospitals to verify authenticity without exposing raw PII, with instant `REVOKE` capability.

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds on insights from an earlier single-university academic prototype (`EduRef`) and re-architected the platform from the ground up for **VNPT AI Hackathon 2026**:

| Dimension | Legacy Single-School Prototype | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Institutional Scope** | Hardcoded 5 forms for 1 university only. | **Multi-Tenant:** Supports independent institutions with isolated schemas & policies (3 simulated demo tenants: Tech University, Medical University, Ward One-Stop Center). |
| **Data Sovereignty & Law** | Foreign LLM calls; no multi-tenant PII vault. | Designed for **Law 91/2025/QH15 & Decree 356/2025/ND-CP**, VNPT AI + **VNPT Cloud** target architecture, **Reversible PII Vault** & **Two-Layer SHA-256**. |
| **Policy Governance** | Hardcoded `if/else` (1–2 weeks IT rework). | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Staff-reviewed drafts, pre-publish impact simulation, 1-Click Publish & Rollback. |
| **User Interaction** | Plain text chat only. | **3-Mode Multi-Modal UX:** Natural chat + **Direct Action Cards (`<100ms`, bypassing LLM)** + **VNPT SmartVoice** Kiosk (REST batch). |
| **Output & Go-to-Market** | Internal approval screen only. | Full **Email + QR Digital Credential (`VNPT SmartCA Ready`)**; plug-in for **`vnEdu`** and **`VNPT-iGate`**. |

---

## 2. Problem Statement: Real-World Bottlenecks in Universities & Two-Tier Local Administration

Operational records from a large university (>40,000 students) show approximately **36,994 administrative form requests per academic year**; similarly, commune/ward one-stop centers (operating directly under provincial authorities under Vietnam's **2-tier local government model** effective July 1, 2025) manually verify repetitive intake checklists daily:

1. **Manual Cross-Checking Overload & Unfair Rejections:** Staff cross-check 2–3 disconnected systems, creating 3–5 day queues; temporary ERP/tuition sync failures often trigger erroneous rejections instead of graceful waiting.
2. **Fragmented Regulations & Fear of Policy Shock:** 4-year Tech Universities, 6-year Medical Universities, and Ward One-Stop Centers enforce completely different rules that change frequently. Leaders hesitate to publish stricter regulations without knowing how many in-flight cases will be disrupted.
3. **LLM Hallucinations & Personal Data Protection Law 2025:** Pure RAG chatbots misread exception clauses, while sending citizen PII to offshore cloud servers conflicts with cross-border transfer safeguards under **Law 91/2025/QH15 & Decree 356/2025/ND-CP**.

---

## 3. Solution Architecture: 4-Layer Server-Side Orchestration & 7 Core Modules

### 3.1. High-Level Architecture

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Synchronized Tabs)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (<1s Shadow Replay · Zero-PII RIA)"]
        LINT["Policy Linter (Static Guard + 3 Adversarial Tests)"]
        OPS["Queue · Incident Recovery · Two-Layer Ledger · QR Registry"]
    end

    subgraph SOVEREIGN["2. DATA SOVEREIGNTY (LAW 91/2025 & DECREE 356/2025)"]
        VAULT["Reversible PII Vault (RAM Nonce Masking)"]
        EPHEM["Ephemeral Zero-Retention OCR & Voice Processing"]
        ISO["3-Layer Strict Tenant Isolation (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. SERVER-SIDE ORCHESTRATION & MULTI-MODAL UX"]
        UI["Dynamic Form · Direct Action Cards (<100ms) · VNPT SmartVoice"]
        LLM["VNPT GenAI (Intent/Slot Extraction via Prompting + Validator)"]
        EXEC["Dynamic Policy Executor (Deterministic AND/OR · 5 HITL States)"]
    end

    subgraph OUTPUT["4. VNPT ECOSYSTEM INTEGRATION & OUTPUT"]
        NOTIFY["NotificationAdapter (Sandbox SMTP -> VNPT Mail)"]
        CRED["QR Digital Credential (/verify/:recordHash · VNPT SmartCA Ready)"]
    end

    PDF --> SIM --> LINT --> OPS
    UI --> VAULT & EPHEM
    VAULT --> LLM --> EXEC
    UI -->|"1-Click Direct Action (No LLM)"| EXEC
    EXEC --> LEDGER
    OPS -->|"Human Staff APPROVE / REJECT"| NOTIFY & CRED
    CRED --> LEDGER
```

### 3.2. Seven Core Modules

1. **Policy Time-Machine & Impact Simulator (Pre-Publish Regulatory Impact Assessment):**
   - Before publishing a new PDF draft, runs read-only **Counterfactual Shadow Replay (`<1s`)** comparing `ACTIVE` vs `DRAFT` policies on anonymized historical cases (clearly flagging cases when a draft introduces brand-new uncollected fields).
   - Outputs a **Decision Flip Matrix** (impacted transition cases, staff workload delta `%`, bottleneck clauses), a Zero-PII policy brief from **VNPT GenAI**, and **1-Click Safe Transition** (shifting shock rules to *Escalate to Staff* during transition while strictly locking statutory safety rules).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Parses multi-page PDFs (**up to 5,000 pages/file** via `VNPT SmartReader`) into `DRAFT` rules with article citations and cross-reference alerts for **mandatory human staff review** (AI never auto-publishes).
   - **Policy Linter** checks rule-ordering conflicts and executes 3 domain-appropriate adversarial tests (covering both higher education and municipal CCCD checks) prior to publishing.
3. **5-State Human-in-the-Loop & Principle D2:**
   - Deterministic routing across 5 pre-check states: `PRECHECK_PASSED` (clean routine case ready for 1-click staff approval), `ASK_CLARIFICATION` (missing field/evidence), `BLOCK_PRECHECK` (pre-check ineligibility notice — **applicants still retain the right to submit a staff review request with justification**, ensuring no citizen is rejected without human accountability under **Principle D2**), `ESCALATE_TO_STAFF` (exceptions/thresholds with article citations), and `WAITING_SOURCE` (ERP/OCR outage hold).
4. **100% Multi-Tenant & Immutable Schema Rendering:**
   - Strict 3-layer tenant isolation (`DB · RAM · Audit`). Historical cases always render using the exact archived field schema of their original `policyVersion`.
5. **Multi-Modal UX & Reversible PII Vault:**
   - Supports natural Vietnamese chat, **Direct Action Cards (`<100ms`, bypassing LLM)**, and **VNPT SmartVoice Kiosk** (REST batch STT/TTS, ≥44px accessible controls, immediate audio buffer wipe).
   - **Reversible PII Vault** masks identity attributes (session-known name/ID, CCCD, phone, email, address) with randomized session nonces in RAM before LLM calls and destroys the map immediately after each turn.
6. **Incident Recovery (`Version Pinning`) & Two-Layer SHA-256 Ledger:**
   - Groups `WAITING_SOURCE` ERP outages into `Incident` batches; batch re-check pins the exact original `policyVersion` (**Version Pinning**) with append-only `CaseCheck` history.
   - **Two-Layer Salted SHA-256** + **Periodic Root Hash Anchoring** (signing key separated from DBA access via VNPT Cloud KMS in production) accurately distinguishes **`VALID` / `EXPIRED` / `TAMPERED`**.
7. **NotificationAdapter & Public QR Credentials (`VNPT SmartCA Ready`):**
   - Non-blocking, idempotent, PII-minimized emails strictly on official human `APPROVE`/`REJECT` (with Vietnam `UTC+7` holiday-aware pickup schedule).
   - Auto-issues **QR Digital Credentials** pointing to public `/verify/:recordHash` (4 states: `VALID / REVOKED / TAMPERED / NOT_FOUND`, masked display name, rate-limited constant-time name match, instant `REVOKE` on staff revocation or rollback).

---

## 4. VNPT AI Strategy, Evaluation Plan & 2026 Legal Compliance

### 4.1. Deep Focus on 2 Core VNPT AI APIs & Quantitative Evaluation Plan

Aligned with organizer guidance (*depth and measurable effectiveness over API count*), **SovGate AI** centers on **2 core APIs (`VNPT SmartReader` & `VNPT GenAI`)** plus spec-aligned extensions:

| VNPT AI Service | Role & Official API Spec Alignment |
|---|---|
| **VNPT SmartReader** *(Core #1)* | Parses multi-page regulatory PDFs (**up to 5,000 pages/file**) & tables for PDF-to-Policy Copilot and tuition/evidence receipts. |
| **VNPT GenAI (LLM)** *(Core #2)* | Extracts intent/slots on masked text via **structured JSON prompting + server-side JSON repair/validation** (aligned with non-SSE/non-native-schema API specs); generates `DRAFT` rules and Zero-PII Policy Time-Machine briefs. |
| **VNPT SmartVoice** *(Extension)* | **REST batch STT** (multi-regional Vietnamese, up to 250MB) & **REST batch TTS** for Kiosk Accessibility (no WebSocket/streaming dependency). |
| **VNPT eKYC OCR & SmartCA** *(Extension)* | Pre-checks National ID for ward one-stop intake prior to `VNPT-iGate`; remote PAdES signing adapter ready for **VNPT SmartCA**. |

**Round 2 Live Evaluation Plan (Dec 30 – Jan 2 on Organizer-Issued VNPT AI Keys):**

| Metric | Evaluation Dataset | Target Threshold |
|---|---|---|
| **VNPT SmartReader:** Accurate article/clause & table extraction | 10 real regulatory PDFs (human-labeled ground truth) | **≥ 95%** |
| **VNPT GenAI (Copilot):** `RuleNodes` approved by staff without logic edits | Same 10 regulatory PDFs | **≥ 80%** |
| **VNPT GenAI (Runtime):** Intent & slot extraction accuracy | 200 natural Vietnamese requests (with typos/slang) | **≥ 90%** |
| **Reversible PII Vault:** PII detection & masking recall | 200 mixed-PII Vietnamese dialogues | **≥ 98%** |
| **Dynamic Policy Executor:** Statutory violation leakage rate | 100 labeled adversarial test cases | **0 leaks (0%)** |

> **Open-Source Disclosure:** Local orchestration uses **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the primary AI backbone (to be confirmed with organizers in Round 2).

### 4.2. Compliance with Personal Data Protection Law 91/2025/QH15 & Decree 356/2025/ND-CP
- **Data Residency Roadmap:** The Round 1 Sandbox MVP runs on Supabase PostgreSQL + SMTP to validate the 7-module architecture; for **Round 2 & Production**, all PostgreSQL databases, email (`VNPT Mail`), and AI inference migrate **100% to VNPT Cloud in Vietnam**.
- **Resolving Retention Purge vs. Audit Integrity:** Two-Layer Salted SHA-256 (`piiPayloadHash` separated from `recordHash = SHA256(JCS({ tenantCode, previousHash, sequence, actorId, action, policyVersion, beforeState, afterState, piiPayloadHash, retentionPolicyId, targetAuditId, occurredAt }))`) appends a mandatory `PII_PURGED_BY_RETENTION_JOB` block upon lawful PII deletion, preserving chain integrity (`EXPIRED`) under **Root Hash Anchoring** managed outside DBA control.

---

## 5. Multi-Tenant Proof (Simulated Scenarios) & 90-Second Demo

### 5.1. Three Simulated Distinct Tenants on One Platform
*(Note: The three institutional tenants below use **simulated policy and profile datasets** to prove zero-hardcode multi-tenancy).*

| Tenant Code | Simulated Organization | Sample Procedure | Dynamic Fields | Signature Policy Rules |
|---|---|---|---|---|
| `hutech` | **HUTECH University** *(4-year model)* | Student Confirmation | `purpose`, `pickupCampus`, `quantity` | Reserved/dropped guard (`BLOCK_PRECHECK`), >4-year duration check, quota check. |
| `ump_hcm` | **UMP Ho Chi Minh City** *(6-year model)* | Clinical Hospital Internship Referral | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | 6-year duration check; compound **`OR`** rule: unpaid tuition **OR** unverified OCR receipt → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` | **Ward One-Stop Center** *(2-tier model · `VNPT-iGate` Pre-Check)* | Intake Document Pre-Check (Certification / Social Assistance) | `citizenPurpose`, `addressDetail`, `cccdImage` (eKYC OCR) | Mandatory CCCD OCR check + frequency escalation. *Scoped strictly to intake pre-checking before `VNPT-iGate` submission.* |

### 5.2. 90-Second Stage Demo Flow
1. **0–30s (*Policy Time-Machine & 60s Publish*):** Select simulated `ump_hcm` → upload regulation PDF → click **"Simulate Impact"** showing impacted transition cases + Zero-PII advisory → click **1-Click Safe Transition** → pass **Policy Linter (3/3)** → Publish `v1.1`.
2. **30–65s (*Multi-Tenant, `<100ms` Action Card & Approval*):** Switch across 3 tenants, submit via `<100ms` Direct Action Card / SmartVoice Kiosk → Staff reviews `CaseCheck Timeline` and clicks **`APPROVE`**.
3. **65–90s (*Public QR & Two-Layer SHA-256*):** Open `/verify/:recordHash` anonymously showing **`VALID`** (zero PII); run lawful PII purge on Tab 4 proving **`EXPIRED`** integrity.

---

## 6. Go-to-Market Strategy & Real Business Value

### 6.1. Plug-in Strategy for `vnEdu` & `VNPT-iGate`
Rather than selling a standalone app, **SovGate AI** integrates via REST/Webhook & SSO (`VNPT ID` / `VNeID`) into VNPT's two flagship platforms: **`vnEdu`** (higher education institutions) and **`VNPT-iGate`** (provincial & commune/ward one-stop centers under Vietnam's 2-tier model), connected directly to **VNPT SmartCA**.

| Dimension | Pure RAG Chatbot | Hardcoded BPM / Legacy | **SovGate AI** |
|---|---|---|---|
| **Rule Reliability (`AND/OR`, exceptions)** | Low (hallucination risk) | High but rigid | **100% Deterministic** (staff-approved) |
| **Pre-Publish Impact Forecasting** | None | None | **Policy Time-Machine (`< 1s`)** |
| **Policy Update Turnaround** | Fast but unverified | 1–2 weeks IT rework | **~60 seconds** (*Copilot + Time-Machine + Linter*) |
| **Law 91/2025 & Audit Compliance** | PII exposure in prompts | Mutable DB logs | **PII Vault + Two-Layer SHA-256 + QR Verify** |

### 6.2. Core Economic Value (ROI) & Procurement-Aligned Business Model
- **Primary Buyer Value (Why Institutions Pay):** Cuts **>70% of manual staff cross-checking hours** (thousands of staff-hours saved annually at a large university), shrinks citizen/student wait times from **3–5 days to minutes**, and mitigates legal/operational shock when updating policies.
- **Operating Cost Optimization (Unit Economics):** Direct Action Cards (`<100ms`, bypassing LLM) cut **60–70% of LLM calls** *(modeled estimate at market token rates: ~120,000–180,000 VND vs. 450,000–600,000 VND per 1,000 cases; to be calibrated with official VNPT AI pricing in Round 2)*.
- **Deployment Models:** **(1) Bundled Public-Sector Project License** (On-Premise / VNPT Cloud Private within `vnEdu` & `VNPT-iGate` contracts) and **(2) Annual Multi-Tenant SaaS** for private universities.

---

## 7. Current Sandbox Delivery Status & Team `AgentX Prime`

### 7.1. Transparent Status: Round 1 Demo Sandbox vs. Round 2 Live Production

| Layer | Verified in Round 1 Demo Sandbox | Round 2 (Dec 30 – Jan 2) & Production Plan |
|---|---|---|
| **Infrastructure & Data Sovereignty** | Supabase PostgreSQL + SMTP App Password for end-to-end architecture validation. | Migrate 100% of PostgreSQL & mail to **VNPT Cloud in Vietnam** + **VNPT Mail**; move Root Anchor key to isolated KMS. |
| **VNPT AI Core (`SmartReader`, `GenAI`)** | Ready adapters (**VNPT GenAI Client REST JSON Prompting**, SmartReader Copilot, SmartVoice REST, transparent `DEMO_OCR_SIMULATION`). | Plug in organizer-issued **Live VNPT AI Keys** and execute the Section 4.1 quantitative benchmark (10 PDFs & 200 queries). |
| **7 Functional Modules** | Working MVP (35/35 unit & security tests PASS, 0 frontend build errors): 4-Tab Studio, Policy Time-Machine, Linter, 3 Simulated Tenants, Incident Recovery, Two-Layer SHA-256, Public QR + A4 Print. | Integrate live **VNPT SmartCA** PAdES signing & `Pluggable Fact Connector` for `vnEdu` / `VNPT-iGate`. |

### 7.2. Team `AgentX Prime` (HUTECH University)
*(Personal contact details and birthdates are omitted from this Proposal in accordance with PII minimization principles and are officially registered on the organizer portal).*

| Member | Major | Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Information Technology (HUTECH) | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & 4-Tab Policy Studio UI. |
| **Trần Đức Tài** | Software Engineering (HUTECH) | **Backend & Data Security Engineer:** Multi-Tenant Isolation, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Credentials. |
| **Trần Tấn Đạt** | Machine Learning & Applications (HUTECH) | **AI/ML & VNPT Ecosystem Engineer:** VNPT SmartReader, VNPT GenAI, SmartVoice integration, Round 2 evaluation benchmarks & multi-tenant modeling. |

---

## 8. Conclusion

**SovGate AI** delivers practical **Sovereign Intelligence**: empowering Vietnamese universities and local public service centers to **forecast policy impact before signing**, **execute deterministic pre-checks with human accountability**, and **comply rigorously with Law 91/2025/QH15 & Decree 356/2025/ND-CP** on the **VNPT AI** ecosystem.

With our 7-module Sandbox MVP verified and our Round 2 evaluation roadmap ready, Team **AgentX Prime** is prepared to connect live **VNPT AI** keys on **VNPT Cloud** and compete for the Grand Finals.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
