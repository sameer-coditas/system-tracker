# Module 07 — Communication & Updates — Test Cases

| Field | Value |
|---|---|
| Module | `07-communication` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

---

## 1. How to use

- Tests are written from these cases **before** the feature is implemented. A task in `tasks.md` is Done only when the test cases it names pass.
- Every case traces to one or more IDs in this module's `Spec.md` (FR-COM-*, AC-*, BR-*, NFR-*, the §3 permission table, or the §7 interfaces). Nothing here goes beyond the Spec.
- A case passes only when **every** expected result holds. A partial pass is a fail.
- Level: **Unit** (one service or rule, no network), **Integration** (API + database + queue, with Slack and email replaced by test doubles), **E2E** (browser against a running system). Timing checks (≤ 2 s, ≤ 30 s) are Integration/performance tests run on production-like infrastructure.
- Permission denials are checked at the **server** (HTTP 403 from the API), not only by hidden controls in the UI.
- "Blocked by OP-n" means the expected result depends on an open point in `Spec.md` §11 that the Spec does not settle. Write the test skeleton but do not assert the blocked part until the Spec is updated.
- Where the Spec gives a provisional reading of an open point, the case follows it and cites the OP.

## 2. Test data / fixtures

Viewer's time zone is IST (UTC+5:30) unless stated. All times are stored in UTC.

| Kind | Fixture |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder, IC of INC-2026-0042); Sam Ortiz (Responder, Comms Lead of INC-2026-0042); Mei Tanaka (Responder, SME, Payments lead); Ravi Kumar (Responder, Platform lead, IC of INC-2026-0041); Jordan Lee (Viewer, Support lead) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Services | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3) |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen; Payments API = Major Outage, Checkout Web = Degraded; IC Alex Chen, Comms Lead Sam Ortiz, SME Mei Tanaka; last stakeholder update published 09:45 UTC (15:15 IST) by Sam Ortiz; next update due 10:15 UTC (15:45 IST); war room https://meet.example.com/inc-0042 |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 2026-12-22 06:02 UTC; Reporting Service = Degraded; IC Ravi Kumar; no Comms Lead |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC; Auth Service |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01; deletes on 2027-02-22 |
| INC-2026-0040 | "Suspicious admin logins", SEV2, **private**, Investigating; members Alex Chen and Ravi Kumar (plus Admins) |
| Subscriptions | Jordan Lee → INC-2026-0042 (in-app, email); Jordan Lee → Payments API service (email); Mei Tanaka → all SEV1/SEV2 (in-app) |
| Broadcast channels (P1) | `#incidents` (company-wide), `#team-payments` (Payments team) |
| Templates (P1) | SEV1 + Identified template; SEV3 + Investigating template |
| Test doubles | Slack and email delivery from `02-notifications-integrations` replaced by recording fakes that can be switched to "failing" |
| Clock | Controllable test clock; default "now" 2026-12-22 10:00 UTC (15:30 IST) |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-COM-001, TC-COM-002 |
| AC-01.2 | TC-COM-002, TC-COM-003, TC-COM-062 |
| AC-01.3 | TC-COM-004, TC-COM-005 |
| AC-01.4 | TC-COM-006 |
| AC-02.1 | TC-COM-010 |
| AC-02.2 | TC-COM-011, TC-COM-012 |
| AC-02.3 | TC-COM-012, TC-COM-013 |
| AC-02.4 | TC-COM-014, TC-COM-009 |
| AC-03.1 | TC-COM-015, TC-COM-016 |
| AC-03.2 | TC-COM-017, TC-COM-018 |
| AC-04.1 | TC-COM-019, TC-COM-020, TC-COM-026 |
| AC-04.2 | TC-COM-021, TC-COM-009 |
| AC-04.3 | TC-COM-022, TC-COM-023, TC-COM-024, TC-COM-030 |
| AC-04.4 | TC-COM-025 |
| AC-04.5 | TC-COM-027 |
| AC-04.6 | TC-COM-028, TC-COM-029 |
| AC-05.1 | TC-COM-031, TC-COM-032, TC-COM-033, TC-COM-038 |
| AC-05.2 | TC-COM-031, TC-COM-035 |
| AC-05.3 | TC-COM-034 |
| AC-05.4 | TC-COM-036 |
| AC-05.5 | TC-COM-031, TC-COM-037 |
| AC-06.1 | TC-COM-039 |
| AC-06.2 | TC-COM-040 |
| AC-06.3 | TC-COM-041 |
| AC-07.1 | TC-COM-044, TC-COM-045 |
| AC-08.1 | TC-COM-046 |
| AC-08.2 | TC-COM-047 |
| AC-08.3 | TC-COM-048 |
| AC-08.4 | TC-COM-049 |
| AC-09.1 | TC-COM-051 |
| AC-09.2 | TC-COM-052, TC-COM-056 |
| AC-09.3 | TC-COM-055 |
| AC-10.1 | TC-COM-057 |
| AC-10.2 | TC-COM-058 |
| AC-10.3 | TC-COM-059 |
| BR-1 | TC-COM-060 |
| BR-2 | TC-COM-042, TC-COM-043 |
| BR-3 | TC-COM-036, TC-COM-054, TC-COM-055, TC-COM-056 |
| §3 permission table | TC-COM-007, TC-COM-008, TC-COM-013, TC-COM-016, TC-COM-020, TC-COM-037, TC-COM-039, TC-COM-045, TC-COM-053 |
| §7 Slack "post update" handler | TC-COM-062 |
| §7 Provides overdue flag / next-update-due | TC-COM-061 |

