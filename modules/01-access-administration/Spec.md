# Module 01 — Access & Administration — Specification

| Field | Value |
|---|---|
| Module | `01-access-administration` |
| Source | requirement.md v1.1 — §3 (Administrator), §5.10 FR-ADM-01 to FR-ADM-05, §7, §8 (User, Team, AuditLog), NFR-05, NFR-07 |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Provide sign-in, role-based access control, and the administration console used to manage users, teams and severity definitions, plus the audit log of administrative and access changes. Every other module relies on this module for "who is the user and what may they do".

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-ADM-01 | Login with organization SSO (OIDC/SAML); email+password as fallback for small deployments. | P0 |
| FR-ADM-02 | Role-based access: **Admin** (configure the tool; only role that can change an incident's severity after declaration), **Responder** (can declare and work incidents, set initial severity, request severity changes), **Viewer** (read-only, can subscribe). | P0 |
| FR-ADM-03 | Admins manage users, teams, on-call rotas, services, severity definitions, update cadences and templates. | P0 |
| FR-ADM-04 | Configurable severity levels with descriptions and examples shown at declaration time. | P0 |
| FR-ADM-05 | Audit log of administrative and access changes, including every severity change and request. | P1 |

### 2.2 Out of scope (owned elsewhere)

- Rota management screens → `06-people-oncall`. Service management screens → `03-service-catalog`. Update cadences and templates → `07-communication`. This module provides the **Admin console shell and navigation** that those screens live under.
- Data retention settings and purge (FR-ADM-06 to FR-ADM-08) → `11-data-retention`.
- Enforcement of private-incident visibility (FR-INC-09) → `04-incident-management`, using the role checks provided here.
- Severity *changes on an incident* (FR-INC-11/12) → `04-incident-management`. This module only owns the severity *definitions*.

## 3. Actors and permissions

Global roles (FR-ADM-02). Every user has exactly one global role.

| Capability | Admin | Responder | Viewer |
|---|---|---|---|
| Sign in | ✔ | ✔ | ✔ |
| Read non-private incidents, status, services | ✔ | ✔ | ✔ |
| Declare and work incidents, set initial severity | ✔ (see §11 OP-2) | ✔ | ✘ (see §11 OP-1) |
| Request a severity change | ✔ | ✔ | ✘ |
| Change an incident's severity after declaration | ✔ | ✘ | ✘ |
| Manage own subscriptions | ✔ | ✔ | ✔ |
| Manage users, teams, severity definitions | ✔ | ✘ | ✘ |
| Manage rotas, services, cadences, templates (screens in other modules) | ✔ | ✘ | ✘ |
| View audit log | ✔ | ✘ | ✘ |

## 4. Functional requirements and acceptance criteria

### FR-ADM-01 — Sign-in (P0)
- AC-01.1 Users sign in through the organization's SSO provider using OIDC or SAML.
- AC-01.2 When email+password fallback is enabled by configuration, users can sign in with email and password instead.
- AC-01.3 Unauthenticated requests to any page or API (other than sign-in and inbound webhooks authenticated separately — see `02-notifications-integrations`) are rejected / redirected to sign-in.
- AC-01.4 All traffic is over TLS (NFR-05).

### FR-ADM-02 — Role-based access (P0)
- AC-02.1 Each user has one global role: Admin, Responder or Viewer.
- AC-02.2 Permissions in §3 are enforced **server-side** on every request; the UI hides or disables controls the user cannot use, but hiding is never the only protection.
- AC-02.3 A Viewer cannot edit anything except their own subscriptions (US-2).
- AC-02.4 An attempt to change an incident's severity by a non-Admin returns HTTP 403 (US-1a).
- AC-02.5 Role changes take effect on the user's next request.

### FR-ADM-03 — Administration (P0)
- AC-03.1 Admins can create, edit and deactivate users, and set each user's global role and time zone (User fields per §8: id, name, email, timezone, global role, teams).
- AC-03.2 Admins can create, edit and delete teams with: name, members, lead, Slack channel, email list (§8 Team).
- AC-03.3 The Admin console provides navigation entries for Users, Teams, Severity levels, Audit log (this module) and for On-call rotas, Services, Update cadences & templates, Data retention (screens owned by other modules).
- AC-03.4 Non-Admins cannot reach Admin console pages or their APIs (403).

### FR-ADM-04 — Severity definitions (P0)
- AC-04.1 Severity levels are configurable. Defaults are the four levels in requirement.md §7 (SEV1–SEV4) with their definition, example, paging rule, update cadence and postmortem requirement.
- AC-04.2 Each level's description and example are shown on the declare-incident form when choosing severity (consumed by `04-incident-management`).
- AC-04.3 Paging rule, update cadence and postmortem-required flag per level are readable by `06-people-oncall`, `07-communication` and `09-postmortem`.

### FR-ADM-05 — Audit log (P1)
- AC-05.1 Every administrative change (users, roles, teams, severity definitions, rotas, services, templates, cadences, retention settings) writes an audit entry with actor, action, target, before, after, timestamp (§8 AuditLog).
- AC-05.2 Access changes (role changes, user deactivation, API token creation/revocation) are audited.
- AC-05.3 Every severity change and every severity change request (created, approved, rejected) is audited.
- AC-05.4 Audit entries cannot be edited or deleted by any user; only the retention purge (`11-data-retention`) removes them.
- AC-05.5 Admins can view and filter the audit log by actor, action, target and date range.

## 5. Business rules

- BR-1 Exactly three global roles exist; incident roles (IC, Comms Lead, Scribe, SME) are separate and owned by `06-people-oncall`.
- BR-2 Server-side authorization is mandatory for every endpoint (NFR-05).
- BR-3 Administrative audit entries not tied to an incident are kept 90 days from when written; audit entries tied to an incident are deleted with that incident (NFR-07). Purge is done by `11-data-retention`.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| User | Owned | id, name, email, timezone, global role, teams |
| Team | Owned | id, name, members, lead, Slack channel, email list |
| AuditLog | Owned | actor, action, target, before, after, timestamp |
| Severity definition (config, §7) | Owned | level, definition, example, paging rule, update cadence, postmortem required |

## 7. Interfaces with other modules

| Provides | Used by |
|---|---|
| Current user identity, global role, time zone | All modules |
| Permission check ("can user X do Y") | All modules |
| Teams and team membership | 03, 06, 08, 10 |
| Severity definitions | 04, 06, 07, 09 |
| Audit write ("record audit entry") | 04, 06, 03, 07, 02, 11 |

## 8. Non-functional requirements that apply

- NFR-05 Security: TLS, encryption at rest, SSO, RBAC, OWASP Top 10.
- NFR-07 Retention of audit entries (see BR-3).
- NFR-08 Usability, NFR-09 Accessibility (WCAG 2.1 AA) for all Admin screens.

## 9. Related user stories

- US-1a (non-Admin severity change → 403), US-2 (Viewers read-only except subscriptions).

## 10. Dependencies

- External: organization SSO provider (§14); email service only if password reset is needed for the fallback login.
- Internal: none — this is the foundation module.

## 11. Open points (not decided in requirement.md — confirm before implementing)

- **OP-1** FR-INC-01 says "any authenticated user can declare an incident", while FR-ADM-02 makes Viewers read-only. Which wins for Viewers? Until confirmed, follow FR-ADM-02 (Viewers cannot declare), as it is the more specific rule.
- **OP-2** requirement.md does not say whether Admins also have every Responder capability. This spec assumes yes.
- **OP-3** Mapping of SSO groups to global roles, and the default role for a first-time SSO user, are not specified.
- **OP-4** Password rules and reset flow for the email+password fallback are not specified.
- **OP-5** Whether deleting a team is allowed while it owns services or rotas is not specified.
