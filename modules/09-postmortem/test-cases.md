# Module 09 — Postmortem — Test Cases

| Field | Value |
|---|---|
| Module | `09-postmortem` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** this file is the source from which unit, integration and E2E tests are written and run (test-first) to ensure the quality of the Postmortem module.

## 1. How to use

- Tests are written from these cases **before** the matching implementation task starts (see `tasks.md`, tasks T-PM-001 and T-PM-015).
- Every case traces to one or more IDs in this module's `Spec.md` (FR-PM-*, AC-*, BR-*, NFR-*). A case that cannot be traced does not belong here.
- A case **passes only when every expected result holds**. A partial match is a failure.
- Cases marked **"Blocked by OP-n"** are written down but not automated until `Spec.md` resolves that open point. Where the Spec gives a provisional reading, the case follows it and cites the OP.
- Permission checks are always tested against the **server** (HTTP 403 for an authenticated user without the right), not only by checking that a button is hidden.
- Levels: **Unit** (one service or rule in isolation), **Integration** (module plus database, queue, real-time channel or another module's interface), **E2E** (through the browser UI). Timing checks are labelled "Integration / performance".

## 2. Test data and fixtures

Viewer time zone for display checks: IST (UTC+5:30). All stored times are UTC.

| Fixture | Content |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder, Payments team lead); Ravi Kumar (Responder, Platform team lead); Jordan Lee (Viewer, Support lead) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Services | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3) |
| Postmortem-required setting | Default: SEV1 required, SEV2 required, SEV3 not required, SEV4 not required |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen. IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka. Affected: Payments API (Major Outage), Checkout Web (Degraded). Used for the "resolve creates a draft" cases. |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 2026-12-22 06:02 UTC; Reporting Service Degraded; IC Ravi Kumar. Used for optional-postmortem cases. |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC (Saturday); Auth Service. Postmortem In Review, owner Ravi Kumar, due 2026-12-26, reviewer Mei Tanaka, root cause category "config". Note: the shared sample due date 2026-12-26 is a manually set date; the computed default under OP-1 (Monday–Friday counting) would be Friday 2026-12-25 — see TC-PM-019. |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01; live-data purge on 2027-02-22 (day 83 after closure). Has a Published postmortem. |
| INC-2026-0040 | "Suspicious admin logins", SEV2, **private**, Investigating. Invited members: Ravi Kumar. Not invited: Sam Ortiz, Jordan Lee. |
| Follow-up item fixture | "Add alert on SSO certificate expiry", owner Mei Tanaka, status Open, created from the INC-2026-0038 postmortem. |
| Clock | Tests that depend on "now" use a controllable clock; default now = 2026-12-22 10:20 UTC (15:50 IST). |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-PM-001, TC-PM-002, TC-PM-003 |
| AC-01.2 | TC-PM-004, TC-PM-005 |
| AC-01.3 | TC-PM-005, TC-PM-006, TC-PM-007 |
| AC-01.4 | TC-PM-008, TC-PM-009 |
| AC-02.1 | TC-PM-010, TC-PM-011, TC-PM-013 |
| AC-02.2 | TC-PM-012 |
| AC-03.1 | TC-PM-015 |
| AC-03.2 | TC-PM-016 |
| AC-03.3 | TC-PM-017 |
| AC-04.1 | TC-PM-018 |
| AC-04.2 | TC-PM-019, TC-PM-020, TC-PM-021 |
| AC-04.3 | TC-PM-022 |
| AC-05.1 | TC-PM-025, TC-PM-026 |
| AC-05.2 | TC-PM-027, TC-PM-028, TC-PM-029 |
| AC-05.3 | TC-PM-025 |
| AC-06.1 | TC-PM-033, TC-PM-034 |
| AC-06.2 | TC-PM-035 |
| AC-06.3 | TC-PM-036 |
| AC-07.1 | TC-PM-037, TC-PM-038 |
| AC-07.2 | TC-PM-039 |
| AC-08.1 | TC-PM-041, TC-PM-042 |
| AC-08.2 | TC-PM-043, TC-PM-044, TC-PM-045 |
| AC-08.3 | TC-PM-046, TC-PM-047 |
| BR-1 | TC-PM-017 |
| BR-2 | TC-PM-048, TC-PM-049 |
| BR-3 | TC-PM-014, TC-PM-024 |
| §3 permissions table | TC-PM-003, TC-PM-007, TC-PM-023, TC-PM-026, TC-PM-029, TC-PM-030, TC-PM-045, TC-PM-050 |
| §7 interfaces (provides to `04`, `10`, `11`; emits to `05`) | TC-PM-025, TC-PM-039, TC-PM-041, TC-PM-051 |

