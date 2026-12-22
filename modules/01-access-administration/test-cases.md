# Module 01 — Access & Administration — Test Cases

| Field | Value |
|---|---|
| Module | `01-access-administration` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** this file is the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the matching feature is implemented. A task in `tasks.md` is not Done until its listed cases pass.
- Each case names the Spec IDs it proves (FR, AC, BR, NFR). The coverage matrix in §3 shows that every acceptance criterion and business rule has at least one case.
- A case passes only when **every** expected result holds. A partial pass is a fail.
- "Level" tells you which kind of test to write: **Unit** (one rule or service in isolation), **Integration** (API, database, queue or another module together), **E2E** (a browser driving the real UI). Cases marked *Integration / performance* measure a time limit and run against a production-like environment.
- Cases marked **Blocked by OP-n** are written down but not run until that open point is answered and Spec.md is updated.
- Where Spec.md gives a provisional reading of an open point (OP-1, OP-2), the case follows that reading and says so in Notes.
- Permission cases always check the **server** response (HTTP 403 or no data), not only that a control is hidden (AC-02.2).

## 2. Test data / fixtures

Viewer time zone for all display checks is IST (UTC+5:30) unless the case says otherwise.

| Fixture | Value |
|---|---|
| Users | Priya Nair — Admin; Alex Chen — Responder; Sam Ortiz — Responder; Mei Tanaka — Responder; Ravi Kumar — Responder; Jordan Lee — Viewer. All active, time zone IST. |
| Teams | Payments (lead Mei Tanaka, members Mei Tanaka, Alex Chen); Platform (lead Ravi Kumar, members Ravi Kumar, Sam Ortiz); Web (lead Sam Ortiz, members Sam Ortiz). Each has a Slack channel and an email list. |
| Services (from `03-service-catalog`) | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3). |
| Severity definitions | The four defaults from requirement.md §7 (SEV1–SEV4) with definition, example, paging rule, update cadence and postmortem flag exactly as written there. |
| Incidents (from `04-incident-management`) | INC-2026-0042 "Card payments failing at checkout" — SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen. INC-2026-0040 "Suspicious admin logins" — SEV2, **private**, Investigating; invited members: Ravi Kumar only. INC-2026-0031 "Orders DB replica lag" — SEV2, Closed 2026-12-01. |
| Sign-in configuration | Test SSO provider offering both OIDC and SAML; email+password fallback switchable on/off per test. |
| Clock | Tests that check retention or "next request" behaviour use a controllable clock. |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-ADM-001, TC-ADM-002, TC-ADM-003, TC-ADM-004 |
| AC-01.2 | TC-ADM-005, TC-ADM-006, TC-ADM-007, TC-ADM-008 |
| AC-01.3 | TC-ADM-009, TC-ADM-010, TC-ADM-011 |
| AC-01.4 | TC-ADM-012 |
| AC-02.1 | TC-ADM-013 |
| AC-02.2 | TC-ADM-014, TC-ADM-015, TC-ADM-016, TC-ADM-022, TC-ADM-023, TC-ADM-024 |
| AC-02.3 | TC-ADM-016, TC-ADM-017, TC-ADM-018 |
| AC-02.4 | TC-ADM-019, TC-ADM-020, TC-ADM-021 |
| AC-02.5 | TC-ADM-025, TC-ADM-029 |
| AC-03.1 | TC-ADM-026, TC-ADM-027, TC-ADM-028, TC-ADM-029, TC-ADM-030 |
| AC-03.2 | TC-ADM-031, TC-ADM-032, TC-ADM-033, TC-ADM-034 |
| AC-03.3 | TC-ADM-035 |
| AC-03.4 | TC-ADM-015, TC-ADM-036, TC-ADM-037, TC-ADM-041 |
| AC-04.1 | TC-ADM-038, TC-ADM-039, TC-ADM-041 |
| AC-04.2 | TC-ADM-040 |
| AC-04.3 | TC-ADM-042 |
| AC-05.1 | TC-ADM-043, TC-ADM-044, TC-ADM-045 |
| AC-05.2 | TC-ADM-043, TC-ADM-046 |
| AC-05.3 | TC-ADM-047 |
| AC-05.4 | TC-ADM-048, TC-ADM-049 |
| AC-05.5 | TC-ADM-050, TC-ADM-051, TC-ADM-052, TC-ADM-053 |
| BR-1 | TC-ADM-013 |
| BR-2 | TC-ADM-014, TC-ADM-024 |
| BR-3 | TC-ADM-049 |

