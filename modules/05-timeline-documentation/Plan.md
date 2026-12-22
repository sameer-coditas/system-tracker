# Module 05 — Timeline & Documentation — Implementation Plan

| Field | Value |
|---|---|
| Module | `05-timeline-documentation` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

This module keeps one automatic, append-only, time-stamped record of everything that happens in an incident. Responders add notes (optionally back-dated), correct earlier entries and flag key events; Admins can hide an entry with an audited reason. The module computes response metrics and exports the full incident as Markdown and PDF.

Goals:

- Every change in an incident appears on its timeline automatically and within 2 s for all viewers (FR-DOC-01, NFR-03).
- Nothing on the timeline can be edited or deleted; the only removal is the retention purge of the whole incident (FR-DOC-04, BR-1, NFR-06, NFR-07).
- Times are stored in UTC and always shown with the viewer's zone (FR-DOC-05).
- In v1: key events and metrics feed the postmortem and reports; export with a retention notice (FR-DOC-03, FR-DOC-06, FR-DOC-07).

Phases: MVP = FR-DOC-01, 02, 04, 05 (P0). v1 = FR-DOC-03, 06, 07 (P1). Later = none.

## 2. Inputs to read before starting

1. `requirement.md` v1.1 — especially §5.6, §8 (TimelineEntry), §10 (NFR-03, 04, 05, 06, 07, 08, 09), §11.
2. `modules/05-timeline-documentation/Spec.md`.
3. `modules/05-timeline-documentation/test-cases.md`.
4. `modules/05-timeline-documentation/tasks.md` (follow its idempotency protocol).
5. `modules/05-timeline-documentation/design.html`.
6. `modules/05-timeline-documentation/ux-review.md`.
7. §7 "Interfaces" of the Spec.md of modules 01, 03, 04, 06, 07, 08, 09, 10, 11.

## 3. Dependencies

Must exist first:

| Module | Capability needed | Needed by |
|---|---|---|
| 01-access-administration | Current user, global role, profile time zone | T-DOC-008, T-DOC-011 |
| 01-access-administration | Permission check | T-DOC-008 |
| 01-access-administration | Audit write | T-DOC-007 |
| 04-incident-management | Incident entity and its events (declared, edited, status, severity and requests, merged) | T-DOC-002, T-DOC-004 |
| 04-incident-management | Private flag and invited members (P1) | T-DOC-023 |
| 04-incident-management | Impact start, detected, declared, mitigated, resolved timestamps (P1) | T-DOC-020 |
| 06-people-oncall | Acknowledged at, role/join/page events | T-DOC-004, T-DOC-020 |
| 03, 07, 08 | Events: attachments and service impact; updates; action items | T-DOC-004 |
| 07, 08 | Read updates and action items for export (P1) | T-DOC-022 |
| 11-data-retention | Purge job that calls deletion hooks | T-DOC-013 |

Depend on this module:

| Module | Uses |
|---|---|
| 04-incident-management | Timeline tab of the incident page |
| 09-postmortem | Key events (AC-03.3) and metrics (AC-06.4) to pre-fill the postmortem |
| 10-dashboards-reporting | Timeline text for full-text search; metrics for MTTA/MTTR |
| 11-data-retention | Deletion hook for timeline entries |

## 4. Design

Follows requirement.md §11 (non-binding): single-page web app, REST API with WebSocket/SSE, PostgreSQL, job queue.

### 4.1 Data model

**TimelineEntry** (owned)

| Field | Meaning | Constraints |
|---|---|---|
| id | Unique id | Required, immutable |
| incident | The incident it belongs to | Required, reference to Incident |
| type | system, note, update, action or attachment | Required, one of five |
| actor | User who caused the entry | Required for user actions |
| event time | When the thing happened (UTC) | Required; for notes ≤ recorded time (BR-2) |
| recorded time | When the entry was saved (UTC, server clock) | Required, set by server |
| body | Text of the entry | Required, never changed after save (AC-01.5) |
| key-event flag and kind (P1) | detection, root cause found, mitigation applied, resolved | Kind required when flag is true |
| hidden flag and hide reason | Admin hide | Reason required when hidden |
| corrects entry | Reference to the entry being corrected | Optional, same incident |

"Back-dated" is derived: a note whose event time was set earlier than its recorded time by the user. Who hid an entry and when, shown to Admins on Screen 3, is read from the audit record written by the hide (AC-04.3). The only fields that may change after save are the key-event flag/kind and the hidden flag/reason; each change is itself recorded (a new entry for key events, an audit record for hides).

Indexes: by incident and event time (timeline read); by incident and key-event flag (key events read); full-text on body is provided to `10-dashboards-reporting`'s search.

**Incident metrics** (computed, not stored as source data): TTD, TTA, TTM, TTR, recomputed whenever a source timestamp changes; may be cached per incident.

### 4.2 Domain services

