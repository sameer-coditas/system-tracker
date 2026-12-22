# Module 02 — Notifications & Integrations — Test Cases

| Field | Value |
|---|---|
| Module | `02-notifications-integrations` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** this file is the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the matching feature is implemented. A task in `tasks.md` is not Done until its listed cases pass.
- Each case names the Spec IDs it proves (FR, AC, BR, NFR). The coverage matrix in §3 shows every acceptance criterion and business rule has at least one case.
- A case passes only when **every** expected result holds.
- **Unit** = one rule or service alone; **Integration** = with API, database, queue, Slack/email test doubles or another module; **E2E** = browser (or Slack test workspace) driving the real product. *Integration / performance* cases measure a time limit (≤ 2 s live, ≤ 30 s delivery, < 1 s declare) in a production-like environment.
- **Blocked by OP-n** cases are recorded but not run until Spec.md answers that open point.
- This module **delivers** notifications. Who is notified and when is decided by the calling module (Spec §2.2). Cases here use a test caller to request deliveries.
- Email and Slack are replaced by controllable test doubles. These can be told to succeed, fail, or be slow.

## 2. Test data / fixtures

Viewer time zone is IST (UTC+5:30) unless stated.

| Fixture | Value |
|---|---|
| Users | Priya Nair — Admin; Alex Chen — Responder (IC of INC-2026-0042); Sam Ortiz — Responder (Comms Lead); Mei Tanaka — Responder (Payments lead); Ravi Kumar — Responder (Platform lead); Jordan Lee — Viewer (Support lead). |
| Slack links | Each user above is linked to a Slack test-workspace member through a fixture link. The real linking mechanism is OP-5. One extra Slack member, "guest.user", is not linked. |
| On-call now | Payments primary Mei Tanaka, secondary Alex Chen; Platform primary Ravi Kumar, secondary Sam Ortiz. |
| Incidents | INC-2026-0042 "Card payments failing at checkout" — SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST); war room https://meet.example.com/inc-0042. INC-2026-0041 "Slow report exports" — SEV3, Investigating. INC-2026-0040 "Suspicious admin logins" — SEV2, private, invited: Ravi Kumar. INC-2026-0031 "Orders DB replica lag" — SEV2, Closed 2026-12-01, deletes 2027-02-22 (day 83). |
| Alert sources | "Prometheus Alertmanager — prod", "Datadog — prod", "Grafana — prod", "CloudWatch — prod", each with its own token. |
| API tokens | "ci-reporting": scope read incidents and services. "status-bot": scope incidents and status updates (write). One revoked token, "old-script". |
| Integration config | Email provider test double; Slack app installed in a test workspace with channel #incidents. |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-02.1 | TC-INT-001, TC-INT-002, TC-INT-008, TC-INT-020, TC-INT-053 |
| AC-02.2 | TC-INT-003, TC-INT-004, TC-INT-005, TC-INT-021 |
| AC-02.3 | TC-INT-006, TC-INT-007, TC-INT-008, TC-INT-019 |
| AC-02.4 | TC-INT-009, TC-INT-010, TC-INT-011, TC-INT-015 |
| AC-02.5 | TC-INT-012, TC-INT-013, TC-INT-014 |
| AC-02.6 | TC-INT-002, TC-INT-016 |
| AC-02.7 | TC-INT-018 |
| AC-01.1 | TC-INT-022, TC-INT-023 |
| AC-01.2 | TC-INT-024 |
| AC-01.3 | TC-INT-026 |
| AC-01.4 | TC-INT-027, TC-INT-028, TC-INT-030 |
| AC-01.5 | TC-INT-029 |
| AC-06.1 | TC-INT-031, TC-INT-032, TC-INT-033 |
| AC-06.2 | TC-INT-037, TC-INT-038 |
| AC-06.3 | TC-INT-039 |
| AC-06.4 | TC-INT-034, TC-INT-035, TC-INT-036, TC-INT-038, TC-INT-040 |
| AC-03.1 | TC-INT-041 |
| AC-03.2 | TC-INT-042, TC-INT-043, TC-INT-046 |
| AC-03.3 | TC-INT-044 |
| AC-03.4 | TC-INT-045 |
| AC-04.1 | TC-INT-048, TC-INT-049 |
| AC-04.2 | TC-INT-050 |
| AC-05.1 | TC-INT-051 |
| AC-05.2 | TC-INT-052 |
| BR-1 | TC-INT-002, TC-INT-054 |
| BR-2 | TC-INT-002, TC-INT-016, TC-INT-019 |
| BR-3 | TC-INT-017 |
| BR-4 | TC-INT-022, TC-INT-047, TC-INT-051, TC-INT-053 |

