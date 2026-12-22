# Module 10 — Dashboards, Search & Reporting — Implementation Plan

| Field | Value |
|---|---|
| Module | `10-dashboards-reporting` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. It contains no code.

## 1. Summary and goals

This module gives every user a starting point and a way to find and analyse retained incidents:

- **Home dashboard** (FR-RPT-01, P0): active incidents by severity then age, my roles, my open action items, live.
- **Incident list and search** (FR-RPT-02, P0): seven filters and full-text search over title, description and timeline.
- **Reports** (FR-RPT-03, P1): counts by severity/service/team over time, MTTA/MTTR, root cause breakdown, follow-up completion rate, limited to retained data.
- **CSV export** (FR-RPT-04, P1) of the list and each report.

It is read-only over other modules' data. It owns only a search index (and any report caches) that must be removed when an incident is purged.

Goal for MVP: a fast, live, correctly ordered home dashboard and a working list/search that never shows private or purged incidents to the wrong person. Goal for v1: reports and CSV export.

## 2. Inputs to read before starting

| Document | Why |
|---|---|
| `requirement.md` v1.1 (§5.8, §2.2, §13, NFR-02/03/04/05/07/08/09) | Source of truth |
| `modules/10-dashboards-reporting/Spec.md` | ACs, BRs, permissions, open points |
| `modules/10-dashboards-reporting/test-cases.md` | Tests to write first |
| `modules/10-dashboards-reporting/tasks.md` | Task order, status, verify checks |
| `modules/10-dashboards-reporting/design.html` | Screens 1–5 |
| `modules/10-dashboards-reporting/ux-review.md` | Open UX findings |
| §7 Interfaces of `01`, `03`, `04`, `05`, `06`, `07`, `08`, `09`, `11` Spec.md | Data and events consumed |

## 3. Dependencies

### 3.1 This module needs

| Module | Capability | Needed by |
|---|---|---|
| 01-access-administration | Current user, role, time zone; permission check; teams | T-RPT-002 and all |
| 03-service-catalog | Services and current service status | T-RPT-003, T-RPT-005 |
| 04-incident-management | Incident read and events (declared, edited, status changed, merged); private-incident visibility (P1); tags (P1) | T-RPT-002 to T-RPT-005, T-RPT-018, T-RPT-019 |
| 05-timeline-documentation | Timeline entries and hide events; metrics TTA/TTR (P1) | T-RPT-004, T-RPT-021 |
| 06-people-oncall | Current roles per incident | T-RPT-003 |
| 07-communication | Overdue flag (FR-COM-04, P1) | T-RPT-017 |
| 08-action-tracking | My open items; follow-up items | T-RPT-003, T-RPT-021 |
| 09-postmortem | Root cause category per incident (P1) | T-RPT-021 |
| 11-data-retention | "Incident purged" event | T-RPT-006 |

### 3.2 Modules that depend on this one

None consume an interface from this module (Spec §7 lists consumption only). Every user depends on Home as the landing page, and `04`'s "Declare incident" flow is reached from it.

## 4. Design

Follows requirement.md §11 (non-binding): single-page app, REST API, WebSocket/SSE, PostgreSQL with its full-text search, job queue.

### 4.1 Data model

The module reads other modules' tables and owns only the following.

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| Incident search document | incident; display key; title; description; timeline text of non-hidden entries; timeline text of hidden entries (kept separately so only Admin searches match it); private flag; updated at | One document per incident; rebuilt from events (upsert) | One per Incident; removed on purge | Full-text index on title + description + non-hidden timeline; separate full-text index including hidden text for Admins; index on incident |
| Report cache (optional, only if needed for NFR-02) | incident; severity; services; closed at; metrics; category; follow-up item counts | Derived only; never the source of truth; one row per incident | One per Incident; removed on purge | On closed at, severity |

Indexes used on other modules' data (requested from their owners, not created here): incidents by status + severity + declared at (home sort); incidents by current IC; incident-service link by service; roles by user; action items by owner + status.

### 4.2 Domain services and rules

