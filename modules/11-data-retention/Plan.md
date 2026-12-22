# Module 11 — Data Retention — Implementation Plan

| Field | Value |
|---|---|
| Module | `11-data-retention` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

---

## 1. Summary and goals

This module makes sure no incident data is kept longer than 90 days after the incident is closed (NFR-07), warns people before data disappears (FR-ADM-07), and stops incidents from sitting in Resolved for weeks without being closed (FR-ADM-08).

Goals, by phase:

| Phase | Goal | Spec IDs |
|---|---|---|
| MVP (P0) | Set and clear deletion dates on closure, cancellation and reopen; let Admins set a period of 90 days or less; a daily, idempotent purge that permanently deletes each due incident and everything tied to it at day 83 after closure; 90-day clean-up of records not tied to an incident; 7-day backups; job logs, metrics and alerts. | FR-ADM-06, AC-06.1–06.9, BR-1–BR-4, NFR-06, NFR-07, NFR-10 |
| v1 (P1) | Pre-deletion warning 14 days ahead to the IC and owners of open action items; "Deletes on <date>" banner; Admin list of incidents in Resolved more than 30 days; weekly reminders to the IC and postmortem owner. | FR-ADM-07, AC-07.1–07.4, FR-ADM-08, AC-08.1–08.2 |
| Later (P2) | None — this module has no P2 scope. | — |

Out of scope (Spec §2.2): long-term archiving, deleting exported files or Slack messages, and moving follow-ups to Jira (that is `08-action-tracking`, FR-ACT-07).

## 2. Inputs to read before starting

1. `requirement.md` v1.1 — especially §5.10 FR-ADM-06 to FR-ADM-08, §6 rules, §8 Incident "delete after", §10 NFR-06/07/10, §15 decision 4 and Clarifications.
2. `modules/11-data-retention/Spec.md` — the binding scope for this module.
3. `modules/11-data-retention/test-cases.md` — write tests from it first.
4. `modules/11-data-retention/tasks.md` — the tracker; follow its idempotency protocol.
5. `modules/11-data-retention/design.html` — the screens to build.
6. `modules/11-data-retention/ux-review.md` — open findings to apply.
7. §7 "Interfaces" of the `Spec.md` files of modules 01 to 10 (for events consumed and deletion hooks used).

## 3. Dependencies

### 3.1 Must exist first (this module consumes them)

| Module | Capability needed | Needed for | Phase |
|---|---|---|---|
| 01-access-administration | Current user, global role, time zone; permission check ("is Admin"); Admin console with a "Data retention" navigation entry (01 AC-03.3); audit write (01 AC-05.1) | Settings screen and API, Admin list, time-zone display, audit of setting changes | MVP |
| 04-incident-management | Events: closed, cancelled, reopened (with timestamps); the Incident "delete after" field; incident page header area for the banner; incident visibility (private incidents) | AC-06.1–06.3, AC-07.2 | MVP (events), v1 (banner) |
| 02-notifications-integrations | "Send notification" (in-app, email in MVP; Slack in v1) with logged retries | AC-07.1, AC-08.2 | v1 |
| 06-people-oncall | Current IC of an incident | AC-07.1, AC-08.2 | v1 |
| 08-action-tracking | Open action items and their owners for an incident | AC-07.1 | v1 |
| 09-postmortem | Postmortem owner and status for an incident | AC-08.1, AC-08.2 | v1 |
| 02, 03, 04, 05, 06, 07, 08, 09, 10 and 01 (audit) | A "delete all data for one incident" hook in each module that stores incident data (Spec §7, §10) | AC-06.4 | MVP |

### 3.2 Modules that depend on this one

| Module | What it uses | Phase |
|---|---|---|
| 04-incident-management | "Deletes on" date for the incident banner (Spec §7 Provides) | v1 |
| 01-access-administration | Retention settings screen placed in the Admin console (Spec §7 Provides) | MVP |
| 10-dashboards-reporting | "Incident purged" event to remove the incident from search and reports (10 §7 Consumes) | MVP |

## 4. Design

Follows requirement.md §11 (non-binding): REST API, PostgreSQL, object storage, job queue, WebSocket/SSE, single-page web app.

### 4.1 Data model