### 3.2 Testable non-functional requirements

| NFR | Test cases |
|---|---|
| NFR-02 notifications within 30 s; declare < 1 s | TC-INT-006, TC-INT-007, TC-INT-019, TC-INT-033 |
| NFR-03 real-time ≤ 2 s | TC-INT-003 |
| NFR-05 scoped, revocable tokens; secrets encrypted | TC-INT-042, TC-INT-043, TC-INT-047, TC-INT-053 |
| NFR-08 mobile | TC-INT-056 |
| NFR-09 accessibility | TC-INT-055 |
| NFR-10 failures logged and retried | TC-INT-009, TC-INT-010, TC-INT-050 |
| NFR-11 degraded mode | TC-INT-012, TC-INT-013, TC-INT-014, TC-INT-015 |

### 3.3 Open points

| OP | Affected cases | Handling |
|---|---|---|
| OP-1 Dedup key for webhook alerts | TC-INT-026 | Blocked by OP-1 |
| OP-2 Severity and IC/declarer of alert-created incidents | TC-INT-024, TC-INT-025 | Blocked by OP-2: an incident cannot be created without a severity and a declarer |
| OP-3 Retry count and back-off | TC-INT-011 (count/back-off); TC-INT-009, 010, 050 assert only that at least one retry happens | Blocked by OP-3 for the exact numbers |
| OP-4 User-chosen notification channels | TC-INT-020 | Blocked by OP-4 |
| OP-5 Linking Slack users to System Tracker users | TC-INT-036; other Slack cases use fixture links | Blocked by OP-5 for the linking mechanism |
| 01-access-administration OP-1 (Viewers declaring) | TC-INT-034 | Follows 01's provisional reading: Viewers cannot declare |

## 4. Test cases

### FR-INT-02 — Notification delivery (P0 in-app + email; P1 Slack)

#### TC-INT-001 — Send-notification request accepted
- **Traces to:** AC-02.1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Test caller module.
- **Steps:** 1. Request a notification for Alex Chen and Sam Ortiz with channels in-app and email, subject "Update due for INC-2026-0042", body text, and a link to INC-2026-0042.
- **Expected result:** The request is accepted, and one delivery is queued per recipient per channel (4 in total). Each delivery keeps the subject, body and link.
- **Notes:** —

#### TC-INT-002 — Invalid requests and forbidden channels rejected
- **Traces to:** AC-02.1, AC-02.6, BR-1, BR-2
- **Level:** Unit · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. Request with no recipients. 2. Request with channel "sms". 3. Request with channel "phone". 4. Request with channel "teams".
- **Expected result:** Every request is rejected with a validation error, and nothing is queued. The only accepted channels are in-app, email, Slack DM and Slack channel.
- **Notes:** —

#### TC-INT-003 — In-app notification appears live within 2 s
- **Traces to:** AC-02.2, NFR-03
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** Alex has the app open on any page and the bell shows 0 unread.
- **Steps:** 1. Request an in-app notification for Alex. 2. Measure the time until the bell count and the list update, without a page refresh.
- **Expected result:** The bell shows 1 unread, and the item appears at the top of the list within 2 s (p95 over 50 runs).
- **Notes:** —

#### TC-INT-004 — Own notifications only; mark read
- **Traces to:** AC-02.2, Spec §3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex and Jordan each have 2 unread notifications.
- **Steps:** 1. As Alex, list notifications. 2. Mark one read. 3. Mark all read. 4. As Alex, call mark-read on one of Jordan's notifications.
- **Expected result:** Step 1 returns only Alex's 2 items. Step 2 makes the unread count 1, and step 3 makes it 0. Step 4 is refused (403 or not found), and Jordan's item stays unread.
- **Notes:** —