### 3.2 Testable non-functional requirements

| NFR | What is checked | Test cases |
|---|---|---|
| NFR-03 Real-time (≤ 2 s) | Postmortem status, comments and follow-up item status appear for other open viewers within 2 s without refresh | TC-PM-031, TC-PM-036 |
| NFR-05 Security (private, server-side) | Private incident's postmortem hidden from non-invited users in UI and API; rich text sanitised (OWASP) | TC-PM-016, TC-PM-048 |
| NFR-07 Retention | Postmortem and its comments deleted with the incident | TC-PM-049 |
| NFR-09 Accessibility | Status and severity shown with text and glyph; editor operable by keyboard | TC-PM-052 |

### 3.3 Open points and their cases

| OP | Effect | Test cases |
|---|---|---|
| OP-1 | Provisional reading followed (Monday–Friday). Holiday and time-zone parts blocked. | TC-PM-019, TC-PM-020 follow it; TC-PM-021 blocked |
| OP-2 | Edit rights of reviewers and other responders | TC-PM-032 blocked |
| OP-3 | Provisional reading followed (owner may change owner and due date, per §3 table) | TC-PM-023 |
| OP-4 | Comments by responders who are not named reviewers | TC-PM-030 blocked |
| OP-5 | Provisional list of seven categories followed; Admin editing of the list blocked | TC-PM-037 follows it; TC-PM-040 blocked |
| OP-6 | Editing a Published postmortem | TC-PM-053 blocked |
| OP-7 | Owner notification on creation and as due date approaches | TC-PM-054 blocked |

## 4. Test cases

### FR-PM-01 — Required vs optional (P0)

#### TC-PM-001 — Default required setting is SEV1 and SEV2
| Field | Value |
|---|---|
| Traces to | AC-01.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | Fresh install with default configuration. |
| Steps | 1) Read the postmortem-required setting for each severity. |
| Expected result | SEV1 = required, SEV2 = required, SEV3 = not required, SEV4 = not required. |
| Notes | — |

#### TC-PM-002 — Admin changes which severities require a postmortem
| Field | Value |
|---|---|
| Traces to | AC-01.1, §3 (Configure — Admin) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Logged in as Priya Nair (Admin). Default setting. |
| Steps | 1) Set SEV3 to "required" and save. 2) Resolve a SEV3 incident. 3) Set SEV3 back to "not required" and save. 4) Resolve another SEV3 incident. |
| Expected result | Save succeeds each time. After step 2 a draft postmortem exists for the first incident. After step 4 no draft is created for the second incident. |
| Notes | — |

#### TC-PM-003 — Non-Admin cannot change the required setting
| Field | Value |
|---|---|
| Traces to | AC-01.1, §3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Logged in as Alex Chen (Responder), then as Jordan Lee (Viewer). |
| Steps | 1) Call the settings API directly to set SEV4 to "required", once per user. 2) Open the Admin settings URL in the browser. |
| Expected result | API returns 403 for both users; setting is unchanged. The UI shows the 403 "You need the Admin role" message and no editable control. |
| Notes | — |

