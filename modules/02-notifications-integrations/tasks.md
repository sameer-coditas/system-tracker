# Module 02 — Notifications & Integrations — Tasks

| Field | Value |
|---|---|
| Module | `02-notifications-integrations` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second queue, table, route, Slack command or config record for the same thing).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when Spec.md is updated.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**.

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INT-001 | Write automated tests for the P0 cases in test-cases.md (TC-INT-001 to TC-INT-006, 009, 012, 014 to 019, 021, 053 email part, 055, 056), pending until features exist. Skip blocked TC-INT-011 and TC-INT-020. | AC-02.1 to AC-02.7 | — | Tests exist, run, and fail for the right reason | In progress | 2026-12-22 |
| T-INT-002 | Data model: Notification (recipient, channel, subject, body, link, related incident if any, delivery state, attempts, last error, read flag, created at in UTC); integration configuration record (email settings now; Slack later), with secrets encrypted. | AC-02.1, AC-02.4, AC-02.7, BR-4 | 01-access-administration: user model available | Migrations apply and re-run cleanly; TC-INT-001 data checks pass | To do | — |
| T-INT-003 | "Send notification" service for all modules: validate recipients and channels (in-app, email, Slack DM, Slack channel only), create one record per recipient per channel, enqueue, return at once. | AC-02.1, AC-02.6, BR-1, BR-2, BR-3 | T-INT-002 | TC-INT-001, 002, 017 pass | To do | — |
| T-INT-004 | Queue worker for in-app delivery and live push to the browser (WebSocket/SSE) within 2 s. | AC-02.2, NFR-03 | T-INT-003 | TC-INT-003 passes | To do | — |
| T-INT-005 | Queue worker for email delivery within 30 s; log failures; requeue for retry; no duplicate sends on retry; each channel independent. | AC-02.3, AC-02.4, NFR-02, NFR-10 | T-INT-003 | TC-INT-006, 009, 015 pass (retry count not asserted) | To do | — |
| T-INT-006 | Retry count and back-off policy for failed notifications. | AC-02.4 | T-INT-005 | TC-INT-011 passes | Blocked (OP-3) | — |
| T-INT-007 | Channel health state (per channel: healthy / failing) derived from recent delivery results; read interface for the incident page banner (04-incident-management: incident page available). | AC-02.5, NFR-11 | T-INT-005 | TC-INT-012, 014 pass | To do | — |
| T-INT-008 | Notifications API: list own notifications, mark one read, mark all read; refuse other users' items. | AC-02.2, Spec §3 | T-INT-004; 01-access-administration: permission check available | TC-INT-004 passes | To do | — |
| T-INT-009 | Purge hook: delete notification records tied to an incident when 11-data-retention purges it; idempotent. | AC-02.7 | T-INT-002; 11-data-retention: purge job available | TC-INT-018 passes | To do | — |
| T-INT-010 | Admin › Integrations › Email settings (screen + API, Admin only, secrets encrypted) — design.html Screen 3. Uses the 01 Admin console shell. | Spec §3, BR-4 | T-INT-002; 01-access-administration: Admin console shell available | TC-INT-053 (email part), 016 pass | To do | — |
| T-INT-011 | UI: notification bell and panel (unread count, list, mark read, empty state, times in viewer zone, live update) — design.html Screen 1 and Screen 9 (mobile). | AC-02.2, FR-DOC-05, NFR-08, NFR-09 | T-INT-004, T-INT-008 | TC-INT-003, 005, 021, 055, 056 pass | To do | — |
| T-INT-012 | UI: degraded-mode banner on the incident page — design.html Screen 2. | AC-02.5, NFR-11 | T-INT-007 | TC-INT-012, 014 pass | To do | — |
| T-INT-013 | User-chosen notification channels. | AC-02.1 | T-INT-003 | TC-INT-020 passes | Blocked (OP-4) | — |
| T-INT-014 | Cross-module check: paging from 06-people-oncall reaches the on-call by in-app and email ≤ 30 s. | AC-02.3, BR-2, US-1 | T-INT-005; 06-people-oncall: paging available | TC-INT-019 (MVP part) passes | To do | — |
| T-INT-015 | Apply MVP UX findings from ux-review.md (UX-INT-01, UX-INT-02, UX-INT-03, UX-INT-04). | NFR-08, NFR-09, NFR-11 | T-INT-011, T-INT-012 | Built screens match design.html; each listed finding checked off | To do | — |
| T-INT-016 | MVP module verification: run all P0 cases; confirm no channel other than in-app and email is active in MVP and nothing beyond Spec.md is built. | FR-INT-02 (P0) | T-INT-001 to T-INT-015 except blocked | All non-blocked P0 cases pass | To do | — |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INT-017 | Write automated tests for the P1 cases (TC-INT-007, 008, 010, 013, 022 to 047, 053 Slack part, 054). Skip blocked TC-INT-024, 025, 026, 036. | FR-INT-01, 02 (Slack), 03, 06 | T-INT-016 | Tests exist and fail for the right reason | To do | — |
| T-INT-018 | Slack delivery: install/connect the Slack app (Admin, encrypted bot token), Slack DM and Slack channel workers within 30 s, failures logged and retried, Slack health feeding the banner. | AC-02.1, AC-02.3, AC-02.4, AC-02.5, BR-1, BR-4 | T-INT-017, T-INT-005, T-INT-007 | TC-INT-007, 008, 010, 013, 053 (Slack part), 054 pass | To do | — |
| T-INT-019 | UI: Admin › Integrations › Slack connection and delivery health — design.html Screen 3. | Spec §3, AC-02.5 | T-INT-018 | TC-INT-053, 054 (E2E) pass | To do | — |
| T-INT-020 | Data model and Admin API for alert sources (name, tool type, encrypted token); Admin only; audit via 01. | AC-01.1, AC-01.5, BR-4 | T-INT-017 | TC-INT-022, 023 pass | To do | — |
| T-INT-021 | Inbound webhook endpoint: authenticate by source token (outside the sign-in session), reject and log missing/invalid tokens, store the payload as received for the four named tools. | AC-01.4, AC-01.5 | T-INT-020 | TC-INT-027, 028, 029 (accept part), 030 pass | To do | — |
| T-INT-022 | Create an incident from a webhook call with the payload attached (04-incident-management: declare interface available). | AC-01.2 | T-INT-021 | TC-INT-024, 025 pass | Blocked (OP-2) | — |
| T-INT-023 | Update the existing open incident instead of creating a duplicate. | AC-01.3 | T-INT-022 | TC-INT-026 passes | Blocked (OP-1) | — |
| T-INT-024 | UI: Admin › Integrations › Alert sources — design.html Screen 4. | AC-01.1, AC-01.5 | T-INT-020 | TC-INT-022 (E2E) passes | To do | — |
| T-INT-025 | Slack user ↔ System Tracker user linking. | AC-06.4 | T-INT-018 | TC-INT-036 passes | Blocked (OP-5) | — |
| T-INT-026 | Slack app permission gate: unlinked users refused; actions run as the matched user with that user's role (01-access-administration: permission check). | AC-06.4 | T-INT-018 (tests use fixture links until T-INT-025) | TC-INT-034, 035, 040 pass | To do | — |
| T-INT-027 | Slack `/incident` command: form with title and severity mandatory, description and services optional; create through 04's declare rules. | AC-06.1 | T-INT-026; 04-incident-management: declare interface available | TC-INT-031, 032, 033 pass | To do | — |
| T-INT-028 | Slack "post update" action routed to 07-communication's handler. | AC-06.2 | T-INT-026; 07-communication: Slack post-update handler available | TC-INT-037, 038 pass | To do | — |
| T-INT-029 | Slack page DM with "Acknowledge" button routed to 06-people-oncall; DM shows acknowledged state. | AC-06.3 | T-INT-026; 06-people-oncall: acknowledge interface available | TC-INT-039 passes | To do | — |
| T-INT-030 | Data model and Admin API for API tokens: create (scoped), list, revoke; secrets encrypted; create/revoke audited via 01. | AC-03.2, AC-03.4, BR-4 | T-INT-017; 01-access-administration: audit write available | TC-INT-045, 046, 047 pass | To do | — |
| T-INT-031 | REST API token authentication and scope check, applying the same permission and private-incident rules as the UI; endpoints for incidents, status updates, action items, services (delegating to modules 04, 07, 08, 03). | AC-03.1, AC-03.2, AC-03.3 | T-INT-030 | TC-INT-041, 042, 043, 044 pass | To do | — |
| T-INT-032 | UI: Admin › Integrations › API tokens — design.html Screen 5. | AC-03.2 | T-INT-030 | TC-INT-046 (E2E) passes | To do | — |
| T-INT-033 | Cross-module check: Slack DM paging ≤ 30 s. | AC-02.3, BR-2 | T-INT-018, T-INT-014 | TC-INT-019 (Slack part) passes | To do | — |
| T-INT-034 | Apply v1 UX findings from ux-review.md (UX-INT-05, UX-INT-06, UX-INT-07, UX-INT-08, UX-INT-09). | NFR-08, NFR-09 | T-INT-019, T-INT-024, T-INT-027 to T-INT-032 | Each listed finding checked off; screens match design.html Screens 3–6, 8 | To do | — |
| T-INT-035 | v1 module verification: run all P0 and P1 cases. | FR-INT-01, 02, 03, 06 | T-INT-017 to T-INT-034 except blocked | All non-blocked P0 and P1 cases pass | To do | — |

