# Graduation Project II — Implementation Report

## Project title

**Smart University Helpdesk System with Intelligent Ticket Management and Automated Student Support**

Independent student prototype for Jordan University of Science and Technology. This document describes the implemented GP2 code and its measured development experiments; it is not a claim of institutional adoption or a completed field study.

## Problem and contribution

The GP1 application handled accounts, tickets and messages. GP2 introduces a reproducible classical NLP experiment and operational automation: category suggestions, urgency rules, routing, similarity-based incident management, approved solution retrieval, persistent SLA processing and scoped service analytics. Human confirmation remains part of category correction, incident linking, FAQ approval and sensitive requests.

The code separates issue category from responsible department. This is necessary because a ticket can move between service teams without changing its original issue classification, and access must follow the currently assigned department. The application records who changed assignment/priority/status and why, preserving owner conversations and attachments when a ticket is reopened.

## Architecture

```mermaid
flowchart LR
    Student[Student Arabic / English UI] --> HTTP[Authenticated Node.js HTTP API]
    Staff[Department staff / General admin UI] --> HTTP
    HTTP --> Core[Ticket service and authorization]
    HTTP --> NLP[Portable TF-IDF classifier and urgency rules]
    HTTP --> Similarity[TF-IDF cosine: duplicates and FAQ]
    HTTP --> Corpus[Reviewed research contributions]
    Core --> DB[(SQLite / PostgreSQL)]
    Similarity --> DB
    Corpus --> DB
    Jobs[Periodic SLA and mail outbox task] --> DB
    Jobs --> Email[Optional generic transactional email]
    Train[Offline grouped Python experiment] --> Artifact[Trained JSON weights]
    Artifact --> NLP
```

Runtime classification executes locally in Node.js with the same normalization and linear model parameters as the Python experiment. Optional Ollama/OpenAI conversation features from GP1 remain separate from the ticket classifier. The delivered application works without either service.

Source ownership:

| Component | Source |
|---|---|
| Authentication, static files, messages/download plumbing | `server/app.js`, `server/security.js` |
| Shared SQL adapters and transactional execution | `server/db.js` |
| Department/ticket workflows and event history | `server/ticket-service.js` |
| Incidents, recommendations, analytics, scheduler | `server/gp2.js` |
| Text features, model inference, priority and similarity | `server/intelligence.js` |
| Schema initialization/migration | `server/gp2-schema.js` |
| Reviewed non-identifying dataset collection | `server/dataset.js` |
| Bilingual UI and operational screens | `public/app.js`, `public/gp2-ui.js` |
| Dataset generation, experiments and figures | `ml/` |

## Dataset and experiment design

The committed development corpus contains 960 **synthetic** records: 120 per general category, 480 Arabic and 480 English. It is generated from 160 bilingual scenario groups, each with related wording variants. The eight categories are registration, academic, technical, financial, scheduling, student affairs, facilities/services and general inquiries. Every row contains description, category, priority, department and language, plus provenance, permission and group ID.

**Actual student records in the committed corpus: zero.** The app provides a voluntary student contribution form and an admin review/export process. Real contributions are not silently harvested from tickets and are not automatically published. A later field study must report actual respondent counts, permissions, annotation agreement and an independent student evaluation.

Preprocessing uses Unicode NFKC, Arabic diacritic and tatweel removal, Alef/Ya normalization, lowercase conversion and punctuation/whitespace normalization. Character 3–5 gram TF-IDF supports dialect spelling variation and both languages without depending on a particular Arabic tokenizer. Sublinear TF and L2 normalization are applied; vocabulary is limited to 12,000 features.

Each category's scenario groups are split with seed 42 into 60% train, 20% validation and 20% test: 576/192/192 records. All translations and variants of a group remain together. TF-IDF is fit on the training split only. Models are compared using validation Macro-F1; final test results do not select the winner. No retraining on test examples occurs after evaluation.

| Classifier | Validation accuracy | Validation Macro-F1 | Held-out accuracy | Held-out Macro-F1 |
|---|---:|---:|---:|---:|
| Multinomial Naive Bayes | 0.8385 | 0.8392 | 0.8802 | 0.8773 |
| Logistic Regression | 0.8802 | 0.8799 | 0.8906 | 0.8882 |
| Linear SVM | 0.9010 | 0.9011 | 0.8906 | 0.8883 |

Linear SVM is selected by validation Macro-F1. Full per-class precision, recall and F1, all confusion matrices, split metadata and the threshold-selection table are stored in [evaluation.json](../ml/artifacts/evaluation.json).

![Measured model comparison](../ml/artifacts/model-comparison.png)

![Held-out confusion matrices](../ml/artifacts/confusion-matrices.png)

The matrix shows meaningful errors rather than a fabricated perfect score. Technical examples have weaker recall and can overlap with other university service wording; real student data are needed to assess whether this persists. Repetitions within a synthetic scenario are not independent observations. Grouping reduces direct leakage but does not prove real-world generalization.

