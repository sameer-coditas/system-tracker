# ADR-0004: PostgreSQL with TypeORM (not MongoDB)

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Project owner | — |

## Context

The scaffold brief said "MERN stack" (which implies MongoDB) but also "TypeORM". The domain is strongly relational: incidents ↔ services ↔ teams ↔ rotas ↔ users, roles, action items, postmortems. It needs transactions (timeline + change together), full-text search (FR-RPT-02), and cascade deletion for retention (FR-ADM-06). `requirement.md` §11 suggests PostgreSQL. TypeORM's MongoDB support is limited (no relations, no migrations).

## Options considered

1. **MongoDB + TypeORM**: matches "MERN" literally; weak relations, no migrations in TypeORM.
2. **MongoDB + Mongoose**: idiomatic Mongo; drops TypeORM and relational integrity.
3. **PostgreSQL + TypeORM**: relational integrity, transactions, FTS, `ON DELETE CASCADE`, migrations.

## Decision

**PostgreSQL** via the `pg` driver, with **TypeORM** entities and migrations. The project owner chose this during scaffolding.

## Consequences

- The stack is "PERN" in practice; docs say Node/Express/PostgreSQL/React, not MERN.
- Schema changes only through migrations; `synchronize` is off outside tests.
- Full-text search with `tsvector` + GIN; no separate search engine for v1.
- PostgreSQL can also host the job queue and real-time notifications (ADR-0007, ADR-0008), which keeps the infrastructure small.
