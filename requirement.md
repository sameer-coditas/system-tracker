# System Tracker — Requirements Document

| Field        | Value                                  |
|--------------|----------------------------------------|
| Product      | System Tracker                         |
| Document     | Product & Technical Requirements       |
| Version      | 1.1 (Draft)                            |
| Date         | 2026-12-22                             |
| Status       | For review — open questions resolved (see §15); pending decisions in §16; known doc issues in §17 |

---

## 1. Problem Statement

When a production system goes down, engineering teams need to **coordinate people**, **understand what's broken**, **communicate updates**, **track actions**, and **document what happened**. Today this work is scattered across chat threads, ad-hoc calls, spreadsheets and memory. The result is slow response, duplicated effort, stakeholders left in the dark, and post-incident reviews built from incomplete records.

**System Tracker** is a single application where an incident is declared, worked, communicated, resolved and reviewed — with one shared, time-stamped record from start to finish.

## 2. Goals and Non-Goals

### 2.1 Goals

1. **Faster coordination** — anyone can declare an incident in under 30 seconds and the right people are pulled in immediately.
2. **Shared understanding** — one live view of what is broken, how badly, who is on it, and what is being tried.
3. **Clear communication** — structured internal and stakeholder updates on a predictable cadence.
4. **Action accountability** — every action item has an owner, a status and a due time.
5. **Reliable documentation** — an automatic timeline that becomes the basis of the postmortem, with follow-ups tracked to closure.

### 2.2 Non-Goals (v1)

- Replacing monitoring/observability tools (System Tracker consumes their alerts; it does not collect metrics or logs).
- Being a general-purpose ticketing system for non-incident work.
- Automated remediation (running scripts against production).
- Integration with external on-call tools (e.g., PagerDuty, Opsgenie). The built-in rota (§5.2) is the only on-call source.
- SMS or phone-call paging. Notifications go by email, Slack and in-app only.
- A public, customer-facing status page. All status information is internal and requires login.
- Microsoft Teams or any chat platform other than Slack.
- Long-term archiving. Incident data is kept for at most 90 days after the incident is closed (§10, NFR-07).

## 3. Users and Personas

| Persona | Description | Primary needs |
|---|---|---|
| **Responder / On-call Engineer** | Engineer paged to investigate and fix | Context fast, record findings, take and update tasks |
| **Incident Commander (IC)** | Owns coordination for one incident; may not touch the fix | Assign roles, request severity changes, drive cadence, make decisions |
| **Communications Lead** | Writes updates for stakeholders and customers | Templates, approval, broadcast to channels and status page |
| **Service Owner / Team Lead** | Owns one or more services | Know when their service is affected, review history |
| **Stakeholder** (support, product, leadership) | Needs to know impact and ETA, not the details | Read-only summary, subscriptions, notifications |
| **Administrator** | Configures the tool; sole authority on severity changes | Manage users, teams, services, rotas, severities, integrations; approve or change incident severity |

## 4. Key Concepts and Glossary

| Term | Definition |
|---|---|
| **Incident** | An unplanned disruption or degradation of a service that needs a coordinated response. |
| **Severity (SEV)** | Impact level of an incident (SEV1 highest … SEV4 lowest). Drives notifications and update cadence. |
| **Status** | Lifecycle state of an incident (see §6). |
| **Service** | A component or system in the catalog (e.g., Payments API, Auth, Database cluster) that can be affected. |
| **Role** | A responsibility assigned within an incident: Incident Commander, Communications Lead, Scribe, Subject-Matter Expert (SME). |
| **Timeline** | Chronological, immutable log of everything that happened in an incident. |
| **Update** | A structured status message published internally and/or to stakeholders. |
| **Action Item** | A task during the incident (mitigation) or after it (follow-up). |
| **Postmortem** | Blameless post-incident review: what happened, why, impact, and what will change. |

## 5. Functional Requirements

Priority key: **P0** = must have for MVP, **P1** = should have for v1, **P2** = later.

### 5.1 Incident Declaration and Management