### 3.2 Testable non-functional requirements

| NFR | What is checked | Test cases |
|---|---|---|
| NFR-02 | Subscriber notifications, reminders and @mention notifications sent within 30 s | TC-COM-030, TC-COM-034, TC-COM-052 |
| NFR-03 | New update and status page changes visible to other viewers within 2 s without refresh | TC-COM-005, TC-COM-049 |
| NFR-08 | Post update in ≤ 3 clicks; works on a 360 px mobile browser | TC-COM-006 |
| NFR-09 | Severity, service status, audience and "Update overdue" carry text and glyph, never color alone | TC-COM-050 |
| NFR-11 | Slack or email failure: banner, in-app still delivered, queued retry | TC-COM-042, TC-COM-043 |

---

## 4. Test cases

### FR-COM-01 — Structured update (P0)

**TC-COM-001 — Publish a complete structured update**
| Field | Value |
|---|---|
| Traces to | FR-COM-01, AC-01.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042 exists; Sam Ortiz logged in; clock 09:45 UTC |
| Steps | 1. Open the post-update form on INC-2026-0042. 2. Enter current status "Identified", impact "Card payments failing for all checkout users", what's being done "Rolling back payments-gateway config", next update time 10:15 UTC. 3. Choose audience Stakeholder. 4. Publish. |
| Expected result | A StatusUpdate is stored with incident INC-2026-0042, audience stakeholder, status, body (status, impact, actions), next update due 10:15 UTC, published by Sam Ortiz, published at 09:45 UTC. The API returns success. |
| Notes | — |

**TC-COM-002 — Each of the four parts is required**
| Field | Value |
|---|---|
| Traces to | AC-01.1, AC-01.2 |
| Level | Unit |
| Priority | P0 |
| Preconditions | Update validation service available |
| Steps | Validate four drafts, each missing exactly one part: 1. no current status; 2. no impact; 3. no what's being done; 4. no next update time. Also validate 5. whitespace-only impact. |
| Expected result | Each draft is rejected with a field-level error naming the missing part. No update is stored. |
| Notes | — |

**TC-COM-003 — Server rejects an incomplete update sent directly to the API**
| Field | Value |
|---|---|
| Traces to | AC-01.2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Sam Ortiz authenticated via API |
| Steps | 1. Send a create-update request for INC-2026-0042 without the impact part. |
| Expected result | Validation error response (4xx, not 403) naming the missing field; no StatusUpdate, no timeline entry, no notification is created. |
| Notes | — |

**TC-COM-004 — Publishing creates a timeline entry**
| Field | Value |
|---|---|
| Traces to | AC-01.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As TC-COM-001 |
| Steps | 1. Publish the update from TC-COM-001. 2. Read the INC-2026-0042 timeline. |
| Expected result | Exactly one new timeline entry of type "update" with actor Sam Ortiz and recorded time 09:45 UTC, emitted to `05-timeline-documentation`. |
| Notes | — |

**TC-COM-005 — New update appears for other viewers within 2 s**
| Field | Value |
|---|---|
| Traces to | AC-01.3, NFR-03 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Alex Chen and Jordan Lee have INC-2026-0042 open in browsers; 200 concurrent viewer connections simulated |
| Steps | 1. Sam Ortiz publishes a stakeholder update. 2. Measure the time until each open page shows it. |
| Expected result | The update shows on every open page without a page refresh in ≤ 2 s (p95). |
| Notes | — |