#### TC-INT-005 — Notification times in the viewer's zone
- **Traces to:** AC-02.2, FR-DOC-05
- **Level:** E2E · **Priority:** P0
- **Preconditions:** A notification created 2026-12-22 09:16 UTC; Alex is in IST.
- **Steps:** 1. Open the bell panel.
- **Expected result:** The item shows "14:46 IST". The relative age ("2 min ago") may also be shown.
- **Notes:** —

#### TC-INT-006 — Email delivered within 30 s
- **Traces to:** AC-02.3, NFR-02
- **Level:** Integration / performance · **Priority:** P0
- **Preconditions:** Email test double healthy.
- **Steps:** 1. Request an email notification for Mei Tanaka. 2. Measure the time from request to the provider accepting the message.
- **Expected result:** ≤ 30 s at p95 over 50 runs. The email has the subject, the body and a link to the incident.
- **Notes:** —

#### TC-INT-007 — Slack DM delivered within 30 s
- **Traces to:** AC-02.3, NFR-02
- **Level:** Integration / performance · **Priority:** P1
- **Preconditions:** Slack test workspace; Mei linked.
- **Steps:** 1. Request a Slack DM for Mei. 2. Measure the time to post.
- **Expected result:** Mei receives the DM in ≤ 30 s (p95), with the subject, the body and a link.
- **Notes:** —

#### TC-INT-008 — Slack channel post
- **Traces to:** AC-02.1, AC-02.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Slack app is a member of #incidents.
- **Steps:** 1. Request a Slack-channel notification to #incidents.
- **Expected result:** The message is posted to #incidents within 30 s, with a link to the incident.
- **Notes:** Broadcast rules belong to `07-communication` (FR-COM-06).

#### TC-INT-009 — Email failure is logged and retried; other channels unaffected
- **Traces to:** AC-02.4, NFR-10
- **Level:** Integration · **Priority:** P0
- **Preconditions:** The email double fails every call.
- **Steps:** 1. Request in-app and email notifications for Alex. 2. Inspect the logs and the queue.
- **Expected result:** The in-app item arrives within 2 s. The email failure is logged with the recipient, channel and error. At least one retry is queued.
- **Notes:** The number and spacing of retries are not asserted (OP-3).

#### TC-INT-010 — Slack failure does not block email or in-app
- **Traces to:** AC-02.4, NFR-10
- **Level:** Integration · **Priority:** P1
- **Preconditions:** The Slack double returns errors; email is healthy.
- **Steps:** 1. Request in-app, email and Slack DM notifications for Mei.
- **Expected result:** In-app and email are delivered on time. The Slack failure is logged and a retry is queued.
- **Notes:** Retry count not asserted (OP-3).

#### TC-INT-011 — Retry count and back-off
- **Traces to:** AC-02.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** To be defined.
- **Expected result:** To be defined.
- **Notes:** **Blocked by OP-3.**

#### TC-INT-012 — Degraded mode when email fails
- **Traces to:** AC-02.5, NFR-11
- **Level:** E2E · **Priority:** P0
- **Preconditions:** The email double is failing; Alex has INC-2026-0042 open.
- **Steps:** 1. Reload INC-2026-0042. 2. Add a note. 3. Request an in-app notification for Alex.
- **Expected result:** The page loads normally and shows the warning banner "Email notifications are failing. In-app notifications still work; queued messages will be retried." The note is saved, and the in-app notification arrives.
- **Notes:** —

#### TC-INT-013 — Degraded mode when Slack fails
- **Traces to:** AC-02.5, NFR-11
- **Level:** E2E · **Priority:** P1
- **Preconditions:** The Slack double is failing.
- **Steps:** 1. Open INC-2026-0042.
- **Expected result:** The banner names Slack ("Slack notifications are failing…"). The page works.
- **Notes:** —

#### TC-INT-014 — No banner when delivery is healthy
- **Traces to:** AC-02.5
- **Level:** E2E · **Priority:** P0
- **Preconditions:** TC-INT-012 state, then the email double is set healthy again.
- **Steps:** 1. Let the queued retries succeed. 2. Reload INC-2026-0042.
- **Expected result:** No degraded banner is shown.
- **Notes:** —

