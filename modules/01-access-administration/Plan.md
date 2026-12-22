# Module 01 — Access & Administration — Implementation Plan

| Field | Value |
|---|---|
| Module | `01-access-administration` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. It contains no code.

## 1. Summary and goals

This module answers "who is the user and what may they do" for the whole of System Tracker. It provides:

- sign-in through the organization's SSO (OIDC or SAML), with an optional email+password fallback (FR-ADM-01);
- three global roles (Admin, Responder, Viewer), enforced on the server for every request (FR-ADM-02);
- the Admin console: users, teams and severity definitions, plus the navigation shell for Admin screens owned by other modules (FR-ADM-03, FR-ADM-04);
- an immutable audit log of administrative and access changes (FR-ADM-05, P1).

Goals: every other module can rely on one permission check and one current-user interface. No endpoint is left without authorization (BR-2). Severity definitions are the single source for paging, cadence and postmortem rules.

## 2. Inputs to read before starting

1. `requirement.md` v1.1, especially §3, §5.10, §7, §8, §10 (NFR-05, NFR-07, NFR-08, NFR-09), §11 and §15.
2. `Spec.md` (this folder).
3. `test-cases.md` (this folder). Tests are written from it first.
4. `tasks.md` (this folder). It is the tracker; follow its idempotency protocol.
5. `design.html` (this folder). Screens 1–9.
6. `ux-review.md` (this folder). Findings to apply.

## 3. Dependencies

| Direction | Module / capability | Notes |
|---|---|---|
| Needs first | None internally — this is the foundation module | Spec §10 |
| Needs first (external) | Organization SSO provider (OIDC/SAML); email service only if the password fallback needs reset | Spec §10; reset is blocked by OP-4 |
| Needed by | Every module | Current user, global role, time zone, permission check |
| Needed by | 03-service-catalog, 06-people-oncall, 08-action-tracking, 10-dashboards-reporting | Teams and team membership |
| Needed by | 04-incident-management, 06-people-oncall, 07-communication, 09-postmortem | Severity definitions |
| Needed by | 02, 03, 04, 05, 06, 07, 11 | Audit write (P1). Spec §7 lists 04, 06, 03, 07, 02, 11; 05 also uses it for hide actions (05 Spec §7) |
| Hosts screens of | 03 (Services), 06 (On-call rotas), 07 (Update cadences & templates), 11 (Data retention), 02 (Integrations) | Navigation entries only; the screens are built by those modules |
| Used at test time | 04 declare form (TC-ADM-040), 07 subscriptions (TC-ADM-017/018), 11 purge job (TC-ADM-049), 02 API tokens and inbound webhook (TC-ADM-011, TC-ADM-046) | Cross-module cases run once those modules exist |

## 4. Design

The design follows requirement.md §11, which is suggested and non-binding: a React + TypeScript single-page app, a REST API with WebSocket/SSE, PostgreSQL, a job queue, and an OIDC/SAML provider.

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| User | id, name, email, time zone, global role, active flag, created/updated timestamps | Email in a valid format. Global role is exactly one of Admin, Responder, Viewer (AC-02.1, BR-1). Time zone is a valid IANA zone. Deactivation sets the active flag; users are not deleted (AC-03.1) | Member of zero or more Teams | email; global role |
| Team | id, name, lead, Slack channel, email list | Name required. Lead is a user | Has many members (User) through Team membership | name |
| Team membership | team, user | One row per team–user pair | Team ↔ User | (team, user) unique |
| Severity definition | level (SEV1–SEV4), definition, example, paging rule, update cadence, postmortem required | One row per level. Seeded from requirement.md §7 (AC-04.1) | Read by 04, 06, 07, 09 | level |
| Password credential (fallback only) | user, password hash | Exists only when the fallback is enabled. Password rules: OP-4 | One per user | user |
| AuditLog (P1) | id, actor, action, target, before, after, timestamp (UTC), incident link (optional) | Insert-only: no update or delete path for any user (AC-05.4) | Optional link to an incident, so the purge can remove it with that incident (BR-3) | timestamp; actor; action; target; incident link |

