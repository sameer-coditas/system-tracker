# ADR-0009: Transactional outbox for domain events

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

An incident change fans out to several modules: the timeline (05), paging (06), cadence (07), service status (03), dashboards (10), retention (11), real-time viewers and notifications (02). If the change commits but the event is lost (crash between commit and publish), pages don't go out and the record is incomplete. The module `Plan.md` files (e.g., 04 §4.1, §4.4) already specify an **event outbox**.

## Options considered

1. **Publish after commit, in-process**: simple; loses events on crash.
2. **Distributed transaction / message broker**: heavy, and needs a broker.
3. **Transactional outbox**: write an `outbox` row in the same DB transaction; a publisher delivers it at least once; consumers are idempotent.

## Decision

Use a **transactional outbox**. Each state-changing service method inserts its event (`id`, `type`, `incident_id`, `payload`, `created_at`, `published_at`) in the same transaction as the change. The worker publishes unpublished rows to in-process consumers and the job queue, then marks them published.

## Consequences

- No lost events; delivery is **at least once**, so every consumer must be idempotent (keyed by event id).
- Events are ordered per incident by `created_at` and id.
- Outbox rows are incident data and are purged with the incident (NFR-07).
