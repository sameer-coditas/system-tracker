# Module 10 — Dashboards, Search & Reporting — Specification

| Field | Value |
|---|---|
| Module | `10-dashboards-reporting` |
| Source | requirement.md v1.1 — §5.8 FR-RPT-01 to FR-RPT-04, FR-ACT-08 (data), FR-PM-07 (data), FR-DOC-06 (data), §13, NFR-02, NFR-03, NFR-07 |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Give every user a starting point (home dashboard), let them find any retained incident (list, filters, full-text search), and give leads trend reports with CSV export.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-RPT-01 | Home dashboard: active incidents sorted by severity, then age; my roles and my open action items. | P0 |
| FR-RPT-02 | Incident list with filters: status, severity, service, team, tag, date range, IC; full-text search on title, description and timeline. | P0 |
| FR-RPT-03 | Reports: incident count by severity/service/team over time, MTTA/MTTR trends, root cause breakdown, follow-up completion rate. Reports cover the data that is retained: open incidents plus incidents closed in the last 90 days. | P1 |
| FR-RPT-04 | Export incident list and reports to CSV. | P1 |

### 2.2 Out of scope

- System status dashboard → `03-service-catalog`; internal status page → `07-communication`.
- "My action items" full view and the open follow-up report (FR-ACT-06, FR-ACT-08) → `08-action-tracking`; the home dashboard shows a summary of the user's open items.
- Long-term trend history beyond retention (§2.2, NFR-07).

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| Home dashboard | ✔ | ✔ | ✔ |
| Incident list, filters, search | ✔ | ✔ | ✔ |
| Reports | ✔ | ✔ | OP-3 |
| CSV export | ✔ | ✔ | OP-3 |

Private incidents appear in dashboard, list, search, reports and exports only for invited members and Admins (FR-INC-09, NFR-05).

## 4. Functional requirements and acceptance criteria

### FR-RPT-01 — Home dashboard (P0)
- AC-01.1 Shows active incidents sorted by severity (SEV1 first), then by age (see OP-1).
- AC-01.2 Each row shows: display key, title, severity (text label), status, affected services, IC, age, and the "Update overdue" badge when applicable (FR-COM-04).
- AC-01.3 Shows "My roles": incidents where the user currently holds an incident role, with the role.
- AC-01.4 Shows "My open action items" (status Open, In Progress, Blocked), linking to `08`'s full view.
- AC-01.5 Updates live within 2 s (NFR-03); a newly declared incident appears for all users with access (US-1).
- AC-01.6 Offers the "Declare incident" entry point (NFR-08).

### FR-RPT-02 — Incident list and search (P0)
- AC-02.1 Filters: status, severity, service, team, tag, date range, IC; filters combine.
- AC-02.2 Full-text search over title, description and timeline entries.
- AC-02.3 Hidden timeline entries (FR-DOC-04) are not searchable by non-Admins.
- AC-02.4 Only retained incidents exist to be listed (NFR-07).

### FR-RPT-03 — Reports (P1)
- AC-03.1 Incident count by severity, by service and by team over time.
- AC-03.2 MTTA and MTTR trends (from FR-DOC-06 metrics).
- AC-03.3 Root cause breakdown (from FR-PM-07 categories).
- AC-03.4 Follow-up completion rate (from `08`).
- AC-03.5 Reports cover open incidents plus incidents closed in the last 90 days, and say so on screen.

### FR-RPT-04 — CSV export (P1)
- AC-04.1 The incident list (with current filters) and each report can be exported to CSV.
- AC-04.2 Exports respect private-incident visibility.
- AC-04.3 The export screen states that exported files are outside the tool's retention control (consistent with FR-DOC-07).

## 5. Business rules

- BR-1 "Active incident" = status Investigating, Identified or Mitigated (see OP-2).
- BR-2 Severity order SEV1 > SEV2 > SEV3 > SEV4.
- BR-3 Times displayed in user's zone (FR-DOC-05).

## 6. Data

Reads only: Incident, IncidentRole, ActionItem, TimelineEntry, Postmortem (category), metrics. Owns a search index over title, description and timeline (removed with the incident, NFR-07).

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Incident events (`04`), timeline entries (`05`), roles (`06`), action items (`08`), root cause (`09`), overdue flag (`07`), teams/services (`01`, `03`) |
| Consumes | Incident purged (`11`) → remove from index and reports |

## 8. Non-functional requirements that apply

NFR-02 (page load < 2 s), NFR-03, NFR-04 (1,000 users), NFR-05, NFR-07, NFR-08 (mobile), NFR-09.

## 9. Related user stories

US-1 (appears on home dashboard), US-2.

## 10. Dependencies

`01`, `03`, `04`, `05`, `06`, `07`, `08`, `09`.

## 11. Open points

- **OP-1** "Then age" sort direction is not specified; this spec sorts oldest first within each severity.
- **OP-2** Whether Resolved incidents count as "active" on the home dashboard is not specified; this spec excludes them.
- **OP-3** Whether Viewers can see reports and export CSV is not specified.
- **OP-4** Time buckets for "over time" (day/week/month) are not specified.
- **OP-5** "Team" filter — owning team of affected services or IC's team — is not specified.
