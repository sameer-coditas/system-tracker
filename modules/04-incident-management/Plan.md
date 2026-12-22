# Module 04 — Incident Management — Implementation Plan

| Field | Value |
|---|---|
| Module | `04-incident-management` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

The core of System Tracker: declare an incident, edit it, move it through the lifecycle, and control severity (Admin-only changes, with requests from responders). In v1 it adds alert-created incidents, the postmortem close gate, merge, tags, private incidents and customer impact fields; later, linking related incidents.

Goals:

- Anyone with Responder or Admin role declares in under 30 s, ≤ 3 clicks, server time < 1 s p95 (AC-01.4).
- The server is the only authority on transitions and severity: invalid transitions and non-Admin severity changes are rejected (AC-05.2, AC-11.3).
- Every change is emitted once to the modules listed in Spec §7 and shown live within 2 s.
- Nothing is built beyond `Spec.md`.

## 2. Inputs to read before starting

1. `requirement.md` v1.1 — §5.1, §6, §7, §8 (Incident, SeverityChangeRequest), §9 US-1, US-1a, US-2, §10, §11.
2. `modules/04-incident-management/Spec.md`.
3. `modules/04-incident-management/test-cases.md`.
4. `modules/04-incident-management/tasks.md` (follow its idempotency protocol).
5. `modules/04-incident-management/design.html`.
6. `modules/04-incident-management/ux-review.md`.
7. §7 "Interfaces" of the Specs of 01, 02, 03, 05, 06, 07, 09, 10, 11.

## 3. Dependencies

### 3.1 Must exist first

| Module | Capability needed | Needed by |
|---|---|---|
| 01-access-administration | Identity, global role, time zone; permission check; severity definitions; reopen-window setting; audit write (P1) | T-INC-005, T-INC-007, T-INC-028 |
| 02-notifications-integrations | Send notification (in-app, email; Slack in v1); inbound webhook (v1) | T-INC-011, T-INC-024, T-INC-027 |
| 03-service-catalog | Service list; affected-services service | T-INC-005, T-INC-006 |
| 05-timeline-documentation | Timeline write; metrics input (v1) | T-INC-006, T-INC-009, T-INC-033 |
| 06-people-oncall | Assign declarer as IC | T-INC-005 |
| 07-communication | Latest stakeholder update, next update due, overdue flag for the header | T-INC-015 |
| 09-postmortem | "Is postmortem required / published" (v1 close gate) | T-INC-026 |

### 3.2 Modules that depend on this one

| Module | What it uses (Spec §7) |
|---|---|
| 05 | All incident events, to write the timeline |
| 06 | Incident declared, service added, severity changed (paging) |
| 07 | Incident and status events, severity changes (cadence) |
| 03 | Status changes, to recompute service state |
| 09 | Incident resolved, severity changed; enforces nothing back except the close gate input |
| 10 | Incident events for home, list, search, reports |
| 11 | Closed / cancelled / reopened; delete after |
| 02 | Declared, severity changed, resolved (outbound webhooks, P2) |
| 01 | Severity request/decision audit |

## 4. Design

Follows requirement.md §11 suggested (non-binding) architecture: REST API + WebSocket/SSE, PostgreSQL, job queue, single-page app.

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| Incident | id, display key, title, description, impact summary, severity, status, impact start, detected at, users affected (number / percentage), regions affected, tags, private flag, declared by, declared at, acknowledged at (set by `06`), mitigated at, resolved at, closed at, cancel reason, war-room URL (`06`), Slack channel (`07`), merged into, alert payload (v1), delete after | Display key unique and immutable (AC-02.2); title and severity required (AC-01.1); status one of six states; delete after empty unless Closed/Cancelled (AC-05.6, BR-4); all times UTC (BR-3) | Declared by → User; merged into → Incident | Display key (unique); status + severity (home, lists); tags; private flag |
| Display key sequence | year, last number | One row per year (per-year reading pending OP-3) | — | year |
| SeverityChangeRequest | id, incident, requested by, from, to, reason, status (pending / approved / rejected), decided by, decided at | Reason and target required (AC-12.1) | Incident, users | incident + status (find pending) |
| Private incident member (v1) | incident, user | Unique pair | Incident, User | incident; user |
| Incident link (P2) | incident A, incident B | Unique unordered pair; A ≠ B | Incident | both columns |
| Event outbox | event id, type, incident, payload summary, created at, published at | One row per change; published once | Incident | unpublished rows |

