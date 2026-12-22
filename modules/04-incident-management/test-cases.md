# Module 04 — Incident Management — Test Cases

| Field | Value |
|---|---|
| Module | `04-incident-management` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the feature is implemented. A task in `tasks.md` is Done only when its listed cases pass.
- Every case maps to one or more IDs in this module's `Spec.md` (FR, AC, BR, NFR, US). If a case cannot be traced, it does not belong here.
- A case passes only when **every** expected result holds.
- Levels: **Unit** (one rule or service), **Integration** (API + database + queue + real-time, server-side), **E2E** (browser). "Integration / performance" cases measure timing in the performance suite.
- Permission denials are tested against the server (HTTP 403), never only by checking a hidden control.
- "Blocked by OP-n": the expected result depends on an open point in `Spec.md` §11; do not implement until the Spec is updated. "OP-n provisional" means the case follows the Spec's stated reading.
- Priority follows the FR: P0 = MVP, P1 = v1, P2 = Later.

## 2. Test data / fixtures

Viewer's time zone for display checks: **IST (UTC+5:30)**. Server clock is controllable in tests (for the 72 h window).

| Kind | Fixture |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder, Payments lead); Ravi Kumar (Responder, Platform lead); Jordan Lee (Viewer). A second Admin "Admin B" for "all Admins notified" checks |
| Teams / on-call | Payments: primary Mei Tanaka, secondary Alex Chen. Platform: primary Ravi Kumar, secondary Sam Ortiz |
| Services | Payments API (Payments); Checkout Web (Web); Auth Service (Platform); Orders DB (Platform); Notifications Worker (Platform); Reporting Service (Web) |
| Severities | Default SEV1–SEV4 per requirement.md §7 with descriptions and examples |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen; Payments API, Checkout Web; IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka; next update due 10:15 UTC |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 2026-12-22 06:02 UTC; IC Ravi Kumar |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC; postmortem In Review |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01 |
| INC-2026-0040 | "Suspicious admin logins", SEV2, private, Investigating; invited member Ravi Kumar |
| R-1 | An incident resolved at time T (clock set to T + 71:59 or T + 72:01 per case) |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-INC-001, TC-INC-002, TC-INC-003, TC-INC-004 |
| AC-01.2 | TC-INC-005 |
| AC-01.3 | TC-INC-001 |
| AC-01.4 | TC-INC-007, TC-INC-008 |
| AC-01.5 | TC-INC-009 |
| AC-01.6 | TC-INC-010 |
| AC-02.1 | TC-INC-011 |
| AC-02.2 | TC-INC-012, TC-INC-013, TC-INC-014 |
| AC-03.1 | TC-INC-015, TC-INC-017 |
| AC-03.2 | TC-INC-016 |
| AC-04.1 | TC-INC-018, TC-INC-019, TC-INC-020 |
| AC-04.2 | TC-INC-018, TC-INC-019 |
| AC-04.3 | TC-INC-021 |
| AC-04.4 | TC-INC-023 |
| AC-05.1 | TC-INC-025 |
| AC-05.2 | TC-INC-026, TC-INC-028, TC-INC-034 |
| AC-05.3 | TC-INC-029 |
| AC-05.4 | TC-INC-030 |
| AC-05.5 | TC-INC-032 |
| AC-05.6 | TC-INC-037, TC-INC-038 |
| AC-05.7 | TC-INC-039 |
| AC-06.1 | TC-INC-042, TC-INC-044 |
| AC-06.2 | TC-INC-042 |
| AC-06.3 | TC-INC-043 |
| AC-07.1 | TC-INC-045 |
| AC-08.1 | TC-INC-046 |
| AC-09.1 | TC-INC-047, TC-INC-048 |
| AC-09.2 | TC-INC-049, TC-INC-050, TC-INC-051 |
| AC-10.1 | TC-INC-052 |
| AC-10.2 | TC-INC-053 |
| AC-11.1 | TC-INC-054 |
| AC-11.2 | TC-INC-055, TC-INC-059 |
| AC-11.3 | TC-INC-056, TC-INC-057, TC-INC-061 |
| AC-11.4 | TC-INC-055, TC-INC-058 |
| AC-11.5 | TC-INC-060 |
| AC-12.1 | TC-INC-062, TC-INC-063, TC-INC-071, TC-INC-077 |
| AC-12.2 | TC-INC-064, TC-INC-065 |
| AC-12.3 | TC-INC-066 |
| AC-12.4 | TC-INC-067, TC-INC-068, TC-INC-069 |
| AC-12.5 | TC-INC-070 |
| Lifecycle table (§4 FR-INC-05) | TC-INC-026, TC-INC-027, TC-INC-028, TC-INC-031, TC-INC-032, TC-INC-033, TC-INC-034, TC-INC-035, TC-INC-036 |
| BR-1 | TC-INC-005 |
| BR-2 | TC-INC-001 |
| BR-3 | TC-INC-001, TC-INC-024 |
| BR-4 | TC-INC-038 |
| §3 permissions | TC-INC-006, TC-INC-022, TC-INC-040, TC-INC-044, TC-INC-057, TC-INC-069, TC-INC-071 |
| US-2 header | TC-INC-076 |