#### TC-PM-004 — Resolving a required incident creates exactly one draft
| Field | Value |
|---|---|
| Traces to | AC-01.2, US-5 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042 (SEV1) has no postmortem. |
| Steps | 1) Move INC-2026-0042 to Resolved. 2) Deliver the same "incident resolved" event a second time (simulated redelivery). |
| Expected result | One postmortem exists for INC-2026-0042, status Draft (shown as "Draft"). The redelivered event creates nothing new. A "Postmortem created" entry appears on the incident timeline once. |
| Notes | Idempotency of the event consumer. |

#### TC-PM-005 — Resolving a non-required incident creates no draft
| Field | Value |
|---|---|
| Traces to | AC-01.2, AC-01.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0041 (SEV3), default setting. |
| Steps | 1) Move INC-2026-0041 to Resolved. 2) Open the incident page as Ravi Kumar. |
| Expected result | No postmortem exists. The postmortem card reads "Postmortem optional for SEV3" with a "Create postmortem" button. |
| Notes | — |

#### TC-PM-006 — Responder creates an optional postmortem on demand
| Field | Value |
|---|---|
| Traces to | AC-01.3, §3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0041 (SEV3) has no postmortem. Logged in as Ravi Kumar (Responder). |
| Steps | 1) On the incident page, select "Create postmortem". |
| Expected result | A draft postmortem is created with the template sections and pre-filled content (see TC-PM-010) and opens in the editor. A "Postmortem created" timeline entry is recorded. |
| Notes | — |

#### TC-PM-007 — Viewer cannot create a postmortem
| Field | Value |
|---|---|
| Traces to | AC-01.3, §3 (Viewer ✘) |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0041 has no postmortem. Logged in as Jordan Lee (Viewer). |
| Steps | 1) Open the incident page. 2) Call the create-postmortem API directly. |
| Expected result | No "Create postmortem" button is shown. The API returns 403 and no postmortem is created. |
| Notes | — |

#### TC-PM-008 — Severity raised on a Resolved incident creates a draft
| Field | Value |
|---|---|
| Traces to | AC-01.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0041 (SEV3) is Resolved and has no postmortem. |
| Steps | 1) As Priya Nair (Admin), change severity SEV3 → SEV2 with a reason. |
| Expected result | A draft postmortem is created at that point, owner = IC at resolution (Ravi Kumar), due date per TC-PM-019 rules counted from "resolved at". |
| Notes | Severity change itself is owned by `04-incident-management`. |

#### TC-PM-009 — Severity raised when a postmortem already exists
| Field | Value |
|---|---|
| Traces to | AC-01.4 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0041 (SEV3) is Resolved and already has an optional draft created on demand. |
| Steps | 1) As Admin, change severity SEV3 → SEV1. |
| Expected result | No second postmortem is created; the existing one now counts as required (the Close gate in TC-PM-041 applies). |
| Notes | — |

### FR-PM-02 — Pre-fill (P0)

#### TC-PM-010 — Draft is pre-filled from the incident
| Field | Value |
|---|---|
| Traces to | AC-02.1, US-5 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042 has: summary text, impact fields (impact start, detection time, users affected, regions), three key events, roles IC Alex Chen / Comms Lead Sam Ortiz / SME Mei Tanaka, and computed metrics TTD/TTA/TTM/TTR. |
| Steps | 1) Resolve INC-2026-0042. 2) Open the draft. |
| Expected result | Summary section holds the incident summary. Impact section holds the impact fields. Timeline section lists the three key events in time order. A responders list shows each person with their role. Metrics TTD, TTA, TTM, TTR are shown with their values. |
| Notes | Impact fields (FR-INC-10), key events (FR-DOC-03) and metrics (FR-DOC-06) are P1 in their own modules. In the MVP build this case asserts summary and responders only; the full case runs in v1. Metric formulas follow `05-timeline-documentation` OP-1 proposed reading. |

