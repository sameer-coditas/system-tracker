# Module 06 — People, Roles & On-call — Implementation Plan

| Field | Value |
|---|---|
| Module | `06-people-oncall` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

This module gets the right people onto an incident and keeps clear who is doing what: incident roles, joining and following, the built-in on-call rota, paging and escalation, a live "who's here" list and the war-room link.

Goals:

- The declarer becomes IC; there is exactly one IC at any moment (FR-PPL-01, FR-PPL-02, BR-1).
- Declaring an incident pages the owning team's current primary on-call, from the built-in rota only, within 30 s (FR-PPL-05, FR-PPL-06, BR-3, NFR-02).
- Everyone can see who is on call now and their own shifts; everyone on an incident can see who is involved, live (FR-PPL-07, FR-PPL-09).
- In v1: unacknowledged pages escalate (primary → secondary → team lead) by email, Slack DM and in-app only; war-room link in the incident header (FR-PPL-08, FR-PPL-10).

Phases: MVP = FR-PPL-01 to 07 and 09 (P0). v1 = FR-PPL-08 and 10 (P1), plus Slack DM channel and private-incident access. Later = none.

## 2. Inputs to read before starting

1. `requirement.md` v1.1 — especially §5.2, §7 (paging per severity), §8 (OnCallRota, OnCallOverride, IncidentRole), §9 US-1 and US-1a, §10 (NFR-02, 03, 05, 08, 09, 10, 11), §11, §15.
2. `modules/06-people-oncall/Spec.md`.
3. `modules/06-people-oncall/test-cases.md`.
4. `modules/06-people-oncall/tasks.md` (follow its idempotency protocol).
5. `modules/06-people-oncall/design.html`.
6. `modules/06-people-oncall/ux-review.md`.
7. §7 "Interfaces" of the Spec.md of modules 01, 02, 03, 04, 05, 07, 09, 11.

## 3. Dependencies

Must exist first:

| Module | Capability needed | Needed by |
|---|---|---|
| 01-access-administration | Users, global roles, teams with members and lead, permission check | T-PPL-002, T-PPL-004, T-PPL-005 |
| 01-access-administration | Severity paging rules readable (AC-04.3 of 01) | T-PPL-008, T-PPL-024 |
| 01-access-administration | Audit write (v1) | T-PPL-032 |
| 02-notifications-integrations | Send notification (in-app, email; Slack DM in v1) with retries and delivery status | T-PPL-005, T-PPL-009, T-PPL-023 |
| 02-notifications-integrations | Slack "acknowledge page" action (v1) | T-PPL-025 |
| 03-service-catalog | Owning team of each service | T-PPL-008 |
| 04-incident-management | Incident entity; events: declared, service added, severity changed; private flag and invited members (v1) | T-PPL-002, T-PPL-005, T-PPL-008, T-PPL-027 |
| 05-timeline-documentation | Consumes this module's events (role assigned, joined/left, page sent/acknowledged, escalated) | T-PPL-005 – T-PPL-007, T-PPL-024 |
| 11-data-retention | Purge job calling deletion hooks | T-PPL-013 |

Depend on this module:

| Module | Uses |
|---|---|
| 04-incident-management | Who's here, IC display and war-room link in the incident page/header |
| 05-timeline-documentation | Role, join/leave, page, acknowledgement and escalation events; "acknowledged at" for TTA |
| 07-communication | Current IC and Comms Lead (reminders) |
| 09-postmortem | Current IC (default postmortem owner) and responders |
| 10-dashboards-reporting | Roles ("my roles" on Home) |
| 11-data-retention | Deletion hook; IC for pre-deletion warnings |

## 4. Design

Follows requirement.md §11 (non-binding): single-page web app, REST API with WebSocket/SSE, PostgreSQL, job queue (notifications, escalations, on-call handoffs).

### 4.1 Data model