Secrets such as password hashes are never returned by any API. All timestamps are stored in UTC.

### 4.2 Domain rules / services

| Service | What it does | Rules enforced |
|---|---|---|
| Authentication service | Runs the OIDC and SAML sign-in; runs the email+password fallback when enabled; creates and ends sessions | AC-01.1, AC-01.2. Deactivated users are refused (AC-03.1). Generic error on failure (NFR-05). Session cookie is Secure and HttpOnly (AC-01.4). First-time users and group mapping: OP-3, blocked |
| Authentication gate | Runs on every request before routing | Unauthenticated pages → sign-in; unauthenticated APIs → rejected (AC-01.3). Exempt: sign-in routes and the inbound webhook, which uses its own token (owned by 02) |
| Permission service | Answers "can user X do Y on object Z" from the Spec §3 table; reads the role fresh on each request | AC-02.2, AC-02.4, AC-02.5, BR-2. Admin includes Responder capabilities (OP-2 assumption). Viewers cannot declare (OP-1 provisional). Viewer writes are refused except own subscriptions (AC-02.3). Private-incident membership is checked by 04 using this service |
| Current-user service | Returns identity, global role and time zone to all modules | Spec §7 |
| User admin service | Lists, creates, edits and deactivates users | AC-03.1. Admin only (AC-03.4). Writes audit entries (AC-05.1, AC-05.2; P1) |
| Team admin service | Lists, creates, edits and deletes teams; provides membership to 03, 06, 08, 10 | AC-03.2. Admin only. Deleting a team that owns services or rotas: OP-5, blocked |
| Severity definition service | Seeds the defaults, lets Admins edit, provides read access | AC-04.1–AC-04.3. Edit is Admin only |
| Audit service (P1) | Records entries for this and other modules; serves the filtered read | AC-05.1–AC-05.5. Insert-only. Purge hooks for 11 (BR-3) |
| Time display helper (UI) | Formats UTC times in the viewer's zone with the zone label | FR-DOC-05 via the user time zone (AC-03.1) |

### 4.3 API

All routes require a signed-in session unless marked. "Admin" means a 403 for anyone else.

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /auth/sso/start | Begin OIDC or SAML sign-in | Anyone (unauthenticated) | AC-01.1 |
| POST | /auth/sso/callback | Finish SSO sign-in | Identity provider | AC-01.1 |
| POST | /auth/password | Email+password sign-in (refused when fallback disabled) | Anyone (unauthenticated) | AC-01.2 |
| POST | /auth/sign-out | End session | Signed-in user | AC-01.1 |
| GET | /me | Current user: identity, role, time zone | Signed-in user | §7 |
| GET | /admin/users | List users | Admin | AC-03.1, AC-03.4 |
| POST | /admin/users | Create user | Admin | AC-03.1 |
| PATCH | /admin/users/{id} | Edit name, email, role, time zone, teams | Admin | AC-03.1, AC-02.5 |
| POST | /admin/users/{id}/deactivate | Deactivate user | Admin | AC-03.1 |
| GET | /teams | List teams with members (read for other modules and UI) | Signed-in user | AC-03.2, §7 |
| POST | /admin/teams | Create team | Admin | AC-03.2 |
| PATCH | /admin/teams/{id} | Edit team | Admin | AC-03.2 |
| DELETE | /admin/teams/{id} | Delete team that owns nothing | Admin | AC-03.2 (OP-5 for owning teams) |
| GET | /severity-levels | Read definitions | Signed-in user; modules 04, 06, 07, 09 | AC-04.2, AC-04.3 |
| PATCH | /admin/severity-levels/{level} | Edit a level | Admin | AC-04.1 |
| GET | /admin/audit-log | Filtered read (actor, action, target, date range) | Admin | AC-05.5 (P1) |

There is deliberately no update or delete route for audit entries (AC-05.4). The audit write is an internal service interface, not a public route.

