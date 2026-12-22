# Module 10 — Dashboards, Search & Reporting — Test Cases

| Field | Value |
|---|---|
| Module | `10-dashboards-reporting` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** this file is the source from which unit, integration and E2E tests are written and run (test-first) to ensure the quality of the Dashboards, Search & Reporting module.

## 1. How to use

- Tests are written from these cases **before** the matching implementation task starts (see `tasks.md`, tasks T-RPT-001 and T-RPT-016).
- Every case traces to one or more IDs in this module's `Spec.md` (FR-RPT-*, AC-*, BR-*, NFR-*).
- A case **passes only when every expected result holds**.
- Cases marked **"Blocked by OP-n"** are written down but not automated until `Spec.md` resolves the open point. Where the Spec gives a provisional reading, the case follows it and cites the OP. Cases marked **"Blocked — Spec gap"** depend on a detail the Spec neither decides nor lists as an OP; they are reported for a new OP.
- Permission and privacy checks are tested on the **server** (403, or absence from results), not only in the UI.
- Levels: **Unit**, **Integration**, **E2E**. Timing checks are labelled "Integration / performance".

## 2. Test data and fixtures

Viewer time zone: IST (UTC+5:30). Clock "now" = 2026-12-22 10:20 UTC (15:50 IST) unless stated.

| Fixture | Content |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder, Payments lead); Ravi Kumar (Responder, Platform lead); Jordan Lee (Viewer, Support lead) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Services | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1, depends on Payments API and Auth Service); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3) |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 09:14 UTC (14:44 IST) by Alex Chen; Payments API Major Outage, Checkout Web Degraded; IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka; next update due 10:15 UTC (so overdue at 10:20 UTC) |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 06:02 UTC; Reporting Service Degraded; IC Ravi Kumar |
| INC-2026-0040 | "Suspicious admin logins", SEV2, **private**, Investigating; invited: Ravi Kumar; not invited: Alex, Sam, Mei, Jordan |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC; Auth Service; postmortem In Review, category "config" |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01; live-data purge 2027-02-22 (day 83) |
| Action items | On INC-2026-0042: "Roll back payment gateway config" owner Alex Chen, In Progress; "Confirm card retries are safe" owner Alex Chen, Blocked; "Notify card network" owner Alex Chen, Done. Follow-up from INC-2026-0038: "Add alert on SSO certificate expiry" owner Mei Tanaka, Open. |
| Hidden entry | On INC-2026-0041 a timeline note containing "zebra-token" hidden by an Admin |
| Extra fixture for sort | INC-T-A: SEV2, Mitigated, declared 2026-12-22 04:00 UTC; INC-T-B: SEV2, Investigating, declared 2026-12-22 08:00 UTC (non-private) |
| Load fixture | 1,000 users, 50 active incidents (NFR-04) |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-RPT-001, TC-RPT-002, TC-RPT-010 |
| AC-01.2 | TC-RPT-003, TC-RPT-004 |
| AC-01.3 | TC-RPT-005 |
| AC-01.4 | TC-RPT-006 |
| AC-01.5 | TC-RPT-007, TC-RPT-008 |
| AC-01.6 | TC-RPT-009 |
| AC-02.1 | TC-RPT-015 to TC-RPT-022 |
| AC-02.2 | TC-RPT-023 |
| AC-02.3 | TC-RPT-024 |
| AC-02.4 | TC-RPT-026 |
| AC-03.1 | TC-RPT-029, TC-RPT-030, TC-RPT-031, TC-RPT-032 |
| AC-03.2 | TC-RPT-033 |
| AC-03.3 | TC-RPT-034 |
| AC-03.4 | TC-RPT-035 |
| AC-03.5 | TC-RPT-036 |
| AC-04.1 | TC-RPT-040, TC-RPT-041 |
| AC-04.2 | TC-RPT-042 |
| AC-04.3 | TC-RPT-043 |
| BR-1 | TC-RPT-001 |
| BR-2 | TC-RPT-001, TC-RPT-002 |
| BR-3 | TC-RPT-012 |
| §3 permissions (Viewer access; private incidents) | TC-RPT-008, TC-RPT-025, TC-RPT-028, TC-RPT-037, TC-RPT-038, TC-RPT-042, TC-RPT-044, TC-RPT-046 |
| §7 interfaces (incident purged by `11`) | TC-RPT-026, TC-RPT-039 |