**TC-COM-006 — Post update reachable within 3 clicks, desktop and mobile**
| Field | Value |
|---|---|
| Traces to | AC-01.4, NFR-08 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Sam Ortiz on the INC-2026-0042 incident page; run at 1280 px and at 360 px width |
| Steps | 1. Click "Post update". 2. Fill the four parts (typing is not counted). 3. Click "Publish". |
| Expected result | The update is published in no more than 3 clicks at both widths; all form fields are usable at 360 px without horizontal scrolling. |
| Notes | — |

**TC-COM-007 — Viewer cannot post an update**
| Field | Value |
|---|---|
| Traces to | §3 (Post status update: Viewer ✘) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan Lee (Viewer) logged in |
| Steps | 1. Open INC-2026-0042. 2. Call the create-update API directly for INC-2026-0042. |
| Expected result | The UI shows no "Post update" control. The API returns 403; nothing is stored. |
| Notes | — |

**TC-COM-008 — A responder who is not IC or Comms Lead can post**
| Field | Value |
|---|---|
| Traces to | §3 (Post status update: Responder ✔), OP-1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Mei Tanaka (Responder, SME) logged in |
| Steps | 1. Mei posts an internal update. 2. Mei posts a stakeholder update. |
| Expected result | Both are published (follows the Spec's provisional permission table). |
| Notes | Follows provisional reading of OP-1; if OP-1 is resolved to "IC/Comms Lead only", the stakeholder half of this case changes. |

**TC-COM-009 — Times shown in the viewer's zone with the zone**
| Field | Value |
|---|---|
| Traces to | AC-02.4, AC-04.2 (display per FR-DOC-05, owned by `05`) |
| Level | E2E |
| Priority | P0 |
| Preconditions | Update published 09:45 UTC with next update due 10:15 UTC; Jordan Lee's zone is IST; a second user's zone is UTC |
| Steps | 1. Jordan views the incident header and the update. 2. The UTC user views the same. |
| Expected result | Jordan sees "Published 15:15 IST" and "Next update due 15:45 IST". The UTC user sees "09:45 UTC" and "10:15 UTC". The stored values are unchanged UTC. |
| Notes | — |

### FR-COM-02 — Audience (P0)

**TC-COM-010 — Audience must be internal or stakeholder**
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | Validate updates with audience 1. internal, 2. stakeholder, 3. missing, 4. any other value. |
| Expected result | 1 and 2 accepted; 3 and 4 rejected with a validation error. |
| Notes | — |

**TC-COM-011 — Stakeholder update fans out to subscribers, broadcasts and status page**
| Field | Value |
|---|---|
| Traces to | AC-02.2 |
| Level | Integration |
| Priority | P0 (subscribers, status page); P1 (broadcast) |
| Preconditions | Subscriptions and broadcast channels from §2 fixtures |
| Steps | 1. Sam publishes a stakeholder update on INC-2026-0042. |
| Expected result | Subscribers are notified (see TC-COM-034); the update is posted to `#incidents` and `#team-payments` (P1); it becomes the latest update for INC-2026-0042 on the internal status page. |
| Notes | — |

**TC-COM-012 — Internal update stays internal**
| Field | Value |
|---|---|
| Traces to | AC-02.2, AC-02.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | As TC-COM-011 |
| Steps | 1. Alex publishes an internal update on INC-2026-0042. |
| Expected result | No subscriber notification, no Slack broadcast, no change to the status page; the incident header's "latest stakeholder update" is unchanged; responders see the update in the incident's update list. |
| Notes | — |

**TC-COM-013 — Viewers cannot read internal updates**
| Field | Value |
|---|---|
| Traces to | AC-02.3, §3, OP-2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0042 has one internal and one stakeholder update |
| Steps | 1. Jordan Lee (Viewer) opens the incident. 2. Jordan calls the list-updates API. 3. Jordan requests the internal update by its ID. |
| Expected result | Only the stakeholder update is shown and returned; the direct request for the internal update returns 403. |
| Notes | Follows Spec's provisional reading of OP-2 ("this spec says no"). |

**TC-COM-014 — Incident header shows latest stakeholder update and next update due**
| Field | Value |
|---|---|
| Traces to | AC-02.4 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Stakeholder update at 09:45 UTC; internal update at 09:55 UTC |
| Steps | 1. Open INC-2026-0042 as Jordan Lee and as Alex Chen. |
| Expected result | Both see the 09:45 UTC stakeholder update as "latest stakeholder update" and "Next update due 15:45 IST" in the header. The later internal update does not replace it. |
| Notes | — |

### FR-COM-03 — Templates (P1)

**TC-COM-015 — Admin manages templates per severity and status**
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Priya Nair (Admin) logged in |
| Steps | 1. Create a template for SEV2 + Mitigated. 2. Edit it. 3. Delete it. |
| Expected result | Each operation succeeds; the stored template is keyed by severity and status; each change writes an audit entry via `01` (audit write). |
| Notes | — |

**TC-COM-016 — Non-Admin cannot manage templates**
| Field | Value |
|---|---|
| Traces to | AC-03.1, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Alex Chen (Responder) and Jordan Lee (Viewer) |
| Steps | 1. Each calls create-template and edit-template APIs. |
| Expected result | 403 for both; no change stored. |
| Notes | — |

**TC-COM-017 — Matching template pre-fills the form and stays editable**
| Field | Value |
|---|---|
| Traces to | AC-03.2 |
| Level | E2E |
| Priority | P1 |
| Preconditions | SEV1 + Identified template exists; INC-2026-0042 is SEV1, Identified |
| Steps | 1. Sam opens "Post update". 2. Edit the pre-filled impact text. 3. Publish. |
| Expected result | The form opens pre-filled from the SEV1 + Identified template; the edited text, not the template text, is published. |
| Notes | — |

**TC-COM-018 — Template follows the incident's current severity and status**
| Field | Value |
|---|---|
| Traces to | AC-03.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | SEV3 + Investigating template exists |
| Steps | 1. Ravi opens "Post update" on INC-2026-0041 (SEV3, Investigating). 2. Open it on INC-2026-0042 (SEV1, Identified). |
| Expected result | INC-2026-0041 gets the SEV3 + Investigating template; INC-2026-0042 gets the SEV1 + Identified template, never the other. |
| Notes | — |

### FR-COM-04 — Cadence reminders (P1)

**TC-COM-019 — Default cadences**
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | Unit |
| Priority | P1 |
| Preconditions | Default severity cadence from `01` |
| Steps | 1. Read the cadence for SEV1, SEV2, SEV3, SEV4. |
| Expected result | SEV1 = 30 min, SEV2 = 60 min, SEV3 = on status change, SEV4 = on status change. |
| Notes | — |

**TC-COM-020 — Admin changes a cadence; others cannot**
| Field | Value |
|---|---|
| Traces to | AC-04.1, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Priya (Admin), Alex (Responder) |
| Steps | 1. Priya sets SEV2 cadence to 45 min. 2. Alex tries the same via API. |
| Expected result | Priya's change is stored and used for the next SEV2 due time; Alex receives 403. |
| Notes | — |

**TC-COM-021 — Next update due defaults from cadence**
| Field | Value |
|---|---|
| Traces to | AC-04.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 SEV1; clock 09:45 UTC |
| Steps | 1. Sam opens "Post update". |
| Expected result | Next update time is pre-filled with 10:15 UTC (shown 15:45 IST); after publishing, the incident shows "Next update due 15:45 IST". |
| Notes | — |

**TC-COM-022 — Overdue boundary and reminder to Comms Lead**
| Field | Value |
|---|---|
| Traces to | AC-04.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Next update due 10:15:00 UTC; Comms Lead Sam Ortiz; no newer update |
| Steps | 1. Set clock to 10:14:59 UTC and run the reminder check. 2. Set clock to 10:15:01 UTC and run it again. |
| Expected result | Step 1: no reminder, no badge. Step 2: Sam Ortiz receives one reminder; the incident shows "⏰ Update overdue". Alex (IC) does not receive it, since a Comms Lead exists. |
| Notes | — |

**TC-COM-023 — Reminder goes to IC when there is no Comms Lead**
| Field | Value |
|---|---|
| Traces to | AC-04.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | SEV2 incident with IC Ravi Kumar and no Comms Lead; next update due passed |
| Steps | 1. Run the reminder check after the due time. |
| Expected result | Ravi Kumar receives the reminder; the "Update overdue" badge shows. |
| Notes | Comms Lead / IC read from `06-people-oncall`. |

**TC-COM-024 — New update clears the overdue state**
| Field | Value |
|---|---|
| Traces to | AC-04.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 overdue (as TC-COM-022) |
| Steps | 1. Sam publishes a stakeholder update at 10:20 UTC with next update 10:50 UTC. |
| Expected result | The "Update overdue" badge disappears within 2 s; next update due shows 16:20 IST; no further reminder until 10:50 UTC passes. |
| Notes | — |

**TC-COM-025 — SEV3/SEV4 status change prompts for an update**
| Field | Value |
|---|---|
| Traces to | AC-04.4 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0041 (SEV3, Investigating), IC Ravi Kumar, no Comms Lead |
| Steps | 1. Change INC-2026-0041 to Identified. |
| Expected result | Ravi Kumar is prompted to post an update. |
| Notes | — |

**TC-COM-026 — No time-based reminders for SEV3/SEV4**
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0041 SEV3 with an update posted 06:30 UTC and no status change since |
| Steps | 1. Advance the clock 4 hours and run the reminder check. |
| Expected result | No reminder is sent and no overdue badge shows. |
| Notes | — |

**TC-COM-027 — Severity change applies the new cadence at once**
| Field | Value |
|---|---|
| Traces to | AC-04.5 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0041 SEV3; Admin approves a change to SEV1 (via `04`) |
| Steps | 1. Receive the "severity changed" event. 2. Read the incident's cadence and next update due. |
| Expected result | The 30-minute SEV1 cadence is in effect immediately: a next update due time now exists and time-based reminders start. Changing back to SEV3 stops time-based reminders. |
| Notes | The Spec does not say from which moment the first due time is counted; assert only that the 30-min cadence is active. |

**TC-COM-028 — Reminders continue while Mitigated**
| Field | Value |
|---|---|
| Traces to | AC-04.6, OP-5 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 moved to Mitigated; due time passes |
| Steps | 1. Run the reminder check after the due time. |
| Expected result | Reminder sent and overdue badge shown. |
| Notes | Follows Spec's provisional reading of OP-5 (reminders continue until Resolved). |

**TC-COM-029 — Reminders stop at Resolved, Closed or Cancelled**
| Field | Value |
|---|---|
| Traces to | AC-04.6 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Three SEV1 incidents with a due time 5 minutes ahead |
| Steps | 1. Move them to Resolved, Closed and Cancelled. 2. Advance past the due time; run the reminder check. |
| Expected result | No reminder for any of them; no overdue badge. |
| Notes | — |

**TC-COM-030 — Reminder delivered within 30 s of the due time**
| Field | Value |
|---|---|
| Traces to | AC-04.3, NFR-02 |
| Level | Integration / performance |
| Priority | P1 |
| Preconditions | 50 active incidents with staggered due times |
| Steps | 1. Let due times pass in real time; record when each reminder is handed to `02`. |
| Expected result | Every reminder is sent within 30 s of its due time; each is sent once per overdue period (re-running the job does not duplicate it). |
| Notes | — |

### FR-COM-05 — Subscriptions (P0)

**TC-COM-031 — Viewer subscribes to an incident (in-app and email)**
| Field | Value |
|---|---|
| Traces to | AC-05.1, AC-05.2, AC-05.5 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Jordan Lee (Viewer), not yet subscribed |
| Steps | 1. Open INC-2026-0042. 2. Choose "Subscribe", tick in-app and email. 3. Save. |
| Expected result | Subscription stored (user Jordan, target incident INC-2026-0042, channels in-app and email); the control shows "Subscribed". |
| Notes | — |

**TC-COM-032 — Subscribe to a service**
| Field | Value |
|---|---|
| Traces to | AC-05.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan Lee |
| Steps | 1. Subscribe to Payments API (email). 2. Publish a stakeholder update on INC-2026-0042 (affects Payments API). |
| Expected result | Jordan receives the update by email. |
| Notes | — |

**TC-COM-033 — Subscribe to all SEV1/SEV2 incidents**
| Field | Value |
|---|---|
| Traces to | AC-05.1, FR-COM-05 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Mei Tanaka subscribed to all SEV1/SEV2 (in-app) |
| Steps | 1. Publish a stakeholder update on INC-2026-0042 (SEV1). 2. Publish one on INC-2026-0041 (SEV3). |
| Expected result | Mei receives the first and not the second. |
| Notes | AC-05.3 names only incident and service subscribers; this case follows FR-COM-05 ("…and receive updates"). Reported as a Spec gap. |

**TC-COM-034 — Stakeholder update reaches incident and service subscribers within 30 s**
| Field | Value |
|---|---|
| Traces to | AC-05.3, NFR-02 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | 500 subscribers to INC-2026-0042 and 500 to Checkout Web |
| Steps | 1. Publish a stakeholder update. 2. Record when each notification is handed to `02`. |
| Expected result | Every subscriber of the incident and of each affected service (Payments API, Checkout Web) is notified on their chosen channels within 30 s. |
| Notes | — |

**TC-COM-035 — Slack is a subscription channel only from v1**
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | E2E |
| Priority | P0 / P1 |
| Preconditions | MVP build, then v1 build |
| Steps | 1. Open the subscription form in each build. |
| Expected result | MVP offers in-app and email. v1 also offers Slack, and a Slack subscriber receives the update as a Slack DM. |
| Notes | — |

**TC-COM-036 — Private incident: only permitted members receive updates**
| Field | Value |
|---|---|
| Traces to | AC-05.4, BR-3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0040 (private, SEV2); Mei Tanaka (not a member) and Priya Nair (Admin) both subscribed to all SEV1/SEV2 |
| Steps | 1. Ravi publishes a stakeholder update on INC-2026-0040. 2. Mei tries to subscribe directly to INC-2026-0040 via API. |
| Expected result | Priya is notified; Mei is not. Mei's direct subscribe request returns 403 (or not-found, consistent with `04`'s private-incident rule) and nothing is stored. |
| Notes | Private incidents are P1 (FR-INC-09). |

