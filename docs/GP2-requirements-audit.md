# GP2 requirements audit — historical baseline

> This audit records the gaps before implementation. For the delivered behavior and remaining field work, read [GP2-REPORT.md](GP2-REPORT.md).

Date: 7 December 2026. Baseline: `3latw/JUST-Smart-Support@e83ae9f85670a29582b5cd24b53cfcd9111b463c`.

Source inspection plus local automated baseline check. Proposed work is not implemented. The supervisor's feedback was supplied; the full GP1 report, ER diagram and API specification were not.

| Supervisor requirement | Imported evidence | GP2 gap |
|---|---|---|
| Departments and permissions | `server/security.js` scopes staff by ticket category and hides medical/counseling from general admins; isolation tests exist | Independent department entity, assignment and reassignment |
| Communication, files, notifications | Replies, validated attachments, authorized downloads, SSE and optional email in `server/app.js` | Preserve behavior and extend notification events; actual email requires configuration and verification |
| Complete history | Replies and limited audit records; audit API exposes staff/knowledge actions only | Per-ticket timeline of assignment, priority, status, reopen and escalation |
| Search, sort, filter | Client title/category search, status filter, updated-time ordering | Explicit sort controls and scoped department, category, priority and date filters |
| Reopen | Staff can set closed back to open; students can rate but cannot reopen | Student-owned reopen with reason and preserved history |
| Arabic/English, security/privacy | Bilingual client, password hashing, sessions, origin checks, validation and access checks | Extend regression checks to new routes, incidents, escalation and aggregate statistics; this is not a complete security certification |
| Bilingual dataset | No labeled training dataset or evaluation pipeline found | 800–1,200 records, provenance, actual student contributions, cleaning and reproducible grouped splits |
| TF-IDF + NB/LR/SVM | `server/ai.js` uses keyword hits and optional Ollama | Actual training, classifier comparison, metrics, confusion matrices and selected-model integration |
| Student category correction | Suggestion button fills editable fields | Persist suggestion and final selection separately |
| Four priorities | API/client accept low, normal, high; basic urgency keywords | Critical/high/medium/low, migration, explanations and audited staff override |
| Routing | Category doubles as department | Mapping rules, confidence fallback and academic-department context |
| Duplicates and incidents | No incident schema or linking workflow found | Scoped cosine-similarity suggestions, human linking, resolution and notifications |
| Solution recommendation | Existing retrieval, bundled guidance and conversational resolved acknowledgement | Approved FAQ records, pre-ticket recommendation and persisted outcome feedback |
| Escalation | No SLA deadlines or periodic escalation task in `server/index.js` / `server/app.js` | Configurable policy, durable reminders/escalation and restart-safe scheduler |
| Dashboard | Total, category/status counts, high-priority count, average rating and basic insight in `/api/analytics` | Department/priority distribution, response/resolution times, overdue/duplicates/recommendation outcomes, trends, charts and filters |
| Schema/ER/API/report consistency | Schema in `server/db.js`, routes in `server/app.js`; separate report artifacts absent | Generate matching docs and reconcile the original report when provided |

## Taxonomy migration to review

Required general categories: registration, academic, technical, financial, scheduling, student affairs, facilities/services and general inquiries.

Current categories: registration, course, account, schedule, student_affairs, medical, mental_health and general. Proposed mappings include course → academic, account → technical, schedule → scheduling. Historical student-affairs tickets may concern fees or facilities, so require a documented review path. Medical/counseling data retain protected handling and are excluded from the public dataset and general incident suggestions.

## Baseline verification

Executed `npm run check` on Node.js `v24.14.1`:

- 34 tests reported: 33 passed, 0 failed, 1 skipped.
- PDF extraction skipped because `Poppler not installed`; its existing skip condition is unchanged.
- Tests cover passwords, bilingual suggestions, assistant behavior, registration/verification, role restrictions, student ID login, ownership/isolation, attachments, replies/status/ratings, documents, appointments, reset and SSE.
- Browser smoke testing, PostgreSQL, Docker, real email and live external model calls were not run.
- No test was removed or weakened.

## Transfer scope

Runtime source, assets, tests, environment example and workflow configuration are imported unchanged. GP2 retains its own initial Git history. Attribution is recorded here and in README; runtime data and local secrets are excluded.

Review the [capability map](../spec/capability-map.md) before GP2 implementation. This audit does not claim GP2 completion or supervisor approval.
