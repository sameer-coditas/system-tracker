# ADR-0014: Containerised hosting isolated from tracked systems

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| **Proposed** | 2026-12-22 | — | — |

## Context

NFR-01 asks for 99.9 % monthly availability and hosting **independent of the systems it tracks** (separate infrastructure/region), so System Tracker is up when they are down. NFR-06 asks for daily backups, RPO ≤ 1 h and RTO ≤ 4 h; NFR-07 limits backups to 7 days. `requirement.md` §11 suggests containerised deployment in an isolated environment. No provider has been chosen.

## Options considered

1. **Same cluster/account as production systems**: cheapest, but violates NFR-01; shared failures take the tracker down with them.
2. **Separate cloud account/project and region, managed services**: containers on a managed runtime, managed PostgreSQL with HA and point-in-time recovery, managed object storage.
3. **Separate cloud provider entirely**: strongest isolation, but more operational overhead and SSO/email networking work.

## Decision (proposed)

Option 2: one container image (API + worker entry points) and a static SPA bundle, deployed to a **separate account/project and region** from the tracked production systems, using **managed PostgreSQL** (HA, PITR, 7-day backup retention) and **managed object storage**. Exact provider to be chosen with infra/security.

## Consequences

- Meets NFR-01 isolation without running our own database.
- Separate credentials, networking and monitoring for the tracker (and its own on-call runbook).
- Backups capped at 7 days to stay within NFR-07; PITR window configured to match.

## To accept

Provider chosen; network path to the SSO provider, email service and Slack confirmed; restore rehearsal meets RTO ≤ 4 h.
