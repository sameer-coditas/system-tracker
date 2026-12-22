# System Architecture

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §10, §11; ADRs 0002–0014 |

## 1. Context

```
                    ┌──────────────────────────┐
  Responders, IC,   │                          │   Alerts (webhook, v1)
  Comms, Admins,  ──▶      System Tracker      ◀── Alertmanager, Datadog,
  Stakeholders      │   (internal web app)     │   Grafana, CloudWatch
  (browser,         │                          │
   desktop/mobile)  └──┬──────┬──────┬──────┬──┘
                       │      │      │      │
                SSO ◀──┘      │      │      └──▶ Jira (P2)
           (OIDC / SAML)      │      │           Outbound webhooks (P2)
                     Email ◀──┘      └──▶ Slack (v1): DMs, channels,
                  (SMTP / API)            /incident, interactive acks
```

System Tracker sits **apart from the production systems it tracks** (NFR-01). It depends on an SSO provider and an email service from the MVP, and on Slack from v1.

## 2. Containers

```
┌──────────────────────── Browser ────────────────────────┐
│  React SPA (Vite build, static assets)                  │
│   • REST calls (JSON, cookie session)                   │
│   • Real-time stream (SSE — ADR-0007, proposed)         │
└───────────────┬─────────────────────────────────────────┘
                │ HTTPS
┌───────────────▼─────────────────────────────────────────┐
│  Reverse proxy / load balancer (TLS termination)        │
│   • serves SPA static files  • /api → API instances     │
└───────────────┬─────────────────────────────────────────┘
                │
┌───────────────▼──────────────┐   ┌──────────────────────────────┐
│  API (Node 24 + Express 5)   │   │  Worker (same codebase,      │
│   • REST /api/v1/*           │   │  separate process)           │
│   • SSE /api/v1/stream       │   │   • outbox publisher         │
│   • inbound webhooks         │   │   • notifications + retries  │
│   • Slack endpoints (v1)     │   │   • cadence reminders,       │
│   • writes domain events to  │   │     escalation, handoffs     │
│     the outbox in the same   │   │   • daily retention purge    │
│     transaction              │   │   • exports (MD / PDF / CSV) │
└───────┬───────────────┬──────┘   └──────┬───────────────┬───────┘
        │               │                 │               │
┌───────▼───────────────▼─────────────────▼──┐   ┌────────▼────────┐
│  PostgreSQL                                 │   │ Object storage  │
│   • relational data (TypeORM entities)      │   │ (S3-compatible, │
│   • full-text search (tsvector)             │   │  ADR-0013)      │
│   • event outbox + job queue (ADR-0008/9)   │   │  attachments,   │
│   • LISTEN/NOTIFY for real-time fan-out     │   │  export files   │
└─────────────────────────────────────────────┘   └─────────────────┘
```

| Container | Tech | Responsibility | Scales by |
|---|---|---|---|
| SPA | React 19, TypeScript, Vite, Tailwind, shadcn | All UI; no business rules beyond display | CDN / static hosting |
| API | Node 24, Express 5, TypeORM | Auth, permissions, validation, domain rules, persistence, real-time stream | Horizontal (stateless; sessions in DB) |
| Worker | Same `backend` package, separate entry point | Everything asynchronous or scheduled | Horizontal (queue locks avoid double work) |
| PostgreSQL | PostgreSQL | Source of truth, search, queue, outbox | Vertical first; read replica if reports need it |
| Object storage | S3-compatible | Attachment and export blobs | Managed |

Today the `backend` workspace has one entry point (`src/index.ts`). The worker entry point is added when the first background job is built. See [backend-architecture.md](backend-architecture.md) §6.

## 3. Key flows

### 3.1 Declare an incident (US-1, NFR-02)

```
Browser ──POST /api/v1/incidents──▶ API
                                    ├─ authn (session) + authz (Responder/Admin)
                                    ├─ validate (title, severity)
                                    ├─ BEGIN
                                    │   insert Incident (INC-YYYY-NNNN), IncidentRole(IC = declarer)
                                    │   insert TimelineEntry (system: declared)
                                    │   insert Outbox(incident.declared)
                                    ├─ COMMIT  → 201 in < 1 s p95
                                    └─ NOTIFY  → SSE to home/list viewers (< 2 s)
Worker ◀── outbox ── incident.declared
   ├─ 06: resolve primary on-call per affected service from rota
   └─ 02: send in-app + email (+ Slack DM in v1) within 30 s, retry on failure
```

