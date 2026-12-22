# Module 05 — Timeline & Documentation — Test Cases

| Field | Value |
|---|---|
| Module | `05-timeline-documentation` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the matching implementation task starts (see `tasks.md`, task T-DOC-001 and the "Write tests" task of each phase).
- Each case maps to one or more IDs in `Spec.md` (FR-DOC-*, AC-*, BR-*, NFR-*). The coverage matrix in §3 shows that every AC and BR has at least one case.
- A case passes only when **every** expected result holds. A partly passing case is a failing case.
- Level: **Unit** (one service or rule, no I/O), **Integration** (API + database + queue + real-time channel, other modules stubbed at their interface), **E2E** (browser against a running system). Cases labelled **Integration / performance** measure timing.
- Priority follows the FR: P0 = MVP, P1 = v1. Cases for P1 FRs run from the v1 phase onwards.
- Cases marked **Blocked by OP-n** are written as pending tests and are not run until `Spec.md` resolves that open point.
- Permission denials must be checked at the API (HTTP 403), not only by the absence of a button.

## 2. Test data / fixtures

Viewer's default time zone is IST (UTC+5:30). All stored times are UTC.

| Fixture | Content |
|---|---|
| Users | Priya Nair (Admin, IST); Alex Chen (Responder, IST); Sam Ortiz (Responder, IST); Mei Tanaka (Responder, IST); Ravi Kumar (Responder, IST); Jordan Lee (Viewer, IST); test user "Utc Tester" (Responder, profile zone UTC); test user "Nyc Tester" (Responder, profile zone America/New_York) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Services | Payments API, Checkout Web, Auth Service, Orders DB, Notifications Worker, Reporting Service |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen. IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka. Impact fields for metric tests: impact start 09:02 UTC, detected at 09:08 UTC, acknowledged at 09:16 UTC, mitigated at empty, resolved at empty. |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 2026-12-22 06:02 UTC, IC Ravi Kumar |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01; live-data purge on 2027-02-22 (day 83 after closure, owned by `11-data-retention`) |
| INC-2026-0040 | "Suspicious admin logins", SEV2, **private**, Investigating. Invited members: Ravi Kumar. Not invited: Jordan Lee, Sam Ortiz. |
| Sample timeline (INC-2026-0042) | E1 system "Incident declared" 09:14 UTC; E2 system "Status Investigating → Identified" 09:40 UTC; E3 note by Mei Tanaka "Deploy of payments-api v4.12 caused card auth errors", event time 08:58 UTC, recorded 09:21 UTC (back-dated); E4 update by Sam Ortiz 09:45 UTC; E5 action "Roll back payments-api to v4.11" created 09:47 UTC |
| Clock | Tests that depend on "now" use a controllable clock set to 2026-12-22 10:00 UTC unless stated |

## 3. Coverage matrix

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-DOC-001, TC-DOC-002, TC-DOC-003 |
| AC-01.2 | TC-DOC-004 |
| AC-01.3 | TC-DOC-005, TC-DOC-013 |
| AC-01.4 | TC-DOC-006 |
| AC-01.5 | TC-DOC-008, TC-DOC-009 |
| AC-02.1 | TC-DOC-011, TC-DOC-012 |
| AC-02.2 | TC-DOC-011, TC-DOC-012 |
| AC-02.3 | TC-DOC-012, TC-DOC-013, TC-DOC-014 |
| AC-02.4 | TC-DOC-017, TC-DOC-018 |
| AC-03.1 | TC-DOC-020, TC-DOC-021 |
| AC-03.2 | TC-DOC-022 |
| AC-03.3 | TC-DOC-024 |
| AC-04.1 | TC-DOC-009, TC-DOC-010 |
| AC-04.2 | TC-DOC-025 |
| AC-04.3 | TC-DOC-027, TC-DOC-028, TC-DOC-029 |
| AC-05.1 | TC-DOC-031 |
| AC-05.2 | TC-DOC-032, TC-DOC-033, TC-DOC-045 |
| AC-06.1 | TC-DOC-034, TC-DOC-038 |
| AC-06.2 | TC-DOC-036 |
| AC-06.3 | TC-DOC-035 |
| AC-06.4 | TC-DOC-037 |
| AC-07.1 | TC-DOC-039, TC-DOC-040 |
| AC-07.2 | TC-DOC-041 |
| AC-07.3 | TC-DOC-042 |
| AC-07.4 | TC-DOC-043 |
| BR-1 | TC-DOC-010, TC-DOC-046 |
| BR-2 | TC-DOC-015 |
| BR-3 | TC-DOC-019, TC-DOC-047 |
| §3 permissions | TC-DOC-016, TC-DOC-023, TC-DOC-026, TC-DOC-029, TC-DOC-044 |
| OP-2 (un-hide) | TC-DOC-030 (Blocked) |
| OP-3 (Viewer export) | TC-DOC-044 (Blocked) |
| OP-4 (comments on timeline) | TC-DOC-048 (Blocked) |