### 3.2 Testable non-functional requirements

| NFR | Test cases |
|---|---|
| NFR-02 (declare < 1 s, page < 2 s p95) | TC-INC-007, TC-INC-072 |
| NFR-03 (live within 2 s) | TC-INC-010, TC-INC-023, TC-INC-041 |
| NFR-04 (50 active incidents, 200 viewers) | TC-INC-072, TC-INC-073 |
| NFR-05 (private incidents server-side) | TC-INC-049, TC-INC-050, TC-INC-051 |
| NFR-08 (≤ 3 clicks, mobile) | TC-INC-008, TC-INC-075 |
| NFR-09 (severity/status not by color alone) | TC-INC-074 |

## 4. Test cases

Columns: ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes.

### 4.1 FR-INC-01 — Declare (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-001 | Declare with only title and severity | AC-01.1, AC-01.3, BR-2, BR-3 | Integration | P0 | Alex Chen logged in | 1) Submit title "Card payments failing at checkout", severity SEV1, nothing else. | Incident created; status Investigating; Alex Chen is the only IC; declared at = server time in UTC; declared by Alex Chen; delete after empty. | |
| TC-INC-002 | Title missing | AC-01.1 | Unit + Integration | P0 | Alex Chen | 1) Submit severity SEV2 with empty title. 2) Submit a title of only spaces. | Both rejected with "Title is required"; no incident and no display key consumed. | |
| TC-INC-003 | Severity missing | AC-01.1 | Unit + Integration | P0 | Alex Chen | 1) Submit a title with no severity. | Rejected with "Severity is required"; no incident created. | |
| TC-INC-004 | Declare with description and two services | AC-01.1 | Integration | P0 | Alex Chen | 1) Submit title, SEV1, description, Payments API and Checkout Web. | Incident has the description and both services listed as affected. | Per-service status set via `03`. |
| TC-INC-005 | Severity picker shows description and example | AC-01.2, BR-1 | E2E | P0 | Default severities | 1) Open Declare. 2) Open the severity picker. | Each of SEV1–SEV4 shows its glyph + label, definition and example from §7; after an Admin edits SEV3's description in `01`, the new text is shown. | |
| TC-INC-006 | Viewer cannot declare | §3, AC-01.1 | Integration | P0 | Jordan Lee (Viewer) | 1) Call the declare API. | HTTP 403; no incident. UI hides or disables "Declare incident" for Viewers. | OP-1 provisional (01-access-administration OP-1: Viewers cannot declare). |
| TC-INC-007 | Declare completes in under 1 s | AC-01.4, NFR-02 | Integration / performance | P0 | 50 active incidents loaded | 1) Declare 200 times. | p95 server time < 1 s. | |
| TC-INC-008 | Declare in ≤ 3 clicks and under 30 s | AC-01.4, NFR-08 | E2E | P0 | Any page, desktop and 360 px mobile | 1) Click "Declare incident". 2) Type title, pick severity. 3) Click "Declare". | Done in 3 clicks or fewer; a scripted user completes in under 30 s on both layouts. | |
| TC-INC-009 | On-call paged within 30 s | AC-01.5 | Integration / performance | P0 | Payments on-call primary Mei Tanaka | 1) Declare SEV1 with Payments API. | "Incident declared" event emitted once; Mei Tanaka receives in-app and email page within 30 s (Slack DM in v1). | Paging is done by `06`; this case checks the event and end-to-end timing. |
| TC-INC-010 | New incident appears live on home dashboard | AC-01.6, NFR-03 | Integration / performance | P0 | Jordan Lee has Home open | 1) Alex declares an incident. | It appears on Jordan's home dashboard within 2 s without refresh. | Home dashboard is in `10`. |