| Entity / field | Owner | Fields | Constraints | Traces to |
|---|---|---|---|---|
| Incident.delete after | `04` owns the column; this module writes it | Timestamp (UTC) | Empty while the incident is not Closed or Cancelled; equals closed/cancelled at + retention period | AC-06.1, AC-06.2, AC-06.3, §6 |
| Incident purge date | Derived (not stored separately, or stored alongside delete after for indexing) | Timestamp (UTC) = delete after − 7 days | Shown in the banner and used by the job | AC-06.5, OP-1 |
| Retention setting | This module | Retention period in whole days; last changed by; last changed at | Single row; default 90; must be ≤ 90; behaviour for values below 7 is undefined (OP-4) | AC-06.6, BR-2, OP-4 |
| Warning-sent marker | This module | Incident id; closure timestamp the warning belongs to; recipient user id; sent at | Unique on (incident, closure timestamp, recipient). Deleted with the incident. | AC-07.4, §6 |
| Reminder-sent marker | This module | Incident id; recipient user id; sent at | Used to send at most one reminder per person per 7 days. Deleted with the incident. | AC-08.2 |
| Purge run log | This module | Run date; started at; finished at; incidents deleted (count); non-incident records deleted (count); outcome (success / partial failure / failure) | Must not hold display keys, titles or any incident content | §6, OP-3 |

Indexes: an index on the purge date of Closed/Cancelled incidents (to find due incidents and incidents entering the warning window quickly); an index on status plus resolved at (to find incidents in Resolved > 30 days); an index on audit entry timestamp for non-incident audit entries.

Note: the reminder-sent marker is not listed in Spec §6; it is the minimum state needed to make AC-08.2 idempotent and is flagged in §8 of this plan.

### 4.2 Domain rules and services

| Service | What it does | Rules enforced |
|---|---|---|
| Retention date service | Listens for `04` events. On Closed or Cancelled: sets delete after = event time + current period. On reopen: clears it. | AC-06.1, AC-06.2, AC-06.3, BR-1 |
| Retention settings service | Reads and updates the period. Rejects values above 90. Writes an audit entry through `01`. On change, recomputes delete after for every Closed/Cancelled incident from its own closure time. | AC-06.6, BR-2, OP-2 (provisional: applies to all closed incidents) |
| Purge date calculator | Purge date = delete after − 7 days. Used by the job, banner and warning. | AC-06.5, OP-1 |
| Purge service | For one due incident: calls every module's deletion hook (01 audit, 02, 03, 04, 05, 06, 07, 08, 09, 10), deletes attachment files in object storage, deletes this module's markers, then publishes "incident purged". Deletes the incident row last so a partial failure leaves it still due for the next run. | AC-06.4, AC-06.7, AC-06.8 |
| Non-incident record clean-up | Deletes administrative audit entries not tied to an incident once they are more than 90 days old. | AC-06.9 |
| Warning service | Finds incidents whose purge date is 14 days away or less and not yet warned for the current closure; sends the warning to the current IC and owners of open action items, one per person. | AC-07.1, AC-07.3, AC-07.4 |
| "Deletes on" provider | Given an incident and a viewer, returns the purge date when the incident is in the warning window; nothing otherwise. Respects incident visibility (private incidents). | AC-07.2, §3 |
| Stuck-in-Resolved service | Lists incidents in Resolved for more than 30 days with display key, title, resolved at, IC, postmortem owner and status. Selects reminder recipients (current IC and postmortem owner, if any). | AC-08.1, AC-08.2 |

No restore capability exists anywhere (AC-06.7).

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /api/admin/retention | Read the retention period and the derived purge day | Admin (others 403) | AC-06.6, §3 |
| PUT | /api/admin/retention | Change the retention period (≤ 90) | Admin (others 403) | AC-06.6, BR-2, §3 |
| GET | /api/admin/retention/resolved-over-30-days | List incidents in Resolved more than 30 days | Admin (others 403) | AC-08.1, §3 |

The "Deletes on" date is not a separate public endpoint: `04` includes it in the incident read it already serves, using the "Deletes on" provider, so private-incident rules are applied once by `04` (AC-07.2, §3). There is deliberately no restore or undelete endpoint (AC-06.7).

### 4.4 Background jobs (queue)

| Job | Trigger / schedule | What it does | Idempotency | Traces to |
|---|---|---|---|---|
| Daily purge | Once a day (time of day set in deployment config) | Purges every incident whose purge date has passed; then runs the non-incident clean-up; writes one purge run log entry | Selects only incidents still present and due; each deletion hook is safe to call twice; a lock prevents two runs at the same time; a re-run on the same day deletes nothing new and succeeds | AC-06.4, AC-06.5, AC-06.8, AC-06.9 |
| Recompute dates | Enqueued when the period changes | Recomputes delete after for all Closed/Cancelled incidents | Recomputing twice gives the same result | AC-06.6, OP-2 |
| Pre-deletion warning | Daily (and safe to run more often) | Sends warnings for incidents in the 14-day window | Warning-sent marker per incident, closure and recipient | AC-07.1, AC-07.4 |
| Stuck-in-Resolved reminder | Daily | Sends a reminder to each recipient whose last reminder for that incident is 7 or more days old (or never sent) | Reminder-sent marker | AC-08.2 |

### 4.5 Real-time events

