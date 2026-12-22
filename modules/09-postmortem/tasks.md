# Module 09 — Postmortem — Tasks

| Field | Value |
|---|---|
| Module | `09-postmortem` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second migration, no duplicate endpoint, no duplicate test file).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when `Spec.md` is updated.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**.

Cross-module dependencies are written as "<module folder>: <capability>".

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-PM-001 | Write the P0 automated tests from test-cases.md (failing first): TC-PM-001 to 020, 022 to 024, 033 to 036, 048, 049, 052. Mark blocked cases as skipped with their OP. | FR-PM-01 to 04, FR-PM-06, BR-1 to 3 | — | Test suite runs; listed cases exist and fail for the right reason | To do | — |
| T-PM-002 | Data model: Postmortem (incident, owner, due date, status, sections as rich text, root cause category, reviewers) with one row per incident and an index on incident; Postmortem-required setting per severity seeded with SEV1/SEV2 required. | §6, AC-01.1 | 01-access-administration: severity definitions available | Migration applies and rolls back cleanly; TC-PM-001 passes | To do | — |
| T-PM-003 | Required-setting service and Admin-only settings API. | AC-01.1, §3 | T-PM-002; 01-access-administration: permission check available | TC-PM-001 to 003 pass | To do | — |
| T-PM-004 | Template service: nine sections in fixed order, blameless statement, rich-text sanitising on save. | AC-03.1 to 03.3, BR-1, NFR-05 | T-PM-002 | TC-PM-015 to 017 pass | To do | — |
| T-PM-005 | Pre-fill service: summary, impact, key events (excluding hidden entries), responders with roles, metrics; tolerate missing sources. | AC-02.1, AC-02.2 | T-PM-004; 05-timeline-documentation: key events and metrics read; 06-people-oncall: responders and roles read; 04-incident-management: impact fields read | TC-PM-010 (MVP subset), 011 to 014 pass | To do | — |
| T-PM-006 | Owner and due-date service: owner = IC at resolution; due date = 5 business days after resolved at, counting Monday–Friday by UTC date (OP-1 provisional reading); owner/Admin can change both (OP-3 provisional reading). | AC-04.1, AC-04.2, §3, BR-3 | T-PM-002; 06-people-oncall: current IC available | TC-PM-018 to 020, 023 pass | To do | — |
| T-PM-007 | Creation service: auto-create on "incident resolved" when required (idempotent on redelivery); on-demand create for optional incidents by Responder/Admin; create on severity raise of a Resolved incident if none exists. Emit "postmortem created" to the timeline. | AC-01.2 to 01.4, §7 | T-PM-003, T-PM-005, T-PM-006; 04-incident-management: resolved and severity-changed events; 05-timeline-documentation: accepts module events | TC-PM-004 to 009 pass | To do | — |
| T-PM-008 | Access rules: server-side checks for every postmortem endpoint per §3 table; private incidents follow the incident's visibility. | §3, BR-2, NFR-05 | T-PM-002; 04-incident-management: private-incident visibility check | TC-PM-003, 007, 023, 048 pass | To do | — |
| T-PM-009 | Postmortem API (P0 endpoints): read, create on demand, update sections, change owner/due date, settings. | §3, AC-01.3, AC-02.2, AC-04.3 | T-PM-007, T-PM-008 | API contract tests for TC-PM-006, 007, 012, 023 pass | To do | — |
| T-PM-010 | Follow-up items: Action Items section creates Follow-up items through 08 and lists them with live status. | AC-06.1 to 06.3 | T-PM-009; 08-action-tracking: create follow-up item | TC-PM-033 to 035 pass | To do | — |
| T-PM-011 | Real-time: publish postmortem changes on the incident channel; consume action-item status changes for the Action Items section. | NFR-03, AC-06.3 | T-PM-010 | TC-PM-036 passes (≤ 2 s) | To do | — |
| T-PM-012 | Deletion hook: delete postmortem (and later its comments and reviewers) when 11 purges the incident. | BR-2, NFR-07, §7 | T-PM-002; 11-data-retention: purge calls module deletion hooks | TC-PM-049 passes | To do | — |
| T-PM-013 | UI: postmortem card on the incident page (design.html Screen 2 and Screen 3 states), postmortem editor (Screen 1 P0 parts), Admin setting (Screen 4), no-access state (Screen 5), mobile editor (Screen 6). | AC-01.3, AC-02.2, AC-03.1 to 03.3, AC-04.3, AC-06.3, NFR-09 | T-PM-009, T-PM-010 | TC-PM-006, 012, 017, 022, 024, 052 pass (E2E) | To do | — |
| T-PM-014 | Apply the open P0 UX findings from ux-review.md (UX-PM-02, UX-PM-05, UX-PM-07). | ux-review.md | T-PM-013 | Each finding re-checked on the built UI and marked Fixed in ux-review.md | To do | — |
| T-PM-015 | MVP module verification: run all P0 cases, confirm no feature beyond Spec, update the coverage matrix status. | All P0 ACs | T-PM-001 to T-PM-014 | All non-blocked P0 cases pass | To do | — |
| T-PM-016 | Business-day counting for public holidays and the zone used for counting. | AC-04.2 | T-PM-006 | TC-PM-021 passes | Blocked (OP-1) | — |
| T-PM-017 | Edit rights for reviewers and other responders. | §3 (Edit draft) | T-PM-008 | TC-PM-032 passes | Blocked (OP-2) | — |
| T-PM-018 | Owner notification on creation and as the due date approaches. | AC-04.1, §7 (uses `02`) | T-PM-007; 02-notifications-integrations: send notification | TC-PM-054 passes | Blocked (OP-7) | — |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-PM-019 | Write the P1 automated tests from test-cases.md: TC-PM-010 (full pre-fill), 025 to 029, 031, 037 to 039, 041 to 047, 050, 051. | FR-PM-05, 07, 08 | T-PM-015 | Listed cases exist and fail for the right reason | To do | — |
| T-PM-020 | Data model additions: status values (Draft, In Review, Published), Postmortem comment (postmortem, author, body, created at), reviewers list, root cause category. | §6, AC-05.1, AC-05.2, AC-07.1 | T-PM-019 | Migration applies and rolls back cleanly | To do | — |
| T-PM-021 | Status workflow service: Draft → In Review → Published by owner or Admin; each change emitted to the timeline. | AC-05.1, AC-05.3, §3 | T-PM-020 | TC-PM-025, 026 pass | To do | — |
| T-PM-022 | Reviewers and comments: owner/Admin add reviewers; reviewers, owner and Admin comment; empty comment rejected; Viewer 403. | AC-05.2, §3 | T-PM-020 | TC-PM-027 to 029 pass | To do | — |
| T-PM-023 | Root cause category: fixed list of seven (OP-5 provisional), validation, and the read interface for 10 (respecting privacy). | AC-07.1, AC-07.2 | T-PM-020 | TC-PM-037 to 039 pass | To do | — |
| T-PM-024 | Close-gate interface for 04: "is a postmortem required" and "is it Published" per incident; Admin override records reason on the timeline and in the audit log. | AC-08.1 to 08.3 | T-PM-021; 04-incident-management: Close transition calls the gate; 01-access-administration: audit write | TC-PM-041 to 047 pass | To do | — |
| T-PM-025 | Owner/status interface for 11 reminders. | §7 | T-PM-021 | TC-PM-051 passes | To do | — |
| T-PM-026 | Real-time for status and comments. | NFR-03 | T-PM-021, T-PM-022 | TC-PM-031 passes (≤ 2 s) | To do | — |
| T-PM-027 | Extend the deletion hook to comments and reviewers. | BR-2, NFR-07 | T-PM-012, T-PM-020 | TC-PM-049 passes with comments present | To do | — |
| T-PM-028 | UI: status control, reviewers, comment panel, category field (Screen 1 P1 parts), close-gate and override dialog (Screen 2), Viewer read view (Screen 1 read-only state). | AC-05.1, AC-05.2, AC-07.1, AC-08.1, AC-08.2, §3 | T-PM-021 to T-PM-024 | TC-PM-027, 028, 041, 043, 044, 050 pass (E2E) | To do | — |
| T-PM-029 | Apply the open P1 UX findings from ux-review.md (UX-PM-01, UX-PM-04, UX-PM-06, UX-PM-08). | ux-review.md | T-PM-028 | Each finding re-checked on the built UI | To do | — |
| T-PM-030 | v1 module verification: run all P0 and P1 cases; re-check no feature beyond Spec. | All ACs | T-PM-019 to T-PM-029 | All non-blocked cases pass | To do | — |
| T-PM-031 | Comments by responders who are not named reviewers. | AC-05.2, §3 | T-PM-022 | TC-PM-030 passes | Blocked (OP-4) | — |
| T-PM-032 | Admin editing of the root cause category list. | AC-07.1 | T-PM-023 | TC-PM-040 passes | Blocked (OP-5) | — |
| T-PM-033 | Editing rules for a Published postmortem. | AC-05.1 | T-PM-021 | TC-PM-053 passes | Blocked (OP-6) | — |

## Phase Later (P2)

The Spec has no P2 requirements for this module. No tasks.

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
