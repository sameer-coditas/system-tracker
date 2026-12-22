# ADR-0013: S3-compatible object storage for attachments and exports

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| **Proposed** | 2026-12-22 | — | — |

## Context

Responders attach screenshots and files (FR-SVC-05); exports produce Markdown/PDF/CSV files (FR-DOC-07, FR-RPT-04). NFR-05 requires encryption at rest; NFR-07 requires attachments to be deleted with their incident. `requirement.md` §11 suggests object storage.

## Options considered

1. **Store blobs in PostgreSQL (`bytea`)**: one system and transactional delete, but bloats the database and its backups, which slows restore (RTO ≤ 4 h).
2. **Local disk / volume**: breaks with more than one API instance.
3. **S3-compatible object storage**: cheap, durable, encrypted at rest, lifecycle rules; works with AWS S3, GCS (interop) or MinIO locally.

## Decision (proposed)

Use **S3-compatible object storage**, with a private bucket, server-side encryption, and access only through short-lived signed URLs issued after a permission check. The `Attachment` row stores the key. The retention purge deletes rows in the DB transaction, then deletes objects; a periodic sweep removes orphans.

## Consequences

- One more managed service and credentials.
- Deletion isn't atomic with the DB; the orphan sweep plus a bucket lifecycle rule (expire objects older than the retention limit) keep NFR-07 true.
- Local development needs MinIO or a stub adapter.

## To accept

Choose with hosting (ADR-0014): provider, bucket naming, lifecycle rule, SDK.