Testable NFRs:

| NFR | Test cases |
|---|---|
| NFR-03 (changes visible within 2 s) | TC-DOC-006 |
| NFR-04 (200 concurrent viewers on a SEV1 timeline) | TC-DOC-007 |
| NFR-05 (private incidents enforced server-side) | TC-DOC-019, TC-DOC-047, TC-DOC-043 |
| NFR-06 (append-only, edits audited) | TC-DOC-008, TC-DOC-010, TC-DOC-027 |
| NFR-07 (deleted only with the incident) | TC-DOC-046 |
| NFR-08 (note in ≤ 3 clicks, mobile) | TC-DOC-017, TC-DOC-018 |
| NFR-09 (no color-only meaning) | TC-DOC-049 |

## 4. Test cases

### FR-DOC-01 — Automatic, append-only timeline (P0)

#### TC-DOC-001 — Declaring an incident creates the first timeline entry
- **Traces to:** AC-01.1, AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex Chen is logged in. `04-incident-management` declare flow is available.
- **Steps:** 1. Alex declares "Card payments failing at checkout", SEV1, Payments API. 2. Read the incident's timeline through the timeline read API.
- **Expected:** Exactly one entry of type system exists, actor Alex Chen, body states the incident was declared with severity SEV1 and the affected service; event time equals the declared-at time (UTC); recorded time is set; key-event flag false; hidden flag false.
- **Notes:** —

#### TC-DOC-002 — Incident lifecycle and severity events create entries
- **Traces to:** AC-01.1; US-1a
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042 exists with entry E1 only.
- **Steps:** 1. Alex moves status Investigating → Identified. 2. Alex requests a severity change SEV1 → SEV2 with reason "Only one region affected". 3. Priya Nair (Admin) rejects the request. 4. Alex edits the title. 5. A duplicate incident is merged into INC-2026-0042 (P1 event from `04`).
- **Expected:** One new system entry per event (status change, severity request, request decision, title edit, merge), each with the correct actor, event time and a body naming old and new values where they apply. The severity-request entry names requester, from, to and reason; the decision entry names the Admin and outcome.
- **Notes:** Event content is emitted by `04-incident-management`; this test stubs or uses that module's events.

#### TC-DOC-003 — Events from other modules create entries of the right type
- **Traces to:** AC-01.1, AC-01.2; Spec §7 (consumes events from 03, 06, 07, 08, 09)
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042 exists.
- **Steps:** 1. Emit a role-assigned event (Sam Ortiz as Comms Lead, from `06`). 2. Emit an update-published event (from `07`). 3. Emit an action-item-created event and an action-item-status-changed event (from `08`). 4. Emit an attachment-added event (from `03`). 5. Read the timeline.
- **Expected:** Five new entries. Role change → type system; update → type update; both action events → type action; attachment → type attachment. Each has actor, event time, recorded time and a body describing the change.
- **Notes:** —

#### TC-DOC-004 — Entry stores every required field
- **Traces to:** AC-01.2; Spec §6
- **Level:** Unit · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Create an entry of each type (system, note, update, action, attachment). 2. Inspect the stored record.
- **Expected:** Each record has id, incident, type, actor, event time, recorded time, body, key-event flag (false by default, key-event kind empty), hidden flag (false by default, hide reason empty) and corrects-entry reference (empty). A type outside the five allowed values is rejected.
- **Notes:** —

