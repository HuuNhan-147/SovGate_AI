# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy & Digital Credential Engine*
### Pre-Publish Policy Impact Simulation & Deterministic Pre-Checking on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Priority 1 Beachhead Market:** Higher Education (target plug-in for **`vnEdu`**) · **Priority 2 Architectural Expansion:** Commune/Ward One-Stop Intake Pre-Check (**`VNPT-iGate`**)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — Section 7.3)  
> **Current Status:** Demo Sandbox running on **100% synthetic data** (35/35 automated tests PASS; local benchmarks measured on synthetic test sets for PII Vault, Policy Executor & Policy Time-Machine; ready to integrate live **VNPT AI** keys in Round 2)  
> **Document Version:** 3.4 — Final Round 1 Submission (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **Before signing a new regulation, do institutional leaders know how many in-flight applications will be affected?**  
> **Core Positioning:** **SovGate AI** enables institutions to simulate the impact of a new regulation on historical records prior to enactment (**`Policy Time-Machine`**), then converts the staff-approved regulation into a **deterministic pre-checking engine with mandatory human oversight** — powered deeply by **`VNPT SmartReader`** and **`VNPT GenAI`**.

### Core Product vs. Supporting Layers
Rather than building another hallucination-prone RAG chatbot, **SovGate AI** centers on **one core value workflow** backed by **three supporting layers**:
- **Core Product Workflow:** Upload regulatory PDF → `VNPT SmartReader` + `VNPT GenAI` extract a structured `DRAFT` with article citations for **human staff review** → run **`Policy Time-Machine`** to simulate impact on pseudonymized, PII-minimized historical records (surfacing flipped cases, bottleneck clauses, and safe-transition recommendations) → publish into **`Dynamic Policy Executor`** for deterministic 5-state pre-checking while keeping final approval/rejection authority with human staff.
- **Three Supporting Layers:**
  1. **Data Protection & AI Governance:** RAM pseudonymization (`Reversible PII Vault`), tenant isolation (`Multi-Tenant`), and tamper-evident two-layer audit logging (`Two-Layer SHA-256`).
  2. **Operational Resilience:** ERP outage recovery (`Incident Recovery` + `Version Pinning`) and multi-modal UX (`<100ms` Direct Action Cards, optional `VNPT SmartVoice Kiosk`).
  3. **Digital Output:** PII-minimized async notifications and public QR record lookup (`/verify/:recordHash`, with a planned integration adapter for `VNPT SmartCA`).

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds on lessons from an earlier single-university academic prototype (`EduRef`) and re-architected the platform for **VNPT AI Hackathon 2026**:

| Dimension | Legacy Single-School Prototype | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Product Focus** | Q&A chatbot & 5 hardcoded forms for 1 university. | **Policy Time-Machine + Deterministic Pre-Check Engine** compiled from regulatory PDFs across multiple tenants. |
| **Policy Governance** | Hardcoded `if/else` (1–2 weeks IT rework). | Cited draft extraction → **Pre-publish impact simulation** → Staff approval, publish & rollback. |
| **Sovereignty & 2026 Law** | Offshore LLM calls; no PII pseudonymization. | Designed for domestic **VNPT AI** processing, aligned with **Law 91/2025/QH15**, **AI Law 134/2025/QH15** & **Circular 56/2026/TT-BGDDT**. |
| **Go-to-Market Focus** | Internal academic prototype. | Focused beachhead pilot in **Higher Education (`vnEdu`)**, with architectural expansion to **One-Stop (`VNPT-iGate`)**. |

---

## 2. Problem Statement & Field Interviews (Priority 1: Higher Education · Expansion: Two-Tier One-Stop)

The problem scope is grounded in **2 independent management interviews** paired with **direct operational experience from a team member** at Ho Chi Minh City University of Technology — HUTECH (>40,000 students, surveyed Sep–Oct 2026):
- **Independent Interview #1 — M.Sc. Đỗ Trần Thành** *(Deputy Head of Student Affairs, Director of HUTECH Student Support Center)*: Manual processing takes **24 hours** on normal days, stretching to **3 days** during peak periods (military-service deferment, student loans) and up to **5 working days** across weekends; staff spend **3–5 minutes per form** manually cross-checking 3 disconnected systems (Academic DB, Finance Portal, Registry).
- **Independent Interview #2 — Mr. Lê Trung Hiếu** *(Assistant Head of Academic Affairs, Electronic Academic System Lead)*: Wrong form selection and missing fields account for nearly **30% of rejected/returned applications**.
- **Internal Context Metric from Team Member:** The reference figure of **36,994 submitted forms per academic year** (total portal volume across all form types) was provided by team member **Trần Tấn Đạt** *(who has 3 years of operational experience managing HUTECH's academic intake workflow)*. We disclose transparently that this is an internal team context figure (**not counted as an independent interview**) and will be re-verified against official university baselines during pilot kickoff.

Three operational bottlenecks emerge from these findings:

1. **Fear of Policy Shock Before Enactment:** Training regulations (under **Circular 56/2026/TT-BGDDT**, effective Jul 7, 2026, replacing Circular 08/2021/TT-BGDDT) and institutional forms change frequently. Leaders lack visibility into how many in-flight cases a stricter rule will disrupt or how sharply staff workload will spike.
2. **Repetitive Manual Pre-Checking & Outage Errors:** Staff spend hours verifying routine conditions; temporary ERP/tuition sync outages risk wrongful rejections instead of graceful holding.
3. **RAG Limitations & 2026 Legal Obligations:** Pure RAG chatbots misread exception clauses, while sending personal data to offshore platforms triggers cross-border transfer impact assessments and compliance obligations under **Personal Data Protection Law 91/2025/QH15** (Article 20) and **Artificial Intelligence Law 134/2025/QH15**.

*(Architectural Expansion: Similar intake pre-checking bottlenecks arise at commune/ward one-stop centers under Vietnam's 2-tier local government model and Decree 118/2025/ND-CP, amended by Decree 309/2026/ND-CP).*

---

## 3. Solution Architecture: 4-Layer Server-Side Orchestration

### 3.1. High-Level Architecture

```mermaid
flowchart TB
    subgraph STUDIO["1. ADMIN POLICY STUDIO (Core Policy Governance)"]
        PDF["PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)"]
        SIM["Policy Time-Machine (Shadow Replay · Zero-PII)"]
        LINT["Policy Linter (Conflict Scan + 3 Adversarial Tests)"]
        OPS["Staff Queue · Incident Recovery · Two-Layer Ledger · QR Registry"]
    end

    subgraph SOVEREIGN["2. DATA PROTECTION & AI RISK GOVERNANCE"]
        VAULT["Reversible PII Vault (RAM Pseudonymization · Session Nonce)"]
        EPHEM["Ephemeral OCR & Voice (Short Encrypted TTL for Escalated Cases)"]
        ISO["Tenant Isolation (DB · RAM · Audit)"]
        LEDGER["Two-Layer Salted SHA-256 + Root Hash Anchor"]
    end

    subgraph RUNTIME["3. DETERMINISTIC PRE-CHECK & MULTI-MODAL UX"]
        UI["Dynamic Form · Direct Action Cards (<100ms) · SmartVoice Kiosk (Optional)"]
        LLM["VNPT GenAI (Intent/Slot Extraction via Prompting + Validator)"]
        EXEC["Dynamic Policy Executor (Deterministic AND/OR · 5 HITL States)"]
    end

    subgraph OUTPUT["4. DIGITAL OUTPUT & VNPT INTEGRATION ADAPTERS"]
        NOTIFY["NotificationAdapter (Sandbox SMTP -> VNPT Mail)"]
        CRED["Public QR Lookup (/verify/:recordHash · Planned VNPT SmartCA Adapter)"]
    end

    PDF --> SIM --> LINT --> OPS
    UI --> VAULT & EPHEM
    VAULT --> LLM --> EXEC
    UI -->|"1-Click Direct Action (No LLM)"| EXEC
    EXEC --> LEDGER
    OPS -->|"Human Staff APPROVE / REJECT"| NOTIFY & CRED
    CRED --> LEDGER
```

### 3.2. Core Workflow & Supporting Capabilities

1. **Policy Time-Machine & Impact Simulator *(Primary Differentiator)*:**
   - Before publishing a PDF-extracted draft, runs read-only shadow replay comparing `ACTIVE` vs. `DRAFT` policies on pseudonymized, PII-minimized historical records. *Scope clarity:* Under **Circular 56/2026/TT-BGDDT**, new regulations apply by **admission cohort** (earlier cohorts generally remain under their original published regulations unless the university opts into more favorable terms); accordingly, each policy carries an applicable cohort scope so Time-Machine replays only eligible records *(or explicitly flags what-if analysis for legacy cohorts — automated cohort filtering is scoped for Round 2)*. Brand-new uncollected fields are explicitly flagged *insufficient data to simulate*.
   - Outputs a **Decision Flip Matrix** (flipped historical cases, estimated staff workload delta `%`, bottleneck clauses), a PII-minimized summary from **VNPT GenAI**, and a **Safe Transition** helper (routing shock rules to human review while advising staff to codify transition clauses in the signed regulation; statutory safety rules remain locked).
2. **PDF-to-Policy Copilot & Policy Linter:**
   - Parses regulatory PDFs via `VNPT SmartReader` and proposes `DRAFT` rules via `VNPT GenAI` with article citations and cross-reference/exception alerts for **mandatory human staff review and approval** (AI never auto-publishes).
   - **Policy Linter** scans rule-ordering conflicts and executes 3 adversarial tests prior to publishing.
3. **Dynamic Policy Executor — 5 Human-in-the-Loop States & Formal Submission Rights:**
   - Deterministic server-side routing across 5 states: `PRECHECK_PASSED` (ready for quick staff approval), `ASK_CLARIFICATION` (missing field/evidence), `BLOCK_PRECHECK` (pre-check warning with article citation — **applicants still retain full rights to submit a formal application to human staff** and receive an official intake receipt or written refusal; in one-stop contexts, SovGate acts strictly as a pre-check support layer before `VNPT-iGate`, never an independent rejection authority), `ESCALATE_TO_STAFF` (exceptions such as duration extensions), and `WAITING_SOURCE` (ERP outage hold).
4. **RAM Pseudonymization (`Reversible PII Vault`):**
   - Performs **reversible RAM pseudonymization** (distinct from irreversible anonymization) on structured PII (National ID, phone, email, address) and session-known identity (full name, student ID) using session nonces prior to LLM calls, destroying the map immediately afterward.
   - **Boundary Defense:** When free-text input signals out-of-scope sensitive data (relatives' names, medical/disability notes), the workflow routes to human staff instead of defaulting to the LLM; a Vietnamese NER filter is planned post-Round 1.
   - **OCR Image Handling:** Verified images are wiped from RAM immediately; unverified images routed to `ESCALATE_TO_STAFF` use short-TTL encrypted temporary storage for staff review and auto-delete upon resolution.
5. **Incident Recovery (`Version Pinning`) & Two-Layer SHA-256 Audit Ledger:**
   - Batches `WAITING_SOURCE` outages into `Incident` groups and re-evaluates them against each case's original `policyVersion` (**Version Pinning**) with append-only `CaseCheck` history.
   - **Two-Layer Salted SHA-256** separates `piiPayloadHash` (Layer 1) from `recordHash` (Layer 2, storing internal `actorId` and business status codes only, zero raw PII) paired with HMAC **Root Hash Anchoring** (KMS-isolated in production). *Scope clarity:* This provides **tamper detection on audit logs (`VALID / EXPIRED / TAMPERED`) after deleting PII payloads** (in Sandbox, the signing key is not yet isolated outside the runtime); legal erasure across backups/copies remains governed by the data controller's operational retention policy.
6. **Multi-Tenant, Multi-Modal UX & Public QR Lookup:**
   - Tenant-isolated schemas (`Immutable Schema Rendering`), `<100ms` Direct Action Cards bypassing the LLM, optional **VNPT SmartVoice Kiosk** (REST batch), and PII-minimized async email + public QR lookup (`/verify/:recordHash`, minimal metadata, rate-limited name match enabled only when `VALID`, `REVOKE` support). The public lookup page displays **"Approval record matches system — does not replace digital signature or wet-stamped hard copy"**; planned **`VNPT SmartCA`** integration is currently a PAdES adapter design, not live SmartCA-signed credentials.

---

## 4. Two Core VNPT AI APIs, Evaluation & 2026 Legal Framework

### 4.1. Core API Focus & Local Benchmarks (Round 1) vs. Live Plan (Round 2)

| VNPT AI Service | Role & Integration Scope |
|---|---|
| **VNPT SmartReader** *(Core #1)* | Parses multi-page regulatory PDFs & tables for PDF-to-Policy Copilot *(per-request page limits to be verified directly on live Round 2 keys)*. |
| **VNPT GenAI (LLM)** *(Core #2)* | Extracts intent/slots on pseudonymized text via **JSON-prompting + server-side validator**; generates `DRAFT` rules and PII-minimized Time-Machine summaries. |
| **VNPT SmartVoice, eKYC OCR, SmartCA** *(Extensions / Adapters)* | SmartVoice REST batch (optional kiosk accessibility); eKYC OCR (paper fallback); SmartCA (planned PAdES adapter for Pilot/Production). |

**A. Round 1 Local Benchmarks** *(Environment: local Node.js v20 on team-built synthetic datasets without VNPT API keys — validates local engine logic only, not real-world accuracy)*:

| Local Component | Synthetic Test Set | Measured Result | Scope & Statistical Notes |
|---|---|---|---|
| **Reversible PII Vault** *(RAM Pseudonymization)* | 60 Vietnamese sentences (15 National IDs, 15 phones `+84/0/02x`, 10 emails, 10 addresses, 10 session identities) | **Recall 60/60** · 0 leaks · 60/60 lossless unmask · **19.8 ms** (~0.33 ms/turn) | Recall only on 60 structured samples; **Precision / False Positives** on free text and unseeded sensitive entities are not yet measured. |
| **Dynamic Policy Executor** *(5 HITL States)* | 100 labeled cases across all 5 states | **100/100** match · 0 statutory leaks · **15.8 ms** (~0.16 ms/case) | By `3/n` approximation, 0/100 implies an approximate one-sided 95% upper bound of ~3% under independent-sample assumptions, not a universal guarantee. |
| **Policy Time-Machine** *(Shadow Replay)* | 30 synthetic cases replayed (`v1.0` vs. `v1.1`) | **30/30** hand-verified match · **7/7** flipped cases detected · **8.35 ms** | Measures local replay speed & logic only; excludes real PDF extraction error. |
| **Pre-Check & QR Pipeline** *(Local E2E)* | 50 iterations of full pre-check (`Vault + Validator + Executor + Widgets`), `Direct Action` & `QRCode.toDataURL` | Pre-check: **0.89 ms** (P95 `1.04 ms`) · Direct Action: **0.29 ms** · QR Gen: **14.80 ms** | Local Node.js v20 latency only; excludes network, production DB, and live VNPT AI API latency. |

**B. Round 2 Live Evaluation Plan (Dec 30 – Jan 2 on Organizer-Issued VNPT AI Keys):**

| Target Component | Specific Metrics | Held-Out Dataset | Target KPI |
|---|---|---|---|
| **VNPT SmartReader** | **Article/Clause F1** & **Table Cell Accuracy** | 10 real labeled regulatory PDFs | **F1 ≥ 0.95** · Table **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Condition Recall** & **Exception Clause Recall** | Same 10 PDFs (human audit) | Condition **≥ 90%** · Exception **≥ 85%** |
| **VNPT GenAI (Runtime)** | **Per-Slot Precision / Recall / Accuracy** | 200 held-out natural Vietnamese queries | **≥ 90%** on primary slots |
| **Reversible PII Vault (Expanded)** | **Precision, Recall, FP & FN** | 200 noisy free-text dialogues | Recall **≥ 98%** · FP **≤ 2%** |
| **Policy Time-Machine (E2E)** | **Hand-Verified Flip Agreement** on AI-extracted drafts | 50 dual-version cases | **100%** match on staff-approved drafts |

> **Open-Source Disclosure:** Local orchestration uses **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the core AI backbone (to be confirmed with organizers in Round 2).

### 4.2. 2026 Legal Framework, Third-Party Boundary & Flexible Deployment
1. **Personal Data Protection Law 91/2025/QH15 (Article 20) & Decree 356/2025/ND-CP (Jan 1, 2026) — Controller vs. Processor Boundary:**
   - Round 1 Sandbox runs strictly on **100% synthetic data** on Supabase + SMTP. In production, the **University is the Data Controller** and **VNPT (when calling VNPT AI Cloud APIs) acts as a third-party Data Processor** requiring a Data Processing Agreement (DPA).
   - **Strict Third-Party Data Minimization:** `VNPT GenAI` **never reads the student database directly** (academic status and tuition debt execute solely inside the internal `Dynamic Policy Executor`); only public regulatory PDFs, aggregated Time-Machine counts, or RAM-pseudonymized chat text reach the LLM *(Dynamic Forms and `<100ms` Direct Action Cards bypass the LLM entirely)*.
   - **Two Deployment Modes via Adapter Pattern:** (a) **VNPT Cloud / VNPT Cloud Private in Vietnam** (with DPA and log/cache/backup controls), or (b) **On-Premise on University Infrastructure / VNPT AI On-Premise** for institutions requiring data never to leave their internal firewall.
2. **Artificial Intelligence Law 134/2025/QH15, Decree 142/2026/ND-CP & Decision 33/2026/QD-TTg (Aug 15, 2026):** The team reviewed **Decision 33/2026/QD-TTg** (List of High-Risk AI Systems); based on preliminary assessment, student form pre-checking **does not fall under the 3 high-risk education categories** (uncontrolled self-learning content, automated student grading/ranking, behavioral monitoring). The team will complete **formal self-classification under Decree 142/2026/ND-CP** prior to production deployment, while **voluntarily adopting strict governance safeguards**: mandatory human-in-the-loop & override authority, model/policy version logging with article citations, explicit AI-output labeling, and complaint/bias-testing procedures during Pilot.
3. **Circular 56/2026/TT-BGDDT (Jul 7, 2026, replacing Circular 08/2021/TT-BGDDT):** Standard and maximum program durations are configured per institution and curriculum (the 4-year / 6-year values in demo scenarios are **configurable sample parameters**, not universal statutory defaults).
4. **Decree 118/2025/ND-CP & Decree 309/2026/ND-CP (Aug 5, 2026) on Two-Tier One-Stop Centers:** Positions SovGate as a **pre-check support layer before `VNPT-iGate`**, respecting the once-only digital-data principle (OCR is a paper fallback only); **VNPT SmartVoice Kiosk** is an optional accessibility design choice aligned with Decree 309/2026's Smart Kiosk direction.

---

## 5. Multi-Tenant Proof (Synthetic Scenarios) & 90-Second Demo

### 5.1. Three Synthetic Scenarios (Priority 1: Higher Education · Expansion: One-Stop)

| Tenant Code | Simulated Scenario | Sample Procedure | Configurable Rules (Zero Hardcode) |
|---|---|---|---|
| `hutech` *(Priority 1)* | **Tech University** *(4-year sample config)* | Student Confirmation | Reserved/dropped guard (retaining formal staff-review right); exceeding configured standard duration routes to staff extension check; quota check. |
| `ump_hcm` *(Priority 1)* | **Medical University** *(6-year sample config)* | Clinical Internship Referral | Exceeding configured standard duration routes to staff extension check; compound **`OR`** rule: unpaid tuition **OR** unverified OCR receipt → `ESCALATE_TO_STAFF`. |
| `ward_one_stop` *(Expansion)* | **Ward One-Stop Center** *(pre-check expansion before `VNPT-iGate`)* | Intake Document Pre-Check (Certification / Social Assistance) | Prioritizes digital ID lookup per Decree 309/2026 (OCR paper fallback); frequency anomaly escalation. *Does not replace official `VNPT-iGate` intake.* |

### 5.2. 90-Second Stage Demo *(Clearly Labeled Demo Sandbox)*
1. **0–35s (*Policy Time-Machine*):** Select `ump_hcm` → upload sample regulation PDF → click **"Simulate Impact"** showing Decision Flip Matrix & Zero-PII brief → apply **Safe Transition** → pass **Policy Linter (3/3)** → Publish `v1.1`.
2. **35–65s (*Deterministic Pre-Check & Staff Approval*):** Submit via Dynamic Form / `<100ms` Action Card → Staff reviews `CaseCheck Timeline` and clicks **`APPROVE`**.
3. **65–90s (*Public QR & Two-Layer Ledger*):** Open `/verify/:recordHash` showing **`Approval record matches system`** (explicitly noting it does not replace digital signatures/wet stamps, zero raw PII); run scheduled PII payload purge proving **`EXPIRED`** chain status.

---

## 6. Focused Commercialization & 12-Week Pilot Plan

### 6.1. Sequenced Go-to-Market Strategy
- **Priority 1 — Beachhead Market: Higher Education (target Policy Intelligence Plug-in for `vnEdu`):** Start with **1 university Student Affairs office** (proposed: HUTECH or a `vnEdu` partner) on **2–3 high-frequency procedures**, where regulations are structured and baseline staff hours are measurable.
- **Priority 2 — Architectural Expansion: One-Stop Centers (`VNPT-iGate`):** Expand after education pilot validation and local agency API/process discovery.
- *Integration Transparency:* The `SovGate AI → Adapter → Authorized API → vnEdu / VNPT-iGate` architecture is currently at **design stage** (no production API credentials granted yet); initial pilots can run standalone on institution-approved datasets.

### 6.2. Two-Part SLA Benchmark (Manual vs. SovGate AI) & Proposed 12-Week Pilot Plan

To reflect real university operations honestly (where external recipients such as local Military Commands still require **wet-signed, red-stamped paper certificates**), the SLA comparison below **separates two distinct stages** and labels three data tiers transparently: *(1) Real HUTECH field-interview baseline*, *(2) Local Sandbox backend latency (50 runs, Node.js v20, synthetic data — excluding live VNPT AI API latency)*, and *(3) Target Pilot estimates*:

| Stage / SLA Metric | Manual Process *(HUTECH Field-Interview Baseline)* | With **SovGate AI** *(Local 50-Run Engine Benchmark + Target Pilot Estimate)* | Real Operational Impact |
|---|---|---|---|
| **PART 1: Intake, Pre-Checking & Electronic Approval** | | | |
| • Student form entry & submission on web portal | **~1–2 minutes** form entry *(if incomplete/wrong, returned days later requiring re-submission)* | **~1–2 minutes** form entry / chat; upon submission, missing/wrong fields *(~30% of returns — Mr. Lê Trung Hiếu)* are flagged **immediately** *(local core: **0.89 ms**; Direct Action: **0.29 ms**)* | Eliminates waiting 24h–5 days just to learn a form is incomplete |
| • Staff cross-checking time per routine case *(M.Sc. Đỗ Trần Thành)* | **3–5 minutes/case** (across 3 systems: Academic, Finance, Registry) | Local pre-check **0.89 ms** + **1-Click Staff `APPROVE`** *(target Pilot estimate: ~1.5 min/case incl. exception review)* | ~50–70% less repetitive checking; staff focus on `ESCALATE` exceptions |
| • Electronic approval turnaround *(after student submits)* | **24 hours** (normal) → **3–5 days** (peak / weekends) | **Instant pre-check feedback** upon submission; official approval follows staff review cadence *(local QR gen: **14.80 ms**)* | Real-time status transparency with article citations |
| **PART 2: Printing, Red-Stamp Signing & Physical Office Pickup** | | | |
| • Student visiting Student Affairs office for wet-signed, red-stamped hard copy | Extra post-approval wait + wasted trips due to unclear schedules or returns | **Physical office pickup by scheduled Email appointment remains required** *(assumed **0.5–1 working day**, auto-excluding weekends & holidays — to be aligned with office SLA in Pilot)* | Eliminates wasted trips; for recipients accepting QR lookup *(or post-**VNPT SmartCA** integration)*, Part 2 can drop to **0 days** |

- **Target Pilot KPI:** Unified target of **50–70% reduction in repetitive pre-check time** (from 3–5 min down to **~1.5 min/case**, including staff review of AI outputs). *Normalized illustrative scenario per 1,000 cases:* Reducing 4 min to 1.5 min saves **~42 staff-hours per 1,000 cases** *(illustrative KPI model, not yet empirical proof; per-case operating cost and pricing will be finalized once official VNPT AI rates are available in Round 2)*.
- **Proposed 12-Week Pilot Acceptance Plan *(Post-Hackathon proposal, not a signed commitment)*:**

| Phase | Mandatory Acceptance Deliverable |
|---|---|
| **Weeks 1–3** | Staff interviews, per-case baseline time measurement, and sign-off on 2–3 pilot regulations. |
| **Weeks 4–5** | `VNPT SmartReader` + `VNPT GenAI` draft extraction with citations verified by staff. |
| **Weeks 6–8** | **Shadow Replay (`Policy Time-Machine`)** on institution-approved historical records. |
| **Weeks 9–10** | Measure 5 KPIs: avg pre-check time, classification accuracy, missed-exception rate, staff correction count, and cost/case. |
| **Weeks 11–12** | KPI sign-off report, data-controller/operations boundary definition, and packaging proposal (`On-Premise / VNPT Cloud Private Project` or `Annual SaaS`). |

---

## 7. Phased Delivery Status (4-Day Round 2 Scope) & Team `AgentX Prime`

### 7.1. Realistic Phasing: Round 1 Sandbox → Round 2 (Dec 30 – Jan 2) → Post-Round 2

| Tier / Phase | Concrete, Feasible Scope |
|---|---|
| **Completed — Round 1 Demo Sandbox** | 7-module prototype on **100% synthetic data** (Supabase + SMTP); 35/35 automated tests PASS; 0 frontend build errors; local simulation adapters (`DEMO_OCR_SIMULATION`); local benchmarks measured for PII Vault, Executor & Time-Machine. |
| **Round 2 — Must-have** *(Dec 30 – Jan 2)* | Integrate live **`VNPT SmartReader` & `VNPT GenAI`** keys into the core MVP flow: `Regulatory PDF → Cited Draft → Staff Review → Live Policy Time-Machine & Executor`. |
| **Round 2 — Measurement** *(Dec 30 – Jan 2)* | Complete Section 4.1B evaluation benchmarks (Article F1, Exception Recall, Per-Slot Accuracy, PII Precision/Recall, 50-case E2E Time-Machine check). |
| **Round 2 — Stretch Goals & Post-Round 2** | VNPT Cloud deployment (subject to organizer provisioning), **VNPT SmartVoice**, **VNPT Mail**, **VNPT SmartCA** (PAdES), Cloud KMS/HSM, **Vietnamese NER**, and `Pluggable Fact Connector` for `vnEdu` / `VNPT-iGate`. |

### 7.2. Technical & Deployment Risk Management

| Key Risk | Impact | Mitigation & Fallback |
|---|---|---|
| **PDF extraction error / Prompt injection in PDF** | `DRAFT` misses exceptions or inserts invalid rules | AI produces `DRAFT` only (never auto-publishes); mandatory human article-by-article review + **Policy Linter (3 adversarial tests)** & **Policy Time-Machine** before publishing. |
| **VNPT AI API latency, timeout, or outage** | Disrupted chat or PDF parsing | Submission prioritizes **Dynamic Forms & `<100ms` Direct Action Cards (no LLM dependency)**; ERP/OCR outages route safely to `WAITING_SOURCE` (zero wrongful denials). |
| **Free-text sensitive PII outside regex scope** | Relatives' names or medical notes sent to third-party API | Route suspected sensitive free-text to human staff instead of defaulting to LLM; support **On-Premise** deployment on university servers and add Vietnamese NER post-Round 1. |
| **University delays granting live DB (`vnEdu`/ERP) access** | Delayed pilot kickoff | Run standalone Shadow Pilot on institution-approved exports or synthetic data first, decoupling pilot validation from core API provisioning. |

### 7.3. Team `AgentX Prime` (HUTECH University)
*(Personal contact details and birthdates are omitted per PII minimization principles and are officially registered on the organizer portal).*

| Member | Major | Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Information Technology (HUTECH) | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & Policy Studio UI. |
| **Trần Đức Tài** | Software Engineering (HUTECH) | **Backend & Data Security Engineer:** Multi-Tenant Isolation, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Verification. |
| **Trần Tấn Đạt** | Machine Learning & Applications (HUTECH) | **AI/ML Engineer & Domain Specialist (3 years managing HUTECH academic intake):** VNPT SmartReader, VNPT GenAI integration, Round 2 evaluation datasets & real-world policy modeling. |

---

## 8. Conclusion

**SovGate AI** is not another regulatory Q&A chatbot. It solves a real governance challenge: **enabling university leaders to simulate the impact of a new regulation on historical cases before signing (`Policy Time-Machine`), then running deterministic pre-checks with human decision accountability** powered by **`VNPT SmartReader`** and **`VNPT GenAI`**.

With a realistic 4-day Round 2 plan and full transparency between Sandbox and live evaluation, Team **AgentX Prime** is ready to prove our core workflow on live **VNPT AI** APIs in **Round 2 (Dec 30 – Jan 2)**.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy & Digital Credential Engine*