### 3.2 Testable non-functional requirements

| NFR | What is checked | Test cases |
|---|---|---|
| NFR-02 (< 2 s page load) | Home dashboard and incident list load under 2 s at p95 | TC-RPT-011, TC-RPT-027 |
| NFR-03 (≤ 2 s live) | New incident and changes appear on the dashboard within 2 s | TC-RPT-007 |
| NFR-04 (1,000 users, 50 active incidents) | Load fixture used for timing tests | TC-RPT-011, TC-RPT-027 |
| NFR-05 (private, OWASP) | Private incidents absent for non-invited users in dashboard, list, search, reports, export; CSV formula-injection safe | TC-RPT-008, 025, 037, 042, 045 |
| NFR-07 (retention) | Purged incidents absent from list, search, reports | TC-RPT-026, TC-RPT-036, TC-RPT-039 |
| NFR-08 (mobile) | Home dashboard usable at 360 px | TC-RPT-013 |
| NFR-09 (no colour-only) | Severity and status text + glyph | TC-RPT-014 |

### 3.3 Open points and gaps

| Item | Effect | Test cases |
|---|---|---|
| OP-1 sort direction | Provisional reading followed: oldest first within severity | TC-RPT-002 |
| OP-2 Resolved as active | Provisional reading followed: excluded | TC-RPT-001 |
| OP-3 Viewer reports and CSV | Blocked | TC-RPT-038, TC-RPT-044 |
| OP-4 time buckets | Blocked | TC-RPT-032 |
| OP-5 team filter meaning | Blocked (filter); report "by team" blocked by the same ambiguity | TC-RPT-018, TC-RPT-031 |
| Gap G-1: which date the date-range filter uses | Blocked — Spec gap | TC-RPT-020 |
| Gap G-2: follow-up completion rate formula | Partly blocked — Spec gap | TC-RPT-035 |

## 4. Test cases

### FR-RPT-01 — Home dashboard (P0)

#### TC-RPT-001 — Active incidents only, sorted by severity
| Field | Value |
|---|---|
| Traces to | AC-01.1, BR-1, BR-2, OP-2 (provisional reading) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Fixtures loaded. Logged in as Alex Chen. |
| Steps | 1) Open Home. |
| Expected result | Active list shows INC-2026-0042 (SEV1) first, then SEV2 incidents INC-T-A and INC-T-B, then INC-2026-0041 (SEV3). INC-2026-0038 (Resolved), INC-2026-0031 (Closed) and INC-2026-0040 (private, not invited) are absent. |
| Notes | Resolved excluded per OP-2 provisional reading. |

#### TC-RPT-002 — Same severity sorted oldest first
| Field | Value |
|---|---|
| Traces to | AC-01.1, BR-2, OP-1 (provisional reading) |
| Level | Unit |
| Priority | P0 |
| Preconditions | INC-T-A (SEV2, declared 04:00 UTC), INC-T-B (SEV2, declared 08:00 UTC). |
| Steps | 1) Sort the active list. |
| Expected result | INC-T-A appears before INC-T-B. |
| Notes | Oldest first per OP-1 provisional reading. Age is measured from "declared at". |

#### TC-RPT-003 — Row content
| Field | Value |
|---|---|
| Traces to | AC-01.2, NFR-09 |
| Level | E2E |
| Priority | P0 |
| Preconditions | As TC-RPT-001. |
| Steps | 1) Inspect the INC-2026-0042 row. |
| Expected result | Row shows "INC-2026-0042", "Card payments failing at checkout", "◆ SEV1", "🎯 Identified", "Payments API, Checkout Web", "IC Alex Chen", age "1 h 06 min". |
| Notes | — |

#### TC-RPT-004 — "Update overdue" badge
| Field | Value |
|---|---|
| Traces to | AC-01.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 next update due 10:15 UTC; overdue flag provided by `07-communication`. |
| Steps | 1) Set clock to 10:14 UTC and open Home. 2) Set clock to 10:16 UTC (07 raises the overdue flag). 3) Sam Ortiz publishes an update (flag cleared). |
| Expected result | Step 1: no badge. Step 2: the row shows "⏰ Update overdue" within 2 s. Step 3: the badge disappears within 2 s. |
| Notes | The overdue flag depends on FR-COM-04 (P1); this case runs in v1. |