#### TC-DOC-005 — Timeline is ordered by event time
- **Traces to:** AC-01.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Sample timeline E1–E5 exists; E3 has event time 08:58 UTC but was recorded at 09:21 UTC.
- **Steps:** 1. Read the timeline.
- **Expected:** Order is E3 (08:58), E1 (09:14), E2 (09:40), E4 (09:45), E5 (09:47). Ordering uses event time, not recorded time.
- **Notes:** —

#### TC-DOC-006 — New entries appear for other viewers within 2 s
- **Traces to:** AC-01.4; NFR-03
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** Alex Chen and Jordan Lee both have INC-2026-0042's timeline open in separate sessions.
- **Steps:** 1. Mei Tanaka adds a note. 2. Measure the time from the save response to the entry being rendered in Alex's and Jordan's sessions, without a page refresh. 3. Repeat 50 times.
- **Expected:** Every repetition renders the new entry in both sessions within 2 s; no refresh is needed.
- **Notes:** —

#### TC-DOC-007 — 200 concurrent viewers on a SEV1 timeline
- **Traces to:** NFR-04, AC-01.4
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** INC-2026-0042 (SEV1) has 200 simulated viewers connected to the live timeline.
- **Steps:** 1. Add 20 notes over 2 minutes. 2. Record delivery time per viewer per entry.
- **Expected:** All 200 viewers receive all 20 entries; each delivery is within 2 s; no viewer receives an entry twice or out of event-time order after rendering.
- **Notes:** —

#### TC-DOC-008 — No API can edit an entry's body
- **Traces to:** AC-01.5; NFR-06
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Entry E3 exists. Callers: Priya (Admin), Mei (author), Alex (IC).
- **Steps:** 1. Each caller attempts to change E3's body through every timeline endpoint and method (including update/replace methods on the entry resource). 2. Read E3.
- **Expected:** Every attempt is rejected (no such operation exists — method not allowed or not found). E3's body, event time and recorded time are unchanged.
- **Notes:** —

#### TC-DOC-009 — No edit or delete control in the UI for any role
- **Traces to:** AC-01.5, AC-04.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** INC-2026-0042 with entries E1–E5.
- **Steps:** 1. Open the timeline as Priya (Admin), Alex (Responder) and Jordan (Viewer). 2. Inspect each entry's menu and controls.
- **Expected:** No "Edit" or "Delete" control exists on any entry for any role. Responders see "Add correction" (and "Flag as key event" in v1); Admin also sees "Hide"; Viewer sees no entry actions.
- **Notes:** —

#### TC-DOC-010 — Delete is rejected for every role, including Admin
- **Traces to:** AC-04.1; BR-1; NFR-06
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Entry E2 exists.
- **Steps:** 1. Priya (Admin), Alex (Responder) and Jordan (Viewer) each send a delete request for E2. 2. Read the timeline.
- **Expected:** All three requests are rejected (no delete operation exists). E2 is still present and unchanged.
- **Notes:** The only removal path is the retention purge (TC-DOC-046).

### FR-DOC-02 — Manual notes (P0)

#### TC-DOC-011 — Add a note with the default event time
- **Traces to:** AC-02.1, AC-02.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Clock 10:00:00 UTC. Mei Tanaka (Responder) on INC-2026-0042.
- **Steps:** 1. Mei opens the note form, leaves the event time at its default and saves "Card auth error rate back under 1%". 2. Read the entry.
- **Expected:** One note entry, actor Mei. Recorded time = the server time of saving (10:00:00 UTC). Event time = now (default). The entry is **not** marked back-dated. Shown as "15:30 IST".
- **Notes:** —

#### TC-DOC-012 — Add a back-dated note
- **Traces to:** AC-02.1, AC-02.2, AC-02.3
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** Clock 09:21 UTC. Sample entries E1, E2 exist.
- **Steps:** 1. Mei adds "Deploy of payments-api v4.12 caused card auth errors" with event time 14:28 IST (08:58 UTC). 2. Read the entry via API. 3. View the timeline in the browser.
- **Expected:** Event time stored 08:58 UTC; recorded time stored 09:21 UTC; both are returned. In the UI the note appears before E1 (its event-time position), carries a visible "Back-dated" marker with text, and shows "Recorded 14:51 IST".
- **Notes:** —

