# Module 02 — Notifications & Integrations — Implementation Plan

| Field | Value |
|---|---|
| Module | `02-notifications-integrations` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. It contains no code.

## 1. Summary and goals

This module is System Tracker's single delivery layer and its door to the outside world.

- **Notification delivery** (FR-INT-02) covers in-app and email in the MVP, and Slack DM and Slack channel in v1. Every other module asks this module to deliver, and this module only delivers: it never decides who or when (Spec §2.2).
- **Inbound alert webhooks** (FR-INT-01, P1).
- **Slack app** (FR-INT-06, P1): `/incident`, post update, acknowledge page.
- **Authenticated REST API** with scoped, revocable tokens (FR-INT-03, P1).
- **Outbound webhooks** (FR-INT-04, P2) and the **Jira connector** (FR-INT-05, P2).

Goals:

- In-app notifications arrive within 2 s.
- Email and Slack arrive within 30 s.
- A failing channel never blocks another channel or the incident page (NFR-11).
- No SMS, phone or non-Slack chat channel exists (BR-1, BR-2).
- Every secret is stored encrypted (BR-4).

## 2. Inputs to read before starting

1. `requirement.md` v1.1, especially §2.2, §5.9, §7 (paging channels), §10 (NFR-02, NFR-03, NFR-05, NFR-07, NFR-10, NFR-11), §11, §14 and §15.
2. `Spec.md` (this folder).
3. `test-cases.md` (this folder). Tests are written from it first.
4. `tasks.md` (this folder). It is the tracker; follow its idempotency protocol.
5. `design.html` (this folder), Screens 1–9.
6. `ux-review.md` (this folder).
7. The §7 Interfaces sections of the Specs for 01, 04, 06, 07, 08 and 11.

## 3. Dependencies

| Direction | Module / capability | Phase | Notes |
|---|---|---|---|
| Needs first | 01-access-administration: user model, current user, permission check, Admin console shell | MVP | Spec §10 |
| Needs first | 01-access-administration: audit write | v1 | Token create/revoke and integration configuration changes (AC-03.4, 01 AC-05.1) |
| Needs first | 04-incident-management: incident page (for the degraded banner) | MVP | AC-02.5 |
| Needs first | 11-data-retention: purge job that calls this module's purge hook | MVP | AC-02.7 |
| Needs first | 04: declare interface; 07: Slack post-update handler; 06: acknowledge interface | v1 | Slack app and inbound webhook (Spec §7). Spec §10 lists only 01, but §7 needs these |
| Needs first | 04: incident events (created, severity changed, resolved) | Later | Outbound webhooks |
| Needs first | 08-action-tracking: Jira export flow | Later | Uses this module's Jira connector |
| Needed by | Every module that notifies: 04, 06, 07, 08, 09, 11 | MVP onward | "Send notification" |
| Needed by | 07-communication: Slack channel posts and broadcasts | v1 | Uses Slack delivery |
| External | Email service; Slack workspace with admin approval for the app; monitoring tools able to send webhooks; Jira instance (Later) | — | requirement §14 |

## 4. Design

The design follows requirement.md §11 (non-binding): a REST API with WebSocket/SSE, PostgreSQL, a job queue for all asynchronous delivery, and a Slack app with a bot token, slash command and interactive messages.

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| Notification | id, recipient user (or Slack channel), channel (in-app, email, Slack DM, Slack channel), subject, body, link, related incident (optional), delivery state (queued, sent, failed), attempt count, last error, read flag (in-app), created at (UTC), sent at (UTC) | Channel is limited to the four values (AC-02.6, BR-1, BR-2). One record per recipient per channel (AC-02.1). Not in requirement §8; owned here (Spec §6) | Optional link to an incident, so the purge can remove it with that incident (AC-02.7) | (recipient, read flag, created at) for the bell; related incident; delivery state |
| Channel health | channel, state (healthy / failing), failing since, last error, queued count | Derived from recent delivery results | — | channel |
| Integration configuration | kind (email, Slack, Jira), settings, encrypted secret, connected state | Secrets are encrypted (BR-4). Admin-managed | — | kind |
| Alert source (P1) | id, name, tool (Prometheus Alertmanager, Datadog, Grafana, CloudWatch), encrypted token, created by, last call time and result | One token per source (AC-01.1) | — | token lookup |
| Inbound alert record (P1) | id, source, received at, payload as received, result (accepted / rejected), linked incident (when created) | Rejected calls are logged (AC-01.4) | Source; incident | source, received at |
| API token (P1) | id, name, encrypted secret, scope, created by, created at, revoked at | Revocable (AC-03.2). Scope model detail is not specified (see §8) | — | secret lookup |
| Outbound webhook target (P2) | id, URL, chosen events (created, severity changed, resolved), created by | Events limited to the three (AC-04.1) | — | — |
| Outbound delivery log (P2) | id, target, event, incident, attempt, status, time | Every result is logged (AC-04.2) | Target; incident | target, time |
| Slack user link (P1) | System Tracker user, Slack member | How links are made is OP-5 | User | Slack member |
| Subscription | — | Read only; owned by 07 (Spec §6) | — | — |

