# Module 04 — Incident Management — Specification

| Field | Value |
|---|---|
| Module | `04-incident-management` |
| Source | requirement.md v1.1 — §5.1 FR-INC-01 to FR-INC-12, §6 lifecycle, §7 severities, §8 (Incident, SeverityChangeRequest), US-1, US-1a, US-2, NFR-02, NFR-03, NFR-05 |
| Priorities covered | P0, P1, P2 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

The core of System Tracker: declaring an incident, editing it, moving it through its lifecycle, controlling its severity (Admin-only changes with requests), and merging, linking, tagging and privacy.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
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

### 2.2 Out of scope

- Roles, paging and on-call → `06-people-oncall` (this module emits the events that trigger them).
- Affected-service status, evidence and "what we know" → `03-service-catalog`.
- Timeline storage and display → `05-timeline-documentation` (this module emits every change to it).
- Postmortem content → `09-postmortem` (this module enforces the Close gate, FR-PM-08).
- Inbound webhook handling → `02-notifications-integrations` (it calls this module's declare/update).
- Deletion after retention → `11-data-retention`.

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| Declare incident, choose initial severity | ✔ | ✔ | ✘ (OP-1 in `01` Spec) |
| Edit title, description, impact summary, impact fields, tags | ✔ | ✔ | ✘ |
| Change status (lifecycle transition) | ✔ | ✔ | ✘ |
| Change severity after declaration | ✔ | ✘ (403) | ✘ (403) |
| Request severity change | ✔ | ✔ | ✘ |
| Approve / reject severity request | ✔ | ✘ | ✘ |
| Merge, link incidents | ✔ | ✔ | ✘ |
| Mark private, invite members to a private incident | ✔ | ✔ (see OP-4) | ✘ |
| Override Close gate (postmortem not published) | ✔ with reason | ✘ | ✘ |

## 4. Functional requirements and acceptance criteria

### FR-INC-01 — Declare (P0)
- AC-01.1 Declare form fields: title (mandatory), severity (mandatory), description (optional), affected service(s) (optional).
- AC-01.2 The severity picker shows each level's description and example (FR-ADM-04).
- AC-01.3 On submit: incident created with status **Investigating**, declarer set as IC (FR-PPL-01), declared at = now (UTC).
- AC-01.4 Declaring completes in < 1 s p95 (NFR-02); a user can declare in under 30 seconds (§2.1 goal 1) and within ≤ 3 clicks from any page (NFR-08).
- AC-01.5 Emits "incident declared" so the owning team's primary on-call of each selected service is paged within 30 s (US-1, handled by `06`).
- AC-01.6 The incident appears on the home dashboard for all users with access, live (US-1, NFR-03).

### FR-INC-02 — Human-readable ID (P0)
- AC-02.1 Each incident gets a unique display key of the form `INC-<year>-<4-digit sequence>`, e.g. `INC-2026-0042`.
- AC-02.2 The key never changes and is never assigned to two incidents.

### FR-INC-03 — Created from an alert (P1)
- AC-03.1 An alert delivered through the inbound webhook (FR-INT-01) can create an incident through the same declare logic.
- AC-03.2 The alert payload is attached to the incident and visible on it.

### FR-INC-04 — Edit (P0)
- AC-04.1 Responders can edit title, description, affected services and impact summary.
- AC-04.2 Every edit creates a timeline entry with who, when, and what changed.
- AC-04.3 Severity is not editable through this path (see FR-INC-11).
- AC-04.4 Edits appear for all viewers within 2 s (NFR-03).

### FR-INC-05 — Lifecycle (P0)
States: **Investigating → Identified → Mitigated → Resolved → Closed**, plus **Cancelled**.

| From | Allowed to | Condition |
|---|---|---|
| Investigating | Identified, Mitigated, Resolved, Cancelled | Cancelled needs a reason |
| Identified | Mitigated, Resolved, Cancelled | Cancelled needs a reason |
| Mitigated | Resolved, Cancelled | Cancelled needs a reason |
| Resolved | Closed | If postmortem required, it must be Published (FR-PM-08, P1); Admin may override with reason |
| Resolved | Investigating (reopen) | Only within the reopen window (default 72 h after resolution, configurable) |
| Closed | Investigating (reopen) | See OP-2 |
| Cancelled | — | terminal |

- AC-05.1 Forward transitions may skip states (e.g., Investigating → Resolved).
- AC-05.2 Any transition not in the table is rejected with an error and no change.
- AC-05.3 Each transition records user, time and an optional note on the timeline.
- AC-05.4 Timestamps are recorded: mitigated at, resolved at, closed at (§8).
- AC-05.5 After the reopen window, the user is offered to create a **new incident linked** to the old one instead of reopening.
- AC-05.6 Reaching Closed or Cancelled sets "delete after" = closed/cancelled at + 90 days; reopening clears it (§6, FR-ADM-06, handled with `11`).
- AC-05.7 Reaching Resolved emits "incident resolved" (used by `09` to create the postmortem draft for SEV1/SEV2, and by `02` outbound webhooks).

### FR-INC-06 — Merge duplicates (P1)
- AC-06.1 A responder can merge a duplicate into a primary incident.
- AC-06.2 The duplicate's "merged into" field is set; its timeline remains readable and is linked from the primary.
- AC-06.3 Both timelines record the merge.

### FR-INC-07 — Link related incidents (P2)
- AC-07.1 Incidents can be linked to each other; links show on both incidents.

### FR-INC-08 — Tags (P1)
- AC-08.1 Free-form labels can be added and removed; tags are searchable and filterable (`10`).

### FR-INC-09 — Private incidents (P1)
- AC-09.1 An incident can be marked private.
- AC-09.2 A private incident and everything on it (timeline, updates, actions, evidence, postmortem) is visible only to invited members and Admins — enforced server-side for UI, API, search, reports, notifications and the status page (NFR-05).

### FR-INC-10 — Customer impact fields (P1)
- AC-10.1 Fields: impact start time, detection time, number/percentage of users affected, regions affected.
- AC-10.2 These feed the metrics in FR-DOC-06.

### FR-INC-11 — Admin-only severity changes (P0)
- AC-11.1 The declarer sets the initial severity.
- AC-11.2 After declaration, only an Admin can change severity, in any state before Closed (§6).
- AC-11.3 A severity change by a non-Admin is rejected by the server with HTTP 403 (US-1a).
- AC-11.4 A change requires a reason and records old value, new value, Admin and reason on the timeline.
- AC-11.5 The new severity's paging and update cadence rules apply at once (US-1a); emits "severity changed".

### FR-INC-12 — Severity change requests (P0)
- AC-12.1 Any responder, including the IC, can request a change by choosing a target severity and giving a reason.
- AC-12.2 All Admins are notified in-app, by email and by Slack.
- AC-12.3 While pending, the incident shows "Severity change requested: SEVx → SEVy".
- AC-12.4 An Admin approves or rejects; on approval FR-INC-11 applies.
- AC-12.5 The request, and its outcome with the deciding Admin, are recorded on the timeline and in the audit log (FR-ADM-05).

## 5. Business rules

- BR-1 Default severities SEV1–SEV4 per §7 (configurable via `01`).
- BR-2 Only one IC at a time (FR-PPL-02, enforced in `06`).
- BR-3 All times stored in UTC (FR-DOC-05).
- BR-4 Open incidents are never deleted; retention starts at Closed/Cancelled.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| Incident | Owned | id, display key, title, description, severity, status, impact fields, tags, private flag, declared by, declared at, detected at, acknowledged at (set by `06`), mitigated at, resolved at, closed at, war-room URL (set by `06`), Slack channel (set by `07`), merged into, delete after |
| SeverityChangeRequest | Owned | id, incident, requested by, from, to, reason, status, decided by, decided at |
| Incident link (FR-INC-07) | Owned | incident A, incident B |
| Private incident members | Owned | incident, user |

## 7. Interfaces with other modules

| Emits | Consumed by |
|---|---|
| Incident declared | 05, 06 (page on-call), 07, 10, 02 (outbound) |
| Incident edited / impact changed | 05, 03, 10 |
| Status changed / resolved / closed / cancelled / reopened | 05, 03, 07, 09, 10, 11, 02 |
| Severity change requested / decided / severity changed | 05, 06, 07, 01 (audit), 02 |
| Merged / linked | 05, 10 |

## 8. Non-functional requirements that apply

NFR-02 (declare < 1 s, page < 2 s), NFR-03 (live), NFR-04 (50 concurrent active incidents, 200 viewers), NFR-05 (private incidents server-side), NFR-08 (≤ 3 clicks, mobile), NFR-09 (severity/status not by color alone).

## 9. Related user stories

US-1, US-1a, US-2.

## 10. Dependencies

`01` (roles, severity definitions, audit), `02` (notifications), `05` (timeline). `06`, `09`, `11` react to its events.

## 11. Open points

- **OP-1** Viewer declaring: see `01-access-administration` Spec OP-1.
- **OP-2** Whether a Closed incident can be reopened (the §6 reopen rule mentions Resolved only) is not specified; this spec allows reopen only from Resolved.
- **OP-3** Whether the ID sequence restarts each year is not specified; the example suggests a per-year sequence.
- **OP-4** Who can mark an incident private and invite members (any responder or only IC/Admin) is not specified.
- **OP-5** Whether more than one pending severity request per incident is allowed is not specified.
- **OP-6** Who can merge/link incidents is not specified; this spec allows responders.
- **OP-7** Who is the declarer/IC of an alert-created incident (FR-INC-03) is not specified.