### 4.2 FR-INC-02 — Human-readable ID (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-011 | Display key format | AC-02.1 | Unit | P0 | Last key in 2026 is INC-2026-0041 | 1) Declare an incident on 2026-12-22. | Key = INC-2026-0042 (year + 4-digit zero-padded sequence). | |
| TC-INC-012 | Concurrent declarations get unique keys | AC-02.2 | Integration | P0 | — | 1) Declare 100 incidents in parallel. | 100 distinct keys; no key is assigned twice; no errors. | |
| TC-INC-013 | Key never changes | AC-02.2 | Integration | P0 | INC-2026-0042 | 1) Edit title, change status, change severity (Admin), merge another incident into it. | Key stays INC-2026-0042 throughout. | |
| TC-INC-014 | Sequence at year change | AC-02.2 | Unit | P0 | — | — | — | **Blocked by OP-3** (does the sequence restart each year?). |

### 4.3 FR-INC-03 — Created from an alert (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-015 | Alert creates incident through declare logic | AC-03.1 | Integration | P1 | `02` inbound webhook calls declare | 1) Deliver an alert with title and service. | Incident created with display key, status Investigating, same validations as manual declare, "incident declared" emitted. | Declarer/IC and severity assertions withheld: see TC-INC-017. |
| TC-INC-016 | Alert payload attached and visible | AC-03.2 | E2E | P1 | As TC-INC-015 | 1) Open the incident. | Original alert payload is attached and viewable on the incident. | |
| TC-INC-017 | Declarer and IC of an alert-created incident | AC-03.1 | Integration | P1 | — | — | — | **Blocked by OP-7** (and 02-notifications-integrations OP-2 for severity). |

### 4.4 FR-INC-04 — Edit (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-018 | Edit title; timeline records it | AC-04.1, AC-04.2 | Integration | P0 | Sam Ortiz on INC-2026-0042 | 1) Change the title. | Title updated; one timeline entry with Sam Ortiz, time, old and new title. | |
| TC-INC-019 | Edit description and impact summary | AC-04.1, AC-04.2 | Integration | P0 | Alex Chen | 1) Edit description. 2) Edit impact summary. | Both saved; two timeline entries with who, when, what changed. | |
| TC-INC-020 | Edit affected services through the edit path | AC-04.1 | Integration | P0 | Alex Chen | 1) Add Orders DB. | Service added and recorded (handled with `03`). | |
| TC-INC-021 | Severity not editable through edit | AC-04.3 | Integration | P0 | Priya Nair (Admin) and Alex Chen | 1) Send an edit that includes a severity value, as each user. | Severity unchanged for both; no severity timeline entry; for Alex, any severity change attempt returns 403 (see TC-INC-056). | |
| TC-INC-022 | Viewer cannot edit | §3 | Integration | P0 | Jordan Lee | 1) Call edit API on title. | HTTP 403; nothing changed; no timeline entry. | |
| TC-INC-023 | Edits appear live | AC-04.4, NFR-03 | Integration / performance | P0 | Jordan viewing INC-2026-0042 | 1) Sam edits the title. | Jordan sees the new title within 2 s, no refresh (p95 over 50 runs). | |
| TC-INC-024 | Times stored in UTC, shown in viewer's zone | BR-3 | E2E | P0 | INC-2026-0042 declared 09:14 UTC; viewer in IST | 1) View header and timeline. | "Declared 14:44 IST" shown with zone; API returns 09:14 UTC. | Display rule FR-DOC-05 in `05`. |