All times are stored in UTC. No secret is ever returned in plain text by a read API after it has been created.

### 4.2 Domain rules / services

| Service | What it does | Rules enforced |
|---|---|---|
| Notification service ("send notification") | Validates a request, creates the records, enqueues them and returns at once | AC-02.1, AC-02.6, BR-1, BR-2, BR-3 |
| In-app delivery | Marks records delivered and pushes them to the recipient's open sessions | AC-02.2, NFR-03 (≤ 2 s) |
| Email delivery worker | Sends through the configured provider, records success or failure, and requeues failures without sending duplicates | AC-02.3 (≤ 30 s), AC-02.4, NFR-10. Retry count and back-off: OP-3 |
| Slack delivery worker (P1) | DM or channel post through the Slack app; same failure handling | AC-02.3, AC-02.4 |
| Channel health service | Sets a channel to failing or healthy from delivery results; tells 04 whether to show the banner | AC-02.5, NFR-11 |
| Notification read service | Lists the user's own items, marks them read, refuses other users' items | AC-02.2, Spec §3 |
| Purge hook | Deletes notification records tied to an incident when 11 purges that incident; idempotent | AC-02.7 |
| Alert intake (P1) | Authenticates by source token, logs every call, keeps the payload; incident create and update are blocked | AC-01.1, AC-01.4, AC-01.5; AC-01.2 Blocked by OP-2; AC-01.3 Blocked by OP-1 |
| Slack app gateway (P1) | Verifies the request came from Slack, finds the linked user, checks permission with 01, then calls 04 (declare), 07 (post update) or 06 (acknowledge) | AC-06.1–AC-06.4. Linking: OP-5. Viewers cannot declare (01 OP-1 reading) |
| API token service (P1) | Creates, lists and revokes tokens; audits create and revoke | AC-03.2, AC-03.4, BR-4 |
| API gateway (P1) | Authenticates the token, checks its scope, then applies the same permission and private-incident checks as the UI before calling 04, 07, 08 or 03 | AC-03.1, AC-03.2, AC-03.3 |
| Outbound webhook service (P2) | Listens for 04's events, delivers to chosen targets through the queue, logs and retries | AC-04.1, AC-04.2 |
| Jira connector (P2) | Stores the connection; offers "create issue with back-link" to 08 | AC-05.1, AC-05.2 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /notifications | Own notifications, newest first | Signed-in user | AC-02.2 |
| POST | /notifications/{id}/read | Mark one read | Owner of the item | AC-02.2 |
| POST | /notifications/read-all | Mark all own read | Signed-in user | AC-02.2 |
| GET | /delivery-health | Which channels are failing (for the banner) | Signed-in user | AC-02.5 |
| GET / PUT | /admin/integrations/email | Read / save email settings | Admin | Spec §3, BR-4 |
| GET / PUT | /admin/integrations/slack | Read / connect Slack app (P1) | Admin | Spec §3, BR-4 |
| GET / POST / DELETE | /admin/integrations/alert-sources | List / add / remove sources (P1) | Admin | AC-01.1 |
| POST | /webhooks/alerts/{source} | Inbound alert (token-authenticated, outside sign-in) (P1) | Monitoring tool with source token | AC-01.2–AC-01.5 |
| POST | /slack/commands, /slack/interactions | Slack slash command and button callbacks (verified as from Slack) (P1) | Slack | AC-06.1–AC-06.4 |
| GET / POST | /admin/integrations/api-tokens | List / create tokens (P1) | Admin | AC-03.2, AC-03.4 |
| POST | /admin/integrations/api-tokens/{id}/revoke | Revoke a token (P1) | Admin | AC-03.2, AC-03.4 |
| various | /api/v1/incidents, /api/v1/status-updates, /api/v1/action-items, /api/v1/services | Public REST API over the four resource areas (P1) | API client with a scoped token | AC-03.1–AC-03.3 |
| GET / POST / PUT / DELETE | /admin/integrations/outbound-webhooks | Manage targets and events (P2) | Admin | AC-04.1 |
| GET / PUT | /admin/integrations/jira | Connect Jira (P2) | Admin | AC-05.1 |

