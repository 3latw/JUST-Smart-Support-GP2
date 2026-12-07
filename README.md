# Smart University Helpdesk System with Intelligent Ticket Management and Automated Student Support

JUST Smart Support — Graduation Project II. Independent student project, not an official university service.

## Current status

Working GP1 application imported from [3latw/JUST-Smart-Support](https://github.com/3latw/JUST-Smart-Support), commit `e83ae9f85670a29582b5cd24b53cfcd9111b463c`, with a proposed GP2 capability map based on the supervisor's feedback.

**GP2 extensions are proposed, not implemented yet.** The imported classifier uses keywords with optional Ollama support; it is not a trained TF-IDF classifier. No collected student dataset or experimental ML results are included yet.

- [GP2 capability map and acceptance criteria — Arabic](spec/capability-map.md)
- [Requirements audit against the imported source](docs/GP2-requirements-audit.md)
- [Original application setup and configuration](docs/GP1-baseline-readme.md)

## Run locally

Requires Node.js 24+. SQLite demo mode needs no package installation.

```sh
npm start
```

Open http://127.0.0.1:3000. Demo accounts: `student@demo.test`, `admin@demo.test`, `medical@demo.test`, `counseling@demo.test`. Demo password: `DemoPass123!`. Use synthetic information in this local demo.

```sh
npm run check
```

Baseline check on 7 December 2026: 33 tests passed, none failed, one PDF extraction test skipped because Poppler was not installed. PostgreSQL, Docker, browser smoke tests and live email/model services were not exercised in that local check.

## Existing application

Arabic/English interfaces, registration and verification, sessions, department-scoped staff, tickets and conversations, attachments, in-system notifications, optional email, document retrieval, appointments and basic analytics. Permissions currently use ticket categories; GP2 proposes separating departments from categories.

## GP2 direction

Bilingual dataset; reproducible TF-IDF comparison with Naive Bayes, Logistic Regression and SVM; automatic category suggestions; four priority levels; department routing; duplicate detection and shared incidents; approved FAQ recommendations with student feedback; scheduled escalation; expanded analytics; consistent schema, ER and API documentation.

Real student contributions require informed permission and removal of personal/confidential information. Synthetic records must be labeled. Dataset size alone does not establish model quality; held-out evaluation and provenance are required.

The original repository remains the GP1 reference. GP2 development belongs here.