| ID | Requirement | Priority |
|---|---|---|
| FR-INC-01 | Any authenticated user can declare an incident with: title, description, severity, affected service(s). Only title and severity are mandatory. | P0 |
| FR-INC-02 | Each incident gets a unique, human-readable ID (e.g., `INC-2026-0042`). | P0 |
| FR-INC-03 | Incidents can be created automatically from an alert via webhook (see §5.9), with the alert payload attached. | P1 |
| FR-INC-04 | Responders can edit title, description, affected services and impact summary; every change is recorded on the timeline with who and when. Severity is governed by FR-INC-11. | P0 |
| FR-INC-05 | Incidents move through the lifecycle in §6; invalid transitions are rejected. | P0 |
| FR-INC-06 | Duplicate incidents can be merged into a primary incident; the duplicate's timeline is linked, not lost. | P1 |
| FR-INC-07 | Related incidents can be linked to each other. | P2 |
| FR-INC-08 | Incidents can be tagged (free-form labels) for search and reporting. | P1 |
| FR-INC-09 | Incidents can be marked **private** (security incidents), visible only to invited members and admins. | P1 |
| FR-INC-10 | Customer impact fields: impact start time, detection time, number/percentage of users affected, regions affected. | P1 |
| FR-INC-11 | **Severity changes are Admin-only.** The declarer sets the initial severity when declaring; after that only an Admin can change it. The server rejects severity changes from any other role. Each change records the old value, new value, Admin and reason on the timeline. | P0 |
| FR-INC-12 | Any responder (including the IC) can **request** a severity change with a reason. All Admins are notified (in-app, email, Slack); the request shows on the incident until an Admin approves or rejects it, and the outcome is recorded on the timeline. | P0 |

### 5.2 People and Coordination

| ID | Requirement | Priority |
|---|---|---|
| FR-PPL-01 | The declarer becomes the initial Incident Commander; IC can be reassigned at any time. | P0 |
| FR-PPL-02 | Roles (IC, Comms Lead, Scribe, SME) can be assigned to users; one IC per incident at a time. | P0 |
| FR-PPL-03 | Users can join an incident as a responder or follow it as an observer. | P0 |
| FR-PPL-04 | The IC can page/notify a team or individual from inside the incident. | P0 |
| FR-PPL-05 | Each service has an owning team; declaring an incident against a service notifies that team's current on-call engineer from the built-in rota (FR-PPL-06). | P0 |
| FR-PPL-06 | **Built-in on-call rota** per team: primary and secondary on-call, weekly (or configurable) rotation, and temporary overrides (swaps, leave). This is the only source of on-call information; no external on-call tool is used. | P0 |
| FR-PPL-07 | "Who's on call now" view per team, plus each user's upcoming on-call shifts. | P0 |
| FR-PPL-08 | Escalation: if a page is not acknowledged within a configurable time (default 5 min for SEV1), escalate from primary to secondary, then to the team lead. Pages go by email, Slack DM and in-app notification only; no SMS or phone calls. | P1 |
| FR-PPL-09 | The incident page shows a live "who's here" list with each person's role. | P0 |
| FR-PPL-10 | A conference/war-room link (video call URL) can be attached and is prominently shown. | P1 |

### 5.3 Understanding What's Broken

| ID | Requirement | Priority |
|---|---|---|
| FR-SVC-01 | Service catalog: name, description, owning team, tier/criticality, dependencies, runbook link, dashboard links. | P0 |
| FR-SVC-02 | An incident records one or more affected services and the status of each (Operational, Degraded, Partial Outage, Major Outage). | P0 |
| FR-SVC-03 | A system status dashboard shows all services and their current state, derived from open incidents. | P0 |
| FR-SVC-04 | When a service is affected, its dependents are highlighted as potentially impacted (dependency map). | P2 |
| FR-SVC-05 | Responders can attach evidence: links (dashboards, logs, traces), screenshots, files, and code snippets. | P0 |
| FR-SVC-06 | A "current hypothesis" / "what we know" summary field, editable by responders, pinned at the top of the incident. | P0 |
| FR-SVC-07 | Show recent incidents on the same service to help spot recurring problems. | P1 |
| FR-SVC-08 | Show the service's runbook directly in the incident view. | P1 |

### 5.4 Communication and Updates

| ID | Requirement | Priority |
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

### 5.5 Action Tracking

| ID | Requirement | Priority |
|---|---|---|
| FR-ACT-01 | Create action items inside an incident with title, description, owner, due time, priority. | P0 |
| FR-ACT-02 | Action item types: **Mitigation** (during the incident) and **Follow-up** (after the incident, usually from the postmortem). | P0 |
| FR-ACT-03 | Action item status: Open, In Progress, Blocked, Done, Won't Do (with reason). | P0 |
| FR-ACT-04 | Action item changes appear on the incident timeline. | P0 |
| FR-ACT-05 | Owners are notified on assignment and when an item is overdue. | P1 |
| FR-ACT-06 | "My action items" view across all incidents for the logged-in user. | P0 |
| FR-ACT-07 | Follow-up action items can be exported to / synced with an external tracker (e.g., Jira) with a back-link. Items still open when their incident nears its deletion date (90 days after closure, NFR-07) must be moved to such a tracker to keep them. | P2 |
| FR-ACT-08 | Report of open follow-up items by team and age. | P1 |

