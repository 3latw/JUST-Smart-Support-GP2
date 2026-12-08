# ADR-001: Local classifier inference and separate department ownership

Status: Accepted for GP2 prototype implementation.

Date: 7 December 2026.

## Context

The supervisor requested a comparable classical ML experiment and intelligent ticket management. Requiring Python or an LLM service for every ticket would complicate local demonstrations and could encourage sending private support content to unnecessary external services. Existing ticket category also controlled staff access, preventing department transfer independent of classification.

## Decision

Train TF-IDF with NB, Logistic Regression and linear SVM offline using scikit-learn. Select by validation Macro-F1 and export the selected model's vocabulary, IDF and linear parameters to trusted JSON. Perform inference locally in Node.js and verify parity using held-out fixtures. Retain optional conversation integrations separately.

Store current department, proposed labels and SLA cycle timestamps in `ticket_meta`, with `ticket_events` retaining changes. This preserves the original ticket rows and provides additive migration without changing legacy positional ticket inserts during the transition. Staff authorization uses the current assigned department for all record and download paths. As updated by the user on 8 December 2026, administrators have access to all departments, including medical/counseling records. Protected routing takes precedence over contradictory client labels.

## Alternatives and consequences

A Python HTTP inference service would add runtime installation/process management. LLM-only classification would not satisfy the requested NB/LR/SVM comparison and is unnecessary for this dataset size. Reusing category as department would make reassignment alter classification and risk inconsistent access checks.

JSON inference needs normalization/parity tests and a trusted artifact; the model endpoint never accepts user-uploaded weights. Synthetic results are development evidence only. General incidents exclude protected queues. The prototype uses one application scheduler, durable in-system event keys and a persisted generic mail outbox; distributed coordination and exactly-once external delivery are not claimed.