### 3.2 Testable non-functional requirements

| NFR | Test cases |
|---|---|
| NFR-05 Security (TLS, encryption at rest, SSO, RBAC, OWASP Top 10) | TC-ADM-001, TC-ADM-012, TC-ADM-014, TC-ADM-054, TC-ADM-055 |
| NFR-07 Retention of audit entries | TC-ADM-049 |
| NFR-08 Usability (≤ 3 clicks, mobile) | TC-ADM-056, TC-ADM-057 |
| NFR-09 Accessibility (WCAG 2.1 AA, no colour-only meaning) | TC-ADM-058, TC-ADM-059 |
| FR-DOC-05 time display (uses the user time zone owned here) | TC-ADM-030, TC-ADM-053 |

### 3.3 Open points

| OP | Affected cases | Handling |
|---|---|---|
| OP-1 Viewers declaring | TC-ADM-022 | Follows the Spec's provisional reading: Viewers cannot declare. |
| OP-2 Admin has Responder capabilities | TC-ADM-023 | Follows the Spec's assumption: yes. |
| OP-3 SSO group → role mapping, first-time default role | TC-ADM-004 | Blocked by OP-3. |
| OP-4 Password rules and reset | TC-ADM-008 | Blocked by OP-4. |
| OP-5 Deleting a team that owns services/rotas | TC-ADM-034 | Blocked by OP-5. |

## 4. Test cases

### FR-ADM-01 — Sign-in (P0)

#### TC-ADM-001 — Sign in with SSO over OIDC
- **Traces to:** FR-ADM-01, AC-01.1, NFR-05
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Test SSO provider configured for OIDC; Alex Chen exists and is active.
- **Steps:** 1. Open the app signed out. 2. Choose "Sign in with SSO". 3. Authenticate as Alex Chen at the provider.
- **Expected result:** Alex returns to the Home page signed in; the top bar shows "Alex Chen"; the session is tied to Alex's account and Responder role.
- **Notes:** —

#### TC-ADM-002 — Sign in with SSO over SAML
- **Traces to:** FR-ADM-01, AC-01.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Test SSO provider configured for SAML; Jordan Lee exists and is active.
- **Steps:** 1. Start SAML sign-in. 2. Post a valid signed assertion for Jordan Lee. 3. Post an assertion with an invalid signature.
- **Expected result:** Step 2 creates a session for Jordan (Viewer). Step 3 is rejected, no session is created, and the user sees a sign-in error.
- **Notes:** —

#### TC-ADM-003 — SSO sign-in cancelled or failed at the provider
- **Traces to:** AC-01.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Signed out.
- **Steps:** 1. Start SSO sign-in. 2. Cancel at the provider (or the provider returns an error).
- **Expected result:** The user is back on the sign-in page with a plain error message ("Sign-in did not complete. Try again."); no session exists.
- **Notes:** —

#### TC-ADM-004 — First-time SSO user and SSO group mapping
- **Traces to:** AC-01.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** An SSO identity with no System Tracker user record.
- **Steps:** 1. Sign in via SSO as that identity.
- **Expected result:** Not defined — depends on how SSO groups map to roles and the default role for a first-time user.
- **Notes:** **Blocked by OP-3.**

#### TC-ADM-005 — Email+password fallback when enabled
- **Traces to:** AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Fallback enabled by configuration; Sam Ortiz has a password set.
- **Steps:** 1. Open sign-in. 2. Enter Sam's email and correct password.
- **Expected result:** The email+password form is shown alongside SSO; Sam is signed in as Responder.
- **Notes:** —

#### TC-ADM-006 — Email+password fallback when disabled
- **Traces to:** AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Fallback disabled by configuration.
- **Steps:** 1. Open sign-in. 2. Call the password sign-in API directly with valid credentials.
- **Expected result:** The sign-in page shows SSO only; the direct API call is rejected and no session is created.
- **Notes:** —