### 5.6 Timeline and Documentation

| ID | Requirement | Priority |
|---|---|---|
| FR-DOC-01 | Every incident has an automatic, append-only timeline: creation, status/severity changes, role changes, updates, action items, attachments, notes. | P0 |
| FR-DOC-02 | Responders can add manual timeline notes with an optional back-dated event time (e.g., "deploy at 14:02 caused the spike"). | P0 |
| FR-DOC-03 | Timeline entries can be flagged as **key events** (detection, root cause found, mitigation applied, resolved) to build the postmortem summary. | P1 |
| FR-DOC-04 | Timeline entries cannot be deleted; they can be corrected by a later entry or hidden by an admin with an audit record. | P0 |
| FR-DOC-05 | All times are stored in UTC and displayed in the user's time zone, with the zone shown. | P0 |
| FR-DOC-06 | Key metrics are computed automatically: time to detect (TTD), time to acknowledge (TTA), time to mitigate (TTM), time to resolve (TTR). | P1 |
| FR-DOC-07 | The full incident (summary, timeline, updates, actions) can be exported as Markdown and PDF. Exported files are outside System Tracker's retention control; the export screen says so. | P1 |

### 5.7 Postmortem (Post-Incident Review)

| ID | Requirement | Priority |
|---|---|---|
| FR-PM-01 | A postmortem is required for SEV1 and SEV2 incidents (configurable) and optional for others. | P0 |
| FR-PM-02 | The postmortem is pre-filled from the incident: summary, impact, timeline key events, responders, metrics. | P0 |
| FR-PM-03 | Default blameless template sections: Summary, Impact, Timeline, Root Cause(s), Contributing Factors, What Went Well, What Went Poorly, Where We Got Lucky, Action Items. | P0 |
| FR-PM-04 | Postmortem has an owner and a due date (default 5 business days after resolution). | P0 |
| FR-PM-05 | Postmortem status: Draft, In Review, Published. Reviewers can comment on the draft. | P1 |
| FR-PM-06 | Follow-up action items created in the postmortem are linked to the incident and tracked under §5.5. | P0 |
| FR-PM-07 | Root cause categories (e.g., deploy/change, config, capacity, dependency, hardware, human process, unknown) for trend reporting. | P1 |
| FR-PM-08 | An incident cannot move to **Closed** until its required postmortem is Published (admins can override with a reason). | P1 |

### 5.8 Search, Dashboards and Reporting

| ID | Requirement | Priority |
|---|---|---|
| FR-RPT-01 | Home dashboard: active incidents sorted by severity, then age; my roles and my open action items. | P0 |
| FR-RPT-02 | Incident list with filters: status, severity, service, team, tag, date range, IC; full-text search on title, description and timeline. | P0 |
| FR-RPT-03 | Reports: incident count by severity/service/team over time, MTTA/MTTR trends, root cause breakdown, follow-up completion rate. Reports cover the data that is retained: open incidents plus incidents closed in the last 90 days. | P1 |
| FR-RPT-04 | Export incident list and reports to CSV. | P1 |

### 5.9 Integrations

| ID | Requirement | Priority |
|---|---|---|
| FR-INT-01 | Inbound webhook API to create/update incidents from monitoring tools (e.g., Prometheus Alertmanager, Datadog, Grafana, CloudWatch). | P1 |
| FR-INT-02 | Notifications in-app and by email (P0) and Slack DM/channel (P1). Slack is the only chat platform; no SMS or phone calls. | P0/P1 |
| FR-INT-06 | Slack app: declare an incident (`/incident` command), post an update, and acknowledge a page from Slack. | P1 |
| FR-INT-03 | Authenticated REST API covering incidents, updates, action items, services, with token authentication. | P1 |
| FR-INT-04 | Outbound webhooks on incident events (created, severity changed, resolved) for other systems to consume. | P2 |
| FR-INT-05 | Jira (or similar) integration for follow-up action items. | P2 |

### 5.10 Administration and Access Control