| Service | What it does | Rules enforced |
|---|---|---|
| Timeline service | Appends entries; reads an incident's entries in event-time order, filtered by viewer | AC-01.2, AC-01.3, AC-01.5, AC-04.1, AC-04.3 (filter), BR-1, BR-3 |
| Event consumer | Maps events from 03, 04, 06, 07, 08 (and 09 status events) to entries of the right type | AC-01.1 |
| Note service | Creates notes; event time defaults to now; rejects future event times; records real save time | AC-02.1, AC-02.2, AC-02.3, BR-2 |
| Correction service | Creates a correction entry linked to the original; exposes the "corrected" relationship | AC-04.2 |
| Hide service | Admin-only; requires reason; sets hidden fields; writes audit record via `01` | AC-04.3, NFR-06 |
| Key-event service (P1) | Flags/unflags with a kind; records each change as an entry | AC-03.1, AC-03.2 |
| Metrics service (P1) | Computes the four metrics with the provisional formulas; empty when a timestamp is missing | AC-06.1–06.3, OP-1 |
| Export service (P1) | Builds Markdown and PDF of summary, timeline, updates, actions; viewer-filtered | AC-07.1, AC-07.3, AC-07.4 |
| Time formatter | Stores UTC; formats in viewer's profile zone with zone label | AC-05.1, AC-05.2 |
| Access guard | Role checks of Spec §3 and incident privacy, server-side | Spec §3, BR-3, NFR-05 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /incidents/{id}/timeline | Read entries in event-time order (hidden ones only for Admins) | Any user with access to the incident | AC-01.3, AC-04.3, BR-3 |
| POST | /incidents/{id}/timeline/notes | Add a note with optional earlier event time | Admin, Responder | AC-02.1, AC-02.2, BR-2 |
| POST | /incidents/{id}/timeline/{entryId}/corrections | Add a correction entry | Admin, Responder | AC-04.2 |
| POST | /incidents/{id}/timeline/{entryId}/hide | Hide with a reason (audited) | Admin | AC-04.3 |
| POST | /incidents/{id}/timeline/{entryId}/key-event (P1) | Flag with a kind | Admin, Responder | AC-03.1, AC-03.2 |
| DELETE | /incidents/{id}/timeline/{entryId}/key-event (P1) | Remove the key-event flag (not the entry) | Admin, Responder | AC-03.2 |
| GET | /incidents/{id}/key-events (P1) | Key events for the postmortem | Module 09 (internal), users with access | AC-03.3 |
| GET | /incidents/{id}/metrics (P1) | TTD, TTA, TTM, TTR | Modules 09, 10 (internal), users with access | AC-06.4 |
| POST | /incidents/{id}/exports (P1) | Request a Markdown or PDF export | Admin, Responder (Viewer: OP-3), private incident: permitted users | AC-07.1, AC-07.4 |
| GET | /incidents/{id}/exports/{exportId} (P1) | Download the generated file | The requester | AC-07.1 |

There is deliberately no update or delete operation on a timeline entry (AC-01.5, AC-04.1). Every endpoint returns 403 for callers without permission or without access to a private incident.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Event-to-entry consumer | Each incoming module event | On event | Keyed by the source event id; a re-delivered event never creates a second entry |
| Metrics recompute (P1) | Change to impact start, detected, declared, acknowledged, mitigated or resolved | On event | Recompute is a pure function of current timestamps; repeated runs give the same result |
| Export render (P1) | Export requested | On request | Keyed by export id; a retry replaces the same file, never creates a second export |
| Deletion hook | Called by `11-data-retention` purge | Daily (owned by 11) | Deleting an already-deleted incident's entries is a no-op |

### 4.5 Real-time events

| Event | Published to | When |
|---|---|---|
| Timeline entry added | Incident channel (only subscribers with access) | After an entry is saved (AC-01.4) |
| Entry marked corrected | Incident channel | After a correction is saved (AC-04.2) |
| Entry hidden | Non-Admin subscribers: remove the entry; Admin subscribers: show hidden marker | After a hide (AC-04.3) |
| Key event changed (P1) | Incident channel | After flag/unflag (AC-03.2) |
| Metrics changed (P1) | Incident channel | After recompute (AC-06.2) |

Consumed: incident, role, page, update, action, attachment and postmortem events from modules 03, 04, 06, 07, 08, 09 (via the queue).

### 4.6 Notifications

This module sends no notifications. (Hide actions write an audit record; they do not notify.)

### 4.7 UI screens