| Entity | Fields | Constraints and relationships | Indexes |
|---|---|---|---|
| OnCallRota | id, team, rotation length, start date, ordered members, handoff time, time zone | One team per rota; rotation length > 0 (default 1 week); handoff time and zone required; members are users | By team |
| OnCallOverride | id, rota, user (cover), replaces user, start, end, reason | End after start; reason required; belongs to a rota | By rota and time range |
| IncidentRole | incident, user, role, assigned at, assigned by, unassigned at | Role is one of IC, Comms Lead, Scribe, SME; at most one IC row with empty unassigned at per incident (enforced by a uniqueness rule on active IC) | By incident and active state; by user and active state |
| Page | incident, target (team or user), paged user, sent at, acknowledged by, acknowledged at, escalation step (primary, secondary, team lead) | Belongs to an incident; one row per step | By incident; by paged user and unacknowledged |
| Incident participant | incident, user, kind (responder or observer), joined at, left at | One active row per incident and user | By incident and active state |
| Incident (owned by 04) | acknowledged at, war-room URL | Written by this module: acknowledged at once (first ack); war-room URL must be a valid web link | — |

Rotas and overrides are not tied to an incident and are not touched by the incident retention purge. Roles, participants and pages are deleted with their incident (T-PPL-013).

### 4.2 Domain services

| Service | What it does | Rules enforced |
|---|---|---|
| Rota engine | Computes primary and secondary for a team at any instant: finds the period from start date, rotation length and handoff time in the rota zone; picks members by order; applies overrides | AC-06.1, AC-06.3, AC-06.4, BR-3 |
| Rota management | Create/update rotas and overrides with validation; Admin only | AC-06.1, AC-06.2, AC-06.5, Spec §3, OP-6 (provisional) |
| Role service | Declarer → IC on declaration; assign/reassign; atomic IC replacement; notify assignee; emit events | AC-01.1–01.3, AC-02.1–02.3, BR-1, OP-1 (provisional) |
| Participation service | Join, follow, leave; access checks | AC-03.1–03.3 |
| Paging service | Manual page (team → current primary, or person); acknowledge own page; first ack sets incident acknowledged at | AC-04.1–04.3, AC-05.3 |
| Auto-page handler | On declared / service added / severity changed: apply §7 rule per severity to each affected service's owning team | AC-05.1, AC-05.2, BR-2 |
| Escalation (v1) | Schedules and runs escalation steps; stops on acknowledgement | AC-08.1–08.4 |
| War-room service (v1) | Validates and stores the war-room URL | AC-10.1 |
| Access guard | Role checks of Spec §3 and incident privacy, server-side | Spec §3, NFR-05 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /incidents/{id}/people | Who's here: participants and roles | Any user with access | AC-09.1 |
| POST | /incidents/{id}/roles | Assign a role (IC assignment replaces the current IC) | IC, Admin (OP-1 provisional) | AC-01.2, AC-02.1, AC-02.2 |
| POST | /incidents/{id}/participants | Join as responder or follow as observer | Join: Responder, Admin; Follow: any user with access | AC-03.1, AC-03.2 |
| DELETE | /incidents/{id}/participants/me | Leave or stop following | The participant | AC-03.3 |
| POST | /incidents/{id}/pages | Page a team or a person | IC, Admin (OP-1 provisional) | AC-04.1 |
| POST | /pages/{pageId}/acknowledge | Acknowledge own page | The paged user | AC-05.3, AC-08.2 |
| GET | /on-call/now | Current primary and secondary per team | Any user | AC-07.1 |
| GET | /on-call/my-shifts | Upcoming shifts of the caller | Any user | AC-07.2 |
| GET | /teams/{teamId}/rota | Read a rota and its overrides | Any user (read-only) | AC-06.1 |
| PUT | /teams/{teamId}/rota | Create or update a rota | Admin | AC-06.1 |
| POST | /teams/{teamId}/rota/overrides | Add an override | Admin | AC-06.2 |
| DELETE | /teams/{teamId}/rota/overrides/{overrideId} | Remove an override | Admin | AC-06.2 |
| PUT | /incidents/{id}/war-room (v1) | Set or replace the war-room URL | Admin, IC, Responder (OP-5 provisional) | AC-10.1 |

There is no endpoint for an external on-call source (AC-06.5). Every endpoint returns 403 for callers without permission or without access to a private incident. The Slack acknowledge action from module 02 calls the same acknowledge service.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Auto-page | Incident declared, service added, severity changed (from 04) | On event; SEV1/SEV2 immediately | Keyed by incident, team and triggering event; re-delivery never sends a second page for the same trigger |
| Page delivery | Page created | On event, through module 02 (which retries) | Keyed by page id and channel |
| Escalation step (v1) | Page created | Delayed by the configured time for the incident's severity (SEV1 default 5 min) | Keyed by page and step; skipped if the page is acknowledged; a step already sent is never re-sent |
| On-call handoff | — | Not needed: the rota engine computes on-call on demand at any instant, so handoffs need no job and no notification (none is specified) | — |
| Deletion hook | Called by module 11 purge | Daily (owned by 11) | Deleting already-deleted records is a no-op |

