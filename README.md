# Smart University Helpdesk System with Intelligent Ticket Management and Automated Student Support

JUST Smart Support GP2 is an independent student project for Jordan University of Science and Technology. It is not an official university service.

## Run the application

Install Node.js 24 or newer, then run:

```sh
npm start
```

Open http://127.0.0.1:3000. On Windows you can also double-click `Start-JUST.cmd`. **Python, Ollama and API keys are not required to run the delivered trained classifier.** SQLite demo mode requires no npm package installation.

Demo accounts: `student@demo.test`, `admin@demo.test`, `medical@demo.test`, `counseling@demo.test`. Password: `DemoPass123!`. These accounts contain synthetic data; never use them for real deployment. Every default department has its own demo employee account under Demo accounts. Admins can also create independent accounts for additional employees and configure support departments through the UI.

See [all demo employee accounts](docs/DEMO-ACCOUNTS.md). Click a shortcut under **Demo accounts / حسابات العرض التجريبي** to fill the sign-in form. Administrators see all requests; each employee account sees its own department.

## Implemented GP2 functionality

- Eight general categories plus medical/counseling handling, with administrator visibility across all departments.
- Three trained TF-IDF classifier candidates, measured comparison, selected linear SVM integrated into Node.js, and human review on uncertainty or model absence.
- Automatic category suggestion with student confirmation/correction, four rule-based priorities with reasons, audited staff priority override, and department routing.
- Departments independent of categories, staff-scoped access, academic department configuration, reassignment with reason, owner reopening and a complete GP2 event timeline.
- Attachments, authenticated downloads, conversations, SSE notifications, optional email with a persisted delivery queue, searching, sorting and paginated filtering.
- TF-IDF/cosine duplicate suggestions, human-reviewed incident linking, incident-wide closure and student notifications.
- Official-source FAQ management, pre-submission solutions, owner-bound outcome feedback and distinct request-level resolution counts.
- Reviewed university answers with bilingual concepts, spelling tolerance and source links for E-learning, course schedules, complaints, library and campus services. See [knowledge coverage and limits](docs/UNIVERSITY-KNOWLEDGE.md) and the [source inventory](docs/UNIVERSITY-SOURCES.md). Live seats and private student records are not bundled.
- Arabic/English greetings and natural social replies, 53 university/student-life topics, academic directories and a [313-question example bank](docs/CAMPUS-QUESTION-BANK.md). Public staff records identify Computer Science professional contacts; other staff details use the official faculty/department directories.
- Priority-based response/resolution deadlines, reminders and escalation from a periodic backend task with durable deduplication.
- Scoped dashboard charts for departments/categories/priorities/status, weekly/monthly trends, latest-cycle response/resolution means, overdue requests, satisfaction, linked duplicates and successful recommendations.
- Optional student research contributions, administrator de-identification/review and CSV export for training.
- Arabic/English responsive interfaces, source-generated database dictionary, ER diagram, API inventory and automated documentation drift checks.

## Tests and experiments

```sh
npm run check
npm run test:gp2
npm run docs
```

Local automated verification and browser observations are recorded in [VERIFICATION.md](docs/VERIFICATION.md). The PDF test needs Poppler. PostgreSQL and Docker have CI jobs; local availability and actual execution are distinguished in the verification record.

The committed corpus is **960 synthetic bilingual examples, zero actual student records**. SVM was selected using validation Macro-F1; held-out synthetic accuracy is 0.8906 and Macro-F1 is 0.8883. These are measured development results, not a claim of real student performance. [Dataset collection and experiment instructions](ml/README.md) explain how to collect and evaluate actual contributions.

## Documentation

- [GP2 implementation report and supervisor requirement mapping](docs/GP2-REPORT.md)
- [API contracts](docs/API.md) and [generated route inventory](docs/API-inventory.md)
- [Database dictionary](docs/DATABASE.md) and [generated ER diagram](docs/ER.md)
- [Deployment and migration](docs/DEPLOYMENT.md)
- [Classifier comparison and full metrics](ml/artifacts/comparison.md)
- [Original baseline setup](docs/GP1-baseline-readme.md), retained for historical reference; GP2 instructions here take precedence.

## Important limits

Actual student examples, supervisor agreement on research/operational policy, final official department names and deployment email credentials must come from the team. The original GP1 report/ER/API files were not supplied; this repository provides implementation-aligned replacements and a reconciliation guide, rather than claiming to have edited unseen files.

Use a fresh private production database, approved university content and HTTPS before real deployment. The application makes no medical diagnosis or autonomous emergency decision. Protect student data and keep the training corpus separate from private ticket contents.

## Source

Based on [3latw/JUST-Smart-Support](https://github.com/3latw/JUST-Smart-Support), GP1 commit `e83ae9f85670a29582b5cd24b53cfcd9111b463c`. GP2 development belongs in `3latw/JUST-Smart-Support-GP2`.