**TC-COM-037 — Users manage only their own subscriptions**
| Field | Value |
|---|---|
| Traces to | AC-05.5, §3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Mei Tanaka has a subscription |
| Steps | 1. Jordan lists, edits and deletes his own subscriptions. 2. Jordan tries to delete Mei's subscription via API. |
| Expected result | Step 1 succeeds. Step 2 returns 403; Mei's subscription is unchanged. |
| Notes | — |

**TC-COM-038 — Unsubscribe stops notifications**
| Field | Value |
|---|---|
| Traces to | AC-05.1, §3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan subscribed to INC-2026-0042 |
| Steps | 1. Jordan unsubscribes. 2. A stakeholder update is published. |
| Expected result | Jordan receives no notification for INC-2026-0042 (unless a separate service subscription applies). |
| Notes | — |

### FR-COM-06 — Slack broadcasts (P1)

**TC-COM-039 — Admin configures broadcast channels; others cannot**
| Field | Value |
|---|---|
| Traces to | AC-06.1, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Priya (Admin), Sam (Responder) |
| Steps | 1. Priya adds `#incidents` and `#team-payments`. 2. Sam tries to add a channel via API. |
| Expected result | Priya's channels are stored and audited; Sam receives 403. |
| Notes | — |

**TC-COM-040 — Stakeholder updates posted to configured channels**
| Field | Value |
|---|---|
| Traces to | AC-06.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Channels configured |
| Steps | 1. Publish a stakeholder update on INC-2026-0042. 2. Publish an internal update. |
| Expected result | The stakeholder update is sent to the configured channels via `02`; the internal update is not. |
| Notes | — |