#### TC-ADM-007 — Wrong password rejected
- **Traces to:** AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Fallback enabled.
- **Steps:** 1. Sign in with Sam's email and a wrong password. 2. Sign in with an unknown email.
- **Expected result:** Both are rejected with the same generic message (it does not reveal whether the email exists); no session is created.
- **Notes:** Generic message follows OWASP guidance (NFR-05).

#### TC-ADM-008 — Password rules and reset flow
- **Traces to:** AC-01.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Fallback enabled.
- **Steps:** To be defined.
- **Expected result:** To be defined.
- **Notes:** **Blocked by OP-4.**

#### TC-ADM-009 — Unauthenticated page request redirected to sign-in
- **Traces to:** AC-01.3
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Signed out.
- **Steps:** 1. Open the Home, Incidents, INC-2026-0042 and Admin › Users pages by URL.
- **Expected result:** Each request is redirected to sign-in; no incident or user data is shown before sign-in.
- **Notes:** —

#### TC-ADM-010 — Unauthenticated API request rejected
- **Traces to:** AC-01.3, BR-2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** No session cookie or token.
- **Steps:** 1. Call the incidents list, the user list and the severity definitions APIs without credentials.
- **Expected result:** Every call is rejected as unauthenticated and returns no data.
- **Notes:** —

#### TC-ADM-011 — Inbound webhook is outside the sign-in session check
- **Traces to:** AC-01.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** `02-notifications-integrations` inbound webhook available; an alert source registered.
- **Steps:** 1. Call the inbound webhook without a session but with the source token. 2. Call it with neither.
- **Expected result:** Step 1 is not redirected to sign-in (it is authenticated by its own token). Step 2 is rejected.
- **Notes:** Token rules are tested in `02-notifications-integrations`.

#### TC-ADM-012 — All traffic over TLS
- **Traces to:** AC-01.4, NFR-05
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Deployed test environment.
- **Steps:** 1. Request the app and the API over plain HTTP. 2. Inspect the session cookie.
- **Expected result:** Plain HTTP is never served with content (it is refused or redirected to HTTPS); the session cookie is marked Secure and HttpOnly.
- **Notes:** —

### FR-ADM-02 — Role-based access (P0)

#### TC-ADM-013 — Exactly one of three global roles
- **Traces to:** AC-02.1, BR-1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. Create a user with role Admin, Responder, Viewer in turn. 2. Try to save a user with no role, with "IC" as a global role, and with two roles.
- **Expected result:** Step 1 succeeds. Every attempt in step 2 is rejected with a validation error. Incident roles (IC, Comms Lead, Scribe, SME) are not accepted as global roles.
- **Notes:** —

#### TC-ADM-014 — Permission matrix enforced server-side
- **Traces to:** AC-02.2, BR-2, NFR-05
- **Level:** Unit + Integration · **Priority:** P0
- **Preconditions:** All six users signed in.
- **Steps:** 1. For every row of Spec §3, call the matching API as Priya (Admin), Alex (Responder) and Jordan (Viewer).
- **Expected result:** Each call is allowed or refused (403) exactly as the §3 table says. The permission check service returns the same answers when asked directly.
- **Notes:** Admin rows follow OP-2 (Admin has Responder capabilities). Viewer "declare" follows OP-1.

#### TC-ADM-015 — Hidden controls are not the only protection
- **Traces to:** AC-02.2, AC-03.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex (Responder) signed in.
- **Steps:** 1. Call the "create user" and "edit severity definition" APIs directly.
- **Expected result:** Both return 403; no user or definition is changed.
- **Notes:** —

#### TC-ADM-016 — Viewer is read-only in the UI and API
- **Traces to:** AC-02.2, AC-02.3
- **Level:** E2E + Integration · **Priority:** P0
- **Preconditions:** Jordan (Viewer) signed in; INC-2026-0042 open.
- **Steps:** 1. Open INC-2026-0042. 2. Look for edit, add note, add action and post update controls. 3. Call the edit-title API for INC-2026-0042 directly.
- **Expected result:** No edit controls are shown or they are disabled with a read-only note. The API returns 403 and the title is unchanged.
- **Notes:** —

#### TC-ADM-017 — Viewer can manage own subscriptions
- **Traces to:** AC-02.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan signed in; subscription feature from `07-communication` available.
- **Steps:** 1. Subscribe Jordan to INC-2026-0042. 2. Remove that subscription.
- **Expected result:** Both succeed.
- **Notes:** —

