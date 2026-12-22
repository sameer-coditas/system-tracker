# Module 01 — Access & Administration — Tasks

| Field | Value |
|---|---|
| Module | `01-access-administration` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** task tracker that keeps implementation idempotent — re-running the work must never redo or duplicate finished work.

## Idempotency protocol

1. Read this file before doing anything.
2. Skip tasks whose status is **Done**.
3. For a task **In progress**, run its Verify check first; resume it, don't start over or duplicate artifacts (no second table, route, screen or seed row for the same thing).
4. Start a task only when everything in **Depends on** is Done.
5. Set **In progress** when starting; set **Done** only when its Verify check passes; fill **Updated** with the date.
6. Never renumber or delete tasks. If the Spec changes, append new tasks with the next ID and record it in the change log.
7. Blocked tasks name the open point (OP-n) that blocks them; unblock only when Spec.md is updated.

Status values: **To do** / **In progress** / **Done** / **Blocked (OP-n)**.

## Phase MVP (P0)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-ADM-001 | Write automated tests for all P0 cases in test-cases.md (TC-ADM-001 to TC-ADM-042, TC-ADM-054 to TC-ADM-059), marked pending until their feature exists. Skip blocked cases TC-ADM-004, TC-ADM-008, TC-ADM-034 and P1 case TC-ADM-011. | AC-01.x to AC-04.x | — | Tests exist, run, and fail for the right reason (feature missing) | In progress | 2026-12-22 |
| T-ADM-002 | Data model: User (id, name, email, time zone, global role, active flag, teams), Team (id, name, members, lead, Slack channel, email list), team membership link, severity definition (level, definition, example, paging rule, update cadence, postmortem required). One global role per user, limited to Admin / Responder / Viewer. | AC-02.1, AC-03.1, AC-03.2, AC-04.1, BR-1 | — | Migrations apply cleanly on an empty database and re-run without change; TC-ADM-013 passes | Done | 2026-12-22 |
| T-ADM-003 | Seed the four default severity levels from requirement.md §7, only if no levels exist. | AC-04.1 | T-ADM-002 | TC-ADM-038 passes; running the seed twice leaves exactly four levels | Done | 2026-12-22 |
| T-ADM-004 | SSO sign-in (OIDC and SAML), session creation, sign-out; reject deactivated users. | AC-01.1, AC-03.1 | T-ADM-002 | TC-ADM-001, 002, 003, 029 pass | Done | 2026-12-22 |
| T-ADM-005 | First-time SSO user handling and SSO group → role mapping. | AC-01.1 | T-ADM-004 | TC-ADM-004 passes | Blocked (OP-3) | — |
| T-ADM-006 | Email+password fallback sign-in behind a configuration switch; generic error on failure. | AC-01.2 | T-ADM-004 | TC-ADM-005, 006, 007 pass | Done | 2026-12-22 |
| T-ADM-007 | Password rules and reset flow for the fallback. | AC-01.2 | T-ADM-006 | TC-ADM-008 passes | Blocked (OP-4) | — |
| T-ADM-008 | Authentication gate: redirect unauthenticated pages to sign-in; reject unauthenticated API calls; exempt sign-in and the inbound webhook route (which uses its own token, see 02-notifications-integrations). TLS only, Secure/HttpOnly cookies. | AC-01.3, AC-01.4, NFR-05 | T-ADM-004 | TC-ADM-009, 010, 012 pass (TC-ADM-011 when the webhook exists) | Done | 2026-12-22 |
| T-ADM-009 | Permission check service implementing the Spec §3 table ("can user X do Y"), loading the role fresh on every request. Admin includes Responder capabilities (OP-2 assumption); Viewers cannot declare (OP-1 provisional reading). | AC-02.2, AC-02.4, AC-02.5, BR-2, OP-1, OP-2 | T-ADM-002 | TC-ADM-014, 019, 020, 021, 022, 023, 025 pass | Done | 2026-12-22 |
| T-ADM-010 | Apply the permission check to every API route; add the route-inventory test that fails when a route has no check. | AC-02.2, AC-02.3, BR-2 | T-ADM-008, T-ADM-009 | TC-ADM-015, 016, 017, 018, 024 pass | Done | 2026-12-22 |
| T-ADM-011 | Current-user interface for other modules: identity, global role, time zone. | §7 interfaces, AC-03.1 | T-ADM-004 | Other modules can read the current user; TC-ADM-030 (unit part) passes | Done | 2026-12-22 |
| T-ADM-012 | User admin service and API: list, create, edit (role, time zone, teams), deactivate. Admin-only. | AC-03.1, AC-03.4 | T-ADM-010 | TC-ADM-026, 027, 028, 029, 037 pass | Done | 2026-12-22 |
| T-ADM-013 | Team admin service and API: list, create, edit, delete (team that owns nothing); team membership read interface for 03, 06, 08, 10. | AC-03.2, AC-03.4 | T-ADM-010 | TC-ADM-031, 032, 033 pass | Done | 2026-12-22 |
| T-ADM-014 | Rule for deleting a team that owns services or rotas. | AC-03.2 | T-ADM-013 | TC-ADM-034 passes | Blocked (OP-5) | — |
| T-ADM-015 | Severity definition service and API: read (all signed-in users and modules 04, 06, 07, 09), edit (Admin only). | AC-04.1, AC-04.3, AC-03.4 | T-ADM-003, T-ADM-010 | TC-ADM-039, 041, 042 pass | Done | 2026-12-22 |
| T-ADM-016 | UI: Sign-in screen (SSO button, optional email+password form, error state) — design.html Screen 1 and Screen 9 (mobile). | AC-01.1, AC-01.2 | T-ADM-004, T-ADM-006 | TC-ADM-001, 003, 005 (E2E parts), 057 pass | To do | — |
| T-ADM-017 | UI: Admin console shell with side navigation (Users, Teams, Severity levels, Audit log, plus entries for On-call rotas, Services, Update cadences & templates, Data retention); "Admin" top-bar item for Admins only; 403 page for others — design.html Screens 2 and 8. | AC-03.3, AC-03.4 | T-ADM-010 | TC-ADM-035, 036 pass | To do | — |
| T-ADM-018 | UI: Users list and user form (add/edit/deactivate, validation errors) — design.html Screens 2 and 3. | AC-03.1 | T-ADM-012, T-ADM-017 | TC-ADM-026, 027, 028 (E2E) pass | To do | — |
| T-ADM-019 | UI: Teams list and team form — design.html Screen 4. | AC-03.2 | T-ADM-013, T-ADM-017 | TC-ADM-031 (E2E) passes | To do | — |
| T-ADM-020 | UI: Severity levels list and edit form — design.html Screen 5. | AC-04.1 | T-ADM-015, T-ADM-017 | TC-ADM-039 (E2E) passes | To do | — |
| T-ADM-021 | Provide severity description and example to the declare form (04-incident-management: declare form available) — design.html Screen 6 shows the expected rendering. | AC-04.2 | T-ADM-015 | TC-ADM-040 passes | To do | — |
| T-ADM-022 | Time-zone display helper used by all screens: show times in the user's zone with the zone label. | AC-03.1, FR-DOC-05 | T-ADM-011 | TC-ADM-030 passes | To do | — |
| T-ADM-023 | Apply MVP UX findings from ux-review.md: build the "Fixed in design" items as drawn (UX-ADM-02, UX-ADM-05) and resolve the Open ones (UX-ADM-01, UX-ADM-03, UX-ADM-04, UX-ADM-08). | NFR-08, NFR-09 | T-ADM-016 to T-ADM-021 | Built screens match design.html; each listed finding is checked off in ux-review.md | To do | — |
| T-ADM-024 | Security and accessibility pass on all Admin screens. | NFR-05, NFR-08, NFR-09 | T-ADM-016 to T-ADM-022 | TC-ADM-054, 055, 056, 057, 058, 059 pass | To do | — |
| T-ADM-025 | MVP module verification: run every P0 case; confirm no feature beyond Spec.md. | FR-ADM-01 to FR-ADM-04 | T-ADM-001 to T-ADM-024 except blocked tasks | All non-blocked P0 cases pass; blocked cases listed with their OP | To do | — |

