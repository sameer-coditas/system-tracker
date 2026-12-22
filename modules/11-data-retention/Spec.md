# Module 11 — Data Retention — Specification

| Field | Value |
|---|---|
| Module | `11-data-retention` |
| Source | requirement.md v1.1 — §5.10 FR-ADM-06 to FR-ADM-08, §6 (retention rules), §8 (Incident.delete after), NFR-06, NFR-07, §14, §15 decision 4 and Clarifications |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Guarantee that no incident data is kept longer than 90 days after the incident is closed, warn people before data disappears, and stop incidents from lingering unclosed.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-ADM-06 | Data retention: a daily job permanently deletes each incident and everything attached to it (timeline, updates, action items, attachments, postmortem, related audit and notification records) once the retention period has passed since the incident was **closed** (default and maximum: 90 days after it reaches Closed or Cancelled; see NFR-07). Incidents that are not yet closed are never deleted. If a closed incident is reopened, its deletion date is cleared and set again when it closes. | P0 |
| FR-ADM-07 | 14 days before deletion, the IC and owners of open action items are notified (in-app, email, Slack) and the incident shows a "Deletes on <date>" banner. | P1 |
| FR-ADM-08 | Because the retention clock starts only at closure, incidents left in Resolved for more than 30 days without being closed (e.g., waiting on a postmortem) are listed for Admins and the IC and postmortem owner are reminded weekly. | P1 |
| NFR-07 | No incident data is kept longer than 90 days after closure; Admins may set a shorter period, never longer; live data purged at day 83 after closure and backups kept 7 days; records not tied to an incident (application logs, administrative audit entries) kept 90 days from when written; Slack messages already posted are outside the tool's control. | — |

### 2.2 Out of scope

- Long-term archiving (§2.2).
- Exported files (FR-DOC-07, FR-RPT-04) and Slack messages — outside the tool's control (NFR-07); this module does not reach them.
- Moving open follow-ups to Jira → `08-action-tracking` (FR-ACT-07).

## 3. Actors and permissions

| Action | Admin | IC / action owner / postmortem owner | Others |
|---|---|---|---|
| Set retention period (≤ 90 days) | ✔ | ✘ | ✘ |
| See "Resolved > 30 days" list | ✔ | ✘ | ✘ |
| Receive pre-deletion warning | — | ✔ | ✘ |
| Receive weekly "still Resolved" reminder | — | ✔ (IC, postmortem owner) | ✘ |
| See "Deletes on <date>" banner | ✔ | ✔ | ✔ (anyone who can see the incident) |

## 4. Functional requirements and acceptance criteria

### FR-ADM-06 — Daily purge (P0)
- AC-06.1 When an incident reaches Closed or Cancelled, its "delete after" date is set from its closed/cancelled time plus the retention period (default and maximum 90 days).
- AC-06.2 Incidents not in Closed or Cancelled have no "delete after" date and are never deleted.
- AC-06.3 Reopening a closed incident clears "delete after"; closing it again sets it again from the new closure time.
- AC-06.4 A daily job permanently deletes each incident whose purge date has passed, together with: timeline entries, status updates, comments, subscriptions to it, action items, attachments (including files in object storage), postmortem and its comments, severity change requests, roles, pages, notification records, audit entries tied to it, and search index entries.
- AC-06.5 The purge runs at day 83 after closure for a 90-day period (NFR-07), so that with 7-day backups no copy outlives 90 days (see OP-1).
- AC-06.6 Admins can set a shorter retention period; values above 90 days are rejected. A changed period applies to the purge dates of all closed incidents (OP-2).
- AC-06.7 Deletion is permanent; there is no restore in the application.
- AC-06.8 The job is idempotent: a re-run on the same day deletes nothing new and fails nothing.
- AC-06.9 Records not tied to an incident — application logs and administrative audit entries — are deleted 90 days after they are written.

### FR-ADM-07 — Pre-deletion warning (P1)
- AC-07.1 14 days before an incident's deletion, the IC and the owners of its open action items are notified in-app, by email and by Slack.
- AC-07.2 From then until deletion, the incident shows a banner "Deletes on <date>" with the date in the user's time zone.
- AC-07.3 The warning mentions that open follow-ups must be moved to an external tracker to keep them (FR-ACT-07).
- AC-07.4 Each person receives the warning once per closure (a reopen + re-close can warn again).

### FR-ADM-08 — Stuck in Resolved (P1)
- AC-08.1 Incidents in Resolved for more than 30 days are listed on an Admin screen, with display key, title, resolved at, IC, postmortem owner and postmortem status.
- AC-08.2 The IC and postmortem owner of each such incident are reminded weekly until it is closed or reopened.

## 5. Business rules

- BR-1 Retention clock starts at Closed or Cancelled only (§15 Clarifications).
- BR-2 Maximum retention 90 days; shorter allowed; longer never.
- BR-3 Backups are kept 7 days (operational configuration, NFR-07).
- BR-4 Slack messages and exported files are outside the tool's control; the UI says so where relevant.

## 6. Data

| Field / entity | Ownership | Notes |
|---|---|---|
| Incident.delete after | Written | closed/cancelled at + period; empty while open |
| Retention period setting | Owned | ≤ 90 days |
| Warning-sent marker per incident closure | Owned | for AC-07.4 idempotency |
| Purge run log | Owned | date, count of incidents deleted; must not contain incident content (OP-3) |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Incident closed / cancelled / reopened (`04`); open action items and owners (`08`); IC (`06`); postmortem owner and status (`09`) |
| Uses | Send notification (`02`); deletion hooks of every module that stores incident data (03, 04, 05, 06, 07, 08, 09, 10, 02, 01 audit) |
| Provides | "Deletes on" date → incident banner (`04`) |
| Provides | Retention settings screen in the Admin console (`01`) |

## 8. Non-functional requirements that apply

NFR-06 (backups RPO ≤ 1 h, RTO ≤ 4 h, within 7-day backup retention), NFR-07, NFR-10 (job emits logs and metrics; failures alert).

## 9. Related user stories

None directly; supports §14 assumption that teams accept data disappearing 90 days after closure.

## 10. Dependencies

All modules that store incident data must expose a way to delete it for one incident.

## 11. Open points

- **OP-1** FR-ADM-06 says deletion "once the retention period has passed" (90 days), while NFR-07 says live data is purged at day 83. This spec follows NFR-07 (purge at period − 7 days) and shows that purge date in the banner; confirm.
- **OP-2** Whether shortening the retention period applies retroactively to already-closed incidents is not specified.
- **OP-3** Whether the purge log may keep the display keys of deleted incidents is not specified; this spec keeps only counts.
- **OP-4** For a retention period shorter than 7 days, the day-83 rule (period − 7) is undefined.
- **OP-5** Whether merged duplicate incidents (FR-INC-06) are purged with their primary or on their own closure is not specified.
