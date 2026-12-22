# Module 11 — Data Retention — Test Cases

| Field | Value |
|---|---|
| Module | `11-data-retention` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

---

## 1. How to use

- Tests are written from these cases **before** implementation (see `tasks.md`, T-RET-001 and T-RET-017). A test should fail first, for the right reason, and pass only once the matching task is built.
- Each case maps to IDs in `Spec.md` (FR-ADM-06/07/08, AC-xx.y, BR-n, NFR-n, §3 permissions, OP-n). Nothing here goes beyond `Spec.md`.
- A case passes only when **every** expected result holds.
- Level: **Unit** = one service or rule in isolation with a controlled clock; **Integration** = API, database, job queue, object storage and other modules' deletion hooks together; **E2E** = through the browser as a named persona.
- "Blocked by OP-n" means the Spec gives no reading for that open point; the case is written but not run until `Spec.md` is updated. "Blocked by 04 OP-2" refers to Open point OP-2 of `04-incident-management/Spec.md`.
- Where the Spec gives a provisional reading (OP-1, OP-2, OP-3), the case follows it and cites the OP.
- All jobs are run against a **controlled clock** so boundaries can be tested to the minute. The time of day at which the daily job runs is not set by the Spec; the cases state the exact run time they use.

## 2. Test data / fixtures

Viewer time zone is IST (UTC+5:30) unless a case says otherwise. All stored times are UTC.

**Users:** Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder, Payments team lead); Ravi Kumar (Responder, Platform team lead); Jordan Lee (Viewer, Support lead, time zone IST); one extra test user "UTC User" (Responder, time zone UTC) for time-zone cases.

**Teams and services:** Payments, Platform, Web teams and the six services from the shared sample data (Payments API, Checkout Web, Auth Service, Orders DB, Notifications Worker, Reporting Service).

**Retention setting:** default retention period = 90 days (maximum). Purge offset = period − 7 days (OP-1 provisional reading), so the default purge runs on **day 83** after closure.

**Incidents (shared sample data, with the fixture details this module needs):**

| Key | Title | State for these tests | Details used here |
|---|---|---|---|
| INC-2026-0031 | Orders DB replica lag | SEV2, **Closed 2026-12-01 10:20 UTC** (15:50 IST) | IC Ravi Kumar. Delete after (closure + 90 days) = 2027-03-01 10:20 UTC. **Purge date (day 83) = 2027-02-22 10:20 UTC.** Warning date (purge − 14 days) = 2027-02-08 10:20 UTC. Action items: "Add replica lag alert" owner Mei Tanaka (Open); "Tune replication batch size" owner Ravi Kumar (In Progress); "Document failover steps" owner Sam Ortiz (Done). One file attachment (lag graph PNG) in object storage. Postmortem Published, owner Ravi Kumar, with 2 comments. 3 timeline entries, 2 status updates, 1 comment, 1 subscription (Jordan Lee), 1 severity change request, 2 roles, 1 page, 4 notification records, 2 audit entries tied to it. |
| INC-2026-0042 | Card payments failing at checkout | SEV1, Identified (open) | Used as an open incident that must never be deleted. |
| INC-2026-0041 | Slow report exports | SEV3, Investigating | Cancelled in TC-RET-002 at 2026-12-22 07:00 UTC. |
| INC-2026-0038 | Login errors for SSO users | SEV2, Resolved 2026-12-19 11:30 UTC | Postmortem In Review, owner Ravi Kumar. Resolved for 3 days only — not on the "Resolved > 30 days" list on 2026-12-22. |
| INC-2026-0040 | Suspicious admin logins | SEV2, **private**, Investigating | Invited members: Alex Chen, Priya Nair. Jordan Lee and Sam Ortiz are not members. |

**Additional test-only incidents** (not in the shared sample data; created only for boundary cases):

| Key | State | Purpose |
|---|---|---|
| INC-2026-0019 "Checkout latency spike" | SEV2, Resolved 2026-11-10 08:00 UTC; IC Alex Chen; postmortem Draft, owner Alex Chen | On the "Resolved > 30 days" list. |
| INC-2026-0022 "Notification emails delayed" | SEV3, Resolved 2026-11-15 04:00 UTC; IC Ravi Kumar; no postmortem (optional for SEV3) | On the list with no postmortem owner. |
| INC-2026-0025 "Auth token refresh errors" | SEV3, **private**, Resolved 2026-11-22 09:00 UTC; IC Sam Ortiz; postmortem In Review, owner Ravi Kumar | 30-day boundary case; private incident on the Admin list. |
| INC-2026-0010 "Old mitigated incident" | SEV3, Mitigated since 2026-05-01 | Old but not closed — must never be purged. |
| INC-2026-0030 "Webhook retries" | SEV4, Closed 2026-12-01 20:00 UTC | Time-zone date-crossing case (purge 2027-02-22 20:00 UTC = 2027-02-23 01:30 IST). |

