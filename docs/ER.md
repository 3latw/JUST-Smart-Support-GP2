# Entity relationship diagram

Generated from actual declared foreign keys. `users.department` is a legacy text field validated by application code, not a database foreign key. Event actor can be a user ID or `system`.

```mermaid
erDiagram
    users {
        TEXT id PK
        TEXT name
        TEXT email
        TEXT university_id
        TEXT password
        TEXT role
        TEXT department
        INTEGER verified
        TEXT created_at
    }
    sessions {
        TEXT token PK
        TEXT user_id FK
        TEXT expires
    }
    codes {
        TEXT id PK
        TEXT user_id FK
        TEXT purpose
        TEXT digest
        TEXT expires
        INTEGER attempts
    }
    tickets {
        TEXT id PK
        TEXT user_id FK
        TEXT title
        TEXT description
        TEXT category
        TEXT priority
        TEXT status
        TEXT created_at
        TEXT updated_at
        INTEGER rating
    }
    replies {
        TEXT id PK
        TEXT ticket_id FK
        TEXT user_id FK
        TEXT message
        TEXT created_at
    }
    attachments {
        TEXT id PK
        TEXT ticket_id FK
        TEXT name
        TEXT mime
        TEXT content
    }
    notifications {
        TEXT id PK
        TEXT user_id FK
        TEXT message
        TEXT read_at
        TEXT created_at
    }
    documents {
        TEXT id PK
        TEXT title
        TEXT source
        TEXT content
        TEXT created_at
    }
    appointments {
        TEXT id PK
        TEXT user_id FK
        TEXT department
        TEXT requested_at
        TEXT status
        TEXT note
        TEXT created_at
    }
    audit {
        TEXT id PK
        TEXT actor
        TEXT action
        TEXT target
        TEXT created_at
    }
    schema_versions {
        INTEGER version PK
        TEXT applied_at
    }
    departments {
        TEXT id PK
        TEXT name_ar
        TEXT name_en
        INTEGER sensitive
    }
    dataset_submissions {
        TEXT id PK
        TEXT description
        TEXT category
        TEXT priority
        TEXT department FK
        TEXT language
        TEXT consent
        INTEGER approved
        TEXT group_id
        TEXT created_at
    }
    sla_policies {
        TEXT priority PK
        INTEGER response_minutes
        INTEGER resolution_minutes
        INTEGER reminder_percent
    }
    ticket_meta {
        TEXT ticket_id PK
        TEXT department_id FK
        TEXT suggested_category
        TEXT suggested_priority
        TEXT model
        REAL confidence
        INTEGER review_required
        TEXT due_at
        TEXT resolution_due_at
        TEXT first_response_at
        TEXT closed_at
        TEXT cycle_started_at
    }
    ticket_events {
        TEXT id PK
        TEXT ticket_id FK
        TEXT actor
        TEXT kind
        TEXT detail
        TEXT created_at
    }
    incidents {
        TEXT id PK
        TEXT title
        TEXT status
        TEXT created_by FK
        TEXT created_at
        TEXT resolved_at
    }
    incident_links {
        TEXT ticket_id PK
        TEXT incident_id FK
        TEXT linked_at
    }
    faqs {
        TEXT id PK
        TEXT question
        TEXT answer
        TEXT source
        TEXT language
        INTEGER approved
        TEXT created_at
    }
    recommendations {
        TEXT id PK
        TEXT user_id FK
        TEXT faq_id FK
        REAL score
        INTEGER resolved
        TEXT ticket_id FK
        TEXT created_at
        TEXT feedback_at
        TEXT request_id
    }
    job_events {
        TEXT event_key PK
        TEXT ticket_id FK
        TEXT kind
        TEXT created_at
    }
    mail_outbox {
        TEXT id PK
        TEXT user_id FK
        TEXT event_key
        TEXT state
        INTEGER attempts
        TEXT created_at
    }
    users ||--o{ sessions : "user_id"
    users ||--o{ codes : "user_id"
    users ||--o{ tickets : "user_id"
    tickets ||--o{ replies : "ticket_id"
    users ||--o{ replies : "user_id"
    tickets ||--o{ attachments : "ticket_id"
    users ||--o{ notifications : "user_id"
    users ||--o{ appointments : "user_id"
    departments ||--o{ dataset_submissions : "department"
    tickets ||--o| ticket_meta : "ticket_id"
    departments ||--o{ ticket_meta : "department_id"
    tickets ||--o{ ticket_events : "ticket_id"
    users ||--o{ incidents : "created_by"
    tickets ||--o| incident_links : "ticket_id"
    incidents ||--o{ incident_links : "incident_id"
    users ||--o{ recommendations : "user_id"
    faqs ||--o{ recommendations : "faq_id"
    tickets ||--o{ recommendations : "ticket_id"
    tickets ||--o{ job_events : "ticket_id"
    users ||--o{ mail_outbox : "user_id"
```