**TC-COM-041 — Private incidents are never broadcast**
| Field | Value |
|---|---|
| Traces to | AC-06.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 private |
| Steps | 1. Publish a stakeholder update on INC-2026-0040. |
| Expected result | No Slack channel post is requested; permitted subscribers still get their notifications. |
| Notes | — |

**TC-COM-042 — Slack failure: degraded mode**
| Field | Value |
|---|---|
| Traces to | BR-2, NFR-11 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Slack fake set to failing |
| Steps | 1. Publish a stakeholder update. 2. Open the incident page. 3. Restore Slack. |
| Expected result | The update is published; in-app notifications arrive; the incident page works and shows a banner that Slack delivery is failing; queued Slack messages are retried and delivered after restore; the failure is logged. |
| Notes | Retry mechanics belong to `02`. |

**TC-COM-043 — Email failure: degraded mode**
| Field | Value |
|---|---|
| Traces to | BR-2, NFR-11 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Email fake set to failing |
| Steps | 1. Publish a stakeholder update. |
| Expected result | Same as TC-COM-042 for email: page works, banner shown, in-app delivered, email retried. |
| Notes | — |

### FR-COM-07 — Approval (P2)

**TC-COM-044 — Stakeholder update held until approved**
| Field | Value |
|---|---|
| Traces to | AC-07.1 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Approval step enabled |
| Steps | 1. Sam submits a stakeholder update. 2. Check subscribers, broadcasts, status page. 3. An approver approves it. |
| Expected result | After step 1 the update is "Pending approval" and nothing is sent or shown on the status page. After step 3 it is published and fans out as in TC-COM-011. |
| Notes | — |

