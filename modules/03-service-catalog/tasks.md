# Module 03 — Service Catalog & System Health — Tasks

| Field | Value |
|---|---|
| Module | `03-service-catalog` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second migration, no duplicate endpoint, no second copy of a screen).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when `Spec.md` is updated.

Status values: To do / In progress / Done / Blocked (OP-n).

Cross-module dependencies are written as "<module folder>: <capability>".

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-SVC-001 | Write failing automated tests for all P0 cases (TC-SVC-001–019, 022–024, 028–034, 036 skipped as blocked, 037–040, 042, 049) from test-cases.md | All P0 AC | — | Tests exist, are listed in the test suite and fail for the right reason | To do | |
| T-SVC-002 | Data model: Service entity (name, description, owning team required, tier, dependencies as links to other services, runbook URL, dashboard URLs, current status) | AC-01.1, AC-01.2 | 01-access-administration: teams available | Migration applied once; TC-SVC-002, 006 pass | To do | |
| T-SVC-003 | Data model: incident affected services with per-service status; "what we know" summary field; Attachment entity (incident, uploader, kind, URL or storage key) | AC-02.1, AC-05.2, AC-06.1, BR-1 | T-SVC-002; 04-incident-management: Incident entity | Migration applied once; TC-SVC-011 passes | To do | |
| T-SVC-004 | Catalog service and API: create, edit, delete (Admin only, 403 for others), list, search | AC-01.1–01.3, §3 | T-SVC-002; 01-access-administration: permission check | TC-SVC-001, 003–008 pass | To do | |
| T-SVC-005 | Affected-services service and API: add, remove, change status (Admin/Responder; 403 for Viewer); emit "service impact changed" to timeline | AC-02.1, AC-02.2 | T-SVC-003; 05-timeline-documentation: timeline write | TC-SVC-010–013 pass | To do | |
| T-SVC-006 | Status derivation: compute each service's current state from open incidents (most severe; open = not Resolved/Closed/Cancelled; Mitigated counts) and recompute on incident status and impact events | AC-03.1, AC-03.2, BR-1, BR-2 (OP-1, OP-2 provisional) | T-SVC-005; 04-incident-management: status-changed events | TC-SVC-015–018, 023 pass | To do | |
| T-SVC-007 | Status dashboard API returning services, state and affecting incidents, filtered by the caller's incident access | AC-03.1, AC-03.3 | T-SVC-006 | TC-SVC-015, 019, 024 pass | To do | |
| T-SVC-008 | Evidence service and API: link, screenshot, file, code snippet; object storage with encryption at rest; 403 for Viewer; emit "attachment added" | AC-05.1–05.4 | T-SVC-003; 05-timeline-documentation: timeline write | TC-SVC-028–033 pass | To do | |
| T-SVC-009 | Deletion hook: remove attachments (records and stored objects) and summary history when `11` purges an incident | AC-05.4, BR-3 | T-SVC-008; 11-data-retention: deletion hook contract | TC-SVC-034 passes | To do | |
| T-SVC-010 | "What we know" service and API: read, edit (Admin/Responder, 403 Viewer), timeline entry per edit | AC-06.1, AC-06.2 | T-SVC-003; 05-timeline-documentation: timeline write | TC-SVC-038, 039 pass | To do | |
| T-SVC-011 | Real-time: publish dashboard state changes and summary edits on the live channel; clients update without refresh | AC-03.4, AC-06.3, NFR-03 | T-SVC-006, T-SVC-010 | TC-SVC-022, 040 pass | To do | |
| T-SVC-012 | UI Screen 1 — Service catalog list with search and empty state; Admin-only add | AC-01.1, AC-01.3 | T-SVC-004 | TC-SVC-007, 008 pass | To do | |
| T-SVC-013 | UI Screen 2 — Service detail and Admin edit form, with validation and permission-limited states | AC-01.1, AC-01.2 | T-SVC-004 | TC-SVC-002 (UI part), 007 pass | To do | |
| T-SVC-014 | UI Screen 3 and Screen 6 — System status dashboard, desktop and 360 px mobile | AC-03.1–03.4, AC-02.3 | T-SVC-007, T-SVC-011 | TC-SVC-014, 015, 019, 022 pass | To do | |
| T-SVC-015 | UI Screen 4 — Incident panels: pinned "What we know", affected services with status, evidence list; Viewer read-only state | AC-02.1, AC-02.3, AC-05.1, AC-06.1 | T-SVC-005, T-SVC-008, T-SVC-010 | TC-SVC-014, 037, 042 pass | To do | |
| T-SVC-016 | UI Screen 5 — Add evidence dialog (link, screenshot, file, code snippet) with validation | AC-05.1 | T-SVC-008 | TC-SVC-028–030 pass via UI | To do | |
| T-SVC-017 | File size and type limits for attachments | AC-05.1 | T-SVC-008 | TC-SVC-036 passes | Blocked (OP-3) | |
| T-SVC-018 | Apply open UX findings from ux-review.md tagged MVP (UX-SVC-01, 02, 04, 05) | NFR-08, NFR-09 | T-SVC-012–016 | Each finding re-checked on built UI and marked Fixed in ux-review.md | To do | |
| T-SVC-019 | MVP module verification: run all P0 cases, accessibility scan, performance runs | All P0 AC, NFR-02, NFR-03, NFR-09 | T-SVC-001–016, T-SVC-018 | All P0 TCs pass except those Blocked; TC-SVC-049 passes | To do | |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-SVC-020 | Write failing tests for P1 cases (TC-SVC-009, 020, 021, 035, 041, 043–045, 048) | P1 AC | T-SVC-019 | Tests exist and fail for the right reason | To do | |
| T-SVC-021 | Audit service create/edit/delete through `01` audit write | AC-01.4 | T-SVC-004; 01-access-administration: audit write | TC-SVC-009 passes | To do | |
| T-SVC-022 | Private-incident filtering in dashboard links, evidence, summary and service impact | AC-03.3, §3, NFR-05 | T-SVC-007, T-SVC-008, T-SVC-010; 04-incident-management: private incident membership | TC-SVC-020, 021, 035, 041 pass | To do | |
| T-SVC-023 | Recent incidents on the same service: incident view and service page, retained and permitted only | AC-07.1, AC-07.2 | T-SVC-022 | TC-SVC-043–045 pass | To do | |
| T-SVC-024 | Recent incidents look-back period and count | AC-07.1 | T-SVC-023 | TC-SVC-046 passes | Blocked (OP-4) | |
| T-SVC-025 | Runbook panel in incident view: "No runbook linked" state | AC-08.1 | T-SVC-015 | TC-SVC-048 passes | To do | |
| T-SVC-026 | Runbook shown directly in the incident view (embed or preview) | AC-08.1 | T-SVC-025 | TC-SVC-047 passes | Blocked (OP-5) | |
| T-SVC-027 | Apply open UX findings tagged v1 (UX-SVC-03, 06) | NFR-08 | T-SVC-023, T-SVC-025 | Findings re-checked on built UI | To do | |
| T-SVC-028 | v1 module verification | All P1 AC | T-SVC-020–023, T-SVC-025, T-SVC-027 | All P1 TCs pass except Blocked | To do | |

## Phase Later (P2)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-SVC-029 | Write failing tests for P2 cases (TC-SVC-025–027) | AC-04.1, AC-04.2 | T-SVC-028 | Tests exist and fail | To do | |
| T-SVC-030 | Dependency map: compute "potentially impacted" dependents without changing their status; publish live | AC-04.1, AC-04.2 | T-SVC-006 | TC-SVC-026 passes | To do | |
| T-SVC-031 | UI: "Potentially impacted" marker on dashboard and incident view | AC-04.1 | T-SVC-030, T-SVC-014, T-SVC-015 | TC-SVC-025, 027 pass | To do | |
| T-SVC-032 | Later module verification | All P2 AC | T-SVC-029–031 | All P2 TCs pass | To do | |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
