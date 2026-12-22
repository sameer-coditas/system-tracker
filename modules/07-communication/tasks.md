# Module 07 — Communication & Updates — Tasks

| Field | Value |
|---|---|
| Module | `07-communication` |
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
| T-COM-001 | Write automated tests (unit, integration, E2E skeletons) for all P0 cases in `test-cases.md` before implementation; they run and fail. | test-cases.md §4 (P0) | — | Tests exist for TC-COM-001–014, 031–034, 037, 038, 043, 046, 047, 049–053, 055, 060; all run red | To do | |
| T-COM-002 | Data model: StatusUpdate, Subscription, Comment entities with fields, constraints and indexes from `Plan.md` §4.1. | §6, AC-01.1, AC-02.1, AC-05.1, AC-09.1 | 04-incident-management: Incident entity; 01-access-administration: User entity | Schema migration applies and rolls back cleanly; TC-COM-010 data part passes | To do | |
| T-COM-003 | Update validation rule: four parts required, audience internal/stakeholder. | AC-01.1, AC-01.2, AC-02.1 | T-COM-002 | TC-COM-002, TC-COM-010 pass | To do | |
| T-COM-004 | Publish service and API: store update, emit "update published" to timeline, provide latest stakeholder update and next-update-due to the incident header. | AC-01.1, AC-01.3, AC-02.2, AC-02.4, §7 | T-COM-003; 05-timeline-documentation: accepts events | TC-COM-001, 003, 004, 012 pass | To do | |
| T-COM-005 | Update permissions and visibility: Responders and Admins post; Viewers 403; internal updates hidden from Viewers in UI and API. | §3, AC-02.3, OP-1, OP-2 | T-COM-004; 01-access-administration: permission check | TC-COM-007, 008, 013 pass | To do | |
| T-COM-006 | Subscription service and API: subscribe/unsubscribe self to incident, service or all SEV1/SEV2; in-app and email channels; own subscriptions only. | AC-05.1, AC-05.2, AC-05.5, §3 | T-COM-002; 03-service-catalog: service list | TC-COM-031 (API part), 032, 037, 038 pass | To do | |
| T-COM-007 | Subscriber fan-out on stakeholder update via the send-notification interface; queued; within 30 s. | AC-02.2, AC-05.3, FR-COM-05, NFR-02 | T-COM-004, T-COM-006; 02-notifications-integrations: send notification | TC-COM-011 (subscriber part), 033, 034 pass | To do | |
| T-COM-008 | Internal status page API: login required, all services with status, latest stakeholder update of open incidents. | AC-08.1, AC-08.2 | T-COM-004; 03-service-catalog: current service status | TC-COM-046, 047 (API part) pass | To do | |
| T-COM-009 | Real-time events: publish "update published" and status-page changes to the WebSocket/SSE channel. | AC-01.3, AC-08.4, NFR-03 | T-COM-004, T-COM-008 | TC-COM-005, 049 pass | To do | |
| T-COM-010 | Comment service and API with @mention notifications; Viewers 403. | AC-09.1, AC-09.2, §3, OP-3 | T-COM-002; 02-notifications-integrations: send notification | TC-COM-051 (API part), 052, 053 pass | To do | |
| T-COM-011 | Retention deletion hook: delete updates, comments and incident subscriptions when `11` purges an incident. | AC-09.3, BR-3 | T-COM-002; 11-data-retention: deletion hook registry | TC-COM-055 passes | To do | |
| T-COM-012 | UI Screen 1: incident header block (latest stakeholder update, next due), Updates feed with audience labels, Subscribe button. | AC-01.1, AC-02.1, AC-02.4, AC-05.1 | T-COM-004, T-COM-009; 04-incident-management: incident page shell | TC-COM-009, 014 pass | To do | |
| T-COM-013 | UI Screen 2: post-update form with four required fields, audience choice (no default), inline and summary errors. | AC-01.1, AC-01.2, AC-01.4, AC-02.1 | T-COM-012 | TC-COM-006 passes (desktop) | To do | |
| T-COM-014 | UI Screen 3: internal status page. | AC-08.1, AC-08.2, AC-08.4 | T-COM-008, T-COM-009 | TC-COM-047 (E2E), 049 pass | To do | |
| T-COM-015 | UI Screen 4: subscribe dialog and My subscriptions page with empty state. | AC-05.1, AC-05.2, AC-05.5 | T-COM-006 | TC-COM-031, 035 (MVP part) pass | To do | |
| T-COM-016 | UI Screen 1 discussion thread and Screen 6 read-only, empty and 403 states. | AC-09.1, AC-09.2, §3, AC-02.3 | T-COM-010, T-COM-012 | TC-COM-051 (E2E), 053 (UI part), 013 (UI part) pass | To do | |
| T-COM-017 | UI Screen 7: mobile 360 px layout with sticky Post update. | AC-01.4, NFR-08 | T-COM-013 | TC-COM-006 passes at 360 px | To do | |
| T-COM-018 | Degraded-mode banner on the incident page when email delivery is failing (state read from `02`). | BR-2, NFR-11 | T-COM-012; 02-notifications-integrations: delivery health | TC-COM-043 passes | To do | |
| T-COM-019 | Apply open UX findings for MVP screens: UX-COM-03, 04, 05, 08 (after Spec owner answer), 09, 10, 11. | ux-review.md §5 | T-COM-013–T-COM-017 | Each listed finding re-checked on the built UI and marked Fixed in ux-review.md | To do | |
| T-COM-020 | MVP module verification: all P0 tests green, accessibility check, repeat ux-review on built UI. | All P0 AC, BR-1, NFR-08, NFR-09 | T-COM-001–T-COM-019 | All P0 TCs listed in T-COM-001 pass, including TC-COM-050 and 060; ux-review updated | To do | |