The "impact summary" is edited per FR-INC-04 / US-2 but is not listed in §8; see §8 below.

### 4.2 Domain rules and services

| Service | What it does | Rules enforced |
|---|---|---|
| Declare service | Creates an incident | Title + severity required (AC-01.1); status Investigating; declarer as IC via `06`; declared at now in UTC (AC-01.3); Viewers 403 (§3, 01 OP-1 provisional); emits "incident declared" (AC-01.5) |
| Display key service | Allocates the next key | INC-year-4 digits, unique under concurrency, never reused (AC-02.1, AC-02.2); year-change rule blocked (OP-3) |
| Edit service | Edits title, description, impact summary, affected services (via `03`), tags and impact fields (v1) | Admin/Responder only; one timeline entry per change (AC-04.2); severity ignored on this path (AC-04.3) |
| Lifecycle service | Applies transitions | Allowed-transition table; skips allowed (AC-05.1); everything else rejected with no change (AC-05.2); cancel needs reason; reopen only from Resolved within configurable window, default 72 h (OP-2 provisional); records user, time, note (AC-05.3); sets timestamps (AC-05.4); sets/clears delete after (AC-05.6); emits "incident resolved" (AC-05.7); v1 close gate with Admin override and reason |
| Severity service | Admin changes severity | Admin only, 403 otherwise (AC-11.3); any state before Closed (AC-11.2); reason required; timeline old/new/Admin/reason (AC-11.4); emits "severity changed" (AC-11.5) |
| Severity request service | Request, approve, reject | Admin/Responder may request with target + reason (AC-12.1); Admin only decides (AC-12.4); approval runs the severity service; request and outcome on timeline and audit (AC-12.5); multiple pending requests blocked (OP-5) |
| Merge service (v1) | Merge duplicate into primary | Sets merged into; duplicate timeline stays readable and linked; both timelines record it (AC-06.1–06.3; OP-6 provisional) |
| Privacy service (v1) | Private flag, members, access filter | Only invited members and Admins see the incident and everything on it; filter applied to UI, API, search, reports, notifications, status page (AC-09.2, NFR-05); Admin may mark/invite; others blocked (OP-4) |
| Link service (P2) | Link related incidents | Shown on both (AC-07.1) |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| POST | /incidents | Declare | Admin, Responder (Viewer 403) | AC-01.1–01.5 |
| GET | /incidents/{key} | Read incident with header data | Roles with access | US-2, AC-09.2 |
| PATCH | /incidents/{key} | Edit title, description, impact summary, tags, impact fields | Admin, Responder (Viewer 403) | AC-04.1–04.3, AC-08.1, AC-10.1 |
| POST | /incidents/{key}/transitions | Change status (target, note, reason, override reason) | Admin, Responder; override Admin only | AC-05.1–05.7 |
| POST | /incidents/{key}/severity | Admin severity change with reason | Admin (others 403) | AC-11.2–11.5 |
| POST | /incidents/{key}/severity-requests | Request a change | Admin, Responder (Viewer 403) | AC-12.1, AC-12.2 |
| POST | /incidents/{key}/severity-requests/{id}/approve | Approve | Admin (others 403) | AC-12.4 |
| POST | /incidents/{key}/severity-requests/{id}/reject | Reject | Admin (others 403) | AC-12.4 |
| POST | /incidents/{key}/merge | Merge this incident into a primary (v1) | Admin, Responder | AC-06.1 |
| PUT | /incidents/{key}/private | Set private flag (v1) | Admin (others pending OP-4) | AC-09.1 |
| POST / DELETE | /incidents/{key}/members | Invite / remove member (v1) | Admin (others pending OP-4) | AC-09.1 |
| POST / DELETE | /incidents/{key}/links | Link / unlink (P2) | Admin, Responder | AC-07.1 |
| Internal call | Declare from alert (used by `02`, v1) | Same declare rules + payload | `02` service identity | AC-03.1, AC-03.2 |