### 4.4 Background jobs (queue)

This module runs no scheduled jobs of its own. The audit retention purge is run by `11-data-retention`. This module provides two idempotent purge hooks: delete the audit entries tied to a given incident, and delete administrative entries older than 90 days (BR-3, NFR-07). Running a hook twice deletes nothing extra.

### 4.5 Real-time events

| Event | Direction | Purpose |
|---|---|---|
| User role changed / user deactivated | Published (server-internal) | Open sessions pick up the new role on the next request (AC-02.5); a deactivated user's next request is refused |

No browser-facing real-time stream is required by this Spec.

### 4.6 Notifications sent

None. This module sends no notifications under its Spec.

### 4.7 UI screens

| Screen | design.html | Tasks |
|---|---|---|
| Sign-in (SSO, fallback, errors) | Screen 1, Screen 9 | T-ADM-016 |
| Admin console shell, Users list | Screen 2 | T-ADM-017, T-ADM-018 |
| Edit user | Screen 3 | T-ADM-018 |
| Teams | Screen 4 | T-ADM-019 |
| Severity levels | Screen 5 | T-ADM-020 |
| Severity on declare form (rendered by 04) | Screen 6 | T-ADM-021 |
| Audit log (P1) | Screen 7 | T-ADM-032 |
| 403 page | Screen 8 | T-ADM-017 |

## 5. Build steps

### Phase MVP (P0)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| 1 | Write the P0 tests first | T-ADM-001 | — | Tests exist and fail for the right reason |
| 2 | Data model and default severity seed | T-ADM-002, T-ADM-003 | AC-02.1, AC-03.1, AC-03.2, AC-04.1, BR-1 | TC-ADM-013, TC-ADM-038 |
| 3 | SSO sign-in, fallback, authentication gate, TLS | T-ADM-004, T-ADM-006, T-ADM-008 | AC-01.1–AC-01.4 | TC-ADM-001–003, 005–007, 009, 010, 012 |
| 4 | Permission service and its use on every route | T-ADM-009, T-ADM-010 | AC-02.2–AC-02.5, BR-2 | TC-ADM-014–025 |
| 5 | Current-user interface and time display | T-ADM-011, T-ADM-022 | AC-03.1, FR-DOC-05 | TC-ADM-030 |
| 6 | User, team and severity services and APIs | T-ADM-012, T-ADM-013, T-ADM-015 | AC-03.1, AC-03.2, AC-03.4, AC-04.1, AC-04.3 | TC-ADM-026–029, 031–033, 037, 039, 041, 042 |
| 7 | UI screens | T-ADM-016–T-ADM-021 | AC-01.1, AC-01.2, AC-03.1–AC-03.4, AC-04.1, AC-04.2 | TC-ADM-026, 031, 035, 036, 039, 040, 057 |
| 8 | UX findings, security and accessibility pass | T-ADM-023, T-ADM-024 | NFR-05, NFR-08, NFR-09 | TC-ADM-054–059 |
| 9 | MVP verification | T-ADM-025 | FR-ADM-01–04 | All non-blocked P0 cases |
| — | Blocked until the open point is answered | T-ADM-005 (OP-3), T-ADM-007 (OP-4), T-ADM-014 (OP-5) | AC-01.1, AC-01.2, AC-03.2 | TC-ADM-004, 008, 034 |

### Phase v1 (P1)

| Step | What | Tasks | Satisfies | TCs that must pass |
|---|---|---|---|---|
| 10 | Write the P1 tests first | T-ADM-026 | — | Tests exist |
| 11 | Audit data model and write interface | T-ADM-027, T-ADM-028 | AC-05.1, AC-05.2, AC-05.4 | TC-ADM-043, 044, 048 |
| 12 | Cross-module audit wiring | T-ADM-029 | AC-05.1–AC-05.3 | TC-ADM-045–047 |
| 13 | Audit read API, purge hooks, screen | T-ADM-030–T-ADM-032 | AC-05.5, BR-3, NFR-07 | TC-ADM-049–053 |
| 14 | v1 UX findings and verification | T-ADM-033, T-ADM-034 | NFR-08, NFR-09 | All non-blocked P0 and P1 cases |

