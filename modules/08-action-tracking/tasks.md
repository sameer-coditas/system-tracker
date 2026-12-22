# Module 08 — Action Tracking — Tasks

| Field | Value |
|---|---|
| Module | `08-action-tracking` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (tables, endpoints, jobs, screens, tests).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when `Spec.md` is updated.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**.

Cross-module dependencies are written as "folder: capability" because other modules' task numbers are not fixed here.

## MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-ACT-001 | Write automated tests for all P0 cases in `test-cases.md` before implementation; they run and fail. | test-cases.md §4 (P0) | — | Tests exist for TC-ACT-001–008, 010–018, 024–028, 030, 040–043 (blocked parts as skeletons); all run red | To do | |
| T-ACT-002 | Data model: ActionItem with id, incident, type, title, description, owner, priority, due at (UTC), status, won't-do reason, external link; indexes per `Plan.md` §4.1. | §6, AC-01.1, AC-01.2 | 04-incident-management: Incident entity; 01-access-administration: User entity | Migration applies and rolls back cleanly | To do | |
| T-ACT-003 | Validation rules: one incident (required, not changeable), type, five statuses, new items Open, Won't Do needs a reason. | AC-01.2, AC-02.1, AC-03.1, AC-03.2, AC-03.3 | T-ACT-002 | TC-ACT-002, 010, 012, 013, 014 pass | To do | |
| T-ACT-004 | Create, edit, reassign and status-change API with server-side permissions (Admin, Responder; Viewer 403; any Responder may change status). | AC-01.1, §3, OP-2 | T-ACT-003; 01-access-administration: permission check | TC-ACT-001, 005, 015, 016 pass | To do | |
| T-ACT-005 | Priority value set and validation. | AC-01.1, OP-1 | T-ACT-003 | TC-ACT-006 passes | Blocked (OP-1) | |
| T-ACT-006 | Due-time mandatory or optional rule. | AC-01.1, OP-6 | T-ACT-003 | TC-ACT-007 passes | Blocked (OP-6) | |
| T-ACT-007 | Viewer-as-owner rule. | §3, OP-3 | T-ACT-004 | TC-ACT-008 (Viewer part) passes | Blocked (OP-3) | |
| T-ACT-008 | Emit "item created / changed" events to the timeline for create and every field or status change; none for rejected changes. | AC-04.1 | T-ACT-004; 05-timeline-documentation: accepts events | TC-ACT-017, 018 (entry part) pass | To do | |
| T-ACT-009 | Real-time events for item created/changed on the incident channel. | AC-01.4, NFR-03 | T-ACT-004 | TC-ACT-004, 018 (live part) pass | To do | |
| T-ACT-010 | "Create follow-up" interface for `09-postmortem`; always stores type Follow-up. | AC-02.2, §7 | T-ACT-004 | TC-ACT-011 passes | To do | |
| T-ACT-011 | My action items API and open-items providers for `10` (my open items) and `11` (open items and owners for an incident), using BR-1. | AC-06.1, BR-1, §7, §3 | T-ACT-004 | TC-ACT-030, 041 pass | To do | |
| T-ACT-012 | Retention deletion hook: delete an incident's items when `11` purges it. | BR-2, NFR-07 | T-ACT-002; 11-data-retention: deletion hook registry | TC-ACT-040 passes | To do | |
| T-ACT-013 | UI Screen 1: incident action items panel (open first, Done/Won't Do grouped), overdue marker, live. | US-4, AC-01.3, AC-01.4, BR-1, BR-3 | T-ACT-009; 04-incident-management: incident page shell | TC-ACT-042 passes | To do | |
| T-ACT-014 | UI Screen 2: add and edit form with labelled fields, Won't Do reason, inline and summary errors. | AC-01.1, AC-01.3, AC-03.1, AC-03.3 | T-ACT-013 | TC-ACT-003 (desktop), 014 (UI) pass | To do | |
| T-ACT-015 | UI Screen 3: My action items with overdue text marker, zone display and empty state. | AC-06.1, AC-06.2, AC-06.3, BR-3 | T-ACT-011 | TC-ACT-024–028 pass | To do | |
| T-ACT-016 | UI Screen 4 (mobile 360 px) and Screen 7 (Viewer read-only, empty and 403 states). | NFR-08, §3 | T-ACT-013, T-ACT-014 | TC-ACT-003 (360 px), 005 (UI part) pass | To do | |
| T-ACT-017 | Apply open UX findings for MVP screens: UX-ACT-01, 02, 03, 04, 05, 07, 09. | ux-review.md §5 | T-ACT-013–T-ACT-016 | Each finding re-checked on built UI and marked Fixed in ux-review.md | To do | |
| T-ACT-018 | MVP module verification: all unblocked P0 tests green, accessibility check, repeat ux-review on built UI. | All P0 AC, NFR-09 | T-ACT-001–T-ACT-004, T-ACT-008–T-ACT-017 | All unblocked P0 TCs listed in T-ACT-001 pass, incl. TC-ACT-043 | To do | |

## v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-ACT-019 | Write automated tests for all P1 cases before implementation. | test-cases.md §4 (P1) | T-ACT-018 | Tests exist for TC-ACT-009, 019–023, 029, 036–039; all run red | To do | |
| T-ACT-020 | Owner notification on assignment and reassignment through `02`. | AC-05.1, AC-05.3 | T-ACT-019; 02-notifications-integrations: send notification | TC-ACT-019, 022 pass | To do | |
| T-ACT-021 | Overdue job: notify the owner once per due time when due passes and status is not Done/Won't Do; reset when due time changes. | AC-05.2 | T-ACT-020 | TC-ACT-020, 021, 023 pass | To do | |
| T-ACT-022 | Private incident rules for items, My action items and providers. | BR-2, §3 | T-ACT-019; 04-incident-management: private membership check | TC-ACT-009, 029 pass | To do | |
| T-ACT-023 | Follow-up report API: open Follow-up items with age, retained and permitted incidents only; Admin and Responder access. | AC-08.1 (by age), AC-08.2, BR-1 | T-ACT-022 | TC-ACT-037, 038, 039 (Admin/Responder part) pass | To do | |
| T-ACT-024 | Report grouping by team. | AC-08.1, OP-4 | T-ACT-023; 01-access-administration: teams | TC-ACT-036 passes | Blocked (OP-4) | |
| T-ACT-025 | Viewer access to the report. | §3, OP-5 | T-ACT-023 | TC-ACT-039 (Viewer part) passes | Blocked (OP-5) | |
| T-ACT-026 | UI Screen 5: open follow-up report with "by team" disabled and explained. | AC-08.1, AC-08.2 | T-ACT-023 | TC-ACT-037 (UI part) passes | To do | |
| T-ACT-027 | v1 module verification: all unblocked P0 and P1 tests green; repeat ux-review on built UI. | All P1 AC | T-ACT-019–T-ACT-023, T-ACT-026 | All unblocked TCs in T-ACT-001 and T-ACT-019 pass | To do | |

## Later (P2)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-ACT-028 | Write automated tests for all P2 cases before implementation. | test-cases.md §4 (P2) | T-ACT-027 | Tests exist for TC-ACT-031–035; all run red | To do | |
| T-ACT-029 | Export/sync a Follow-up item to Jira via `02`'s connector; one issue per item; store and show external link; Viewers 403; Mitigation rejected. | AC-07.1, §3 | T-ACT-028; 02-notifications-integrations: Jira connector | TC-ACT-031, 032, 033 pass | To do | |
| T-ACT-030 | Flag open items when their incident nears its deletion date (date from `11`). | AC-07.2 | T-ACT-028; 11-data-retention: "Deletes on" date | TC-ACT-034 passes | To do | |
| T-ACT-031 | Confirm purge of exported items makes no Jira calls. | BR-2, AC-07.1 | T-ACT-029, T-ACT-012 | TC-ACT-035 passes | To do | |
| T-ACT-032 | UI Screen 6: export button, external link, deletion flag and banner. | AC-07.1, AC-07.2 | T-ACT-029, T-ACT-030 | TC-ACT-031, 034 (UI parts) pass | To do | |
| T-ACT-033 | Later module verification: all unblocked tests green; repeat ux-review on built UI. | All P2 AC | T-ACT-028–T-ACT-032 | All TCs pass except those blocked by OP-1, OP-3, OP-4, OP-5, OP-6 | To do | |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