### 4.5 Real-time events

| Event | Published to | When |
|---|---|---|
| People changed (joined, left, followed, role assigned/ended) | Incident channel | After commit (AC-09.2, NFR-03) |
| Page sent / acknowledged / escalated | Incident channel | After commit |
| War-room link changed (v1) | Incident channel | After commit |

Events emitted to module 05 for the timeline: role assigned, joined/left, page sent, page acknowledged, escalated (Spec §7). "Acknowledged at" is passed to module 05 metrics.

### 4.6 Notifications sent (through module 02)

| Who | When | Channels |
|---|---|---|
| Assigned user | A role is assigned to them | In-app, email; Slack DM in v1 |
| Owning team's primary on-call | Incident declared / service added / severity changed, per §7 rule | In-app, email; Slack DM in v1 |
| Paged team primary or person | IC (or Admin) pages them | In-app, email; Slack DM in v1 |
| Secondary, then team lead (v1) | Page not acknowledged within the configured time | In-app, email, Slack DM |
| Observers | Incident notifications they follow (content sent by the owning modules) | As configured in module 02 / 07 |

No SMS, phone call or external on-call tool is used (AC-08.4, §2.2).

### 4.7 UI screens

| design.html screen | Built in | Tasks |
|---|---|---|
| Screen 1 — Incident people, paging, war room | MVP (escalation, war room, Slack label in v1) | T-PPL-014, T-PPL-028 |
| Screen 2 — Assign or reassign a role | MVP | T-PPL-014 |
| Screen 3 — Page a team or person | MVP (escalation preview in v1) | T-PPL-014, T-PPL-028 |
| Screen 4 — Who's on call now, my shifts | MVP | T-PPL-015 |
| Screen 5 — Rota and overrides (Admin) | MVP | T-PPL-016 |
| Screen 6 — Viewer, private 403 | MVP | T-PPL-014 |
| Screen 7 — Mobile: acknowledge, on-call now | MVP (escalation countdown, war room in v1) | T-PPL-015, T-PPL-028 |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | ACs satisfied | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-PPL-001 | — | Tests exist and fail/pend |
| 2. Data model | T-PPL-002 | Spec §6 | TC-PPL-033 (data) |
| 3. Rota engine and management | T-PPL-003, T-PPL-004 | AC-06.1–06.5, BR-3 | TC-PPL-033–041 |
| 4. Roles and participation | T-PPL-005, T-PPL-006 | AC-01.1–01.3, AC-02.1–02.3, AC-03.1–03.3, BR-1 | TC-PPL-001–008, 010–014 |
| 5. Paging and auto-page | T-PPL-007, T-PPL-008, T-PPL-009 | AC-04.1–04.3, AC-05.1–05.3, BR-2 | TC-PPL-016, 017, 019–024, 026, 028–031, 055 |
| 6. API, real-time, interfaces | T-PPL-010, T-PPL-011, T-PPL-012, T-PPL-013 | AC-09.1, AC-09.2, Spec §7 | TC-PPL-057, 062, 063 |
| 7. UI | T-PPL-014, T-PPL-015, T-PPL-016 | AC-07.1, AC-07.2 and UI side of above; NFR-08, NFR-09 | TC-PPL-042–046, 056, 061 |
| 8. UX findings and verification | T-PPL-017, T-PPL-018 | — | All MVP TCs |

T-PPL-019 (OP-3), T-PPL-020 (OP-4) and T-PPL-021 (OP-7) stay Blocked.

### Phase v1 (P1)