| design.html screen | Built in | Tasks |
|---|---|---|
| Screen 1 — Incident timeline | MVP (key events, metrics, export entry point in v1) | T-DOC-012, T-DOC-024 |
| Screen 2 — Add a back-dated note | MVP | T-DOC-012 |
| Screen 3 — Correct and hide | MVP | T-DOC-012 |
| Screen 4 — Key events and metrics | v1 | T-DOC-024 |
| Screen 5 — Export | v1 | T-DOC-024 |
| Screen 6 — Viewer, 403, new incident | MVP | T-DOC-012 |
| Screen 7 — Mobile 360 px | MVP | T-DOC-012 |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | ACs satisfied | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-DOC-001 | — | Tests exist and fail/pend |
| 2. Data model and append-only service | T-DOC-002, T-DOC-003 | AC-01.2, AC-01.3, AC-01.5, AC-04.1, BR-1 | TC-DOC-004, 005, 008, 010 |
| 3. Automatic entries | T-DOC-004 | AC-01.1 | TC-DOC-001, 002, 003 |
| 4. Notes, corrections, hiding | T-DOC-005, T-DOC-006, T-DOC-007 | AC-02.1–02.3, AC-04.2, AC-04.3, BR-2 | TC-DOC-011–015, 025, 027–029 |
| 5. Access rules and API | T-DOC-008, T-DOC-009 | Spec §3, BR-3 | TC-DOC-016, 019, 026, 029 |
| 6. Real-time and time zones | T-DOC-010, T-DOC-011 | AC-01.4, AC-05.1, AC-05.2 | TC-DOC-006, 007, 031–033 |
| 7. UI | T-DOC-012 | AC-02.4 and UI side of all above | TC-DOC-009, 012, 017, 018, 032, 049 |
| 8. Retention hook | T-DOC-013 | BR-1, NFR-07 | TC-DOC-046 |
| 9. UX findings and verification | T-DOC-014, T-DOC-015 | — | All MVP TCs |

T-DOC-016 (un-hide) stays Blocked (OP-2).

### Phase v1 (P1)

| Step | Tasks | ACs satisfied | TCs that must pass |
|---|---|---|---|
| 1. Tests first | T-DOC-017 | — | Tests exist and fail/pend |
| 2. Key events | T-DOC-018, T-DOC-019 | AC-03.1, AC-03.2, AC-03.3 | TC-DOC-020–024 |
| 3. Metrics | T-DOC-020, T-DOC-021 | AC-06.1–06.4 | TC-DOC-034–038 |
| 4. Export | T-DOC-022 | AC-07.1, AC-07.3, AC-07.4 | TC-DOC-039, 040, 042, 043, 045 |
| 5. Private incidents | T-DOC-023 | BR-3 | TC-DOC-019, 047 |
| 6. UI | T-DOC-024 | AC-07.2 and UI side of above | TC-DOC-035, 041 |
| 7. UX findings and verification | T-DOC-025, T-DOC-026 | — | All MVP and v1 TCs |

T-DOC-027 (Viewer export, OP-3) and T-DOC-028 (comments on timeline, OP-4) stay Blocked.

### Phase Later (P2)

None.

## 6. Test strategy

- Test-first: each phase starts by turning its cases in `test-cases.md` into failing tests (T-DOC-001, T-DOC-017).
- **Unit** (rules without I/O): ordering, back-dated derivation, BR-2 boundary, hide-reason validation, key-event kinds, metric formulas and "—" handling, time-zone formatting.
- **Integration** (API, database, queue, live channel; other modules stubbed at their §7 interface): event-to-entry mapping, 403 checks for every role, privacy, audit write, deletion hook, export content.
- **Integration / performance:** 2 s live delivery (TC-DOC-006) and 200 concurrent viewers (TC-DOC-007).
- **E2E** (browser): no edit/delete controls, ≤ 3-click note, mobile 360 px, zone display, retention notice, non-color markers.
- Permission tests always call the API directly; a hidden button is not proof.

## 7. Definition of done

**MVP:** T-DOC-001 to T-DOC-015 Done; TC-DOC-001–019, 025–029, 031–033, 046, 049 pass; no update/delete path for entries exists; UX review repeated on the built UI; ux-review.md updated.

**v1:** T-DOC-017 to T-DOC-026 Done; all non-blocked TCs pass; key events and metrics are consumed successfully by 09 and 10 in integration tests; UX review repeated.

**Later:** not applicable.

## 8. Risks and open points

| Item | Handling in this plan |
|---|---|
| OP-1 Metric formulas | Follow the Spec's proposed formulas (TTD = detected − impact start; TTA = acknowledged − declared; TTM = mitigated − impact start; TTR = resolved − impact start). Keep them in one place so a change touches only the metrics service and TC-DOC-034–038. |
| OP-2 Un-hide | No un-hide built; T-DOC-016 Blocked. |
| OP-3 Viewer export | Viewer export not built; T-DOC-027 Blocked. Admin and Responder export proceed. |
| OP-4 Comments on timeline | Comments create no entries; T-DOC-028 Blocked. |
| Risk: hide is P0 but the audit log (FR-ADM-05) is P1 | T-DOC-007 depends on the audit write from `01`; if it is not ready in MVP, stop and ask rather than skip the audit. |
| Risk: key events and metrics are P1 but the postmortem pre-fill (FR-PM-02) is P0 | The read interfaces are built in v1; until then `09` receives none. Raised as an inconsistency, not resolved here. |
| Risk: live load on a SEV1 timeline | Measure with TC-DOC-007 before MVP sign-off. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`; read it first and update it after each task (status and Updated date).
2. Never implement beyond `Spec.md`. No un-hide, no Viewer export, no comments on the timeline, no edit or delete of entries.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; `requirement.md` wins once confirmed.
4. Do not resolve open points; blocked tasks stay blocked until `Spec.md` changes.
5. Write tests from `test-cases.md` before the implementation of each task.
6. Build screens to match `design.html` and apply open findings from `ux-review.md` as listed in tasks.