#### TC-ADM-018 — Viewer cannot change another user's subscriptions
- **Traces to:** AC-02.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex has a subscription to Payments API.
- **Steps:** 1. As Jordan, call the API to delete Alex's subscription.
- **Expected result:** 403; Alex's subscription is unchanged.
- **Notes:** —

#### TC-ADM-019 — Responder (even the IC) cannot change severity
- **Traces to:** AC-02.4, US-1a
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex is IC of INC-2026-0042 (SEV1).
- **Steps:** 1. As Alex, call the change-severity API to set SEV2.
- **Expected result:** 403; severity stays SEV1; no timeline entry for a severity change is created.
- **Notes:** Severity change itself is owned by `04-incident-management`; this case proves the role check.

#### TC-ADM-020 — Viewer cannot change severity
- **Traces to:** AC-02.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan signed in.
- **Steps:** 1. As Jordan, call the change-severity API on INC-2026-0042.
- **Expected result:** 403; severity unchanged.
- **Notes:** —

#### TC-ADM-021 — Admin may change severity
- **Traces to:** AC-02.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. As Priya, ask the permission check "may Priya change severity of INC-2026-0042?".
- **Expected result:** Allowed.
- **Notes:** The full change flow is tested in `04-incident-management`.

#### TC-ADM-022 — Viewer cannot declare an incident
- **Traces to:** AC-02.2, §3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Jordan signed in.
- **Steps:** 1. As Jordan, call the declare-incident API with a title and SEV3.
- **Expected result:** 403; no incident is created; the "Declare incident" button is hidden for Jordan.
- **Notes:** Follows the provisional reading of **OP-1** (FR-ADM-02 wins). Revisit when OP-1 is confirmed.

#### TC-ADM-023 — Admin has every Responder capability
- **Traces to:** AC-02.2, §3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. As Priya, declare an incident, add a note and request a severity change.
- **Expected result:** All three are allowed.
- **Notes:** Follows the assumption in **OP-2**.

#### TC-ADM-024 — Every endpoint has an authorization check
- **Traces to:** BR-2, AC-02.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Full list of registered API routes.
- **Steps:** 1. For every route except sign-in and the inbound webhook, call it with no credentials and with a Viewer session.
- **Expected result:** No route returns data without authentication; every write route refuses a Viewer except own-subscription routes. Any route with no check fails the test.
- **Notes:** Run in CI so new routes are caught.

#### TC-ADM-025 — Role change takes effect on the next request
- **Traces to:** AC-02.5
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Sam (Responder) is signed in with an active session.
- **Steps:** 1. As Priya, change Sam's role to Viewer. 2. Without signing out, Sam calls the add-note API on INC-2026-0042. 3. Priya changes Sam back to Responder. 4. Sam repeats the call.
- **Expected result:** Step 2 returns 403. Step 4 succeeds. Sam never had to sign in again.
- **Notes:** —

### FR-ADM-03 — Administration (P0)

#### TC-ADM-026 — Admin creates a user
- **Traces to:** AC-03.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Admin › Users › "Add user". 2. Enter name "Lena Brooks", email "lena.brooks@example.com", time zone "Europe/London", role Responder, team Web. 3. Save.
- **Expected result:** Lena appears in the user list with role "Responder", time zone "Europe/London", team "Web", status Active.
- **Notes:** —

#### TC-ADM-027 — User form validation
- **Traces to:** AC-03.1, AC-02.1
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Save a user with email "lena@" (invalid format). 2. Save with time zone "Mars/Base". 3. Save with no role.
- **Expected result:** Each save is rejected; the form shows an error next to the faulty field; nothing is stored.
- **Notes:** —

#### TC-ADM-028 — Admin edits a user's role and time zone
- **Traces to:** AC-03.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Jordan is a Viewer in IST.
- **Steps:** 1. Priya opens Jordan, sets role Responder and time zone "America/New_York". 2. Saves.
- **Expected result:** Jordan's row shows Responder and America/New_York.
- **Notes:** Audit entry checked in TC-ADM-043.

#### TC-ADM-029 — Admin deactivates a user
- **Traces to:** AC-03.1, AC-02.5
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Sam has an active session.
- **Steps:** 1. Priya deactivates Sam. 2. Sam makes any request. 3. Sam tries to sign in again via SSO.
- **Expected result:** Step 2 is rejected as signed out. Step 3 fails with "Your account is deactivated". Sam still appears in the list as Inactive (not deleted).
- **Notes:** —

