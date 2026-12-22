# Module 08 — Action Tracking — Implementation Plan

| Field | Value |
|---|---|
| Module | `08-action-tracking` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

This module makes sure every piece of incident work has an owner, a status and a due time (requirement.md Goal 4). It delivers:

- Action items inside an incident with title, description, owner, due time, priority, type (Mitigation / Follow-up) and status (Open, In Progress, Blocked, Done, Won't Do with reason) — FR-ACT-01 to -03, P0.
- Timeline entries for every change — FR-ACT-04, P0.
- A "My action items" view across incidents — FR-ACT-06, P0.
- Owner notifications on assignment and when overdue — FR-ACT-05, P1.
- A report of open follow-ups by team and age — FR-ACT-08, P1.
- Jira export with back-link, and flags on open items before their incident is deleted — FR-ACT-07, P2.

Success: US-4 (IC assigns and tracks work, nothing falls through the cracks) and US-5 (postmortem follow-ups reach their owners).

## 2. Inputs to read before starting

| Input | Why |
|---|---|
| `requirement.md` v1.1 (§2.1 Goal 4, §5.5, §8 ActionItem, §9 US-4/US-5, §10, §11) | Source of truth |
| `modules/08-action-tracking/Spec.md` | ACs, BRs, permissions, open points |
| `modules/08-action-tracking/test-cases.md` | Tests to write first |
| `modules/08-action-tracking/tasks.md` | Order and status; follow its idempotency protocol |
| `modules/08-action-tracking/design.html` | Screens 1–7 |
| `modules/08-action-tracking/ux-review.md` | Open findings to apply |
| §7 Interfaces of `01`, `02`, `04`, `05`, `09`, `10`, `11` Spec.md | Contracts used and provided |

## 3. Dependencies

### 3.1 Must exist first

| Module | Capability needed | Needed for |
|---|---|---|
| `01-access-administration` | Current user, role, time zone; permission check; users and teams | All tasks; report by team (when OP-4 is resolved) |
| `04-incident-management` | Incident entity, incident page shell, private-membership check | Every item belongs to an incident |
| `05-timeline-documentation` | Accepts "item created / changed" events | AC-04.1 |
| `02-notifications-integrations` | Send notification (P1); Jira connector (P2) | AC-05.1–05.3; AC-07.1 |
| `11-data-retention` | Deletion hook registry; "Deletes on" date (P2) | BR-2; AC-07.2 |

### 3.2 Modules that depend on this one

| Module | Uses |
|---|---|
| `09-postmortem` | "Create follow-up" interface (FR-PM-06) |
| `10-dashboards-reporting` | "My open items" for the home dashboard; follow-up completion data |
| `11-data-retention` | Open items and their owners for pre-deletion warnings (FR-ADM-07) |
| `05-timeline-documentation` | Item events |

## 4. Design (follows requirement.md §11, non-binding)

### 4.1 Data model

| Entity | Field | Constraint |
|---|---|---|
| ActionItem | id | Unique |
| | incident | Required; set at creation; cannot change (AC-01.2) |
| | type | Mitigation or Follow-up (AC-02.1) |
| | title | Text; whether it is required is not stated in the Spec (ask before enforcing) |
| | description | Optional text |
| | owner | User; Admin or Responder; Viewer owners Blocked by OP-3 |
| | priority | Value set Blocked by OP-1 |
| | due at | UTC (BR-3); mandatory or not Blocked by OP-6 |
| | status | Open, In Progress, Blocked, Done, Won't Do; new items Open (AC-03.1, AC-03.2) |
| | won't-do reason | Required when status is Won't Do (AC-03.3) |
| | external link | Set by Jira export (P2) |
| | overdue notified for | Due time already notified (P1 idempotency for AC-05.2) |

Relationships: many items per incident; one owner per item. Indexes: incident + status (incident panel, `11` provider); owner + status (My action items, `10` provider); type + status (follow-up report); due at + status (overdue job).

Records are deleted with their incident (BR-2) by this module's deletion hook.

### 4.2 Domain rules / services

| Service | What it does | Rules enforced |
|---|---|---|
| Action item service | Create, edit, reassign, change status | AC-01.1, AC-01.2, AC-03.1–03.3; permissions §3 (OP-2 provisional); privacy BR-2 |
| Follow-up intake | Creates items requested by `09` | AC-02.2 (always Follow-up) |
| Timeline emitter | One event per create or change | AC-04.1 |
| Overdue service (P1) | Finds items past due and not Done/Won't Do; notifies owner once per due time | AC-05.2 |
| Assignment notifier (P1) | Notifies new owner on create and reassignment | AC-05.1, AC-05.3 |
| My items query | Items owned by the user across incidents | AC-06.1–06.3, BR-2 |
| Open-items providers | "My open items" (for `10`), "open items for an incident" (for `11`) | BR-1 |
| Follow-up report (P1) | Open follow-ups with age; retained and permitted incidents | AC-08.1 (by age), AC-08.2, BR-1; by team Blocked by OP-4 |
| Export service (P2) | Sends a Follow-up to Jira via `02`, stores external link, prevents duplicate issues | AC-07.1 |
| Deletion flag (P2) | Marks open items of incidents near their deletion date (date from `11`) | AC-07.2 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /incidents/{id}/action-items | List items of an incident | Any user with access to the incident | US-4, §3 |
| POST | /incidents/{id}/action-items | Create item (starts Open) | Admin, Responder | AC-01.1, AC-03.2 |
| PATCH | /action-items/{aid} | Edit fields, reassign owner | Admin, Responder | AC-01.1, AC-04.1 |
| POST | /action-items/{aid}/status | Change status (reason for Won't Do) | Admin, Responder (OP-2) | AC-03.1, AC-03.3 |
| GET | /me/action-items | My action items | Any logged-in user | AC-06.1 |
| GET | /reports/open-follow-ups | Open follow-up report (P1) | Admin, Responder; Viewer Blocked by OP-5 | AC-08.1, AC-08.2 |
| POST | /action-items/{aid}/export | Export Follow-up to Jira (P2) | Admin, Responder | AC-07.1 |
| Internal | create follow-up | Used by `09` | `09-postmortem` | AC-02.2 |
| Internal | my open items; open items for incident | Used by `10` and `11` | `10`, `11` | §7, BR-1 |

Every call is checked server-side: denied calls return 403; private incidents follow `04`'s membership rule.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Assignment notification (P1) | Item created or owner changed | Immediately | Keyed by item + owner + change id |
| Overdue check (P1) | Timer | Every minute (overdue is not a ≤ 30 s requirement in this Spec) | One notification per item per due time ("overdue notified for") |
| Jira export (P2) | User action | Immediately, retried by `02` | External link stored; a second export does not create a second issue |
| Deletion flag refresh (P2) | `11` "Deletes on" date available / daily | Daily | Flag is a computed state; re-running changes nothing |
| Retention deletion hook | Called by `11` purge | Daily via `11` | Deleting missing rows is a no-op |

### 4.5 Real-time events (WebSocket/SSE)

| Event | Published / consumed | Audience |
|---|---|---|
| action_item.created | Published | Users viewing the incident; owner's My action items |
| action_item.changed | Published | Same |
| incident private flag / membership changed | Consumed from `04` | Re-check visibility |
| incident purged | Consumed from `11` | Remove from lists |

### 4.6 Notifications sent (via `02`)

| Who | When | Channel |
|---|---|---|
| New owner (P1) | Item created with an owner, or reassigned | As defined by `02` (in-app, email; Slack from v1) |
| Owner (P1) | Due time passes and status is not Done/Won't Do | As defined by `02` |
| — | Pre-deletion warning to owners | Sent by `11`, not this module |

### 4.7 UI screens

| Screen in design.html | Built in task |
|---|---|
| Screen 1 — Incident action items panel | T-ACT-013 |
| Screen 2 — Add / edit form | T-ACT-014 |
| Screen 3 — My action items | T-ACT-015 |
| Screen 4 — Mobile 360 px | T-ACT-016 |
| Screen 5 — Open follow-up report (P1) | T-ACT-026 |
| Screen 6 — Jira export and deletion flag (P2) | T-ACT-032 |
| Screen 7 — Viewer read-only and 403 | T-ACT-016 |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-ACT-001 | — | P0 tests exist and run red |
| 2. Data model | T-ACT-002 | §6 | Migration check |
| 3. Rules and API | T-ACT-003, T-ACT-004 (T-ACT-005–007 Blocked) | AC-01.1, AC-01.2, AC-02.1, AC-03.1–03.3 | TC-ACT-001, 002, 005, 010, 012–016 |
| 4. Timeline and real time | T-ACT-008, T-ACT-009 | AC-04.1, AC-01.4 | TC-ACT-004, 017, 018 |
| 5. Interfaces | T-ACT-010, T-ACT-011, T-ACT-012 | AC-02.2, AC-06.1, BR-1, BR-2 | TC-ACT-011, 030, 040, 041 |
| 6. Screens | T-ACT-013–T-ACT-016 | US-4, AC-01.3, AC-06.1–06.3, BR-3, NFR-08 | TC-ACT-003, 024–028, 042 |
| 7. UX findings and verification | T-ACT-017, T-ACT-018 | NFR-09 | All unblocked P0 TCs incl. TC-ACT-043 |

### Phase v1 (P1)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 8. Tests first | T-ACT-019 | — | P1 tests exist and run red |
| 9. Notifications | T-ACT-020, T-ACT-021 | AC-05.1–05.3 | TC-ACT-019–023 |
| 10. Privacy | T-ACT-022 | BR-2 | TC-ACT-009, 029 |
| 11. Report | T-ACT-023, T-ACT-026 (T-ACT-024, 025 Blocked) | AC-08.1 (by age), AC-08.2 | TC-ACT-037, 038, 039 (part) |
| 12. Verification | T-ACT-027 | — | All unblocked P0 + P1 TCs |

### Phase Later (P2)

| Step | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|
| 13. Tests first | T-ACT-028 | — | P2 tests exist and run red |
| 14. Jira export | T-ACT-029, T-ACT-031 | AC-07.1, BR-2 | TC-ACT-031, 032, 033, 035 |
| 15. Deletion flag | T-ACT-030 | AC-07.2 | TC-ACT-034 |
| 16. Screen and verification | T-ACT-032, T-ACT-033 | — | All unblocked TCs |

## 6. Test strategy

- **Test-first:** each phase begins by turning its cases into failing tests (T-ACT-001, -019, -028).
- **Unit:** validation rules (TC-ACT-002, 010, 012; blocked 006, 007).
- **Integration:** API + database + queue with recording fakes for notifications and Jira; covers 403s, privacy, timeline events, overdue boundaries with a controllable clock (due −1 s / +1 s), purge day 82 vs day 83, interfaces for `09`, `10`, `11`.
- **Integration / performance:** ≤ 2 s live updates with 200 concurrent viewers (TC-ACT-004, 018).
- **E2E:** click counts desktop and 360 px, My action items, incident panel, accessibility scan (TC-ACT-043).

## 7. Definition of done per phase

| Phase | Done when |
|---|---|
| MVP | T-ACT-001–004, 008–018 Done; T-ACT-005–007 remain Blocked; all unblocked P0 TCs pass; no WCAG 2.1 AA violations; ux-review repeated on built UI with no open Critical/Major MVP finding |
| v1 | T-ACT-019–023, 026, 027 Done; T-ACT-024, 025 remain Blocked; overdue notifications proven idempotent |
| Later | T-ACT-028–033 Done; all unblocked TCs pass |

## 8. Risks and open points

| Item | Handling in this plan |
|---|---|
| OP-1 Priority values | Field stored and shown; value validation Blocked (T-ACT-005, TC-ACT-006). The field must not be given invented values. |
| OP-2 Who changes status | Follows Spec reading: any Responder (TC-ACT-015). Single policy so it can change later. |
| OP-3 Viewer owners | Owner list limited to Admins and Responders until resolved; Viewer part Blocked (T-ACT-007). |
| OP-4 "By team" in report | Blocked (T-ACT-024); report ships grouped by age only. |
| OP-5 Viewer access to report | Blocked (T-ACT-025); Admin and Responder access built. |
| OP-6 Due time mandatory | Blocked (T-ACT-006); field present, not enforced. |
| Owner mandatory not stated (Goal 4 says every item has an owner; Spec has no AC or OP) | Do not enforce; ask the Spec owner. |
| "Nears its deletion date" (AC-07.2) has no threshold | Plan uses `11`'s "Deletes on" date and 14-day warning (FR-ADM-07); confirm with Spec owner before T-ACT-030. |
| Age in report: no creation time in §8 ActionItem and no buckets defined | Show age per item without buckets; confirm the age start point with the Spec owner before T-ACT-023. |
| Load on SEV1 (200 viewers) | Per-incident real-time channel; measured in TC-ACT-004. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`: read it first, skip Done tasks, resume In-progress tasks after running their Verify check.
2. Never implement beyond `Spec.md`: no general ticketing, no extra filters, no reminders beyond assignment and overdue, no keeping data past the incident's deletion.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; do not choose.
4. Do not resolve open points. Follow provisional readings where given; leave Blocked tasks blocked.
5. Write tests from `test-cases.md` before feature code in each phase.
6. Update `tasks.md` (status, Updated date) after each task, and append to its change log if tasks are added.
