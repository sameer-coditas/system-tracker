# Definition of Done

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

"Done" means **usable in production**, not "code written". There are three levels; each includes the one before it.

## 1. Task done (a `T-XXX-nnn` in a module's `tasks.md`)

**Scope**
- [ ] Implements exactly the task's steps in the module `Plan.md`, nothing beyond `Spec.md`.
- [ ] Any assumption is marked in code (`// ASSUMPTION (OP-n): …`) and listed in the PR.
- [ ] Blocked parts (PD-*, OP-*) are not built; the task notes say what is blocked.

**Code**
- [ ] Follows [coding-standards.md](coding-standards.md); no `any`, no commented-out code, no stray `console.log`.
- [ ] Input validated at the API edge; permissions enforced in the API (role + data-level), not only in the UI.
- [ ] State changes write their timeline entry and outbox event in the same transaction (where the module requires it).
- [ ] Schema changes come as a migration that runs up **and** down cleanly on a copy of the current schema.
- [ ] New config keys are in `backend/.env.example` with a comment; no secrets in code.

**Tests**
- [ ] Every non-blocked test case in the task's scope has an automated test whose title starts with its TC ID.
- [ ] Blocked TCs exist as `it.skip` with the blocking ID in the title.
- [ ] `npm run build`, `npm run lint` and `npm test` pass locally and in CI.

**UI (if the task has a screen)**
- [ ] Matches the module `design.html`, including loading, empty, error, forbidden and read-only states.
- [ ] Works at 360 px; keyboard-operable; severity/status not by colour alone; axe shows no serious/critical issues.
- [ ] Times displayed in the user's zone with the zone shown.

**Process**
- [ ] PR reviewed and approved per [pr-guidelines.md](pr-guidelines.md); all comments resolved.
- [ ] Merged to `main`; the task's row in `tasks.md` is marked Done with the verify result.

## 2. Module phase done (e.g., module 04, P0)

- [ ] Every task in the phase is Done or Blocked with a recorded reason.
- [ ] All non-blocked P0 (or P1 …) test cases in `test-cases.md` pass.
- [ ] Cross-module interfaces in `Spec.md` §7 work against the real modules (no stub left without a ticket).
- [ ] Relevant NFRs checked on staging: page load < 2 s p95, real-time < 2 s, declare < 1 s p95 (where applicable).
- [ ] `ux-review.md` has no open blocking finding.
- [ ] Logs, metrics and health checks cover the module's jobs and endpoints.

## 3. Release done (MVP, v1, …)

- [ ] Every module phase in the release is Done.
- [ ] E2E journeys pass on staging: declare → page → update → action → resolve → postmortem → close.
- [ ] Security check: OWASP Top 10 review, dependency audit clean (`npm audit` high/critical = 0), private-incident access tests pass.
- [ ] Retention purge verified on staging with backdated data (and backups expire as NFR-07 requires).
- [ ] Backup restore rehearsed; RPO ≤ 1 h and RTO ≤ 4 h shown.
- [ ] Runbook for on-call of System Tracker itself (health, restart, failed jobs, degraded mode).
- [ ] Release notes written; product owner sign-off.