**TC-COM-045 — Who may approve**
| Field | Value |
|---|---|
| Traces to | AC-07.1, §3 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Pending update exists |
| Steps | 1. Priya (Admin) approves. 2. A Responder tries to approve. 3. Jordan (Viewer) tries to approve. |
| Expected result | Step 1 succeeds. Step 3 returns 403. Step 2: **Blocked by OP-4**. |
| Notes | Blocked by OP-4 (approver not specified). |

### FR-COM-08 — Internal status page (P0)

**TC-COM-046 — Status page requires login; no public page**
| Field | Value |
|---|---|
| Traces to | AC-08.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | No session |
| Steps | 1. Request the status page and its API without authentication. |
| Expected result | Page redirects to login; API returns 401. No unauthenticated route serves status data. |
| Notes | — |

**TC-COM-047 — Status page content**
| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | E2E |
| Priority | P0 |
| Preconditions | All §2 fixtures |
| Steps | 1. Jordan opens the status page. |
| Expected result | All six services are listed with their current status from `03` (Payments API Major Outage, Checkout Web Degraded, Reporting Service Degraded, others Operational). The latest stakeholder update of INC-2026-0042 and INC-2026-0041 is shown; internal updates are not; INC-2026-0031 (Closed) is not listed. |
| Notes | Whether Resolved incidents count as "open" is not defined in the Spec; do not assert INC-2026-0038. |

