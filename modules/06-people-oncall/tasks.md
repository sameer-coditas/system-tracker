# Module 06 — People, Roles & On-call — Tasks

| Field | Value |
|---|---|
| Module | `06-people-oncall` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is Done.
3. For a task In progress, run its Verify check first; resume it, don't start over or duplicate artifacts.
4. Start a task only when everything in Depends on is Done.
5. Set In progress when starting; set Done only when its Verify check passes; fill Updated with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when Spec.md is updated.

Status values: To do / In progress / Done / Blocked (OP-n).

Dependencies on other modules are written as "<module folder>: <capability>".

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-PPL-001 | Write the MVP tests from test-cases.md (TC-PPL-001–008, 010–014, 016, 017, 019–024, 026, 028–031, 033–046, 055–057, 061–063) as failing or pending tests, plus pending tests for the blocked cases TC-PPL-009, 025, 027. | test-cases.md §4 | — | All listed tests exist and fail or are pending for the right reason | To do | |
| T-PPL-002 | Create the data model: OnCallRota, OnCallOverride, IncidentRole, Page record, Incident participant; write access to Incident "acknowledged at". Include indexes listed in Plan.md §4.1. | Spec §6; AC-06.1, AC-06.2, AC-01.3 | 01-access-administration: users and teams; 04-incident-management: Incident entity | Schema matches Plan.md §4.1; TC-PPL-033 data assertions pass | To do | |
| T-PPL-003 | Build the rota engine: primary and secondary for any moment from rotation length, start date, ordered members, handoff time and rota zone, with overrides applied. | AC-06.1, AC-06.3, AC-06.4 | T-PPL-002 | TC-PPL-035, TC-PPL-036, TC-PPL-037, TC-PPL-039 pass | To do | |
| T-PPL-004 | Build the rota and override management service: create/update rota, add/remove override, validation, Admin-only, rota as the only on-call source. | AC-06.1, AC-06.2, AC-06.5; BR-3; Spec §3; OP-6 (provisional: Admin only) | T-PPL-003; 01-access-administration: permission check | TC-PPL-033, TC-PPL-034, TC-PPL-038, TC-PPL-040, TC-PPL-041 pass | To do | |
| T-PPL-005 | Build the role service: declarer becomes IC on "incident declared"; assign/reassign roles; exactly one IC at a time (atomic replace); notify assigned user; emit role events to module 05. | AC-01.1–01.3, AC-02.1–02.3; BR-1; Spec §3; OP-1 (provisional: Admin allowed) | T-PPL-002; 04-incident-management: incident declared event; 02-notifications-integrations: send notification | TC-PPL-001–008, TC-PPL-010 pass | To do | |
| T-PPL-006 | Build the participation service: join as responder (Responder/Admin), follow as observer (any user with access), leave; emit joined/left events. | AC-03.1–03.3 | T-PPL-002 | TC-PPL-011, TC-PPL-012, TC-PPL-013, TC-PPL-014 pass | To do | |
| T-PPL-007 | Build the paging service: page a team (its current primary) or a person from the incident; acknowledge (own page only); first acknowledgement sets the incident's acknowledged at; emit page and ack events. | AC-04.1–04.3, AC-05.3; Spec §3; OP-1 (provisional: Admin allowed) | T-PPL-003, T-PPL-005 | TC-PPL-016, 017, 019, 020, 021, 029, 055 pass | To do | |
| T-PPL-008 | Build the auto-page consumer: on incident declared, service added or severity changed, page each affected service's owning team primary per §7 (SEV1/SEV2 immediately at all hours, SEV4 none). | AC-05.1; BR-2 | T-PPL-007; 03-service-catalog: service owning team; 01-access-administration: severity paging rules; 04-incident-management: declared / service added / severity changed events | TC-PPL-022, 023, 024, 026, 030 pass | To do | |
| T-PPL-009 | Send pages through module 02 (in-app and email in MVP) within 30 s; keep paging working when email fails (in-app first, retries by 02, banner). | AC-04.2, AC-05.2; NFR-02, NFR-10, NFR-11 | T-PPL-007; 02-notifications-integrations: send notification with retry and delivery-status | TC-PPL-028, TC-PPL-031 pass | To do | |
| T-PPL-010 | Expose the MVP API (Plan.md §4.3) with server-side 403 checks. | Spec §3 | T-PPL-004 – T-PPL-008 | TC-PPL-003, 010, 013, 020, 040, 055 pass | To do | |
| T-PPL-011 | Publish real-time events: who's here changed (join, leave, role), page sent/acknowledged. | AC-09.1, AC-09.2; NFR-03 | T-PPL-010 | TC-PPL-057 passes | To do | |
| T-PPL-012 | Provide the "current IC and Comms Lead" read interface to modules 07 and 09. | Spec §7 | T-PPL-005 | TC-PPL-062 passes | To do | |
| T-PPL-013 | Provide the deletion hook for module 11: remove a purged incident's roles, participants and page records. | NFR-07; 11-data-retention Spec §7 | T-PPL-002; 11-data-retention: purge job calls module deletion hooks | TC-PPL-063 passes | To do | |
| T-PPL-014 | Build the incident people UI: design.html Screen 1 (MVP parts), Screen 2, Screen 3, Screen 6 — who's here, assign/reassign, page dialog, join/follow/leave, Viewer and 403 states, degraded banner. | AC-01.2, AC-02.1–02.2, AC-03.1–03.3, AC-04.1, AC-09.1; NFR-09, NFR-11 | T-PPL-010, T-PPL-011 | TC-PPL-011, 056, 061 pass; Screens 1, 2, 3, 6 states reproduced | To do | |
| T-PPL-015 | Build the on-call views: design.html Screen 4 and Screen 7 — who's on call now, my upcoming shifts, mobile acknowledge. | AC-07.1, AC-07.2, AC-05.3; NFR-08 | T-PPL-003, T-PPL-007 | TC-PPL-042, 043, 044, 045, 046 pass | To do | |
| T-PPL-016 | Build the rota admin UI: design.html Screen 5 — rota form, ordered members, overrides, validation, read-only for non-Admins. | AC-06.1, AC-06.2; Spec §3 | T-PPL-004 | TC-PPL-033, 034, 038, 040 (UI parts) pass | To do | |
| T-PPL-017 | Apply the open UX findings that affect MVP screens: UX-PPL-03, 05, 06, 07, 08, 09, 10. | ux-review.md §5 | T-PPL-014, T-PPL-015, T-PPL-016 | Each finding re-checked on the built UI and marked in ux-review.md | To do | |
| T-PPL-018 | MVP module verification: run all MVP tests, repeat the UX review on the built UI, confirm nothing beyond Spec.md (no SMS/phone, no external on-call tool). | All P0 ACs | T-PPL-001 – T-PPL-017 | All MVP TCs listed in T-PPL-001 pass (blocked ones stay pending); ux-review.md updated | To do | |
| T-PPL-019 | SEV3 paging during business hours. | AC-05.1 | T-PPL-008 | TC-PPL-025 passes | Blocked (OP-3) | |
| T-PPL-020 | Behaviour when a team has no rota or no one on call. | AC-05.1, AC-04.1 | T-PPL-008 | TC-PPL-027 passes | Blocked (OP-4) | |
| T-PPL-021 | Rules for one user holding several roles and for several SMEs/Scribes. | AC-02.1 | T-PPL-005 | TC-PPL-009 passes | Blocked (OP-7) | |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-PPL-022 | Write the v1 tests from test-cases.md (TC-PPL-015, 018, 032, 047–053, 058–060, 064) as failing or pending tests, plus pending TC-PPL-054. | test-cases.md §4 | T-PPL-018 | All listed tests exist and fail or are pending for the right reason | To do | |
| T-PPL-023 | Add Slack DM as a page channel (via module 02) and keep in-app/email working when Slack fails. | AC-04.2, AC-08.4; NFR-11 | T-PPL-022; 02-notifications-integrations: Slack DM delivery | TC-PPL-018, TC-PPL-032 pass | To do | |
| T-PPL-024 | Build the escalation job: after the configured time (default 5 min for SEV1) without acknowledgement, page the secondary, then the team lead; stop on acknowledgement; emit each step; idempotent per page and step. | AC-08.1, AC-08.2, AC-08.3, AC-08.4 | T-PPL-022, T-PPL-007; 01-access-administration: severity paging rule readable (escalation time assumed part of it — see Plan.md §8) | TC-PPL-047, 048, 049, 051, 052, 053 pass | To do | |
| T-PPL-025 | Handle "acknowledge page" from Slack (action delivered by module 02). | AC-08.2; FR-INT-06 | T-PPL-024; 02-notifications-integrations: Slack acknowledge action | TC-PPL-050 passes | To do | |
| T-PPL-026 | Build the war-room link service and API: set/replace a valid video call URL on the incident; who may set per Spec §3 (Responder allowed, provisional OP-5). | AC-10.1; Spec §3 | T-PPL-022 | TC-PPL-058 (API part), 059, 060 pass | To do | |
| T-PPL-027 | Enforce private-incident access on join and follow. | AC-03.2; NFR-05 | T-PPL-006; 04-incident-management: private flag and invited members | TC-PPL-015 passes | To do | |
| T-PPL-028 | Build the v1 UI: escalation status and preview (Screen 1, Screen 3, Screen 7), war-room link in the incident header and edit control (Screen 1, Screen 6, Screen 7), Slack DM channel label. | AC-08.1, AC-10.2, AC-04.2 | T-PPL-023, T-PPL-024, T-PPL-026 | TC-PPL-058 (UI part) passes; Screens 1, 3, 7 P1 elements reproduced | To do | |
| T-PPL-029 | Apply the open UX findings that affect v1 screens: UX-PPL-04, UX-PPL-11. | ux-review.md §5 | T-PPL-028 | Findings re-checked on the built UI and marked in ux-review.md | To do | |
| T-PPL-030 | v1 module verification: run all MVP and v1 tests, repeat the UX review, confirm nothing beyond Spec.md. | All P0 and P1 ACs | T-PPL-022 – T-PPL-029, T-PPL-032 | All non-blocked TCs pass; ux-review.md updated | To do | |
| T-PPL-031 | Default escalation times for SEV2 and SEV3. | AC-08.1 | T-PPL-024 | TC-PPL-054 passes | Blocked (OP-2) | |
| T-PPL-032 | Write an audit entry (via module 01) for every rota and override change. | FR-ADM-05; 01-access-administration Spec AC-05.1 | T-PPL-004; 01-access-administration: audit write available | TC-PPL-064 passes | To do | |

## Phase Later (P2)

Spec.md has no P2 requirements for this module. No tasks.

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
