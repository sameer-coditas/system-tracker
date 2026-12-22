# Backend Architecture

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `backend/` scaffold, `requirement.md` §8, §10, module `Plan.md` §4, ADRs |

## 1. Stack

| Concern | Choice | Notes |
|---|---|---|
| Runtime | Node.js 24 (`.nvmrc`) | Root `engines: node >= 24` |
| Language | TypeScript 7, `strict` | CommonJS output (ADR-0012); decorator metadata on for TypeORM |
| HTTP | Express 5 | Async errors propagate to the error middleware natively |
| ORM | TypeORM | Entities with decorators; **migrations only**, never `synchronize` outside tests |
| Database | PostgreSQL (`pg` driver) | `timestamptz` everywhere; full-text search with `tsvector` |
| Security headers | helmet | |
| Cookies | cookie-parser | Session and SSO transaction cookies |
| SSO | openid-client (OIDC), @node-saml/node-saml (SAML) | `SSO_PROTOCOL=oidc \| saml` |
| Tests | Vitest, Supertest | Integration tests against a real PostgreSQL (`TEST_DATABASE_URL`) |
| Dev loop | `tsc --watch` + `node --watch --env-file-if-exists=.env` | No nodemon/ts-node/dotenv |

Libraries not yet chosen (decide by ADR before adding): request validation, logging, job queue (ADR-0008), object storage SDK (ADR-0013), email transport, PDF rendering.

## 2. Folder layout

The scaffold uses folders by layer. Inside each layer, files are named by module so a module's code can be found with one search.

```
backend/
├── src/
│   ├── index.ts              API entry: build app, connect DataSource, listen
│   ├── app.ts                createApp(): middleware chain + routes (no listen; used by tests)
│   ├── worker.ts             Worker entry (added with the first job)
│   ├── config/               env parsing + DataSource
│   │   ├── env.ts            read and validate process.env once; export typed config
│   │   └── data-source.ts    TypeORM DataSource (entities, migrations, no synchronize)
│   ├── entities/             TypeORM entities          incident.entity.ts, timeline-entry.entity.ts …
│   ├── migrations/           TypeORM migrations        <timestamp>-<what>.ts
│   ├── routes/               Express routers           incident.routes.ts → mounted at /api/v1/incidents
│   ├── controllers/          HTTP ↔ service mapping    incident.controller.ts
│   ├── services/             domain rules              incident.service.ts, severity.service.ts
│   ├── middlewares/          authn, authz, validation, errors, request-id
│   ├── jobs/                 job handlers (worker)     retention-purge.job.ts
│   ├── events/               outbox write + publisher, event type definitions
│   ├── realtime/             SSE hub (LISTEN/NOTIFY → connections)
│   ├── integrations/         email, slack, webhooks, sso adapters
│   └── **/__tests__/         unit + integration tests next to the code they test
├── .env.example              every config key, no secrets
└── tsconfig.json
```

`config/`, `entities/`, `migrations/`, `routes/`, `controllers/`, `services/` and `middlewares/` exist in the scaffold. The other folders are created when first needed.

## 3. Layers and rules

```
HTTP request
   │
   ▼
routes/        path + method → middleware chain → controller   (no logic)
   │
middlewares/   requestId → helmet → cookies → session(authn) → requirePermission(authz) → validate(body/query)
   │
controllers/   parse validated input, call ONE service method, map result → status + JSON   (no SQL, no rules)
   │
services/      business rules, transactions, permission checks that need data (private incident, own item)
   │           write timeline + outbox in the SAME transaction as the change
   ▼
entities/ + TypeORM repositories ── PostgreSQL
```

| Rule | Why |
|---|---|
| Controllers never touch repositories | Rules live in one place; services are unit-testable |
| A service method that changes data runs in one transaction, including its timeline entry and outbox event | Timeline is complete and events are never lost (ADR-0009) |
| Services call other modules' **services**, not their repositories | Keeps module boundaries; module `Spec.md` §7 lists the allowed interfaces |
| No `synchronize: true` outside tests; schema changes only via migrations | Safe, reviewable, reversible production changes |
| Every time is `timestamptz` in UTC | FR-DOC-05 |
| No `any`; DTO types for every request and response | Type safety across the API edge |

## 4. Data model

The logical model is `requirement.md` §8. Each module's `Plan.md` §4.1 refines its entities (fields, constraints, indexes). Conventions:

| Convention | Rule |
|---|---|
| Table names | `snake_case`, plural (`incidents`, `timeline_entries`) |
| Column names | `snake_case`; entity properties `camelCase` (naming strategy maps them) |
| Primary key | `uuid` (`gen_random_uuid()`) |
| Human key | `incidents.display_key` unique, `INC-YYYY-NNNN`, from a per-year sequence row |
| Audit columns | `created_at`, `updated_at` (`timestamptz`); `created_by` where the actor matters |
| Enums | PostgreSQL enums or check constraints; TypeScript string unions mirror them |
| Append-only tables | `timeline_entries`, `audit_logs`: the app has no update/delete path, except Admin "hide" (a flag) and the retention purge |
| Retention | `incidents.delete_after` set on Closed/Cancelled, cleared on reopen; every incident-owned table has `ON DELETE CASCADE` to `incidents` |
| Search | Generated `tsvector` column + GIN index on incidents (title, description) and timeline body |