#### TC-PM-011 — Pre-fill with missing source data
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | An incident with no key events, no impact fields and no metrics yet. |
| Steps | 1) Create the draft. |
| Expected result | Draft is created without error; affected sections are empty and editable; no placeholder text claims data that does not exist. |
| Notes | — |

#### TC-PM-012 — Pre-filled content is editable
| Field | Value |
|---|---|
| Traces to | AC-02.2 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Draft for INC-2026-0042 exists; logged in as Alex Chen (owner). |
| Steps | 1) Edit the pre-filled Summary text and one Timeline line. 2) Save. 3) Reload. |
| Expected result | Edits persist on the postmortem. The incident's own summary and timeline entries are unchanged (the timeline stays append-only). |
| Notes | — |

#### TC-PM-013 — Pre-fill respects hidden timeline entries
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | One key event on INC-2026-0042 has been hidden by an Admin (FR-DOC-04). |
| Steps | 1) Create the draft. |
| Expected result | The hidden entry does not appear in the pre-filled Timeline section. |
| Notes | Hidden entries are defined by `05-timeline-documentation`. |

#### TC-PM-014 — Pre-filled times shown in the viewer's zone
| Field | Value |
|---|---|
| Traces to | BR-3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | A key event stored at 2026-12-22 09:14 UTC. Viewer time zone IST. |
| Steps | 1) Open the draft as an IST user. 2) Open it as a UTC user. |
| Expected result | IST user sees "14:44 IST"; UTC user sees "09:14 UTC". The stored value is unchanged. |
| Notes | — |

### FR-PM-03 — Template (P0)

#### TC-PM-015 — Template sections in order
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Create a new postmortem. 2) List its sections. |
| Expected result | Exactly nine sections in this order: Summary, Impact, Timeline, Root Cause(s), Contributing Factors, What Went Well, What Went Poorly, Where We Got Lucky, Action Items. |
| Notes | — |

#### TC-PM-016 — Sections are rich text and sanitised
| Field | Value |
|---|---|
| Traces to | AC-03.2, NFR-05 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Draft exists; logged in as owner. |
| Steps | 1) In "What Went Well" add a heading, a bulleted list, bold text and a link. 2) Paste content containing an embedded script and an inline event handler. 3) Save and reload. |
| Expected result | Heading, list, bold and link are preserved. Script and event handler are removed before storage and are not executed on display. |
| Notes | OWASP Top 10 (NFR-05). |

#### TC-PM-017 — Template states the review is blameless
| Field | Value |
|---|---|
| Traces to | AC-03.3, BR-1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Any postmortem. |
| Steps | 1) Open the postmortem editor and the read view. |
| Expected result | A visible statement that this is a blameless review is shown at the top of the template in both views. |
| Notes | — |

### FR-PM-04 — Owner and due date (P0)

#### TC-PM-018 — Owner defaults to the IC at resolution
| Field | Value |
|---|---|
| Traces to | AC-04.1, US-5 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042, IC Alex Chen. |
| Steps | 1) Resolve the incident. 2) Reassign IC to Ravi Kumar after resolution. |
| Expected result | After step 1 the owner is Alex Chen. After step 2 the owner is still Alex Chen (the default is taken at resolution only). |
| Notes | IC comes from `06-people-oncall`. |

#### TC-PM-019 — Due date is 5 business days after resolution (Monday–Friday)
| Field | Value |
|---|---|
| Traces to | AC-04.2, OP-1 (provisional reading) |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Compute the default due date for "resolved at" = Tue 2026-12-22 10:00 UTC. 2) For Fri 2026-12-18 10:00 UTC. 3) For Sat 2026-12-19 11:30 UTC (INC-2026-0038). 4) For Sun 2026-12-20 10:00 UTC. |
| Expected result | 1) Tue 2026-12-29. 2) Fri 2026-12-25. 3) Fri 2026-12-25. 4) Fri 2026-12-25. Saturdays and Sundays are not counted. |
| Notes | Follows OP-1 provisional reading: Monday–Friday, public holidays not excluded (2026-12-25 counts as a business day). |