### 3.2 Live updates (NFR-03, NFR-04)

1. A write commits, including an outbox row.
2. The API process that made the write issues `NOTIFY` with the incident id and event type.
3. Every API instance `LISTEN`s and pushes the event to the SSE connections allowed to see that incident (private incidents are filtered server-side).
4. The client invalidates or patches its cached data for that incident.

### 3.3 Notifications and degraded mode (NFR-10, NFR-11)

Notifications are jobs. Each channel (in-app, email, Slack) is attempted on its own. In-app delivery is a DB insert, so it always succeeds when the DB is up. Email and Slack failures are logged, retried with backoff, and raise a delivery-health flag that the SPA shows as a banner.

### 3.4 Retention purge (FR-ADM-06, NFR-07)

A daily scheduled job selects incidents whose `delete_after` has passed and deletes each incident and all related rows (timeline, updates, actions, attachments, postmortem, notifications, incident audit entries) in one transaction per incident. It deletes their object-storage blobs after the commit. Purge timing (day 83 vs 90) follows PD-4 interim handling.

## 4. Deployment

| Environment | Purpose | Data |
|---|---|---|
| Local | Development (`npm run dev:frontend`, `npm run dev:backend`) | Local PostgreSQL; `.env` from `backend/.env.example` |
| CI | Build, lint, unit + integration tests (`TEST_DATABASE_URL`), E2E | Throwaway PostgreSQL |
| Staging | Release candidate verification, game days | Synthetic data only |
| Production | Live | Real data, 90-day retention, 7-day backups |

- Containerised (one image for API + worker, one static bundle for the SPA).
- **Hosted on infrastructure separate from the production systems it tracks** (separate account/region), per NFR-01. The provider is not chosen yet: ADR-0014 (Proposed).
- Config only through environment variables; secrets from the platform's secret store, never committed.

## 5. How the NFRs are met

| NFR | Approach |
|---|---|
| NFR-01 Availability 99.9 %, isolated hosting | ≥ 2 API instances behind LB, managed PostgreSQL with HA, separate infra (ADR-0014) |
| NFR-02 Performance | Indexed queries per screen, no N+1 (explicit TypeORM relations), declare path does no network calls before commit |
| NFR-03 Real-time ≤ 2 s | SSE + PostgreSQL LISTEN/NOTIFY (ADR-0007) |
| NFR-04 1,000 users, 50 incidents, 200 viewers/incident | SSE is one long-lived HTTP connection per tab; fan-out in-process per instance |
| NFR-05 Security | TLS, encryption at rest (managed DB + bucket), SSO, RBAC + private-incident checks in API middleware/services, scoped revocable API tokens, helmet, OWASP Top 10 |
| NFR-06 Integrity | Append-only timeline (no UPDATE/DELETE path except Admin hide), audit log, daily backups, PITR for RPO ≤ 1 h, RTO ≤ 4 h runbook |
| NFR-07 Retention | `delete_after` column, daily purge job, backups kept 7 days, logs 90 days |
| NFR-08 Usability / mobile | Responsive SPA, ≤ 3 clicks for core flows |
| NFR-09 Accessibility | Radix primitives, WCAG 2.1 AA, severity/status icon + text, axe in E2E |
| NFR-10 Observability | Structured JSON logs, `/healthz` and `/readyz`, metrics endpoint, delivery failures logged and retried |
| NFR-11 Degraded mode | Channels independent, in-app always written, queue retries, UI banner |

## 6. Cross-cutting concerns

| Concern | Rule |
|---|---|
| Time | Store UTC (`timestamptz`); display in the user's time zone with the zone shown (FR-DOC-05) |
| IDs | UUID primary keys; human key `INC-YYYY-NNNN` for incidents (FR-INC-02) |
| API versioning | `/api/v1`; breaking changes need a new version |
| Errors | One JSON error shape (see backend §5.3) |
| Auditing | Admin, access and severity changes write `AuditLog` (P1, PD-3) |
| Privacy | Private incidents are filtered in every query and every event fan-out, not only in the UI |