#### TC-RPT-005 — My roles
| Field | Value |
|---|---|
| Traces to | AC-01.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Fixtures. |
| Steps | 1) Open Home as Alex Chen. 2) As Sam Ortiz. 3) Unassign Sam's Comms Lead role, then reload Sam's Home. |
| Expected result | Alex: "INC-2026-0042 — Incident Commander". Sam: "INC-2026-0042 — Communications Lead". After step 3 Sam's My roles is empty and shows an empty state. |
| Notes | — |

#### TC-RPT-006 — My open action items
| Field | Value |
|---|---|
| Traces to | AC-01.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Alex's action items as in fixtures. |
| Steps | 1) Open Home as Alex. 2) Select "View all my action items". |
| Expected result | Shows "Roll back payment gateway config" (In Progress) and "Confirm card retries are safe" (Blocked); does not show "Notify card network" (Done). Each status has a text label. Step 2 opens the My actions view of `08-action-tracking`. |
| Notes | Won't Do items are also excluded (status not in Open / In Progress / Blocked). |

#### TC-RPT-007 — New incident appears live
| Field | Value |
|---|---|
| Traces to | AC-01.5, NFR-03, US-1 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Jordan Lee and Alex Chen have Home open. |
| Steps | 1) Ravi Kumar declares a SEV2 incident on Orders DB. 2) Ravi changes its status to Identified. |
| Expected result | Each change appears in both open dashboards within 2 s, in the correct sorted position, without a page refresh. |
| Notes | Measure p95 over 20 runs. |

#### TC-RPT-008 — Private incident only for invited members and Admins
| Field | Value |
|---|---|
| Traces to | AC-01.5, §3 (private), NFR-05 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 private; Ravi invited. |
| Steps | 1) Open Home as Priya (Admin), Ravi, Sam and Jordan. 2) Change INC-2026-0040 status; watch the live channels of all four. 3) Call the dashboard API as Sam. |
| Expected result | Priya and Ravi see INC-2026-0040 marked "🔒 Private"; Sam and Jordan do not. No live event about it reaches Sam's or Jordan's session. The API response for Sam does not contain it. |
| Notes | Private incidents are P1 (FR-INC-09). |

#### TC-RPT-009 — Declare incident entry point
| Field | Value |
|---|---|
| Traces to | AC-01.6, NFR-08 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Logged in as Alex Chen. |
| Steps | 1) On Home select "Declare incident". |
| Expected result | The declare form of `04-incident-management` opens in 1 click. |
| Notes | Whether the entry point is shown to Viewers follows `04` §3 / `01` OP-1. |

#### TC-RPT-010 — Empty state
| Field | Value |
|---|---|
| Traces to | AC-01.1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | No active incidents visible to the user. |
| Steps | 1) Open Home. |
| Expected result | Active incidents panel reads "No active incidents" with the "Declare incident" entry point; My roles and My open action items show their own empty states. |
| Notes | — |

#### TC-RPT-011 — Home loads under 2 s
| Field | Value |
|---|---|
| Traces to | NFR-02, NFR-04 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Load fixture: 1,000 users, 50 active incidents. |
| Steps | 1) Load Home 100 times as various users. |
| Expected result | p95 load time < 2 s. |
| Notes | — |

#### TC-RPT-012 — Times and age in the viewer's zone
| Field | Value |
|---|---|
| Traces to | BR-3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0042 declared 09:14 UTC. |
| Steps | 1) View Home as an IST user; hover or expand the declared time. 2) View as a UTC user. |
| Expected result | IST user sees "14:44 IST"; UTC user sees "09:14 UTC". Age is the same for both. |
| Notes | — |

#### TC-RPT-013 — Mobile home dashboard
| Field | Value |
|---|---|
| Traces to | NFR-08 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Viewport 360 px wide. |
| Steps | 1) Open Home. 2) Open INC-2026-0042 from the list. 3) Open "Declare incident". |
| Expected result | No horizontal scrolling; each row shows key, title, severity and status labels; each step is one tap. |
| Notes | — |