### 4.5 FR-INC-05 — Lifecycle (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-025 | Allowed forward transitions, including skips | AC-05.1, lifecycle table | Unit | P0 | — | 1) Try every forward pair: Investigating → Identified / Mitigated / Resolved; Identified → Mitigated / Resolved; Mitigated → Resolved; Resolved → Closed. | All accepted. | |
| TC-INC-026 | Invalid transitions rejected with no change | AC-05.2, lifecycle table | Unit + Integration | P0 | — | 1) Try Mitigated → Identified, Identified → Investigating, Investigating → Closed, Mitigated → Closed, Cancelled → Investigating, Cancelled → Resolved. | Each rejected with an error; status, timestamps and timeline unchanged. | |
| TC-INC-027 | Cancel needs a reason | Lifecycle table | Integration | P0 | Investigating incident | 1) Cancel with no reason. 2) Cancel with reason "Declared by mistake". | Step 1 rejected. Step 2 accepted; status Cancelled; reason on timeline. | |
| TC-INC-028 | Cancel not allowed from Resolved or Closed | AC-05.2, lifecycle table | Unit | P0 | Resolved and Closed incidents | 1) Cancel each with a reason. | Both rejected. | |
| TC-INC-029 | Transition records user, time, note | AC-05.3 | Integration | P0 | Alex Chen | 1) Move INC-2026-0042 to Mitigated with note "Rolled back config". | Timeline entry: Alex Chen, time (UTC), Identified → Mitigated, the note. A second transition without a note also succeeds. | |
| TC-INC-030 | Lifecycle timestamps set | AC-05.4 | Integration | P0 | — | 1) Move to Mitigated, Resolved, Closed. | Mitigated at, resolved at, closed at set to transition times (UTC). Skipping straight to Resolved sets resolved at. | Whether mitigated at is back-filled on a skip is not specified; not asserted. |
| TC-INC-031 | Reopen at 71:59 after resolution | Lifecycle table | Integration | P0 | R-1 at T + 71:59 | 1) Move Resolved → Investigating. | Accepted; status Investigating; timeline records reopen. | Boundary. |
| TC-INC-032 | Reopen at 72:01 is refused; new linked incident offered | AC-05.5, lifecycle table | Integration + E2E | P0 | R-1 at T + 72:01 | 1) Try Resolved → Investigating. 2) Accept the offer. | Step 1 rejected with "Reopen window has passed"; UI offers "Declare a new incident linked to INC-…". Step 2 opens Declare pre-linked to the old incident. | Link display depends on FR-INC-07 (P2) — see Spec inconsistency note in Plan.md §8. |
| TC-INC-033 | Reopen window is configurable | Lifecycle table | Integration | P0 | Admin sets window to 24 h | 1) Reopen at T + 23:59. 2) Reopen another at T + 24:01. | Step 1 accepted; step 2 rejected. | |
| TC-INC-034 | No reopen from Closed | AC-05.2, lifecycle table | Integration | P0 | INC-2026-0031 Closed | 1) Try Closed → Investigating. | Rejected; no change. | OP-2 provisional (reopen only from Resolved). |
| TC-INC-035 | Close gate: required postmortem not Published | Lifecycle table | Integration | P1 | INC-2026-0038 SEV2 Resolved, postmortem In Review | 1) Alex closes it. 2) Priya (Admin) closes with override and no reason. 3) Priya closes with override and reason. 4) Alex sends an override request. | 1 rejected naming the postmortem. 2 rejected (reason needed). 3 accepted; reason on timeline. 4 HTTP 403. | FR-PM-08 status from `09`. |
| TC-INC-036 | Close when postmortem not required | Lifecycle table | Integration | P1 | SEV3 Resolved incident, no postmortem | 1) Close it. | Accepted. | |
| TC-INC-037 | Closed or Cancelled sets delete after | AC-05.6 | Integration | P0 | — | 1) Close an incident at 2026-12-01 00:00 UTC. 2) Cancel another. | Delete after = closed/cancelled at + 90 days. | Banner date shown is set by `11` (its OP-1 uses day 83, e.g. INC-2026-0031 → 2027-02-22). |
| TC-INC-038 | Open incidents have no delete after; reopen clears it | AC-05.6, BR-4 | Integration | P0 | Open and Resolved incidents | 1) Check delete after on every non-Closed/Cancelled incident. | Always empty. | Reopen-after-close is blocked by OP-2, so "reopen clears it" is only reachable if OP-2 is resolved to allow it. |
| TC-INC-039 | Reaching Resolved emits "incident resolved" | AC-05.7 | Integration | P0 | SEV1 incident | 1) Resolve it. | Exactly one "incident resolved" event with incident and severity; `09` receives it. Re-sending the same request does not emit a second event. | |
| TC-INC-040 | Viewer cannot change status | §3 | Integration | P0 | Jordan Lee | 1) Call the transition API. | HTTP 403. | |
| TC-INC-041 | Status change appears live | NFR-03 | Integration / performance | P0 | Jordan viewing INC-2026-0042 | 1) Alex moves it to Mitigated. | Jordan sees "🩹 Mitigated" within 2 s. | |