### Phase Later (P2)

No P2 scope in this module.

## 6. Test strategy

- **Test-first.** Each build step starts by turning the cases in `test-cases.md` into automated tests. A task is Done only when its listed cases pass.
- **Unit tests:** the permission matrix (every §3 row × role), role validation, severity default seed, time-zone formatting.
- **Integration tests:** sign-in flows against a test SSO provider (OIDC and SAML), every API route for 401/403 behaviour, the route-inventory check (TC-ADM-024), audit writes, purge hooks with a controllable clock.
- **E2E tests:** sign-in, Admin console navigation, add/edit user, add team, edit severity level, declare-form rendering, 403 page, audit log filters. Desktop plus a 360 px viewport.
- **Accessibility:** an automated WCAG 2.1 AA scan on every screen, plus a manual keyboard pass (TC-ADM-058, 059).
- **Cross-module cases** (TC-ADM-011, 017, 018, 040, 045–047, 049) run in the shared integration suite once the other modules exist.

## 7. Definition of done

| Phase | Done when |
|---|---|
| MVP | T-ADM-001 to T-ADM-025 are Done, except those Blocked by OP-3, OP-4 or OP-5. Every non-blocked P0 case passes. No route lacks an authorization check. Screens match design.html Screens 1–6, 8 and 9. MVP UX findings are resolved. Nothing beyond Spec.md is built. |
| v1 | T-ADM-026 to T-ADM-034 are Done. Every non-blocked P0 and P1 case passes, including the cross-module audit cases. Screen 7 matches design.html. |
| Later | Not applicable. |

## 8. Risks and open points

| Item | Risk / effect | How the plan handles it |
|---|---|---|
| OP-1 Viewers declaring | FR-INC-01 and FR-ADM-02 conflict | Follows the Spec's provisional reading: Viewers cannot declare (T-ADM-009, TC-ADM-022). One place to change if the decision flips |
| OP-2 Admin has Responder capabilities | Admins may be blocked from working incidents | Follows the Spec's assumption: yes (T-ADM-009, TC-ADM-023) |
| OP-3 SSO group mapping, first-time role | New SSO users cannot be provisioned automatically | T-ADM-005 and TC-ADM-004 are Blocked. Until then, Admins create users first (AC-03.1) |
| OP-4 Password rules and reset | Fallback is incomplete without them | T-ADM-007 and TC-ADM-008 are Blocked. Sign-in works for users whose password is already set |
| OP-5 Deleting a team that owns services or rotas | Data could be orphaned | T-ADM-014 and TC-ADM-034 are Blocked. Only teams that own nothing can be deleted until then |
| Missing route checks | A forgotten check exposes data | Route-inventory test in CI (TC-ADM-024) |
| Audit write used by many modules | Missed audit entries | T-ADM-029 cross-checks each module listed in AC-05.1–AC-05.3 |
| Admin console "Integrations" entry not in AC-03.3 | Navigation does not match the Spec text | Flagged as UX-ADM-08; the entry is added only when the Spec owner confirms it |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`. Read it first, skip Done tasks, and resume In-progress tasks after running their Verify check.
2. Never implement beyond Spec.md. Do not add features that are not in an FR/AC/BR, even small ones (for example, user search or SSO group mapping).
3. If Spec.md and requirement.md conflict, stop and ask. Do not choose yourself (requirement.md wins, but the Spec must be corrected first).
4. Do not resolve open points. Follow a provisional reading only where the Spec gives one (OP-1, OP-2); otherwise leave the task Blocked.
5. Write the tests from `test-cases.md` before the feature, and mark a task Done only when its Verify check passes.
6. Update `tasks.md` after each task (status and date). Record any Spec change in its change log, and add new tasks with new IDs.
