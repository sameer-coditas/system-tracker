# ADR-0007: Real-time updates with Server-Sent Events

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| **Proposed** | 2026-12-22 | — | — |

## Context

NFR-03: changes to an open incident appear for all viewers within 2 s without refresh. NFR-04: up to 200 concurrent viewers on one SEV1. `requirement.md` §11 suggests "WebSocket/SSE". The module plans list real-time events but don't pick a transport. All writes already go through the REST API; clients only need to *receive* changes.

## Options considered

1. **Server-Sent Events (SSE)**: one-way over plain HTTP; built into browsers (`EventSource`) with auto-reconnect; no extra library; works through standard proxies. Cross-instance fan-out via PostgreSQL `LISTEN/NOTIFY`.
2. **WebSocket (`ws` or Socket.IO)**: two-way, but we don't need client→server messages; adds a library, sticky sessions or an adapter (often Redis) for multi-instance.
3. **Polling**: simplest, but meeting 2 s means polling every ~1–2 s × 200 viewers, which is wasteful and still laggy.

## Decision (proposed)

Use **SSE** at `GET /api/v1/stream`, with **PostgreSQL `LISTEN/NOTIFY`** to fan events out across API instances. Events carry `{type, incidentKey}` only; clients refetch through the REST API, so permission rules stay in one place.

## Consequences

- No new runtime dependency and no Redis.
- Each open tab holds one HTTP connection; the proxy must allow long-lived responses (disable buffering, raise idle timeout).
- `NOTIFY` payloads are small (< 8 KB): we send ids, not data.
- If two-way real-time is ever needed (e.g., collaborative postmortem editing), revisit with a new ADR.

## To accept

Prove 200 concurrent SSE clients on one incident with < 2 s p95 latency on staging-like hardware.
