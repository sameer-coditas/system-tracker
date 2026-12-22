# Module 07 — Communication & Updates — Specification

| Field | Value |
|---|---|
| Module | `07-communication` |
| Source | requirement.md v1.1 — §5.4 FR-COM-01 to FR-COM-10, §7 (update cadence), §8 (StatusUpdate, Subscription), US-2, US-3, NFR-02, NFR-03, NFR-11 |
| Priorities covered | P0, P1, P2 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Keep everyone informed: structured status updates for responders and stakeholders, templates, cadence reminders, subscriptions, Slack broadcasts, the internal status page, and an incident discussion thread.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-COM-01 | Post a structured status update with: current status, impact, what's being done, next update time. | P0 |
| FR-COM-02 | Updates have an audience: **internal** (responders) or **stakeholder** (wider org). | P0 |
| FR-COM-03 | Update templates per severity and status (e.g., "Investigating", "Mitigated"). | P1 |
| FR-COM-04 | Update cadence reminders: the Comms Lead/IC is reminded when the next update is due (default SEV1: 30 min, SEV2: 60 min, SEV3/4: on change). | P1 |
| FR-COM-05 | Stakeholders can subscribe to an incident, a service, or all SEV1/SEV2 incidents, and receive updates by email and/or Slack. | P0 |
| FR-COM-06 | Broadcast updates to configured Slack channels (e.g., a company-wide `#incidents` channel and per-team channels). | P1 |
| FR-COM-07 | Optional approval step before a stakeholder update is published. | P2 |
| FR-COM-08 | Internal status page (login required) showing the current status of all services and the latest stakeholder updates. There is no public status page. | P0 |
| FR-COM-09 | Incident discussion/comment thread on the incident page, with @mentions that notify the mentioned user. | P0 |
| FR-COM-10 | Auto-create a dedicated Slack channel per incident, invite responders, and mirror key messages back to the timeline. | P2 |

### 2.2 Out of scope

- A public status page (§2.2, §15 decision 2).
- Microsoft Teams or other chat platforms.
- Delivery mechanics → `02-notifications-integrations`.
- Computing service status → `03-service-catalog` (this module displays it).

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| Post status update (internal or stakeholder) | ✔ | ✔ (OP-1) | ✘ |
| Approve stakeholder update (P2) | ✔ (OP-4) | OP-4 | ✘ |
| Manage templates, cadences, broadcast channels | ✔ | ✘ | ✘ |
| See internal updates | ✔ | ✔ | ✘ (OP-2) |
| See stakeholder updates, status page | ✔ | ✔ | ✔ |
| Subscribe / unsubscribe self | ✔ | ✔ | ✔ |
| Comment and @mention | ✔ | ✔ | ✘ (OP-3) |

## 4. Functional requirements and acceptance criteria

### FR-COM-01 — Structured update (P0)
- AC-01.1 An update has: current status, impact, what's being done, next update time (§8 StatusUpdate: id, incident, audience, status, body, next update due, published by, published at).
- AC-01.2 All four parts are required to publish.
- AC-01.3 Publishing creates a timeline entry and appears for viewers within 2 s (NFR-03).
- AC-01.4 Posting an update is reachable within ≤ 3 clicks (NFR-08).

### FR-COM-02 — Audience (P0)
- AC-02.1 Each update is either **internal** or **stakeholder**.
- AC-02.2 Stakeholder updates go to subscribers (FR-COM-05), to broadcast channels (FR-COM-06) and to the status page (FR-COM-08).
- AC-02.3 Internal updates are visible to responders only.
- AC-02.4 The incident header shows the latest stakeholder update and the next update due (US-2).

### FR-COM-03 — Templates (P1)
- AC-03.1 Admins manage templates per severity and status.
- AC-03.2 When posting, the template matching the incident's severity and status pre-fills the form; the author can edit before publishing.