#### TC-PM-020 — Due date boundary at the end of a business day
| Field | Value |
|---|---|
| Traces to | AC-04.2, OP-1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Compute for resolved at Mon 2026-12-21 00:00 UTC. 2) For Mon 2026-12-21 23:59 UTC. |
| Expected result | Both give Mon 2026-12-28 (the counting is by calendar date in UTC, the storage zone, until OP-1 says otherwise). |
| Notes | Time-zone part of OP-1 unresolved; the UTC date is used because BR-3 stores dates in UTC. If OP-1 picks another zone this case is rewritten. |

#### TC-PM-021 — Holiday and local-zone counting
| Field | Value |
|---|---|
| Traces to | AC-04.2 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Compute the due date for a resolution on Fri 2026-12-18 22:00 UTC (Sat 03:30 IST), with 2026-12-25 as a public holiday. |
| Expected result | To be defined when OP-1 is resolved. |
| Notes | **Blocked by OP-1.** |

#### TC-PM-022 — Owner and due date shown on postmortem and incident
| Field | Value |
|---|---|
| Traces to | AC-04.3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0038 postmortem, owner Ravi Kumar, due 2026-12-26. |
| Steps | 1) Open the postmortem. 2) Open the incident page. |
| Expected result | Both show "Owner: Ravi Kumar" and "Due: 26 Dec 2026". |
| Notes | — |

#### TC-PM-023 — Changing owner and due date
| Field | Value |
|---|---|
| Traces to | AC-04.1, AC-04.2, §3, OP-3 (provisional reading) |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0038 postmortem. |
| Steps | 1) As Ravi Kumar (owner), change due date to 2026-12-30. 2) As Ravi, change owner to Mei Tanaka. 3) As Priya Nair (Admin), change the due date. 4) As Sam Ortiz (Responder, not owner) call the API to change the owner. 5) As Mei Tanaka (reviewer) call the API to change the due date. |
| Expected result | Steps 1–3 succeed. Steps 4 and 5 return 403 and nothing changes. |
| Notes | Owner changing ownership follows the §3 table (✔ marked OP-3). |

#### TC-PM-024 — Due date displayed in the viewer's zone
| Field | Value |
|---|---|
| Traces to | BR-3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Due date stored as 2026-12-26 (UTC). |
| Steps | 1) View as an IST user. |
| Expected result | The due date is shown as "26 Dec 2026"; every time of day on the postmortem (created, status changes, comments) is shown in IST with the "IST" label. Stored values are UTC. |
| Notes | Whether a date-only due date shifts across zones is part of OP-1 (time zone); not asserted beyond the label. |

### FR-PM-05 — Status and review (P1)

#### TC-PM-025 — Status moves Draft → In Review → Published and is timelined
| Field | Value |
|---|---|
| Traces to | AC-05.1, AC-05.3, §7 (emits to `05`) |
| Level | Integration |
| Priority | P1 |
| Preconditions | Draft postmortem for INC-2026-0042, owner Alex Chen. |
| Steps | 1) As owner, submit for review. 2) As owner, publish. |
| Expected result | Status becomes "In Review", then "Published". Each change produces one incident timeline entry naming who and when. |
| Notes | — |

#### TC-PM-026 — Only owner or Admin change status
| Field | Value |
|---|---|
| Traces to | AC-05.1, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 postmortem In Review; reviewer Mei Tanaka. |
| Steps | 1) As Mei Tanaka (reviewer) call the API to publish. 2) As Sam Ortiz (Responder) call it. 3) As Jordan Lee (Viewer) call it. 4) As Priya Nair (Admin) publish. |
| Expected result | Steps 1–3 return 403 and status stays In Review. Step 4 succeeds. |
| Notes | — |