**TC-COM-048 — Private incidents excluded for non-members**
| Field | Value |
|---|---|
| Traces to | AC-08.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 has a stakeholder update |
| Steps | 1. Jordan and Mei load the status page and its API. 2. Ravi (member) and Priya (Admin) do the same. |
| Expected result | Jordan and Mei see no trace of INC-2026-0040 (UI and API); Ravi and Priya see it. |
| Notes | — |

**TC-COM-049 — Status page updates live within 2 s**
| Field | Value |
|---|---|
| Traces to | AC-08.4, NFR-03 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Status page open in 3 browsers |
| Steps | 1. Publish a stakeholder update. 2. Change Checkout Web to Operational (in `03`). |
| Expected result | Both changes appear on all open pages without refresh in ≤ 2 s. |
| Notes | — |

**TC-COM-050 — Status, severity, audience and overdue never color-only**
| Field | Value |
|---|---|
| Traces to | NFR-09 |
| Level | E2E (accessibility) |
| Priority | P0 |
| Preconditions | Status page and incident page loaded |
| Steps | 1. Run an automated WCAG 2.1 AA check. 2. View pages in grayscale. |
| Expected result | No AA violations. Every severity ("◆ SEV1"), service status ("✕ Major Outage"), audience ("Stakeholder"/"Internal") and "⏰ Update overdue" shows text and glyph; meaning is clear in grayscale. Focus is visible on all controls. |
| Notes | — |

### FR-COM-09 — Discussion thread (P0)

**TC-COM-051 — Post a comment**
| Field | Value |
|---|---|
| Traces to | AC-09.1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Alex on INC-2026-0042 |
| Steps | 1. Type "Gateway rollback started" in the comment box. 2. Post. |
| Expected result | The comment shows in the thread with author Alex Chen and time in IST with zone. |
| Notes | — |

**TC-COM-052 — @mention notifies the mentioned user within 30 s**
| Field | Value |
|---|---|
| Traces to | AC-09.2, NFR-02 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Alex on INC-2026-0042 |
| Steps | 1. Alex posts "@Mei Tanaka can you confirm card auth rates?". |
| Expected result | Mei receives a notification linking to the comment within 30 s; mentions are stored on the comment. |
| Notes | — |

**TC-COM-053 — Viewer cannot comment**
| Field | Value |
|---|---|
| Traces to | §3, OP-3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan Lee (Viewer) |
| Steps | 1. Open INC-2026-0042. 2. Call the create-comment API. |
| Expected result | No comment box shown; API returns 403. |
| Notes | Follows Spec's provisional reading of OP-3 (permission table ✘). |