### FR-COM-04 — Cadence reminders (P1)
- AC-04.1 Default cadence: SEV1 every 30 min, SEV2 every 60 min, SEV3/SEV4 on status change (§7); configurable by Admins.
- AC-04.2 The next update due time defaults from the cadence and is shown on the incident.
- AC-04.3 When the due time passes with no new update, the Comms Lead — or the IC if there is no Comms Lead — gets a reminder, and the incident shows an **"Update overdue"** badge (US-3).
- AC-04.4 For SEV3/SEV4, a status change prompts the Comms Lead/IC to post an update.
- AC-04.5 A severity change applies the new cadence at once (US-1a).
- AC-04.6 Reminders stop when the incident is Resolved, Closed or Cancelled (OP-5).

### FR-COM-05 — Subscriptions (P0)
- AC-05.1 Any user can subscribe to an incident, a service, or all SEV1/SEV2 incidents (§8 Subscription).
- AC-05.2 Channels: in-app and email (P0), Slack (P1).
- AC-05.3 Publishing a stakeholder update notifies all subscribers of the incident and of its affected services (US-3), within 30 s (NFR-02).
- AC-05.4 Subscribers to private incidents receive updates only if they are permitted members.
- AC-05.5 Viewers can manage their own subscriptions (US-2).

### FR-COM-06 — Slack broadcasts (P1)
- AC-06.1 Admins configure Slack channels (e.g., `#incidents`, per-team channels).
- AC-06.2 Stakeholder updates are posted to the configured channels.
- AC-06.3 Private incidents are never broadcast.

### FR-COM-07 — Approval (P2)
- AC-07.1 When enabled, a stakeholder update is held as "pending approval" until approved, then published.

### FR-COM-08 — Internal status page (P0)
- AC-08.1 Login required; there is no public page.
- AC-08.2 Shows the current status of all services (from `03`) and the latest stakeholder updates of open incidents.
- AC-08.3 Private incidents are excluded for non-members.
- AC-08.4 Updates live (NFR-03).

### FR-COM-09 — Discussion thread (P0)
- AC-09.1 Each incident page has a comment thread.
- AC-09.2 @mentioning a user notifies that user.
- AC-09.3 Comments are deleted with the incident (NFR-07).

### FR-COM-10 — Per-incident Slack channel (P2)
- AC-10.1 A Slack channel is created for the incident and responders are invited; its name is stored on the incident.
- AC-10.2 Key messages from the channel are mirrored to the timeline.
- AC-10.3 Slack messages already posted are outside the tool's retention control (NFR-07).

## 5. Business rules

- BR-1 Slack is the only chat platform.
- BR-2 If Slack/email fails, the incident page shows a banner and in-app notifications still arrive (NFR-11).
- BR-3 Updates, subscriptions on the incident and comments follow the incident's privacy and retention.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| StatusUpdate | Owned | id, incident, audience, status, body (status, impact, actions), next update due, published by, published at (+ approval state, P2) |
| Subscription | Owned | user, target (incident/service/severity), channel (in-app/email/Slack) |
| Update template, cadence, broadcast channel config | Owned | Admin-managed |
| Comment | Owned | incident, author, body, mentions, created at |
| Incident.Slack channel | Written | on Incident (P2) |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Incident events (`04`), severity cadence (`01`), IC/Comms Lead (`06`), service status (`03`) |
| Uses | Send notification, Slack post/create channel (`02`) |
| Emits | Update published, reminder sent, comment added → `05` timeline |
| Provides | Latest stakeholder update, next-update-due, overdue flag → `04` header, `10` dashboard |
| Provides | Slack "post update" handler for the Slack app (`02`, FR-INT-06) |

## 8. Non-functional requirements that apply

NFR-02, NFR-03, NFR-08, NFR-09, NFR-11.

## 9. Related user stories

US-2, US-3.

## 10. Dependencies

`01`, `02`, `03`, `04`, `05`, `06`.

## 11. Open points

- **OP-1** Whether any responder or only the IC / Comms Lead can post stakeholder updates is not specified.
- **OP-2** Whether Viewers can read internal updates is not specified; this spec says no.
- **OP-3** Whether Viewers can comment is not specified; FR-ADM-02 (read-only) suggests no.
- **OP-4** Who approves stakeholder updates (P2) is not specified.
- **OP-5** Whether cadence reminders continue in Mitigated state is not specified; this spec continues them until Resolved.
