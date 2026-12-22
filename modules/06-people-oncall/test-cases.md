# Module 06 — People, Roles & On-call — Test Cases

| Field | Value |
|---|---|
| Module | `06-people-oncall` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the matching implementation task starts (see `tasks.md`, T-PPL-001 and T-PPL-022).
- Each case maps to IDs in `Spec.md` (FR-PPL-*, AC-*, BR-*, NFR-*). The coverage matrix in §3 shows every AC and BR has at least one case.
- A case passes only when **every** expected result holds.
- Level: **Unit** (one rule, no I/O), **Integration** (API + database + queue + real-time channel; other modules stubbed at their Spec §7 interface), **E2E** (browser against a running system). **Integration / performance** cases measure timing.
- Priority follows the FR: P0 = MVP, P1 = v1.
- Cases marked **Blocked by OP-n** are written as pending tests and not run until `Spec.md` resolves that open point.
- Where the Spec gives a provisional reading of an open point (marked "(OP-n)" in Spec §3), the case follows it and cites the OP.
- Permission denials are checked at the API (HTTP 403), not only by a missing button.

## 2. Test data / fixtures

Viewer's default time zone is IST (UTC+5:30). All stored times are UTC.

| Fixture | Content |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder); Ravi Kumar (Responder); Jordan Lee (Viewer); test user Lin Park (Responder, member of Payments) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Services | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3) |
| Payments rota | Weekly, start 2026-12-21 09:00, handoff 09:00 Asia/Kolkata (IST), ordered members Mei Tanaka, Alex Chen. Week of 2026-12-21: primary Mei, secondary Alex. |
| Platform rota | Weekly, start 2026-12-21 09:00, handoff 09:00 IST, ordered members Ravi Kumar, Sam Ortiz. Week of 2026-12-21: primary Ravi, secondary Sam. |
| Web team | No rota (used only for OP-4 cases) |
| Override O1 | Payments rota: Lin Park replaces Mei Tanaka from 2026-12-24 00:00 IST to 2026-12-26 00:00 IST, reason "Leave" |
| Severity paging (§7) | SEV1 and SEV2: primary on-call immediately, all hours; SEV3: business hours (OP-3); SEV4: no page. SEV1 escalation time 5 min (default). |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen. Services Payments API, Checkout Web. IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka. War-room https://meet.example.com/inc-0042. |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, IC Ravi Kumar |
| INC-2026-0040 | "Suspicious admin logins", SEV2, private, invited member Ravi Kumar |
| Clock | Controllable clock, default 2026-12-22 09:14 UTC |

## 3. Coverage matrix

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-PPL-001 |
| AC-01.2 | TC-PPL-002, TC-PPL-004 |
| AC-01.3 | TC-PPL-002, TC-PPL-005 |
| AC-02.1 | TC-PPL-005, TC-PPL-006 |
| AC-02.2 | TC-PPL-002, TC-PPL-007 |
| AC-02.3 | TC-PPL-008 |
| AC-03.1 | TC-PPL-011, TC-PPL-013 |
| AC-03.2 | TC-PPL-012, TC-PPL-015 |
| AC-03.3 | TC-PPL-011, TC-PPL-014 |
| AC-04.1 | TC-PPL-016, TC-PPL-017 |
| AC-04.2 | TC-PPL-016, TC-PPL-018 |
| AC-04.3 | TC-PPL-019 |
| AC-05.1 | TC-PPL-022, TC-PPL-023, TC-PPL-024, TC-PPL-025, TC-PPL-026, TC-PPL-027 |
| AC-05.2 | TC-PPL-028 |
| AC-05.3 | TC-PPL-029 |
| AC-06.1 | TC-PPL-033, TC-PPL-034, TC-PPL-039 |
| AC-06.2 | TC-PPL-037, TC-PPL-038 |
| AC-06.3 | TC-PPL-035, TC-PPL-037 |
| AC-06.4 | TC-PPL-036 |
| AC-06.5 | TC-PPL-041 |
| AC-07.1 | TC-PPL-042, TC-PPL-043 |
| AC-07.2 | TC-PPL-044 |
| AC-08.1 | TC-PPL-047, TC-PPL-048, TC-PPL-053 |
| AC-08.2 | TC-PPL-049, TC-PPL-050 |
| AC-08.3 | TC-PPL-051 |
| AC-08.4 | TC-PPL-052 |
| AC-09.1 | TC-PPL-056 |
| AC-09.2 | TC-PPL-057 |
| AC-10.1 | TC-PPL-058, TC-PPL-059 |
| AC-10.2 | TC-PPL-058 |
| BR-1 | TC-PPL-007 |
| BR-2 | TC-PPL-030 |
| BR-3 | TC-PPL-041 |
| §3 permissions | TC-PPL-003, 004, 010, 013, 020, 021, 040, 045, 055, 060 |
| Spec §7 provides (IC, Comms Lead) | TC-PPL-062 |
| Retention deletion hook (11 Spec §7) | TC-PPL-063 |
| Audit of rota changes (01 Spec AC-05.1) | TC-PPL-064 |
| OP-2 (SEV2/SEV3 escalation times) | TC-PPL-054 (Blocked) |
| OP-3 (business hours) | TC-PPL-025 (Blocked) |
| OP-4 (no rota / no one on call) | TC-PPL-027 (Blocked) |
| OP-7 (several roles / several SMEs) | TC-PPL-009 (Blocked) |

