# Coding Standards

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

These standards apply to `frontend/` and `backend/`. Tooling enforces what it can; reviewers check the rest. Architecture context: [02-architecture](../02-architecture/README.md).

## 1. TypeScript (both workspaces)

| Rule | Detail |
|---|---|
| Strict mode | `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` stay on |
| No `any` | Use `unknown` and narrow. A justified exception needs a comment |
| No non-null `!` | Except where TypeORM requires it on entity properties |
| Types over interfaces for unions/DTOs | `type IncidentStatus = 'investigating' \| …`; interfaces fine for object shapes that get extended |
| String unions over TS `enum` | Simpler output; mirror DB enums |
| Explicit return types | On exported functions and service methods |
| Immutability | `const` by default; `readonly` on DTO fields |
| Errors | Throw typed errors (`NotFoundError`, `ForbiddenError`, `ConflictError`, `ValidationError`); never throw strings |
| Async | `async`/`await`; no floating promises; no `.then` chains in new code |
| Imports | Absolute `@/…` in frontend; relative within a backend module; no circular imports |
| Comments | Explain *why*, not *what*. `// ASSUMPTION (…)`, `// STUB (…)`, `// TODO(T-XXX-nnn)` are the only tagged forms |

## 2. Naming

| Thing | Convention | Example |
|---|---|---|
| Files (backend) | `kebab-case.<role>.ts` | `incident.service.ts`, `severity-request.entity.ts` |
| Files (React components) | `PascalCase.tsx` | `IncidentHeader.tsx` |
| Hooks | `useXxx` in `hooks.ts` or `useXxx.ts` | `useIncident` |
| Classes, types, components | `PascalCase` | `IncidentService`, `IncidentDto` |
| Functions, variables | `camelCase` | `declareIncident` |
| Constants | `SCREAMING_SNAKE_CASE` | `DEFAULT_REOPEN_WINDOW_HOURS` |
| DB tables / columns | `snake_case`, tables plural | `timeline_entries.event_time` |
| API paths | `kebab-case`, plural nouns | `/api/v1/action-items` |
| JSON fields | `camelCase` | `nextUpdateDue` |
| Events | `entity.past_tense` | `incident.status_changed` |
| Env vars | `SCREAMING_SNAKE_CASE` | `SESSION_TTL_HOURS` |

Domain words follow `requirement.md` §4 exactly: *incident, severity, status, service, role, timeline, update, action item, postmortem*. Don't invent synonyms ("ticket", "outage", "task" for action item).

## 3. Backend

- **Layering:** routes → middlewares → controllers → services → repositories/entities. Controllers have no business rules; services have no `req`/`res`.
- **Validation:** at the API edge for every body, query and param; reject unknown fields.
- **Authorisation:** route-level role check plus data-level check in the service. A test proves the 403.
- **Transactions:** one per service command; timeline entry and outbox event in the same transaction.
- **Queries:** load relations explicitly; no N+1. Lists are paginated. Add an index with any new filter/sort.
- **Migrations:** generated or hand-written, reviewed like code; never `synchronize` outside tests.
- **Time:** `timestamptz`, UTC, ISO 8601 in JSON. Never `new Date()` inside domain logic; inject a clock so tests can control time.
- **Config:** only through `config/env.ts`; never `process.env` elsewhere.
- **Logging:** structured; never log secrets, tokens, passwords, full webhook payloads or private incident content.
- **Jobs:** idempotent, keyed by event/job id; safe to run twice.
- **HTTP status codes and messages:** exactly as the module `test-cases.md` expects.

## 4. Frontend

- Function components and hooks only. One component per file; keep files under ~200 lines, split otherwise.
- **All HTTP goes through `lib/api-client.ts`**, never `fetch` in components.
- Use shadcn components from `@/components/ui`; add missing ones with the shadcn CLI. Use `components/common` for severity, status, time and user display.
- Styling with Tailwind utilities and theme tokens; **no hex colours in components**; `cn()` for conditional classes; `cva` for variants.
- Every data view handles loading, empty, error and forbidden.
- Accessibility: semantic HTML first; labels on all inputs; no click handlers on non-interactive elements; colour never the only signal.
- No `useEffect` for derived state; compute it during render. Effects are for synchronising with the outside (SSE, timers).
- Keep server data in the data layer, not copied into local state.
- Lists use stable keys (ids, never indexes).

## 5. Database

- UUID primary keys; human keys (`INC-…`) are unique columns, never the PK.
- Foreign keys always declared; incident-owned rows `ON DELETE CASCADE` (retention).
- `NOT NULL` by default; nullable only when the domain says "optional".
- Append-only tables (`timeline_entries`, `audit_logs`) have no update/delete code paths, except the documented Admin hide flag and the retention purge.

## 6. Testing

| Rule | Detail |
|---|---|
| One test per test case | Title starts with the TC ID: `it('TC-INC-012 — Viewer cannot declare (403)', …)` |
| Blocked cases | `it.skip('TC-RET-007 — [PD-4] …')` |
| Location | `__tests__/` next to the code |
| Levels | Unit for rules; integration (Supertest + real PostgreSQL) for API, permissions and transactions; component tests for screens; Playwright for journeys |
| Data | Fixtures from the module's `test-cases.md` §2, shared per workspace |
| Determinism | Fake clock for time rules (cadence, reopen window, 90-day purge); no sleeps |
| Expected values | Copied exactly from the TC (status codes, labels, messages) |
| Don't mock what you own at integration level | Real DB, real middleware; mock only email/Slack/SSO providers |

## 7. Security

- Follow OWASP Top 10 (NFR-05). Parameterised queries only (TypeORM does this; never string-build SQL).
- Cookies `HttpOnly; Secure; SameSite=Lax`; CSRF protection on cookie-authenticated state-changing routes.
- Verify signatures on Slack requests and webhook secrets on alert sources.
- Uploaded files: size and type limits, stored in object storage, served with `Content-Disposition` and never executed.
- Private incidents filtered in queries, real-time fan-out, search, exports and notifications.
- Dependencies: `npm audit` high/critical must be zero to merge; new runtime dependencies need a line in the PR on why (and an ADR if architectural).

## 8. Formatting and lint

- Frontend: `oxlint` (`npm run lint`). Backend linter and a shared formatter are not set up yet (Phase 0). Until they are, match the style of the surrounding code: 2-space indent, single quotes in frontend, semicolons in backend as already present.
- No lint rule disabled inline without a comment saying why.