#### TC-DOC-013 — Back-dated note is placed by event time among existing entries
- **Traces to:** AC-01.3, AC-02.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** E1 (09:14), E2 (09:40), E4 (09:45) exist.
- **Steps:** 1. Add a note with event time 09:42 UTC, recorded 09:50 UTC.
- **Expected:** The note is listed between E2 and E4 and is marked back-dated.
- **Notes:** —

#### TC-DOC-014 — Back-dated marker appears only when the event time was set earlier
- **Traces to:** AC-02.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Save a note with the default event time. 2. Save a note with event time set 1 minute earlier than now.
- **Expected:** Note 1 has no back-dated marker; note 2 has it.
- **Notes:** —

#### TC-DOC-015 — Event time in the future is rejected (boundary)
- **Traces to:** BR-2
- **Level:** Unit + Integration · **Priority:** P0
- **Preconditions:** Clock 10:00:00 UTC.
- **Steps:** 1. Save a note with event time 10:01 UTC. 2. Save a note with event time exactly 10:00:00 UTC. 3. Save a note with event time 09:59 UTC.
- **Expected:** 1 is rejected with a validation error ("Event time can't be in the future") and nothing is saved. 2 and 3 are saved. For every saved note, event time ≤ recorded time.
- **Notes:** —

#### TC-DOC-016 — Viewer cannot add a note
- **Traces to:** §3 permissions; FR-DOC-02
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** Jordan Lee (Viewer) has INC-2026-0042 open.
- **Steps:** 1. Check the timeline UI for a note composer. 2. Send a create-note request directly to the API as Jordan.
- **Expected:** No note composer is shown (the timeline is read-only). The API returns 403 and no entry is created.
- **Notes:** —

#### TC-DOC-017 — Add a note in ≤ 3 clicks
- **Traces to:** AC-02.4; NFR-08
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Alex is on the Home dashboard.
- **Steps:** 1. Click INC-2026-0042. 2. Click "Add note" (or focus the note box). 3. Type the note and click "Add note".
- **Expected:** The note is saved with no more than 3 clicks counted from the Home dashboard (typing is not counted).
- **Notes:** —

#### TC-DOC-018 — Add a note on a 360 px mobile browser
- **Traces to:** AC-02.4; NFR-08
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Mobile viewport 360 × 740. Mei logged in.
- **Steps:** 1. Open INC-2026-0042, Timeline tab. 2. Add a back-dated note.
- **Expected:** The composer, event-time field and save button are visible without horizontal scrolling; the note is saved in ≤ 3 clicks; times show with "IST".
- **Notes:** —

#### TC-DOC-019 — Notes on a private incident respect privacy
- **Traces to:** BR-3; NFR-05
- **Level:** Integration · **Priority:** P0 (private incidents are P1 in `04`; runs once FR-INC-09 exists)
- **Preconditions:** INC-2026-0040 is private; Ravi Kumar invited; Sam Ortiz (Responder) not invited.
- **Steps:** 1. Sam sends a create-note request for INC-2026-0040. 2. Ravi adds a note.
- **Expected:** Sam's request returns 403 and nothing is created; Ravi's note is saved.
- **Notes:** —

### FR-DOC-03 — Key events (P1)

#### TC-DOC-020 — Flag an entry as each kind of key event
- **Traces to:** AC-03.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Entries E1, E2, E3, E5 exist.
- **Steps:** 1. Alex flags E3 "root cause found", E1 "detection", E5 "mitigation applied", E2 "resolved" (test only). 2. Read the entries.
- **Expected:** Each entry has key-event flag true and the chosen kind. The four kinds — detection, root cause found, mitigation applied, resolved — are all accepted. Any entry type can be flagged (note, system, action).
- **Notes:** —