### 4.6 FR-INC-06 — Merge duplicates (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-042 | Merge a duplicate into a primary | AC-06.1, AC-06.2 | Integration | P1 | Duplicate D of INC-2026-0042 | 1) Sam merges D into INC-2026-0042. | D's "merged into" = INC-2026-0042; D's timeline is still readable; primary shows a link to D's timeline. | |
| TC-INC-043 | Both timelines record the merge | AC-06.3 | Integration | P1 | As above | 1) Read both timelines. | Each has a merge entry with who and when. | |
| TC-INC-044 | Viewer cannot merge | §3, AC-06.1 | Integration | P1 | Jordan Lee | 1) Call merge API. | HTTP 403. | OP-6 provisional (responders may merge). |

### 4.7 FR-INC-07 — Link related incidents (P2)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-045 | Link two incidents | AC-07.1 | Integration + E2E | P2 | INC-2026-0042 and INC-2026-0041 | 1) Link them. 2) Remove the link. | Link shows on both; timeline of both records it; removal shows on both. Viewer call → 403. | OP-6 provisional. |

### 4.8 FR-INC-08 — Tags (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-046 | Add and remove free-form tags | AC-08.1 | Integration | P1 | Alex Chen | 1) Add "payments", "config-change". 2) Remove "config-change". 3) Filter incident list by "payments" (`10`). | Tags saved and removed; incident found by tag filter and search. | |