#### TC-RPT-014 — Severity and status never colour-only
| Field | Value |
|---|---|
| Traces to | NFR-09 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Home, list and reports screens. |
| Steps | 1) Inspect every severity and status indicator. 2) Run an automated WCAG 2.1 AA check. 3) Navigate by keyboard only. |
| Expected result | Every indicator has a glyph and text. No AA contrast failures. Every control is reachable with a visible focus outline. |
| Notes | — |

### FR-RPT-02 — Incident list and search (P0)

#### TC-RPT-015 — Filter by status
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Fixtures; Alex Chen. |
| Steps | 1) Filter status = Resolved. 2) Filter status = Closed. |
| Expected result | 1) Only INC-2026-0038. 2) Only INC-2026-0031. |
| Notes | — |

#### TC-RPT-016 — Filter by severity
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As above. |
| Steps | 1) Filter severity = SEV1. 2) Filter severity = SEV1 and SEV3. |
| Expected result | 1) INC-2026-0042 only. 2) INC-2026-0042 and INC-2026-0041. |
| Notes | — |

#### TC-RPT-017 — Filter by service
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As above. |
| Steps | 1) Filter service = Auth Service. 2) Filter service = Checkout Web. |
| Expected result | 1) INC-2026-0038. 2) INC-2026-0042. |
| Notes | — |

#### TC-RPT-018 — Filter by team
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Filter team = Platform. |
| Expected result | To be defined (owning team of affected services or IC's team). |
| Notes | **Blocked by OP-5.** |

#### TC-RPT-019 — Filter by tag
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 tagged "payments"; INC-2026-0041 tagged "reporting". |
| Steps | 1) Filter tag = payments. |
| Expected result | INC-2026-0042 only. |
| Notes | Tags are FR-INC-08 (P1); runs in v1. |

#### TC-RPT-020 — Filter by date range
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Filter date range 2026-12-19 to 2026-12-21. |
| Expected result | To be defined: the Spec does not name which incident date the range applies to (declared, resolved, closed). Boundary inclusion and time zone of the range must also be defined. |
| Notes | **Blocked — Spec gap G-1** (no OP yet; reported). |

#### TC-RPT-021 — Filter by IC
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As above. |
| Steps | 1) Filter IC = Ravi Kumar. |
| Expected result | INC-2026-0041 (and INC-2026-0040 only for users who can see it). |
| Notes | IC = current IC. |

#### TC-RPT-022 — Filters combine
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As above. |
| Steps | 1) Filter severity = SEV2 AND status = Resolved. 2) Add service = Payments API. 3) Clear all filters. |
| Expected result | 1) INC-2026-0038 only. 2) No results; empty state "No incidents match these filters" with "Clear filters". 3) All visible retained incidents. |
| Notes | — |

#### TC-RPT-023 — Full-text search on title, description and timeline
| Field | Value |
|---|---|
| Traces to | AC-02.2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042 description mentions "gateway timeout"; INC-2026-0038 timeline note mentions "certificate rotation". |
| Steps | 1) Search "card payments". 2) Search "gateway timeout". 3) Search "certificate rotation". 4) Search together with filter status = Identified. |
| Expected result | 1) INC-2026-0042 (title match). 2) INC-2026-0042 (description). 3) INC-2026-0038 (timeline). 4) Search and filters combine. |
| Notes | — |

#### TC-RPT-024 — Hidden timeline entries not searchable by non-Admins
| Field | Value |
|---|---|
| Traces to | AC-02.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Hidden note "zebra-token" on INC-2026-0041. |
| Steps | 1) Search "zebra-token" as Ravi Kumar. 2) As Priya Nair. 3) Hide a second entry and immediately search its text as Ravi. |
| Expected result | 1) No result. 2) INC-2026-0041 found. 3) No result once the hide is recorded (index updated on the hide event). |
| Notes | — |