#### TC-DOC-021 — An unknown key-event kind is rejected
- **Traces to:** AC-03.1
- **Level:** Unit · **Priority:** P1
- **Preconditions:** None.
- **Steps:** 1. Flag an entry with kind "customer reported".
- **Expected:** Validation error; entry unchanged.
- **Notes:** —

#### TC-DOC-022 — Flagging and unflagging are recorded
- **Traces to:** AC-03.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** E3 not flagged.
- **Steps:** 1. Alex flags E3 as "root cause found". 2. Mei unflags it.
- **Expected:** Two new system entries: "Alex Chen flagged … as key event: root cause found" and "Mei Tanaka removed key event flag from …", each with actor and time. The body of E3 is unchanged.
- **Notes:** —

#### TC-DOC-023 — Viewer cannot flag a key event
- **Traces to:** §3 permissions; FR-DOC-03
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Jordan (Viewer).
- **Steps:** 1. Send a flag request for E3 as Jordan.
- **Expected:** 403; E3 unchanged; no flag entry recorded.
- **Notes:** —

#### TC-DOC-024 — Key events are available to the postmortem module
- **Traces to:** AC-03.3; FR-PM-02
- **Level:** Integration · **Priority:** P1
- **Preconditions:** E1 (detection), E3 (root cause found), E5 (mitigation applied) flagged.
- **Steps:** 1. Call the key-events read interface for INC-2026-0042 as `09-postmortem` does.
- **Expected:** Returns exactly E3, E1, E5 in event-time order, each with kind, event time (UTC), actor and body.
- **Notes:** —

### FR-DOC-04 — No deletion; correction and hiding (P0)

#### TC-DOC-025 — Add a correction entry
- **Traces to:** AC-04.2
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** E3 exists ("…payments-api v4.12…").
- **Steps:** 1. Mei chooses "Add correction" on E3 and writes "Correction: the faulty deploy was v4.13, not v4.12". 2. Read the timeline via API and in the UI.
- **Expected:** A new entry exists that references E3 (corrects-entry = E3). E3 is still visible, its body unchanged, and shows a "Corrected" marker with text that links to the correction. The correction entry links back to E3.
- **Notes:** —

#### TC-DOC-026 — Viewer cannot add a correction
- **Traces to:** §3 permissions; AC-04.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan (Viewer).
- **Steps:** 1. Send a correction request for E3 as Jordan.
- **Expected:** 403; nothing created.
- **Notes:** —

#### TC-DOC-027 — Admin hides an entry with a reason
- **Traces to:** AC-04.3; NFR-06; FR-ADM-05
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** E4 exists.
- **Steps:** 1. Priya (Admin) hides E4 with reason "Posted customer email address by mistake". 2. Read the timeline as Alex (Responder), Jordan (Viewer) and Priya. 3. Read the audit log via `01`.
- **Expected:** E4's hidden flag is true and hide reason stored. Alex and Jordan do not receive E4 from the API and do not see it in the UI (no placeholder revealing its body). Priya sees E4 with a "Hidden" marker, the reason and who hid it. One audit record exists with actor Priya, action "hide timeline entry", target E4, reason and timestamp. Open sessions of non-Admins drop E4 within 2 s.
- **Notes:** —

#### TC-DOC-028 — Hiding requires a reason
- **Traces to:** AC-04.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Priya submits hide for E4 with an empty reason. 2. With a reason of only spaces.
- **Expected:** Both rejected with "A reason is required"; E4 not hidden; no audit record.
- **Notes:** —

#### TC-DOC-029 — Responder and Viewer cannot hide
- **Traces to:** AC-04.3; §3 permissions
- **Level:** Integration · **Priority:** P0
- **Preconditions:** E4 exists.
- **Steps:** 1. Alex (IC, Responder) sends a hide request with a reason. 2. Jordan (Viewer) does the same.
- **Expected:** Both return 403; E4 stays visible; no audit record.
- **Notes:** The UI does not show "Hide" to them (TC-DOC-009).

#### TC-DOC-030 — Admin un-hides an entry
- **Traces to:** FR-DOC-04
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-2** (whether un-hide exists is not specified). Until resolved, no un-hide action is built and this case is pending.

### FR-DOC-05 — Time zones (P0)

