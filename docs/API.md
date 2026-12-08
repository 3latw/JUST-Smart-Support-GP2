# API contracts

The [generated inventory](API-inventory.md) lists every implemented route. All ordinary responses use JSON and status 200 on success. Failures use `{ "error": "message" }`: 400 validation, 401 sign-in required, 403 role denied, 404 missing or inaccessible record, 409 state conflict, 413 payload too large, 415 JSON required, 422 unavailable PDF extraction, 429 rate limit and 503 unavailable mail. Internal errors return a generic 500.

POST bodies must be JSON; the payload limit is 8.2 MB. Sessions use HttpOnly, SameSite=Strict cookies; production enables Secure behind HTTPS. When present, Origin must match Host. Server-side role and record checks apply independently of UI visibility. Inaccessible IDs return 404 to avoid disclosing their existence.

## Roles and scope

- `student`: own tickets, attachments, recommendations and appointments; optional de-identified research contributions.
- `staff`: tickets and appointments assigned to `user.department`; full access to an incident requires access to every linked ticket.
- `admin`: general service oversight, department/staff configuration, public knowledge/FAQ approval, SLA settings and dataset review. Administrators can access all departments, including medical/counseling tickets, attachments, history, appointments and aggregate statistics. Staff remain limited to their assigned department.

Student category confirmation does not override protected routing detected from the text. Transfer to or from protected departments is rejected. Priority is computed on submission; only authorized staff/admin can override it.

## Identity and notifications

| Endpoint | Body / behavior |
|---|---|
| GET `/api/config` | Public app version, categories, priorities, configured departments and model availability/source. Demo mode additionally returns synthetic account shortcuts and their shared demo password; production never returns them. |
| POST `/api/register` | `name,email,universityId,password`; role input ignored. Returns verification requirement and a demo-only code. |
| POST `/api/verify` | `email,code` |
| POST `/api/verification/resend` | `email`; response avoids account enumeration |
| POST `/api/login` | `identifier` or `email`, and `password`; identifier accepts university ID including Arabic digits; sets session cookie |
| GET `/api/me` | `{user}` or null, no password hash |
| POST `/api/logout` | Invalidates current session |
| POST `/api/password/forgot` | `email`; generic response; optional demo code |
| POST `/api/password/reset` | `email,code,password`; invalidates all old sessions |
| GET `/api/notifications` | Own latest 100 notifications |
| POST `/api/notifications/read` | Mark own unread notifications read |
| GET `/api/events` | Authenticated SSE: `ready` and `update`; body contains no ticket content |

## Tickets and intelligence

| Endpoint | Input | Output / rule |
|---|---|---|
| POST `/api/classify` | `text` | `category,department,priority,reason,confidence,reviewRequired,model,mode`; confidence is a transformed score margin, not a calibrated probability |
| POST `/api/tickets` | `title,description`, optional `category,categoryConfirmed,recommendationId,files` | Ticket and metadata. Suggested and final labels stored separately. A sufficiently confident suggested/corrected category routes by mapping; model uncertainty or absence always routes to general review, even after student confirmation. Academic requests route to the Academic department through the category mapping; no additional student selector is used. |
| GET `/api/tickets` | `q,category,priority,status,department,from,to,sort,offset,limit` | Scoped array. Sort: updated/created/priority/oldest. Default 50, maximum 200 per page. ISO date bounds include timestamps; UI converts end date to end of day UTC. |
| GET `/api/ticket?id=…` | Ticket ID | Ticket, assigned department, SLA timestamps, replies, attachments, event history and optional incident |
| POST `/api/assign` | `ticketId,department,reason` | Authorized department transfer with timeline event; former staff immediately lose access including downloads |
| POST `/api/priority` | `ticketId,priority,reason` | Staff/admin only; recomputes deadlines from cycle start using current policy |
| POST `/api/status` | `ticketId,status` | Staff/admin; open/in_progress/closed. Reopening through a staff status change also starts a new SLA cycle. |
| POST `/api/reopen` | `ticketId,reason` | Owner student only, closed tickets only; resets latest-cycle response/resolution timestamps and rating while retaining history |
| POST `/api/reply` | `ticketId,message` | Authorized non-closed ticket; first staff/admin reply timestamps response; student replies do not stop response SLA |
| POST `/api/rate` | `ticketId,rating` | Owner student, closed ticket, integer 1–5 |
| POST `/api/draft` | `ticketId,lang` | Staff-only optional editable reply draft, never automatically sent |
| GET `/api/download?id=…` | Attachment ID | Authorized attachment with Content-Disposition and no-store |
| POST `/api/assistant` | `question`, optional `lang,history,allowCloudChat` | Existing source-grounded conversation; optional external model sharing remains opt-in. The trained ticket classifier is independent. |