#### TC-PM-027 — Owner adds a reviewer
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Draft for INC-2026-0042; owner Alex Chen. |
| Steps | 1) Add Mei Tanaka and Ravi Kumar as reviewers. |
| Expected result | Both appear in the Reviewers list. |
| Notes | Reviewer notification is not specified (see OP-7 for owner notifications); not asserted. |

#### TC-PM-028 — Reviewer comments on the draft
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | E2E |
| Priority | P1 |
| Preconditions | Mei Tanaka is a reviewer of INC-2026-0038 postmortem. |
| Steps | 1) As Mei, add the comment "Root cause section should mention the cert rotation job." 2) Try to post an empty comment. |
| Expected result | Step 1: the comment shows author Mei Tanaka and the time in the viewer's zone. Step 2: inline error "Comment can't be empty"; nothing posted. |
| Notes | — |

#### TC-PM-029 — Viewer cannot comment
| Field | Value |
|---|---|
| Traces to | AC-05.2, §3 (Viewer ✘) |
| Level | Integration |
| Priority | P1 |
| Preconditions | Logged in as Jordan Lee (Viewer). |
| Steps | 1) Call the comment API on the INC-2026-0038 postmortem. |
| Expected result | 403; no comment stored. |
| Notes | — |

#### TC-PM-030 — Responder who is not a named reviewer comments
| Field | Value |
|---|---|
| Traces to | AC-05.2, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Sam Ortiz is not a reviewer. |
| Steps | 1) As Sam, post a comment. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-4.** |

#### TC-PM-031 — Status and comments appear live
| Field | Value |
|---|---|
| Traces to | AC-05.1, AC-05.2, NFR-03 |
| Level | Integration / performance |
| Priority | P1 |
| Preconditions | Two sessions open on the INC-2026-0038 postmortem (Ravi and Mei). |
| Steps | 1) Mei posts a comment. 2) Ravi publishes. |
| Expected result | Each change is visible in the other session within 2 s without a page refresh. |
| Notes | — |

#### TC-PM-032 — Reviewer or other responder edits the draft
| Field | Value |
|---|---|
| Traces to | §3 (Edit draft) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Draft for INC-2026-0042, owner Alex Chen. |
| Steps | 1) As Mei Tanaka (reviewer) edit a section. 2) As Sam Ortiz (Responder) edit a section. |
| Expected result | To be defined. Owner and Admin edits are covered by TC-PM-012. |
| Notes | **Blocked by OP-2.** |

### FR-PM-06 — Follow-up action items (P0)

#### TC-PM-033 — Action item added in the postmortem becomes a Follow-up item
| Field | Value |
|---|---|
| Traces to | AC-06.1, §7 (uses `08`) |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0038 postmortem; logged in as Ravi Kumar (owner). |
| Steps | 1) In the Action Items section add "Add alert on SSO certificate expiry", owner Mei Tanaka, with due time and priority. |
| Expected result | `08-action-tracking` holds a new item of type Follow-up, linked to INC-2026-0038. The section lists it. An action-item timeline entry is recorded (by `08`). |
| Notes | — |

#### TC-PM-034 — Follow-up item validation
| Field | Value |
|---|---|
| Traces to | AC-06.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As TC-PM-033. |
| Steps | 1) Submit a new item with an empty title. |
| Expected result | The item is rejected using `08-action-tracking`'s validation; an inline error names the field; no item is created. |
| Notes | Field rules (including whether due time is mandatory) belong to `08` (its OP-6). |

#### TC-PM-035 — Follow-up appears in the owner's "My action items"
| Field | Value |
|---|---|
| Traces to | AC-06.2, US-5 |
| Level | E2E |
| Priority | P0 |
| Preconditions | TC-PM-033 done. |
| Steps | 1) Log in as Mei Tanaka. 2) Open My actions. |
| Expected result | "Add alert on SSO certificate expiry" is listed with incident INC-2026-0038 and type Follow-up. |
| Notes | — |