Testable NFRs:

| NFR | Test cases |
|---|---|
| NFR-02 (page within 30 s) | TC-PPL-028 |
| NFR-03 (live within 2 s) | TC-PPL-057 |
| NFR-05 (private incidents server-side) | TC-PPL-015 |
| NFR-08 (mobile for on-call) | TC-PPL-046 |
| NFR-09 (no color-only meaning) | TC-PPL-061 |
| NFR-10 / NFR-11 (retry, degraded mode) | TC-PPL-031, TC-PPL-032 |
| NFR-07 (deleted with the incident) | TC-PPL-063 |

## 4. Test cases

### FR-PPL-01 — Initial IC (P0)

#### TC-PPL-001 — Declarer becomes Incident Commander
- **Traces to:** AC-01.1; US-1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex Chen (Responder) logged in.
- **Steps:** 1. Alex declares INC-2026-0042 (SEV1, Payments API). 2. Read the incident's roles.
- **Expected:** One IncidentRole: user Alex, role Incident Commander, assigned at = declared at, assigned by = Alex, unassigned at empty.
- **Notes:** —

#### TC-PPL-002 — IC reassignment ends the previous IC's role in one step
- **Traces to:** AC-01.2, AC-01.3, AC-02.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042, IC Alex. Clock 09:30 UTC.
- **Steps:** 1. Alex reassigns IC to Ravi Kumar. 2. Read roles and timeline.
- **Expected:** Alex's IC role has unassigned at 09:30 UTC; Ravi's IC role has assigned at 09:30 UTC, assigned by Alex. At no moment are there zero or two active ICs. A timeline entry "Alex Chen made Ravi Kumar Incident Commander (was Alex Chen)" is emitted to `05`.
- **Notes:** —

#### TC-PPL-003 — A non-IC Responder cannot reassign IC
- **Traces to:** Spec §3; AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** IC Alex; Mei Tanaka is SME.
- **Steps:** 1. Mei sends a request to make herself IC.
- **Expected:** 403; roles unchanged; no timeline entry.
- **Notes:** —

#### TC-PPL-004 — Admin can reassign IC
- **Traces to:** Spec §3; AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** IC Alex.
- **Steps:** 1. Priya Nair (Admin) reassigns IC to Sam Ortiz.
- **Expected:** Succeeds; Alex's role ends, Sam is IC, assigned by Priya.
- **Notes:** Follows the Spec §3 provisional reading "Admin ✔ (OP-1)". Revisit if OP-1 changes.

### FR-PPL-02 — Incident roles (P0)

#### TC-PPL-005 — Assign each incident role
- **Traces to:** AC-02.1, AC-01.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042, IC Alex.
- **Steps:** 1. Alex assigns Sam Ortiz as Communications Lead. 2. Mei Tanaka as Subject-Matter Expert. 3. Ravi Kumar as Scribe.
- **Expected:** Three IncidentRole records, each with assigned at and assigned by Alex; three timeline entries emitted.
- **Notes:** —