Confidence is a transformed top-two score margin, not a calibrated probability. A validation-selected threshold targets accepted-label accuracy while maximizing coverage. Low confidence or unknown vocabulary goes to human review. Student confirmation/correction is stored separately from the model suggestion. Sensitive routing rules take precedence over a conflicting student-selected public category.

## Operational behavior

Priority rules distinguish immediate examination/deadline problems, urgent work, normal support and routine inquiries using `critical/high/medium/low`. Staff can override a priority with a reason, producing an event and recalculated deadlines. Default SLA values are demonstration settings and can be configured by admins.

Routing uses category mappings to Admission/Registration, IT, Finance, Scheduling, Student Affairs, Facilities and General Review. Academic requests use the Academic department mapping; low-confidence classifications stay with General Review. No separate academic department selector or student deadline field is used. Reassignment changes permissions immediately; all APIs and downloads recheck the current assignment.

Duplicate candidates use character TF-IDF and cosine similarity (initial threshold 0.4). Only staff-visible non-protected tickets are compared. Staff create or extend a shared incident after reviewing candidates. Resolving an incident atomically closes its active members and notifies owners. Repeated resolution is safe; no student can see another student's request through similarity results.

FAQ recommendations compare the student's text with approved public questions (initial threshold 0.3), display source-backed answers and request resolved/unresolved feedback. A resolved outcome avoids a new ticket. An unresolved answer can be linked to the submitted ticket. Displaying an answer alone does not count as success. The demo includes eight bilingual starter answers checked against public IT/account and e-learning sources; production requires staff-approved content.

The scheduler scans stored timestamps at startup and every minute. It separately tracks first staff response and latest-cycle resolution. Durable unique job keys prevent repeated in-app reminders/escalations after restart. Escalation from every department targets administrators; staff access remains limited to their department. Generic email notifications use a persisted retry queue; external mail delivery is not claimed to be exactly once.

The dashboard filters by date, department, category, priority, status and query, and displays totals, distributions, overdue counts, satisfaction, incident-linked ticket counts, successful unique recommendation requests, weekly/monthly trends, frequent normalized titles and mean response/resolution minutes. Time means concern the latest service cycle; past cycles remain in event history. Recommendation-only resolutions are attributed to General Review and are not exposed to unrelated department staff.

## Supervisor requirement traceability

| Requirement | Implemented evidence | Remaining external dependency |
|---|---|---|
| Existing system improvements | Independent departments, scoped staff, reassignment, event history, attachments, notifications, reopening, bilingual UI and filters | Actual authorized university teams and operating policy |
| Dataset collection | 960 labeled synthetic examples, collection UI, consent/provenance columns, admin review/export | Voluntary real student contributions and supervisor-agreed protocol |
| Automatic classification | TF-IDF NB/LR/SVM experiment, real metrics and integrated selected model | Independent real student evaluation |
| Priority detection | Four levels, urgency/deadline/exam rules, audited staff adjustment | Approved priority/SLA operating policy |
| Routing | Mapping rules, uncertainty review, automatic academic routing | Final department names and staffed ownership |
| Duplicate detection | TF-IDF/cosine, reviewable candidates, incidents and notifications | Validate thresholds on real examples |
| Solution recommendation | Approved FAQ database, pre-ticket suggestions, persisted outcome feedback | Continued official-source review and production FAQ approval |
| Escalation | Stored deadlines, startup/periodic scan, reminders, escalation, restart deduplication | Staffed supervisory response, real mail setup |
| Dashboard | Scoped charts, timing/satisfaction/overdue/duplicate/solution metrics and trends | Field data to interpret service performance |
| Report consistency | Source-generated dictionary, ER and route inventory with drift checks; explicit API contracts | Original GP1 report files to reconcile wording and figures |

## Database and API alignment

Use [DATABASE.md](DATABASE.md), [ER.md](ER.md), [API.md](API.md) and [API-inventory.md](API-inventory.md) as the implementation-aligned references. They distinguish actual foreign keys from application-validated legacy fields. `npm run check` detects schema/inventory drift. The GP1 report, ER diagram and API document referred to by the supervisor were not supplied, so this report does not claim to have edited them.

## Verification and limitations

See [VERIFICATION.md](VERIFICATION.md) for executed tests, browser observations and unexecuted environment checks. Tests include migration, permissions after transfer, protected routing, ownership, rollback, model parity, shared incidents, SLA restart behavior and research data review. The software is a runnable GP2 prototype. Institutional deployment approval, real data collection and external service credentials remain explicit team responsibilities.

Public starter sources checked on 7 December 2026: [IT help](https://www.just.edu.jo/ar/Centers/cic/Pages/Help.aspx), [accounts and password services](https://www.just.edu.jo/ar/Centers/cic/Pages/category-services.aspx?CID=1), [official e-learning sign-in guide](https://elearn.just.edu.jo/help/elearning.pdf). Answers are summarized, retain source links and avoid hard-coded university dates or invented policy.
