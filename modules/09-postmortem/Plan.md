# Module 09 — Postmortem — Implementation Plan

| Field | Value |
|---|---|
| Module | `09-postmortem` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. It contains no code.

## 1. Summary and goals

The module turns a resolved incident into a blameless post-incident review. It:

- decides whether a postmortem is required (SEV1/SEV2 by default, Admin-configurable) and creates the draft automatically on resolution (FR-PM-01);
- pre-fills the draft from the incident record (FR-PM-02) using a fixed nine-section blameless template (FR-PM-03);
- gives it an owner and a due date (FR-PM-04);
- runs a Draft → In Review → Published review with reviewer comments (FR-PM-05, v1);
- creates Follow-up action items through `08-action-tracking` (FR-PM-06);
- records a root cause category for reporting (FR-PM-07, v1);
- answers the Close gate for `04-incident-management` (FR-PM-08, v1).

Goal for MVP: a required postmortem is reliably created, pre-filled, owned, editable and produces tracked follow-ups. Goal for v1: review workflow, categories and the Close gate.

## 2. Inputs to read before starting

| Document | Why |
|---|---|
| `requirement.md` v1.1 (§5.7, §6, §7, §8, US-5, NFR-03/05/07/09) | Source of truth |
| `modules/09-postmortem/Spec.md` | ACs, BRs, permissions, open points |
| `modules/09-postmortem/test-cases.md` | Tests to write first |
| `modules/09-postmortem/tasks.md` | Task order, status, verify checks |
| `modules/09-postmortem/design.html` | Screens 1–6 |
| `modules/09-postmortem/ux-review.md` | Open UX findings to apply |
| §7 Interfaces of `01`, `02`, `04`, `05`, `06`, `08`, `10`, `11` Spec.md | Contracts this module consumes or provides |

## 3. Dependencies

### 3.1 This module needs (must exist first)

| Module | Capability | Needed by |
|---|---|---|
| 01-access-administration | Current user, global role, time zone; permission check; severity definitions; audit write | All tasks; T-PM-024 (audit for override) |
| 04-incident-management | "Incident resolved" and "severity changed" events; incident summary and impact fields; private-incident visibility check; Close transition that calls this module's gate | T-PM-005, T-PM-007, T-PM-008, T-PM-024 |
| 05-timeline-documentation | Key events (FR-DOC-03, P1) and metrics (FR-DOC-06, P1) read; accepts "postmortem created / status changed" events | T-PM-005, T-PM-007, T-PM-021 |
| 06-people-oncall | Current IC (owner default) and responders with roles | T-PM-005, T-PM-006 |
| 08-action-tracking | Create Follow-up item linked to incident; item status changes | T-PM-010, T-PM-011 |
| 02-notifications-integrations | Send notification (only if OP-7 is resolved) | T-PM-018 (blocked) |
| 11-data-retention | Purge calls each module's deletion hook | T-PM-012 |

Phase note: impact fields (FR-INC-10), key events (FR-DOC-03) and metrics (FR-DOC-06) are P1 in their modules while pre-fill (FR-PM-02) is P0. In MVP the pre-fill uses what exists (summary, responders) and leaves the other sections empty; full pre-fill is verified in v1 (TC-PM-010).

### 3.2 Modules that depend on this one

| Module | Uses |
|---|---|
| 04-incident-management | "Is a postmortem required / Published" for the Close gate (FR-PM-08) |
| 05-timeline-documentation | Postmortem created / status changed events |
| 10-dashboards-reporting | Root cause category per incident (FR-RPT-03 root cause breakdown) |
| 11-data-retention | Postmortem owner and status for the weekly Resolved > 30 days reminder; deletion hook |

## 4. Design

Follows requirement.md §11 (non-binding): single-page web app, REST API with WebSocket/SSE, PostgreSQL, job queue.

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| Postmortem | id; incident; owner; due date (date, UTC); status (Draft, In Review, Published — status values used from v1; MVP stores Draft); sections (nine rich-text fields, fixed order); root cause category (v1, one of seven values, empty allowed until set); reviewers (v1); created at; updated at | At most one postmortem per incident; owner must be an active user; category must be in the allowed list (OP-5) | Belongs to one Incident; owner → User; reviewers → Users | Unique on incident; on owner (for "my postmortems" lookups by `11`); on status |
| Postmortem comment (v1) | postmortem; author; body; created at | Body not empty after trimming | Belongs to Postmortem; author → User | On postmortem, created at |
| Postmortem-required setting | severity → required (yes/no) | One row per severity level from `01` | Severity definitions in `01` | Primary key on severity |