### 4.9 FR-INC-09 — Private incidents (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-047 | Admin marks an incident private and invites a member | AC-09.1 | Integration | P1 | Priya Nair | 1) Mark INC-2026-0040 private. 2) Invite Ravi Kumar. | Private flag set; Ravi is a member; timeline records both. | |
| TC-INC-048 | Responder (not Admin) marks private / invites | AC-09.1 | Integration | P1 | — | — | — | **Blocked by OP-4.** |
| TC-INC-049 | Non-member cannot see a private incident anywhere | AC-09.2, NFR-05 | Integration | P1 | Alex Chen and Jordan Lee not invited to INC-2026-0040 | 1) As each, request the incident, its timeline, updates, actions, evidence and postmortem via API. 2) Search for "Suspicious". 3) Open reports and the status page. | Step 1: HTTP 403 on every call. Steps 2–3: no trace of INC-2026-0040 (key, title, counts by title). | |
| TC-INC-050 | Members and Admins see everything | AC-09.2 | Integration | P1 | Ravi (member), Priya (Admin) | 1) Repeat TC-INC-049 step 1 as each. | All calls succeed with full data. | |
| TC-INC-051 | Notifications not sent to non-members | AC-09.2, NFR-05 | Integration | P1 | Jordan subscribed to all SEV1/SEV2 | 1) Post an update on INC-2026-0040. | Jordan receives nothing; Ravi (if subscribed) does. | |

### 4.10 FR-INC-10 — Customer impact fields (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-052 | Record impact fields | AC-10.1 | Integration | P1 | Alex Chen on INC-2026-0042 | 1) Set impact start 09:00 UTC, detection 09:10 UTC, users affected 12%, regions "EU, IN". | Saved and shown in viewer's zone (14:30 IST, 14:40 IST); timeline records the edit. | |
| TC-INC-053 | Impact fields feed metrics | AC-10.2 | Integration | P1 | As above | 1) Read metrics from `05`. | `05` receives impact start and detection time. | Formulas are `05` OP-1. |

### 4.11 FR-INC-11 — Admin-only severity changes (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-054 | Declarer sets initial severity | AC-11.1 | Integration | P0 | Alex Chen | 1) Declare with SEV2. | Severity SEV2; no Admin approval needed. | |
| TC-INC-055 | Admin changes severity with reason | AC-11.2, AC-11.4 | Integration | P0 | INC-2026-0041 SEV3 Investigating; Priya Nair | 1) Change to SEV2 with reason "Exports failing for all tenants". | Severity SEV2; timeline entry with old SEV3, new SEV2, Priya Nair, reason; audit entry. | |
| TC-INC-056 | IC (Responder) direct severity change → 403 | AC-11.3 | Integration | P0 | Alex Chen, IC of INC-2026-0042 | 1) Call the change-severity API. | HTTP 403; severity unchanged; no timeline entry. | US-1a. |
| TC-INC-057 | Viewer severity change → 403 | AC-11.3, §3 | Integration | P0 | Jordan Lee | 1) Call the change-severity API. | HTTP 403. | |
| TC-INC-058 | Admin change without reason rejected | AC-11.4 | Integration | P0 | Priya | 1) Change severity with an empty reason. | Rejected; no change. | |
| TC-INC-059 | Severity change allowed in every state before Closed | AC-11.2 | Integration | P0 | Incidents in Investigating, Identified, Mitigated, Resolved, Closed | 1) Priya changes severity on each. | Accepted for all except Closed (rejected). | Cancelled state not asserted (Spec silent). |
| TC-INC-060 | New paging and cadence apply at once | AC-11.5 | Integration | P0 | INC-2026-0041 SEV3 → SEV1 by Priya | 1) Change severity. | "Severity changed" emitted once; `06` applies SEV1 paging and `07` the 30-min cadence immediately. | |
| TC-INC-061 | Severity control read-only for Responders | AC-11.3, US-1a | E2E | P0 | Alex Chen on INC-2026-0042 | 1) Open the incident header. | Severity shown as a read-only badge with a "Request change" button; no direct edit control. Admin sees "Change severity". | |

