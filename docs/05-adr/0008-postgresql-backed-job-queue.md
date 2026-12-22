# ADR-0008: PostgreSQL-backed job queue (no Redis)

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| **Proposed** | 2026-12-22 | — | — |

## Context

Many features are asynchronous or time-based: notifications with retries (NFR-10/11), paging and escalation (FR-PPL-08), cadence reminders (FR-COM-04), overdue actions, on-call handoffs, pre-deletion warnings and the daily retention purge (FR-ADM-06). `requirement.md` §11 suggests "Redis-based or a managed queue". Notifications must go out within 30 s (NFR-02), and must survive restarts.

## Options considered

1. **BullMQ + Redis**: mature, fast; adds Redis to run, secure, back up and keep isolated (NFR-01).
2. **PostgreSQL-backed queue** (a library such as pg-boss, or a small in-house `jobs` table using `SELECT … FOR UPDATE SKIP LOCKED`): no new infrastructure; jobs can be enqueued **in the same transaction** as the change; supports delayed and cron jobs.
3. **Managed cloud queue** (SQS, Cloud Tasks): durable, but ties us to a provider before hosting is chosen (ADR-0014), and cannot join the DB transaction.

## Decision (proposed)

Use a **PostgreSQL-backed queue**, run by a separate **worker** process from the same `backend` package. Whether that is a library or a minimal in-house table is decided when the first job is built. Check the library with Context7 and record the choice here before accepting.

## Consequences

- One stateful system (PostgreSQL) to operate, back up and secure.
- Transactional enqueue: a notification job can't exist without its committed change, and vice versa.
- Throughput is far below PostgreSQL's limits at our scale (NFR-04).
- Queue tables also fall under retention: completed jobs for an incident are purged with it.

## To accept

Pick the implementation; show delayed jobs (cadence reminders), cron (daily purge), retries with backoff, and that two workers never run the same job.
