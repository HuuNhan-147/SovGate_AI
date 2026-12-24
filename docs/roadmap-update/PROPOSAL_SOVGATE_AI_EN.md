# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Pre-Publish Policy Impact Simulation, Deterministic Pre-Checking & Privacy-Preserving QR Credentials on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Target Domains:** Higher Education (`vnEdu`) & Commune/Ward One-Stop Intake Pre-Check (`VNPT-iGate`)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — Section 7.2)  
> **Current Status:** 7-Module Demo Sandbox running on 100% synthetic data (35/35 automated tests PASS; local benchmarks measured for PII Vault, Policy Executor & Policy Time-Machine; ready to bind live **VNPT AI** keys in Round 2)  
> **Document Version:** 3.1 — English Version (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **Before signing a new regulation, do institutional leaders know how many in-flight applications will be affected?** **SovGate AI** tests draft regulations (extracted from regulatory PDFs via `VNPT SmartReader` & `VNPT GenAI`) against de-identified historical records prior to enactment, separates deterministic pre-check logic from the LLM so humans retain final decision authority, and issues **privacy-preserving QR Digital Credentials** — designed as a plug-in for **`vnEdu`** and **`VNPT-iGate`**.

### Core Barriers & 4 Architectural Pillars
Universities and commune/ward one-stop centers face three recurring barriers: **(1)** Pure RAG chatbots hallucinate and miss exception clauses, making them unreliable for formal procedures; **(2)** Regulations vary across institutions and change frequently, requiring 1–2 weeks of hardcoded IT rework and creating leadership anxiety over sudden backlogs; **(3)** Sending citizen PII (National ID, financial records, addresses) to offshore servers triggers cross-border data transfer impact assessment obligations and compliance risks under Vietnam's **Personal Data Protection Law No. 91/2025/QH15** (**Decree 356/2025/ND-CP**, effective Jan 1, 2026) and **Artificial Intelligence Law No. 134/2025/QH15** (effective Mar 1, 2026).

**SovGate AI** addresses these via four pillars:
1. **PDF-to-Policy Copilot & Policy Time-Machine (`VNPT SmartReader` + `VNPT GenAI`):** Parses multi-page regulatory PDFs → proposes `DRAFT` rules (`AND/OR`) with article citations for **mandatory human staff review** → runs **Policy Time-Machine** to estimate policy impact on de-identified historical records (`< 1s`) prior to publication, paired with a **Safe Transition** helper (routing shock rules to human review while advising staff to codify transition clauses in the signed regulation) and **Policy Linter (3 adversarial tests)**.
2. **Separating AI from Decision Logic & 2026 Legal Compliance:** Strictly decouples **VNPT GenAI** (intent/slot extraction on RAM-pseudonymized text via **Reversible PII Vault**) from **Dynamic Policy Executor** (deterministic backend evaluation strictly following staff-approved policy versions), with 3-layer tenant isolation.
3. **5-State Human-in-the-Loop & Two-Layer SHA-256 Ledger:** Routes every case transparently across 5 pre-check states while ensuring **authorized human staff always hold final approval/rejection authority**, recovers ERP outages via **Incident Recovery (Version Pinning)**, and maintains a **Two-Layer SHA-256** ledger supporting lawful PII deletion while preserving audit integrity (`VALID / EXPIRED / TAMPERED`).
4. **End-to-End Digital Output (`VNPT SmartCA Ready`):** Dispatches non-blocking PII-minimized email notices and issues **public QR Digital Credentials** (`/verify/:recordHash`) enabling third parties (banks, hospitals) to verify authenticity without exposing raw PII, with instant `REVOKE` support.

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds on lessons from an earlier single-university academic prototype (`EduRef`) and re-architected the platform for **VNPT AI Hackathon 2026**:

| Dimension | Legacy Single-School Prototype | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Institutional Scope** | Hardcoded 5 forms for 1 university only. | **Multi-Tenant:** Supports independent institutions with isolated schemas & policies (3 synthetic demo scenarios: Tech University, Medical University, Ward One-Stop Center). |
| **Data Sovereignty & Law** | Foreign LLM calls; no multi-tenant PII vault. | Aligned with **Law 91/2025/QH15**, **AI Law 134/2025/QH15** & **Decree 309/2026/ND-CP**; **VNPT AI + VNPT Cloud** target stack with **Reversible PII Vault** & **Two-Layer SHA-256**. |
| **Policy Governance** | Hardcoded `if/else` (1–2 weeks IT rework). | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Staff-reviewed drafts, pre-publish impact estimation, studio publish & rollback. |
| **User Interaction** | Plain text chat only. | **3-Mode Multi-Modal UX:** Natural chat + **Direct Action Cards `<100ms` (bypassing LLM)** + **VNPT SmartVoice** Kiosk (REST batch). |
| **Output & Go-to-Market** | Internal approval screen only. | Full **Email + QR Digital Credential (`VNPT SmartCA Ready`)**; plug-in for **`vnEdu`** and **`VNPT-iGate`**. |

---

## 2. Problem Statement: Real-World Bottlenecks in Universities & Two-Tier Local Administration

Operational data from Ho Chi Minh City University of Technology — HUTECH (>40,000 students, our team's university context) records roughly **36,994 administrative form requests per academic year**; similarly, commune/ward one-stop centers (operating under Vietnam's **2-tier local government model** effective Jul 1, 2025 and **Decree 118/2025/ND-CP**, amended by **Decree 309/2026/ND-CP** effective Aug 5, 2026) manually verify repetitive intake checklists daily:

1. **Manual Cross-Checking Overload & Erroneous Rejections:** Staff cross-check 2–3 systems manually, so incomplete applications often wait 3–5 days for feedback; temporary ERP/tuition sync outages can cause valid requests to be rejected instead of held safely.
2. **Fragmented Regulations & Policy Shock Anxiety:** Universities (standard 4-year vs. 6-year medical curricula under Circular 08/2021/TT-BGDDT) and local wards enforce distinct, frequently changing rules. Leaders hesitate to sign stricter policies without estimating how many in-flight cases will be disrupted.
3. **LLM Hallucinations & 2026 Legal Compliance:** Pure RAG chatbots misread exception clauses, while routing citizen PII to offshore servers triggers cross-border transfer impact assessments and compliance exposure under **Law 91/2025/QH15** and **AI Law 134/2025/QH15**.

---

## 3. Solution Architecture: 4-Layer Server-Side Orchestration & 7 Core Modules

### 3.1. High-Level Architecture

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (4 Synchronized Tabs)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (<1s Shadow Replay · Zero-PII)"]
        LINT["Policy Linter (Static Guard + 3 Adversarial Tests)"]
        OPS["Queue · Incident Recovery · Two-Layer Ledger · QR Registry"]
    end

    subgraph SOVEREIGN["2. DATA SOVEREIGNTY & 2026 LEGAL COMPLIANCE"]
        VAULT["Reversible PII Vault (RAM Pseudonymization · Session Nonce)"]
        EPHEM["Ephemeral OCR & Voice (Short Encrypted TTL for Escalated Cases)"]
        ISO["3-Layer Strict Tenant Isolation (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. SERVER-SIDE ORCHESTRATION & MULTI-MODAL UX"]
        UI["Dynamic Form · Direct Action Cards (<100ms) · VNPT SmartVoice Kiosk"]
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

1. **Policy Time-Machine & Impact Simulator (Pre-Publish Impact Estimation):**
   - Before publishing a PDF-extracted draft, runs read-only counterfactual replay (`<1s`) comparing `ACTIVE` vs. `DRAFT` policies on de-identified historical records (explicitly flagging *insufficient data to simulate* when a draft introduces brand-new uncollected fields).
   - Outputs a **Decision Flip Matrix** (impacted transition cases, staff workload delta `%`, bottleneck clauses), a Zero-PII brief from **VNPT GenAI**, and a **Safe Transition** helper that shifts shock rules to *Escalate to Staff* (advising leaders to include matching transition clauses in the signed regulation, shifting sudden blocks to controlled human review while locking statutory safety rules).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Parses multi-page PDFs (**up to 5,000 pages/file** via `VNPT SmartReader`) into `DRAFT` rules with article citations and cross-reference alerts for **mandatory human staff review** (AI never auto-publishes).
   - **Policy Linter** checks rule-ordering conflicts and executes 3 domain-appropriate adversarial tests prior to publishing.
3. **5-State Human-in-the-Loop & Applicant Right to Formal Submission:**
   - Deterministic routing across 5 pre-check states: `PRECHECK_PASSED` (ready for quick staff approval), `ASK_CLARIFICATION` (missing field/evidence), `BLOCK_PRECHECK` (pre-check ineligibility notice with article citation — **in accordance with Decree 118/2025/ND-CP, applicants still retain the full right to submit a formal application to human staff and receive an official intake receipt or formal written refusal**), `ESCALATE_TO_STAFF` (exceptions such as standard-duration extensions or institutional frequency thresholds), and `WAITING_SOURCE` (ERP/database outage hold).
4. **Multi-Tenant Isolation & Immutable Schema Rendering:**
   - Strict 3-layer tenant isolation (`DB · RAM · Audit`). Historical cases always render using the archived field schema of their original `policyVersion`.
5. **Multi-Modal UX & RAM Pseudonymization (`Reversible PII Vault`):**
   - Supports natural Vietnamese chat, **Direct Action Cards (`<100ms`, bypassing LLM)**, and **VNPT SmartVoice Kiosk** (REST batch STT/TTS aligned with **Smart Kiosk adoption under Decree 309/2026/ND-CP**).
   - **Reversible PII Vault** performs **reversible RAM pseudonymization** on structured PII (National ID, phone, email, address) and session-known identity (full name, student ID) using randomized session nonces before LLM calls, then destroys the map immediately. *Known limitation:* Free-text sensitive entities typed ad-hoc in chat (e.g., relatives' names, medical/disability descriptions) are outside current regex coverage and planned for a Vietnamese NER layer post-Round 1.
   - **OCR Image Policy:** Verified OCR images are wiped from RAM immediately after extraction; for unverified documents routed to `ESCALATE_TO_STAFF`, encrypted temporary storage with short TTL allows staff inspection and auto-deletes upon case resolution.
6. **Incident Recovery (`Version Pinning`) & Two-Layer SHA-256 Ledger:**
   - Groups `WAITING_SOURCE` outages into `Incident` batches; batch re-check pins the exact original `policyVersion` (**Version Pinning**) with append-only `CaseCheck` history.
   - **Two-Layer Salted SHA-256** separates `piiPayloadHash` (Layer 1) from `recordHash` (Layer 2). To prevent residual PII after purge, `actorId` stores internal IDs only and `beforeState`/`afterState` store business status codes only (zero PII). Upon lawful `piiPayload` deletion and appending `PII_PURGED_BY_RETENTION_JOB`, the chain remains intact (`EXPIRED`) while detecting tampering (`TAMPERED`) via DBA-isolated **Root Hash Anchoring**.
7. **NotificationAdapter & Public QR Credentials (`VNPT SmartCA Ready`):**
   - Non-blocking, idempotent, PII-minimized emails strictly on official human `APPROVE`/`REJECT` (Vietnam `UTC+7` holiday-aware pickup schedule).
   - Auto-issues **QR Digital Credentials** pointing to public `/verify/:recordHash` (4 states: `VALID / REVOKED / TAMPERED / NOT_FOUND`, masked name, rate-limited name verification enabled only when `VALID`, instant `REVOKE` on revocation or rollback).

---

## 4. VNPT AI Strategy, Evaluation Metrics & 2026 Legal Compliance

### 4.1. Deep Focus on 2 Core VNPT AI APIs & Measured / Planned Benchmarks

Aligned with organizer guidance (*depth and measurable evaluation over API count*), **SovGate AI** centers on **2 core APIs (`VNPT SmartReader` & `VNPT GenAI`)** plus spec-aligned extensions:

| VNPT AI Service | Role & Official API Spec Alignment |
|---|---|
| **VNPT SmartReader** *(Core #1)* | Parses multi-page regulatory PDFs (**up to 5,000 pages/file**) & tables for PDF-to-Policy Copilot and undigitized paper receipts. |
| **VNPT GenAI (LLM)** *(Core #2)* | Extracts intent/slots on pseudonymized text via **structured JSON prompting + server-side JSON repair/validation** (aligned with non-SSE/non-native-schema REST specs); generates `DRAFT` rules and Zero-PII Time-Machine briefs. |
| **VNPT SmartVoice** *(Extension)* | **REST batch STT** (multi-regional Vietnamese, up to 250MB) & **REST batch TTS** for Kiosk Accessibility (no WebSocket dependency). |
| **VNPT eKYC OCR & SmartCA** *(Extension)* | Fallback OCR for undigitized paper IDs; remote PAdES signing adapter ready for **VNPT SmartCA** in Production. |

**A. Local Benchmarks Already Measured in Round 1 (No VNPT API Key Required):**

| Local Component Tested | Evaluation Dataset | Measured Result | Scope & Statistical Honesty |
|---|---|---|---|
| **Reversible PII Vault** *(RAM Pseudonymization)* | 60 Vietnamese sentences (15 National IDs, 15 phones +84/0/02x, 10 emails, 10 urban/rural addresses, 10 session identities) | **Recall 60/60 (100%)** · **0 leaks** · **60/60** lossless unmask · **19.8 ms** (~0.33 ms/turn) | Covers structured & session-known PII; does **not** yet cover ad-hoc free-text relatives/medical notes (planned NER layer). |
| **Dynamic Policy Executor** *(5 HITL States)* | 100 labeled test cases evenly split across all 5 states | **100/100** exact match · **0 statutory leaks** · **15.8 ms** (~0.16 ms/case) | Statistically, 0/100 errors implies an upper error bound `< 3%` (95% confidence) on this test suite. |
| **Policy Time-Machine** *(Shadow Replay)* | 30 synthetic cases replayed across `v1.0` vs. `v1.1` (hand-verified ground truth) | **30/30 (100%)** manual match · **7/7** flipped cases detected · **8.35 ms** | Applies to rules referencing existing historical facts; brand-new fields are flagged *insufficient data*. |

**B. Round 2 Live Evaluation Plan (Dec 30 – Jan 2 on Organizer-Issued VNPT AI Keys):**

| Target Component | Specific Metric | Held-Out Dataset | Target Threshold |
|---|---|---|---|
| **VNPT SmartReader** | **Article/Clause F1** & **Table Cell Accuracy** | 10 real labeled regulatory PDFs | **F1 ≥ 0.95** · Table **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Condition Recall** & **Exception Clause Recall** | Same 10 regulatory PDFs (human audit) | Condition **≥ 90%** · Exception **≥ 85%** |
| **VNPT GenAI (Runtime)** | **Per-Slot Extraction Accuracy** | 200 held-out natural Vietnamese queries | **≥ 90%** on primary slots |
| **Policy Time-Machine (E2E)** | **Hand-Verified Flip Agreement** on AI-extracted drafts | 50 dual-version cases | **100%** match on staff-approved drafts |

> **Open-Source Disclosure:** Local orchestration uses **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the primary AI backbone (to be confirmed with organizers in Round 2).

### 4.2. Three Pillars of 2026 Legal Compliance
1. **Personal Data Protection Law 91/2025/QH15 & Decree 356/2025/ND-CP (Jan 1, 2026):** Round 1 Sandbox runs strictly on **100% synthetic data** (zero real citizen/student records) on Supabase + SMTP. Round 2 and Production target **VNPT Cloud in Vietnam** to avoid cross-border transfer obligations, paired with **Two-Layer SHA-256** for compliant PII deletion without breaking audit trails.
2. **Artificial Intelligence Law 134/2025/QH15 (Mar 1, 2026) & Decree 142/2026/ND-CP (May 1, 2026):** Because public-service and academic workflow assistance directly affects citizen rights, **SovGate AI** adopts **high-risk AI governance**: mandatory human-in-the-loop final decisions, article-level explainability on every pre-check result, and explicit AI-generated labeling on all Copilot drafts and Time-Machine briefs.
3. **Decree 118/2025/ND-CP & Decree 309/2026/ND-CP (Aug 5, 2026) on One-Stop Governance:** Adheres to the **once-only principle** (never requiring re-submission of digitized records — live `VNPT-iGate` integration prioritizes National Population DB / VNeID lookup, using OCR strictly as a fallback for undigitized paper) and aligns **VNPT SmartVoice Kiosk** with Decree 309/2026's **Smart Kiosk** mandate.

---

## 5. Multi-Tenant Proof (Synthetic Datasets) & 90-Second Demo

### 5.1. Three Distinct Simulated Tenants on One Platform
*(All profiles and policies in the Round 1 Demo Sandbox use **100% synthetic data** to prove zero-hardcode multi-tenancy).*

| Tenant Code | Simulated Organization | Sample Procedure | Dynamic Fields | Signature Policy Rules |
|---|---|---|---|---|
| `hutech` | **HUTECH University** *(4-year standard track)* | Student Confirmation | `purpose`, `pickupCampus`, `quantity` | Reserved/dropped pre-check guard (retaining right to staff review); exceeding **standard 4-year duration** (under Circular 08/2021) routes to staff extension check; quota check. |
| `ump_hcm` | **UMP Ho Chi Minh City** *(6-year standard track)* | Clinical Hospital Internship Referral | `hospitalName`, `clinicalDept`, `startDate`, `receiptImage` (OCR) | Exceeding **standard 6-year duration** routes to staff extension check; compound **`OR`** rule: unpaid tuition **OR** unverified OCR receipt → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` | **Ward One-Stop Center** *(2-tier model · `VNPT-iGate` Pre-Check)* | Intake Document Pre-Check (Certification / Social Assistance) | `citizenPurpose`, `addressDetail`, `cccdImage` *(fallback for paper docs)* | Prioritizes digital ID lookup per Decree 309/2026 (OCR fallback for paper); frequency anomaly escalation per internal checklist. *Scoped strictly to intake pre-checking before `VNPT-iGate`.* |

### 5.2. 90-Second Stage Demo Flow (Clearly Labeled Demo Sandbox)
1. **0–30s (*Policy Time-Machine & Studio Publish*):** Select simulated `ump_hcm` → upload sample regulation PDF → click **"Simulate Impact"** showing impacted transition cases + Zero-PII brief → apply **Safe Transition** (shifting shock rules to human review) → pass **Policy Linter (3/3)** → Publish `v1.1`.
2. **30–65s (*Multi-Tenant, `<100ms` Action Card & Approval*):** Switch across 3 tenants, submit via `<100ms` Direct Action Card / SmartVoice Kiosk → Staff inspects `CaseCheck Timeline` and clicks **`APPROVE`**.
3. **65–90s (*Public QR & Two-Layer SHA-256*):** Open `/verify/:recordHash` anonymously showing **`VALID`** (zero PII); run lawful PII purge on Tab 4 proving **`EXPIRED`** integrity.

---

## 6. Go-to-Market Strategy & Pilot Plan

### 6.1. Plug-in Strategy for `vnEdu` & `VNPT-iGate`
**SovGate AI** integrates via REST/Webhook & SSO (`VNPT ID` / `VNeID`) as a compliance plug-in into **`vnEdu`** (higher education) and **`VNPT-iGate`** (2-tier provincial & commune/ward one-stop centers), connected to **VNPT SmartCA**.

| Dimension | Pure RAG Chatbot | Traditional BPM / Rule Engine | **SovGate AI** |
|---|---|---|---|
| **Rule Reliability (`AND/OR`, exceptions)** | Low (hallucination risk) | High, supports versioning | **Deterministic** (staff-approved) |
| **PDF-to-Rule Conversion** | No structured rules | Requires manual workflow modeling by analysts | **PDF-to-Policy Copilot** directly parses Vietnamese PDFs (up to 5,000 pages) |
| **Pre-Publish Impact Estimation** | None | Some tools support it, disconnected from PDFs | **Policy Time-Machine** integrated into PDF draft review |
| **Law 91/2025 & AI Law 134/2025 Readiness** | PII exposure in prompts | Standard mutable DB logs | **PII Vault + Two-Layer SHA-256 + QR Verify + AI Labeling** |

### 6.2. Core Buyer Value, 8–12 Week Pilot Plan & Business Model
- **Primary Buyer Value:** Institutions adopt SovGate AI not for minor token savings, but to **reduce repetitive manual cross-checking hours** (targeting a **50–70% reduction in intake pre-check time**, measured against pre-pilot baseline), **compress missing-document feedback from 3–5 days down to minutes** (final approval remains under staff SLA), and **mitigate regulatory shock** when updating policies.
- **8–12 Week Post-Hackathon Pilot Plan:** Weeks 1–3 baseline staff-hour interviews at 1 pilot site (proposed: HUTECH Student Affairs or a `vnEdu` partner) on 2–3 high-volume procedures → Weeks 4–8 shadow pilot on de-identified data to tune `SmartReader`/`GenAI` metrics → Weeks 9–12 KPI sign-off and packaging into **Public-Sector Project Contracts** (`vnEdu` / `VNPT-iGate` on VNPT Cloud Private) or **Annual Multi-Tenant SaaS** for private institutions.

---

## 7. Phased Delivery Status & Team `AgentX Prime`

### 7.1. Realistic Phasing: Round 1 Sandbox → Round 2 Mandatory Scope → Post-Round 2 Production

| Phase | Concrete, Feasible Scope |
|---|---|
| **Completed — Round 1 Demo Sandbox** *(Now)* | 7 working modules on **100% synthetic data** (Supabase PostgreSQL + SMTP App Password); 35/35 automated tests PASS; 0 frontend build errors. Copilot/Time-Machine/OCR run via local simulation adapters (`DEMO_OCR_SIMULATION`). Local benchmarks measured for PII Vault (60/60), Executor (100/100), and Time-Machine (30/30). |
| **Mandatory in Round 2** *(Dec 30 – Jan 2 · 4 days)* | **(1)** Bind live organizer-issued **`VNPT SmartReader` & `VNPT GenAI`** keys; **(2)** Execute Section 4.1B quantitative benchmarks (Article F1, Exception Recall, Per-Slot Accuracy, E2E Time-Machine); **(3)** Deploy live test instance on Vietnam-hosted infrastructure (VNPT Cloud if provisioned). |
| **Post-Round 2 — Pilot & Production** *(Q1–Q2 2027)* | Integrate **VNPT Mail**, **VNPT SmartCA** (PAdES), isolated **VNPT Cloud KMS/HSM** for Root Anchor keys, **Vietnamese NER** for ad-hoc sensitive chat entities, and standardized `Pluggable Fact Connector` for `vnEdu` / `VNPT-iGate` / `VNeID`. |

### 7.2. Team `AgentX Prime` (HUTECH University)
*(Personal contact details and birthdates are omitted from this Proposal per PII minimization principles and are officially registered on the organizer portal).*

| Member | Major | Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Information Technology (HUTECH) | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & 4-Tab Policy Studio UI. |
| **Trần Đức Tài** | Software Engineering (HUTECH) | **Backend & Data Security Engineer:** Multi-Tenant Isolation, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Credentials. |
| **Trần Tấn Đạt** | Machine Learning & Applications (HUTECH) | **AI/ML & VNPT Ecosystem Engineer:** VNPT SmartReader, VNPT GenAI, SmartVoice integration, Round 2 evaluation benchmarks & multi-tenant modeling. |

---

## 8. Conclusion

**SovGate AI** delivers practical **Sovereign Intelligence**: enabling Vietnamese universities and local public service centers to **estimate policy impact before signing**, **execute deterministic pre-checks with human accountability**, and **comply with Vietnam's 2026 legal framework (Law 91/2025/QH15, AI Law 134/2025/QH15, Decree 309/2026/ND-CP)** on the **VNPT AI** ecosystem.

With our 7-module Sandbox MVP, verified local benchmarks, and realistic Round 2 execution plan, Team **AgentX Prime** is ready to integrate live **VNPT AI** keys in **Round 2 (Dec 30 – Jan 2)**.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