#### TC-PPL-006 — Unknown role is rejected
- **Traces to:** AC-02.1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Assign role "Deputy IC".
- **Expected:** Validation error; no record created. Only the four roles of AC-02.1 are accepted.
- **Notes:** —

#### TC-PPL-007 — Exactly one IC under concurrent reassignment
- **Traces to:** AC-02.2; BR-1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** IC Alex; Priya (Admin) and Alex both on the incident.
- **Steps:** 1. At the same moment Alex makes Ravi IC and Priya makes Sam IC. 2. Read active roles.
- **Expected:** Exactly one active IC (whichever request committed last), the other assignment has an unassigned at; there is never a moment with two active ICs; both changes appear on the timeline in commit order.
- **Notes:** Admin assigning follows Spec §3 provisional reading (OP-1).

#### TC-PPL-008 — Assigned users are notified
- **Traces to:** AC-02.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** `02-notifications-integrations` send-notification stub records calls.
- **Steps:** 1. Alex assigns Sam as Communications Lead.
- **Expected:** One notification request to Sam naming incident INC-2026-0042 and role Communications Lead, channels in-app and email (Slack DM added in v1 per FR-INT-02).
- **Notes:** —

#### TC-PPL-009 — One user with several roles; several SMEs or Scribes
- **Traces to:** FR-PPL-02
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-7.**

#### TC-PPL-010 — Viewer cannot assign roles
- **Traces to:** Spec §3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan Lee (Viewer).
- **Steps:** 1. Jordan sends a role-assign request.
- **Expected:** 403; no change.
- **Notes:** —

### FR-PPL-03 — Join / follow (P0)

#### TC-PPL-011 — Responder joins as responder
- **Traces to:** AC-03.1, AC-03.3
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** Ravi not involved in INC-2026-0042.
- **Steps:** 1. Ravi clicks "Join as responder". 2. Check participants, who's here and timeline.
- **Expected:** Participant record (Ravi, responder); Ravi appears in who's here as "Responder"; timeline entry "Ravi Kumar joined as responder".
- **Notes:** —

#### TC-PPL-012 — Viewer follows as observer
- **Traces to:** AC-03.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan Lee (Viewer).
- **Steps:** 1. Jordan clicks "Follow". 2. An update is published on the incident (via `07`).
- **Expected:** Participant record (Jordan, observer). Jordan receives the incident's notifications. Jordan's incident page stays read-only.
- **Notes:** —

#### TC-PPL-013 — Viewer cannot join as responder
- **Traces to:** AC-03.1; Spec §3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan (Viewer).
- **Steps:** 1. Jordan sends a join-as-responder request.
- **Expected:** 403; no participant record; the UI offers only "Follow".
- **Notes:** —

#### TC-PPL-014 — Leaving is shown on the timeline
- **Traces to:** AC-03.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Ravi joined as responder.
- **Steps:** 1. Ravi clicks "Leave".
- **Expected:** Ravi's participant record ends; he leaves who's here; timeline entry "Ravi Kumar left".
- **Notes:** —

#### TC-PPL-015 — Private incident: only users with access can join or follow
- **Traces to:** AC-03.2 ("any user with access"); NFR-05
- **Level:** Integration · **Priority:** P1 (private incidents are P1)
- **Preconditions:** INC-2026-0040 private; Ravi invited; Sam not invited.
- **Steps:** 1. Sam sends follow and join requests. 2. Ravi joins.
- **Expected:** Sam gets 403 for both; Ravi's join succeeds.
- **Notes:** —

### FR-PPL-04 — Page from the incident (P0)

#### TC-PPL-016 — IC pages a team's current primary on-call
- **Traces to:** AC-04.1, AC-04.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** IC Alex on INC-2026-0042; Platform primary Ravi.
- **Steps:** 1. Alex pages team Platform with message "Need DB help".
- **Expected:** A Page record: target Platform → Ravi, sent at set, escalation step "primary". Notification requests to Ravi in-app and email (MVP).
- **Notes:** —