#### TC-PM-036 — Section shows each item's live status
| Field | Value |
|---|---|
| Traces to | AC-06.3, NFR-03 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Postmortem open in Ravi's session; Mei owns the follow-up item. |
| Steps | 1) Mei sets the item to In Progress in My actions. |
| Expected result | The Action Items section in Ravi's session shows "In Progress" (text label) within 2 s without refresh. |
| Notes | — |

### FR-PM-07 — Root cause categories (P1)

#### TC-PM-037 — Category list
| Field | Value |
|---|---|
| Traces to | AC-07.1, OP-5 (provisional list) |
| Level | Unit |
| Priority | P1 |
| Preconditions | — |
| Steps | 1) Read the category options. |
| Expected result | Exactly: deploy/change, config, capacity, dependency, hardware, human process, unknown. |
| Notes | Follows the Spec's provisional list (OP-5). |

#### TC-PM-038 — Invalid category rejected
| Field | Value |
|---|---|
| Traces to | AC-07.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Owner session. |
| Steps | 1) Call the API to set category "network". |
| Expected result | Validation error (422) naming the allowed values; category unchanged. |
| Notes | — |

#### TC-PM-039 — Category available to reporting
| Field | Value |
|---|---|
| Traces to | AC-07.2, §7 (provides to `10`) |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 category "config"; INC-2026-0040 (private) category "human process". |
| Steps | 1) Query the category interface as used by `10-dashboards-reporting`, as Jordan Lee and as Priya Nair. |
| Expected result | Jordan's result includes INC-2026-0038 "config" but not INC-2026-0040. Priya's result includes both. |
| Notes | Private visibility per BR-2. |

#### TC-PM-040 — Admin edits the category list
| Field | Value |
|---|---|
| Traces to | AC-07.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | — |
| Steps | 1) As Admin, add or rename a category. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-5.** |

### FR-PM-08 — Close gate (P1)

#### TC-PM-041 — Close rejected when required postmortem is not Published
| Field | Value |
|---|---|
| Traces to | AC-08.1, §7 (provides to `04`) |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 (SEV2, Resolved), postmortem In Review. |
| Steps | 1) As Ravi Kumar, try to move the incident to Closed (UI and API). |
| Expected result | Rejected. The API returns a conflict error stating the postmortem must be Published. The UI shows "Can't close: postmortem is In Review. Publish it first." Status stays Resolved. |
| Notes | The gate is enforced by `04` using this module's "required / published" answer. |

#### TC-PM-042 — Close allowed once Published
| Field | Value |
|---|---|
| Traces to | AC-08.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 postmortem Published. |
| Steps | 1) Move the incident to Closed. |
| Expected result | Status becomes Closed. |
| Notes | — |

#### TC-PM-043 — Admin override with reason
| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 postmortem In Review. |
| Steps | 1) As Priya Nair, choose "Close anyway (Admin override)" and enter reason "Postmortem moved to the quarterly review." |
| Expected result | Incident is Closed. The timeline shows the override with Priya, time and reason. An audit log entry records the same. |
| Notes | — |

#### TC-PM-044 — Admin override without a reason
| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | As TC-PM-043. |
| Steps | 1) Submit the override with an empty or whitespace-only reason. |
| Expected result | Inline error "A reason is required"; API returns a validation error; status stays Resolved; no audit entry. |
| Notes | — |

#### TC-PM-045 — Non-Admin cannot override
| Field | Value |
|---|---|
| Traces to | AC-08.2, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | As TC-PM-043. |
| Steps | 1) As Ravi Kumar (owner and Responder) call the override API with a reason. |
| Expected result | 403; status stays Resolved. No override control is shown to Ravi in the UI. |
| Notes | — |