| ID | Requirement | Priority |
|---|---|---|
| FR-ADM-01 | Login with organization SSO (OIDC/SAML); email+password as fallback for small deployments. | P0 |
| FR-ADM-02 | Role-based access: **Admin** (configure the tool; only role that can change an incident's severity after declaration), **Responder** (can declare and work incidents, set initial severity, request severity changes), **Viewer** (read-only, can subscribe). | P0 |
| FR-ADM-03 | Admins manage users, teams, on-call rotas, services, severity definitions, update cadences and templates. | P0 |
| FR-ADM-04 | Configurable severity levels with descriptions and examples shown at declaration time. | P0 |
| FR-ADM-05 | Audit log of administrative and access changes, including every severity change and request. | P1 |
| FR-ADM-06 | Data retention: a daily job permanently deletes each incident and everything attached to it (timeline, updates, action items, attachments, postmortem, related audit and notification records) once the retention period has passed since the incident was **closed** (default and maximum: 90 days after it reaches Closed or Cancelled; see NFR-07). Incidents that are not yet closed are never deleted. If a closed incident is reopened, its deletion date is cleared and set again when it closes. | P0 |
| FR-ADM-07 | 14 days before deletion, the IC and owners of open action items are notified (in-app, email, Slack) and the incident shows a "Deletes on <date>" banner. | P1 |
| FR-ADM-08 | Because the retention clock starts only at closure, incidents left in Resolved for more than 30 days without being closed (e.g., waiting on a postmortem) are listed for Admins and the IC and postmortem owner are reminded weekly. | P1 |

## 6. Incident Lifecycle

```
            ┌──────────────┐
 Declare ──▶│ Investigating│
            └──────┬───────┘
                   │ cause understood
            ┌──────▼───────┐
            │  Identified  │
            └──────┬───────┘
                   │ impact stopped / workaround in place
            ┌──────▼───────┐
            │  Mitigated   │
            └──────┬───────┘
                   │ permanent fix confirmed, monitoring clean
            ┌──────▼───────┐
            │   Resolved   │
            └──────┬───────┘
                   │ postmortem published (if required)
            ┌──────▼───────┐
            │    Closed    │
            └──────────────┘
```

Rules:
- Forward transitions may skip states (e.g., Investigating → Resolved for a quick fix).
- **Resolved → Investigating** (reopen) is allowed if the problem recurs within a configurable window (default 72 h); otherwise a new linked incident is created.
- An incident declared by mistake can be marked **Cancelled** from any state before Resolved, with a reason.
- Every transition records user, time and an optional note on the timeline.
- Severity can be changed in any state before Closed, by an Admin only (FR-INC-11).
- An incident is permanently deleted 90 days after it reaches Closed or Cancelled (FR-ADM-06). Reopening it clears the deletion date.

## 7. Severity Definitions (default, configurable)

| Severity | Definition | Example | Page | Update cadence | Postmortem |
|---|---|---|---|---|---|
| **SEV1** | Critical: core service down or data loss/security breach affecting many customers | Checkout unavailable for all users | Primary on-call immediately, all hours | Every 30 min | Required |
| **SEV2** | Major: significant degradation or a key feature down for a subset of users | Payments failing in one region | Primary on-call immediately, all hours | Every 60 min | Required |
| **SEV3** | Minor: limited impact, workaround exists | Report export slow | Business hours | On status change | Optional |
| **SEV4** | Low: cosmetic or internal-only, no customer impact | Internal dashboard broken | No page | On status change | Optional |

Paging means in-app, email and Slack DM. The declarer picks the initial severity; only an Admin can change it afterwards (FR-INC-11).

## 8. Core Data Model (logical)

| Entity | Key fields |
|---|---|
| **User** | id, name, email, timezone, global role, teams |
| **Team** | id, name, members, lead, Slack channel, email list |
| **OnCallRota** | id, team, rotation length, start date, ordered members (primary/secondary), handoff time and timezone |
| **OnCallOverride** | id, rota, user, replaces user, start, end, reason |
| **Service** | id, name, description, owning team, tier, dependencies[], runbook URL, dashboard URLs, current status |
| **Incident** | id, display key (`INC-…`), title, description, severity, status, affected services (+ per-service status), impact fields, tags, private flag, declared by, declared at, detected at, acknowledged at, mitigated at, resolved at, closed at, war-room URL, Slack channel, merged into, delete after (closed/cancelled at + 90 days; empty while open) |
| **SeverityChangeRequest** | id, incident, requested by, from, to, reason, status (pending/approved/rejected), decided by, decided at |
| **IncidentRole** | incident, user, role, assigned at, assigned by, unassigned at |
| **TimelineEntry** | id, incident, type (system/note/update/action/attachment), actor, event time, recorded time, body, key-event flag, hidden flag |
| **StatusUpdate** | id, incident, audience, status, body, next update due, published by, published at |
| **ActionItem** | id, incident, type (mitigation/follow-up), title, description, owner, priority, due at, status, external link |
| **Attachment** | id, incident, uploader, kind (link/file/image), URL or storage key |
| **Postmortem** | id, incident, owner, due date, status, sections (rich text), root cause category, reviewers |
| **Subscription** | user, target (incident/service/severity), channel (in-app/email/Slack) |
| **AuditLog** | actor, action, target, before, after, timestamp |

## 9. Key User Stories and Acceptance Criteria

**US-1 — Declare an incident (Responder)**
*As an on-call engineer, I want to declare an incident in a few clicks so that help arrives fast.*
- Given I am logged in, when I submit a title and a severity, an incident is created with a unique ID, I am set as IC, and status is Investigating.
- The current primary on-call engineer of each selected service's team (from the built-in rota) is paged by in-app, email and Slack DM within 30 seconds.
- The incident appears on the home dashboard for all users with access.

**US-1a — Change severity (Admin)**
*As an Admin, I want to be the only one who can change an incident's severity, so that paging, update cadence and postmortem rules aren't changed by mistake.*
- Given I am a Responder (even the IC), the severity control is read-only and offers "Request change"; a direct API call to change severity returns 403.
- When a Responder submits a request with a reason, all Admins are notified, and the incident shows "Severity change requested: SEV3 → SEV1".
- When an Admin approves it, the severity changes, the new cadence and paging rules apply at once, and the timeline records the requester, Admin, old and new values and reason.

**US-2 — See the current picture (Stakeholder)**
*As a support lead, I want one page that tells me what's broken, impact and next update time, without reading the engineering discussion.*
- The incident page header shows: severity, status, affected services, impact summary, IC, latest stakeholder update, and next update due.
- Viewers cannot edit anything except their own subscriptions.

**US-3 — Keep updates on cadence (Comms Lead)**
*As the Comms Lead, I want to be reminded when an update is due so stakeholders are never left waiting.*
- When the next-update time passes without a new update, the Comms Lead (or IC if none) receives a reminder and the incident shows an "Update overdue" badge.
- Publishing an update sends it to all subscribers of the incident and its services.

**US-4 — Track mitigation work (IC)**
*As the IC, I want to assign tasks to people and see their status so nothing falls through the cracks.*
- I can create an action item with an owner; the owner is notified.
- The incident page lists open action items with owner and status; changes appear on the timeline.

**US-5 — Write the postmortem (Service Owner)**
*As the owner of the affected service, I want a postmortem draft built from the incident so I don't have to reconstruct the timeline.*
- On resolving a SEV1/SEV2 incident, a postmortem draft is created with timeline key events, metrics and responders pre-filled, assigned to the IC by default.
- Follow-up items added in the postmortem appear in each owner's "My action items".

## 10. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Availability | 99.9% monthly availability. The tool must be hosted independently of the systems it tracks (separate infrastructure/region) so it stays up when they go down. |
| NFR-02 | Performance | Incident page loads in < 2 s (p95); declaring an incident completes in < 1 s (p95); notifications sent within 30 s of the triggering event. |
| NFR-03 | Real-time | Changes to an open incident (timeline, status, roles, actions) appear for all viewers within 2 s without a page refresh. |
| NFR-04 | Scalability | Support 1,000 users, 50 concurrent active incidents, and 200 concurrent viewers on a single SEV1 incident. |
| NFR-05 | Security | TLS in transit, encryption at rest, SSO, role-based access, private incidents enforced server-side, API tokens scoped and revocable. Follow OWASP Top 10. |
| NFR-06 | Data integrity | Timeline is append-only; all edits are audited. Daily backups, RPO ≤ 1 h, RTO ≤ 4 h. |
| NFR-07 | Retention | **No incident data is kept longer than 90 days after the incident is closed.** Incidents and all related records (including their attachments in object storage and their audit entries) are permanently deleted 90 days after they reach Closed or Cancelled (FR-ADM-06); Admins may set a shorter period but never a longer one. Open incidents are kept until they close. To make sure no copy outlives the limit, live data is purged at day 83 after closure and backups are kept for 7 days. Records not tied to an incident (application logs, administrative audit entries) are kept for 90 days from when they are written. Slack messages already posted are outside the tool's control. |
| NFR-08 | Usability | Core flows (declare, update, add action, add note) reachable in ≤ 3 clicks; works on mobile browsers for on-call use. |
| NFR-09 | Accessibility | WCAG 2.1 AA. Severity and status never conveyed by color alone. |
| NFR-10 | Observability | The application emits its own logs, metrics and health checks; notification delivery failures are logged and retried. |
| NFR-11 | Degraded mode | If Slack or email delivery fails, the incident page still works and shows a banner; in-app notifications still arrive; queued notifications are retried. |

## 11. Suggested Architecture (non-binding)

- **Frontend:** single-page web app (e.g., React + TypeScript), responsive for mobile.
- **Backend:** REST API (e.g., Node.js/NestJS, Java/Spring Boot or Python/FastAPI) with WebSocket/SSE for real-time updates.
- **Database:** PostgreSQL (relational data, full-text search); object storage for attachments.
- **Async work:** job queue (e.g., Redis-based or a managed queue) for notifications, reminders, escalations, on-call handoffs and the daily retention purge.
- **Slack:** a Slack app (bot token + slash command + interactive messages) for notifications, channel broadcasts and acknowledgements.
- **Auth:** OIDC/SAML SSO provider.
- **Deployment:** containerized, deployed to an environment isolated from the production systems it monitors.

## 12. Release Plan

| Phase | Scope |
|---|---|
| **MVP** | All **P0** requirements: declare/manage incidents, Admin-only severity changes with change requests, roles and responders, built-in on-call rota, service catalog and internal status page, structured updates with in-app/email subscriptions, action items, automatic timeline, postmortem template, search/list, SSO and RBAC, 90-day retention purge. |
| **v1** | **P1**: alert webhooks, Slack notifications/broadcasts and Slack app, update reminders, escalation, metrics (MTTA/MTTR), reports, exports, private incidents, merge, pre-deletion warnings. |
| **Later** | **P2**: Jira sync, dependency map, per-incident Slack channels, outbound webhooks, update approval. |

## 13. Success Metrics

- Median time from alert to incident declared: **< 5 min**.
- Median time to acknowledge a SEV1/SEV2 page: **< 5 min**.
- Stakeholder updates published on cadence for **≥ 90%** of SEV1/SEV2 incidents.
- Postmortems published within the due date for **≥ 80%** of required incidents.
- Postmortem follow-up items closed within 30 days: **≥ 70%**.
- Responder satisfaction (post-incident survey): **≥ 4/5**.

## 14. Assumptions and Dependencies

- The organization has (or will set up) an SSO provider.
- Monitoring tools can send webhooks.
- An email service (SMTP or provider API) is available; installing the Slack app requires Slack workspace admin approval.
- Teams will keep the service catalog, ownership and on-call rotas up to date.
- Teams accept that incidents, postmortems and trend data are no longer available in the tool 90 days after an incident closes.
- At least one Admin is reachable at all hours to approve SEV changes on SEV1/SEV2 incidents.

## 15. Decisions (resolved open questions)

| # | Question | Decision | Where reflected |
|---|---|---|---|
| 1 | External on-call tool or built-in rota? | **Built-in rota is enough.** No external on-call integration. | §2.2, FR-PPL-05–08, §8, §12 |
| 2 | Public status page or internal only? | **Internal only.** No public status page. | §2.2, FR-COM-08, §12 |
| 3 | Primary chat platform? | **Slack.** No Microsoft Teams. | FR-COM-05/06/10, FR-INT-02/06, §11 |
| 4 | Data retention? | **Keep data no more than 90 days, counted from incident closure.** Automatic permanent deletion. | FR-ADM-06/07/08, NFR-07, FR-RPT-03, FR-DOC-07, §6 |
| 5 | SMS/phone-call paging? | **Not for now.** Paging via in-app, email and Slack only. | §2.2, FR-PPL-08, FR-INT-02 |
| 6 | Who can change severity? | **Admin only.** Declarer sets initial severity; others can request a change. | FR-INC-04/11/12, FR-ADM-02, US-1a |

### Clarifications

- **The 90 days start when the incident is closed** (Closed or Cancelled). Open incidents are never deleted; reopening a closed incident resets the clock. Follow-up actions still open 90 days after closure are deleted with the incident unless moved to an external tracker.
- **"Admin only" applies to changes after declaration.** The person declaring the incident still picks the initial severity so paging starts immediately, without waiting for an Admin.

## 16. Pending Decisions (deferred)

These conflicts were found inside this document while the module docs (`modules/`) were written. They are **not yet decided** and will be revisited later. Until then, the module docs follow the interim handling below, and the work that depends on a decision is marked **Blocked** in that module's `test-cases.md` and `tasks.md`. Do not resolve these during implementation; when one is decided, update this table, the affected `Spec.md` files, and their `tasks.md` change logs.

| # | Decision needed | Conflict | Interim handling in module docs | Affected modules | Status |
|---|---|---|---|---|---|
| PD-1 | Can a **Closed** incident be reopened? | §6 allows reopen only from Resolved (within 72 h); FR-ADM-06 and §6's retention rule describe reopening a *closed* incident. | Reopen allowed only from Resolved; the "reopen clears deletion date" path is blocked. | 04, 11 | Deferred |
| PD-2 | Can **Viewers** declare incidents? | FR-INC-01 says any authenticated user can declare; FR-ADM-02 makes Viewers read-only. | Follows FR-ADM-02: Viewers cannot declare; the "Declare incident" button is hidden for them. | 01, 04, 10 | Deferred |
| PD-3 | How to handle **P0 features that depend on P1 features**? | Paging by Slack DM (§7, US-1, FR-PPL-05) and Admin notification by Slack (FR-INC-12) are P0, but Slack is P1 (FR-INT-02). Several P0 actions must be audited, but the audit log is P1 (FR-ADM-05). Postmortem pre-fill (FR-PM-02, P0) uses key events and metrics (FR-DOC-03/06, P1). | The dependent parts are scheduled in v1: MVP pages by in-app + email only, MVP pre-fills only summary and responders, audit writes come with FR-ADM-05. | 01, 02, 03, 04, 05, 06, 09 | Deferred |
| PD-4 | Is data deleted at **day 83 or day 90** after closure? | FR-ADM-06 and §8 say deletion after the 90-day period; NFR-07 says live data is purged at day 83 so 7-day backups also expire within 90 days. | Follows NFR-07: purge at day 83; the "Deletes on <date>" banner shows the day-83 date. | 04, 11 | Deferred |
| PD-5 | What **severity and declarer/IC** does an incident created from an alert get? | FR-INC-03 and FR-INT-01 create incidents from webhooks, but severity is mandatory, Admin-only to change afterwards, and the declarer becomes IC — none of which is defined for an alert. | All of FR-INT-01 / FR-INC-03 incident creation is blocked. | 02, 04 | Deferred |

## 17. Known Issues in Module Docs (open, not yet fixed)

Gaps and errors found in the module docs (`modules/*/Spec.md` and the files derived from them) while they were written. They are **recorded, not fixed**. None changes a requirement in §1–§15; conflicts in this document itself are in §16. When an issue is fixed, update the module's `Spec.md`, the affected `test-cases.md` / `tasks.md` / `Plan.md` / `design.html`, add a row to that module's `tasks.md` change log, and set the status here to Fixed.

### 17.1 Cross-cutting

| ID | Issue | Status |
|---|---|---|
| KI-GEN-1 | The repo's `module-docs` skill expects `Spec.md`, `test-cases.md`, `Design.html`, `plan.md`, `status.md`; the module folders use `Spec.md`, `test-cases.md`, `design.html`, `Plan.md`, `tasks.md`, `ux-review.md` (as requested). Align one way or the other before using the skill. | Open |
| KI-GEN-2 | §3 Communications Lead persona says "status page" without "internal"; §2.2 rules out a public page. Wording only. | Open |

### 17.2 By module

| ID | Module | Issue | Status |
|---|---|---|---|
| KI-ADM-1 | 01 | §7 lists modules using audit write but omits 05 (hiding timeline entries). | Open |
| KI-ADM-2 | 01 | AC-03.3 Admin console navigation has no Integrations entry, though 02 needs one (designs add it, see UX-ADM-08). | Open |
| KI-ADM-3 | 01 | Severity level config not detailed: can levels be added/removed, allowed paging/cadence values, whether edits apply to open incidents. No OP. | Open |
| KI-INT-1 | 02 | §10 lists only 01 as a dependency; §7 also needs 04, 06, 07, 08. | Open |
| KI-INT-2 | 02 | Which user/role an API token acts as, and what scopes exist, is undefined. No OP. | Open |
| KI-INT-3 | 02 | Retention of notifications not tied to an incident is unspecified. | Open |
| KI-SVC-1 | 03 | "Code snippet" evidence (AC-05.1) has no attachment kind; kinds are link/file/image only. | Open |
| KI-SVC-2 | 03 | Whether a private incident's service impact affects the status dashboard seen by non-members is undefined. No OP. | Open |
| KI-SVC-3 | 03 | "Operational" is allowed as an affected-service status on an incident (also in FR-SVC-02); confirm intent. | Open |
| KI-INC-1 | 04 | Lifecycle table has a "Closed → reopen" row while OP-2 allows reopen only from Resolved (see PD-1). | Open |
| KI-INC-2 | 04 | AC-05.5 (P0) offers a "new linked incident", but linking (FR-INC-07) is P2. | Open |
| KI-INC-3 | 04 | "Impact summary" (FR-INC-04, US-2) has no field in the Incident data model. | Open |
| KI-INC-4 | 04 | AC-05.6 fixes delete-after at closure + 90 days, ignoring a shorter Admin period and the day-83 purge (see PD-4). | Open |
| KI-INC-5 | 04 | AC-11.4 makes a reason mandatory for Admin severity changes; requirement only says it is recorded. | Open |
| KI-INC-6 | 04 | Header Source line omits NFR-04/08/09 that §8 applies. | Open |
| KI-DOC-1 | 05 | Adds fields not in §8 (key-event kind, hide reason, corrects-entry) and has no "correction" entry type. | Open |
| KI-DOC-2 | 05 | AC-07.3 implies Admin exports include hidden entries; not stated in requirements. | Open |
| KI-DOC-3 | 05 | Header Source line omits NFR-04/08. | Open |
| KI-PPL-1 | 06 | AC-05.1 also pages when a service is added later; FR-PPL-05 only mentions declaration. | Open |
| KI-PPL-2 | 06 | AC-05.3 "first acknowledgement sets acknowledged at" is inferred, not stated. | Open |
| KI-PPL-3 | 06 | §7 omits the retention deletion hook (11) and rota audit entries (01 AC-05.1). | Open |
| KI-PPL-4 | 06 | Undefined, no OP: rotation order; wait before team-lead escalation; lead who is also primary/secondary; where escalation time is configured; escalation for pages to an individual; re-paging a team already paged. | Open |
| KI-PPL-5 | 06 | Whether Viewers can be on a rota is unclear (§3 "—"). | Open |
| KI-PPL-6 | 06 | Header Source line omits NFR-08/10/11. Sample data: Web team has no rota, so INC-2026-0042's Web page falls under OP-4. | Open |
| KI-COM-1 | 07 | AC-05.3 notifies incident and service subscribers but not "all SEV1/SEV2" subscribers (FR-COM-05). | Open |
| KI-COM-2 | 07 | AC-01.2 makes "next update time" mandatory, which does not fit SEV3/SEV4 "on change" cadence. | Open |
| KI-COM-3 | 07 | Cadence/template config ownership split between 01 and 07; FR-ADM-03 is P0 but FR-COM-03/04 are P1. | Open |
| KI-COM-4 | 07 | §7 sends comments to the timeline, but 05 OP-4 says that is undecided. | Open |
| KI-COM-5 | 07 | Undefined: "open incidents" on the status page; whether internal updates reset cadence; which Slack messages are "key"; Viewer read of comments; cadence start after a severity change. | Open |
| KI-ACT-1 | 08 | Whether owner and title are mandatory is not stated (Goal 4 implies owner is). | Open |
| KI-ACT-2 | 08 | US-4 (incident page lists open items with owner and status) has no AC. | Open |
| KI-ACT-3 | 08 | AC-07.2 "nears its deletion date" has no threshold (tests use the 14-day warning). | Open |
| KI-ACT-4 | 08 | "By age" (FR-ACT-08) has no created-at field and no age buckets. | Open |
| KI-ACT-5 | 08 | §8 omits NFR-02/05; §10 omits 11. | Open |
| KI-PM-1 | 09 | Viewer access to Draft / In Review postmortems is not covered. | Open |
| KI-PM-2 | 09 | Lowering severity after a draft exists, and a second draft after reopen + re-resolve, are not covered. | Open |
| KI-PM-3 | 09 | §8 omits NFR-08; postmortem comment entity is not in requirement §8 (implied by FR-PM-05). | Open |
| KI-PM-4 | 09 | Sample data: INC-2026-0038 due 2026-12-26, but 5 business days from Sat 2026-12-19 gives 2026-12-25. | Open |
| KI-RPT-1 | 10 | Date-range filter does not say which date (declared/resolved/closed). Tasks marked "Blocked (Spec gap G-1)". | Open |
| KI-RPT-2 | 10 | Follow-up completion rate formula undefined (Won't Do, window). Tasks marked "Blocked (Spec gap G-2)". | Open |
| KI-RPT-3 | 10 | "By team" in reports has the same ambiguity as OP-5. | Open |
| KI-RPT-4 | 10 | AC-04.3 (retention notice on CSV) and AC-02.3 (hidden entries not searchable) go beyond stated requirements. | Open |
| KI-RPT-5 | 10 | AC-01.2 (P0) includes the overdue badge from FR-COM-04 (P1); §13 cited in Source but unused. | Open |
| KI-RET-1 | 11 | AC-06.6 states a retroactive rule while OP-2 says it is unspecified; retroactive shortening could skip the 14-day warning. | Open |
| KI-RET-2 | 11 | AC-08.2 weekly reminder names no channels and has no "reminder sent" field. | Open |
| KI-RET-3 | 11 | Retention setting changes are not said to be audited (01 AC-05.1 requires it). | Open |
| KI-RET-4 | 11 | Daily job time unspecified (a copy may outlive 90 days by up to a day); a period of exactly 7 days gives a purge at day 0. | Open |
| KI-RET-5 | 11 | AC-08.2 stops reminders on "reopen", which is impossible after the 72-hour window. | Open |