#### TC-ADM-030 — Times shown in the user's own time zone
- **Traces to:** AC-03.1 (time zone field), FR-DOC-05
- **Level:** Unit + E2E · **Priority:** P0
- **Preconditions:** INC-2026-0042 declared 2026-12-22 09:14 UTC.
- **Steps:** 1. As Alex (IST) open INC-2026-0042. 2. Change Alex's time zone to Europe/London and reload.
- **Expected result:** Step 1 shows "14:44 IST". Step 2 shows "09:14 GMT". The stored value is unchanged (UTC).
- **Notes:** —

#### TC-ADM-031 — Admin creates a team
- **Traces to:** AC-03.2
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Admin › Teams › "Add team". 2. Name "Data", members Ravi Kumar and Mei Tanaka, lead Ravi Kumar, Slack channel "#team-data", email list "data@example.com". 3. Save.
- **Expected result:** Team "Data" is listed with all five fields as entered.
- **Notes:** —

#### TC-ADM-032 — Admin edits team members and lead
- **Traces to:** AC-03.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Team Web exists.
- **Steps:** 1. Add Jordan Lee to Web. 2. Change the lead of Web to Jordan Lee. 3. Save.
- **Expected result:** Web shows members Sam Ortiz and Jordan Lee, lead Jordan Lee. Team membership read by other modules returns the new members.
- **Notes:** —

#### TC-ADM-033 — Admin deletes a team that owns nothing
- **Traces to:** AC-03.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Team "Data" from TC-ADM-031 owns no services or rotas.
- **Steps:** 1. Delete "Data" and confirm.
- **Expected result:** "Data" is removed from the team list and from its members' team lists.
- **Notes:** —

#### TC-ADM-034 — Deleting a team that owns services or rotas
- **Traces to:** AC-03.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Payments owns Payments API and has a rota.
- **Steps:** 1. Try to delete Payments.
- **Expected result:** Not defined.
- **Notes:** **Blocked by OP-5.**

#### TC-ADM-035 — Admin console navigation entries
- **Traces to:** AC-03.3
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Open Admin.
- **Expected result:** The side navigation lists, in this module: Users, Teams, Severity levels, Audit log; and entries for On-call rotas, Services, Update cadences & templates, Data retention, each linking to the screen owned by its module.
- **Notes:** Audit log is P1; its entry may be absent in an MVP-only build.

#### TC-ADM-036 — Non-Admins cannot reach Admin pages
- **Traces to:** AC-03.4
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Alex (Responder) and Jordan (Viewer).
- **Steps:** 1. Check the top bar for "Admin". 2. Open the Admin › Users URL directly.
- **Expected result:** "Admin" is not in the navigation. The direct URL shows a 403 page ("You need the Admin role to open this page.") and no user data.
- **Notes:** —

#### TC-ADM-037 — Non-Admins cannot call Admin APIs
- **Traces to:** AC-03.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex and Jordan signed in.
- **Steps:** 1. Call list users, create team, delete team, update severity definition, read audit log.
- **Expected result:** Every call returns 403; nothing changes.
- **Notes:** —

### FR-ADM-04 — Severity definitions (P0)

#### TC-ADM-038 — Default severity levels
- **Traces to:** AC-04.1
- **Level:** Unit · **Priority:** P0
- **Preconditions:** Fresh install.
- **Steps:** 1. Read the severity definitions.
- **Expected result:** Exactly SEV1–SEV4 with the definition, example, paging rule ("Primary on-call immediately, all hours" for SEV1/SEV2; "Business hours" for SEV3; "No page" for SEV4), update cadence (30 min, 60 min, on status change, on status change) and postmortem (Required, Required, Optional, Optional) from requirement.md §7.
- **Notes:** —

#### TC-ADM-039 — Admin edits a severity level
- **Traces to:** AC-04.1
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Admin › Severity levels › SEV3. 2. Change the example to "Report export slow for one team". 3. Save.
- **Expected result:** SEV3 shows the new example; other levels are unchanged.
- **Notes:** —