All times stored in UTC (BR-3). The postmortem has no privacy flag of its own: it inherits the incident's (BR-2). Deletion cascades from the incident purge (BR-2, NFR-07).

### 4.2 Domain services and rules

| Service | Responsibility | Rules enforced |
|---|---|---|
| Requirement service | Answers "is a postmortem required for this incident" from its current severity and the setting | AC-01.1, AC-08.3 |
| Creation service | Creates the draft on "incident resolved" when required; on severity raise of a Resolved incident if none exists; on demand by a Responder/Admin. Idempotent: if a postmortem exists for the incident, returns it and creates nothing. | AC-01.2, AC-01.3, AC-01.4 |
| Pre-fill service | Builds the initial content: summary, impact fields, key events (excluding hidden entries), responders with roles, metrics TTD/TTA/TTM/TTR. Missing sources leave the section empty. Content is copied, so later edits never change the incident. | AC-02.1, AC-02.2 |
| Template service | Nine sections in fixed order; blameless statement; sanitises rich text on save (OWASP) | AC-03.1 to 03.3, BR-1, NFR-05 |
| Owner and due-date service | Owner = IC at resolution; due date = 5 business days after resolved at, counting Monday to Friday by UTC calendar date; owner or Admin may change both | AC-04.1, AC-04.2, OP-1 and OP-3 provisional readings |
| Review service (v1) | Status Draft → In Review → Published by owner or Admin; reviewers added by owner or Admin; comments by reviewers, owner, Admin | AC-05.1 to 05.3, §3 |
| Follow-up service | Passes items from the Action Items section to `08` as Follow-up items linked to the incident; reads their live status | AC-06.1 to 06.3 |
| Category service (v1) | Validates and stores the category; exposes category per incident to `10`, filtered by incident visibility | AC-07.1, AC-07.2 |
| Close-gate service (v1) | Answers `04`: "required?" and "Published?"; records Admin override reason via `04`'s timeline entry and `01`'s audit write | AC-08.1 to 08.3 |
| Access policy | One server-side check per action following the §3 table; private incidents visible only to invited members and Admins | §3, BR-2, NFR-05 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /incidents/{key}/postmortem | Read the postmortem (or "none, optional/required") | Anyone who can see the incident (Viewer: Published only, see note) | AC-04.3, §3 |
| POST | /incidents/{key}/postmortem | Create on demand | Responder, Admin | AC-01.3 |
| PATCH | /incidents/{key}/postmortem/sections | Update section content | Owner, Admin (others: OP-2) | AC-02.2, AC-03.2 |
| PATCH | /incidents/{key}/postmortem/owner-due | Change owner or due date | Owner (OP-3), Admin | AC-04.1, AC-04.2 |
| POST | /incidents/{key}/postmortem/follow-ups | Add a Follow-up item (delegates to `08`) | Owner, Admin (others: OP-2) | AC-06.1 |
| POST | /incidents/{key}/postmortem/status | Move Draft → In Review → Published (v1) | Owner, Admin | AC-05.1, AC-05.3 |
| POST / DELETE | /incidents/{key}/postmortem/reviewers | Add or remove a reviewer (v1) | Owner, Admin | AC-05.2 |
| GET / POST | /incidents/{key}/postmortem/comments | List or add comments (v1) | Read: as GET postmortem. Add: reviewers, owner, Admin (responders: OP-4) | AC-05.2 |
| PATCH | /incidents/{key}/postmortem/category | Set root cause category (v1) | Owner, Admin | AC-07.1 |
| GET | /admin/postmortem-requirements | Read required-by-severity setting | Admin | AC-01.1 |
| PUT | /admin/postmortem-requirements | Change the setting | Admin | AC-01.1 |

Internal interfaces (not public REST): "is required / is Published" for `04` (AC-08.1); category per incident for `10` (AC-07.2); owner and status for `11` (§7); deletion hook for `11` (BR-2).

Note: §3 grants Viewers read of Published postmortems. Whether Viewers may read Draft or In Review is not stated; the API returns only Published content to Viewers until clarified (reported as a Spec gap).

