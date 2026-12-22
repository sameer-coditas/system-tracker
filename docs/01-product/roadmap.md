# Roadmap

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §12, §16; module `Plan.md` files |

The roadmap is organised in **phases** (scope) and **build order** (sequence). There are no dates yet; phases finish when their exit criteria are met.

## Phases

| Phase | Theme | Scope | Exit criteria |
|---|---|---|---|
| **0. Foundation** | Ready to build | Monorepo scaffold, module docs, engineering docs (this folder), CI, dev database, environments | `npm run build` and `npm run lint` green in CI; staging environment reachable; ADRs 0007, 0008, 0013, 0014 decided |
| **1. MVP** | Run an incident end to end | All **P0** requirements (see [scope.md](scope.md)): declare/manage, Admin-only severity + requests, roles, built-in rota, catalog + internal status page, structured updates with in-app/email subscriptions, action items, automatic timeline, postmortem template, search/list, SSO + RBAC, 90-day purge | All P0 test cases pass; NFR-02/03/09 checked on staging; one game-day incident run fully in the tool |
| **2. v1** | Fit into the team's day | **P1**: alert webhooks, Slack notifications/broadcasts and Slack app, update reminders, escalation, metrics (MTTA/MTTR), reports, exports, private incidents, merge, pre-deletion warnings, audit log | All P1 test cases pass; Slack app approved in workspace; success metrics being measured |
| **3. Later** | Extend | **P2**: Jira sync, dependency map, per-incident Slack channels, outbound webhooks, update approval, linked incidents | Prioritised after v1 based on success metrics |

Several P0 behaviours depend on P1 features (PD-3). Until decided, MVP pages by **in-app + email** only, pre-fills postmortems with summary and responders only, and audit writes ship with FR-ADM-05 in v1.

## Build order (MVP)

Modules depend on each other (see each module's `Plan.md` §3). Build in this order; modules in the same step can run in parallel.

```
Step 1   01 Access & Administration        identity, RBAC, admin config
            │
Step 2   02 Notifications (in-app, email)   03 Service Catalog
            │                                  │
Step 3   04 Incident Management ◀──────────────┘
            │
Step 4   05 Timeline   06 People & On-call   07 Communication   08 Action Tracking
            │
Step 5   09 Postmortem   10 Dashboards & Reporting   11 Data Retention
```

| Step | Modules | Why here |
|---|---|---|
| 1 | 01 | Every request needs identity and permission checks |
| 2 | 02, 03 | Incidents need a way to notify and services to affect |
| 3 | 04 | The core entity everything else hangs off |
| 4 | 05, 06, 07, 08 | Consume incident events; independent of each other |
| 5 | 09, 10, 11 | Read across the record; need the earlier modules' data |

Module 04 needs a timeline write (05) and declarer-as-IC (06) for P0. Build the smallest interface for those first, or stub them behind an interface as the `module-builder` skill describes.

## Tracking

- Per-task status lives in each module's `tasks.md` (and `status.md` where the `module-docs` skill has created it).
- Blocked items show the PD-* / OP-* that blocks them.
- This roadmap changes only when `requirement.md` §12 changes or a phase exits.