#### TC-ADM-040 — Description and example shown on the declare form
- **Traces to:** AC-04.2
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Declare form from `04-incident-management` available; TC-ADM-039 done.
- **Steps:** 1. As Alex, click "Declare incident". 2. Select each severity in turn.
- **Expected result:** For each level the form shows its definition and example, including the edited SEV3 example; each option has its glyph and text label (e.g., "● SEV3").
- **Notes:** Cross-module with `04-incident-management`.

#### TC-ADM-041 — Only Admins edit severity definitions
- **Traces to:** AC-04.1, AC-03.4
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Alex signed in.
- **Steps:** 1. Call update-severity-definition for SEV1 as Alex.
- **Expected result:** 403; SEV1 unchanged.
- **Notes:** —

#### TC-ADM-042 — Rules readable by other modules
- **Traces to:** AC-04.3
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Defaults loaded.
- **Steps:** 1. Through the severity-definition read interface, read SEV2 as `06-people-oncall`, `07-communication` and `09-postmortem` would.
- **Expected result:** Each gets paging rule "Primary on-call immediately, all hours", cadence 60 min, postmortem required = yes. After an Admin edit, the next read returns the new values.
- **Notes:** —

### FR-ADM-05 — Audit log (P1)

#### TC-ADM-043 — User and role changes are audited
- **Traces to:** AC-05.1, AC-05.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** TC-ADM-026 and TC-ADM-028 performed.
- **Steps:** 1. Read the audit log.
- **Expected result:** One entry for "user created" (Lena Brooks) and one for "role changed" (Jordan Lee: Viewer → Responder), each with actor Priya Nair, action, target, before, after and a UTC timestamp.
- **Notes:** —

#### TC-ADM-044 — Team and severity-definition changes are audited
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** TC-ADM-031, TC-ADM-033, TC-ADM-039 performed.
- **Steps:** 1. Read the audit log.
- **Expected result:** Entries for team created, team deleted and severity definition changed, each with before and after values.
- **Notes:** —

#### TC-ADM-045 — Changes in other modules are audited through the audit interface
- **Traces to:** AC-05.1
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Rota, service, template, cadence and retention screens from modules 06, 03, 07 and 11 available.
- **Steps:** 1. As Priya, change one of each: a rota, a service, an update template, a cadence, the retention period.
- **Expected result:** Five audit entries, each with actor, action, target, before, after, timestamp.
- **Notes:** Cross-module; run when those modules exist.

#### TC-ADM-046 — Access changes are audited
- **Traces to:** AC-05.2
- **Level:** Integration · **Priority:** P1
- **Preconditions:** `02-notifications-integrations` API tokens available.
- **Steps:** 1. Deactivate Sam. 2. Create an API token. 3. Revoke it.
- **Expected result:** Three audit entries: user deactivated, token created, token revoked. Token entries never contain the token secret.
- **Notes:** —

#### TC-ADM-047 — Severity changes and requests are audited
- **Traces to:** AC-05.3
- **Level:** Integration · **Priority:** P1
- **Preconditions:** `04-incident-management` severity request flow available.
- **Steps:** 1. Alex requests SEV1 → SEV2 on INC-2026-0042. 2. Priya rejects it. 3. Alex requests again. 4. Priya approves. 5. Priya changes severity directly on INC-2026-0041.
- **Expected result:** Audit entries for request created (×2), rejected, approved, and each severity change, with old and new values.
- **Notes:** —

#### TC-ADM-048 — Audit entries cannot be edited or deleted
- **Traces to:** AC-05.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** At least one audit entry exists.
- **Steps:** 1. As Priya (Admin), call update and delete on an audit entry. 2. Look for edit/delete controls on the Audit log screen.
- **Expected result:** No such API succeeds (refused); no edit or delete control is shown; the entry is unchanged.
- **Notes:** —

#### TC-ADM-049 — Retention of audit entries (boundaries)
- **Traces to:** BR-3, AC-05.4, NFR-07
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Controllable clock; purge job from `11-data-retention` available. Entry A: administrative, not tied to an incident, written 2026-09-23 10:00 UTC. Entry B: tied to INC-2026-0031 (closed 2026-12-01).
- **Steps:** 1. Run the purge at 89 days 23 h 59 min after A was written. 2. Run it at 90 days 0 h 1 min after. 3. Run the purge on day 82 after INC-2026-0031 closed. 4. Run it on day 83 (2027-02-22).
- **Expected result:** A survives step 1 and is gone after step 2. B survives step 3 and is gone after step 4, together with the incident. No user action deleted either.
- **Notes:** Day-83 live purge per NFR-07; purge owned by `11-data-retention`.

