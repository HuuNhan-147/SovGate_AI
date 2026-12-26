# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy Impact & Pre-Check Engine*
### Deterministic Policy Pre-Checking & Pre-Publish Impact Simulation on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Priority 1 Beachhead Market:** Higher Education (expanding VNPT's Digital Education / `vnEdu` ecosystem into Universities & Colleges)  
> **Priority 2 Architectural Expansion:** Two-Tier One-Stop Intake Pre-Check (`VNPT-iGate`)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — Section 7.3)  
> **Current Status:** Working Demo Sandbox on synthetic data (PDF extraction currently uses a simulation adapter, ready to bind live **VNPT AI** keys in Round 2)  
> **Document Version:** 4.0 — Full Round 1 Submission (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **During peak student-loan and military-deferment seasons, students wait 3–5 days just to learn an application was returned for missing fields, while Student Affairs staff cross-check 3 disconnected systems manually — and from 2027 onward under Circular 56/2026/TT-BGDDT, universities must also operate multiple regulation versions in parallel across admission cohorts.**  
> **Core Positioning:** **SovGate AI** solves both tiers on one sovereign platform: **(1) Daily Operations:** a **5-state deterministic pre-check engine** separating AI from decision authority for 1-click human approval; **(2) Multi-Tenant Policy Governance:** instead of waiting 1–2 weeks for IT code changes whenever rules vary or update, staff upload regulatory PDFs so `VNPT SmartReader` + `VNPT GenAI` draft cited rules and run **pre-publish impact simulation (`Policy Time-Machine`)** before enactment.

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds on practical insights from an earlier single-university prototype (`EduRef`) and re-architected the platform into a sovereign dynamic policy engine for **VNPT AI Hackathon 2026**:

| Dimension | Legacy Single-School Prototype (`EduRef`) | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Institutional Scope** | Hardcoded 5 forms for 1 university only. | **Multi-Tenant:** Supports independent institutions with zero-hardcode forms & rules. |
| **Policy Governance** | Hardcoded `if/else` (1–2 weeks IT rework). | **PDF-to-Policy Copilot + Policy Time-Machine + Policy Linter:** Cited PDF drafts, pre-publish impact simulation, studio publish & rollback. |
| **Sovereignty & 2026 Law** | Offshore LLM calls; no PII pseudonymization. | Designed for domestic **VNPT AI** processing, aligned with **Law 91/2025/QH15**, **AI Law 134/2025/QH15** & **Circular 56/2026/TT-BGDDT**. |
| **UX & Digital Output** | Plain text chat & internal approval screen only. | **3 Interaction Modes** (Dynamic Form · Direct Action Cards · optional SmartVoice Kiosk) + Hard-copy pickup Email + QR Lookup + 2-Layer SHA-256 Ledger. |

---

## 2. Problem Statement: Field Evidence, Verification Dilemma & 2027 Catalyst

### 2.1. Field Survey Evidence at HUTECH University (Sep–Oct 2026)
The project is grounded in real administrative operations at Ho Chi Minh City University of Technology — HUTECH (>40,000 students):
- **Independent Interview #1 — M.Sc. Đỗ Trần Thành** *(Deputy Head of Student Affairs, Director of HUTECH Student Support Center)*: Manual processing takes **24 hours** on normal days, stretching to **3 days** during peak periods (military deferment, student loans) and up to **5 working days** across weekends; staff manually open **3 systems** (Academic DB, Finance Portal, Registry), spending **3–5 minutes/case**.
- **Independent Interview #2 — Mr. Lê Trung Hiếu** *(Assistant Head of Academic Affairs, Electronic Academic System Lead)*: Wrong form selection and missing fields account for nearly **30% of returned applications**.
- **Internal Context Metric from Team Member:** The reference volume of **36,994 submitted forms/academic year** across the HUTECH student portal was provided by team member **Trần Tấn Đạt** *(3 years managing HUTECH academic intake)* — transparently disclosed as an internal team context figure (**not counted as an independent interview**) to be verified against official baselines during pilot kickoff.

### 2.2. The Verification Dilemma
Traditional academic intake is trapped between two extremes:
- **Loosening checks for speed:** Risks issuing invalid certificates to students with unpaid tuition, reserved status, or dropped status (`DROPPED_OUT`) — creating serious legal exposure on military-service deferments.
- **Tightening manual cross-checking across 3 systems:** Creates **3–5 day** peak backlogs; students wait days only to receive an unexplained return and must re-apply.
- **Deploying a pure RAG chatbot:** Free-form LLMs hallucinate exceptions, remain vulnerable to social engineering (*"the Dean verbally approved it"*), and create data-protection compliance risks when routing citizen PII offshore.

### 2.3. "Why Now?" & Two-Tier Value Structure
- **Multi-Version Cohort Governance from 2027:** **Circular 56/2026/TT-BGDDT** (effective Jul 7, 2026, replacing Circular 08/2021/TT-BGDDT; statutory ceiling `2×` and floor `2/3` of standard duration) requires universities to issue updated training regulations before **December 31, 2026**, while earlier cohorts remain governed by their admission-year rules. From 2027 onward, universities must **operate multiple regulation versions in parallel by cohort**.
- **Two Complementary Value Tiers:**
  1. **Daily Operational Tier:** **Deterministic Pre-Checking & 1-Click Approval** cuts repetitive daily manual workload for Student Affairs.
  2. **Periodic Governance Tier:** **PDF-to-Policy Copilot & Policy Time-Machine** enables code-free policy updates and pre-publish impact preview per semester/cohort. *(Transparency note: Leadership anxiety over sudden policy shock remains our **core product hypothesis**, to be validated directly with Student Affairs leadership during Weeks 1–3 of the Pilot).*

---

## 3. Solution `SovGate AI`: Two-Tier Architecture & Plain-Language Guide

### 3.1. Server-Side Orchestration Architecture
**SovGate AI** strictly separates three roles: **AI reads & drafts** → **Server executes deterministic rules** → **Authorized human staff make final decisions**.

```text
[TIER 1: DAILY OPERATIONS — DETERMINISTIC PRE-CHECK ON 1 APPLICATION]
  Student (Dynamic Form / Direct Action Card / Chat)
        │                                       │
        │ (Chat: via RAM PII Vault)             │ (Forms & Direct Cards: bypass LLM)
        ▼                                       │
  VNPT GenAI (intent & slot extraction only)    │
        └───────────────┬───────────────────────┘
                        ▼
  Dynamic Policy Executor (Deterministic AND/OR · 5 HITL states · internal university DB)
                        │
                        ▼
  Staff 1-Click APPROVE / REJECT ──► Hard-copy pickup Email + QR Record Lookup + 2-Layer Ledger

[TIER 2: MULTI-TENANT SCALING & DYNAMIC PDF CONFIGURATION — POLICY STUDIO]
  Distinct institutional rules (no hardcode) ──► Upload PDF ──► VNPT SmartReader + VNPT GenAI (DRAFT + citations)
                                                                          │
                                                                          ▼
  Human Citation Review ──► Policy Linter (3 adversarial tests + Circular 56 bounds) ──► Policy Time-Machine ──► Publish
```

### 3.2. Six Core Concepts Explained in Plain Language
1. **`VNPT GenAI` (Front-Desk Intake Clerk):** Listens to natural Vietnamese requests and notes structured fields onto a draft form; **never accesses the student database directly and holds zero approval authority**.
2. **`Reversible PII Vault` (In-Memory Privacy Envelope):** Masks structured PII (National ID, phone, email, address) with randomized session nonces in RAM before calling `VNPT GenAI` and **destroys the mapping immediately after each turn**.
3. **`Dynamic Policy Executor` (Server-Side Rulebook):** Evaluates staff-approved `AND/OR` conditions deterministically against authoritative university records (academic status, tuition, quotas) — immune to prompt injection.
4. **`PDF-to-Policy Copilot` (Policy Drafting Assistant):** Instead of engineers rewriting `if/else` code on every update, staff upload regulatory PDFs for `VNPT SmartReader` and `VNPT GenAI` to draft cited rules for human review.
5. **`Policy Time-Machine` (Pre-Publish Policy Sandbox):** Before signing a new regulation, leaders test the draft against pseudonymized historical records to preview flipped cases and bottleneck clauses.
6. **`Human-in-the-Loop` (Human Command Loop):** AI assists with pre-checking and drafting only; every `Publish`, `APPROVE`, `REJECT`, and `ROLLBACK` action is executed by **authorized human staff**.

### 3.3. Core Product Workflow (Causal Flow)
1. **Step 1 — 5-State Deterministic Pre-Checking (`Dynamic Policy Executor`):** Solves daily overload by routing every submission cleanly across 5 transparent states (detailed in Section 4.1).
2. **Step 2 — Multi-Tenant Scaling & `PDF-to-Policy Copilot` + `Policy Linter`:**
   - Because institutions enforce distinct curricula and rules (4-year Tech sample vs. 6-year Medical sample with clinical tuition receipt checks vs. One-Stop expansion) that change every year, hardcoded software cannot scale.
   - Uploading a regulatory PDF triggers `VNPT SmartReader` (chapter/article/table parsing) and `VNPT GenAI` (cited `DRAFT RuleNode JSON`).
   - **Four AI Error Guards:** (a) *Citation Grounding* verifying cited clauses exist verbatim in the source PDF; (b) *Fail-Closed Schema & `FactCatalog` Whitelist* rejecting unknown facts/operators; (c) *Circular 56 Bounds Guard* enforcing the `2/3`–`2×` duration window; (d) *Anti-Rubber-Stamping Checklist* requiring per-rule staff confirmation before Publish.
   - **Complex Cross-References:** Round 2 focuses on atomic and sequential flat `AND`/`OR` clauses; nested rules or **multi-article cross-references** *(e.g., "except as stipulated in Clause 3, Article 12")* are automatically flagged **`MANUAL_REVIEW`** for direct staff editing in Policy Studio.
   - **Policy Linter (3 Adversarial Tests):** Scans rule-ordering conflicts (shadowing) and executes **3 mandatory tests**: (1) *Statutory block* (`DROPPED_OUT`/`RESERVED` never passes), (2) *Exception/tuition* (routes to `ESCALATE_TO_STAFF`), and (3) *ERP outage* (`TIMEOUT` routes to `WAITING_SOURCE`).
3. **Step 3 — `Policy Time-Machine` (Pre-Publish Impact Preview):**
   - **Scope Aligned with Circular 56/2026:** Targets **internal Student Affairs administrative rules affecting active cohorts** and **what-if analysis** when evaluating favorable extensions for earlier cohorts; each policy carries a cohort-scope tag (automated cohort filter finalized in Round 2).
   - Runs read-only replay comparing `ACTIVE` vs. `DRAFT` on pseudonymized, PII-minimized historical records → outputs a **Decision Flip Matrix** and a **Safe Transition** helper (shifting shock rules to human review while keeping statutory blocks locked).

### 3.4. Concrete End-to-End AI Walkthrough (PDF Clause → RuleNode JSON → `v1.0 → v1.1`)
*(Transparency: In Round 1 Sandbox, PDF→JSON extraction uses a simulation adapter; `RuleNode JSON` → `Policy Linter` → `Time-Machine` run directly on `DynamicPolicyExecutor.js` supporting flat `AND`/`OR` per node and sequential multi-node evaluation).*

**Step 1 — Input Regulatory Clause (PDF) & Logically Exact `RuleNode JSON`:**
> *"Article 4, Clause 2: Students with unpaid tuition **and** without a verified OCR receipt must be routed to Student Affairs to verify an approved extension. (`v1.1` update: adds a check for students exceeding the 4-year standard duration)."*

```json
[
  {
    "id": "node_tuition_unverified",
    "sourceClause": "Student Affairs Regulation — Article 4, Clause 2",
    "conditionGroup": {
      "logic": "AND",
      "conditions": [
        { "fact": "finance.tuitionStatus", "operator": "==", "value": "UNPAID" },
        { "fact": "ocr.receiptVerified", "operator": "==", "value": false }
      ]
    },
    "onMatch": { "decision": "ESCALATE_TO_STAFF", "nonBypassable": false }
  },
  {
    "id": "node_duration_v1_1",
    "sourceClause": "Draft v1.1 — 4-Year Standard Duration Check",
    "conditionGroup": {
      "logic": "AND",
      "conditions": [{ "fact": "student.yearsEnrolled", "operator": ">", "value": 4 }]
    },
    "onMatch": { "decision": "BLOCK_PRECHECK", "nonBypassable": false }
  }
]
```
*(Because `node_tuition_unverified` uses `AND`, students with a verified receipt `ocr.receiptVerified == true` are **not** wrongly escalated).*

**Step 2 — `Policy Time-Machine` Replay (`v1.0 → v1.1`):**
- Comparing `v1.0` (without `node_duration_v1_1`) against `v1.1` (setting `BLOCK_PRECHECK` on `yearsEnrolled > 4`), the Decision Flip Matrix immediately highlights senior-year cases flipping from `PRECHECK_PASSED` to sudden `BLOCK_PRECHECK` at Article 4, Clause 2.
- Staff clicks **Safe Transition** → switches `node_duration_v1_1` to `ESCALATE_TO_STAFF` (0 sudden blocks, statutory `DROPPED_OUT` block stays locked) → passes **Policy Linter (3/3 adversarial tests)** → Publish `v1.1`.

---

## 4. Five Pre-Check States & Human Oversight Loop

### 4.1. Detailed Routing Matrix of `Dynamic Policy Executor`

| Pre-Check State | Trigger Condition | System Action | Accountability |
|---|---|---|---|
| **1. `PRECHECK_PASSED`** *(Routine Eligible)* | All required fields valid and all active policy rules satisfied. | Queues for **1-Click Staff `APPROVE`** without manual 3-system cross-checking. | Logs every evaluated node and pinned `policyVersion`. |
| **2. `ASK_CLARIFICATION`** *(Incomplete / Wrong Form)* | Missing required field, invalid format, or missing attachment. | Flags exact missing/invalid fields immediately upon submission. | Prevents incomplete forms from clogging staff queues. |
| **3. `BLOCK_PRECHECK`** *(Ineligible Warning)* | Matches blocking rule (e.g., dropped/reserved status). | Displays cited clause warning; **applicant still retains full right to submit formally to staff**. | Preserves citizen right to formal human review. |
| **4. `ESCALATE_TO_STAFF`** *(Exception)* | Exceeds standard duration, unpaid tuition without verified receipt, or exceeds re-issuance quota. | Packages all facts into a **Context Capsule** routed to the Staff Queue. | Enforces authority boundary: AI never approves exceptions. |
| **5. `WAITING_SOURCE`** *(ERP Outage)* | ERP/finance API timeout or temporary outage. | Batches affected cases into an `Incident` hold; zero wrongful denials. | Batch re-check pins original `policyVersion` (`Version Pinning`). |

### 4.2. Staff Queue, `Context Capsule` & Three Human Sovereign Powers
When a case is routed to `ESCALATE_TO_STAFF`, staff immediately see a concise **Context Capsule** instead of raw chat logs:
> **Illustrative Context Capsule on Staff Screen:**  
> - **Case ID:** `XNSV-2026-0412` · Pinned Policy Version: `v1.1`  
> - **Escalation Trigger:** *Article 4, Clause 2* (unpaid tuition on ERP and receipt OCR not auto-verified).  
> - **Attachment:** Receipt image held in short-TTL encrypted temporary storage for staff inspection, auto-deleted upon resolution.  
> - **1-Click Actions:** `[Approve (APPROVE)]` · `[Request Supplement]` · `[Reject with Reason (REJECT)]`

Human staff retain **3 sovereign powers**: **(1) `APPROVE`** (1-click routine or documented exception approval, triggering hard-copy pickup Email + QR record lookup), **(2) `REJECT`** (formal cited refusal), and **(3) `ROLLBACK / REVOKE`** (1-click cancellation that immediately flips the public QR status to **`REVOKED`** and appends a revocation block to the audit ledger).

---

## 5. Platform Modules, Technology Stack & 2026 Legal Compliance

### 5.1. Four Platform Modules & Technology Stack
Built on a **Zero-Trust Client** architecture (all authorization, policy execution, and audit hashing run exclusively server-side):

| Module | Users | Core Capabilities |
|---|---|---|
| **1. Multi-Modal Applicant Portal** | Students / Citizens | 3 modes: version-pinned **Dynamic Forms**, **Direct Action Cards** (bypassing LLM), Vietnamese chat via `PII Vault`, plus optional **VNPT SmartVoice Kiosk** (REST batch). |
| **2. Admin Policy Studio (4 Tabs)** | Admins / Department Heads | Multi-tenant configuration (`hutech`, `med_uni_sample` 6-year medical sample, `ward_one_stop` one-stop expansion); PDF-to-Policy Copilot; **Policy Time-Machine**, **Policy Linter**, Publish & Rollback. |
| **3. Staff Operations & Incident Recovery** | Student Affairs / Intake Staff | 1-click approval queue, **Context Capsule**, append-only `CaseCheck Timeline`, `Incident Recovery` (`Version Pinning`), and historical `Immutable Schema Rendering`. |
| **4. Two-Layer SHA-256 Ledger & QR Lookup** | Auditors / Third Parties | Separates PII payload hashes from business-status hashes for tamper detection after lawful PII purge; public `/verify/:recordHash` displays **"Approval record matches system — does not replace digital signature or wet-stamped hard copy"** *(planned `VNPT SmartCA` PAdES adapter)*. |

- **Tech Stack:** **React 18 + Vite + TailwindCSS** · **Node.js (Express + Socket.IO + Prisma ORM)** · **PostgreSQL** · **JWT + RBAC + 3-Layer Tenant Isolation + Two-Layer Salted SHA-256** · Core AI via **VNPT SmartReader** & **VNPT GenAI**.
- **Open-Source Disclosure:** Local orchestration uses **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the core AI backbone (to be confirmed with organizers in Round 2).

### 5.2. 2026 Legal Framework & Data Responsibility Boundaries
1. **Personal Data Protection Law 91/2025/QH15 & Decree 356/2025/ND-CP (Jan 1, 2026):**
   - **Roles, Legal Basis & Hosting:** Round 1 Sandbox runs on **Supabase (AWS region outside Vietnam) with 100% synthetic data only**; when processing real data in Pilot/Production, all databases migrate to Vietnam-hosted infrastructure (**VNPT Cloud Private** or **University On-Premise**) to avoid cross-border transfers (**Article 20**). In production, the **University is Data Controller** and **VNPT (under AI/Cloud contract)** is **Data Processor**; lawful basis follows **Article 19 of Law 91/2025** (distinguishing statutory academic-management duties from explicit applicant consent), supported by a **Data Protection Impact Assessment (Article 21)**.
   - **Data Minimization:** `VNPT GenAI` **never reads the student database directly** (only public PDFs, aggregated Time-Machine counts, or RAM-pseudonymized chat; Dynamic Forms and Direct Action Cards bypass the LLM). *Current limit:* `Reversible PII Vault` uses regex for structured PII and has no Vietnamese NER yet; the UI advises against free-text sensitive chat and prioritizes structured forms (NER planned post-Round 1).
2. **Artificial Intelligence Law 134/2025/QH15, Decree 142/2026 & Decision 33/2026/QD-TTg (issued Jun 30, 2026; effective Aug 15, 2026):** Administrative form pre-checking verifies document completeness and regulation status — it **does not perform automated academic grading, ranking, or behavioral monitoring**, placing it **outside Decision 33/2026's high-risk education list**. However, Chatbot and Voice Kiosk channels fall under **medium-risk transparency evaluation (Article 9, Decree 142/2026)**: the team will complete self-classification, **notify the Ministry of Science and Technology (MOST) prior to production deployment per Decree 142/2026**, label AI interactions clearly, and maintain voluntary HITL oversight.
3. **Circular 56/2026/TT-BGDDT (Jul 7, 2026) & Decrees 118/2025 – 309/2026 (Aug 5, 2026):** Policy Linter enforces Circular 56's `2/3`–`2×` duration bounds; for one-stop expansion, SovGate acts strictly as an intake pre-check helper before `VNPT-iGate`, prioritizing digitized records (OCR as paper fallback only).

---

## 6. Round 2 Evaluation Plan, Two-Part SLA Benchmark & Commercialization

### 6.1. Round 1 Status & Round 2 Live AI Evaluation Plan (`VNPT SmartReader` & `VNPT GenAI`, Dec 30 – Jan 2)
- **Round 1 Status:** The Demo Sandbox has verified core workflow logic on synthetic datasets; PDF extraction and LLM calls currently use simulation adapters and have **not yet been benchmarked on live VNPT AI APIs**.
- **Round 2 Quantitative Evaluation Plan (4 days · ground-truth labels for 3–5 real regulatory PDFs prepared prior to Dec 30):**

| Target Component | Specific Metrics (Both Precision & Recall) | Held-Out Dataset & Baseline (Prepared pre-Dec 30) | Target KPI |
|---|---|---|---|
| **VNPT SmartReader** | **Article/Clause F1** & **Table Cell Accuracy** | 3–5 real labeled PDFs (compared against **regex parsing baseline**) | **F1 ≥ 0.95** (beating baseline) · Table **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Condition Precision & Recall**, **Exception Precision & Recall** & **Semantic Citation Accuracy** *(human-graded)* | Same 3–5 PDFs (human audit) | Condition **P/R ≥ 90%** · Exception **P/R ≥ 85%** · Citation **≥ 90%** |
| **VNPT GenAI (Runtime)** | **Per-Slot Precision / Recall / Accuracy** | 150–200 held-out natural Vietnamese queries | **≥ 90%** on primary slots |
| **Policy Time-Machine (E2E)** | **Hand-Verified Flip Agreement** on staff-approved AI drafts | 50 dual-version cases | **100%** match |

> **Remediation if Round 2 KPIs Fall Short:** The system **never auto-publishes** — staff edit drafts directly in Policy Studio; the team will chunk PDFs at Article level, add table-specific few-shot prompts, and report actual error rates transparently in Round 2.

### 6.2. Market Positioning, Two-Part SLA Benchmark & 12-Week Pilot Plan
- **Priority 1 — Higher Education (VNPT Digital Education Ecosystem):** Because `vnEdu` currently serves primarily K–12/preschool (~30,000 schools), **SovGate AI** is positioned as a **Higher Education Policy Intelligence module** expanding VNPT's digital education footprint into universities/colleges, starting with **1 Student Affairs office** (2–3 high-frequency procedures).
- **Priority 2 — One-Stop Expansion (`VNPT-iGate`):** Post-university pilot expansion. The `SovGate AI → Adapter → Authorized API → University / VNPT-iGate` integration is currently at architectural design stage.
- **Comparison vs. Alternatives:** Unlike **pure RAG chatbots** (hallucination-prone, no impact simulation) and **traditional BPM / Rule Engines** (requiring engineers to manually model flows on every policy update), **SovGate AI** connects Vietnamese PDF parsing (`VNPT SmartReader` + `VNPT GenAI`) directly to **Policy Time-Machine** pre-publish impact simulation.

**Two-Part SLA Benchmark (HUTECH Manual Baseline vs. Target Pilot with SovGate AI):**

| Stage / SLA Metric | Manual Process *(HUTECH Survey Baseline)* | With **SovGate AI** *(Operational Design & Target Pilot)* | Real Operational Impact |
|---|---|---|---|
| **PART 1: Intake, Pre-Checking & Electronic Approval** | | | |
| • Student entry & catching wrong/missing forms *(~30% of return reasons — Mr. Lê Trung Hiếu; total return rate not yet baselined)* | **~1–2 min** entry; errors often returned **24h–5 days** later | **~1–2 min** entry; missing/wrong fields flagged **immediately** on submit | Catches form-error return causes at entry time |
| • Staff cross-checking effort per case *(M.Sc. Đỗ Trần Thành)* | **3–5 min/case** (3 systems) | Auto pre-check + **1-Click Staff `APPROVE`** *(Pilot target: ~1.5 min/case)* | Target **50–70%** less repetitive checking (**~42 staff-hours / 1,000 cases**; illustrative scale on ~37,000 forms/year ≈ **~1,550 staff-hours/year**, nearly 1 FTE) |
| • Electronic approval turnaround *(post-submit)* | **24h** → **3–5 days** (peak/weekends) | Instant pre-check feedback; official approval follows staff queue | Transparent status with article citations |
| **PART 2: Printing, Red-Stamp Signing & Physical Office Pickup** | | | |
| • Student visiting Student Affairs for wet-stamped hard copy | Extra post-approval wait + wasted trips on returned forms | **Physical pickup by scheduled Email appointment remains required** *(assumed **0.5–1 working day**, aligned with office SLA)* | Eliminates wasted trips; for recipients accepting QR *(or post-**VNPT SmartCA**)*, Part 2 can drop to 0 |

- **Proposed 12-Week Pilot Acceptance Plan *(Post-Hackathon proposal, no signed partner yet; per-case cost & pricing finalized after Round 2 VNPT AI rate cards)*:**
  - *Weeks 1–3:* Leadership interviews (validating the Policy Time-Machine hypothesis), baseline timing, and 2–3 pilot rules sign-off.
  - *Weeks 4–5:* `VNPT SmartReader` + `VNPT GenAI` cited draft extraction audited by staff.
  - *Weeks 6–8:* Shadow Replay (`Policy Time-Machine`) on institution-approved records.
  - *Weeks 9–12:* Sign off 5 KPIs (avg pre-check time, accuracy, missed exceptions, staff edits, cost/case) and package as a Project License (`VNPT Cloud Private` / `On-Premise`) or Annual SaaS.

---

## 7. Round 2 Plan (4 Days), Risk Management & Team

### 7.1. Feasible 4-Day Round 2 Plan (Dec 30 – Jan 2 · Ground Truth Ready pre-Dec 30)
- **Must-have (Dec 30 – Jan 1):** Bind live **`VNPT SmartReader` & `VNPT GenAI`** keys to the core flow (`Regulatory PDF → Cited RuleNode JSON → Human Review → Policy Time-Machine & Executor`) + add cohort filtering.
- **Measurement (Jan 1 – Jan 2):** Run Section 6.1 benchmarks on **3–5 real PDFs** (pre-labeled before Dec 30), 150–200 queries, and 50 E2E Time-Machine cases.
- **Stretch Goals & Post-Round 2:** VNPT Cloud deployment (subject to provisioning), `VNPT SmartVoice`, `VNPT Mail`, `VNPT SmartCA` PAdES, Cloud KMS, Vietnamese NER.

### 7.2. Technical & Operational Risk Matrix

| Key Risk | Impact | Mitigation & Fallback |
|---|---|---|
| **PDF extraction error / Prompt injection in PDF** | Draft misses exceptions or injects invalid rules | AI generates `DRAFT` only; *Citation Grounding* + *Fail-Closed Whitelist* + Circular 56 bounds guard + `MANUAL_REVIEW` cross-reference flag + **Policy Linter (3 adversarial tests)**. |
| **Staff rubber-stamping an erroneous AI draft** | Faulty rule reaches live pre-checking | Mandatory **per-rule confirmation checklist** + **Policy Time-Machine** visual flip matrix required before enabling Publish. |
| **VNPT AI API latency, timeout, or outage** | Disrupted chat or PDF parsing | Submission prioritizes **Dynamic Forms & Direct Action Cards (no LLM)**; ERP/OCR outages route safely to `WAITING_SOURCE`. |
| **Free-text sensitive PII outside regex scope** | Sensitive notes sent via chat | UI advises against free-text sensitive data and favors structured forms; supports **On-Premise** deployment and adds Vietnamese NER post-Round 1. |
| **University delays live DB access** | Delayed pilot start | Run standalone Shadow Pilot on approved exports or synthetic data before core API integration. |

### 7.3. Team `AgentX Prime` (HUTECH University)
*(Personal contact details omitted per PII minimization and officially registered on the organizer portal).*

| Member | Major | Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Information Technology (HUTECH) | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & Policy Studio UI. |
| **Trần Đức Tài** | Software Engineering (HUTECH) | **Backend & Data Security Engineer:** Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Lookup. |
| **Trần Tấn Đạt** | Machine Learning & Applications (HUTECH) | **AI/ML Engineer & Domain Specialist (3 years managing HUTECH academic intake):** VNPT SmartReader, VNPT GenAI integration, Round 2 labeled datasets & real-world policy modeling. |

---

## 8. Conclusion

Starting in 2027, as Vietnamese universities operate multiple cohort-scoped regulation versions in parallel under **Circular 56/2026/TT-BGDDT**, **SovGate AI** solves both tiers of academic governance: **a 5-state deterministic pre-checking engine that saves daily staff hours under human decision accountability, paired with cited PDF-to-Policy drafting and pre-publish impact simulation (`Policy Time-Machine`)** powered by **`VNPT SmartReader`** and **`VNPT GenAI`**. Team **AgentX Prime** is ready for **Round 2 (Dec 30 – Jan 2)** with pre-labeled datasets to benchmark live VNPT AI APIs.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy Impact & Pre-Check Engine*