#### TC-PPL-017 — IC pages a named individual
- **Traces to:** AC-04.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** IC Alex.
- **Steps:** 1. Alex pages Lin Park directly.
- **Expected:** A Page record targeting Lin; notification requests to Lin in-app and email.
- **Notes:** —

#### TC-PPL-018 — Pages include Slack DM in v1
- **Traces to:** AC-04.2; FR-INT-02
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Slack integration enabled.
- **Steps:** 1. Alex pages Platform.
- **Expected:** Notification requests to Ravi in-app, email **and** Slack DM; no other channel.
- **Notes:** —

#### TC-PPL-019 — Page and acknowledgement are recorded on the timeline
- **Traces to:** AC-04.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Page to Ravi from TC-PPL-016.
- **Steps:** 1. Ravi clicks "Acknowledge" on the in-app notification.
- **Expected:** Page record has acknowledged by Ravi and acknowledged at. Two timeline entries emitted: "Alex Chen paged Platform (Ravi Kumar)" and "Ravi Kumar acknowledged the page".
- **Notes:** —

#### TC-PPL-020 — A non-IC Responder cannot page
- **Traces to:** Spec §3; AC-04.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Mei is SME, not IC.
- **Steps:** 1. Mei sends a page request for Platform. 2. Jordan (Viewer) does the same.
- **Expected:** Both 403; no Page record; no notification.
- **Notes:** —

#### TC-PPL-021 — Admin can page from the incident
- **Traces to:** Spec §3; AC-04.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Priya (Admin).
- **Steps:** 1. Priya pages Platform.
- **Expected:** Page created and sent to Ravi.
- **Notes:** Follows Spec §3 provisional reading "Admin ✔ (OP-1)".

### FR-PPL-05 — Auto-page owning team (P0)

#### TC-PPL-022 — SEV1 declaration pages the owning team's primary, at any hour
- **Traces to:** AC-05.1; US-1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Clock 2026-12-22 21:00 UTC (02:30 IST next day, night).
- **Steps:** 1. Alex declares a SEV1 incident on Payments API.
- **Expected:** Mei Tanaka (Payments primary) is paged immediately; Page record step "primary"; timeline entry emitted.
- **Notes:** —

#### TC-PPL-023 — SEV2 pages immediately at all hours
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Clock on a Sunday 2026-12-27 03:00 UTC.
- **Steps:** 1. Declare SEV2 on Auth Service.
- **Expected:** Ravi Kumar (Platform primary) is paged immediately.
- **Notes:** —

#### TC-PPL-024 — SEV4 sends no page
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. Declare SEV4 on Notifications Worker (Platform).
- **Expected:** No Page record and no page notification to Ravi.
- **Notes:** —

#### TC-PPL-025 — SEV3 pages during business hours only
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-3** (business hours not defined).

#### TC-PPL-026 — Each affected service's owning team is paged; adding a service pages its team
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Declare SEV1 with Payments API and Auth Service. 2. Later, add Orders DB (Platform) and Notifications Worker (Platform) to a separate SEV2 incident declared on Payments API.
- **Expected:** Step 1: Mei (Payments) and Ravi (Platform) each paged once. Step 2: adding the Platform services pages Ravi.
- **Notes:** Whether a team already paged for the same incident is paged again when another of its services is added is not specified; this case asserts only that the team is paged on the first added service.

#### TC-PPL-027 — Team with no rota or no one on call
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-4** (e.g., Checkout Web → Web team has no rota).

#### TC-PPL-028 — Page sent within 30 s of declaration
- **Traces to:** AC-05.2; NFR-02; US-1
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** Normal load (50 active incidents).
- **Steps:** 1. Declare 30 SEV1 incidents on Payments API. 2. Measure declared at → notification handed to the in-app and email channels.
- **Expected:** Every page is sent within 30 s of declaration; declaring itself completes in < 1 s (p95).
- **Notes:** —

