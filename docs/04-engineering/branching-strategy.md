# Branching Strategy

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

We use **trunk-based development with short-lived branches**. `main` is always releasable; everything reaches it through a pull request.

## 1. Branches

| Branch | Purpose | Lifetime | Merges into |
|---|---|---|---|
| `main` | Trunk. Always builds, always deployable to staging | Permanent | — |
| `feat/<module>-<task-id>-<slug>` | New behaviour for one task (or a small group of related tasks) | ≤ 3 days | `main` |
| `fix/<module>-<slug>` | Bug fix | ≤ 1 day | `main` |
| `docs/<slug>` | Docs only (`requirement.md`, `modules/`, `docs/`) | ≤ 2 days | `main` |
| `chore/<slug>` | Tooling, dependencies, CI, refactors without behaviour change | ≤ 2 days | `main` |
| `hotfix/v<x.y.z>-<slug>` | Urgent production fix, cut from the release tag | Hours | `main` (and tagged) |

Examples:
```
feat/04-T-INC-005-declare-incident
feat/06-T-PPL-012-rota-overrides
fix/07-cadence-reminder-timezone
docs/adr-0007-realtime-sse
chore/ci-github-actions
```

- Lowercase except the task ID; words joined with `-`.
- One branch, one purpose. Don't mix a refactor with a feature.
- Rebase on `main` daily; resolve conflicts on your branch, not in `main`.

## 2. Protection on `main`

- No direct pushes; PR required.
- CI must pass: build, lint, unit + integration tests (E2E once set up).
- ≥ 1 approving review; **2** for changes to auth/permissions, retention purge, migrations that drop data, or ADRs.
- Branch must be up to date with `main` before merge.
- Linear history.

## 3. Merging

- **Squash merge** by default. The squash commit message is the PR title, in Conventional Commit form.
- Delete the branch after merge.
- Unfinished features merge behind a flag (see [release-strategy.md §6](release-strategy.md#6-feature-flags)) rather than living on a long branch.

## 4. Commit messages

[Conventional Commits](https://www.conventionalcommits.org/), with the module as scope:

```
<type>(<scope>): <summary in imperative, ≤ 72 chars>

<body: what and why, wrapped at 72>

Refs: T-INC-005, TC-INC-001..004
```

| Type | Use |
|---|---|
| `feat` | New behaviour |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `test` | Tests only |
| `refactor` | No behaviour change |
| `perf` | Performance |
| `chore` | Tooling, deps, config |
| `ci` | CI pipeline |

Scopes: module numbers or names (`04`, `incidents`), or `fe`, `be`, `db`, `deps`, `docs`, `adr`.

Examples:
```
feat(04): declare incident with IC assignment and initial page
fix(07): compute next update due in user's time zone label
docs(adr): accept ADR-0007 server-sent events for real-time
```

## 5. Releases and tags

- Releases are tags on `main`: `v1.0.0`, `v1.1.0`, … (see [release-strategy.md](release-strategy.md)).
- Hotfix: branch from the tag → fix → PR to `main` → tag `vX.Y.(Z+1)` from `main`. No long-lived release branches.
