# Module 02 — Notifications & Integrations — Specification

| Field | Value |
|---|---|
| Module | `02-notifications-integrations` |
| Source | requirement.md v1.1 — §5.9 FR-INT-01 to FR-INT-06, §2.2, §7 (paging channels), §11 (Slack app), NFR-02, NFR-05, NFR-10, NFR-11 |
| Priorities covered | P0, P1, P2 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Deliver every notification System Tracker sends (in-app, email, Slack) through one reliable channel layer, and connect System Tracker to outside systems: inbound alert webhooks, the Slack app, the authenticated REST API, outbound webhooks and Jira.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-INT-01 | Inbound webhook API to create/update incidents from monitoring tools (e.g., Prometheus Alertmanager, Datadog, Grafana, CloudWatch). | P1 |
| FR-INT-02 | Notifications in-app and by email (P0) and Slack DM/channel (P1). Slack is the only chat platform; no SMS or phone calls. | P0/P1 |
| FR-INT-03 | Authenticated REST API covering incidents, updates, action items, services, with token authentication. | P1 |
| FR-INT-04 | Outbound webhooks on incident events (created, severity changed, resolved) for other systems to consume. | P2 |
| FR-INT-05 | Jira (or similar) integration for follow-up action items. | P2 |
| FR-INT-06 | Slack app: declare an incident (`/incident` command), post an update, and acknowledge a page from Slack. | P1 |

### 2.2 Out of scope

- SMS, phone calls, Microsoft Teams or any other chat platform (§2.2).
- External on-call tools such as PagerDuty or Opsgenie (§2.2).
- Deciding **who** to notify and **when** — that is decided by the module raising the notification (e.g., paging rules in `06-people-oncall`, subscribers in `07-communication`). This module only delivers.
- Per-incident Slack channels (FR-COM-10) and Slack channel broadcasts of updates (FR-COM-06) are specified in `07-communication`; they use the Slack delivery provided here.
- Export/sync behaviour of action items (FR-ACT-07) is specified in `08-action-tracking`; it uses the Jira connector provided here.

## 3. Actors and permissions

| Actor | Can |
|---|---|
| Any signed-in user | Receive in-app notifications; see own notifications; mark them read |
| Responder | Use Slack app commands that correspond to Responder permissions |
| Viewer | Receive notifications; cannot declare or post updates via Slack |
| Admin | Configure email, Slack, inbound webhook sources, API tokens, outbound webhooks, Jira connection |
| Monitoring tool | Call the inbound webhook with its source token |
| API client | Call the REST API with a scoped token |

## 4. Functional requirements and acceptance criteria

### FR-INT-02 — Notification delivery (P0 in-app + email, P1 Slack)
- AC-02.1 Any module can request a notification for one or more users with: recipient(s), channel(s) (in-app, email, Slack DM, Slack channel), subject, body, and a link to the related object.
- AC-02.2 In-app notifications appear in the user's notification list and live in the UI without a refresh (NFR-03).
- AC-02.3 Email and Slack notifications are sent within 30 seconds of the triggering event (NFR-02).
- AC-02.4 Failed deliveries are logged and retried (NFR-10). A failure on one channel does not block other channels.
- AC-02.5 When Slack or email delivery is failing, the incident page still works and shows a banner, and in-app notifications still arrive (NFR-11).
- AC-02.6 No SMS or phone-call channel exists.
- AC-02.7 Notification records tied to an incident are deleted with that incident (FR-ADM-06).

### FR-INT-01 — Inbound alert webhook (P1)
- AC-01.1 Admins register an alert source; each source has its own secret token.
- AC-01.2 A valid webhook call can create an incident; the alert payload is attached to the incident (FR-INC-03).
- AC-01.3 A webhook call for an alert that already created an open incident updates that incident instead of creating a duplicate.
- AC-01.4 Calls with a missing or invalid token are rejected and logged.
- AC-01.5 Sources named in requirement.md: Prometheus Alertmanager, Datadog, Grafana, CloudWatch.

### FR-INT-06 — Slack app (P1)
- AC-06.1 `/incident` in Slack opens a declare form (title, severity mandatory; description, services optional) and creates the incident with the same rules as the web form.
- AC-06.2 A user can post a status update from Slack for an incident they can work on.
- AC-06.3 A paged user can acknowledge a page from the Slack DM (feeds FR-PPL-08 escalation).
- AC-06.4 The Slack user is matched to a System Tracker user; actions are allowed only if that user's role permits them.

### FR-INT-03 — REST API (P1)
- AC-03.1 Endpoints cover incidents, status updates, action items and services.
- AC-03.2 Every call requires a token; tokens are scoped and revocable (NFR-05).
- AC-03.3 API calls follow the same permission and private-incident rules as the UI.
- AC-03.4 Token creation and revocation are audited (FR-ADM-05).

### FR-INT-04 — Outbound webhooks (P2)
- AC-04.1 Admins register target URLs and choose events: incident created, severity changed, resolved.
- AC-04.2 Each delivery is retried on failure and the result is logged.

### FR-INT-05 — Jira integration (P2)
- AC-05.1 Admins connect a Jira (or similar) instance.
- AC-05.2 Follow-up action items can be created in Jira with a back-link to System Tracker (behaviour in `08-action-tracking`).

## 5. Business rules

- BR-1 Slack is the only chat platform (§15 decision 3).
- BR-2 Paging channels are in-app, email and Slack DM only (§7, §15 decision 5).
- BR-3 Delivery is asynchronous through the job queue (§11).
- BR-4 Integration secrets (Slack token, webhook tokens, API tokens, Jira credentials) are stored encrypted (NFR-05).

## 6. Data

| Entity | Ownership | Notes |
|---|---|---|
| Notification (record of a delivery) | Owned | Not in §8; needed for in-app list and retries. Tied to an incident where relevant. |
| Integration configuration (email, Slack, alert sources, outbound webhooks, Jira) | Owned | Admin-managed |
| API token | Owned | scoped, revocable |
| Subscription (§8) | Read | owned by `07-communication` |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Provides | "Send notification" to all modules |
| Provides | Slack app actions → calls `04` (declare), `07` (post update), `06` (acknowledge page) |
| Provides | Inbound webhook → calls `04` declare/update with alert payload |
| Provides | Jira connector → used by `08` |
| Consumes | Events: incident created, severity changed, resolved (for outbound webhooks) from `04` |

## 8. Non-functional requirements that apply

NFR-02 (30 s delivery), NFR-03 (in-app real time), NFR-05 (tokens, secrets), NFR-10 (logged, retried), NFR-11 (degraded mode).

## 9. Related user stories

US-1 (page within 30 s), US-1a (Admins notified of severity request), US-3 (update reminders delivered), US-4 (owner notified).

## 10. Dependencies

- Internal: `01-access-administration` (users, roles, admin console, audit).
- External: email service; Slack workspace admin approval to install the Slack app (§14); monitoring tools able to send webhooks (§14).

## 11. Open points

- **OP-1** How a webhook alert is matched to an existing open incident (dedup key) is not specified.
- **OP-2** Which severity an alert-created incident gets, and who is set as its IC/declarer, is not specified.
- **OP-3** Retry count and back-off for failed notifications and outbound webhooks are not specified.
- **OP-4** Whether users can choose their own notification channels (beyond subscriptions) is not specified.
- **OP-5** How Slack users are linked to System Tracker users (e.g., by email) is not specified.