#### TC-INT-015 — Queued notifications are delivered after recovery
- **Traces to:** AC-02.4, NFR-11
- **Level:** Integration · **Priority:** P0
- **Preconditions:** 3 email notifications failed while the double was down.
- **Steps:** 1. Set the double healthy. 2. Wait for the retries.
- **Expected result:** All 3 emails are delivered exactly once each, and no duplicate is sent.
- **Notes:** Timing depends on OP-3.

#### TC-INT-016 — No SMS or phone-call channel anywhere
- **Traces to:** AC-02.6, BR-2
- **Level:** E2E + Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. Look at Admin › Integrations and any notification UI. 2. Inspect the list of channels the API accepts.
- **Expected result:** No SMS, phone or voice option exists in the UI, the configuration or the API.
- **Notes:** —

#### TC-INT-017 — Delivery is asynchronous through the queue
- **Traces to:** BR-3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** The email double is set to take 10 s.
- **Steps:** 1. The test caller requests an email notification and times the call.
- **Expected result:** The request returns right after queuing (well under 1 s). Delivery completes later from the queue worker.
- **Notes:** —

#### TC-INT-018 — Notification records deleted with the incident
- **Traces to:** AC-02.7, FR-ADM-06
- **Level:** Integration · **Priority:** P0
- **Preconditions:** INC-2026-0031 has 5 notification records; one unrelated notification exists. Controllable clock; purge from `11-data-retention`.
- **Steps:** 1. Run the purge on day 82 after closure. 2. Run it on day 83 (2027-02-22).
- **Expected result:** After step 1 all records remain. After step 2 the 5 incident records are gone and the unrelated one remains. Running the purge again changes nothing.
- **Notes:** Day 83 = live purge per NFR-07.

#### TC-INT-019 — A page reaches the on-call engineer within 30 s on every paging channel
- **Traces to:** AC-02.3, BR-2, US-1
- **Level:** Integration / performance · **Priority:** P0 (in-app, email) / P1 (Slack DM)
- **Preconditions:** `06-people-oncall` raises a page for Mei Tanaka when INC-2026-0042 is declared.
- **Steps:** 1. Declare the incident against Payments API. 2. Measure delivery on each channel.
- **Expected result:** In-app and email are delivered ≤ 30 s. In v1, the Slack DM is also delivered ≤ 30 s. No other channel is used.
- **Notes:** Who is paged is tested in `06-people-oncall`.

#### TC-INT-020 — User-chosen notification channels
- **Traces to:** AC-02.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** —
- **Steps:** To be defined.
- **Expected result:** To be defined.
- **Notes:** **Blocked by OP-4.**

#### TC-INT-021 — Notification list empty state
- **Traces to:** AC-02.2
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Jordan has no notifications.
- **Steps:** 1. Open the bell.
- **Expected result:** The panel shows "You have no notifications" and the bell shows no count.
- **Notes:** —

### FR-INT-01 — Inbound alert webhook (P1)

#### TC-INT-022 — Admin registers an alert source with its own token
- **Traces to:** AC-01.1, BR-4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Priya signed in.
- **Steps:** 1. Admin › Integrations › Alert sources › Add source "Grafana — staging". 2. Add a second source. 3. Inspect the stored token values in the database.
- **Expected result:** Each source gets a different token. The tokens are stored encrypted, not in plain text.
- **Notes:** —

#### TC-INT-023 — Only Admins manage alert sources
- **Traces to:** AC-01.1, Spec §3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex signed in.
- **Steps:** 1. Call create-alert-source as Alex. 2. Open the Alert sources URL as Alex.
- **Expected result:** 403 for both.
- **Notes:** —

#### TC-INT-024 — Valid webhook call creates an incident with the payload attached
- **Traces to:** AC-01.2, FR-INC-03
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Source "Datadog — prod" registered.
- **Steps:** 1. Send a Datadog alert payload with the correct token.
- **Expected result:** An incident is created with a new INC ID, and the original payload is attached to it.
- **Notes:** **Blocked by OP-2**: an incident needs a severity and a declarer/IC, and the Spec does not say which ones an alert-created incident gets.

#### TC-INT-025 — Severity and IC of an alert-created incident
- **Traces to:** AC-01.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** To be defined.
- **Expected result:** To be defined.
- **Notes:** **Blocked by OP-2.**

