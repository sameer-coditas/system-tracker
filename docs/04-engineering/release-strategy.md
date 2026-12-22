# Release Strategy

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

System Tracker is used **while other things are on fire**. Releases must not take it down during an incident, and must never lose or corrupt incident records.

## 1. Release trains

| Train | Content | Trigger |
|---|---|---|
| **Phase releases** | MVP (P0), v1 (P1), Later (P2), per [roadmap](../01-product/roadmap.md) | Phase exit criteria met |
| **Continuous delivery within a phase** | Small, merged-to-`main` changes | Deployed to staging on every merge; to production on a regular cadence (target: weekly) once MVP is live |
| **Hotfix** | Fix for a production defect | Any time, with the freeze rule below |

Until MVP is live, production deploys are not needed; `main` flows to staging continuously.

## 2. Environments and promotion

```
feature branch ──PR──▶ main ──auto──▶ staging ──manual approve──▶ production
                        │               │                            │
                      CI: build,      E2E + axe, migrations       tag vX.Y.Z,
                      lint, unit,     applied, smoke test          migrations,
                      integration                                  smoke test
```

The **same build artifact** (container image + SPA bundle) is promoted from staging to production; it is never rebuilt.

## 3. Versioning

- Semantic Versioning, `vMAJOR.MINOR.PATCH`, git tag on `main`.
- MVP ships as `v1.0.0`; each phase release bumps MINOR; hotfixes bump PATCH.
- MAJOR is bumped only for a breaking change to the public REST API (`/api/v1` → `/api/v2`).
- `CHANGELOG.md` at the repo root, grouped by Added / Changed / Fixed / Removed, generated from PR titles and edited by the release owner.

## 4. Deployment rules

| Rule | Why |
|---|---|
| **No deploy while a SEV1 or SEV2 is open in System Tracker**, except a hotfix for System Tracker itself | Don't change the tool while it's in critical use |
| Rolling deploy, ≥ 2 API instances, health-checked (`/readyz`) | Zero downtime (NFR-01) |
| SSE clients reconnect automatically after a deploy | Live views survive restarts |
| Worker drains in-flight jobs before stopping; jobs are idempotent | No lost or doubled notifications |
| Deploy in working hours for the on-call team of System Tracker | Someone can roll back |

## 5. Database migrations

- TypeORM migrations, run as a **separate step before** the new code starts.
- **Expand → migrate → contract** for any breaking schema change:
  1. Release N: add new column/table (nullable or defaulted); code writes both.
  2. Backfill in batches (job), off the request path.
  3. Release N+1: code reads the new shape.
  4. Release N+2: drop the old column.
- Every migration has a working `down`. Destructive steps (drops) only in the contract release.
- Never edit a migration that has run in staging or production; write a new one.

## 6. Feature flags

- P1/P2 features that merge before their phase ships stay **behind a flag** (env-driven at first, e.g., `FEATURE_SLACK=false`).
- Integrations (Slack, alert webhooks, Jira) also have an Admin on/off switch (module 02).
- A flag is removed within one release after the feature is on everywhere.

## 7. Rollback

| Failure | Action |
|---|---|
| App defect, schema compatible | Redeploy previous tag (minutes) |
| Bad migration | Run its `down` if safe; otherwise roll forward with a fix. Expand/contract keeps the previous release compatible |
| Data damage | Restore from point-in-time backup (RPO ≤ 1 h, RTO ≤ 4 h, NFR-06), following the runbook |

The **retention purge** job is the riskiest job in the system. A change to it ships behind a dry-run mode first: one release logs what *would* be deleted, staging data is checked, and only then is deletion enabled.

## 8. Release checklist

- [ ] All PRs in the release merged, CI green on the tagged commit.
- [ ] [Definition of Done](definition-of-done.md) level 2 (and level 3 for phase releases).
- [ ] Migrations rehearsed on a staging copy; timings known.
- [ ] No open SEV1/SEV2 in production System Tracker.
- [ ] Release notes and `CHANGELOG.md` updated.
- [ ] Deploy, run smoke test (sign in, declare a test incident in a test service, post update, resolve, cancel), watch error rate and job failures for 30 min.
- [ ] Announce in the team channel.
