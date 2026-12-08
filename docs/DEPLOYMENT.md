# Running, migration and deployment

## Local evaluation

Use Node.js 24+. `npm start` runs the app with local SQLite and synthetic demo accounts; no install, Python process, Ollama model or cloud key is needed. The trained classifier artifact is part of the checkout. On Windows, `Start-JUST.cmd` starts the server and opens the page. Optional local chat can use `OLLAMA_MODEL` or the launcher `--ollama` option; ticket classification does not depend on it.

Default URL is http://127.0.0.1:3000. `HOST` and `PORT` can change the binding. Local SQLite data live in `data/support.sqlite`, excluded from Git.

## Database migration

Startup creates missing tables and applies GP1 → GP2 compatibility changes. It records schema versions in `schema_versions`.

- `course` → `academic`, `account` → `technical`, `schedule` → `scheduling`.
- Priority `normal` → `medium`.
- Existing staff and appointment department aliases map to the new department IDs.
- Each historical ticket receives independent department/SLA metadata and a migration event. The earliest stored staff reply is used as the legacy first-response estimate; old closed time is inferred from `updated_at`. These estimates are explicitly marked in history and do not recreate missing GP1 events.
- Historical student-affairs cases can concern finance/facilities; staff should review and transfer them. No automatic relabeling fabricates that distinction.
- Additive request-group metadata preserves earlier FAQ feedback while supporting distinct recommendation-request counts.

Back up an existing database before first upgrade. For local SQLite, stop the app, then copy the entire `data` directory to a private location outside the checkout. Do not copy a live database and omit its WAL. For PostgreSQL use your normal tested database backup procedure before upgrading.

Rollback means restoring the backed-up database and matching application version together. GP2 category/department changes are not safely undone by dropping new tables. The original GP1 repository is preserved.

## PostgreSQL

```sh
npm ci
```

Set `DATABASE_URL` to a new private PostgreSQL database. The optional `pg` dependency is pinned through `package-lock.json`. Both adapters use parameterized SQL. Transactions use a single checked-out PostgreSQL client and serialize local SQLite operations; failed ticket/incident operations roll back together. CI exercises SQLite and PostgreSQL separately.

## Docker

```sh
docker compose up --build
```

The local demo binds port 3000 to loopback and persists SQLite in a named volume. The image includes Poppler for PDF extraction and the trained JSON model. Training is performed outside the runtime image. Never expose the demo publicly.

## Production configuration

Use a fresh database without demo accounts. Set `NODE_ENV=production`, `DEMO_MODE=false`, `COOKIE_SECURE=true`, and initial `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Configure the institution's approved email domain through `UNIVERSITY_DOMAIN` after confirming it. Keep secrets in deployment environment configuration, never Git or tickets.

Serve behind HTTPS and forward the original Host correctly so origin checks work. Set `RESEND_API_KEY` and `EMAIL_FROM` for verification, recovery and update emails. The app uses only generic email notifications; private ticket content remains in the portal. Verify sender/domain configuration and real delivery before admitting users.

An admin must configure the actual authorized departments and create their staff. Academic tickets use the category-to-department mapping without an additional student field. Administrators can access every department, including medical and counseling; staff remain limited to their assigned department. Demo FAQ seeds are loaded only in demo mode; production admins add and approve their official public content.

Run one application instance with its periodic scheduler for this GP2 prototype. SLA scans run at startup and every minute, consider first human response and resolution separately, and write unique durable job keys to prevent repeated in-system reminders/escalations after restart. Overdue tickets from every department escalate to administrators. Reminder recipients include administrators and the currently assigned department staff. Agree a staffed supervisory workflow for these departments before real intake.

The email outbox retries pending generic notifications up to five times. Inspect `mail_outbox` for exhausted attempts and verify provider delivery; a provider delivery followed by a process crash before marking `sent` may result in a repeated email. This prototype does not claim exactly-once external mail delivery or a distributed scheduler across replicas.

SLA policy edits apply to new tickets, reopen cycles and subsequent priority adjustments. Existing stored deadlines do not silently change. Initial values are demonstration policies, not university commitments: critical response 30 minutes, high 120, medium 480, low 1,440; resolution limits 240/1,440/2,880/10,080 minutes. The reminder fraction starts at 80%.

## Data and content before field use

Collect consented non-identifying student examples through the research form, review them and evaluate the classifier independently. Do not train on private tickets automatically. Keep raw examples and production backups private. Confirm attachment moderation/scanning, retention/backup policy, authorized staff and real university operational procedures with the project supervisor. The application provides no diagnosis or automated emergency triage.

The supplied configuration and tests establish a runnable GP2 prototype. Institutional approval, real student research, mail sender configuration and production operating policy are external work, not results the software can manufacture.