| Service | Responsibility | Rules enforced |
|---|---|---|
| Visibility rule | Single filter applied to every query, live event and export: private incidents only for invited members and Admins | §3, NFR-05, AC-04.2 |
| Home service | Active incidents (Investigating, Identified, Mitigated) sorted SEV1→SEV4, then oldest declared first; row fields; My roles (current, not unassigned); My open action items (Open, In Progress, Blocked) | AC-01.1 to 01.4, BR-1, BR-2, OP-1 and OP-2 provisional readings |
| List and search service | Filters status, severity, service, tag (P1), IC, combined with AND; full-text search; hidden timeline text matched only for Admins; only retained incidents exist | AC-02.1 to 02.4 |
| Indexer | Keeps search documents in step with incident and timeline events, including hide events; idempotent upsert | AC-02.2, AC-02.3 |
| Purge handler | On "incident purged" removes the search document and cache rows; safe to repeat | AC-02.4, §7, NFR-07 |
| Report service (v1) | Scope: retained incidents visible to the user. Counts by severity and by service; MTTA and MTTR as means of TTA and TTR over incidents that have them; root cause counts; follow-up completion rate (formula blocked) | AC-03.1 to 03.5 |
| Export service (v1) | CSV of the list with the current filters, and of each report; same visibility rule; neutralises cells that a spreadsheet would treat as formulas | AC-04.1, AC-04.2, NFR-05 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /home | Active incidents, my roles, my open action items | Any authenticated user | AC-01.1 to 01.4 |
| GET | /incidents | List with filters and full-text query | Any authenticated user | AC-02.1, AC-02.2 |
| GET | /incidents/export.csv | CSV of the list with the same filters (v1) | Admin, Responder (Viewer: OP-3) | AC-04.1, AC-04.2 |
| GET | /reports/{report} | One report: by-severity, by-service, by-team (blocked), mtta-mttr, root-cause, follow-up-rate (v1) | Admin, Responder (Viewer: OP-3) | AC-03.1 to 03.5 |
| GET | /reports/{report}/export.csv | CSV of one report (v1) | Admin, Responder (Viewer: OP-3) | AC-04.1 |

All endpoints return 401 without a session. Results are always filtered by the visibility rule; a private incident never appears in results, counts or totals for a non-invited user.

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Index incident | Incident declared / edited / merged; timeline entry added or hidden | On event | Upsert by incident; replays converge to the same document |
| Remove purged incident | "Incident purged" from `11` | On event | Delete-if-exists; repeat is a no-op |
| Rebuild index | Manual (operations) | On demand | Rebuild from source tables; safe to rerun |

### 4.5 Real-time events

| Direction | Event | Use |
|---|---|---|
| Consumes | Incident declared, status changed, severity changed, services changed, IC changed (`04`, `06`) | Insert, update or remove a row on Home and re-sort (AC-01.5) |
| Consumes | Role assigned / unassigned (`06`) | My roles |
| Consumes | Action item created / changed (`08`) | My open action items |
| Consumes | Overdue flag raised / cleared (`07`, v1) | Badge (AC-01.2) |
| Publishes | Home updates to each connected user, filtered by visibility | ≤ 2 s (NFR-03) |

### 4.6 Notifications

None. This module sends no notifications.

### 4.7 UI screens

| design.html screen | Built in task | Phase |
|---|---|---|
| Screen 1 — Home dashboard | T-RPT-009 (overdue badge in T-RPT-017; private marker in T-RPT-018) | MVP, v1 |
| Screen 2 — Incident list, filters, search | T-RPT-010 (tag filter T-RPT-019; export button T-RPT-024) | MVP, v1 |
| Screen 3 — Reports | T-RPT-024 | v1 |
| Screen 4 — CSV export dialog | T-RPT-024 | v1 |
| Screen 5 — Mobile home and Viewer state | T-RPT-009 | MVP |

## 5. Build steps

### Phase MVP (P0)

| Step | Tasks | ACs satisfied | Tests that must pass |
|---|---|---|---|
| 1. Tests first | T-RPT-001 | — | P0 cases fail as expected |
| 2. Visibility rule | T-RPT-002 | §3 | TC-RPT-046 |
| 3. Home service | T-RPT-003 | AC-01.1 to 01.4, BR-1, BR-2 | TC-RPT-001 to 003, 005, 006, 010 |
| 4. Search index | T-RPT-004 | AC-02.2, AC-02.3 | TC-RPT-023, 024 |
| 5. List and filters | T-RPT-005 | AC-02.1, AC-02.4 | TC-RPT-015 to 017, 021, 022, 028 |
| 6. Purge handler | T-RPT-006 | AC-02.4 | TC-RPT-026 |
| 7. API | T-RPT-007 | §3 | TC-RPT-001, 015, 023, 046 |
| 8. Real-time | T-RPT-008 | AC-01.5 | TC-RPT-007 |
| 9. Home UI and mobile | T-RPT-009 | AC-01.1 to 01.6, BR-3 | TC-RPT-003, 009, 010, 012 to 014 |
| 10. List UI | T-RPT-010 | AC-02.1, AC-02.2 | TC-RPT-022, 028 |
| 11. Performance | T-RPT-011 | NFR-02, NFR-04 | TC-RPT-011, 027 |
| 12. UX findings | T-RPT-012 | — | Findings re-checked |
| 13. Verify | T-RPT-013 | All P0 | All non-blocked P0 cases |
| Blocked | T-RPT-014 (OP-5), T-RPT-015 (gap G-1) | AC-02.1 | TC-RPT-018, 020 once unblocked |

