# Module 04 — Incident Management — Tasks

| Field | Value |
|---|---|
| Module | `04-incident-management` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second migration, no duplicate endpoint, event or screen).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when `Spec.md` is updated.

Status values: To do / In progress / Done / Blocked (OP-n).

Cross-module dependencies are written as "<module folder>: <capability>".

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INC-001 | Write failing automated tests for all P0 cases in test-cases.md (TC-INC-001–013, 018–034, 037–041, 054–064, 066–076; blocked ones 014, 077 left as pending) | All P0 AC | — | Tests exist in the suite and fail for the right reason | To do | |
| T-INC-002 | Data model: Incident (display key, title, description, impact summary, severity, status, declared by/at, mitigated/resolved/closed at, merged into, delete after, plus columns owned by other modules: acknowledged at, war-room URL, Slack channel) | §6, AC-01.3, AC-05.4, AC-05.6, BR-3 | 01-access-administration: users | Migration applied once; schema matches §6 | To do | |
| T-INC-003 | Data model: SeverityChangeRequest (incident, requested by, from, to, reason, status, decided by, decided at) | §6, AC-12.1 | T-INC-002 | Migration applied once | To do | |
| T-INC-004 | Display key generator: INC-<year>-<4-digit sequence>, unique under concurrency, never reassigned | AC-02.1, AC-02.2 | T-INC-002 | TC-INC-011–013 pass | To do | |
| T-INC-005 | Declare service and API: title and severity mandatory; status Investigating; declarer as IC; declared at UTC; Viewer 403; emit "incident declared" once | AC-01.1, AC-01.3, AC-01.5, AC-11.1, §3 (01 OP-1 provisional) | T-INC-004; 01-access-administration: permission check, severity definitions; 06-people-oncall: assign IC; 03-service-catalog: service list | TC-INC-001–004, 006, 009, 054 pass | To do | |
| T-INC-006 | Edit service and API: title, description, impact summary, affected services (through 03); timeline entry per change; severity excluded; Viewer 403 | AC-04.1–04.3, §3 | T-INC-005; 03-service-catalog: affected-services service; 05-timeline-documentation: timeline write | TC-INC-018–022 pass | To do | |
| T-INC-007 | Lifecycle state machine and transition API: allowed table, skips, cancel reason, reject others with no change, record user/time/note, set timestamps, configurable reopen window (default 72 h), no reopen from Closed, set/clear delete after, emit status events and "incident resolved" exactly once | AC-05.1–05.4, AC-05.6, AC-05.7, BR-4, §3 (OP-2 provisional) | T-INC-005; 01-access-administration: reopen window setting | TC-INC-025–031, 033, 034, 037–040 pass | To do | |
| T-INC-008 | Reopen window passed: reject reopen and offer to declare a new incident that references the old one | AC-05.5 | T-INC-007 | TC-INC-032 passes | To do | |
| T-INC-009 | Severity change service and API: Admin only (403 others), reason required, any state before Closed, timeline old/new/Admin/reason, emit "severity changed" | AC-11.2–11.5 | T-INC-005; 05-timeline-documentation: timeline write | TC-INC-055–060 pass | To do | |
| T-INC-010 | Severity request service and API: create (Admin/Responder, target + reason), approve/reject (Admin only), on approval apply T-INC-009 rules, timeline entries for request and outcome | AC-12.1, AC-12.3, AC-12.4, AC-12.5 (timeline part) | T-INC-003, T-INC-009 | TC-INC-062, 063, 066–069, 071 pass | To do | |
| T-INC-011 | Notifications: notify all Admins of a new request in-app and by email within 30 s | AC-12.2 | T-INC-010; 02-notifications-integrations: send notification | TC-INC-064 passes | To do | |
| T-INC-012 | Event publishing to consumers in §7 (05, 06, 07, 03, 09, 10, 11, 02) with one delivery per change (outbox keyed by event id) | §7, AC-01.5, AC-05.7, AC-11.5 | T-INC-005–T-INC-010 | TC-INC-009, 039, 060 pass; duplicate request produces no duplicate event | To do | |
| T-INC-013 | Real-time: push declares, edits, status changes, severity and request changes to viewers within 2 s | AC-01.6, AC-04.4, AC-12.3, NFR-03 | T-INC-012 | TC-INC-010, 023, 041, 066 pass | To do | |
| T-INC-014 | UI Screen 1 — Declare incident form with severity picker (description + example) and validation | AC-01.1, AC-01.2, AC-01.4 | T-INC-005 | TC-INC-005, 008 pass | To do | |
| T-INC-015 | UI Screen 2 — Incident page header (US-2 fields, severity read-only + Request change for Responders, pending request banner, Viewer read-only) | AC-11.3, AC-12.3, US-2 | T-INC-006, T-INC-010, T-INC-013; 07-communication: latest update, next due, overdue flag | TC-INC-024, 061, 066, 076 pass | To do | |
| T-INC-016 | UI Screen 3 — Change status dialog (only allowed targets, note, cancel reason, reopen-window-passed offer) | AC-05.1–05.3, AC-05.5 | T-INC-007, T-INC-008 | TC-INC-029, 032 pass via UI | To do | |
| T-INC-017 | UI Screen 4 — Severity request dialog, Admin change and decision panel, 403 message | AC-11.2–11.4, AC-12.1, AC-12.4 | T-INC-009, T-INC-010 | TC-INC-061, 067, 068 pass via UI | To do | |
| T-INC-018 | UI Screen 8 — Mobile (360 px) incident page | NFR-08 | T-INC-015–T-INC-017 | TC-INC-075 passes | To do | |
| T-INC-019 | Display key behaviour at year change | AC-02.2 | T-INC-004 | TC-INC-014 passes | Blocked (OP-3) | |
| T-INC-020 | Rule for more than one pending severity request | AC-12.1 | T-INC-010 | TC-INC-077 passes | Blocked (OP-5) | |
| T-INC-021 | Apply open UX findings tagged MVP in ux-review.md (UX-INC-01, 02, 03, 05, 07) | NFR-08, NFR-09 | T-INC-014–T-INC-018 | Each finding re-checked on built UI and marked Fixed | To do | |
| T-INC-022 | MVP module verification: all P0 cases, WCAG scan, performance runs (declare < 1 s, page < 2 s with 200 viewers, 50 active incidents) | All P0 AC, NFR-02–04, NFR-09 | T-INC-001–T-INC-018, T-INC-021 | All P0 TCs pass except Blocked; TC-INC-072–074 pass | To do | |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INC-023 | Write failing tests for P1 cases (TC-INC-015, 016, 035, 036, 042–044, 046, 047, 049–053, 065, 070 audit part) | P1 AC | T-INC-022 | Tests exist and fail | To do | |
| T-INC-024 | Alert-created incidents: expose declare to `02` inbound webhook; attach and show alert payload | AC-03.1, AC-03.2 | T-INC-005; 02-notifications-integrations: inbound webhook | TC-INC-015, 016 pass | To do | |
| T-INC-025 | Declarer / IC of alert-created incidents | AC-03.1 | T-INC-024 | TC-INC-017 passes | Blocked (OP-7) | |
| T-INC-026 | Close gate: block Resolved → Closed when required postmortem not Published; Admin override with reason; 403 for others | Lifecycle table (FR-PM-08) | T-INC-007; 09-postmortem: "is postmortem required / published" | TC-INC-035, 036 pass | To do | |
| T-INC-027 | Slack notification to all Admins on severity request; rely on `02` degraded-mode handling | AC-12.2 | T-INC-011; 02-notifications-integrations: Slack DM | TC-INC-065 passes | To do | |
| T-INC-028 | Audit entries for severity requests, decisions and changes | AC-12.5 | T-INC-010; 01-access-administration: audit write | TC-INC-070 passes (audit part) | To do | |
| T-INC-029 | Merge duplicates: set merged into, keep duplicate timeline readable and linked, record on both timelines; Viewer 403 | AC-06.1–06.3 (OP-6 provisional) | T-INC-007 | TC-INC-042–044 pass | To do | |
| T-INC-030 | Tags: add/remove free-form labels; expose to `10` for search and filters | AC-08.1 | T-INC-006; 10-dashboards-reporting: incident index | TC-INC-046 passes | To do | |
| T-INC-031 | Private incidents: private flag, member list, Admin can mark and invite; server-side filter for UI, API, search, reports, notifications and status page | AC-09.1, AC-09.2, NFR-05 | T-INC-006; all modules reading incident data: access filter hook | TC-INC-047, 049–051 pass | To do | |
| T-INC-032 | Who besides Admin may mark private and invite | AC-09.1 | T-INC-031 | TC-INC-048 passes | Blocked (OP-4) | |
| T-INC-033 | Customer impact fields; send to `05` for metrics | AC-10.1, AC-10.2 | T-INC-006; 05-timeline-documentation: metrics input | TC-INC-052, 053 pass | To do | |
| T-INC-034 | UI Screen 5 — Edit details, impact fields, tags, private toggle | AC-04.1, AC-08.1, AC-09.1, AC-10.1 | T-INC-030, T-INC-031, T-INC-033 | TC-INC-046, 047, 052 pass via UI | To do | |
| T-INC-035 | UI Screen 6 — Merge dialog; UI Screen 7 — private-incident 403 page; close-gate message in Screen 3 | AC-06.1, AC-09.2, lifecycle table | T-INC-026, T-INC-029, T-INC-031 | TC-INC-035, 042, 049 pass via UI | To do | |
| T-INC-036 | Apply open UX findings tagged v1 (UX-INC-04, 06) | NFR-08 | T-INC-034, T-INC-035 | Findings re-checked on built UI | To do | |
| T-INC-037 | v1 module verification | All P1 AC | T-INC-023, T-INC-024, T-INC-026–T-INC-031, T-INC-033–T-INC-036 | All P1 TCs pass except Blocked | To do | |

## Phase Later (P2)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INC-038 | Write failing test for TC-INC-045 | AC-07.1 | T-INC-037 | Test exists and fails | To do | |
| T-INC-039 | Link related incidents: data, API (Viewer 403), shown on both incidents, timeline on both; UI in Screen 6 | AC-07.1 (OP-6 provisional) | T-INC-038 | TC-INC-045 passes | To do | |
| T-INC-040 | Later module verification | AC-07.1 | T-INC-039 | All P2 TCs pass | To do | |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