The internal "send notification" and "create Jira issue" interfaces are service calls between modules, not public routes.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Deliver notification (in-app, email, Slack DM, Slack channel) | A send request | Immediately on enqueue | Keyed by notification record id. A record already marked sent is never sent again |
| Retry failed delivery | A delivery failure | Retry spacing and limit: OP-3, so the policy is configurable and initially unset | Same key; attempt count increments |
| Recompute channel health | Each delivery result | Event-driven | Overwrites the per-channel state |
| Deliver outbound webhook (P2) | 04 event of a chosen type | Immediately; retried on failure (OP-3) | Keyed by target + event + incident |
| Purge notification records | Called by 11's daily purge | Daily (11 owns the schedule) | Deleting already-deleted records is a no-op |

### 4.5 Real-time events

| Event | Direction | Purpose |
|---|---|---|
| Notification created for user X | Published to X's open sessions | Live bell and list within 2 s (AC-02.2, NFR-03) |
| Channel health changed | Published to viewers of open incident pages | Show or hide the degraded banner without refresh (AC-02.5) |
| Incident created / severity changed / resolved | Consumed from 04 | Outbound webhooks (P2) |

### 4.6 Notifications sent

This module sends what other modules request, on the channels they request. Under its own Spec it decides no recipients. Paging (from 06) uses in-app, email and Slack DM only (BR-2). The MVP delivers in-app and email; Slack DM is added in v1 (FR-INT-02 priority split, see §8).

### 4.7 UI screens