## Phase v1 (P1)

| ID | Task | Traces to | Depends on | Verify | Status | Updated |
|---|---|---|---|---|---|---|
| T-ADM-026 | Write automated tests for P1 cases TC-ADM-043 to TC-ADM-053 (and TC-ADM-011). | AC-05.x, BR-3 | T-ADM-025 | Tests exist and fail for the right reason | To do | — |
| T-ADM-027 | Data model: AuditLog (actor, action, target, before, after, timestamp in UTC, optional incident link for purge). No update or delete path for users. | AC-05.1, AC-05.4, BR-3 | T-ADM-026 | Migration applies and re-runs cleanly; TC-ADM-048 (API part) passes | To do | — |
| T-ADM-028 | Audit write interface ("record audit entry") for modules 02, 03, 04, 05, 06, 07, 11; wire this module's own changes (users, roles, deactivation, teams, severity definitions). | AC-05.1, AC-05.2, §7 | T-ADM-027 | TC-ADM-043, 044 pass | To do | — |
| T-ADM-029 | Cross-module audit wiring check: rotas (06), services (03), templates and cadences (07), retention settings (11), API tokens (02), severity changes and requests (04). | AC-05.1, AC-05.2, AC-05.3 | T-ADM-028; those modules' audit calls available | TC-ADM-045, 046, 047 pass | To do | — |
| T-ADM-030 | Audit log read API with filters (actor, action, target, date range); Admin only. | AC-05.5, AC-03.4 | T-ADM-027 | TC-ADM-050, 052 (API parts) pass | To do | — |
| T-ADM-031 | Purge hooks for audit entries used by 11-data-retention (incident-tied entries with their incident; others at 90 days from writing). | BR-3, NFR-07 | T-ADM-027; 11-data-retention: purge job available | TC-ADM-049 passes | To do | — |
| T-ADM-032 | UI: Audit log screen with filters, empty state, times in viewer zone — design.html Screen 7. | AC-05.5 | T-ADM-030, T-ADM-017 | TC-ADM-050, 051, 053 pass | To do | — |
| T-ADM-033 | Apply open v1 UX findings from ux-review.md (UX-ADM-06, UX-ADM-07). | NFR-08, NFR-09 | T-ADM-032 | Findings marked Fixed; TC-ADM-058 still passes | To do | — |
| T-ADM-034 | v1 module verification: run every P0 and P1 case. | FR-ADM-01 to FR-ADM-05 | T-ADM-026 to T-ADM-033 | All non-blocked cases pass | To do | — |