#### TC-DOC-031 — Times are stored in UTC
- **Traces to:** AC-05.1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Alex's profile zone is IST.
- **Steps:** 1. Alex adds a note with event time entered as 14:28 IST on 2026-12-22.
- **Expected:** Stored event time is 2026-12-22 08:58 UTC; recorded time is stored in UTC.
- **Notes:** —

#### TC-DOC-032 — Times are shown in each viewer's zone with the zone label
- **Traces to:** AC-05.2
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Entry E1 at 09:14 UTC.
- **Steps:** 1. View the timeline as Alex (IST), "Utc Tester" (UTC) and "Nyc Tester" (America/New_York).
- **Expected:** E1 shows "14:44 IST" for Alex, "09:14 UTC" for Utc Tester and "04:14 EST" for Nyc Tester. Every time on the screen carries its zone.
- **Notes:** —

#### TC-DOC-033 — Date changes across the zone boundary
- **Traces to:** AC-05.2
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Entry with event time 2026-12-22 20:00 UTC.
- **Steps:** 1. Format for an IST viewer.
- **Expected:** Shown as 2026-12-23 01:30 IST (date rolls over).
- **Notes:** —

### FR-DOC-06 — Metrics (P1)

#### TC-DOC-034 — Metrics are computed from incident timestamps
- **Traces to:** AC-06.1
- **Level:** Unit · **Priority:** P1
- **Preconditions:** INC-2026-0042 timestamps: impact start 09:02, detected 09:08, declared 09:14, acknowledged 09:16 (UTC). Then a variant with mitigated 10:30 and resolved 11:02.
- **Steps:** 1. Compute metrics for each variant.
- **Expected:** Using the Spec's proposed formulas: TTD = 6 min; TTA = 2 min; variant 2: TTM = 88 min (1 h 28 min); TTR = 120 min (2 h 0 min).
- **Notes:** Follows the provisional formulas in **OP-1**; update expected values if OP-1 changes.

#### TC-DOC-035 — Missing timestamps show "—", not zero
- **Traces to:** AC-06.3
- **Level:** Unit + E2E · **Priority:** P1
- **Preconditions:** INC-2026-0042 with mitigated at and resolved at empty; a second incident with impact start empty.
- **Steps:** 1. Compute and display metrics.
- **Expected:** INC-2026-0042: TTM "—" and TTR "—". Second incident: TTD, TTM and TTR "—"; TTA still computed. No missing metric is shown or returned as 0.
- **Notes:** Formulas per OP-1.

#### TC-DOC-036 — Metrics update when timestamps change
- **Traces to:** AC-06.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0042 metrics displayed (TTD 6 min).
- **Steps:** 1. A responder edits impact start to 09:00 UTC (event from `04`). 2. Status moves to Mitigated at 10:30 UTC. 3. Observe the metrics panel.
- **Expected:** TTD becomes 8 min; TTM becomes 1 h 30 min; changes show within 2 s without refresh.
- **Notes:** Formulas per OP-1.

#### TC-DOC-037 — Metrics are available to postmortem and reporting
- **Traces to:** AC-06.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0042 metrics computed.
- **Steps:** 1. Call the metrics read interface as `09-postmortem`. 2. As `10-dashboards-reporting`.
- **Expected:** Both receive TTD, TTA, TTM, TTR (empty where missing, never 0) for the incident.
- **Notes:** —

#### TC-DOC-038 — Zero-length metric shows "0 min", not "—"
- **Traces to:** AC-06.1, AC-06.3
- **Level:** Unit · **Priority:** P1
- **Preconditions:** Incident with impact start = detected at = 09:00 UTC.
- **Steps:** 1. Compute TTD.
- **Expected:** TTD = 0 min (both timestamps present), clearly different from "—".
- **Notes:** Formula per OP-1.

### FR-DOC-07 — Export (P1)

#### TC-DOC-039 — Export the full incident as Markdown
- **Traces to:** AC-07.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0042 with summary, entries E1–E5, one update, one action item.
- **Steps:** 1. Alex exports as Markdown.
- **Expected:** A Markdown file downloads containing: summary (ID, title, severity, status, services, IC), the full timeline in event-time order, all status updates and all action items with owner and status.
- **Notes:** —