"Roles with access": all roles for a non-private incident; members and Admins for a private one (403 otherwise).

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Publish outbox events | New outbox row | Continuous | Each event has an id; consumers ignore ids already seen; row marked published once |
| Notify Admins of severity request | Request created | On event | Keyed by request id; a retry does not send a second notification per channel |

No time-based jobs: the reopen window is checked when a reopen is attempted. Retention deletion is run by `11`.

### 4.5 Real-time events

| Event | Published to | Traces to |
|---|---|---|
| Incident declared | Home and list viewers allowed to see it | AC-01.6 |
| Incident edited | Viewers of the incident | AC-04.4 |
| Status changed | Viewers of the incident, lists | NFR-03 |
| Severity request created / decided | Viewers of the incident | AC-12.3, AC-12.4 |
| Severity changed | Viewers of the incident, lists | AC-11.5 |

Consumed: latest update / overdue flag from `07`, roles from `06`, service status from `03` (for the header).

### 4.6 Notifications sent

| Who | When | Channel | Traces to |
|---|---|---|---|
| All Admins | Severity change requested | In-app + email (MVP), Slack (v1) | AC-12.2 |
| Owning team's primary on-call | Incident declared | Sent by `06` from this module's event | AC-01.5 |

### 4.7 UI screens

| design.html screen | Built in task | Traces to |
|---|---|---|
| Screen 1 — Declare | T-INC-014 | AC-01.1, AC-01.2, AC-01.4 |
| Screen 2 — Incident header | T-INC-015 | US-2, AC-11.3, AC-12.3 |
| Screen 3 — Change status | T-INC-016, T-INC-035 | AC-05.x, lifecycle table |
| Screen 4 — Severity request / decision | T-INC-017 | AC-11.x, AC-12.x |
| Screen 5 — Edit details | T-INC-034 | AC-04.1, AC-08.1, AC-09.1, AC-10.1 |
| Screen 6 — Merge and link | T-INC-035, T-INC-039 | AC-06.x, AC-07.1 |
| Screen 7 — Private 403 | T-INC-035 | AC-09.2 |
| Screen 8 — Mobile incident page | T-INC-018 | NFR-08 |

## 5. Build steps

### Phase P0 — MVP

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 1 | Write P0 tests | T-INC-001 | — | Tests exist and fail |
| 2 | Data model and display key | T-INC-002, T-INC-003, T-INC-004 | AC-02.1, AC-02.2 | TC-INC-011–013 |
| 3 | Declare | T-INC-005 | AC-01.1, AC-01.3, AC-01.5, AC-11.1 | TC-INC-001–004, 006, 009, 054 |
| 4 | Edit | T-INC-006 | AC-04.1–04.3 | TC-INC-018–022 |
| 5 | Lifecycle and reopen offer | T-INC-007, T-INC-008 | AC-05.1–05.7, BR-4 | TC-INC-025–034, 037–040 |
| 6 | Severity change and requests | T-INC-009, T-INC-010, T-INC-011 | AC-11.2–11.5, AC-12.1–12.5 (timeline) | TC-INC-055–064, 066–069, 071 |
| 7 | Events and real-time | T-INC-012, T-INC-013 | AC-01.6, AC-04.4, NFR-03 | TC-INC-010, 023, 039, 041, 060, 066 |
| 8 | UI screens 1–4 and 8 | T-INC-014–T-INC-018 | AC-01.2, AC-01.4, US-2 | TC-INC-005, 008, 024, 061, 075, 076 |
| 9 | Apply MVP UX findings | T-INC-021 | NFR-08, NFR-09 | TC-INC-074 |
| 10 | Verify MVP | T-INC-022 | All P0 | All P0 TCs except Blocked (014, 077); TC-INC-072, 073 |