#### TC-PPL-029 — First acknowledgement sets "acknowledged at"
- **Traces to:** AC-05.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042 declared 09:14 UTC on Payments API; Mei paged; IC also paged Platform (Ravi).
- **Steps:** 1. Mei acknowledges at 09:16:00 UTC. 2. Ravi acknowledges at 09:18:00 UTC.
- **Expected:** Incident acknowledged at = 09:16:00 UTC and is not changed by Ravi's later acknowledgement. The value is passed to `05` metrics.
- **Notes:** —

#### TC-PPL-030 — Admin severity change applies the new paging rule at once
- **Traces to:** BR-2; US-1a
- **Level:** Integration · **Priority:** P0
- **Preconditions:** SEV4 incident on Auth Service (no page sent).
- **Steps:** 1. Priya (Admin) changes severity SEV4 → SEV2 (event from `04`).
- **Expected:** Ravi (Platform primary) is paged immediately, within 30 s of the change.
- **Notes:** —

#### TC-PPL-031 — Email failure: in-app page still arrives, failure retried
- **Traces to:** NFR-10, NFR-11; AC-04.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Email provider stub returns errors.
- **Steps:** 1. Declare SEV1 on Payments API. 2. Restore email after 2 minutes.
- **Expected:** Mei gets the in-app page immediately; the email failure is logged and retried; the email is delivered after restore; the incident page shows the delivery-problem banner while email is failing.
- **Notes:** Delivery and retry are owned by `02`; this case checks that paging uses them and stays usable.

#### TC-PPL-032 — Slack failure in v1 behaves the same way
- **Traces to:** NFR-11; AC-04.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Slack stub failing.
- **Steps:** 1. IC pages Platform.
- **Expected:** In-app and email delivered; Slack DM queued for retry; banner shown on the incident page.
- **Notes:** —

### FR-PPL-06 — Built-in rota (P0)

#### TC-PPL-033 — Admin creates a rota with all fields; weekly by default
- **Traces to:** AC-06.1; Spec §3
- **Level:** Integration + E2E · **Priority:** P0
- **Preconditions:** Priya (Admin).
- **Steps:** 1. Create the Payments rota from §2 without changing rotation length.
- **Expected:** Rota saved with team Payments, rotation length 1 week (default), start date, ordered members Mei then Alex, handoff 09:00, time zone Asia/Kolkata.
- **Notes:** —

#### TC-PPL-034 — Rota validation errors
- **Traces to:** AC-06.1
- **Level:** Unit + E2E · **Priority:** P0
- **Preconditions:** Priya on the rota form.
- **Steps:** 1. Save with no handoff time. 2. Save with no time zone. 3. Save with rotation length 0 days.
- **Expected:** Each save is rejected with a field-level message; nothing saved.
- **Notes:** —

#### TC-PPL-035 — Compute primary and secondary for a moment
- **Traces to:** AC-06.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Payments rota from §2, no overrides.
- **Steps:** 1. Compute for 2026-12-22 14:44 IST. 2. For 2026-12-29 12:00 IST.
- **Expected:** 1: primary Mei, secondary Alex. 2: primary Alex, secondary Mei (members advance one place per rotation period, following the order given in AC-06.1).
- **Notes:** Spec AC-06.1 says "ordered members giving primary and secondary"; the advance-by-one reading is the plain meaning of a rotation. Confirm with the Spec owner (raised as a gap).

#### TC-PPL-036 — Handoff happens at the handoff time in the rota's zone (boundary)
- **Traces to:** AC-06.4
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Payments rota (handoff 09:00 IST). A second rota in Europe/London with handoff 09:00 spanning the 2027-03-28 clock change.
- **Steps:** 1. Compute primary at 2026-12-28 08:59 IST and 09:00 IST. 2. Compute the London rota's handoff instant before and after the clock change.
- **Expected:** 1: 08:59 → Mei; 09:00 → Alex. 2: handoff stays at 09:00 London local time (08:00 UTC after the change, 09:00 UTC before).
- **Notes:** —

#### TC-PPL-037 — Override replaces a user for its time range (boundaries)
- **Traces to:** AC-06.2, AC-06.3
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Override O1 (Lin replaces Mei, 2026-12-24 00:00 → 2026-12-26 00:00 IST).
- **Steps:** 1. Compute primary at 2026-12-23 23:59 IST, 2026-12-24 00:00 IST, 2026-12-25 23:59 IST, 2026-12-26 00:00 IST.
- **Expected:** Mei, Lin, Lin, Mei. Secondary stays Alex throughout.
- **Notes:** —

