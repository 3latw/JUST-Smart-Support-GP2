# Verification record

Date: 7 December 2026. Runtime: Windows, Node.js `v24.14.1`, Python 3.12. Results below distinguish executed checks from configured CI checks.

## Automated application checks

`npm run check` passed with 41 tests reported: **40 passed, 0 failed, 1 skipped**. The skipped inherited PDF extraction test reports `Poppler not installed`. JavaScript syntax checks and generated database/ER/API drift checks also passed: 22 table definitions, 51 registered API routes.

Coverage includes existing account verification/login/reset, ownership and department boundaries, attachments/downloads, conversations/status/ratings, knowledge, appointments, SSE and assistant fallbacks, plus:

- GP1 category/priority/staff migration, preserved records and idempotent startup.
- Portable Node classifier prediction and score-margin parity with held-out scikit-learn fixtures.
- Immediate exam priority, routine inquiry priority and protected human referral rules.
- Independent assignment, transfer reasons, loss of previous-department access and attachment denial after transfer.
- Staff priority changes; owner reopening with history and a fresh response cycle.
- Protected text remaining private even with a conflicting student-selected general category.
- Cosine candidates restricted to authorized staff; atomic incident linking/resolution.
- FAQ ownership and idempotent feedback; invalid recommendation reference rolling back ticket creation.
- Deadline reminders, escalation deduplication across actual app restart, student replies not stopping response SLA, and protected escalation not notifying general admins.
- Academic department configuration/routing and department-scoped appointment decisions.
- Research contribution validation, lack of user link, admin review and approved CSV export.
- JSON null bodies producing 400 instead of a TypeError.

A targeted security mutation removed the protected-category precedence rule. The workflow test failed on the expected `mental_health` vs `it` mismatch. The source was restored immediately. This verifies that the privacy regression test detects the omitted guard rather than merely executing it.

## ML experiment and data checks

Three Python pipeline tests passed: disjoint scenario groups across splits with all categories represented; refusal of student data lacking permission or containing identifiers; refusal of duplicates assigned to different groups.

The actual experiment trained Multinomial NB, Logistic Regression and linear SVM on 960 synthetic bilingual records. Validation Macro-F1 selected SVM. Held-out accuracy: 0.8906; Macro-F1: 0.8883. Full precision/recall/F1 and confusion matrices are committed in `ml/artifacts/evaluation.json`. Figures were generated from those measured values and visually inspected. **No real student benchmark has been run.**

The final training command was rerun after normalizing input hashes for cross-platform line endings; it reproduced the selected model and recorded scores. Dataset partitions have 576/192/192 records and disjoint scenario groups.

## Browser observations

Executed in a real local browser against http://127.0.0.1:3000:

- Student login; Arabic description triggered category/priority suggestion.
- Approved official-source FAQ appeared before ticket creation; choosing unresolved retained the description and allowed submission after confirmation.
- Student ticket appeared with assigned department and status.
- Admin login; dashboard displayed distributions, trends, counts and measured first-response time.
- English language switch; admin ticket details, reply submission and recorded reply.
- Staff status closure, student-visible closed state, owner reopen, and the resulting open state.
- Deadline settings, incident screen navigation, research review screen and voluntary contribution form rendered.
- A phone-sized viewport was visually inspected; document scroll width equaled its client width, with no horizontal overflow on the observed dashboard. Temporary viewport override was reset.
- Captured browser error/warning logs were empty for these flows.

These observations are a focused smoke check, not a full screen-reader/contrast/performance certification or exhaustive browser compatibility matrix.

## Packaging and external checks

