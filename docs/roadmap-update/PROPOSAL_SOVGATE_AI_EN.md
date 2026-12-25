# SOLUTION PROPOSAL (ENGLISH VERSION)
## **SovGate AI** — *Sovereign Policy Impact & Pre-Check Engine*
### Pre-Publish Policy Impact Simulation & Deterministic Pre-Checking on the VNPT AI Ecosystem

> **Competition:** VNPT AI Hackathon 2026 — *Sovereign Intelligence, NOW!* (**Track 1: The Dreamer**)  
> **Priority 1 Beachhead Market:** Higher Education (expanding VNPT's Digital Education / `vnEdu` ecosystem into Universities & Colleges) · **Priority 2 Expansion:** Two-Tier One-Stop Intake Pre-Check (`VNPT-iGate`)  
> **Team:** **AgentX Prime** (Ho Chi Minh City University of Technology — HUTECH · 3 members — Section 6.3)  
> **Current Status:** Demo Sandbox on **100% synthetic data** (210/210 backend and 62/64 frontend tests pass; PDF extraction currently uses a local simulation adapter, ready to bind live **VNPT AI** keys in Round 2)  
> **Document Version:** 3.6 — Final Round 1 Submission (Paired with Vietnamese version `PROPOSAL_SOVGATE_AI.md` · Round 1 *Heat It Up*, Dec 22–26, 2026)

---

## 1. Executive Summary

> **Starting in 2027, following Circular 56/2026/TT-BGDDT's December 31, 2026 regulation deadline, Vietnamese universities must operate multiple policy versions in parallel across admission cohorts — how can leaders preview the impact of every rule update before signing it?**  
> **Core Positioning:** **SovGate AI** converts regulatory PDFs into cited draft rules (`VNPT SmartReader` + `VNPT GenAI`), runs **pre-publish impact simulation on historical records (`Policy Time-Machine`)**, and executes **deterministic server-side pre-checking where authorized human staff retain final decision authority**.

### Transparent Heritage & Architectural Leap
Team **AgentX Prime** builds on lessons from an earlier single-university prototype (`EduRef`) and re-architected the platform into a sovereign dynamic policy engine for **VNPT AI Hackathon 2026**:

| Dimension | Legacy Single-School Prototype | **SovGate AI** (*VNPT AI Hackathon 2026*) |
|---|---|---|
| **Core Product** | Q&A chatbot & 5 hardcoded forms for 1 school. | **PDF-to-Policy Copilot + Policy Time-Machine + Deterministic Pre-Check Engine** (multi-tenant, zero hardcode). |
| **Policy Governance** | Hardcoded `if/else` (1–2 weeks IT rework). | Cited draft extraction → **Pre-publish impact simulation** → Staff review, publish & rollback. |
| **Sovereignty & 2026 Law** | Offshore LLM calls; no PII pseudonymization. | Designed for domestic **VNPT AI** processing, aligned with **Law 91/2025/QH15**, **AI Law 134/2025/QH15** & **Circular 56/2026/TT-BGDDT**. |

---

## 2. Problem Statement, Field Evidence & "Why Now?"

### 2.1. Field Survey Evidence at HUTECH University (Sep–Oct 2026)
- **Independent Interview #1 — M.Sc. Đỗ Trần Thành** *(Deputy Head of Student Affairs, Director of HUTECH Student Support Center)*: Manual processing takes **24 hours** on normal days, **3 days** during peak periods (military deferment, student loans), and up to **5 working days** across weekends; staff spend **3–5 minutes/case** cross-checking 3 disconnected systems (Academic DB, Finance Portal, Registry).
- **Independent Interview #2 — Mr. Lê Trung Hiếu** *(Assistant Head of Academic Affairs, Electronic Academic System Lead)*: Wrong form selection and missing fields cause nearly **30% of returned applications**.
- **Internal Context Metric from Team Member:** The reference volume of **36,994 submitted forms/academic year** (total HUTECH student portal volume, >40,000 students) was provided by team member **Trần Tấn Đạt** *(3 years managing HUTECH academic intake)* — transparently disclosed as an internal team context figure (**not counted as an independent interview**) to be verified against official baselines during pilot kickoff.

### 2.2. "Why Now?" & Core Product Hypothesis
- **Multi-Version Cohort Governance from 2027:** **Circular 56/2026/TT-BGDDT** (effective Jul 7, 2026, replacing Circular 08/2021/TT-BGDDT; statutory ceiling `2×` and floor `2/3` of standard duration) requires universities to issue updated training regulations before **December 31, 2026**, while earlier cohorts remain governed by their admission-year rules. From 2027 onward, universities must **operate multiple regulation versions in parallel by cohort** — **SovGate AI** targets cohort-scoped version governance (cohort filter finalized in Round 2) and pre-publish impact simulation for every rule change.
- **Three Operational Bottlenecks:** (1) Repetitive manual cross-checking across 3 systems & ~30% form-error returns; (2) Hardcoded software lagging behind semesterly policy updates; (3) Pure RAG chatbots hallucinating exceptions and lacking PII controls.
- **Core Hypothesis to Validate in Pilot:** Leadership anxiety over sudden disruption when tightening internal Student Affairs rules (re-issuance quotas, tuition-extension rules) on active cohorts is our **core product hypothesis for `Policy Time-Machine`**, to be validated directly with department leadership during Weeks 1–3 of the Pilot.

---

## 3. Solution Architecture & AI Methodology (Core + End-to-End Example)

### 3.1. Server-Side Orchestration Architecture
**SovGate AI** strictly separates three roles: **AI reads & proposes** → **Server executes deterministic rules** → **Human staff make final decisions**.

```text
[1. POLICY GOVERNANCE — POLICY STUDIO]
  Regulatory PDF ──► VNPT SmartReader (pages/tables) + VNPT GenAI (DRAFT JSON + citations)
                             │
                             ▼
  Human Citation Review ──► Policy Linter (3 adversarial tests + Circular 56 bounds)
                             │
                             ▼
  Policy Time-Machine (Shadow Replay on historical cases) ──► Safe Transition ──► Publish v1.1

[2. DETERMINISTIC PRE-CHECK — RUNTIME]
  Student (Dynamic Form / <100ms Card / Chat)
        │                                    │
        │ (Chat: via RAM PII Vault)          │ (Forms & <100ms Cards: bypass LLM)
        ▼                                    │
  VNPT GenAI (intent/slot extraction only)   │
        └──────────────┬─────────────────────┘
                       ▼
  Dynamic Policy Executor (Deterministic AND/OR · 5 HITL states · internal university DB)
                       │
                       ▼
  Staff 1-Click APPROVE / REJECT ──► Hard-copy pickup Email + QR Record Lookup + 2-Layer Ledger
```

### 3.2. Core Product Workflow
1. **PDF-to-Policy Copilot (`VNPT SmartReader` + `VNPT GenAI`):** Designed to chunk long regulatory PDFs by Chapter/Article (preserving tables via `VNPT SmartReader`) and use `VNPT GenAI` to draft `RuleNode JSON` with source citations. **Four AI error-prevention guards (design, to be completed in Round 2):** (a) *Citation Grounding* verifying every cited clause exists verbatim in the source PDF; (b) *Fail-Closed Schema & `FactCatalog` Whitelist* rejecting unknown facts/operators; (c) *Circular 56 Bounds Guard* blocking durations outside the `2/3`–`2×` statutory window; (d) *Anti-Rubber-Stamping Checklist* requiring staff to confirm every added/edited rule before Publish. *Current Sandbox:* the `FactCatalog` exists, but an unknown fact is replaced with an academic-status condition instead of being rejected; (a), (c) and (d) do not exist yet.
2. **Policy Linter (3 Adversarial Tests):** Before publishing, the linter reports duplicate rule order and runs **3 adversarial tests** through `Dynamic Policy Executor`: (1) reserved/dropped students must never reach `PRECHECK_PASSED`, (2) facts spoofed by the client are stripped, (3) cases over the study duration, with unpaid tuition or without OCR must not pass automatically. A shadowing scan and an ERP outage test are planned.
3. **Policy Time-Machine (Pre-Publish Impact Simulation):**
   - **Scope Aligned with Circular 56/2026:** Because new training regulations apply to cohorts admitted from 2026 onward (legacy cohorts follow their admission-year rules unless more favorable terms are extended), `Policy Time-Machine` targets **internal Student Affairs administrative rules affecting active cohorts** (certificate eligibility, re-issuance quotas, tuition extensions) and **what-if analysis** when evaluating favorable rule extensions for legacy cohorts. A cohort scope per policy and cohort filtering are planned for Round 2.
   - Runs read-only replay comparing `ACTIVE` vs. `DRAFT` on pseudonymized, PII-minimized historical records → outputs a **Decision Flip Matrix** and a **Safe Transition** helper (shifting shock rules to human review while keeping statutory blocks locked).
4. **Dynamic Policy Executor (5 Human-in-the-Loop States):** `PRECHECK_PASSED` (ready for quick approval), `ASK_CLARIFICATION` (instant missing-field prompt), `BLOCK_PRECHECK` (article-cited warning while **preserving the applicant's right to submit formally to staff** — by design; the Sandbox still refuses to submit such cases, to be fixed in Round 2), `ESCALATE_TO_STAFF` (exception review), and `WAITING_SOURCE` (ERP outage hold).

### 3.3. Concrete End-to-End AI Walkthrough (PDF Clause → RuleNode JSON → `v1.0 → v1.1` Change)
*(Transparency: In Round 1 Sandbox, PDF→JSON extraction uses a local simulation adapter; `RuleNode JSON` → `Policy Linter` → `Time-Machine` run directly on production `DynamicPolicyExecutor.js` — supporting flat `AND`/`OR` per node and sequential multi-node evaluation).*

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

**Step 2 — Policy Time-Machine Replay (`v1.0` → `v1.1`):**
- Comparing `v1.0` (without `node_duration_v1_1`) against `v1.1` (adding `yearsEnrolled > 4` set to `BLOCK_PRECHECK`): the Decision Flip Matrix lists the cases whose outcome changes and the clause responsible. The count depends on the case set; no figure is claimed for this example.
- Staff clicks **Safe Transition** → switches `node_duration_v1_1` to `ESCALATE_TO_STAFF` (sudden blocks move to staff review, statutory blocks stay locked) → passes **Policy Linter** → Publish `v1.1`.

### 3.4. Supporting Layers & Expansion (Summary)
- **Data Protection & Audit:** `Reversible PII Vault` performs RAM pseudonymization for structured PII (National ID, phone, email, address; name and student ID masking exists in the vault but is not yet wired into the running flow) and wipes the map immediately after LLM calls *(no Vietnamese NER for free text yet; UI favors structured forms, NER planned post-Round 1)*. **Two-Layer SHA-256** separates PII payloads from business-status hashes for audit tamper detection; **Incident Recovery** batches ERP outages under original `policyVersion` (`Version Pinning`).
- **UX & Digital Output:** `<100ms` Direct Action Cards (bypassing LLM), optional `VNPT SmartVoice Kiosk` (REST batch), and public QR lookup `/verify/:recordHash` labeled **"Approval record matches system — does not replace digital signature or wet-stamped hard copy"** (planned `VNPT SmartCA` PAdES adapter).
- **Multi-Tenant Proof:** Verified across 3 zero-hardcode configs: `hutech` (4-year tech sample), a 6-year medical university sample, and `ward_one_stop` (one-stop pre-check expansion before `VNPT-iGate` under Decrees 118/2025 & 309/2026).

---

## 4. Two Core VNPT AI APIs, Evaluation & 2026 Legal Framework

### 4.1. Software Verification (Round 1) vs. Live AI Evaluation Plan (Round 2)

**A. Round 1 Local Software Verification** *(Node.js v20 on team-built synthetic test sets — verifies deterministic software logic only, **not** live AI accuracy)*:
- Automated tests: backend **210/210**, frontend **62/64**; frontend build 0 errors.
- `Reversible PII Vault`: **60/60** structured samples masked and restored (names only when passed in); **0/10** false positives on sentences without PII; **0/4** masked outside its scope (relatives' names, birth dates, medical notes, account numbers).
- `Policy Time-Machine` on 10 synthetic cases, 50 runs: median about **0.1 ms**, P95 **under 1 ms** (computation only; excludes database and API).
- Reproduce with `node backend/scripts/benchmark-local.mjs` (data: `docs/datasets/benchmark/`). There is no independent labelled set yet, so no Executor accuracy is claimed.

**B. Round 2 Live AI Evaluation Plan (`VNPT SmartReader` & `VNPT GenAI`, Dec 30 – Jan 2):**
*(To remain realistic across 4 days overlapping New Year, ground-truth labels for 3–5 real regulatory PDFs will be prepared prior to Dec 30)*:

| Target Component | Specific Metrics (Both Precision & Recall) | Held-Out Dataset & Baseline (Prepared pre-Dec 30) | Target KPI |
|---|---|---|---|
| **VNPT SmartReader** | **Article/Clause F1** & **Table Cell Accuracy** | 3–5 real labeled PDFs (compared against **regex parsing baseline**) | **F1 ≥ 0.95** (beating baseline) · Table **≥ 90%** |
| **VNPT GenAI (Copilot)** | **Condition Precision & Recall**, **Exception Precision & Recall** & **Semantic Citation Accuracy** *(human-graded)* | Same 3–5 PDFs (human audit) | Condition **P/R ≥ 90%** · Exception **P/R ≥ 85%** · Citation **≥ 90%** |
| **VNPT GenAI (Runtime)** | **Per-Slot Precision / Recall / Accuracy** | 150–200 held-out natural Vietnamese queries | **≥ 90%** on primary slots |
| **Policy Time-Machine (E2E)** | **Hand-Verified Flip Agreement** on staff-approved AI drafts | 50 dual-version cases | **100%** match |

> **Remediation if Round 2 KPIs Fall Short:** The system **never auto-publishes** — staff edit drafts directly in Policy Studio; the team will chunk PDFs at Article level, add table-specific few-shot prompts, and report actual error rates transparently in Round 2.  
> **Open-Source Disclosure:** Local orchestration uses **MIT / Apache-2.0** libraries (`Express`, `Prisma`, `React`, `Vite`, `TailwindCSS`, `qrcode`, `nodemailer`); VNPT AI serves as the core AI backbone (to be confirmed with organizers in Round 2).

### 4.2. 2026 Legal Framework & Data Responsibility Boundaries
1. **Personal Data Protection Law 91/2025/QH15 & Decree 356/2025/ND-CP (Jan 1, 2026):**
   - **Roles, Legal Basis & Hosting:** Round 1 Sandbox runs on **Supabase (AWS region outside Vietnam) with 100% synthetic data only**; when processing real data in Pilot/Production, all databases migrate to Vietnam-hosted infrastructure (**VNPT Cloud Private** or **University On-Premise**) to avoid cross-border transfers (**Article 20**). In production, the **University is Data Controller** and **VNPT (under AI/Cloud contract)** is **Data Processor**; lawful basis follows **Article 19 of Law 91/2025** (distinguishing statutory academic-management duties from explicit applicant consent), supported by a **Data Protection Impact Assessment (Article 21)**.
   - **Data Minimization:** `VNPT GenAI` **never reads the student database directly** (only public PDFs, aggregated Time-Machine counts, or RAM-pseudonymized chat; forms/`<100ms` cards bypass LLM).
   - **Current Sandbox behaviour:** without a VNPT API key the system falls back to Gemini/OpenAI, and the inherited certificate check sends images to Google Gemini Vision. Round 2 puts both behind settings that are off by default.
2. **Artificial Intelligence Law 134/2025/QH15, Decree 142/2026 & Decision 33/2026/QD-TTg (issued Jun 30, 2026; effective Aug 15, 2026):** Administrative form pre-checking verifies document completeness and regulation status — it **does not perform automated academic grading, ranking, or behavioral monitoring**, so preliminary review places it **outside Decision 33/2026's high-risk education list**. However, Chatbot and Voice Kiosk channels fall under **medium-risk transparency evaluation (Article 9, Decree 142/2026)**: the team will complete self-classification, **notify the Ministry of Science and Technology (MOST) prior to production deployment per Decree 142/2026**, label AI interactions clearly, and maintain voluntary HITL oversight.
3. **Circular 56/2026/TT-BGDDT (Jul 7, 2026) & Decrees 118/2025 – 309/2026 (Aug 5, 2026):** Policy Linter will enforce Circular 56's `2/3`–`2×` duration bounds (planned for Round 2); for one-stop expansion, SovGate acts strictly as an intake pre-check helper before `VNPT-iGate`, prioritizing digitized records (OCR as paper fallback only).

---

## 5. Two-Part SLA Benchmark, Commercialization & 12-Week Pilot Plan

### 5.1. Market Positioning in the VNPT Ecosystem
- **Priority 1 — Higher Education (VNPT Digital Education Ecosystem):** Because `vnEdu` currently serves primarily K–12/preschool (~30,000 schools), **SovGate AI** is positioned as a **Higher Education Policy Intelligence module** expanding VNPT's digital education footprint into universities/colleges, starting with **1 Student Affairs office** (2–3 high-frequency procedures).
- **Priority 2 — One-Stop Expansion (`VNPT-iGate`):** Post-university pilot expansion. The `SovGate AI → Adapter → Authorized API → University / VNPT-iGate` integration is currently at architectural design stage.
- **Comparison vs. Alternatives:** Unlike **pure RAG chatbots** (hallucination-prone, no impact simulation) and **traditional BPM / Rule Engines** (requiring engineers to manually model flows on every policy update), **SovGate AI** connects Vietnamese PDF parsing (`VNPT SmartReader` + `VNPT GenAI`) directly to **Policy Time-Machine** pre-publish impact simulation.

### 5.2. Two-Part SLA Benchmark (Manual vs. SovGate AI) & 12-Week Pilot Plan
*(Three transparent data tiers: (1) HUTECH baseline from 2 independent interviews + team member context; (2) behaviour observed in the Sandbox on synthetic data; (3) Target Pilot assumptions).*

| Stage / SLA Metric | Manual Process *(HUTECH Survey Baseline)* | With **SovGate AI** *(Local Core + Target Pilot)* | Real Operational Impact |
|---|---|---|---|
| **PART 1: Intake, Pre-Checking & Electronic Approval** | | | |
| • Student entry & catching wrong/missing forms *(~30% of return reasons — Mr. Lê Trung Hiếu; total return rate not yet baselined)* | **~1–2 min** entry; errors often returned **24h–5 days** later | **~1–2 min** entry; missing/wrong fields flagged **immediately** on submit  | Catches form-error return causes at entry time |
| • Staff cross-checking effort per case *(M.Sc. Đỗ Trần Thành)* | **3–5 min/case** (3 systems) | Auto pre-check + **1-Click Staff `APPROVE`** *(Pilot target: ~1.5 min/case)* | Target **50–70%** less repetitive checking (**~42 staff-hours / 1,000 cases**) |
| • Electronic approval turnaround *(post-submit)* | **24h** → **3–5 days** (peak/weekends) | Instant pre-check feedback; official approval follows staff queue | Transparent status with article citations |
| **PART 2: Printing, Red-Stamp Signing & Physical Office Pickup** | | | |
| • Student visiting Student Affairs for wet-stamped hard copy | Extra post-approval wait + wasted trips on returned forms | **Physical pickup by scheduled Email appointment remains required** *(assumed **0.5–1 working day**, aligned with office SLA)* | Eliminates wasted trips; for recipients accepting QR *(or post-**VNPT SmartCA**)*, Part 2 can drop to 0 |

- **Proposed 12-Week Pilot Acceptance Plan *(Post-Hackathon proposal, no signed partner yet; per-case cost & pricing finalized after Round 2 VNPT AI rate cards)*:**
  - *Weeks 1–3:* Leadership interviews (validating the Policy Time-Machine hypothesis), baseline timing, and 2–3 pilot rules sign-off.
  - *Weeks 4–5:* `VNPT SmartReader` + `VNPT GenAI` cited draft extraction audited by staff.
  - *Weeks 6–8:* Shadow Replay (`Policy Time-Machine`) on institution-approved records.
  - *Weeks 9–12:* Sign off 5 KPIs (avg pre-check time, accuracy, missed exceptions, staff edits, cost/case) and package as a Project License (`VNPT Cloud Private` / `On-Premise`) or Annual SaaS.

---

## 6. Round 2 Plan (4 Days), Risk Management & Team

### 6.1. Feasible 4-Day Round 2 Plan (Dec 30 – Jan 2 · Ground Truth Ready pre-Dec 30)
- **Must-have (Dec 30 – Jan 1):** Bind live **`VNPT SmartReader` & `VNPT GenAI`** keys to the core flow (`Regulatory PDF → Cited RuleNode JSON → Human Review → Policy Time-Machine & Executor`) + add cohort filtering.
- **Measurement (Jan 1 – Jan 2):** Run Section 4.1B benchmarks on **3–5 real PDFs** (pre-labeled before Dec 30), 150–200 queries, and 50 E2E Time-Machine cases.
- **Stretch Goals & Post-Round 2:** VNPT Cloud deployment (subject to provisioning), `VNPT SmartVoice`, `VNPT Mail`, `VNPT SmartCA` PAdES, Cloud KMS, Vietnamese NER.

### 6.2. Technical & Operational Risk Matrix

| Key Risk | Impact | Mitigation & Fallback |
|---|---|---|
| **PDF extraction error / Prompt injection in PDF** | Draft misses exceptions or injects invalid rules | AI generates `DRAFT` only; staff review of every rule + **Policy Linter (3 adversarial tests)**; *Citation Grounding*, unknown-fact rejection and Circular 56 bounds come in Round 2. |
| **Staff rubber-stamping an erroneous AI draft** | Faulty rule reaches live pre-checking | Planned for Round 2: **per-rule confirmation checklist**; staff are advised to review the **Policy Time-Machine** flip matrix before Publish. |
| **VNPT AI API latency, timeout, or outage** | Disrupted chat or PDF parsing | Submission prioritizes **Dynamic Forms & `<100ms` Direct Action Cards (no LLM)**; ERP/OCR outages route safely to `WAITING_SOURCE`. |
| **Free-text sensitive PII outside regex scope** | Sensitive notes sent via chat | UI advises against free-text sensitive data and favors structured forms; supports **On-Premise** deployment and adds Vietnamese NER post-Round 1. |
| **University delays live DB access** | Delayed pilot start | Run standalone Shadow Pilot on approved exports or synthetic data before core API integration. |

### 6.3. Team `AgentX Prime` (HUTECH University)
*(Personal contact details omitted per PII minimization and officially registered on the organizer portal).*

| Member | Major | Responsibilities |
|---|---|---|
| **Cao Hữu Nhân** | Information Technology (HUTECH) | **Team Lead · AI & Systems Architect:** Server-Side Orchestration, PDF-to-Policy Copilot, Policy Time-Machine & Policy Studio UI. |
| **Trần Đức Tài** | Software Engineering (HUTECH) | **Backend & Data Security Engineer:** Multi-Tenant, Dynamic Policy Executor, Reversible PII Vault, Two-Layer SHA-256 & QR Lookup. |
| **Trần Tấn Đạt** | Machine Learning & Applications (HUTECH) | **AI/ML Engineer & Domain Specialist (3 years managing HUTECH academic intake):** VNPT SmartReader, VNPT GenAI integration, Round 2 labeled datasets & policy modeling. |

---

## 7. Conclusion

Starting in 2027, as Vietnamese universities operate multiple cohort-scoped regulation versions in parallel under **Circular 56/2026/TT-BGDDT**, **SovGate AI** solves a concrete governance challenge: **converting regulatory PDFs into cited drafts, simulating impact before enactment (`Policy Time-Machine`), and running deterministic pre-checks with human decision accountability** powered by **`VNPT SmartReader`** and **`VNPT GenAI`**. Team **AgentX Prime** is ready for **Round 2 (Dec 30 – Jan 2)** with pre-labeled datasets to benchmark live VNPT AI APIs.

---
**TEAM AGENTX PRIME**  
*SovGate AI — Sovereign Policy Impact & Pre-Check Engine*