## Phase Later (P2)

No P2 requirements in this module's Spec.md. No tasks.

## Build log

Written by the module build (module-builder skill). Newest last. Test totals are from Vitest JSON reports.

| Date | Task(s) | Result | Notes |
|---|---|---|---|
| 2026-12-22 | T-ADM-001 (backend part) | Tests written first | 6 backend test files, one test per TC (`backend/src/**/__tests__`). First run failed for the right reason: feature modules missing. |
| 2026-12-22 | T-ADM-002, T-ADM-003 | Done | Migrations `1766361600000-AccessAdministration` (idempotent DDL) and `1766361600001-SeedSeverityLevels` (inserts only when empty). Verify: re-run leaves schema unchanged; seed twice → exactly SEV1–SEV4; TC-ADM-013, TC-ADM-038 pass. |
| 2026-12-22 | T-ADM-004, T-ADM-006, T-ADM-008 | Done | OIDC (code + PKCE, form_post) and SAML (signed assertion) against the test SSO provider `backend/test-support/mock-idp.mts`; password fallback behind `PASSWORD_FALLBACK_ENABLED`; API gate + HTTPS enforcement. Verify: TC-ADM-001 (API part), 002, 003, 005, 006, 007, 010, 012, 029 pass. TC-ADM-011 waits for 02's webhook (P1). |
| 2026-12-22 | T-ADM-009 | Done | `backend/src/services/permissions.ts`. Verify: TC-ADM-014, 019, 020, 021, 022, 023, 025 pass. TC-019/020/022/023 are proven at the permission-check level (as Plan step 4 lists them); their HTTP part runs when 04 exists. TC-025 adapted to an Admin route (the add-note API is 05's). |
| 2026-12-22 | T-ADM-010 | Done | Every route declared through `defineRoute()` with an access rule; blanket Admin guard on `/api/admin/**`. Verify: TC-ADM-015, 024 pass. TC-ADM-016 (needs 04), 017, 018 (need 07) are written as skipped cross-module tests (Plan §6). |
| 2026-12-22 | T-ADM-011 | Done | `getCurrentUser(req)` in `backend/src/services/current-user.ts`, `GET /api/me`. TC-ADM-030 unit part is the frontend time helper (T-ADM-022). |
| 2026-12-22 | T-ADM-012, T-ADM-013, T-ADM-015 | Done | Users, teams, severity APIs under `/api`. Verify: TC-ADM-026, 027, 028, 029, 031, 032, 033, 037, 039, 041, 042, 054 (API parts) pass. |

## Change log

| Date | Change |
|---|---|
| 2026-12-22 | Created from Spec.md v1.0 |