| Screen | design.html | Tasks |
|---|---|---|
| Notification bell and panel | Screen 1, Screen 9 (mobile) | T-INT-011 |
| Degraded-mode banner on the incident page | Screen 2 | T-INT-012 |
| Email & Slack delivery settings | Screen 3 | T-INT-010 (email), T-INT-019 (Slack) |
| Alert sources (P1) | Screen 4 | T-INT-024 |
| API tokens (P1) | Screen 5 | T-INT-032 |
| Slack app messages and forms (P1) | Screen 6 | T-INT-027, T-INT-028, T-INT-029 |
| Outbound webhooks and Jira (P2) | Screen 7 | T-INT-038, T-INT-040 |
| 403 page for non-Admins | Screen 8 (uses 01's 403 page) | T-INT-010 |

## 5. Build steps

### Phase MVP (P0: in-app and email)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| 1 | Write the P0 tests first | T-INT-001 | — | Tests exist and fail for the right reason |
| 2 | Data model | T-INT-002 | AC-02.1, AC-02.7, BR-4 | TC-INT-001 |
| 3 | Send-notification service and queue | T-INT-003 | AC-02.1, AC-02.6, BR-1–BR-3 | TC-INT-001, 002, 017 |
| 4 | In-app and email workers, failure handling | T-INT-004, T-INT-005 | AC-02.2–AC-02.4 | TC-INT-003, 006, 009, 015 |
| 5 | Channel health, notifications API, purge hook | T-INT-007, T-INT-008, T-INT-009 | AC-02.2, AC-02.5, AC-02.7 | TC-INT-004, 012, 014, 018 |
| 6 | Email settings screen, bell panel, degraded banner | T-INT-010, T-INT-011, T-INT-012 | AC-02.2, AC-02.5, Spec §3 | TC-INT-005, 016, 021, 053, 055, 056 |
| 7 | Paging cross-check with 06 | T-INT-014 | AC-02.3, BR-2 | TC-INT-019 (MVP part) |
| 8 | UX findings and MVP verification | T-INT-015, T-INT-016 | NFR-08, NFR-09, NFR-11 | All non-blocked P0 cases |
| — | Blocked | T-INT-006 (OP-3), T-INT-013 (OP-4) | AC-02.4, AC-02.1 | TC-INT-011, 020 |

### Phase v1 (P1)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| 9 | Write the P1 tests first | T-INT-017 | — | Tests exist |
| 10 | Slack delivery and settings | T-INT-018, T-INT-019 | AC-02.1, AC-02.3–AC-02.5, BR-1, BR-4 | TC-INT-007, 008, 010, 013, 053, 054 |
| 11 | Alert sources and inbound webhook (authentication and logging) | T-INT-020, T-INT-021, T-INT-024 | AC-01.1, AC-01.4, AC-01.5 | TC-INT-022, 023, 027–030 |
| 12 | Slack app: permission gate, `/incident`, post update, acknowledge | T-INT-026–T-INT-029 | AC-06.1–AC-06.4 | TC-INT-031–035, 037–040 |
| 13 | API tokens and REST API | T-INT-030, T-INT-031, T-INT-032 | AC-03.1–AC-03.4 | TC-INT-041–047 |
| 14 | Slack paging cross-check, UX findings, verification | T-INT-033, T-INT-034, T-INT-035 | AC-02.3, NFR-08, NFR-09 | All non-blocked P0 and P1 cases |
| — | Blocked | T-INT-022 (OP-2), T-INT-023 (OP-1), T-INT-025 (OP-5) | AC-01.2, AC-01.3, AC-06.4 | TC-INT-024–026, 036 |

### Phase Later (P2)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| 15 | Write the P2 tests first | T-INT-036 | — | Tests exist |
| 16 | Outbound webhooks and screen | T-INT-037, T-INT-038 | AC-04.1, AC-04.2 | TC-INT-048–050 |
| 17 | Jira connector and screen | T-INT-039, T-INT-040 | AC-05.1, AC-05.2 | TC-INT-051, 052 |
| 18 | Final verification | T-INT-041 | All | All non-blocked cases |

## 6. Test strategy

- **Test-first.** Each step starts by automating its cases from `test-cases.md`. A task is Done only when its Verify check passes.
- **Unit tests:** request validation and the channel whitelist, record fan-out, health-state rules, token and scope checks.
- **Integration tests:** the queue with email, Slack and outbound-webhook test doubles that can be told to fail or be slow (failure isolation, retries, no duplicates, degraded state); purge hook with a controllable clock; inbound webhook token handling; REST API permission and private-incident rules; Slack request verification and routing to 04, 06 and 07.
- **Integration / performance:** ≤ 2 s in-app (TC-INT-003), ≤ 30 s email and Slack (TC-INT-006, 007, 019), < 1 s Slack declare (TC-INT-033). Each is measured at p95 over at least 50 runs in a production-like environment.
- **E2E:** bell panel (desktop and 360 px), degraded banner, Admin integration screens, and the Slack app in a Slack test workspace.
- **Accessibility:** WCAG 2.1 AA scan and a keyboard pass on the bell panel and the Admin screens (TC-INT-055).

## 7. Definition of done

| Phase | Done when |
|---|---|
| MVP | T-INT-001 to T-INT-016 are Done, except T-INT-006 (OP-3) and T-INT-013 (OP-4). All non-blocked P0 cases pass. Only in-app and email channels are active. A forced email outage leaves the incident page working with a banner. Screens 1, 2, 3 (email part), 8 and 9 match design.html. |
| v1 | T-INT-017 to T-INT-035 are Done, except the tasks blocked by OP-1, OP-2 and OP-5. All non-blocked P0 and P1 cases pass. Every secret is encrypted. Screens 3–6 match design.html. |
| Later | T-INT-036 to T-INT-041 are Done. All non-blocked cases pass. Screen 7 matches design.html. |

## 8. Risks and open points

| Item | Risk / effect | How the plan handles it |
|---|---|---|
| OP-1 Dedup key for alerts | Duplicate incidents from repeat alerts | T-INT-023 and TC-INT-026 are Blocked. The intake stores payloads but does not create or update incidents |
| OP-2 Severity and IC of alert-created incidents | No incident can be created from an alert | T-INT-022, TC-INT-024 and TC-INT-025 are Blocked. Screen 4 says so |
| OP-3 Retry count and back-off | Endless or too-few retries | T-INT-006 and TC-INT-011 are Blocked. Workers retry at least once and the policy stays configurable. Tests do not assert numbers |
| OP-4 User-chosen channels | — | T-INT-013 and TC-INT-020 are Blocked. Channels are set by the calling module |
| OP-5 Slack user linking | The Slack app cannot know who the user is | T-INT-025 and TC-INT-036 are Blocked. The permission gate (T-INT-026) is built and tested with fixture links |
| MVP paging and Slack | US-1 and §7 say pages go by in-app, email and Slack DM, but Slack delivery is P1 | The MVP pages by in-app and email; Slack DM is added in v1 (T-INT-033). Raised as an inconsistency for the Spec owner |
| API token scope and identity | AC-03.3 needs a token to carry a role or user; the Spec does not say which | Built to apply scope and then the permission check. The exact mapping is raised for the Spec owner before T-INT-031 starts; if it is still undecided then, stop and ask |
| Slack rate limits or outage during a SEV1 | Pages are delayed | Channels are independent; in-app still arrives; the banner shows (NFR-11) |
| 30 s delivery under load (NFR-04) | Queue backlog | Performance cases at p95; delivery workers scale separately from the web tier |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`. Read it first, skip Done tasks, and resume In-progress tasks after running their Verify check.
2. Never implement beyond Spec.md. Do not add SMS, phone, Microsoft Teams, PagerDuty or Opsgenie, per-user channel preferences, "send test" buttons or any feature that is not in an FR/AC/BR.
3. If Spec.md and requirement.md conflict, stop and ask. requirement.md wins, but the Spec must be corrected first.
4. Do not resolve open points. Leave blocked tasks Blocked and follow only the provisional readings the Specs give (01 OP-1 for Viewers).
5. This module delivers. It must not decide recipients or timing; those come from the calling module.
6. Write tests from `test-cases.md` first, and mark a task Done only when its Verify check passes.
7. Update `tasks.md` after each task (status and date). Record Spec changes in its change log and add new tasks with new IDs.
