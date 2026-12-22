# Module 07 — Communication & Updates — Implementation Plan

| Field | Value |
|---|---|
| Module | `07-communication` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

This module keeps everyone informed during an incident. It delivers:

- Structured status updates (status, impact, what's being done, next update time) with an internal or stakeholder audience (FR-COM-01, FR-COM-02, P0).
- Subscriptions to an incident, a service, or all SEV1/SEV2 incidents (FR-COM-05, P0).
- An internal, login-only status page (FR-COM-08, P0).
- An incident discussion thread with @mentions (FR-COM-09, P0).
- Templates, cadence reminders with an "Update overdue" badge, and Slack broadcasts (FR-COM-03, -04, -06, P1).
- An optional approval step and a per-incident Slack channel (FR-COM-07, -10, P2).

Goals: stakeholders are never left waiting (US-3), stakeholders get one clear picture without reading the engineering discussion (US-2), updates reach people within 30 s (NFR-02) and show on screen within 2 s (NFR-03).

## 2. Inputs to read before starting

| Input | Why |
|---|---|
| `requirement.md` v1.1 (§5.4, §7, §8, §9 US-2/US-3, §10, §11) | Source of truth |
| `modules/07-communication/Spec.md` | ACs, BRs, permissions, open points |
| `modules/07-communication/test-cases.md` | Tests to write first |
| `modules/07-communication/tasks.md` | Order of work and status; follow its idempotency protocol |
| `modules/07-communication/design.html` | Screens 1–8 |
| `modules/07-communication/ux-review.md` | Open findings to apply |
| §7 Interfaces of `01`, `02`, `03`, `04`, `05`, `06`, `10`, `11` Spec.md | Contracts this module uses and provides |

## 3. Dependencies

### 3.1 Must exist first

| Module | Capability needed | Needed for |
|---|---|---|
| `01-access-administration` | Current user, role, time zone; permission check; audit write; severity definitions with update cadence; Admin console shell | All tasks; cadence (T-COM-023); Admin screen (T-COM-032) |
| `02-notifications-integrations` | Send notification (in-app, email; Slack in v1); delivery health for banners; Slack channel post, create channel and app routing | Fan-out, reminders, mentions, broadcasts, degraded banner, Slack handler |
| `03-service-catalog` | Service list; current service status | Service subscriptions; status page |
| `04-incident-management` | Incident entity, incident page shell, status and severity events, private-membership check | Everything incident-scoped |
| `05-timeline-documentation` | Accepts "update published", "reminder sent", "comment added" events | AC-01.3 |
| `06-people-oncall` | Current IC and Comms Lead of an incident | Reminders (AC-04.3), prompts (AC-04.4) |
| `11-data-retention` | Deletion hook registry | AC-09.3, BR-3 |

### 3.2 Modules that depend on this one

| Module | Uses |
|---|---|
| `04-incident-management` | Latest stakeholder update, next-update-due, overdue flag for the incident header |
| `10-dashboards-reporting` | Overdue flag for the home dashboard |
| `02-notifications-integrations` | Slack "post update" handler (FR-INT-06) |
| `05-timeline-documentation` | Events emitted by this module |

## 4. Design (follows requirement.md §11, non-binding)

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| StatusUpdate | id; incident; audience (internal / stakeholder); current status; impact; what's being done; next update due (UTC); published by; published at (UTC); approval state (P2: pending / approved) | All four parts and audience required (AC-01.2, AC-02.1); times in UTC | Belongs to one Incident; published by one User | incident + published at (latest update); incident + audience + published at (latest stakeholder update) |
| Subscription | id; user; target type (incident / service / severity group SEV1–SEV2); target id; channels (in-app, email; Slack from P1) | One subscription per user per target; at least one channel; target incident must be visible to the user (AC-05.4) | Belongs to one User; points at Incident or Service | target type + target id (fan-out lookup); user (My subscriptions) |
| Comment | id; incident; author; body; mentions (list of users); created at (UTC) | Author must be Responder or Admin (§3, OP-3) | Belongs to one Incident | incident + created at |
| Update template (P1) | id; severity; incident status; default text for status, impact, what's being done | One per severity + status pair | — | severity + status |
| Cadence setting (P1) | read from severity definitions in `01` (SEV1 30 min, SEV2 60 min, SEV3/4 on status change) | Admin-only change, audited | Owned by `01` severity definition (see §8) | — |
| Reminder state (P1) | incident; due time reminded; reminded at; overdue flag | One reminder per incident per due time (idempotency) | Belongs to one Incident | incident |
| Broadcast channel (P1) | id; Slack channel; scope (company-wide or team) | Admin-only, audited | Optional link to Team | — |
| Incident.Slack channel (P2) | channel name written on Incident | Set once | On Incident | — |

All incident-scoped rows are removed by this module's deletion hook when `11` purges the incident (BR-3, AC-09.3). Service and severity subscriptions are not incident-scoped and stay.

### 4.2 Domain rules / services

| Service | What it does | Rules enforced |
|---|---|---|
| Update service | Validates and publishes updates; emits timeline event; computes latest stakeholder update and next-update-due | AC-01.1, AC-01.2, AC-01.3, AC-02.1, AC-02.4; posting permission §3 / OP-1 |
| Audience and visibility policy | Decides who may read which update | AC-02.3 (internal hidden from Viewers, OP-2); private incidents BR-3 |
| Fan-out service | On stakeholder publish: notify incident subscribers, affected-service subscribers, SEV1/SEV2 subscribers when the incident is SEV1/SEV2; request Slack broadcast (P1) | AC-02.2, AC-05.3, FR-COM-05, AC-05.4, AC-06.2, AC-06.3, NFR-02 |
| Subscription service | Create, edit, delete own subscriptions | AC-05.1, AC-05.2, AC-05.5, AC-05.4 |
| Status page service | Builds the status page view | AC-08.1, AC-08.2, AC-08.3 |
| Comment service | Stores comments, resolves @mentions, notifies | AC-09.1, AC-09.2, §3 / OP-3, BR-3 |
| Template service (P1) | Admin CRUD; returns matching template for severity + status | AC-03.1, AC-03.2 |
| Cadence service (P1) | Reads cadence for a severity; computes default next-update-due; reacts to severity and status changes | AC-04.1, AC-04.2, AC-04.4, AC-04.5 |
| Reminder service (P1) | Detects overdue, chooses recipient (Comms Lead, else IC), sets overdue flag, stops at Resolved/Closed/Cancelled | AC-04.3, AC-04.6, OP-5 |
| Approval service (P2) | Holds stakeholder updates pending approval | AC-07.1, OP-4 |
| Slack channel service (P2) | Creates incident channel, invites responders, mirrors key messages | AC-10.1–10.3 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /incidents/{id}/updates | List updates (internal filtered out for Viewers) | Any user with incident access | AC-02.3 |
| POST | /incidents/{id}/updates | Publish an update | Admin, Responder | AC-01.1, AC-01.2, §3 |
| GET | /incidents/{id}/updates/summary | Latest stakeholder update, next-update-due, overdue flag | Any user with incident access; `04`, `10` | AC-02.4, §7 |
| GET | /incidents/{id}/update-template | Matching template for the incident's severity and status (P1) | Admin, Responder | AC-03.2 |
| POST | /incidents/{id}/updates/{uid}/approve | Approve a pending update (P2) | Admin; others Blocked by OP-4 | AC-07.1 |
| GET | /me/subscriptions | List own subscriptions | Any user | AC-05.5 |
| POST | /me/subscriptions | Subscribe self | Any user | AC-05.1, AC-05.2 |
| PATCH / DELETE | /me/subscriptions/{sid} | Change channels / unsubscribe (own only, else 403) | Owner of the subscription | AC-05.5, §3 |
| GET | /status | Internal status page data (401 without login) | Any logged-in user | AC-08.1–08.3 |
| GET | /incidents/{id}/comments | List comments | Any user with incident access | AC-09.1 |
| POST | /incidents/{id}/comments | Add comment with @mentions | Admin, Responder | AC-09.1, AC-09.2, §3 |
| GET / POST / PATCH / DELETE | /admin/update-templates | Manage templates (P1) | Admin | AC-03.1 |
| GET / PATCH | /admin/update-cadences | Manage cadences (P1) | Admin | AC-04.1 |
| GET / POST / DELETE | /admin/broadcast-channels | Manage Slack channels (P1) | Admin | AC-06.1 |

Every call is checked server-side: denied calls return 403 (401 when not logged in); private incidents follow `04`'s membership check.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Fan-out stakeholder update | Stakeholder update published (or approved, P2) | Immediately; must hand off within 30 s | Keyed by update id + recipient; re-run never double-sends |
| Slack broadcast (P1) | Same | Immediately | Keyed by update id + channel |
| Cadence reminder check (P1) | Timer | Frequent enough to meet 30 s (for example every 15 s) | Keyed by incident + due time; one reminder per overdue period |
| SEV3/4 update prompt (P1) | Incident status-changed event | On event | Keyed by incident + status change id |
| @mention notification | Comment created | Immediately | Keyed by comment id + mentioned user |
| Slack channel create (P2) | Incident declared or enabled | On event | Stored channel name prevents a second channel |
| Retention deletion hook | Called by `11` purge | Daily via `11` | Deleting already-deleted rows is a no-op |

### 4.5 Real-time events (WebSocket/SSE)

| Event | Published / consumed | Audience |
|---|---|---|
| update.published | Published | Users viewing the incident (internal ones only to Responders/Admins) and the status page (stakeholder only) |
| update.overdue / update.overdue.cleared (P1) | Published | Incident viewers, home dashboard |
| comment.added | Published | Incident viewers |
| status page changed | Published | Status page viewers |
| incident status / severity changed | Consumed from `04` | Recompute cadence, prompts, status page |
| service status changed | Consumed from `03` | Status page |

### 4.6 Notifications sent (via `02`)

| Who | When | Channel |
|---|---|---|
| Subscribers of the incident, of its affected services, and of SEV1/SEV2 (when applicable) | Stakeholder update published | In-app, email (P0); Slack DM (P1) as chosen |
| Configured Slack channels (P1) | Stakeholder update on a non-private incident | Slack channel |
| Comms Lead, else IC (P1) | Next-update due time passes | Per `02` defaults |
| Comms Lead, else IC (P1) | SEV3/SEV4 status change | Per `02` defaults |
| Mentioned user | @mention in a comment | Per `02` defaults |

### 4.7 UI screens

| Screen in design.html | Built in task |
|---|---|
| Screen 1 — Incident page: updates and discussion | T-COM-012, T-COM-016, T-COM-026 |
| Screen 2 — Post update form | T-COM-013, T-COM-022, T-COM-023 |
| Screen 3 — Internal status page | T-COM-014 |
| Screen 4 — Subscriptions | T-COM-015, T-COM-027 |
| Screen 5 — Admin cadences, templates, channels (P1) | T-COM-032 |
| Screen 6 — Read-only and empty states | T-COM-016 |
| Screen 7 — Mobile 360 px | T-COM-017 |
| Screen 8 — Pending approval, Slack channel (P2) | T-COM-040 |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-COM-001 | — | All P0 tests exist and run red |
| 2. Data model | T-COM-002 | §6 | Migration check |
| 3. Updates core | T-COM-003, T-COM-004, T-COM-005 | AC-01.1–01.3, AC-02.1–02.4 | TC-COM-001–004, 007, 008, 010, 012, 013 |
| 4. Subscriptions and fan-out | T-COM-006, T-COM-007 | AC-05.1–05.3, AC-05.5 | TC-COM-011, 031–034, 037, 038 |
| 5. Status page and real time | T-COM-008, T-COM-009 | AC-08.1, AC-08.2, AC-08.4, AC-01.3 | TC-COM-005, 046, 047, 049 |
| 6. Discussion and retention | T-COM-010, T-COM-011 | AC-09.1–09.3, BR-3 | TC-COM-051–053, 055 |
| 7. Screens | T-COM-012–T-COM-017 | AC-01.4, AC-02.4, NFR-08 | TC-COM-006, 009, 014, 047, 051 |
| 8. Degraded mode | T-COM-018 | BR-2 | TC-COM-043 |
| 9. UX findings and verification | T-COM-019, T-COM-020 | NFR-09, BR-1 | All P0 TCs incl. TC-COM-050, 060 |

### Phase v1 (P1)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 10. Tests first | T-COM-021 | — | All P1 tests exist and run red |
| 11. Templates | T-COM-022 | AC-03.1, AC-03.2 | TC-COM-015–018 |
| 12. Cadence and reminders | T-COM-023, T-COM-024, T-COM-025, T-COM-026 | AC-04.1–04.6 | TC-COM-019–030, 061 |
| 13. Slack | T-COM-027, T-COM-028, T-COM-029, T-COM-031 | AC-05.2, AC-06.1–06.3, BR-2 | TC-COM-035, 039–042, 062 |
| 14. Private incidents | T-COM-030 | AC-05.4, AC-08.3, BR-3 | TC-COM-036, 048, 054, 056 |
| 15. Admin screen, UX, verification | T-COM-032, T-COM-033, T-COM-034 | AC-03.1, AC-04.1, AC-06.1 | All P0 + P1 TCs |

### Phase Later (P2)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 16. Tests first | T-COM-035 | — | P2 tests exist and run red |
| 17. Approval | T-COM-036, T-COM-037 (Blocked OP-4) | AC-07.1 | TC-COM-044 (045 blocked) |
| 18. Incident Slack channel | T-COM-038, T-COM-039 | AC-10.1–10.3 | TC-COM-057–059 |
| 19. Screen and verification | T-COM-040, T-COM-041 | — | All TCs except OP-4-blocked parts |

## 6. Test strategy

- **Test-first:** each phase starts by turning its cases in `test-cases.md` into failing automated tests (T-COM-001, -021, -035).
- **Unit:** validation (TC-COM-002, 010), cadence defaults (019). Fast, no database.
- **Integration:** API + database + queue with recording fakes for email and Slack; covers permissions (403), privacy, fan-out, reminders with a controllable clock, retention hook.
- **Integration / performance:** ≤ 2 s real-time (TC-COM-005, 049) and ≤ 30 s delivery (TC-COM-030, 034, 052) on production-like infrastructure with 200 concurrent viewers (NFR-04).
- **E2E:** browser flows for posting (click count, desktop and 360 px), status page, subscriptions, read-only states, accessibility scan (TC-COM-050).
- Boundary tests use exact times (due −1 s / +1 s; purge day 83 vs day 82).

## 7. Definition of done per phase

| Phase | Done when |
|---|---|
| MVP | T-COM-001–020 Done; all P0 TCs pass; no WCAG 2.1 AA violations; ux-review repeated on built UI with no open Critical/Major MVP finding |
| v1 | T-COM-021–034 Done; all P0 and P1 TCs pass; reminders proven idempotent; Slack failures degrade gracefully |
| Later | T-COM-035–041 Done except Blocked tasks; all unblocked TCs pass |

## 8. Risks and open points

| Item | Handling in this plan |
|---|---|
| OP-1 Who may post stakeholder updates | Follows Spec table: any Responder or Admin (TC-COM-008). Permission is a single policy so it can change if OP-1 is resolved differently. |
| OP-2 Viewers reading internal updates | Follows Spec reading "no" (TC-COM-013). |
| OP-3 Viewers commenting | Follows Spec table "no" (TC-COM-053). |
| OP-4 Who approves (P2) | Admin-approval only is tested; Responder approval **Blocked by OP-4** (T-COM-037). |
| OP-5 Reminders while Mitigated | Follows Spec reading: continue until Resolved (TC-COM-028). |
| Cadence ownership (`01` severity definition vs this module's §6 "cadence config") | Plan reads cadence from `01` and provides the Admin screen here (as `01` Spec §2.2 assigns the screen to `07`). If a conflict appears, stop and ask. |
| "Key message" selection for mirroring (AC-10.2) is not defined | T-COM-039 waits for the Spec to state the rule; do not invent one. |
| Whether an internal update resets the overdue state is not stated | Plan uses the stakeholder update's next-update-due (AC-02.4). Ask the Spec owner before T-COM-024. |
| Load: 200 viewers on a SEV1 page | Real-time events are per-incident channels; measured in TC-COM-005. |
| Slack/email outages | Fan-out is queued and retried by `02`; banners per BR-2. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`: read it first, skip Done tasks, resume In-progress tasks after running their Verify check.
2. Never implement beyond `Spec.md`. No public status page, no SMS/phone, no chat platform other than Slack, no data kept beyond the retention rules.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; do not choose.
4. Do not resolve open points. Follow provisional readings where the Spec gives them; leave Blocked tasks blocked.
5. Write the tests from `test-cases.md` before the feature code for each phase.
6. Update `tasks.md` (status, Updated date) after each task, and append to its change log if tasks are added.