## 5. API

### 5.1 Style

- REST, JSON, base path **`/api/v1`**.
- Resources by noun; state changes that aren't plain field edits are sub-resources: `POST /incidents/{key}/transitions`, `POST /incidents/{key}/severity-requests/{id}/approve`.
- Incidents are addressed by `display_key` (`INC-2026-0042`) in URLs.
- Lists: `?limit=&cursor=` (cursor pagination), filters as query params, `sort=`.
- The full endpoint list for each module is in its `Plan.md` §4.3.

### 5.2 Authentication and authorisation

| Caller | Mechanism |
|---|---|
| Browser | SSO (OIDC or SAML) or email + password fallback → server-side session, `HttpOnly; Secure; SameSite=Lax` cookie, TTL `SESSION_TTL_HOURS` |
| API client (v1) | Bearer API token, scoped and revocable (FR-INT-03, NFR-05); scopes TBD (KI-INT-2) |
| Monitoring tools (v1) | Per-source webhook secret |
| Slack (v1) | Slack request signature verification |

Authorisation is two-step:
1. **Route level:** `requirePermission('incident:declare')` checks the global role (Admin / Responder / Viewer, FR-ADM-02).
2. **Data level, in the service:** private-incident membership, "own item" rules, Admin-only severity. Fails with 403.

HTTPS is enforced (`ENFORCE_HTTPS`); behind a TLS-terminating proxy, `TRUST_PROXY=true`.

### 5.3 Errors

One shape for every error:

```json
{ "error": { "code": "SEVERITY_CHANGE_FORBIDDEN", "message": "Only an Admin can change severity.", "details": [], "requestId": "…" } }
```

| Status | When |
|---|---|
| 400 | Validation failed (`details` lists fields) |
| 401 | Not signed in / bad token |
| 403 | Signed in but not allowed (role, private incident) |
| 404 | Not found, or private and the caller may not know it exists (choose per module Spec) |
| 409 | Invalid lifecycle transition, version conflict, duplicate |
| 422 | Well-formed but breaks a business rule (e.g., close gate) |
| 500 | Unexpected; logged with `requestId`, no internals in the message |

## 6. Events, jobs and real-time

### 6.1 Domain events (transactional outbox, ADR-0009)

A service that changes state inserts an `outbox` row (`id`, `type`, `incident_id`, `payload`, `created_at`, `published_at`) in the same transaction. Event names are `<entity>.<past-tense>`: `incident.declared`, `incident.status_changed`, `severity_request.created`, `action_item.assigned`.

### 6.2 Worker and jobs (ADR-0008, proposed: PostgreSQL-backed queue)

| Job | Trigger | Owner module |
|---|---|---|
| Publish outbox → consumers | Continuous | 04 (infra) |
| Send notification (per channel, retried with backoff) | Event | 02 |
| Page on-call / escalate primary → secondary → lead | Event + timer | 06 |
| Update-due reminder | Timer per incident | 07 |
| Overdue action item | Timer | 08 |
| Pre-deletion warning (14 days) | Daily | 11 |
| Retention purge | Daily | 11 |
| Export MD/PDF/CSV | On request | 05, 10 |

All handlers are **idempotent**: keyed by event/job id, safe to retry.

### 6.3 Real-time (ADR-0007, proposed: SSE)

- `GET /api/v1/stream?incident=INC-…` or `?scope=home` opens an SSE stream.
- After commit, the API `NOTIFY`s `incident_events` with `{incidentId, type}`. Each instance `LISTEN`s and forwards to subscribed connections **after re-checking access** (private incidents).
- Events carry ids and types, not full data. The client refetches what changed, so permission rules are applied once, in the REST layer.

## 7. Configuration

- All config is from environment variables, parsed and validated once in `config/env.ts`. The process refuses to start when a required key is missing.
- `backend/.env.example` lists every key with a comment. Add a key there in the same PR that reads it.
- Local `.env` is loaded by `node --env-file-if-exists=.env`. `.env*` is git-ignored (except `.env.example`).

## 8. Observability

| Signal | Implementation |
|---|---|
| Logs | Structured JSON to stdout; every line has `requestId`, `userId` (when known), `module`; no secrets or full payloads |
| Health | `GET /healthz` (process up), `GET /readyz` (DB reachable, migrations current) |
| Metrics | Request latency/count by route, job latency/failures, notification delivery success by channel, SSE connections |
| Delivery failures | Logged with channel + reason, retried, surfaced as degraded-mode flag (NFR-10/11) |

## 9. Testing

| Level | Tool | Location | DB |
|---|---|---|---|
| Unit (services, rules) | Vitest | `src/**/__tests__/*.test.ts` | Repositories mocked |
| Integration (HTTP) | Vitest + Supertest against `createApp()` | same | Real PostgreSQL via `TEST_DATABASE_URL`, migrated and wiped by the tests |
| E2E | Playwright (+ axe) from repo root | `e2e/` | Staging-like stack |

Test titles start with the test case ID from the module's `test-cases.md` (`TC-INC-012 — …`). See [../04-engineering/coding-standards.md](../04-engineering/coding-standards.md).
