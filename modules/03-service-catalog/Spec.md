# Module 03 — Service Catalog & System Health — Specification

| Field | Value |
|---|---|
| Module | `03-service-catalog` |
| Source | requirement.md v1.1 — §5.3 FR-SVC-01 to FR-SVC-08, §8 (Service, Attachment), US-2, NFR-03, NFR-07 |
| Priorities covered | P0, P1, P2 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Help responders understand **what is broken**: a catalog of services with owners and runbooks, per-incident service status, a system status dashboard, evidence attached to incidents, and a pinned "what we know" summary.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-SVC-01 | Service catalog: name, description, owning team, tier/criticality, dependencies, runbook link, dashboard links. | P0 |
| FR-SVC-02 | An incident records one or more affected services and the status of each (Operational, Degraded, Partial Outage, Major Outage). | P0 |
| FR-SVC-03 | A system status dashboard shows all services and their current state, derived from open incidents. | P0 |
| FR-SVC-04 | When a service is affected, its dependents are highlighted as potentially impacted (dependency map). | P2 |
| FR-SVC-05 | Responders can attach evidence: links (dashboards, logs, traces), screenshots, files, and code snippets. | P0 |
| FR-SVC-06 | A "current hypothesis" / "what we know" summary field, editable by responders, pinned at the top of the incident. | P0 |
| FR-SVC-07 | Show recent incidents on the same service to help spot recurring problems. | P1 |
| FR-SVC-08 | Show the service's runbook directly in the incident view. | P1 |

### 2.2 Out of scope

- Collecting metrics or logs (§2.2 non-goal); dashboards are links only.
- The internal status page with stakeholder updates (FR-COM-08) → `07-communication`; it reuses the service status computed here.
- Incident fields other than affected services, evidence and summary → `04-incident-management`.

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| View catalog, status dashboard, evidence, summary | ✔ | ✔ | ✔ |
| Create / edit / delete services | ✔ | ✘ | ✘ |
| Set affected services and per-service status on an incident | ✔ | ✔ | ✘ |
| Attach evidence, edit "what we know" | ✔ | ✔ | ✘ |

Private incidents (FR-INC-09): their evidence, summary and service impact are visible only to invited members and Admins.

## 4. Functional requirements and acceptance criteria

### FR-SVC-01 — Service catalog (P0)
- AC-01.1 Admins manage services with: name, description, owning team, tier/criticality, dependencies (other services), runbook URL, dashboard URLs (§8 Service).
- AC-01.2 Owning team is required, because declaring an incident against a service pages that team's on-call (FR-PPL-05).
- AC-01.3 All users can browse and search the catalog.
- AC-01.4 Changes are audited (FR-ADM-05).

### FR-SVC-02 — Affected services on an incident (P0)
- AC-02.1 An incident can list one or more affected services, each with a status: Operational, Degraded, Partial Outage, Major Outage.
- AC-02.2 Adding/removing a service or changing its status creates a timeline entry (FR-DOC-01, FR-INC-04).
- AC-02.3 Status is shown with text and an icon, never by color alone (NFR-09).

### FR-SVC-03 — System status dashboard (P0)
- AC-03.1 Shows every service in the catalog with its current state.
- AC-03.2 Current state is derived from open incidents: a service not affected by any open incident is Operational; otherwise it shows the most severe status recorded for it across open incidents (see OP-1).
- AC-03.3 Each non-operational service links to the incident(s) affecting it (private incidents only for permitted users).
- AC-03.4 The dashboard updates live within 2 s of a change (NFR-03).

### FR-SVC-04 — Dependency map (P2)
- AC-04.1 When a service is affected, services that depend on it are highlighted as "potentially impacted" on the dashboard and in the incident view.
- AC-04.2 "Potentially impacted" does not change those services' own status.

### FR-SVC-05 — Evidence (P0)
- AC-05.1 Responders can attach: links (dashboards, logs, traces), screenshots, files, and code snippets.
- AC-05.2 Each attachment records uploader and kind (link/file/image) and URL or storage key (§8 Attachment).
- AC-05.3 Adding an attachment creates a timeline entry.
- AC-05.4 Files are stored in object storage, encrypted at rest (NFR-05), and deleted with the incident (NFR-07).

### FR-SVC-06 — "What we know" summary (P0)
- AC-06.1 Each incident has one summary field pinned at the top of the incident page.
- AC-06.2 Responders can edit it; each edit is recorded on the timeline with who and when.
- AC-06.3 Changes appear for all viewers within 2 s (NFR-03).

### FR-SVC-07 — Recent incidents on the same service (P1)
- AC-07.1 The incident view and the service page list other recent incidents that affected the same service(s).
- AC-07.2 Only retained incidents can be listed (NFR-07), and private incidents only for permitted users.

### FR-SVC-08 — Runbook in the incident view (P1)
- AC-08.1 For each affected service with a runbook link, the incident view shows the runbook directly (not only as a link).

## 5. Business rules

- BR-1 Service status vocabulary: Operational, Degraded, Partial Outage, Major Outage (in that order of severity).
- BR-2 "Open incident" for status derivation = an incident not in Resolved, Closed or Cancelled (see OP-2).
- BR-3 Evidence and summary history are part of the incident and follow its retention.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| Service | Owned | id, name, description, owning team, tier, dependencies[], runbook URL, dashboard URLs, current status |
| Incident affected services (+ per-service status) | Owned (stored on Incident) | service, status |
| Incident "what we know" summary | Owned (stored on Incident) | text |
| Attachment | Owned | id, incident, uploader, kind, URL or storage key |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Teams (`01`), incident status changes (`04`) to recompute service state |
| Provides | Service list and owning team to `04` (declare form) and `06` (paging) |
| Provides | Current service status to `07` (internal status page) and `10` (dashboards) |
| Emits | Service impact changed, attachment added, summary edited → `05` timeline |

## 8. Non-functional requirements that apply

NFR-03 (live updates), NFR-05 (attachment security), NFR-07 (attachment deletion), NFR-09 (status not by color alone), NFR-02 (page load < 2 s).

## 9. Related user stories

US-2 (header shows affected services and impact).

## 10. Dependencies

`01-access-administration` (teams, roles, audit), `04-incident-management` (incidents), `05-timeline-documentation` (timeline entries).

## 11. Open points

- **OP-1** "Derived from open incidents" — the rule "most severe status across open incidents" is this spec's reading; confirm.
- **OP-2** Whether a Mitigated incident still counts as open for service status is not specified; this spec counts it as open.
- **OP-3** File size limits and allowed file types for attachments are not specified.
- **OP-4** How far back "recent incidents" goes, and how many are shown, is not specified.
- **OP-5** Whether the runbook is embedded (rendered) or previewed depends on where runbooks are hosted; not specified.