**Open action items** are those whose status is Open, In Progress or Blocked (statuses other than Done and Won't Do, FR-ACT-03), as provided by `08-action-tracking`.

**Non-incident records:** an administrative audit entry "Team Web lead changed" written 2026-09-23 10:00 UTC (90 days before 2026-12-22 10:00 UTC) and another written 2026-09-24 10:00 UTC.

**Stubs:** object storage, email sender, Slack sender and in-app notification store from `02-notifications-integrations` are real in Integration tests and can be made to fail on demand. Every module that stores incident data exposes its "delete data for one incident" hook (Spec §10).

## 3. Coverage matrix

### 3.1 Acceptance criteria

| Spec ID | Test cases |
|---|---|
| AC-06.1 | TC-RET-001, TC-RET-002, TC-RET-019 |
| AC-06.2 | TC-RET-003, TC-RET-004, TC-RET-037 |
| AC-06.3 | TC-RET-005, TC-RET-006 |
| AC-06.4 | TC-RET-007, TC-RET-008, TC-RET-009, TC-RET-010, TC-RET-011, TC-RET-014, TC-RET-029 |
| AC-06.5 | TC-RET-001, TC-RET-007, TC-RET-021 |
| AC-06.6 | TC-RET-016, TC-RET-017, TC-RET-018, TC-RET-019, TC-RET-020, TC-RET-021, TC-RET-022, TC-RET-024 |
| AC-06.7 | TC-RET-012 |
| AC-06.8 | TC-RET-013, TC-RET-014 |
| AC-06.9 | TC-RET-025, TC-RET-026 |
| AC-07.1 | TC-RET-020, TC-RET-030, TC-RET-031, TC-RET-032, TC-RET-033 |
| AC-07.2 | TC-RET-036, TC-RET-037, TC-RET-038, TC-RET-040, TC-RET-041 |
| AC-07.3 | TC-RET-032 |
| AC-07.4 | TC-RET-031, TC-RET-034, TC-RET-035 |
| AC-08.1 | TC-RET-042, TC-RET-043, TC-RET-044, TC-RET-045 |
| AC-08.2 | TC-RET-046, TC-RET-047, TC-RET-048 |

### 3.2 Business rules, permissions and open points

| Spec ID | Test cases |
|---|---|
| BR-1 (clock starts at Closed/Cancelled only) | TC-RET-001, TC-RET-002, TC-RET-004 |
| BR-2 (max 90, shorter allowed, never longer) | TC-RET-016, TC-RET-017, TC-RET-018 |
| BR-3 (backups kept 7 days) | TC-RET-027 |
| BR-4 (Slack messages and exports outside control; UI says so) | TC-RET-039, TC-RET-018 |
| §3 Actors and permissions | TC-RET-022, TC-RET-023, TC-RET-036, TC-RET-040, TC-RET-045 |
| §6 Purge run log / OP-3 | TC-RET-015 |
| OP-1 (purge at period − 7) | followed in TC-RET-001, TC-RET-007, TC-RET-030 |
| OP-2 (retroactive change) | followed in TC-RET-019; TC-RET-020 blocked |
| OP-4 (period < 7 days) | TC-RET-021 blocked |
| OP-5 (merged duplicates) | TC-RET-029 blocked |

### 3.3 Testable non-functional requirements

| NFR | What is tested | Test cases |
|---|---|---|
| NFR-06 | Backups taken with RPO ≤ 1 h, restore within RTO ≤ 4 h, and only within the 7-day backup retention | TC-RET-027 |
| NFR-07 | No incident data or attachment file survives the purge; backups 7 days; non-incident records 90 days | TC-RET-007, TC-RET-009, TC-RET-025, TC-RET-026, TC-RET-027 |
| NFR-10 | Job emits logs and metrics; failures alert; delivery failures logged and retried | TC-RET-014, TC-RET-028, TC-RET-033 |

---

## 4. Test cases

### FR-ADM-06 — Daily purge (P0, MVP)

**TC-RET-001 — Closing an incident sets its delete-after and purge date**

| Field | Value |
|---|---|
| Traces to | AC-06.1, AC-06.5, BR-1, OP-1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | Retention period 90 days. INC-2026-0031 in Resolved, no delete-after. |
| Steps | 1. Deliver the "incident closed" event from `04` with closed at 2026-12-01 10:20 UTC. 2. Read the incident's retention dates. |
| Expected result | Delete after = 2027-03-01 10:20 UTC (closure + 90 days). Purge date = 2027-02-22 10:20 UTC (day 83). Values are stored in UTC. |
| Notes | Follows OP-1 provisional reading (purge at period − 7 days). |

**TC-RET-002 — Cancelling an incident sets its delete-after**

| Field | Value |
|---|---|
| Traces to | AC-06.1, BR-1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | INC-2026-0041 in Investigating; retention period 90 days. |
| Steps | 1. Deliver the "incident cancelled" event with cancelled at 2026-12-22 07:00 UTC. 2. Read retention dates. |
| Expected result | Delete after = 2027-03-22 07:00 UTC; purge date = 2027-03-15 07:00 UTC. |
| Notes | — |

**TC-RET-003 — Open states have no delete-after date**

| Field | Value |
|---|---|
| Traces to | AC-06.2 |
| Level | Unit |
| Priority | P0 |
| Preconditions | Four incidents, one each in Investigating, Identified, Mitigated and Resolved. |
| Steps | 1. Deliver each state-change event. 2. Read retention dates for each. |
| Expected result | Delete after and purge date are empty for all four. |
| Notes | — |

**TC-RET-004 — The daily job never deletes an incident that is not closed**

| Field | Value |
|---|---|
| Traces to | AC-06.2, BR-1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0010 Mitigated since 2026-05-01 (over 230 days); INC-2026-0042 open; INC-2026-0019 Resolved for 42 days. |
| Steps | 1. Run the daily purge job at 2026-12-22 02:00 UTC. 2. Query each incident and its related records. |
| Expected result | All three incidents and all their records still exist. The run log shows 0 incidents deleted. |
| Notes | — |

**TC-RET-005 — Reopen clears the deletion date; closing again sets it from the new closure time**

| Field | Value |
|---|---|
| Traces to | AC-06.3 |
| Level | Unit |
| Priority | P0 |
| Preconditions | INC-2026-0031 Closed 2026-12-01 10:20 UTC with delete-after set. |
| Steps | 1. Deliver an "incident reopened" event at 2026-12-10 09:00 UTC. 2. Read retention dates. 3. Deliver "incident closed" at 2026-12-20 12:00 UTC. 4. Read retention dates. |
| Expected result | After step 1: delete after and purge date are empty. After step 3: delete after = 2027-03-20 12:00 UTC; purge date = 2027-03-13 12:00 UTC. |
| Notes | Tests this module's handling of the reopen event in isolation. Whether `04` allows reopening a Closed incident is that module's OP-2; see TC-RET-006. |

**TC-RET-006 — Reopen of a Closed incident through the product**

| Field | Value |
|---|---|
| Traces to | AC-06.3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0031 Closed. Ravi Kumar logged in. |
| Steps | 1. Reopen INC-2026-0031 from the incident page. 2. Confirm no deletion date or banner shows. 3. Close it again. |
| Expected result | No deletion date while reopened; a new date from the new closure time after step 3. |
| Notes | **Blocked by 04 OP-2** (whether a Closed incident can be reopened is not specified; `04` currently allows reopen only from Resolved). |

**TC-RET-007 — Purge boundary at day 83**

| Field | Value |
|---|---|
| Traces to | AC-06.4, AC-06.5, NFR-07, OP-1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 Closed 2026-12-01 10:20 UTC; purge date 2027-02-22 10:20 UTC. |
| Steps | 1. Run the job at 2027-02-21 10:21 UTC (day 82). 2. Run the job at 2027-02-22 10:19 UTC (1 minute before the purge instant). 3. Run the job at 2027-02-22 10:21 UTC. |
| Expected result | After steps 1 and 2 the incident and all its records exist. After step 3 the incident and all its records are gone. |
| Notes | Follows OP-1 (purge at day 83, not day 90). |

**TC-RET-008 — Purge deletes every record tied to the incident**

| Field | Value |
|---|---|
| Traces to | AC-06.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 with the full set of related records listed in the fixtures; purge date passed. |
| Steps | 1. Run the daily purge job. 2. Query each store for records tied to INC-2026-0031. |
| Expected result | Zero records remain for each of: incident, timeline entries (including hidden ones), status updates, comments, subscriptions to the incident, action items (all statuses), attachments, postmortem, postmortem comments, severity change requests, roles, pages, notification records, audit entries tied to the incident, search index entries. |
| Notes | Each record type is removed through the owning module's deletion hook (Spec §7, §10). |

**TC-RET-009 — Attachment files are removed from object storage**

| Field | Value |
|---|---|
| Traces to | AC-06.4, NFR-07 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 has one file attachment stored in object storage; purge date passed. |
| Steps | 1. Note the attachment's storage key. 2. Run the purge job. 3. Request the object by its key directly from object storage. |
| Expected result | The object does not exist. Any previously issued download link returns "not found". |
| Notes | — |

**TC-RET-010 — Purged incident disappears from search, lists and reports**

| Field | Value |
|---|---|
| Traces to | AC-06.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 is findable by full-text search for "replica lag"; purge date passed. |
| Steps | 1. Run the purge job. 2. Search "replica lag". 3. Load the incident list with no filters. |
| Expected result | An "incident purged" event is published and consumed by `10-dashboards-reporting`. The search returns no result for INC-2026-0031 and the list does not show it. |
| Notes | — |

**TC-RET-011 — Purge leaves other incidents and other records untouched**

| Field | Value |
|---|---|
| Traces to | AC-06.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 due; INC-2026-0042, INC-2026-0038 and INC-2026-0030 (not yet due) present. Users, teams, services, rotas present. Jordan Lee also subscribed to the Payments API service. |
| Steps | 1. Run the purge job at 2027-02-22 10:21 UTC. 2. Count records for every other incident and for users, teams, services and rotas. |
| Expected result | All other incidents and their records are unchanged. Users, teams, services, rotas and Jordan Lee's service subscription are unchanged. |
| Notes | INC-2026-0030's purge instant is 20:00 UTC the same day, so it remains. |

**TC-RET-012 — Deletion is permanent; no restore**

| Field | Value |
|---|---|
| Traces to | AC-06.7 |
| Level | Integration and E2E |
| Priority | P0 |
| Preconditions | INC-2026-0031 purged. Priya Nair (Admin) logged in. |
| Steps | 1. Request INC-2026-0031 by its key through the API. 2. Open its old URL in the browser. 3. Inspect the Admin console and the API list for any restore or undelete action. |
| Expected result | Step 1 returns "not found" (404). Step 2 shows a not-found page. No restore action exists in the UI or API. |
| Notes | — |

**TC-RET-013 — Re-running the job on the same day deletes nothing new and fails nothing**

| Field | Value |
|---|---|
| Traces to | AC-06.8 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 due. |
| Steps | 1. Run the job at 2027-02-22 10:21 UTC. 2. Run it again at 2027-02-22 10:30 UTC. 3. Run it twice in parallel at 10:40 UTC. |
| Expected result | First run deletes 1 incident. Later runs report 0 deleted and finish with success. No errors, no duplicate log entries for the same deletion, no duplicate "incident purged" events. |
| Notes | — |

**TC-RET-014 — A failed deletion is completed by the next run and raises an alert**

| Field | Value |
|---|---|
| Traces to | AC-06.4, AC-06.8, NFR-10 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 due. Object storage set to fail on delete. |
| Steps | 1. Run the job. 2. Check logs, metrics and alerts. 3. Restore object storage. 4. Run the job again. |
| Expected result | Step 1: the run is recorded as failed for one incident; an error log and a failure metric are emitted and an alert is raised; the incident is still due. Step 4: the remaining records and the file are deleted; the run succeeds. |
| Notes | — |

**TC-RET-015 — Purge run log holds only the date and a count**

| Field | Value |
|---|---|
| Traces to | Spec §6 (Purge run log), OP-3 |
| Level | Unit |
| Priority | P0 |
| Preconditions | One purge run that deleted INC-2026-0031. |
| Steps | 1. Read the purge run log entry. |
| Expected result | The entry holds the run date and the count of incidents deleted (1), plus run outcome. It contains no display key, title, description or any other incident content. |
| Notes | Follows OP-3 provisional reading (counts only). |

**TC-RET-016 — Admin sets a shorter retention period**

| Field | Value |
|---|---|
| Traces to | AC-06.6, BR-2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Priya Nair (Admin) authenticated; period 90. |
| Steps | 1. Set the retention period to 30 days. 2. Read the setting. 3. Close a new incident at 2026-12-22 10:00 UTC. |
| Expected result | Setting saved as 30. The new incident gets delete after = 2027-01-21 10:00 UTC and purge date = 2027-01-14 10:00 UTC (day 23). |
| Notes | Follows OP-1 (period − 7). |

**TC-RET-017 — Values above 90 days are rejected; 90 is accepted**

| Field | Value |
|---|---|
| Traces to | AC-06.6, BR-2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Admin authenticated; period 30. |
| Steps | 1. Submit 91. 2. Submit 365. 3. Read the setting. 4. Submit 90. |
| Expected result | Steps 1 and 2 are rejected with a validation error ("Retention period cannot be more than 90 days") and nothing changes (setting still 30). Step 4 succeeds. |
| Notes | — |

**TC-RET-018 — Settings screen shows the validation error and the retention notes**

| Field | Value |
|---|---|
| Traces to | AC-06.6, BR-2, BR-4 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Priya Nair logged in. |
| Steps | 1. Open Admin → Data retention. 2. Type 91 and press Save. |
| Expected result | The field is labelled with its unit (days) and the 90-day maximum. An error message under the field, linked to it and announced to screen readers, says the value cannot exceed 90 days. The saved value is unchanged. The screen states that exported files and Slack messages are outside the tool's control. |
| Notes | design.html Screen 4. |

**TC-RET-019 — A changed period updates the dates of all closed incidents**

| Field | Value |
|---|---|
| Traces to | AC-06.1, AC-06.6, OP-2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Period 90. INC-2026-0031 (closed 2026-12-01 10:20 UTC) and INC-2026-0030 (closed 2026-12-01 20:00 UTC) closed; INC-2026-0042 open. |
| Steps | 1. Admin sets period to 60. 2. Read the dates of all three incidents. 3. Admin sets period back to 90. 4. Read the dates again. |
| Expected result | After step 1: INC-2026-0031 delete after = 2027-01-30 10:20 UTC, purge date = 2027-01-23 10:20 UTC; INC-2026-0030 recomputed the same way; INC-2026-0042 still has no date. After step 3: dates return to closure + 90 / day 83. |
| Notes | Follows OP-2 as written in AC-06.6 (applies to all closed incidents); the OP remains open. |

**TC-RET-020 — Shortening the period brings purge dates inside or before the warning window**

| Field | Value |
|---|---|
| Traces to | AC-06.6, AC-07.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Today 2027-01-30; INC-2026-0031 closed 2026-12-01 with no warning sent yet. |
| Steps | 1. Admin sets period to 45 days (purge date becomes 2027-01-08, already passed). 2. Run the daily jobs. |
| Expected result | Not defined: whether the incident is purged at once without the 14-day warning, or warned first. |
| Notes | **Blocked by OP-2.** |

**TC-RET-021 — Retention period shorter than 7 days**

| Field | Value |
|---|---|
| Traces to | AC-06.5, AC-06.6 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Admin authenticated. |
| Steps | 1. Submit periods of 6, 1 and 0 days. |
| Expected result | Not defined: the period − 7 rule gives a negative purge day. |
| Notes | **Blocked by OP-4.** |

**TC-RET-022 — Only Admins can read or change the retention setting (server-side)**

| Field | Value |
|---|---|
| Traces to | §3 (Set retention period), AC-06.6 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Tokens for Ravi Kumar (Responder) and Jordan Lee (Viewer). |
| Steps | 1. As Ravi, call the API to change the period to 30. 2. As Jordan, do the same. 3. As each, call the API to read the settings. |
| Expected result | Every call returns 403. The setting is unchanged. |
| Notes | — |

**TC-RET-023 — Non-Admins cannot reach the retention screen**

| Field | Value |
|---|---|
| Traces to | §3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Ravi Kumar logged in. |
| Steps | 1. Look at the top navigation. 2. Enter the Admin → Data retention URL directly. |
| Expected result | No Admin nav item. The direct URL shows a "You don't have access" (403) page with a link back to Home; no setting is shown. |
| Notes | design.html Screen 4c. |

**TC-RET-024 — Changing the retention period writes an audit entry**

| Field | Value |
|---|---|
| Traces to | AC-06.6 (via `01` audit write) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Priya Nair authenticated; period 90. |
| Steps | 1. Set period to 60. 2. Read the audit log. |
| Expected result | One audit entry: actor Priya Nair, action "retention period changed", before 90, after 60, timestamp. A rejected value (91) writes no entry. |
| Notes | Audit entry format is owned by `01-access-administration` (its AC-05.1). |

**TC-RET-025 — Administrative audit entries are deleted 90 days after they are written**

| Field | Value |
|---|---|
| Traces to | AC-06.9, NFR-07 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Audit entries written 2026-09-23 10:00 UTC and 2026-09-24 10:00 UTC (not tied to any incident). |
| Steps | 1. Run the daily job at 2026-12-22 10:01 UTC. 2. Query the audit log. |
| Expected result | The 2026-09-23 entry (90 days + 1 min old) is gone; the 2026-09-24 entry (89 days old) remains. Audit entries tied to open incidents are not touched by this rule. |
| Notes | — |

**TC-RET-026 — Application logs are kept 90 days from when written**

| Field | Value |
|---|---|
| Traces to | AC-06.9, NFR-07 |
| Level | Integration (operational check) |
| Priority | P0 |
| Preconditions | Access to the deployment's log store configuration. |
| Steps | 1. Read the log store's retention setting. 2. Look for log lines older than 90 days. |
| Expected result | Retention is 90 days or less; no log line older than 90 days exists. |
| Notes | — |

**TC-RET-027 — Backups are kept 7 days and meet RPO and RTO**

| Field | Value |
|---|---|
| Traces to | BR-3, NFR-06, NFR-07 |
| Level | Integration (operational check) |
| Priority | P0 |
| Preconditions | Access to backup configuration in a staging environment. |
| Steps | 1. Read the backup retention setting. 2. List existing backups. 3. Check the interval between backups or the log-shipping lag. 4. Run a restore drill from the most recent backup and time it. |
| Expected result | Backup retention is 7 days; no backup older than 7 days exists; data loss window ≤ 1 h; restore completes within 4 h. |
| Notes | — |

**TC-RET-028 — The job emits logs and metrics on every run**

| Field | Value |
|---|---|
| Traces to | NFR-10 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Metrics and log collection active. |
| Steps | 1. Run the purge job once with 1 incident due and once with none. |
| Expected result | Each run emits a start and end log line, a run-outcome metric and a deleted-count metric. Log lines hold no incident content (consistent with OP-3). |
| Notes | — |

**TC-RET-029 — Purging merged duplicate incidents**

| Field | Value |
|---|---|
| Traces to | AC-06.4 |
| Level | Integration |
| Priority | P1 |
| Preconditions | A duplicate merged into a primary incident; the two have different closure times. |
| Steps | 1. Run the purge job when only one of them is due. |
| Expected result | Not defined: whether the duplicate is purged with its primary or on its own closure. |
| Notes | **Blocked by OP-5.** Merge is P1 (FR-INC-06). |

### FR-ADM-07 — Pre-deletion warning (P1, v1)

**TC-RET-030 — Warning is sent 14 days before the purge date**

| Field | Value |
|---|---|
| Traces to | AC-07.1, OP-1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0031 with purge date 2027-02-22 10:20 UTC; warning instant 2027-02-08 10:20 UTC. |
| Steps | 1. Run the warning job at 2027-02-08 10:19 UTC. 2. Run it at 2027-02-08 10:21 UTC. |
| Expected result | Step 1 sends nothing. Step 2 sends warnings. |
| Notes | "Before deletion" is measured from the purge date that the banner shows (OP-1 provisional reading). |

**TC-RET-031 — Warning recipients: the IC and owners of open action items, once each**

| Field | Value |
|---|---|
| Traces to | AC-07.1, AC-07.4 |
| Level | Unit |
| Priority | P1 |
| Preconditions | INC-2026-0031: IC Ravi Kumar; open items owned by Mei Tanaka (Open) and Ravi Kumar (In Progress); Sam Ortiz owns only a Done item. |
| Steps | 1. Compute the recipients. |
| Expected result | Recipients are exactly Ravi Kumar and Mei Tanaka. Ravi receives one warning, not two. Sam Ortiz and Jordan Lee (subscriber) receive none. |
| Notes | — |

**TC-RET-032 — Warning goes in-app, by email and by Slack, and says what to do**

| Field | Value |
|---|---|
| Traces to | AC-07.1, AC-07.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Warning instant passed for INC-2026-0031. |
| Steps | 1. Run the warning job. 2. Inspect the in-app notification, email and Slack DM for Mei Tanaka. |
| Expected result | All three channels carry: display key and title, the deletion date in the recipient's time zone with the zone (22 Feb 2027, IST), a statement that the incident and everything attached to it will be permanently deleted, the sentence that open follow-ups must be moved to an external tracker to keep them, and a link to the incident. |
| Notes | Slack delivery uses `02` (Slack is P1). |

**TC-RET-033 — Slack failure does not stop the other channels**

| Field | Value |
|---|---|
| Traces to | AC-07.1, NFR-10 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Slack sender set to fail. |
| Steps | 1. Run the warning job. 2. Check in-app and email. 3. Check logs. 4. Restore Slack and let `02` retry. |
| Expected result | In-app and email arrive. The Slack failure is logged and retried by `02`; after step 4 the Slack DM is delivered once. The warning is not sent again on the other channels. |
| Notes | Retry count and back-off are `02` OP-3. |

**TC-RET-034 — Re-running the warning job sends nothing new**

| Field | Value |
|---|---|
| Traces to | AC-07.4 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Warnings sent for INC-2026-0031 on 2027-02-08. |
| Steps | 1. Run the warning job again the same day. 2. Run it daily from 2027-02-09 to 2027-02-21. |
| Expected result | No further warnings to Ravi Kumar or Mei Tanaka for this closure. |
| Notes | — |

**TC-RET-035 — A new closure can warn again**

| Field | Value |
|---|---|
| Traces to | AC-07.4, AC-06.3 |
| Level | Unit |
| Priority | P1 |
| Preconditions | Warnings already sent for closure 1 of INC-2026-0031. |
| Steps | 1. Deliver "reopened" then "closed" events (closure 2). 2. Advance the clock to 14 days before the new purge date. 3. Run the warning job. |
| Expected result | Ravi Kumar and the owners of then-open items receive one warning for closure 2. |
| Notes | E2E path depends on 04 OP-2 (see TC-RET-006). |

**TC-RET-036 — Everyone who can see the incident sees the banner during the window**

| Field | Value |
|---|---|
| Traces to | AC-07.2, §3 (See banner) |
| Level | E2E |
| Priority | P1 |
| Preconditions | Clock 2027-02-10; INC-2026-0031 in its warning window. |
| Steps | 1. Open INC-2026-0031 as Priya Nair, Ravi Kumar and Jordan Lee (Viewer). |
| Expected result | Each sees the banner "Deletes on 22 Feb 2027 (IST)" near the top of the incident page, with an icon and text (not color alone). Jordan Lee sees no edit controls. |
| Notes | design.html Screens 1 and 2. |

**TC-RET-037 — No banner before the window or on open incidents**

| Field | Value |
|---|---|
| Traces to | AC-07.2, AC-06.2 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Clock 2027-02-08 10:19 UTC. |
| Steps | 1. Open INC-2026-0031. 2. Open INC-2026-0042. 3. Advance clock to 10:21 UTC and reload INC-2026-0031. |
| Expected result | Steps 1 and 2: no banner. Step 3: banner shows. |
| Notes | — |

**TC-RET-038 — Banner date uses the viewer's time zone and shows the zone**

| Field | Value |
|---|---|
| Traces to | AC-07.2 |
| Level | Unit and E2E |
| Priority | P1 |
| Preconditions | INC-2026-0030 purge date 2027-02-22 20:00 UTC; clock in its warning window. |
| Steps | 1. Open INC-2026-0030 as Jordan Lee (IST). 2. Open it as UTC User. |
| Expected result | Jordan sees "Deletes on 23 Feb 2027 (IST)". UTC User sees "Deletes on 22 Feb 2027 (UTC)". |
| Notes | — |

**TC-RET-039 — Banner says exports and Slack messages are outside the tool's control**

| Field | Value |
|---|---|
| Traces to | BR-4 |
| Level | E2E |
| Priority | P1 |
| Preconditions | INC-2026-0031 in its warning window. |
| Steps | 1. Open the incident and read the banner. |
| Expected result | The banner states that exported files and Slack messages already posted are not deleted by System Tracker. |
| Notes | — |

**TC-RET-040 — Private incident: deletion date is not exposed to non-members**

| Field | Value |
|---|---|
| Traces to | AC-07.2, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 (private) closed and in its warning window (test setup). |
| Steps | 1. As Sam Ortiz (not a member) request the incident, including its deletion date. 2. As Alex Chen (member) do the same. |
| Expected result | Sam gets 403 and no date. Alex gets the incident with its deletion date. |
| Notes | — |

**TC-RET-041 — Banner on a 360 px mobile screen**

| Field | Value |
|---|---|
| Traces to | AC-07.2 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Mobile viewport 360 px wide; Mei Tanaka logged in; INC-2026-0031 in its window. |
| Steps | 1. Open the warning notification and follow its link. |
| Expected result | The banner is fully visible without horizontal scrolling; text wraps; the date and zone are readable. |
| Notes | design.html Screen 6. |

### FR-ADM-08 — Stuck in Resolved (P1, v1)

**TC-RET-042 — "More than 30 days" boundary**

| Field | Value |
|---|---|
| Traces to | AC-08.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0025 Resolved 2026-11-22 09:00 UTC. |
| Steps | 1. As Priya, load the list at 2026-12-22 08:59 UTC. 2. At 2026-12-22 09:00 UTC. 3. At 2026-12-22 09:01 UTC. |
| Expected result | Not listed in steps 1 and 2 (exactly 30 days is not "more than"). Listed in step 3. |
| Notes | — |

**TC-RET-043 — List shows the required columns, including private incidents for Admins**

| Field | Value |
|---|---|
| Traces to | AC-08.1 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Clock 2026-12-22 12:00 UTC. INC-2026-0019, INC-2026-0022 and INC-2026-0025 (private) resolved over 30 days ago; INC-2026-0038 resolved 3 days ago. |
| Steps | 1. As Priya, open Admin → Data retention → Resolved > 30 days. |
| Expected result | Three rows, each with display key (link to the incident), title, resolved at (in IST with zone, e.g. "10 Nov 2026 13:30 IST"), IC, postmortem owner and postmortem status. INC-2026-0022 shows no postmortem owner and "Not required". INC-2026-0025 is listed and marked private with a text label. INC-2026-0038 is absent. |
| Notes | design.html Screen 5. |

**TC-RET-044 — Empty list state**

| Field | Value |
|---|---|
| Traces to | AC-08.1 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Only the shared sample data (no incident resolved more than 30 days ago). |
| Steps | 1. Open the list as Priya. |
| Expected result | A clear empty-state message says no incident has been in Resolved for more than 30 days. |
| Notes | — |

**TC-RET-045 — The list is Admin-only (server-side)**

| Field | Value |
|---|---|
| Traces to | AC-08.1, §3 (See list) |
| Level | Integration |
| Priority | P1 |
| Preconditions | Tokens for Alex Chen (IC of INC-2026-0019) and Jordan Lee. |
| Steps | 1. Call the list API as each. |
| Expected result | 403 for both. |
| Notes | — |

**TC-RET-046 — Weekly reminder to the IC and postmortem owner**

| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0025 becomes listed at 2026-12-22 09:00 UTC; IC Sam Ortiz; postmortem owner Ravi Kumar. |
| Steps | 1. Run the reminder job on 2026-12-22 after 09:00 UTC. 2. Run it again the same day and every day to 2026-12-28. 3. Run it on 2026-12-29. |
| Expected result | Step 1: one reminder each to Sam and Ravi naming the incident and that it has been Resolved for more than 30 days without being closed. Step 2: no further reminders. Step 3: one more reminder each. |
| Notes | The Spec does not name the reminder channels; the test checks that `02` "send notification" is called once per person per week. |

**TC-RET-047 — Reminders stop after close or reopen**

| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0019 and INC-2026-0025 both listed and already reminded once. |
| Steps | 1. Close INC-2026-0019. 2. Reopen INC-2026-0025 (reopen window configured long enough to allow it). 3. Run the reminder job 7 days later. 4. Load the list. |
| Expected result | No reminders for either incident; neither appears on the list. |
| Notes | — |

**TC-RET-048 — Reminder recipients when there is no postmortem or the IC has changed**

| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Unit |
| Priority | P1 |
| Preconditions | INC-2026-0022 listed, no postmortem; IC reassigned from Ravi Kumar to Alex Chen. |
| Steps | 1. Compute reminder recipients. |
| Expected result | Only Alex Chen (current IC). Ravi Kumar is not reminded. |
| Notes | Current IC comes from `06`; postmortem owner from `09`. |
