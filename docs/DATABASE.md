# Database dictionary

Generated from `server/db.js` and `server/gp2-schema.js`; regenerate with `npm run docs`. Text timestamps use ISO 8601 UTC; booleans use integers for shared SQLite/PostgreSQL SQL.

## users

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| name | TEXT NOT NULL |
| email | TEXT UNIQUE NOT NULL |
| university_id | TEXT UNIQUE |
| password | TEXT NOT NULL |
| role | TEXT NOT NULL |
| department | TEXT |
| verified | INTEGER NOT NULL DEFAULT 0 |
| created_at | TEXT NOT NULL |

## sessions

| Column | SQL declaration |
|---|---|
| token | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| expires | TEXT NOT NULL |

## codes

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| purpose | TEXT NOT NULL |
| digest | TEXT NOT NULL |
| expires | TEXT NOT NULL |
| attempts | INTEGER NOT NULL DEFAULT 0 |

## tickets

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| title | TEXT NOT NULL |
| description | TEXT NOT NULL |
| category | TEXT NOT NULL |
| priority | TEXT NOT NULL |
| status | TEXT NOT NULL |
| created_at | TEXT NOT NULL |
| updated_at | TEXT NOT NULL |
| rating | INTEGER |

## replies

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| ticket_id | TEXT NOT NULL REFERENCES tickets(id) |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| message | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## attachments

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| ticket_id | TEXT NOT NULL REFERENCES tickets(id) |
| name | TEXT NOT NULL |
| mime | TEXT NOT NULL |
| content | TEXT NOT NULL |

## notifications

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| message | TEXT NOT NULL |
| read_at | TEXT |
| created_at | TEXT NOT NULL |

## documents

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| title | TEXT NOT NULL |
| source | TEXT NOT NULL |
| content | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## appointments

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| department | TEXT NOT NULL |
| requested_at | TEXT NOT NULL |
| status | TEXT NOT NULL |
| note | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## audit

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| actor | TEXT NOT NULL |
| action | TEXT NOT NULL |
| target | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## schema_versions

| Column | SQL declaration |
|---|---|
| version | INTEGER PRIMARY KEY |
| applied_at | TEXT NOT NULL |

## departments

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| name_ar | TEXT NOT NULL |
| name_en | TEXT NOT NULL |
| sensitive | INTEGER NOT NULL DEFAULT 0 |

## dataset_submissions

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| description | TEXT NOT NULL |
| category | TEXT NOT NULL |
| priority | TEXT NOT NULL |
| department | TEXT NOT NULL REFERENCES departments(id) |
| language | TEXT NOT NULL |
| consent | TEXT NOT NULL |
| approved | INTEGER NOT NULL DEFAULT 0 |
| group_id | TEXT |
| created_at | TEXT NOT NULL |

## sla_policies

| Column | SQL declaration |
|---|---|
| priority | TEXT PRIMARY KEY |
| response_minutes | INTEGER NOT NULL |
| resolution_minutes | INTEGER NOT NULL |
| reminder_percent | INTEGER NOT NULL |

## ticket_meta

| Column | SQL declaration |
|---|---|
| ticket_id | TEXT PRIMARY KEY REFERENCES tickets(id) |
| department_id | TEXT NOT NULL REFERENCES departments(id) |
| suggested_category | TEXT |
| suggested_priority | TEXT |
| model | TEXT |
| confidence | REAL |
| review_required | INTEGER NOT NULL DEFAULT 0 |
| due_at | TEXT NOT NULL |
| resolution_due_at | TEXT NOT NULL |
| first_response_at | TEXT |
| closed_at | TEXT |
| cycle_started_at | TEXT NOT NULL |

## ticket_events

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| ticket_id | TEXT NOT NULL REFERENCES tickets(id) |
| actor | TEXT NOT NULL |
| kind | TEXT NOT NULL |
| detail | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## incidents

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| title | TEXT NOT NULL |
| status | TEXT NOT NULL |
| created_by | TEXT NOT NULL REFERENCES users(id) |
| created_at | TEXT NOT NULL |
| resolved_at | TEXT |

## incident_links

| Column | SQL declaration |
|---|---|
| ticket_id | TEXT PRIMARY KEY REFERENCES tickets(id) |
| incident_id | TEXT NOT NULL REFERENCES incidents(id) |
| linked_at | TEXT NOT NULL |

## faqs

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| question | TEXT NOT NULL |
| answer | TEXT NOT NULL |
| source | TEXT NOT NULL |
| language | TEXT NOT NULL |
| approved | INTEGER NOT NULL |
| created_at | TEXT NOT NULL |

## recommendations

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| faq_id | TEXT NOT NULL REFERENCES faqs(id) |
| score | REAL NOT NULL |
| resolved | INTEGER |
| ticket_id | TEXT REFERENCES tickets(id) |
| created_at | TEXT NOT NULL |
| feedback_at | TEXT |
| request_id | TEXT |

## job_events

| Column | SQL declaration |
|---|---|
| event_key | TEXT PRIMARY KEY |
| ticket_id | TEXT NOT NULL REFERENCES tickets(id) |
| kind | TEXT NOT NULL |
| created_at | TEXT NOT NULL |

## mail_outbox

| Column | SQL declaration |
|---|---|
| id | TEXT PRIMARY KEY |
| user_id | TEXT NOT NULL REFERENCES users(id) |
| event_key | TEXT UNIQUE NOT NULL |
| state | TEXT NOT NULL |
| attempts | INTEGER NOT NULL |
| created_at | TEXT NOT NULL |