### Phase v1 (P1)

| Step | Tasks | ACs satisfied | Tests that must pass |
|---|---|---|---|
| 1. Tests first | T-RPT-016 | — | P1 cases fail as expected |
| 2. Overdue badge | T-RPT-017 | AC-01.2 | TC-RPT-004 |
| 3. Private incidents | T-RPT-018 | AC-01.5, §3 | TC-RPT-008, 025 |
| 4. Tag filter | T-RPT-019 | AC-02.1 | TC-RPT-019 |
| 5. Report scope | T-RPT-020 | AC-03.5 | TC-RPT-036 |
| 6. Report service | T-RPT-021 | AC-03.1 to 03.4 | TC-RPT-029, 030, 033, 034, 035 (scope), 037, 039 |
| 7. Reports API | T-RPT-022 | AC-03.x | TC-RPT-029, 036 |
| 8. CSV export | T-RPT-023 | AC-04.1, AC-04.2 | TC-RPT-040 to 042, 045 |
| 9. Reports and export UI | T-RPT-024 | AC-03.x, AC-04.1, AC-04.3 | TC-RPT-041, 043 |
| 10. UX findings | T-RPT-025 | — | Findings re-checked |
| 11. Verify | T-RPT-026 | All | All non-blocked cases |
| Blocked | T-RPT-027 (OP-4), T-RPT-028 (OP-5), T-RPT-029 (OP-3), T-RPT-030 (gap G-2) | AC-03.1, AC-03.4, §3 | TC-RPT-031, 032, 035, 038, 044 once unblocked |

### Phase Later (P2)

No P2 requirements in this module.

## 6. Test strategy

- **Test-first:** T-RPT-001 and T-RPT-016 write the cases before any implementation task of the phase.
- **Unit:** sort rule, active-status rule, filter combination, MTTA/MTTR means, CSV cell neutralisation (TC-RPT-002, 033, 045).
- **Integration:** visibility rule across dashboard, list, search, reports, exports and live events; index updates on hide and purge; performance with the NFR-04 load fixture; real-time ≤ 2 s with several connected clients.
- **E2E:** home rows and empty states, mobile at 360 px, accessibility, list UI, export dialog notice.
- A controllable clock drives the overdue badge and the day-82 / day-83 retention boundary.
- Blocked cases stay in the suite as skipped with their OP or gap named.

## 7. Definition of done

| Phase | Done when |
|---|---|
| MVP | T-RPT-001 to T-RPT-013 Done; all non-blocked P0 cases pass, including p95 < 2 s and live ≤ 2 s; no private or purged incident appears for the wrong user anywhere; UX P0 findings fixed on the built UI. |
| v1 | T-RPT-016 to T-RPT-026 Done; all non-blocked cases pass; every report states its scope; every export shows the retention notice; UX P1 findings fixed. |

## 8. Risks and open points

| Item | Handling |
|---|---|
| OP-1 sort direction | Follow provisional reading: oldest first within severity. |
| OP-2 Resolved as active | Follow provisional reading: excluded. |
| OP-3 Viewer reports and CSV | Viewer behaviour is not decided here: T-RPT-029 stays Blocked and the question is raised before the v1 release. The design hides Reports for Viewers only as a placeholder. |
| OP-4 time buckets | Totals and current values only; trends blocked (T-RPT-027). |
| OP-5 team | Team filter and by-team report blocked (T-RPT-014, T-RPT-028). OP-5 names only the filter; the report has the same question (reported). |
| Gap G-1 date-range field | Filter blocked (T-RPT-015); reported for a new OP. |
| Gap G-2 completion-rate formula | Scope built; formula blocked (T-RPT-030); reported. |
| Phase mismatch: P0 dashboard row includes the P1 overdue badge | Row built in MVP without the badge; badge added in v1 (T-RPT-017). |
| Leaking private incidents through counts, search totals or live events | One shared visibility rule (T-RPT-002) used by every path; tested per path. |
| Stale index after hide or purge | Index updated from hide and purge events; tested (TC-RPT-024, 026). |

## 9. Rules for Claude while implementing

1. Follow the protocol in `tasks.md`: read it first, skip Done tasks, verify before resuming, never renumber.
2. Never implement beyond `Spec.md`: no saved searches, no extra reports, no data beyond retention, no notifications.
3. Leave blocked tasks Blocked; do not choose an answer for an OP or gap.
4. If `Spec.md` and `requirement.md` conflict, stop and ask.
5. Write tests before code for every task.
6. Update `tasks.md` after each task (status and Updated date).
7. Enforce visibility and permissions on the server for every endpoint and event.