#### TC-PPL-038 — Override needs a reason and a valid range
- **Traces to:** AC-06.2
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Priya adding an override.
- **Steps:** 1. Save without a reason. 2. Save with end before start.
- **Expected:** Both rejected with field-level messages.
- **Notes:** —

#### TC-PPL-039 — Configurable rotation length
- **Traces to:** AC-06.1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Platform rota changed to 3-day rotation, start 2026-12-21 09:00 IST.
- **Steps:** 1. Compute primary at 2026-12-24 08:59 IST and 09:00 IST.
- **Expected:** Ravi, then Sam.
- **Notes:** —

#### TC-PPL-040 — Only Admins manage rotas and overrides
- **Traces to:** Spec §3; FR-ADM-03
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Ravi Kumar (Responder, Platform team lead); Jordan (Viewer).
- **Steps:** 1. Ravi sends a create-override request on the Platform rota. 2. Jordan sends an update-rota request.
- **Expected:** Both 403; nothing changed. The rota screen shows read-only to them.
- **Notes:** Follows Spec §3 "Responder ✘ (see OP-6)"; team-lead rights stay out until OP-6 is resolved.

#### TC-PPL-041 — The built-in rota is the only on-call source
- **Traces to:** AC-06.5; BR-3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** None.
- **Steps:** 1. Inspect Admin settings and the API for any external on-call source. 2. Declare a SEV1 and trace where the paged user came from.
- **Expected:** No setting or endpoint for an external on-call tool exists; the paged user is the one computed by the rota (with overrides).
- **Notes:** —

### FR-PPL-07 — On-call views (P0)

#### TC-PPL-042 — "Who's on call now" per team
- **Traces to:** AC-07.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Clock 2026-12-22 14:44 IST.
- **Steps:** 1. Open On-call.
- **Expected:** Payments: primary Mei Tanaka, secondary Alex Chen. Platform: primary Ravi Kumar, secondary Sam Ortiz. Web: shown as having no rota. Each row shows until when the shift runs, with zone (e.g., "until Mon 28 Dec 09:00 IST").
- **Notes:** The Web row only displays the fact; paging behaviour for it is OP-4.

#### TC-PPL-043 — Overrides show in "who's on call now"
- **Traces to:** AC-07.1, AC-06.3
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Clock 2026-12-24 10:00 IST; override O1 active.
- **Steps:** 1. Open On-call.
- **Expected:** Payments primary Lin Park, marked as an override ("covering for Mei Tanaka — Leave").
- **Notes:** —

#### TC-PPL-044 — Each user sees their own upcoming shifts
- **Traces to:** AC-07.2
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Alex logged in; clock 2026-12-22.
- **Steps:** 1. Open On-call → "My shifts".
- **Expected:** Lists Alex's upcoming shifts: secondary Payments until 2026-12-28 09:00 IST, then primary Payments 2026-12-28 09:00 → 2027-01-04 09:00 IST. Overrides that affect Alex are reflected. Times shown with zone.
- **Notes:** Advance-by-one reading as in TC-PPL-035.

#### TC-PPL-045 — Viewer can see on-call views but not edit
- **Traces to:** Spec §3; AC-07.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Jordan (Viewer).
- **Steps:** 1. Open On-call.
- **Expected:** "Who's on call now" visible; no edit or override controls.
- **Notes:** —

#### TC-PPL-046 — On-call view and page acknowledgement on a 360 px mobile browser
- **Traces to:** NFR-08; AC-07.1; AC-05.3
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Viewport 360 × 740; Mei paged for INC-2026-0042.
- **Steps:** 1. Open the page notification. 2. Tap "Acknowledge". 3. Open On-call.
- **Expected:** All controls visible without horizontal scrolling; acknowledge target ≥ 44 px; acknowledgement recorded; on-call list readable.
- **Notes:** —

### FR-PPL-08 — Escalation (P1)