#### TC-RPT-025 — Private incident not found by non-invited users
| Field | Value |
|---|---|
| Traces to | §3 (private), NFR-05 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 private. |
| Steps | 1) Search "admin logins" as Sam and as Jordan (UI and API). 2) As Ravi and Priya. |
| Expected result | 1) No result and no count leak (total shown excludes it). 2) Found. |
| Notes | — |

#### TC-RPT-026 — Only retained incidents listed; purge removes from list and index
| Field | Value |
|---|---|
| Traces to | AC-02.4, NFR-07, §7 (consumes "incident purged" from `11`) |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 Closed 2026-12-01; timeline text "replica lag". |
| Steps | 1) Clock 2027-02-21 (day 82): list Closed incidents and search "replica lag". 2) Clock 2027-02-22: `11` purges and emits "incident purged". Repeat step 1. |
| Expected result | 1) Found in both. 2) Absent from list and search; no index entries remain for it. |
| Notes | Purge date per `11-data-retention` OP-1 (day 83 reading). |

#### TC-RPT-027 — Incident list loads under 2 s
| Field | Value |
|---|---|
| Traces to | NFR-02, NFR-04 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Load fixture plus retained incidents. |
| Steps | 1) Load the list with no filter, with three filters, and with a search term, 100 times each. |
| Expected result | p95 < 2 s for each. |
| Notes | NFR-02 names the incident page; the same budget is applied to this page as a check, not a new requirement. |

#### TC-RPT-028 — Viewer can use list, filters and search but not change anything
| Field | Value |
|---|---|
| Traces to | §3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Jordan Lee (Viewer). |
| Steps | 1) Open the list, filter, search. |
| Expected result | All work; no edit controls are present. |
| Notes | — |

### FR-RPT-03 — Reports (P1)

#### TC-RPT-029 — Incident count by severity
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Fixtures (non-private view, Alex Chen). |
| Steps | 1) Open Reports, "Incidents by severity", whole retained period. |
| Expected result | SEV1 = 1, SEV2 = 4 (0038, 0031, INC-T-A, INC-T-B), SEV3 = 1, SEV4 = 0. Each bar labelled with severity text and value. |
| Notes | Totals only; bucketing over time is TC-RPT-032. |

#### TC-RPT-030 — Incident count by service
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | As above; INC-T-A and INC-T-B on Orders DB. |
| Steps | 1) Open "Incidents by service". |
| Expected result | Payments API 1, Checkout Web 1, Auth Service 1, Orders DB 3, Reporting Service 1, Notifications Worker 0. An incident with two services counts once per service. |
| Notes | Counting an incident once per affected service is the direct reading of "by service". |

#### TC-RPT-031 — Incident count by team
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | — |
| Steps | 1) Open "Incidents by team". |
| Expected result | To be defined. |
| Notes | **Blocked by OP-5** (the same "which team" question as the filter; OP-5 names only the filter — reported). |

#### TC-RPT-032 — Counts over time buckets
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | — |
| Steps | 1) View a count report over time. |
| Expected result | To be defined (day, week or month). |
| Notes | **Blocked by OP-4.** |

#### TC-RPT-033 — MTTA and MTTR trends
| Field | Value |
|---|---|
| Traces to | AC-03.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Three resolved incidents in scope with TTA 4, 6 and 8 min and TTR 60, 120 and 180 min (from `05` metrics). One incident in scope has no acknowledged time. |
| Steps | 1) Open MTTA/MTTR. |
| Expected result | MTTA = 6 min, MTTR = 120 min (means of incidents that have the metric). The incident without TTA is not counted in MTTA. Values shown with units. |
| Notes | Metric formulas follow `05-timeline-documentation` OP-1 proposed reading. Excluding incidents that lack a metric is required because a mean cannot include a missing value. |

#### TC-RPT-034 — Root cause breakdown
| Field | Value |
|---|---|
| Traces to | AC-03.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 "config"; INC-2026-0031 "capacity"; INC-2026-0040 (private) "human process". |
| Steps | 1) Open "Root cause breakdown" as Alex. 2) As Priya. |
| Expected result | 1) config 1, capacity 1. 2) config 1, capacity 1, human process 1. Category names match `09-postmortem`'s list. |
| Notes | How incidents without a category are shown is not specified; not asserted. |