| Direction | Event | Use |
|---|---|---|
| Consumed | Incident closed / cancelled / reopened (`04`) | Set or clear dates |
| Published | Incident purged (carries only the incident id) | `10` removes it from index and reports; open browser sessions of `04` show "not found" |
| Published | Retention dates changed (incident id) | `04` refreshes the banner for open viewers |

### 4.6 Notifications sent (through `02`)

| Notification | Who | When | Channel | Traces to |
|---|---|---|---|---|
| Pre-deletion warning | Current IC and owners of open action items (each once per closure) | 14 days before the purge date | In-app, email, Slack DM | AC-07.1, AC-07.3, AC-07.4 |
| "Still in Resolved" reminder | Current IC and postmortem owner | Weekly while in Resolved > 30 days, until closed or reopened | Through `02` send notification; channels not named by the Spec (see §8) | AC-08.2 |
| Job failure alert | Operations monitoring (not end users) | When a purge run fails or partly fails | Alerting system | NFR-10 |

### 4.7 UI screens

| design.html screen | What is built | Owner of the page | Phase |
|---|---|---|---|
| Screen 1 — Incident page with "Deletes on" banner | Banner component placed by `04` at the top of the incident page | 04 page, 11 banner | v1 |
| Screen 2 — Banner states | Viewer read-only, before the window, open incident, private 403 | 04 page, 11 banner | v1 |
| Screen 3 — Warning and reminder notifications | Content of in-app, email and Slack messages | 02 delivery, 11 content | v1 |
| Screen 4 — Admin › Data retention settings | Settings form, validation error, 403 for non-Admins | 01 console, 11 screen | MVP |
| Screen 5 — Admin › Data retention › Resolved > 30 days | List with populated and empty states | 01 console, 11 screen | v1 |
| Screen 6 — Mobile 360 px | Banner and warning notification on mobile | 04 page, 11 banner | v1 |

## 5. Build steps

### Phase MVP (P0)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| M1 | Write failing tests for FR-ADM-06 from test-cases.md | T-RET-001 | — | (tests exist and fail) |
| M2 | Data model: retention setting, purge run log, use of Incident.delete after | T-RET-002 | §6, AC-06.6 | TC-RET-015 |
| M3 | Retention date service on close / cancel / reopen | T-RET-003 | AC-06.1, AC-06.2, AC-06.3, AC-06.5, BR-1 | TC-RET-001, 002, 003, 005 |
| M4 | Settings service and API with validation, 403 and audit | T-RET-004 | AC-06.6, BR-2, §3 | TC-RET-016, 017, 022, 024 |
| M5 | Recompute dates on period change | T-RET-005 | AC-06.6 (OP-2) | TC-RET-019 |
| M6 | Deletion hook registry and confirmation of each module's hook | T-RET-006 | AC-06.4 | TC-RET-008 |
| M7 | Daily purge job | T-RET-007 | AC-06.2, AC-06.4, AC-06.5, AC-06.7, AC-06.8 | TC-RET-004, 007–014 |
| M8 | Non-incident record clean-up and log retention | T-RET-008 | AC-06.9 | TC-RET-025, 026 |
| M9 | Backup retention | T-RET-009 | BR-3, NFR-06 | TC-RET-027 |
| M10 | Job observability | T-RET-010 | NFR-10 | TC-RET-014, 028 |
| M11 | Retention settings screen | T-RET-011 | AC-06.6, BR-4, §3 | TC-RET-018, 023 |
| M12 | Apply MVP UX findings | T-RET-012 | — | per ux-review.md |
| M13 | MVP verification | T-RET-016 | all P0 | all non-blocked TC-RET-001–028 |

Blocked in MVP: T-RET-013 (OP-4), T-RET-014 (OP-5), T-RET-015 (04 OP-2).

### Phase v1 (P1)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| V1 | Write failing tests for FR-ADM-07 and FR-ADM-08 | T-RET-017 | — | (tests exist and fail) |
| V2 | Warning-sent marker and warning job | T-RET-018 | AC-07.1, AC-07.4 | TC-RET-030, 031, 034, 035 |
| V3 | Warning content and channels | T-RET-019 | AC-07.1, AC-07.3 | TC-RET-032, 033 |
| V4 | "Deletes on" provider and banner (desktop) | T-RET-020 | AC-07.2, BR-4, §3 | TC-RET-036–040 |
| V5 | Mobile banner | T-RET-021 | AC-07.2 | TC-RET-041 |
| V6 | Stuck-in-Resolved query and Admin API | T-RET-023 | AC-08.1, §3 | TC-RET-042, 045 |
| V7 | Reminder-sent marker and weekly reminder job | T-RET-024 | AC-08.2 | TC-RET-046, 047, 048 |
| V8 | Resolved > 30 days screen | T-RET-025 | AC-08.1 | TC-RET-043, 044 |
| V9 | Apply v1 UX findings | T-RET-026 | — | per ux-review.md |
| V10 | v1 verification | T-RET-027 | all P1 | all non-blocked TC-RET-030–048 |