Escalation fixture: clock 2026-12-24 10:00 IST (override O1 active), so Payments primary Lin Park, secondary Alex Chen, team lead Mei Tanaka.

#### TC-PPL-047 — Unacknowledged SEV1 page escalates to the secondary at 5 minutes (boundary)
- **Traces to:** AC-08.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** SEV1 declared on Payments API at 04:30:00 UTC; Lin paged.
- **Steps:** 1. Advance clock to 04:34:59 UTC. 2. Advance to 04:35:00 UTC.
- **Expected:** At 4:59 no escalation. At 5:00 Alex (secondary) is paged; Page record step "secondary".
- **Notes:** —

#### TC-PPL-048 — Still unacknowledged: escalates to the team lead
- **Traces to:** AC-08.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** TC-PPL-047 state, no acknowledgement.
- **Steps:** 1. Advance the clock until the next escalation step runs.
- **Expected:** Mei Tanaka (Payments team lead) is paged; step "team lead". Order is always primary → secondary → team lead, and no further steps follow.
- **Notes:** The Spec does not state the wait before the team-lead step; this case asserts order only (raised as a gap).

#### TC-PPL-049 — Acknowledging in the web app stops escalation (boundary)
- **Traces to:** AC-08.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Lin paged at 04:30:00 UTC.
- **Steps:** 1. Lin acknowledges at 04:34:59 UTC. 2. Advance clock to 04:40 UTC.
- **Expected:** No escalation to Alex or Mei. Acknowledged at = 04:34:59 UTC.
- **Notes:** —