Files: at most two PDF, PNG, JPEG or TXT attachments, maximum 3 MB decoded each. File payload is `{name,mime,data}` where data is base64. Signature checks apply to images/PDF.

## Similar requests and incidents

- GET `/api/duplicates?ticketId=…`: staff/admin only; at most 10 authorized non-protected candidates above cosine threshold 0.4, with scores and limited metadata. No automatic linking.
- GET `/api/incidents`: only incidents whose entire membership is accessible.
- POST `/api/incidents`: `title,ticketIds`; 1–100 unique accessible non-protected tickets. Membership is unique per ticket.
- POST `/api/incidents/link`: `incidentId,ticketIds`; requires access to all existing and added members; resolved incidents reject new links.
- POST `/api/incidents/resolve`: `incidentId`; atomically closes active linked tickets and notifies their owners. Repeated resolution is idempotent. If a student later reopens a ticket, the incident remains a historical link and staff follow the new cycle.

## FAQ recommendations

- GET `/api/faqs`: authenticated approved public questions/answers.
- POST `/api/faqs`: admin, `question,answer,source,language,approved:true`; source must be an HTTPS URL on `just.edu.jo` or its subdomains. Admin must check the answer against the source; the server does not automatically certify correctness.
- POST `/api/faqs/delete`: admin, `id`; retires the FAQ rather than removing referenced history.
- POST `/api/recommend`: student, `text`; returns up to three matches above cosine threshold 0.3, each with an owner-bound `recommendationId`. Sensitive topics bypass public recommendations. Query text is not retained in the recommendation table.
- POST `/api/recommend/feedback`: student owner, `recommendationId,resolved:boolean`. Identical feedback is idempotent; conflicting feedback returns 409. A subsequent unresolved ticket can link its recommendation. Analytics count unique recommendation requests with positive feedback, never mere displays.

## Administration and appointments

- POST `/api/staff`: admin, `name,email,password,department`; creates department-scoped verified staff, no arbitrary role escalation.
- POST `/api/departments`: admin, `id,nameAr,nameEn`; unique non-sensitive code, codes use the same department validation. Protected departments are preconfigured and cannot be introduced through this endpoint.
- GET `/api/sla`: staff/admin; POST `/api/sla`: admin, `priority,responseMinutes,resolutionMinutes,reminderPercent`. Response 1–43,200 minutes; resolution at least response, at most 525,600; reminder percent 1–99. Applies to new cycles and subsequent priority changes, preserving existing deadlines.
- GET `/api/analytics`: staff/admin, same date/department/category/priority/status/text filters as tickets. Returns scoped totals, distributions, latest-cycle means, satisfaction, overdue counts, incident-linked count, unique positive recommendation requests, weekly/monthly series and frequent normalized titles. Recommendation-only resolutions belong to General Review and are suppressed by unrelated filters.
- GET `/api/documents`: authenticated source metadata. POST: admin `title,source,approved:true` and `content` or PDF/TXT `file`; POST `/api/documents/delete`: admin `id`.
- GET `/api/audit`: admin, legacy staff/knowledge administrative actions, without private ticket content. Complete ticket events are returned by the authorized ticket endpoint.
- GET `/api/appointments`: scoped appointments; POST: student `department,when,note`; `when` must be future. POST `/api/appointments/status`: accessible staff/admin `id,status` (approved/declined), notifying the owner.

## Research collection

- POST `/api/dataset/contribute`: student, `description,category,priority,department,language,consent:true`; eight general categories only. Rejects obvious emails, long identifiers/phone numbers, credentials and detected sensitive topics. Stores no account/user link. Human review is still essential for names and indirect identifiers.
- GET `/api/dataset`: admin, latest 200 examples including pending/approved/rejected.
- POST `/api/dataset/review`: admin, `id,approved:boolean`, optionally corrected `description,category`, and non-identifying `groupId` when approving. Use the same group for related variants/translations.
- GET `/api/dataset/export`: admin, `{records,csv}` containing approved de-identified rows with `source=student,consent=yes`. CSV spreadsheet formulas are neutralized. Export does not automatically publish or retrain.