## v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-COM-021 | Write automated tests for all P1 cases before implementation. | test-cases.md §4 (P1) | T-COM-020 | Tests exist for TC-COM-015–030, 035 (Slack), 036, 039–042, 048, 054, 056, 061, 062; all run red | To do | |
| T-COM-022 | Templates: entity, Admin API (403 for others, audited), pre-fill on post form matching severity and status. | AC-03.1, AC-03.2 | T-COM-021; 01-access-administration: audit write | TC-COM-015–018 pass | To do | |
| T-COM-023 | Cadence: read defaults from severity definitions, Admin configuration (403 for others), next-update-due default on the form. | AC-04.1, AC-04.2 | T-COM-021; 01-access-administration: severity definitions | TC-COM-019, 020, 021 pass | To do | |
| T-COM-024 | Reminder job: find overdue incidents, remind Comms Lead or IC once per overdue period, set overdue flag, stop at Resolved/Closed/Cancelled. | AC-04.3, AC-04.6, OP-5, NFR-02 | T-COM-023; 06-people-oncall: current IC and Comms Lead | TC-COM-022, 023, 024, 026, 028, 029, 030 pass | To do | |
| T-COM-025 | React to incident events: SEV3/SEV4 status change prompts Comms Lead/IC; severity change applies new cadence at once. | AC-04.4, AC-04.5 | T-COM-024; 04-incident-management: status and severity events | TC-COM-025, 027 pass | To do | |
| T-COM-026 | Overdue flag provider for `04` header and `10` dashboard; "⏰ Update overdue" badge on Screens 1 and 7. | AC-04.3, §7, NFR-09 | T-COM-024 | TC-COM-061, 022 (UI part) pass | To do | |
| T-COM-027 | Slack as a subscription channel. | AC-05.2, BR-1 | T-COM-021; 02-notifications-integrations: Slack DM | TC-COM-035 (v1 part) passes | To do | |
| T-COM-028 | Broadcast channels: Admin configuration (403 for others) and posting of stakeholder updates; never for private incidents. | AC-06.1, AC-06.2, AC-06.3 | T-COM-021; 02-notifications-integrations: Slack channel post | TC-COM-011 (broadcast part), 039, 040, 041 pass | To do | |
| T-COM-029 | Degraded-mode banner for Slack failures. | BR-2, NFR-11 | T-COM-018, T-COM-028 | TC-COM-042 passes | To do | |
| T-COM-030 | Private incident rules across updates, comments, subscriptions, mentions and status page. | AC-05.4, AC-08.3, BR-3 | T-COM-021; 04-incident-management: private membership check | TC-COM-036, 048, 054, 056 pass | To do | |
| T-COM-031 | Slack "post update" handler using the same validation and permissions. | §7, AC-01.2, §3 | T-COM-005; 02-notifications-integrations: Slack app routing | TC-COM-062 passes | To do | |
| T-COM-032 | UI Screen 5: Admin cadences, templates and broadcast channels inside the Admin console shell, with 403 state. | AC-03.1, AC-04.1, AC-06.1 | T-COM-022, T-COM-023, T-COM-028; 01-access-administration: Admin console shell | TC-COM-015, 020, 039 (UI parts) pass | To do | |
| T-COM-033 | Apply open UX finding UX-COM-01 (overdue badge opens post form). | ux-review.md §5 | T-COM-026 | Finding re-checked on built UI and marked Fixed | To do | |
| T-COM-034 | v1 module verification: all P0 and P1 tests green; repeat ux-review on built UI. | All P1 AC | T-COM-021–T-COM-033 | All TCs listed in T-COM-001 and T-COM-021 pass | To do | |

## Later (P2)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-COM-035 | Write automated tests for all P2 cases before implementation. | test-cases.md §4 (P2) | T-COM-034 | Tests exist for TC-COM-044, 045, 057–059; all run red | To do | |
| T-COM-036 | Approval step: when enabled, hold stakeholder updates as "Pending approval"; publish and fan out on approval. | AC-07.1 | T-COM-035 | TC-COM-044 passes | To do | |
| T-COM-037 | Approver permission rule. | AC-07.1, §3, OP-4 | T-COM-036 | TC-COM-045 passes | Blocked (OP-4) | |
| T-COM-038 | Per-incident Slack channel: create once, invite responders, store name on incident; purge does not call Slack. | AC-10.1, AC-10.3 | T-COM-035; 02-notifications-integrations: Slack create channel | TC-COM-057, 059 pass | To do | |
| T-COM-039 | Mirror key messages from the incident Slack channel to the timeline (selection rule must be stated in Spec before build; see Plan §8). | AC-10.2 | T-COM-038 | TC-COM-058 passes | To do | |
| T-COM-040 | UI Screen 8: pending-approval state and Slack channel card. | AC-07.1, AC-10.1 | T-COM-036, T-COM-038 | TC-COM-044 (UI part) passes | To do | |
| T-COM-041 | Later module verification: all tests green; repeat ux-review on built UI. | All P2 AC | T-COM-035–T-COM-040 | All TCs pass except those blocked by OP-4 | To do | |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
