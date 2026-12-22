# ADR-0010: SSO (OIDC/SAML) with server-side sessions

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

FR-ADM-01 requires organisation SSO (OIDC or SAML) with email + password as a fallback for small deployments. NFR-05 requires TLS, RBAC and revocable access. The backend already depends on `openid-client`, `@node-saml/node-saml`, `cookie-parser` and `helmet`, and `backend/.env.example` defines `SSO_PROTOCOL`, OIDC/SAML keys, `SESSION_SECRET`, `SESSION_TTL_HOURS`, `PASSWORD_FALLBACK_ENABLED` and `ENFORCE_HTTPS`.

## Options considered

1. **Stateless JWT in browser storage**: no server lookup, but hard to revoke and exposed to XSS.
2. **JWT in an HttpOnly cookie**: safer storage, still hard to revoke before expiry.
3. **Server-side session, opaque id in an HttpOnly cookie**: revocable at once (role change, user disabled), small cookie, one DB lookup per request.

## Decision

- SSO via **openid-client** (OIDC) or **@node-saml/node-saml** (SAML), chosen per deployment by `SSO_PROTOCOL`; password login only when `PASSWORD_FALLBACK_ENABLED=true`.
- After login, a **server-side session** stored in PostgreSQL; the browser holds an opaque id in an `HttpOnly; Secure; SameSite=Lax` cookie with a `SESSION_TTL_HOURS` lifetime. A short-lived signed cookie (`SESSION_SECRET`) carries SSO transaction state (state/nonce/relay) during login.
- HTTPS enforced unless `ENFORCE_HTTPS=false` (local only).
- API clients (v1) use separate scoped, revocable bearer tokens (FR-INT-03).

## Consequences

- Disabling a user or changing their role takes effect on their next request.
- CSRF protection is needed on cookie-authenticated state-changing routes.
- Sessions are an extra table to clean up (expired rows), and they count as records not tied to an incident under NFR-07.