#### TC-INT-026 — Repeat alert updates the open incident, no duplicate
- **Traces to:** AC-01.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** An alert already created an open incident.
- **Steps:** 1. Send the same alert again.
- **Expected result:** The existing incident is updated and no new incident is created.
- **Notes:** **Blocked by OP-1** (how "the same alert" is recognised).

#### TC-INT-027 — Missing token rejected and logged
- **Traces to:** AC-01.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** 1. Send a valid payload with no token.
- **Expected result:** The call is rejected (unauthorised), no incident is created, and the attempt is logged with time and source address.
- **Notes:** —

#### TC-INT-028 — Invalid or wrong token rejected and logged
- **Traces to:** AC-01.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** "Grafana — staging" deleted after TC-INT-022.
- **Steps:** 1. Send with a random token. 2. Send with the deleted source's token.
- **Expected result:** Both are rejected and logged, and no incident is created.
- **Notes:** —

#### TC-INT-029 — Payloads from the four named tools are accepted
- **Traces to:** AC-01.5
- **Level:** Integration · **Priority:** P1
- **Preconditions:** All four sources registered.
- **Steps:** 1. Send a sample payload in each tool's native format: Prometheus Alertmanager, Datadog, Grafana, CloudWatch.
- **Expected result:** Each call is authenticated and accepted, and its payload is stored as received.
- **Notes:** Creating incidents from these calls also depends on OP-2.

#### TC-INT-030 — Inbound webhook is not behind the sign-in session
- **Traces to:** AC-01.4, 01-access-administration AC-01.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** No session cookie.
- **Steps:** 1. Call the webhook with a valid source token.
- **Expected result:** The call is not redirected to sign-in; the token alone authenticates it.
- **Notes:** —

### FR-INT-06 — Slack app (P1)

#### TC-INT-031 — `/incident` opens the declare form
- **Traces to:** AC-06.1
- **Level:** E2E (Slack test workspace) · **Priority:** P1
- **Preconditions:** Alex is linked.
- **Steps:** 1. Type `/incident` in Slack.
- **Expected result:** A form opens with Title (required), Severity (required, SEV1–SEV4, each with its description), Description (optional) and Services (optional).
- **Notes:** —

#### TC-INT-032 — `/incident` validation
- **Traces to:** AC-06.1
- **Level:** E2E · **Priority:** P1
- **Preconditions:** Form open.
- **Steps:** 1. Submit with no title. 2. Submit with no severity.
- **Expected result:** The form stays open with an error on the missing field, and no incident is created.
- **Notes:** —

#### TC-INT-033 — Slack-declared incident follows the web rules
- **Traces to:** AC-06.1, NFR-02
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex linked.
- **Steps:** 1. Submit `/incident` with title "Card payments failing at checkout", SEV1, service Payments API.
- **Expected result:** An incident is created in < 1 s (p95), with the next INC ID, status Investigating, IC Alex Chen and the declarer recorded as Alex. The Payments on-call is paged exactly as for a web declaration. Slack replies with the ID and a link.
- **Notes:** Declare rules are owned by `04-incident-management`.

#### TC-INT-034 — Viewer cannot declare from Slack
- **Traces to:** AC-06.4, Spec §3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Jordan (Viewer) linked.
- **Steps:** 1. Jordan submits `/incident`.
- **Expected result:** Refused with "Your System Tracker role (Viewer) can't declare incidents." No incident is created.
- **Notes:** Follows 01-access-administration **OP-1** provisional reading.

#### TC-INT-035 — Unlinked Slack user is refused
- **Traces to:** AC-06.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** "guest.user" not linked.
- **Steps:** 1. guest.user types `/incident`. 2. guest.user tries to acknowledge a page.
- **Expected result:** Both are refused with a message that the Slack account is not linked to a System Tracker user. Nothing is changed.
- **Notes:** —

#### TC-INT-036 — Linking a Slack user to a System Tracker user
- **Traces to:** AC-06.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** —
- **Steps:** To be defined.
- **Expected result:** To be defined.
- **Notes:** **Blocked by OP-5.**