#### TC-DOC-040 — Export the full incident as PDF
- **Traces to:** AC-07.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Same as TC-DOC-039.
- **Steps:** 1. Alex exports as PDF.
- **Expected:** A PDF downloads with the same four sections and the same content as the Markdown export.
- **Notes:** —

#### TC-DOC-041 — Export screen states the retention notice
- **Traces to:** AC-07.2
- **Level:** E2E · **Priority:** P1
- **Preconditions:** Alex on INC-2026-0042.
- **Steps:** 1. Open the export screen.
- **Expected:** Before downloading, the screen shows a notice that exported files are outside System Tracker's retention control (they are not deleted when the incident is deleted).
- **Notes:** —

#### TC-DOC-042 — Hidden entries are excluded from non-Admin exports
- **Traces to:** AC-07.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** E4 hidden by Priya.
- **Steps:** 1. Alex exports Markdown and PDF. 2. Priya exports Markdown.
- **Expected:** Alex's files do not contain E4 or its body. Priya's export contains E4 marked "Hidden" with its reason.
- **Notes:** Admin export including hidden entries follows the reading of AC-07.3 (exclusion applies to non-Admins).

#### TC-DOC-043 — Private incident export is limited to permitted users
- **Traces to:** AC-07.4; BR-3; NFR-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0040 private; Ravi invited; Sam not invited.
- **Steps:** 1. Sam requests a Markdown export. 2. Ravi requests one. 3. Priya (Admin) requests one.
- **Expected:** Sam gets 403 and no file; Ravi and Priya get the file.
- **Notes:** —

#### TC-DOC-044 — Viewer export
- **Traces to:** §3 permissions; FR-DOC-07
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-3** (whether Viewers may export is not specified).

#### TC-DOC-045 — Export times carry their zone
- **Traces to:** AC-05.2, AC-07.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex (IST) exports INC-2026-0042.
- **Steps:** 1. Inspect times in the file.
- **Expected:** Every time is shown with its zone (e.g., "14:44 IST"); no time appears without a zone.
- **Notes:** —

### Cross-cutting

#### TC-DOC-046 — Entries are removed only with the whole incident at retention purge
- **Traces to:** BR-1; NFR-07; FR-ADM-06
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0031 Closed 2026-12-01 with timeline entries; `11-data-retention` purge job available.
- **Steps:** 1. Run the purge with the clock at 2027-02-21 (day 82). 2. Run it at 2027-02-22 (day 83).
- **Expected:** Day 82: all entries still present. Day 83: every timeline entry (including hidden ones and correction entries) of INC-2026-0031 is permanently deleted through this module's deletion hook. Entries of other incidents are untouched. No other code path removes entries.
- **Notes:** The purge schedule is owned by `11`; this test covers this module's deletion hook.

#### TC-DOC-047 — Timeline visibility follows incident privacy
- **Traces to:** BR-3; NFR-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0040 private; Ravi invited; Jordan (Viewer) not invited.
- **Steps:** 1. Jordan reads the timeline via API. 2. Jordan subscribes to the live channel for INC-2026-0040. 3. Ravi adds a note. 4. Priya (Admin) reads the timeline.
- **Expected:** Jordan's read returns 403; Jordan's live subscription is refused and he receives no entries. Ravi and Priya can read all entries.
- **Notes:** —

#### TC-DOC-048 — Discussion comments on the timeline
- **Traces to:** Spec §2.2; FR-COM-09
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-4** (whether comments appear on the timeline is not specified). Until resolved, comments create no timeline entry.

#### TC-DOC-049 — Markers are never color-only
- **Traces to:** NFR-09; AC-02.3, AC-04.2, AC-04.3, AC-03.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Timeline with a back-dated note, a corrected entry, a hidden entry (Admin view) and a key event.
- **Steps:** 1. Inspect each marker with an accessibility checker and in grayscale.
- **Expected:** Each marker has a text label and a glyph; text meets WCAG 2.1 AA contrast; markers are announced by a screen reader.
- **Notes:** —