#### TC-PPL-050 — Acknowledging from Slack stops escalation
- **Traces to:** AC-08.2; FR-INT-06
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex paged at the secondary step.
- **Steps:** 1. Alex presses "Acknowledge" in the Slack DM (via `02`'s Slack action).
- **Expected:** Page acknowledged by Alex; no team-lead step; timeline entry "acknowledged via Slack".
- **Notes:** —

#### TC-PPL-051 — Each escalation step is on the timeline
- **Traces to:** AC-08.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Full escalation from TC-PPL-047/048.
- **Steps:** 1. Read emitted timeline events.
- **Expected:** Entries for: page to Lin (primary), escalation to Alex (secondary), escalation to Mei (team lead), each with time.
- **Notes:** —

#### TC-PPL-052 — Escalation uses email, Slack DM and in-app only
- **Traces to:** AC-08.4; requirement §2.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Full escalation run.
- **Steps:** 1. Inspect all notification requests.
- **Expected:** Only in-app, email and Slack DM channels used; no SMS or phone channel exists or is requested.
- **Notes:** —

#### TC-PPL-053 — Configured SEV1 escalation time is respected
- **Traces to:** AC-08.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Admin sets SEV1 escalation time to 10 min.
- **Steps:** 1. Lin paged at 04:30:00 UTC. 2. Check at 04:35:00 and 04:40:00 UTC.
- **Expected:** No escalation at 5 min; escalation to Alex at 10 min.
- **Notes:** —

#### TC-PPL-054 — Default escalation times for SEV2 and SEV3
- **Traces to:** AC-08.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** —
- **Expected:** —
- **Notes:** **Blocked by OP-2.**

#### TC-PPL-055 — Only the paged user can acknowledge their page
- **Traces to:** Spec §3 ("acknowledge a page sent to self")
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Lin paged.
- **Steps:** 1. Sam Ortiz sends an acknowledge request for Lin's page.
- **Expected:** 403; page unacknowledged.
- **Notes:** —

### FR-PPL-09 — Who's here (P0)

#### TC-PPL-056 — Who's here lists people with their role
- **Traces to:** AC-09.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** INC-2026-0042 with IC Alex, Comms Lead Sam, SME Mei; Ravi joined as responder; Jordan following.
- **Steps:** 1. Open the incident page.
- **Expected:** List shows Alex Chen — Incident Commander; Sam Ortiz — Communications Lead; Mei Tanaka — Subject-Matter Expert; Ravi Kumar — Responder; Jordan Lee — Observer. Role is text, not color.
- **Notes:** —

#### TC-PPL-057 — Who's here updates within 2 s
- **Traces to:** AC-09.2; NFR-03
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** Two sessions on INC-2026-0042.
- **Steps:** 1. Ravi joins. 2. Alex makes Ravi Scribe. 3. Ravi leaves. Repeat 30 times.
- **Expected:** Each change shows in the other session within 2 s without refresh.
- **Notes:** —

### FR-PPL-10 — War-room link (P1)

#### TC-PPL-058 — Attach a war-room link and show it in the header
- **Traces to:** AC-10.1, AC-10.2
- **Level:** Integration + E2E · **Priority:** P1
- **Preconditions:** IC Alex.
- **Steps:** 1. Alex sets https://meet.example.com/inc-0042. 2. Open the incident as Jordan (Viewer).
- **Expected:** URL saved on the incident; shown as a prominent "Join war room" link in the incident header for everyone with access.
- **Notes:** —

#### TC-PPL-059 — Invalid war-room URL rejected
- **Traces to:** AC-10.1
- **Level:** Unit · **Priority:** P1
- **Preconditions:** None.
- **Steps:** 1. Save "meet inc 42". 2. Save a non-web scheme such as "ftp://example.com".
- **Expected:** Both rejected with "Enter a valid video call link (https://…)".
- **Notes:** —

#### TC-PPL-060 — Who may set the war-room link
- **Traces to:** Spec §3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Mei (Responder, not IC); Jordan (Viewer).
- **Steps:** 1. Mei sets the link. 2. Jordan sets the link.
- **Expected:** Mei succeeds; Jordan gets 403.
- **Notes:** Mei succeeding follows Spec §3 provisional reading "Responder ✔ (OP-5)".

### Cross-cutting

#### TC-PPL-061 — Roles, on-call and page states are never color-only
- **Traces to:** NFR-09
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Screens with who's here, on-call list, page status.
- **Steps:** 1. Check in grayscale and with a screen reader.
- **Expected:** Roles, "Primary"/"Secondary", override, page status (sent, acknowledged, escalated) each have text and glyph; contrast meets WCAG 2.1 AA.
- **Notes:** —

#### TC-PPL-062 — Current IC and Comms Lead are provided to other modules
- **Traces to:** Spec §7 (Provides current IC and Comms Lead → 07, 09)
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0042 with IC Alex, Comms Lead Sam. A second incident with an IC and no Comms Lead.
- **Steps:** 1. Call the read interface as `07-communication` and as `09-postmortem` for both incidents. 2. Reassign IC on INC-2026-0042 to Ravi and call again.
- **Expected:** INC-2026-0042 returns IC Alex and Comms Lead Sam, then IC Ravi after reassignment. The second incident returns its IC and an empty Comms Lead.
- **Notes:** —

#### TC-PPL-063 — Deletion hook removes this module's incident records at purge
- **Traces to:** NFR-07; FR-ADM-06; `11-data-retention` Spec §7 (deletion hooks of every module, including 06)
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0031 (Closed 2026-12-01) has roles, participants and page records. Rotas and overrides exist (not tied to an incident).
- **Steps:** 1. `11` runs the purge at 2027-02-21 (day 82). 2. Runs it at 2027-02-22 (day 83).
- **Expected:** Day 82: records still present. Day 83: all IncidentRole, participant and Page records of INC-2026-0031 are permanently deleted; rotas, overrides and other incidents' records are untouched. Running the hook again is a no-op.
- **Notes:** Module 06 Spec §7 does not list this hook; it is required by module 11's Spec (reported as an inconsistency).

#### TC-PPL-064 — Rota and override changes are written to the audit log
- **Traces to:** FR-ADM-05; `01-access-administration` Spec AC-05.1 (rotas are administrative changes); Spec §7 of `01` (audit write used by 06)
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Audit write from `01` available.
- **Steps:** 1. Priya changes the Payments handoff time from 09:00 to 10:00. 2. Priya adds override O1.
- **Expected:** Two audit entries with actor Priya, action, target (rota / override), before and after values, and timestamp.
- **Notes:** Not listed in module 06 Spec; required by module 01 Spec (reported as an inconsistency).