| Step | Tasks | ACs satisfied | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-PPL-022 | — | Tests exist and fail/pend |
| 2. Slack DM channel | T-PPL-023 | AC-04.2, AC-08.4 | TC-PPL-018, 032 |
| 3. Escalation and Slack acknowledge | T-PPL-024, T-PPL-025 | AC-08.1–08.4 | TC-PPL-047–053 |
| 4. War-room link | T-PPL-026 | AC-10.1 | TC-PPL-059, 060 |
| 5. Private incidents | T-PPL-027 | AC-03.2, NFR-05 | TC-PPL-015 |
| 6. Audit of rota changes | T-PPL-032 | FR-ADM-05 | TC-PPL-064 |
| 7. UI | T-PPL-028 | AC-08.1, AC-10.2 | TC-PPL-058 |
| 8. UX findings and verification | T-PPL-029, T-PPL-030 | — | All non-blocked TCs |

T-PPL-031 (OP-2) stays Blocked.

### Phase Later (P2)

None.

## 6. Test strategy

- Test-first: each phase starts by turning its cases in `test-cases.md` into failing tests (T-PPL-001, T-PPL-022).
- **Unit:** rota engine (periods, handoff boundaries, rota zone and clock changes, overrides at range edges, rotation length), validation of rotas, overrides, roles and URLs.
- **Integration:** role invariants under concurrency, 403 for every role, auto-page rules per severity, first-ack rule, escalation timing with a controllable clock, notification requests to module 02 (stubbed), degraded mode, interfaces to 05, 07, 09, 11.
- **Integration / performance:** page within 30 s (TC-PPL-028); who's here within 2 s (TC-PPL-057).
- **E2E:** who's here, on-call views, rota screen, Viewer states, 360 px mobile acknowledge, non-color roles and states.
- Escalation and paging tests always use a controllable clock; permission tests always call the API directly.

## 7. Definition of done

**MVP:** T-PPL-001 to T-PPL-018 Done; all MVP TCs pass (TC-PPL-009, 025, 027 pending as Blocked); a SEV1 declared against a service with a rota pages the primary within 30 s; no external on-call source, SMS or phone channel exists; UX review repeated on the built UI.

**v1:** T-PPL-022 to T-PPL-030 and T-PPL-032 Done; all non-blocked TCs pass; escalation runs end-to-end with Slack acknowledgement; UX review repeated.

**Later:** not applicable.

## 8. Risks and open points

| Item | Handling in this plan |
|---|---|
| OP-1 Admins assigning roles and paging | Follow Spec §3 provisional reading: Admins may (TC-PPL-004, 021). |
| OP-2 SEV2/SEV3 escalation defaults | Only SEV1 default (5 min) built; T-PPL-031 Blocked. |
| OP-3 Business hours for SEV3 | SEV3 auto-page not built; T-PPL-019 Blocked. |
| OP-4 No rota / no one on call | No behaviour built beyond showing "No rota"; T-PPL-020 Blocked. |
| OP-5 Who sets the war-room link | Follow Spec §3 provisional reading: Admin, IC and Responders (TC-PPL-060). |
| OP-6 Team-lead rota rights | Follow Spec §3 / FR-ADM-03: Admins only (TC-PPL-040). |
| OP-7 Several roles per person; several SMEs/Scribes | Not decided; T-PPL-021 Blocked. Until resolved, the role service must not add rules beyond "one IC at a time". |
| Gap: rotation order | Plan reads "ordered members giving primary and secondary" as advancing one place per period (TC-PPL-035). Stop and ask if the Spec owner reads it differently. |
| Gap: wait before the team-lead step and lead equal to primary/secondary | Not specified; TC-PPL-048 checks order only. Stop and ask before choosing a delay. |
| Gap: where the escalation time is configured | Not named in any Spec; plan assumes it sits with the severity paging rule from module 01 (AC-04.3 of 01). Stop and ask if 01 does not provide it. |
| Gap: escalation for pages to a named person (no secondary) | Not specified; escalation is built for team pages; ask before extending. |
| Risk: 30 s paging under load | Measure with TC-PPL-028 before MVP sign-off. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`; read it first and update it after each task (status and Updated date).
2. Never implement beyond `Spec.md`: no SMS/phone, no PagerDuty/Opsgenie or other external on-call source, no Microsoft Teams, no handoff notifications.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; `requirement.md` wins once confirmed.
4. Do not resolve open points; blocked tasks stay blocked until `Spec.md` changes. Where the Spec gives a provisional reading, follow it and cite the OP.
5. Write tests from `test-cases.md` before the implementation of each task.
6. Build screens to match `design.html` and apply open findings from `ux-review.md` as listed in tasks.
