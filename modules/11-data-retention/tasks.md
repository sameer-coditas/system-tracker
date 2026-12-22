# Module 11 — Data Retention — Tasks

| Field | Value |
|---|---|
| Module | `11-data-retention` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

---

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts.
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when Spec.md is updated.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**. "04 OP-2" means open point OP-2 of `04-incident-management/Spec.md`.

TC numbers in Verify refer to `test-cases.md` (TC-RET-NNN). Screen numbers refer to `design.html`. UX IDs refer to `ux-review.md`.

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-RET-001 | Write automated tests from test-cases.md for FR-ADM-06 (TC-RET-001–029); mark TC-RET-006, 021, 029 as skipped with their OP. Tests must fail for the right reason before the build. | FR-ADM-06, AC-06.1–06.9 | — | Every TC-RET-001–029 has a test named with its ID; non-blocked ones run and fail | To do | — |
| T-RET-002 | Data model: retention setting (period in days, default 90, ≤ 90, changed by/at); purge run log (date, times, counts, outcome, no incident content); confirm write access to Incident.delete after and an index on purge date. | §6, AC-06.6, BR-2, OP-3 | T-RET-001; 04-incident-management: Incident "delete after" field available | TC-RET-015 passes; schema review shows no incident content in the run log | To do | — |
| T-RET-003 | Retention date service: on Closed/Cancelled set delete after = closure + period; on reopen clear it; purge date = delete after − 7 days (OP-1). | AC-06.1, AC-06.2, AC-06.3, AC-06.5, BR-1, OP-1 | T-RET-002; 04-incident-management: closed / cancelled / reopened events available | TC-RET-001, 002, 003, 005 pass | To do | — |
| T-RET-004 | Retention settings service and API (GET, PUT /api/admin/retention): reject values above 90; 403 for non-Admins; write audit entry through `01` on change. | AC-06.6, BR-2, §3 | T-RET-002; 01-access-administration: permission check and audit write available | TC-RET-016, 017, 022, 024 pass | To do | — |
| T-RET-005 | Recompute job: when the period changes, recompute delete after for every Closed/Cancelled incident (AC-06.6 provisional reading of OP-2). | AC-06.6, OP-2 | T-RET-003, T-RET-004 | TC-RET-019 passes | To do | — |
| T-RET-006 | Deletion hook registry: list every module that stores incident data (01 audit, 02, 03, 04, 05, 06, 07, 08, 09, 10) and confirm each exposes "delete data for one incident", safe to call twice. | AC-06.4, Spec §10 | T-RET-001; each listed module: deletion hook available | Registry complete; each hook called twice on a seeded incident leaves no records and raises no error (part of TC-RET-008) | To do | — |
| T-RET-007 | Daily purge job: lock against parallel runs; select incidents whose purge date has passed; call all hooks; delete object-storage files; delete own markers; delete the incident last; publish "incident purged"; write run log. No restore path. | AC-06.2, AC-06.4, AC-06.5, AC-06.7, AC-06.8 | T-RET-003, T-RET-006 | TC-RET-004, 007, 008, 009, 010, 011, 012, 013, 014 pass | To do | — |
| T-RET-008 | Non-incident record clean-up in the daily run: delete administrative audit entries not tied to an incident after 90 days; set application log store retention to 90 days. | AC-06.9, NFR-07 | T-RET-007 | TC-RET-025, 026 pass | To do | — |
| T-RET-009 | Backup configuration: retention 7 days; RPO ≤ 1 h; restore drill within 4 h. | BR-3, NFR-06, NFR-07 | — | TC-RET-027 passes | To do | — |
| T-RET-010 | Job observability: start/end logs, outcome and count metrics, alert on failure or partial failure; no incident content in logs. | NFR-10, OP-3 | T-RET-007 | TC-RET-014, 028 pass | To do | — |
| T-RET-011 | Admin › Data retention settings screen (design.html Screen 4): labelled days field with max hint, purge-day explanation, OP-2 note, BR-4 note, inline validation error, 403 page for non-Admins. | AC-06.6, BR-2, BR-4, §3 | T-RET-004; 01-access-administration: Admin console "Data retention" entry available | TC-RET-018, 023 pass | To do | — |
| T-RET-012 | Apply open MVP UX findings from ux-review.md that concern Screen 4 (UX-RET-02, 07, 10, 13, 14). | AC-06.6, BR-4 | T-RET-011 | Each listed finding checked on the built screen and marked Fixed | To do | — |
| T-RET-013 | Behaviour for a retention period shorter than 7 days. | AC-06.5, AC-06.6 | T-RET-004 | TC-RET-021 passes | Blocked (OP-4) | — |
| T-RET-014 | Purge rule for merged duplicate incidents. | AC-06.4 | T-RET-007; 04-incident-management: merge available | TC-RET-029 passes | Blocked (OP-5) | — |
| T-RET-015 | End-to-end check of reopening a Closed incident and re-closing it. | AC-06.3 | T-RET-003 | TC-RET-006 passes | Blocked (04 OP-2) | — |
| T-RET-016 | MVP verification: run all non-blocked TC-RET-001–028; staging purge of a seeded incident; confirm blocked tasks are recorded. | FR-ADM-06, NFR-06, NFR-07, NFR-10 | T-RET-001 to T-RET-012 | All non-blocked TC-RET-001–028 pass | To do | — |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-RET-017 | Write automated tests from test-cases.md for FR-ADM-07 and FR-ADM-08 (TC-RET-030–048); mark TC-RET-020 as skipped (OP-2). | FR-ADM-07, FR-ADM-08 | T-RET-016 | Every TC-RET-030–048 has a test named with its ID; non-blocked ones run and fail | To do | — |
| T-RET-018 | Warning-sent marker (incident, closure, recipient) and daily warning job: purge date − 14 days; recipients = current IC + owners of open action items, deduplicated; once per closure. | AC-07.1, AC-07.4, OP-1 | T-RET-017, T-RET-003; 06-people-oncall: current IC available; 08-action-tracking: open items for an incident available | TC-RET-030, 031, 034, 035 pass | To do | — |
| T-RET-019 | Warning content and delivery through `02` in-app, email and Slack DM: key, title, date in recipient's zone with zone, permanent-deletion statement, "move open follow-ups to an external tracker" sentence, link (design.html Screen 3). | AC-07.1, AC-07.3 | T-RET-018; 02-notifications-integrations: send notification with Slack available | TC-RET-032, 033 pass | To do | — |
| T-RET-020 | "Deletes on" provider for `04` and the banner component on the incident page (design.html Screens 1, 2): shown from warning instant to deletion, viewer's zone with zone label, BR-4 statement, icon + text, respects private visibility. | AC-07.2, BR-4, §3 | T-RET-018; 04-incident-management: incident page banner slot available | TC-RET-036, 037, 038, 039, 040 pass | To do | — |
| T-RET-021 | Mobile 360 px layout of the banner and warning notification (design.html Screen 6). | AC-07.2 | T-RET-020 | TC-RET-041 passes | To do | — |
| T-RET-022 | Warning behaviour when a shorter period puts purge dates inside or before the 14-day window. | AC-06.6, AC-07.1 | T-RET-005, T-RET-018 | TC-RET-020 passes | Blocked (OP-2) | — |
| T-RET-023 | Stuck-in-Resolved service and Admin API (GET /api/admin/retention/resolved-over-30-days): more than 30 days in Resolved; columns per AC-08.1; 403 for non-Admins; includes private incidents for Admins. | AC-08.1, §3 | T-RET-017; 09-postmortem: postmortem owner and status available; 06-people-oncall: current IC available | TC-RET-042, 045 pass | To do | — |
| T-RET-024 | Reminder-sent marker and daily reminder job: one reminder per person per 7 days to current IC and postmortem owner until closed or reopened. | AC-08.2 | T-RET-023; 02-notifications-integrations: send notification available | TC-RET-046, 047, 048 pass | To do | — |
| T-RET-025 | Admin › Data retention › "Resolved > 30 days" tab (design.html Screen 5) with populated and empty states. | AC-08.1 | T-RET-023, T-RET-011 | TC-RET-043, 044 pass | To do | — |
| T-RET-026 | Apply open v1 UX findings from ux-review.md (UX-RET-01, 03, 04, 05, 06, 08, 09, 11, 12 where not blocked). | AC-07.2, AC-07.3, AC-08.1, AC-08.2, BR-4 | T-RET-019, T-RET-020, T-RET-021, T-RET-025 | Each listed finding checked on the built UI and marked Fixed, or left Open with its blocking OP | To do | — |
| T-RET-027 | v1 verification: run all non-blocked TC-RET-030–048 on desktop and 360 px. | FR-ADM-07, FR-ADM-08 | T-RET-017 to T-RET-021, T-RET-023 to T-RET-026 | All non-blocked TC-RET-030–048 pass | To do | — |

## Phase Later (P2)

No P2 requirements in this module.

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-RET-028 | Final module verification: every AC-06.x, AC-07.x, AC-08.x in Spec.md has a passing test or a test blocked by a named OP; re-run ux-review.md against the built UI; confirm nothing was built beyond Spec.md. | All Spec IDs | T-RET-016, T-RET-027 | Coverage matrix in test-cases.md fully green except blocked cases; ux-review updated | To do | — |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