Blocked in v1: T-RET-022 (OP-2: warnings when a shorter period moves dates into or past the window).

### Phase Later (P2)

No P2 requirements in this module. Final verification: T-RET-028.

## 6. Test strategy

- **Test-first.** Tests are written from `test-cases.md` before each phase's build tasks (T-RET-001, T-RET-017). Every test names its TC ID.
- **Unit** (controlled clock): date calculations, purge-date offset, recipient selection, dedupe, time-zone formatting — TC-RET-001–003, 005, 015, 031, 035, 038, 048.
- **Integration** (real database, queue, object storage, other modules' hooks): purge, idempotency, permissions (403 from the server, not only hidden UI), private visibility, notifications, degraded Slack, audit clean-up — the remaining Integration cases.
- **E2E** (browser, named personas, desktop and 360 px): settings screen, 403 page, banner states, Admin list — TC-RET-006, 012, 018, 023, 036, 037, 039, 041, 043, 044.
- **Operational checks**: log retention and backups (TC-RET-026, 027) are run against a staging deployment and repeated after any infrastructure change.
- Blocked cases (TC-RET-006, 020, 021, 029) stay in the suite marked as skipped with their OP, so they are not forgotten.

## 7. Definition of done

| Phase | Done when |
|---|---|
| MVP | All non-blocked TC-RET-001–028 pass; retention setting reachable only by Admins; one full purge run in staging deletes a seeded closed incident and every related record including its file; purge run log holds counts only; backups 7 days; failure alert verified; tasks T-RET-001–012 and T-RET-016 Done; blocked tasks recorded with their OP. |
| v1 | All non-blocked TC-RET-030–048 pass; banner verified desktop and 360 px; warnings verified on in-app, email and Slack; Admin list and weekly reminders verified; open UX findings for v1 resolved; T-RET-017–027 Done except blocked ones. |
| Module | T-RET-028 Done: every AC in Spec.md has a passing test or a test blocked by a named OP; ux-review re-run on the built UI. |

## 8. Risks and open points

| Item | How the plan handles it |
|---|---|
| OP-1 — purge at day 90 (FR-ADM-06) or day 83 (NFR-07) | Follows the Spec's provisional reading: purge at period − 7 days; the banner and warning use that purge date. Not blocked. |
| OP-2 — does a shorter period apply to already-closed incidents | Follows AC-06.6 as written (applies to all closed incidents) in T-RET-005. The consequence when new dates fall inside or before the 14-day window is not decided: T-RET-022 and TC-RET-020 are **Blocked (OP-2)**. |
| OP-3 — may the purge log keep display keys | Follows the Spec: counts only (TC-RET-015). |
| OP-4 — period shorter than 7 days | Behaviour for values below 7 is not built; T-RET-013 and TC-RET-021 **Blocked (OP-4)**. Claude must not pick a rule; the Spec owner must answer OP-4 before MVP release. |
| OP-5 — merged duplicates | No rule for merged duplicates is built; T-RET-014 and TC-RET-029 are **Blocked (OP-5)**. Merge itself is P1 in `04`, so OP-5 must be answered before merge ships alongside retention. |
| 04 OP-2 — can a Closed incident be reopened | This module handles the reopen event whenever `04` emits it (TC-RET-005, 035). End-to-end reopen of a Closed incident is **Blocked (04 OP-2)** (T-RET-015, TC-RET-006). |
| Daily job time vs. 90-day limit | A daily job deletes up to one day after the purge instant; with 7-day backups a copy could exist slightly past 90 days. The run time is not set by the Spec; raise with the Spec owner rather than change the offset. |
| Reminder channels (AC-08.2) not named | Use `02` send notification with in-app as the minimum; do not invent extra channels. Raise with the Spec owner. |
| Reminder-sent marker not in Spec §6 | Needed for idempotency of AC-08.2; record it and ask for it to be added to Spec §6. |
| A module without a deletion hook | Purge cannot be complete. T-RET-006 checks every hook exists before T-RET-007 starts. |

## 9. Rules for Claude while implementing

1. Read `tasks.md` first and follow its idempotency protocol.
2. Never implement anything beyond `Spec.md`. No restore, no archiving, no retention above 90 days, no handling of exported files or Slack messages.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; do not choose.
4. Do not resolve open points. Follow a provisional reading only where the Spec gives one; otherwise leave the task Blocked.
5. Write tests from `test-cases.md` before the code they cover.
6. Update `tasks.md` (status and date) after each task; set Done only when its Verify check passes.