#### TC-INT-037 — Post a status update from Slack
- **Traces to:** AC-06.2
- **Level:** E2E · **Priority:** P1
- **Preconditions:** Sam (Comms Lead) linked; INC-2026-0042 open.
- **Steps:** 1. In Slack, choose "Post update" for INC-2026-0042. 2. Fill in status, impact, what's being done and next update time. 3. Submit.
- **Expected result:** The update is published through `07-communication` exactly as from the web, and it appears on the incident within 2 s.
- **Notes:** Update fields owned by `07-communication`.

#### TC-INT-038 — Post update refused when the user cannot work on the incident
- **Traces to:** AC-06.2, AC-06.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** INC-2026-0040 is private (only Ravi invited).
- **Steps:** 1. Sam tries to post an update to INC-2026-0040 from Slack. 2. Jordan (Viewer) tries to post an update to INC-2026-0042.
- **Expected result:** Both are refused. Step 1 does not reveal the private incident's title. Nothing is posted.
- **Notes:** —

#### TC-INT-039 — Acknowledge a page from the Slack DM
- **Traces to:** AC-06.3, FR-PPL-08
- **Level:** E2E · **Priority:** P1
- **Preconditions:** Mei received a page DM for INC-2026-0042.
- **Steps:** 1. Mei clicks "Acknowledge" in the DM.
- **Expected result:** The page is marked acknowledged in `06-people-oncall` with Mei and the time. Escalation to the secondary does not happen. The DM updates to show "✓ Acknowledged by Mei Tanaka at 14:46 IST".
- **Notes:** Escalation timing (default 5 min for SEV1) is tested in `06-people-oncall`.

#### TC-INT-040 — Slack actions audited on the timeline as the matched user
- **Traces to:** AC-06.4, AC-06.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** TC-INT-033 and TC-INT-037 performed.
- **Steps:** 1. Open the INC-2026-0042 timeline.
- **Expected result:** The declaration is attributed to Alex Chen and the update to Sam Ortiz, not to a bot user.
- **Notes:** —

### FR-INT-03 — REST API (P1)

#### TC-INT-041 — Endpoints cover the four resource areas
- **Traces to:** AC-03.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Token with full scope.
- **Steps:** 1. List and read incidents. 2. List and create status updates. 3. List and create action items. 4. List and read services.
- **Expected result:** Each call succeeds and returns the same data the UI shows.
- **Notes:** —

#### TC-INT-042 — Missing, invalid and revoked tokens rejected
- **Traces to:** AC-03.2, NFR-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Token "old-script" revoked.
- **Steps:** 1. Call without a token. 2. With a random token. 3. With "old-script".
- **Expected result:** All three are rejected as unauthorised, with no data.
- **Notes:** —

#### TC-INT-043 — Token scope enforced
- **Traces to:** AC-03.2, NFR-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Token "ci-reporting" (read incidents and services).
- **Steps:** 1. Read incidents. 2. Create an action item.
- **Expected result:** Step 1 succeeds. Step 2 returns 403.
- **Notes:** The scope model is not detailed in the Spec; the fixture scopes are illustrative.

#### TC-INT-044 — API follows UI permission and private-incident rules
- **Traces to:** AC-03.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** A token whose permissions match a Responder who is not invited to INC-2026-0040.
- **Steps:** 1. Change the severity of INC-2026-0042. 2. List incidents. 3. Read INC-2026-0040 by ID.
- **Expected result:** Step 1 returns 403. Step 2 does not include INC-2026-0040. Step 3 returns not found or 403, without revealing the title.
- **Notes:** How a token maps to a role or user is not stated in the Spec. See the report of inconsistencies.

#### TC-INT-045 — Token creation and revocation audited
- **Traces to:** AC-03.4, FR-ADM-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Audit log from `01-access-administration`.
- **Steps:** 1. Priya creates token "status-bot-2". 2. Priya revokes it.
- **Expected result:** Two audit entries (created, revoked) with actor, target and timestamp. Neither contains the token secret.
- **Notes:** —

#### TC-INT-046 — Only Admins manage API tokens
- **Traces to:** Spec §3, AC-03.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex signed in.
- **Steps:** 1. Create a token as Alex. 2. Revoke "ci-reporting" as Alex.
- **Expected result:** 403 for both.
- **Notes:** —