### 4.12 FR-INC-12 — Severity change requests (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-062 | IC requests a change | AC-12.1 | Integration | P0 | Ravi Kumar, IC of INC-2026-0041 (SEV3) | 1) Request SEV1 with reason "Exports failing for all customers". | Pending request saved with requester, from SEV3, to SEV1, reason. | |
| TC-INC-063 | Request needs target and reason | AC-12.1 | Unit | P0 | — | 1) Request with a target severity but no reason. 2) Request with a reason but no target severity. | Both rejected; no request saved. | |
| TC-INC-064 | All Admins notified in-app and email | AC-12.2 | Integration / performance | P0 | Two Admins | 1) Submit TC-INC-062. | Both Admins get in-app and email notifications within 30 s. | |
| TC-INC-065 | Admins notified by Slack; degraded mode | AC-12.2 | Integration | P1 | Slack configured; then Slack made unreachable | 1) Submit a request with Slack up. 2) Repeat with Slack down. | 1: Slack DM to both Admins. 2: in-app still delivered; incident page works and shows the delivery-problem banner; Slack send queued for retry. | Slack is P1 (FR-INT-02); degraded mode behaviour is owned by `02` (NFR-11). |
| TC-INC-066 | Pending request shown on the incident | AC-12.3 | E2E + Integration | P0 | Pending SEV3 → SEV1 | 1) Any user with access opens the incident. 2) A second viewer has it open when the request is made. | Shows "Severity change requested: SEV3 → SEV1" with requester and reason; appears live within 2 s for the second viewer. | |
| TC-INC-067 | Admin approves | AC-12.4 | Integration | P0 | Pending request | 1) Priya approves. | Severity SEV1; request status approved, decided by Priya, decided at set; FR-INC-11 effects (TC-INC-060) occur; banner gone. | |
| TC-INC-068 | Admin rejects | AC-12.4 | Integration | P0 | Pending request | 1) Priya rejects. | Severity unchanged; request rejected with decider and time; banner gone. | |
| TC-INC-069 | Responder cannot approve or reject | AC-12.4, §3 | Integration | P0 | Alex Chen | 1) Call approve. 2) Call reject. | Both HTTP 403. | |
| TC-INC-070 | Request and outcome on timeline and audit | AC-12.5 | Integration | P0 | After TC-INC-067 | 1) Read timeline and audit log. | Timeline: request (requester, from, to, reason) and outcome (deciding Admin). Audit: same two records. | Audit log is P1 in `01` (FR-ADM-05). |
| TC-INC-071 | Viewer cannot request | AC-12.1, §3 | Integration | P0 | Jordan Lee | 1) Call request API. | HTTP 403. | |
| TC-INC-077 | Second pending request on the same incident | AC-12.1 | Integration | P0 | — | — | — | **Blocked by OP-5.** |

### 4.13 Cross-cutting and non-functional

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-INC-072 | Incident page loads under 2 s with 200 viewers | NFR-02, NFR-04 | Integration / performance | P0 | INC-2026-0042 with 500 timeline entries; 200 concurrent viewers connected | 1) Load the page repeatedly while edits stream. | p95 load < 2 s; live updates still within 2 s. | |
| TC-INC-073 | 50 concurrent active incidents | NFR-04 | Integration / performance | P0 | 50 active incidents | 1) Declare, edit and transition across all. | All NFR-02 and NFR-03 limits still met. | |
| TC-INC-074 | Severity and status never by color alone | NFR-09 | E2E | P0 | — | 1) View header, list, declare form in grayscale. 2) WCAG 2.1 AA scan. 3) Keyboard-only pass. | Every severity and status shows glyph + text; no AA violations; visible focus on every control. | |
| TC-INC-075 | Mobile incident page and status change | NFR-08 | E2E | P0 | 360 px viewport, Mei Tanaka | 1) Open INC-2026-0042. 2) Change status to Mitigated. 3) Request severity change. | All reachable without horizontal scroll; status change in ≤ 3 taps from the incident page. | |
| TC-INC-076 | Header shows the US-2 picture | US-2, AC-04.1 | E2E | P0 | INC-2026-0042 | 1) Open as Jordan Lee. | Header shows severity, status, affected services, impact summary, IC, latest stakeholder update and next update due (times in IST, e.g. "Next update due 15:45 IST"); no edit controls for Jordan. | Latest update and next-due come from `07`. |