#### TC-ADM-050 — Filter the audit log
- **Traces to:** AC-05.5
- **Level:** E2E · **Priority:** P1
- **Preconditions:** Entries from TC-ADM-043 to TC-ADM-047.
- **Steps:** 1. Filter by actor "Priya Nair". 2. Add action "role changed". 3. Add target "Jordan Lee". 4. Set date range 2026-12-22 to 2026-12-22.
- **Expected result:** Each step narrows the list; after step 4 only the Jordan Lee role change remains.
- **Notes:** —

#### TC-ADM-051 — Audit log empty state
- **Traces to:** AC-05.5
- **Level:** E2E · **Priority:** P1
- **Preconditions:** —
- **Steps:** 1. Filter by a date range with no entries.
- **Expected result:** The list shows "No audit entries match these filters" and a "Clear filters" action.
- **Notes:** —

#### TC-ADM-052 — Audit log is Admin-only
- **Traces to:** AC-05.5, AC-03.4
- **Level:** Integration · **Priority:** P1
- **Preconditions:** Alex signed in.
- **Steps:** 1. Call the audit log API. 2. Open its URL.
- **Expected result:** 403 for both; no entries returned.
- **Notes:** —

#### TC-ADM-053 — Audit timestamps in the viewer's zone
- **Traces to:** AC-05.5, FR-DOC-05
- **Level:** E2E · **Priority:** P1
- **Preconditions:** An entry written 2026-12-22 09:30 UTC; Priya in IST.
- **Steps:** 1. Open the audit log.
- **Expected result:** The entry shows "2026-12-22 15:00 IST" with UTC available on hover or in the detail.
- **Notes:** —

### Non-functional

#### TC-ADM-054 — Admin forms resist injection
- **Traces to:** NFR-05 (OWASP Top 10), AC-03.1, AC-03.2
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Priya signed in.
- **Steps:** 1. Create a team named with a script tag and an SQL fragment. 2. Open the team list and audit log.
- **Expected result:** The name is stored as text and shown escaped; no script runs; no query error.
- **Notes:** —

#### TC-ADM-055 — Encryption at rest
- **Traces to:** NFR-05
- **Level:** Integration · **Priority:** P0
- **Preconditions:** Deployed test environment.
- **Steps:** 1. Check that the database and its backups are configured with storage encryption.
- **Expected result:** Encryption at rest is enabled.
- **Notes:** Infrastructure check.

#### TC-ADM-056 — Admin tasks within 3 clicks
- **Traces to:** NFR-08
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Priya on Home.
- **Steps:** 1. Count clicks to reach: change a user's role; edit a severity level.
- **Expected result:** Each is reachable in ≤ 3 clicks (Admin › Users › user row; Admin › Severity levels › level).
- **Notes:** —

#### TC-ADM-057 — Sign-in and Admin screens on a 360 px phone
- **Traces to:** NFR-08
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Browser width 360 px.
- **Steps:** 1. Sign in. 2. Open Admin › Users and change a role.
- **Expected result:** No horizontal scrolling of the page; all controls usable; touch targets at least 44 px.
- **Notes:** —

#### TC-ADM-058 — Keyboard and screen-reader access
- **Traces to:** NFR-09
- **Level:** E2E · **Priority:** P0
- **Preconditions:** Automated accessibility checker plus manual keyboard pass.
- **Steps:** 1. Run the checker on sign-in, Users, Teams, Severity levels, Audit log. 2. Complete "edit role" with keyboard only.
- **Expected result:** No WCAG 2.1 AA violations; every field has a label; focus is always visible; errors are announced.
- **Notes:** —

#### TC-ADM-059 — No meaning by colour alone
- **Traces to:** NFR-09
- **Level:** E2E · **Priority:** P0
- **Preconditions:** —
- **Steps:** 1. View Users (role and active state) and Severity levels in greyscale.
- **Expected result:** Role, active/inactive state and severity are all readable from text and glyphs.
- **Notes:** —