#### TC-INT-047 — Token secrets stored encrypted
- **Traces to:** BR-4, NFR-05
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Tokens exist.
- **Steps:** 1. Inspect the stored token values.
- **Expected result:** No token is stored in plain text.
- **Notes:** —

### FR-INT-04 — Outbound webhooks (P2)

#### TC-INT-048 — Admin registers a target and chooses events
- **Traces to:** AC-04.1
- **Level:** E2E · **Priority:** P2
- **Preconditions:** Priya signed in.
- **Steps:** 1. Add target https://hooks.example.com/tracker with events "Incident created" and "Resolved".
- **Expected result:** The target is listed with those two events. The only selectable events are: incident created, severity changed, resolved.
- **Notes:** —

#### TC-INT-049 — Only chosen events are delivered
- **Traces to:** AC-04.1
- **Level:** Integration · **Priority:** P2
- **Preconditions:** Target from TC-INT-048.
- **Steps:** 1. Declare an incident. 2. Change its severity (Admin). 3. Resolve it.
- **Expected result:** The target receives exactly two deliveries: created and resolved.
- **Notes:** Events come from `04-incident-management`.

#### TC-INT-050 — Failed outbound delivery retried and logged
- **Traces to:** AC-04.2, NFR-10
- **Level:** Integration · **Priority:** P2
- **Preconditions:** Target returns HTTP 500.
- **Steps:** 1. Trigger "Incident created".
- **Expected result:** The failure is logged with status and time, and at least one retry is made. The result of each attempt is logged.
- **Notes:** Retry count and back-off: OP-3.

### FR-INT-05 — Jira integration (P2)

#### TC-INT-051 — Admin connects Jira
- **Traces to:** AC-05.1, BR-4
- **Level:** Integration · **Priority:** P2
- **Preconditions:** Jira test instance.
- **Steps:** 1. Enter the Jira URL and credentials. 2. Save. 3. Inspect the stored credentials.
- **Expected result:** The connection shows as connected. The credentials are stored encrypted.
- **Notes:** —

#### TC-INT-052 — Follow-up created in Jira with back-link
- **Traces to:** AC-05.2
- **Level:** Integration · **Priority:** P2
- **Preconditions:** Jira connected; `08-action-tracking` export available.
- **Steps:** 1. Export a follow-up item from INC-2026-0038 to Jira.
- **Expected result:** A Jira issue is created containing a link back to the item in System Tracker.
- **Notes:** Export rules are owned by `08-action-tracking`.

### Configuration and non-functional

#### TC-INT-053 — Admin configures email and Slack delivery
- **Traces to:** Spec §3, BR-4, AC-02.1
- **Level:** Integration · **Priority:** P0 (email) / P1 (Slack)
- **Preconditions:** Priya signed in; Alex signed in.
- **Steps:** 1. As Priya, save the email sender settings. 2. As Priya, connect the Slack app (P1). 3. As Alex, open the same settings and call their API.
- **Expected result:** Steps 1–2 succeed, and the secrets are stored encrypted. Step 3 is refused (403).
- **Notes:** —

#### TC-INT-054 — Slack is the only chat platform
- **Traces to:** BR-1
- **Level:** E2E · **Priority:** P1
- **Preconditions:** —
- **Steps:** 1. Open Admin › Integrations.
- **Expected result:** Only Email and Slack delivery are offered. There is no Microsoft Teams or other chat platform, and no PagerDuty or Opsgenie.
- **Notes:** —

#### TC-INT-055 — Notification panel accessibility
- **Traces to:** NFR-09
- **Level:** E2E · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. Run the WCAG 2.1 AA scan on the bell panel and the Integrations screens. 2. Open the bell, move through items and mark one read with the keyboard only.
- **Expected result:** No violations. The bell's accessible name includes the unread count, and new items are announced politely. Severity is shown in notifications as glyph and text.
- **Notes:** —

#### TC-INT-056 — Notifications on a 360 px phone
- **Traces to:** NFR-08
- **Level:** E2E · **Priority:** P0
- **Preconditions:** 360 px viewport.
- **Steps:** 1. Open the bell. 2. Tap a notification.
- **Expected result:** The full-screen list is readable without horizontal scroll, and tapping opens the linked incident (2 taps from any page).
- **Notes:** —