### Phase P1 — v1

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 11 | Write P1 tests | T-INC-023 | — | Tests exist and fail |
| 12 | Alert-created incidents | T-INC-024 | AC-03.1, AC-03.2 | TC-INC-015, 016 |
| 13 | Close gate | T-INC-026 | Lifecycle table (FR-PM-08) | TC-INC-035, 036 |
| 14 | Slack to Admins; audit | T-INC-027, T-INC-028 | AC-12.2, AC-12.5 | TC-INC-065, 070 |
| 15 | Merge, tags, private, impact fields | T-INC-029–T-INC-031, T-INC-033 | AC-06.x, AC-08.1, AC-09.x, AC-10.x | TC-INC-042–044, 046, 047, 049–053 |
| 16 | UI screens 5–7; UX findings; verify | T-INC-034–T-INC-037 | — | All P1 TCs except Blocked (017, 048) |

### Phase P2 — Later

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 17 | Link related incidents | T-INC-038, T-INC-039 | AC-07.1 | TC-INC-045 |
| 18 | Verify Later | T-INC-040 | AC-07.1 | TC-INC-045 |

Blocked work — T-INC-019 (OP-3), T-INC-020 (OP-5), T-INC-025 (OP-7), T-INC-032 (OP-4) — waits for a Spec update.

## 6. Test strategy

- Test-first: every phase starts by writing its cases from `test-cases.md` as failing tests.
- **Unit:** transition table (every allowed and disallowed pair), reopen-window boundaries (71:59 / 72:01, configured window), display key format, validation rules.
- **Integration:** every endpoint including 403 for each forbidden role; private-incident filtering across API, search, notifications; one event per change; timeline and audit entries; notifications within 30 s; performance (declare < 1 s p95, page < 2 s p95 with 200 viewers, 50 active incidents); live updates within 2 s.
- **E2E:** declare in ≤ 3 clicks on desktop and 360 px; header (US-2); severity controls per role; status dialog; accessibility scan and keyboard-only pass.

## 7. Definition of done per phase

| Phase | Done when |
|---|---|
| MVP | All P0 TCs pass except Blocked; performance cases TC-INC-007, 072, 073 pass; WCAG scan clean; MVP UX findings re-checked; T-INC-001–018, 021, 022 Done. |
| v1 | All P1 TCs pass except Blocked; private incidents proven server-side in every channel; T-INC-023, 024, 026–031, 033–037 Done. |
| Later | TC-INC-045 passes; T-INC-038–040 Done. |

## 8. Risks and open points

| Item | How the plan handles it |
|---|---|
| OP-1 Viewer declaring (01 OP-1) | Follows provisional reading: Viewers get 403 (TC-INC-006). |
| OP-2 Reopen from Closed | Follows provisional reading: reopen only from Resolved (TC-INC-034). Note: requirement.md FR-ADM-06 and §6 speak of reopening a closed incident; flagged for the Spec owner. |
| OP-3 Yearly sequence restart | Blocks T-INC-019 / TC-INC-014. Key generation otherwise built per year as the example suggests, without asserting restart. |
| OP-4 Who may mark private / invite | Admins only until resolved; T-INC-032 / TC-INC-048 blocked. |
| OP-5 Multiple pending requests | Blocks T-INC-020 / TC-INC-077. |
| OP-6 Who may merge/link | Follows provisional reading: Responders and Admins. |
| OP-7 Declarer/IC of alert-created incidents | Blocks T-INC-025 / TC-INC-017. |
| AC-05.5 "new linked incident" in a P0 FR while linking (FR-INC-07) is P2 | MVP offers to declare a new incident referencing the old one; the two-way link display arrives with T-INC-039. Ask the Spec owner to confirm. |
| Impact summary not in §8 Incident fields | Stored on Incident as required by FR-INC-04 and US-2; flagged. |
| Close gate (FR-PM-08) is P1 | MVP allows Resolved → Closed without the gate; gate added in T-INC-026. |
| Audit (FR-ADM-05) is P1 | Timeline records requests from MVP; audit entries added in T-INC-028. |
| Event delivered twice to consumers | Outbox with event ids; consumers de-duplicate. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`: read it first, skip Done tasks, resume In-progress tasks after running their Verify check.
2. Never implement beyond `Spec.md`; if something needed is missing, stop and ask.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; `requirement.md` wins once confirmed.
4. Do not resolve open points; Blocked tasks stay blocked until `Spec.md` changes.
5. Write tests from `test-cases.md` before the code they test.
6. Update `tasks.md` (status, Updated date) after each task.