## Phase Later (P2)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-INT-036 | Write automated tests for P2 cases TC-INT-048 to TC-INT-052. | FR-INT-04, FR-INT-05 | T-INT-035 | Tests exist and fail for the right reason | To do | — |
| T-INT-037 | Outbound webhooks: data model and Admin API for targets and chosen events (created, severity changed, resolved); consume 04 events; deliver through the queue; log each result; retry on failure. | AC-04.1, AC-04.2, NFR-10 | T-INT-036; 04-incident-management: incident events available | TC-INT-048, 049, 050 pass (retry count not asserted, OP-3) | To do | — |
| T-INT-038 | UI: Admin › Integrations › Outbound webhooks — design.html Screen 7. | AC-04.1 | T-INT-037 | TC-INT-048 (E2E) passes | To do | — |
| T-INT-039 | Jira connector: Admin connects an instance (credentials encrypted); "create issue with back-link" interface for 08-action-tracking. | AC-05.1, AC-05.2, BR-4 | T-INT-036 | TC-INT-051 passes; TC-INT-052 passes once 08-action-tracking: Jira export available | To do | — |
| T-INT-040 | UI: Admin › Integrations › Jira — design.html Screen 7. | AC-05.1 | T-INT-039 | TC-INT-051 (E2E) passes | To do | — |
| T-INT-041 | Later module verification: run all cases. | FR-INT-01 to FR-INT-06 | T-INT-036 to T-INT-040 | All non-blocked cases pass | To do | — |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