Every endpoint returns 403 to an authenticated user without the right, and treats private incidents as `04` does for non-invited users.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Create draft on resolution | "Incident resolved" event from `04` | On event | Unique postmortem per incident; redelivery returns the existing one |
| Create draft on severity raise | "Severity changed" event where incident is Resolved and new level requires one | On event | Same rule |
| Owner reminders | — | — | Not planned: OP-7 unresolved |

### 4.5 Real-time events

| Direction | Event | Use |
|---|---|---|
| Publishes | Postmortem created, sections saved, owner/due changed, status changed, reviewer added, comment added | Live postmortem and incident card for viewers within 2 s (NFR-03) |
| Consumes | Action item status changed (`08`) | Live status in Action Items section (AC-06.3) |
| Emits to timeline | Postmortem created, status changed | `05` timeline entries (AC-05.3, §7) |

All events are delivered only to users allowed to see the incident (BR-2).

### 4.6 Notifications

None are defined by this module's Spec. Owner notification on creation and before the due date is OP-7 (blocked). Follow-up item assignment notifications belong to `08` (FR-ACT-05). Weekly Resolved > 30 days reminders belong to `11`.

### 4.7 UI screens

| design.html screen | Built in task | Phase |
|---|---|---|
| Screen 1 — Postmortem editor | T-PM-013 (P0 parts), T-PM-028 (status, reviewers, comments, category) | MVP, v1 |
| Screen 2 — Incident card and Close gate | T-PM-013 (card), T-PM-028 (gate and override) | MVP, v1 |
| Screen 3 — Optional postmortem (Responder and Viewer) | T-PM-013 | MVP |
| Screen 4 — Admin requirement setting and 403 | T-PM-013 | MVP |
| Screen 5 — Private incident, no access | T-PM-013 | MVP |
| Screen 6 — Mobile review | T-PM-013, T-PM-028 | MVP, v1 |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | ACs satisfied | Tests that must pass |
|---|---|---|---|
| 1. Tests first | T-PM-001 | — | Suite runs; P0 cases fail as expected |
| 2. Data model | T-PM-002 | §6, AC-01.1 | TC-PM-001 |
| 3. Requirement setting | T-PM-003 | AC-01.1 | TC-PM-001 to 003 |
| 4. Template | T-PM-004 | AC-03.1 to 03.3, BR-1 | TC-PM-015 to 017 |
| 5. Pre-fill | T-PM-005 | AC-02.1, AC-02.2 | TC-PM-010 (MVP subset), 011 to 014 |
| 6. Owner and due date | T-PM-006 | AC-04.1, AC-04.2 | TC-PM-018 to 020, 023 |
| 7. Creation | T-PM-007 | AC-01.2 to 01.4 | TC-PM-004 to 009 |
| 8. Access rules | T-PM-008 | §3, BR-2 | TC-PM-003, 007, 023, 048 |
| 9. API | T-PM-009 | AC-01.3, AC-02.2, AC-04.3 | TC-PM-006, 007, 012, 023 |
| 10. Follow-ups | T-PM-010 | AC-06.1 to 06.3 | TC-PM-033 to 035 |
| 11. Real-time | T-PM-011 | AC-06.3, NFR-03 | TC-PM-036 |
| 12. Deletion hook | T-PM-012 | BR-2, NFR-07 | TC-PM-049 |
| 13. UI | T-PM-013 | AC-01.3, AC-02.2, AC-03.x, AC-04.3, AC-06.3 | TC-PM-006, 012, 017, 022, 052 |
| 14. UX findings | T-PM-014 | — | Findings re-checked |
| 15. Verify | T-PM-015 | All P0 | All non-blocked P0 cases |
| Blocked | T-PM-016 (OP-1), T-PM-017 (OP-2), T-PM-018 (OP-7) | — | TC-PM-021, 032, 054 once unblocked |

### Phase v1 (P1)

