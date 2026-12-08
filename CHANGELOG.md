# Changelog

## Unreleased — 2026-12-08

- Added Arabic/English greetings, pleasantries and farewells without creating tickets; mixed greetings retain the real question and original code/text.
- Expanded student-life coverage with 30 more explanations and service routes, 13 academic destinations, 14 department links and 33 public Computer Science professional staff contacts. Unknown staff details and live availability require official confirmation.
- Generated a 313-question Arabic/English bank with a full-pipeline coverage check, plus independent checks for campus questions, sensitive history and staff boundaries.
- Expanded the assistant with 23 reviewed bilingual university topics and traceable source links, Arabic/English paraphrase matching, conservative spelling tolerance and short link follow-ups. Reliable approved documents supersede bundled summaries. Live seat counts and private records require the official service.
- Added generated university source inventory, maintenance notes and regression checks for grounded answers and unrelated queries.
- Removed the student academic-department selector and optional deadline field from the UI and request/classification code. Academic tickets route through the normal category mapping; urgency comes from the description. Administrative SLA deadlines remain.
- Administrators now see all departments, including medical/counseling tickets, downloads, history, statistics and appointments. Employees remain department-scoped.
- Added independent demo employee accounts for every default department and login shortcuts under Demo accounts, available only in demo mode.

## 2.0.0 — 2026-12-07

### Added

- Trained and compared three TF-IDF classifiers, portable local SVM inference, bilingual synthetic development corpus and measured evaluation figures.
- Four priority levels, department routing, independent assignment, history, staff overrides and student reopening.
- Human-reviewed duplicate/incident workflows, official FAQ recommendations and recorded solution outcomes.
- Persistent SLA reminders/escalation and generic email outbox; scoped operational charts and filters.
- Voluntary non-identifying student research collection, administrator review/export and academic department configuration.
- Implementation-aligned database dictionary, ER diagram, API contracts, drift checks and expanded regression tests.

### Changed

- GP2 categories separate finance and facilities; legacy aliases migrate to new categories. Priority `normal` becomes `medium`.
- Staff access follows assigned department, including downloads. Protected text cannot be routed to general access by a conflicting category selection.
- Local launcher works with the included trained model without requiring Ollama. Docker includes the model artifact.

### Limits

- Committed data are synthetic; actual student collection and independent evaluation remain field work.
- Production deployment, institutional policy and real email credentials require team configuration and verification.
