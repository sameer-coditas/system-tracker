# 05 — Architecture Decision Records

An ADR records one significant decision: its context, the options considered, what we chose and what follows from it. ADRs are **immutable once Accepted**. To change a decision, write a new ADR that supersedes the old one, and set the old one's status to `Superseded by ADR-NNNN`.

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted | 2026-12-22 |
| [0002](0002-monorepo-with-npm-workspaces.md) | Monorepo with npm workspaces | Accepted | 2026-12-22 |
| [0003](0003-node-express-typescript-backend.md) | Node.js + Express 5 + TypeScript backend | Accepted | 2026-12-22 |
| [0004](0004-postgresql-with-typeorm.md) | PostgreSQL with TypeORM (not MongoDB) | Accepted | 2026-12-22 |
| [0005](0005-react-vite-tailwind-shadcn-frontend.md) | React + Vite + Tailwind + shadcn frontend, no Redux for now | Accepted | 2026-12-22 |
| [0006](0006-layered-modular-monolith.md) | Layered modular monolith | Accepted | 2026-12-22 |
| [0007](0007-realtime-with-server-sent-events.md) | Real-time updates with Server-Sent Events | Proposed | 2026-12-22 |
| [0008](0008-postgresql-backed-job-queue.md) | PostgreSQL-backed job queue (no Redis) | Proposed | 2026-12-22 |
| [0009](0009-transactional-outbox-for-domain-events.md) | Transactional outbox for domain events | Accepted | 2026-12-22 |
| [0010](0010-sso-and-server-side-sessions.md) | SSO (OIDC/SAML) with server-side sessions | Accepted | 2026-12-22 |
| [0011](0011-testing-stack.md) | Vitest, Supertest, Testing Library, Playwright + axe | Accepted | 2026-12-22 |
| [0012](0012-typescript-7-and-commonjs-backend.md) | TypeScript 7; CommonJS backend | Accepted | 2026-12-22 |
| [0013](0013-object-storage-for-attachments.md) | S3-compatible object storage for attachments and exports | Proposed | 2026-12-22 |
| [0014](0014-isolated-containerised-hosting.md) | Containerised hosting isolated from tracked systems | Proposed | 2026-12-22 |

**Accepted** records a decision already made in the repo scaffold or the module plans. **Proposed** is a recommendation waiting for the team's decision; docs that depend on it say so.

## Statuses

`Proposed` → `Accepted` | `Rejected`; later `Deprecated` or `Superseded by ADR-NNNN`.

## When to write one

- A choice of framework, library or service that shapes the system (not a small utility).
- A change to data flow, persistence, security model, deployment or a cross-module convention.
- Reversing or bending a rule in [02-architecture](../02-architecture/README.md) or [04-engineering](../04-engineering/README.md).

## How

1. Copy the template below to `NNNN-short-title.md` (next number, kebab-case).
2. Status `Proposed`. Open a `docs/adr-NNNN-…` PR; reviewers: tech lead + one engineer.
3. On merge, set status `Accepted` (or `Rejected`, and keep the file) and add it to the index.

## Template

```markdown
# ADR-NNNN: <Title>

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Proposed | YYYY-MM-DD | <names/roles> | — |

## Context
What problem or force makes a decision necessary? Cite requirement IDs.

## Options considered
1. **Option A** — pros / cons
2. **Option B** — pros / cons

## Decision
We will …

## Consequences
- Positive …
- Negative / trade-offs …
- Follow-up work …
```
