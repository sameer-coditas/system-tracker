# Module 05 — Timeline & Documentation — Tasks

| Field | Value |
|---|---|
| Module | `05-timeline-documentation` |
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
| T-DOC-001 | Write the MVP tests from test-cases.md (TC-DOC-001–019, 025–029, 031–033, 046, 049) as failing or pending tests before any implementation. | test-cases.md §4 | — | All listed tests exist, run, and fail or are pending for the right reason | To do | |
| T-DOC-002 | Create the TimelineEntry data model: all fields of Spec §6, allowed types, default flags, the corrects-entry reference, and indexes for reading one incident's entries in event-time order. | AC-01.2; Spec §6 | 04-incident-management: Incident entity exists | TC-DOC-004 passes | To do | |
| T-DOC-003 | Build the append-only timeline service: append an entry, read entries ordered by event time, and no update or delete path for body, times or the entry itself. | AC-01.3, AC-01.5, AC-04.1; BR-1; NFR-06 | T-DOC-002 | TC-DOC-005, TC-DOC-008, TC-DOC-010 pass | To do | |
| T-DOC-004 | Build the event consumers that turn events from 03, 04, 06, 07 and 08 into timeline entries of the right type (creation, status, severity and requests, edits, merge, roles, joins, pages, updates, action items, attachments). | AC-01.1; Spec §7 | T-DOC-003; 04-incident-management: incident events emitted | TC-DOC-001, TC-DOC-002, TC-DOC-003 pass | To do | |
| T-DOC-005 | Build the note service: create a note with event time defaulting to now, optional earlier event time, server-set recorded time, back-dated flag derivation, and rejection of future event times. | AC-02.1, AC-02.2, AC-02.3; BR-2 | T-DOC-003 | TC-DOC-011, TC-DOC-012, TC-DOC-013, TC-DOC-014, TC-DOC-015 pass | To do | |
| T-DOC-006 | Build the correction service: create a correction entry that references the corrected entry; expose the "corrected" relationship on read. | AC-04.2 | T-DOC-005 | TC-DOC-025 passes (API part) | To do | |
| T-DOC-007 | Build the hide service: Admin-only hide with required reason, set hidden flag and reason, write an audit record, exclude hidden entries from non-Admin reads. | AC-04.3; NFR-06 | T-DOC-003; 01-access-administration: audit write available | TC-DOC-027 (API part), TC-DOC-028, TC-DOC-029 pass | To do | |
| T-DOC-008 | Apply permission and privacy checks on every timeline operation: role rules of Spec §3 and incident privacy (BR-3), enforced server-side with 403. | Spec §3; BR-3; NFR-05 | T-DOC-003; 01-access-administration: permission check available | TC-DOC-016 (API part), TC-DOC-019, TC-DOC-026, TC-DOC-029 pass | To do | |
| T-DOC-009 | Expose the MVP API: read timeline, add note, add correction, hide entry (table in Plan.md §4.3). | AC-01.5, AC-02.1, AC-04.2, AC-04.3 | T-DOC-005, T-DOC-006, T-DOC-007, T-DOC-008 | TC-DOC-008, TC-DOC-010, TC-DOC-016 pass | To do | |
| T-DOC-010 | Publish real-time events on the incident channel: entry added, entry marked corrected, entry hidden (removed for non-Admins); respect privacy on subscribe. | AC-01.4; NFR-03; NFR-04 | T-DOC-009 | TC-DOC-006, TC-DOC-007 pass | To do | |
| T-DOC-011 | Implement time handling: store UTC; format every displayed time in the viewer's profile zone with the zone label; date roll-over. | AC-05.1, AC-05.2 | 01-access-administration: user time zone available | TC-DOC-031, TC-DOC-032, TC-DOC-033 pass | To do | |
| T-DOC-012 | Build the timeline UI: design.html Screen 1 (MVP parts), Screen 2, Screen 3, Screen 6 and Screen 7 — composer, entries, markers, correction and hide dialogs, Viewer read-only, 403 state, mobile layout. | AC-01.1–01.5, AC-02.1–02.4, AC-04.1–04.3, AC-05.2; NFR-08; NFR-09 | T-DOC-009, T-DOC-010, T-DOC-011 | TC-DOC-009, TC-DOC-012, TC-DOC-016, TC-DOC-017, TC-DOC-018, TC-DOC-025, TC-DOC-027, TC-DOC-032, TC-DOC-049 pass | To do | |
| T-DOC-013 | Provide the deletion hook used by the retention purge: delete every timeline entry of a purged incident; no other removal path. | BR-1; NFR-07 | T-DOC-003; 11-data-retention: purge job calls module deletion hooks | TC-DOC-046 passes | To do | |
| T-DOC-014 | Apply the open UX findings that affect MVP screens: UX-DOC-04, UX-DOC-05, UX-DOC-06, UX-DOC-07, UX-DOC-09, UX-DOC-10, UX-DOC-11. | ux-review.md §5 | T-DOC-012 | Each finding re-checked on the built UI and marked in ux-review.md; TC-DOC-049 passes | To do | |
| T-DOC-015 | MVP module verification: run all MVP tests, repeat the UX review on the built UI, confirm no feature beyond Spec.md. | All P0 ACs | T-DOC-001 – T-DOC-014 | TC-DOC-001–019, 025–029, 031–033, 046, 049 pass; ux-review.md updated | To do | |
| T-DOC-016 | Admin un-hide of a hidden entry. | FR-DOC-04 | T-DOC-007 | TC-DOC-030 passes | Blocked (OP-2) | |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-DOC-017 | Write the v1 tests from test-cases.md (TC-DOC-020–024, 034–045, 047) as failing or pending tests. | test-cases.md §4 | T-DOC-015 | All listed tests exist and fail or are pending for the right reason | To do | |
| T-DOC-018 | Add key-event flag/unflag to the data model and service: four kinds only, record each flag and unflag as a new entry, Viewer denied. | AC-03.1, AC-03.2; Spec §3 | T-DOC-017 | TC-DOC-020, TC-DOC-021, TC-DOC-022, TC-DOC-023 pass | To do | |
| T-DOC-019 | Provide the key-events read interface for 09-postmortem. | AC-03.3 | T-DOC-018 | TC-DOC-024 passes | To do | |
| T-DOC-020 | Build the metrics service: compute TTD, TTA, TTM, TTR from incident timestamps using the provisional formulas, empty (not zero) when a timestamp is missing, recompute on timestamp change events. | AC-06.1, AC-06.2, AC-06.3; OP-1 | T-DOC-017; 04-incident-management: impact and lifecycle timestamps; 06-people-oncall: acknowledged at | TC-DOC-034, TC-DOC-035, TC-DOC-036, TC-DOC-038 pass | To do | |
| T-DOC-021 | Provide the metrics read interface for 09-postmortem and 10-dashboards-reporting. | AC-06.4 | T-DOC-020 | TC-DOC-037 passes | To do | |
| T-DOC-022 | Build the export service (background job): Markdown and PDF with summary, timeline, updates and action items; times with zone; hidden entries excluded for non-Admins; private incidents only for permitted users. | AC-07.1, AC-07.3, AC-07.4; AC-05.2; BR-3 | T-DOC-017; 07-communication: updates read; 08-action-tracking: items read | TC-DOC-039, TC-DOC-040, TC-DOC-042, TC-DOC-043, TC-DOC-045 pass | To do | |
| T-DOC-023 | Enforce private-incident visibility end-to-end on read, live channel and export once private incidents exist. | BR-3; NFR-05 | T-DOC-008; 04-incident-management: private flag and invited members | TC-DOC-019, TC-DOC-047 pass | To do | |
| T-DOC-024 | Build the v1 UI: key-event menu and markers (Screen 1, Screen 4), metrics panel (Screen 1, Screen 4), export screen with retention notice and 403 state (Screen 5). | AC-03.1, AC-03.2, AC-06.1, AC-06.3, AC-07.1, AC-07.2, AC-07.4 | T-DOC-018, T-DOC-020, T-DOC-022 | TC-DOC-035, TC-DOC-041 pass; Screen 4 and 5 states reproduced | To do | |
| T-DOC-025 | Apply the open UX findings that affect v1 screens: UX-DOC-07 (key-event marker) if not already done, UX-DOC-08 (mobile metrics and export). | ux-review.md §5 | T-DOC-024 | Findings re-checked on the built UI and marked in ux-review.md | To do | |
| T-DOC-026 | v1 module verification: run all MVP and v1 tests, repeat the UX review, confirm no feature beyond Spec.md. | All P0 and P1 ACs | T-DOC-017 – T-DOC-025 | TC-DOC-001–029, 031–043, 045–047, 049 pass; ux-review.md updated | To do | |
| T-DOC-027 | Viewer export permission. | FR-DOC-07; Spec §3 | T-DOC-022 | TC-DOC-044 passes | Blocked (OP-3) | |
| T-DOC-028 | Discussion comments as timeline entries. | Spec §2.2; FR-COM-09 | T-DOC-004 | TC-DOC-048 passes | Blocked (OP-4) | |

## Phase Later (P2)

Spec.md has no P2 requirements for this module. No tasks.

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
