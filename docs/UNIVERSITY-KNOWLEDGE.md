# University knowledge and answer boundaries

The assistant includes 53 bilingual source-backed topics and general student-life explanations, plus a campus directory. These extend the existing university service cases and terminology guides. The [generated inventory](UNIVERSITY-SOURCES.md) records linked public references and their review date; the [question bank](CAMPUS-QUESTION-BANK.md) contains 313 Arabic/English example questions.

The campus directory covers the 13 academic destinations linked by the official Academics page (including Graduate Studies and the Nanotechnology Institute), 14 reviewed department links across Engineering and Computer/IT, and 33 public professional staff records from Computer Science. Other faculties link to their own current department/staff navigation. This is not a complete roster of every university department or instructor. Canonical staff names and professional emails were read from the English Computer Science directory; Arabic spellings are search aliases, not a claim to an official Arabic spelling. Unclear names require clarification. Private numbers, office locations, attendance and office hours are not inferred.

The new topics include the Moodle mobile site address, E-learning contacts, assignment and Teams videos, ambassadors, course schedule filters/columns/colours, complaints and tracking, IT contacts, library borrowing and off-campus access, campus maps, telephone directory and Maharat. Descriptions are paraphrased; university pages are not mirrored wholesale.

The student-life expansion covers GPA concepts and calculation principles, warnings, deferment, graduation checks, training, projects, tuition sources, clubs, events, union, housing, food, graduate procedures, personal records, private grade access, instructor email templates, study planning, financial aid, accessibility, lost property, transport, competency/placement tests, advisors, syllabi, attendance, alumni, information requests and new-student orientation. General explanations and suggested preparation steps are distinguished from institutional rules. Numeric eligibility limits, prices and deadlines require the applicable official instructions.

Greetings, pleasantries, thanks, introductions and farewells have local Arabic/English replies without creating a support draft or calling a model. A greeting followed by a real question retains that question, including case-sensitive code. Asking for an instructor does not fabricate rankings, private details or a live presence schedule.

## Retrieval behaviour

Arabic normalization, bilingual concept equivalents, intent examples and conservative one-character spelling tolerance handle different wording. Required concept groups and a margin between the best two results reduce unrelated matches. This is lexical retrieval, not a newly trained generative or embedding model. A matched answer includes its source link and review date in the API `sources` field. A short follow-up asking for the link retains the previous question’s topic. Reliable matching admin-approved documents take precedence over a bundled summary.

No network request, student question or chat history is sent to university servers by this matcher. Existing optional local/cloud model integrations retain their existing settings and consent controls. No language model installation or API key is included in this change.

## Current information and missing answers

Seat counts, course instructors and times for a particular term, student grades, private complaints and registration appointments require a current official result or the student’s account. The assistant explains how to consult the source and does not invent these values. It does not log in to university services or submit an official complaint. The course schedule instructions include academic department selection on the **university’s external page**; the removed academic department field is not restored to this application’s ticket form.

The website is larger than the included corpus. The main homepage and schedule were inspected in a normal browser after automated reads returned “Request Rejected”. No login-only content was collected. The E-learning landing page had an older semester label than its `/current/` destination, so semester labels and announcements are deliberately not bundled as current facts. Older Wi-Fi instructions were summarized only for network names and support contacts; device security settings were not copied.

## Updating knowledge

1. For a new official procedure, review its public source, then add an independently sourced entry to `server/university-knowledge.js` with bilingual summaries, concept groups and example questions. General student-life explanations belong in `server/student-life-knowledge.js`; reviewed public academic directory records belong in `server/campus-directory.js`. Add checks for genuinely different wording and an unrelated question that must not match.
2. For a policy update available as an approved document, administrators can use the existing knowledge document upload workflow. Relevant approved content can supersede a bundled topic. Uploading does not retrain the classifier.
3. Run `npm run docs` and `npm run check`. Check the inventory and source dates when reviewing changes. Source changes are manual, not an automatic learning process.

The tests check Arabic/English paraphrases, spelling errors, short follow-ups, approved updates, unrelated questions, greetings mixed with questions, sensitive history, case-sensitive code and refusal to fabricate live seats or staff details. Every published question-bank example is exercised through the real answer pipeline. The bank is generated from supported content and is a coverage check, not an independent benchmark, measured university-wide accuracy or real-student evaluation.