| Step | Tasks | ACs satisfied | Tests that must pass |
|---|---|---|---|
| 1. Tests first | T-PM-019 | — | P1 cases fail as expected |
| 2. Data additions | T-PM-020 | §6 | Migration check |
| 3. Status workflow | T-PM-021 | AC-05.1, AC-05.3 | TC-PM-025, 026 |
| 4. Reviewers and comments | T-PM-022 | AC-05.2 | TC-PM-027 to 029 |
| 5. Category | T-PM-023 | AC-07.1, AC-07.2 | TC-PM-037 to 039 |
| 6. Close gate | T-PM-024 | AC-08.1 to 08.3 | TC-PM-041 to 047 |
| 7. Interface for `11` | T-PM-025 | §7 | TC-PM-051 |
| 8. Real-time | T-PM-026 | NFR-03 | TC-PM-031 |
| 9. Deletion of comments | T-PM-027 | BR-2 | TC-PM-049 |
| 10. UI | T-PM-028 | AC-05.x, AC-07.1, AC-08.x | TC-PM-027, 028, 041, 043, 044, 050 |
| 11. UX findings | T-PM-029 | — | Findings re-checked |
| 12. Verify | T-PM-030 | All | All non-blocked cases |
| Blocked | T-PM-031 (OP-4), T-PM-032 (OP-5), T-PM-033 (OP-6) | — | TC-PM-030, 040, 053 once unblocked |

### Phase Later (P2)

No P2 requirements in this module.

## 6. Test strategy

- **Test-first:** each phase starts with writing its cases from `test-cases.md` (T-PM-001, T-PM-019). Implementation tasks finish only when their listed cases pass.
- **Unit:** business-day calculation, required-by-severity rule, section order, category validation, idempotent creation logic (TC-PM-001, 011, 015, 019 to 021, 037).
- **Integration:** event consumers, API permission checks (403s), private visibility, `08` follow-up creation, `04` Close gate, `11` purge hook, real-time timing (≤ 2 s) using two connected clients.
- **E2E:** create on demand, edit pre-filled content, blameless statement, owner/due display, follow-up in My actions, accessibility checks (TC-PM-006, 012, 017, 022, 035, 052).
- Blocked cases stay in the suite as skipped, with the OP named, so they cannot be forgotten.
- A controllable clock is used for due-date and purge cases.

## 7. Definition of done

| Phase | Done when |
|---|---|
| MVP | T-PM-001 to T-PM-015 are Done; all non-blocked P0 cases pass; every 403 case returns 403 from the server; ux-review.md re-run on the built UI with P0 findings fixed; no feature beyond Spec. |
| v1 | T-PM-019 to T-PM-030 are Done; all non-blocked cases pass, including ≤ 2 s real-time checks; Close gate works with `04`; category visible to `10`; ux-review.md P1 findings fixed. |

## 8. Risks and open points

| Item | Handling |
|---|---|
| OP-1 business days | Follow provisional reading (Monday–Friday, UTC dates). Holiday and zone handling blocked (T-PM-016, TC-PM-021). |
| OP-2 edit rights | Only owner and Admin edit; reviewer/responder editing blocked (T-PM-017, TC-PM-032). |
| OP-3 owner reassigning | Follow the §3 table's provisional ✔ (owner may change owner). |
| OP-4 responder comments | Only reviewers, owner and Admin comment; extension blocked (T-PM-031). |
| OP-5 category list | Use the seven listed values; Admin editing blocked (T-PM-032). |
| OP-6 editing after Publish | Not built; blocked (T-PM-033). UX-PM-01 adds a confirmation before Publish. |
| OP-7 owner notifications | Not built; blocked (T-PM-018). |
| Phase mismatch: P0 pre-fill relies on P1 data (impact, key events, metrics) | MVP pre-fills what exists; full pre-fill verified in v1. Reported to the Spec owner. |
| Viewer read of Draft / In Review not stated | API serves only Published content to Viewers; reported as a Spec gap. |
| Event redelivery could create duplicates | One postmortem per incident, enforced by a uniqueness rule and checked by TC-PM-004. |

## 9. Rules for Claude while implementing

1. Follow the protocol in `tasks.md`: read it first, skip Done tasks, verify before resuming, never renumber.
2. Never implement beyond `Spec.md`. No owner reminders, no overdue badge, no extra template sections, no extra categories.
3. Where an OP blocks a task, leave it Blocked. Do not pick an answer.
4. If `Spec.md` and `requirement.md` conflict, stop and ask; do not choose.
5. Write tests before code for every task.
6. Update `tasks.md` (status and Updated date) after each task, and the coverage notes in `test-cases.md` if a case is unblocked.
7. Enforce every permission on the server; hidden buttons are not security.