#### TC-RPT-035 — Follow-up completion rate
| Field | Value |
|---|---|
| Traces to | AC-03.4 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Follow-up items from `08` within scope. |
| Steps | 1) Open "Follow-up completion rate". |
| Expected result | The report shows a rate based on Follow-up items (not Mitigation items) of retained incidents visible to the user. The exact formula (treatment of Won't Do, time window) is to be defined. |
| Notes | Scope part runs now; formula part **Blocked — Spec gap G-2** (reported). |

#### TC-RPT-036 — Report scope and on-screen statement
| Field | Value |
|---|---|
| Traces to | AC-03.5, NFR-07 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0031 Closed 2026-12-01. |
| Steps | 1) Clock 2027-02-21: open any report. 2) Clock 2027-02-22 after purge: open again. |
| Expected result | Each report states "Covers open incidents and incidents closed in the last 90 days." Step 1 counts INC-2026-0031; step 2 does not. |
| Notes | — |

#### TC-RPT-037 — Reports respect private visibility
| Field | Value |
|---|---|
| Traces to | §3 (private), NFR-05 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 private SEV2. |
| Steps | 1) Compare "by severity" SEV2 counts for Sam and Priya. |
| Expected result | Sam: 4. Priya: 5. |
| Notes | — |

#### TC-RPT-038 — Viewer access to reports
| Field | Value |
|---|---|
| Traces to | §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Jordan Lee. |
| Steps | 1) Open Reports; call the reports API. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-3.** |

#### TC-RPT-039 — Purge removes incident from reports
| Field | Value |
|---|---|
| Traces to | §7 (incident purged), NFR-07 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Any cached or pre-computed report values include INC-2026-0031. |
| Steps | 1) Deliver "incident purged" for INC-2026-0031 (and redeliver it once). |
| Expected result | All report values drop INC-2026-0031; the redelivery causes no error and no double subtraction. |
| Notes | — |

### FR-RPT-04 — CSV export (P1)

#### TC-RPT-040 — Export incident list with current filters
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Alex Chen; filter severity = SEV2. |
| Steps | 1) Export CSV. |
| Expected result | The file holds exactly the rows shown under the filter, one per incident, with a header row. |
| Notes | Column set not specified; the test asserts that each row matches a listed incident by display key. |

#### TC-RPT-041 — Export each report
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Reports screen. |
| Steps | 1) Export by severity, by service, MTTA/MTTR, root cause, follow-up rate. |
| Expected result | One CSV per report whose values equal the values on screen. |
| Notes | "By team" and buckets follow TC-RPT-031/032 once unblocked. |

#### TC-RPT-042 — Export respects private visibility
| Field | Value |
|---|---|
| Traces to | AC-04.2, NFR-05 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 private. |
| Steps | 1) Export the unfiltered list as Sam. 2) As Ravi. |
| Expected result | 1) No INC-2026-0040 row. 2) Row present. |
| Notes | — |

#### TC-RPT-043 — Retention notice on the export screen
| Field | Value |
|---|---|
| Traces to | AC-04.3 |
| Level | E2E |
| Priority | P1 |
| Preconditions | — |
| Steps | 1) Open the export dialog from the list and from a report. |
| Expected result | Both state that exported files are outside System Tracker's retention control. |
| Notes | — |

#### TC-RPT-044 — Viewer CSV export
| Field | Value |
|---|---|
| Traces to | §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Jordan Lee. |
| Steps | 1) Call the export API. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-3.** |

#### TC-RPT-045 — CSV is safe against formula injection
| Field | Value |
|---|---|
| Traces to | NFR-05 (OWASP) |
| Level | Unit |
| Priority | P1 |
| Preconditions | An incident titled "=HYPERLINK(evil)". |
| Steps | 1) Export the list. |
| Expected result | The title cell is neutralised so a spreadsheet does not evaluate it; the visible text is preserved. |
| Notes | — |

#### TC-RPT-046 — Unauthenticated access refused
| Field | Value |
|---|---|
| Traces to | §3, NFR-05 |
| Level | Integration |
| Priority | P0 |
| Preconditions | No session. |
| Steps | 1) Call the dashboard, list, search, report and export endpoints. |
| Expected result | Each returns 401; no data. |
| Notes | — |