**TC-COM-054 — Private incident comments and updates hidden from non-members**
| Field | Value |
|---|---|
| Traces to | BR-3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 has comments and updates |
| Steps | 1. Mei (non-member) calls list-comments and list-updates for INC-2026-0040. |
| Expected result | Denied (403 or not-found per `04`'s private rule); no content returned. |
| Notes | — |

**TC-COM-055 — Comments, updates and subscriptions deleted with the incident**
| Field | Value |
|---|---|
| Traces to | AC-09.3, BR-3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 (Closed 2026-12-01) has updates, comments and subscriptions; purge date 2027-02-22 |
| Steps | 1. Run `11`'s purge with clock 2027-02-21. 2. Run it with clock 2027-02-22. |
| Expected result | Step 1: all records remain. Step 2: this module's deletion hook removes every StatusUpdate, Comment and incident-target Subscription of INC-2026-0031; service and severity subscriptions of other users remain. |
| Notes | Day 83 after closure per NFR-07. |

**TC-COM-056 — @mention on a private incident does not leak it to non-members**
| Field | Value |
|---|---|
| Traces to | AC-09.2, BR-3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0040 (private) |
| Steps | 1. Ravi types "@Mei" in a comment on INC-2026-0040 and posts it. |
| Expected result | No notification revealing INC-2026-0040 content is sent to Mei, a non-member. |
| Notes | Follows BR-3 (comments follow the incident's privacy). |

### FR-COM-10 — Per-incident Slack channel (P2)

**TC-COM-057 — Channel created, responders invited, name stored**
| Field | Value |
|---|---|
| Traces to | AC-10.1 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Slack fake; INC-2026-0042 responders Alex, Sam, Mei |
| Steps | 1. Trigger channel creation for INC-2026-0042. |
| Expected result | One channel is created via `02`; Alex, Sam and Mei are invited; the channel name is stored on the incident; re-running does not create a second channel. |
| Notes | — |

**TC-COM-058 — Key messages mirrored to the timeline**
| Field | Value |
|---|---|
| Traces to | AC-10.2 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Channel exists |
| Steps | 1. A key message is posted in the channel. |
| Expected result | A timeline entry is created on INC-2026-0042 with the message text and Slack author. |
| Notes | The Spec does not define how a "key message" is identified; reported as a gap. Do not assert selection rules. |

**TC-COM-059 — Slack messages outside retention control**
| Field | Value |
|---|---|
| Traces to | AC-10.3 |
| Level | Integration |
| Priority | P2 |
| Preconditions | INC-2026-0031 had a Slack channel; purge runs |
| Steps | 1. Run the purge. |
| Expected result | The stored channel name is deleted with the incident; the purge makes no Slack delete calls and does not fail because of Slack. |
| Notes | — |

### Business rules and interfaces

**TC-COM-060 — Slack is the only chat platform**
| Field | Value |
|---|---|
| Traces to | BR-1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | v1 build |
| Steps | 1. Inspect subscription channels and broadcast configuration. |
| Expected result | Channels offered are in-app, email and Slack only; no other chat platform, SMS or phone option exists. |
| Notes | — |

**TC-COM-061 — Overdue flag and next-update-due provided to other modules**
| Field | Value |
|---|---|
| Traces to | §7 Provides (latest stakeholder update, next-update-due, overdue flag → `04`, `10`), AC-04.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | INC-2026-0042 overdue |
| Steps | 1. Query the interface used by `04` header and `10` dashboard. |
| Expected result | Returns latest stakeholder update, next update due 10:15 UTC and overdue = true; values respect the caller's access to private incidents. |
| Notes | — |

**TC-COM-062 — Slack "post update" handler uses the same rules**
| Field | Value |
|---|---|
| Traces to | §7 Provides (Slack post-update handler), AC-01.2, §3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Slack users matched by `02` to Sam Ortiz and Jordan Lee |
| Steps | 1. Sam posts a complete update through the handler. 2. Sam posts one missing impact. 3. Jordan posts a complete update. |
| Expected result | 1 published exactly as from the web; 2 rejected with the missing field named; 3 rejected as not permitted. |
| Notes | — |

---

**Totals:** 62 test cases (TC-COM-001 to TC-COM-062). Blocked: TC-COM-045 (part, OP-4). Provisional readings followed: OP-1, OP-2, OP-3, OP-5.