- `node server/start-local.js --no-browser` recognized the running GP2 application and completed without contacting Ollama.
- `npm audit --omit=dev --audit-level=high`: **0 vulnerabilities** reported against the generated lockfile.
- API inventory and ER/database dictionary are generated from source; `--check` detects mismatches.
- Docker image configuration now copies the trained model; the local Docker daemon was unavailable, so no local Docker build/start was completed.
- PostgreSQL/Poppler/Docker CI jobs and an ML retraining/parity job are configured. This record does **not** claim those remote jobs ran.
- Live email delivery and live optional Ollama/OpenAI calls were not exercised with real credentials. In-app notification behavior was tested.
- The original GP1 report, ER and API document were not provided. Implementation-aligned replacement documentation is included; unseen originals were not edited.

Before institutional deployment, collect/review actual student examples, confirm authorized departments and operating policy, configure real email delivery, and run the deployment environment's checks. These are explicit external dependencies rather than fabricated completion evidence.

## User-requested update — 8 December 2026

The user explicitly changed the access policy: administrators now access all departments, including medical/counseling tickets, attachments, history, appointments and statistics. The earlier 7 December statement about excluding general admins is historical and superseded. Staff are still restricted to their assigned department; student ownership remains enforced.

The academic department selector and student-provided deadline were removed from both the form and ticket/classification logic. Academic requests use the category mapping; urgency comes from the description. Existing administrative SLA processing is retained.

Latest local check: 43 tests reported, 42 passed, none failed, one inherited PDF test skipped for missing Poppler. Three ML pipeline tests passed. New integration tests log in all ten independent department demo employee accounts, validate each role/department, verify admin access to medical attachments/history/appointments/statistics, verify staff isolation, and confirm production neither creates nor exposes demo accounts.

A real browser check confirmed the request form contains only title, description, category, confirmation and files. All twelve demo shortcuts appeared, and the Finance staff shortcut successfully signed into its own department dashboard. Browser error/warning logs were empty. No real student or staff credentials are included in the demo list.

## University knowledge update — 8 December 2026

`npm run check` passed with 46 tests reported: 45 passed, none failed and one existing PDF extraction test skipped locally because Poppler is absent. New checks cover 21 different Arabic/English source-backed questions, spelling variants, a short link follow-up, an approved policy update taking precedence and unrelated questions not selecting a university topic.

The main university homepage, official complaints portal, Course Schedule filters and result columns, IT Help/Services and library FAQ were inspected in a normal browser. E-learning, its current platform and the support guide were also read. The generated [source inventory](UNIVERSITY-SOURCES.md) documents the 23 reviewed topics. This is a bounded knowledge expansion, not an exhaustive crawl, live schedule connection or university-wide measured answer accuracy.

After restarting the local server, a browser smoke check verified a student asking for the Moodle app address, submitting a suggestion, and current seats. Responses displayed the corresponding official links and source controls. The seat question explicitly stated that live counts could not be confirmed.

## Conversation and campus expansion — 8 December 2026

`npm run check` passed with 82 tests reported: 81 passed, none failed, one inherited Poppler-dependent PDF extraction test skipped locally. This includes a coverage check exercising all 313 generated question-bank examples through the actual answer pipeline; it is not an independent accuracy benchmark. Separate tests cover 28 additional campus questions, natural greetings, mixed greeting/questions, preservation of case-sensitive code, unknown/private staff details, sensitive history and medical/complaint routing boundaries.

The public Academics directory, the expanded Engineering and Computer/IT department menus, Computer Science Academic Staff, the Arabic Students services page and the regulations index were inspected. The grading-system page exposed an embedded document that was not read; explanations therefore use general weighted-average principles and link to official rules without asserting university-specific scales or thresholds. Thirty student-life explanations and routes were added, alongside 13 academic destinations, 14 department links and 33 public Computer Science professional identities. Staff records do not include private numbers, offices, office hours or live assignments.

A final real-browser check confirmed the greeting reply has no suggested-department or ticket controls, a greeting followed by a project-supervisor question answers both parts, the IT department list links to six departments, and a named Computer Science instructor returns the published professional email and official portfolio. Browser warning/error logs for the final observed flow were empty.