#### TC-PM-046 — Incident not requiring a postmortem closes without one
| Field | Value |
|---|---|
| Traces to | AC-08.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0041 (SEV3) Resolved, no postmortem. |
| Steps | 1) Move to Closed. |
| Expected result | Status becomes Closed. |
| Notes | — |

#### TC-PM-047 — Optional postmortem in Draft does not block Close
| Field | Value |
|---|---|
| Traces to | AC-08.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0041 (SEV3) Resolved, optional postmortem in Draft. |
| Steps | 1) Move to Closed. |
| Expected result | Status becomes Closed. |
| Notes | — |

### Business rules and cross-cutting

#### TC-PM-048 — Private incident's postmortem is hidden from non-invited users
| Field | Value |
|---|---|
| Traces to | BR-2, NFR-05 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0040 (private) has a draft postmortem; Ravi Kumar invited. |
| Steps | 1) As Sam Ortiz (Responder, not invited) request the postmortem by URL and by API. 2) As Jordan Lee (Viewer) do the same. 3) As Ravi Kumar and as Priya Nair (Admin) open it. |
| Expected result | Steps 1–2: API 403 (or not found, as `04` defines for private incidents); UI shows "You don't have access to this incident." Step 3: both can open it. |
| Notes | — |

#### TC-PM-049 — Postmortem is deleted with its incident
| Field | Value |
|---|---|
| Traces to | BR-2, NFR-07, §7 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 Closed 2026-12-01 with a Published postmortem, comments and reviewers. Clock set to 2027-02-21, then 2027-02-22. |
| Steps | 1) Run the daily purge on 2027-02-21. 2) Run it on 2027-02-22. |
| Expected result | Step 1: postmortem still exists (day 82). Step 2: postmortem, comments and reviewer links are gone; nothing for INC-2026-0031 remains in this module's storage. |
| Notes | Purge schedule owned by `11-data-retention` (its OP-1, day 83 reading). This module provides the deletion hook. |

#### TC-PM-050 — Viewer reads a Published postmortem but cannot edit
| Field | Value |
|---|---|
| Traces to | §3 (Read published — Viewer ✔) |
| Level | E2E |
| Priority | P1 |
| Preconditions | INC-2026-0031 postmortem Published (before purge). Logged in as Jordan Lee. |
| Steps | 1) Open the postmortem. 2) Call the edit API. |
| Expected result | Content readable; no edit, status, reviewer or comment controls. Edit API returns 403. |
| Notes | Whether Viewers may read a Draft or In Review postmortem is not stated in the Spec; not asserted. |

#### TC-PM-051 — Provides owner and status to retention reminders
| Field | Value |
|---|---|
| Traces to | §7 (provides postmortem owner → `11`) |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0038 postmortem, owner Ravi Kumar, In Review. |
| Steps | 1) Query the owner/status interface as `11-data-retention` does. |
| Expected result | Returns owner Ravi Kumar and status In Review for INC-2026-0038. |
| Notes | — |

#### TC-PM-052 — Accessibility of status and editor
| Field | Value |
|---|---|
| Traces to | NFR-09 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0038 postmortem. |
| Steps | 1) Inspect status, severity and item-status indicators. 2) Navigate all sections, the owner and due fields, the category field and the comment box using only the keyboard. 3) Run an automated WCAG 2.1 AA contrast check. |
| Expected result | Every status and severity has a text label and a glyph. Every control is reachable with a visible focus outline and has a label. No AA contrast failures. |
| Notes | — |

#### TC-PM-053 — Editing a Published postmortem
| Field | Value |
|---|---|
| Traces to | AC-05.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Published postmortem. |
| Steps | 1) As owner, edit a section. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-6.** |

#### TC-PM-054 — Owner notified on creation and before due date
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | — |
| Steps | 1) Resolve INC-2026-0042. 2) Advance the clock towards the due date. |
| Expected result | To be defined. |
| Notes | **Blocked by OP-7.** |
