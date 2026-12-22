# Module 10 — Dashboards, Search & Reporting — Tasks

| Field | Value |
|---|---|
| Module | `10-dashboards-reporting` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second index, no duplicate endpoint, no duplicate test file).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when `Spec.md` is updated. Tasks blocked by a Spec gap (G-n) that has no OP yet are shown as "Blocked (Spec gap G-n)" and unblock when an OP or rule is added to `Spec.md`.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**.

Cross-module dependencies are written as "<module folder>: <capability>".

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-RPT-001 | Write the P0 automated tests from test-cases.md (failing first): TC-RPT-001 to 003, 005 to 007, 009 to 017, 021 to 024, 026 to 028, 046. Mark blocked cases skipped with their OP or gap. | FR-RPT-01, FR-RPT-02 | — | Listed cases exist and fail for the right reason | To do | — |
| T-RPT-002 | Visibility filter: one shared rule that limits every query and live event to incidents the user may see (private only for invited members and Admins). | §3, NFR-05 | 01-access-administration: permission check; 04-incident-management: private-incident visibility check | TC-RPT-046 passes; unit tests of the rule pass | To do | — |
| T-RPT-003 | Home dashboard query service: active = Investigating, Identified, Mitigated (OP-2 provisional); sort severity then oldest first (OP-1 provisional); row fields; My roles; My open action items. | AC-01.1 to 01.4, BR-1, BR-2 | T-RPT-002; 04-incident-management: incident read; 06-people-oncall: current roles; 08-action-tracking: my open items | TC-RPT-001 to 003, 005, 006, 010 pass | To do | — |
| T-RPT-004 | Search index: title, description and timeline entries per incident, carrying the hidden flag; updated from incident and timeline events; one index document per incident (upsert, safe on redelivery). | AC-02.2, AC-02.3, §6 | T-RPT-002; 04-incident-management: incident events; 05-timeline-documentation: timeline entries and hide events | TC-RPT-023, 024 pass | To do | — |
| T-RPT-005 | Incident list query service: filters status, severity, service, IC (combine with AND); search; retained incidents only. | AC-02.1, AC-02.4 | T-RPT-004; 03-service-catalog: services | TC-RPT-015 to 017, 021, 022, 028 pass | To do | — |
| T-RPT-006 | Purge consumer: on "incident purged" from 11 remove the incident from the index and any cached dashboard or list data; idempotent. | AC-02.4, §7, NFR-07 | T-RPT-004; 11-data-retention: emits incident purged | TC-RPT-026 passes | To do | — |
| T-RPT-007 | API for home dashboard, incident list and search (401 when unauthenticated). | §3 | T-RPT-003, T-RPT-005 | API contract tests for TC-RPT-001, 015, 023, 046 pass | To do | — |
| T-RPT-008 | Real-time: dashboard subscribes to incident, role and action-item events and re-sorts live; events filtered by visibility. | AC-01.5, NFR-03 | T-RPT-003, T-RPT-002 | TC-RPT-007 passes (≤ 2 s p95) | To do | — |
| T-RPT-009 | UI Home dashboard (design.html Screen 1 and Screen 5 mobile), with empty states and the "Declare incident" entry point. | AC-01.1 to 01.6, BR-3, NFR-08, NFR-09 | T-RPT-007, T-RPT-008 | TC-RPT-003, 009, 010, 012 to 014 pass (E2E) | To do | — |
| T-RPT-010 | UI Incident list and search (design.html Screen 2), with filter chips, no-results state and Viewer read-only. | AC-02.1, AC-02.2, §3 | T-RPT-007 | TC-RPT-022, 028 pass (E2E) | To do | — |
| T-RPT-011 | Performance check under the NFR-04 load fixture. | NFR-02, NFR-04 | T-RPT-009, T-RPT-010 | TC-RPT-011, 027 pass | To do | — |
| T-RPT-012 | Apply the open P0 UX findings from ux-review.md (UX-RPT-01, UX-RPT-02, UX-RPT-04, UX-RPT-06). | ux-review.md | T-RPT-009, T-RPT-010 | Each finding re-checked on the built UI | To do | — |
| T-RPT-013 | MVP module verification: run all P0 cases; confirm no feature beyond Spec. | All P0 ACs | T-RPT-001 to T-RPT-012 | All non-blocked P0 cases pass | To do | — |
| T-RPT-014 | Team filter. | AC-02.1 | T-RPT-005 | TC-RPT-018 passes | Blocked (OP-5) | — |
| T-RPT-015 | Date-range filter. | AC-02.1 | T-RPT-005 | TC-RPT-020 passes | Blocked (Spec gap G-1) | — |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-RPT-016 | Write the P1 automated tests: TC-RPT-004, 008, 019, 025, 029, 030, 033 to 037, 039 to 043, 045. | FR-RPT-03, FR-RPT-04 | T-RPT-013 | Listed cases exist and fail for the right reason | To do | — |
| T-RPT-017 | "Update overdue" badge on dashboard rows from 07's overdue flag, live. | AC-01.2 | T-RPT-009; 07-communication: overdue flag | TC-RPT-004 passes | To do | — |
| T-RPT-018 | Private incidents on dashboard, list and search for invited members and Admins only, with a "Private" marker. | AC-01.5, §3, NFR-05 | T-RPT-002; 04-incident-management: private incidents (FR-INC-09) | TC-RPT-008, 025 pass | To do | — |
| T-RPT-019 | Tag filter. | AC-02.1 | T-RPT-005; 04-incident-management: tags (FR-INC-08) | TC-RPT-019 passes | To do | — |
| T-RPT-020 | Report scope rule: open incidents plus incidents closed in the last 90 days (in practice, every retained incident), visible to the user. | AC-03.5, NFR-07 | T-RPT-002 | TC-RPT-036 passes | To do | — |
| T-RPT-021 | Report service: counts by severity and by service; MTTA/MTTR from 05 metrics; root cause breakdown from 09; follow-up completion rate scope from 08. Purge removes incidents from report data (idempotent). | AC-03.1 to 03.4, §7 | T-RPT-020; 05-timeline-documentation: metrics; 09-postmortem: root cause category; 08-action-tracking: follow-up items | TC-RPT-029, 030, 033, 034, 035 (scope part), 037, 039 pass | To do | — |
| T-RPT-022 | Reports API. | AC-03.1 to 03.5 | T-RPT-021 | API contract tests for TC-RPT-029, 036 pass | To do | — |
| T-RPT-023 | CSV export service: incident list with current filters and each report; visibility filter; formula-injection safe. | AC-04.1, AC-04.2, NFR-05 | T-RPT-005, T-RPT-021 | TC-RPT-040 to 042, 045 pass | To do | — |
| T-RPT-024 | UI Reports screen (design.html Screen 3) with scope statement, and Export dialog with retention notice (Screen 4). | AC-03.1 to 03.5, AC-04.1, AC-04.3, NFR-09 | T-RPT-022, T-RPT-023 | TC-RPT-041, 043 pass (E2E) | To do | — |
| T-RPT-025 | Apply the open P1 UX findings from ux-review.md (UX-RPT-03, UX-RPT-05, UX-RPT-07). | ux-review.md | T-RPT-024 | Each finding re-checked on the built UI | To do | — |
| T-RPT-026 | v1 module verification: run all P0 and P1 cases; re-check no feature beyond Spec. | All ACs | T-RPT-016 to T-RPT-025 | All non-blocked cases pass | To do | — |
| T-RPT-027 | Time buckets for "over time" reports. | AC-03.1 | T-RPT-021 | TC-RPT-032 passes | Blocked (OP-4) | — |
| T-RPT-028 | Incident count by team. | AC-03.1 | T-RPT-021 | TC-RPT-031 passes | Blocked (OP-5) | — |
| T-RPT-029 | Viewer access to reports and CSV export. | §3 | T-RPT-022, T-RPT-023 | TC-RPT-038, 044 pass | Blocked (OP-3) | — |
| T-RPT-030 | Follow-up completion rate formula. | AC-03.4 | T-RPT-021 | TC-RPT-035 (formula part) passes | Blocked (Spec gap G-2) | — |

## Phase Later (P2)

The Spec has no P2 requirements for this module. No tasks.

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
