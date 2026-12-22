# 04 — Engineering

How we build, review and ship System Tracker.

| Document | Read it to learn |
|---|---|
| [definition-of-done.md](definition-of-done.md) | When a task, module, and release are "done" |
| [development-lifecycle.md](development-lifecycle.md) | From requirement to production: the steps and who does what |
| [release-strategy.md](release-strategy.md) | Environments, versioning, migrations, flags, rollback |
| [coding-standards.md](coding-standards.md) | TypeScript, backend, frontend, database and testing conventions |
| [branching-strategy.md](branching-strategy.md) | Branch model, naming, commits, merging |
| [pr-guidelines.md](pr-guidelines.md) | Writing, sizing and reviewing pull requests |

## Current state of tooling (2026-12-22)

| Item | State |
|---|---|
| `npm run build` (both workspaces) | Working |
| `npm run lint` | Frontend only (oxlint); backend linter **not set up** |
| `npm test` | Vitest installed in both workspaces; `test` scripts **not added yet** |
| E2E | Playwright and axe installed at root; no config yet |
| CI | **Not set up** |
| Formatter | **Not chosen** |

The documents describe the target process. Items marked "not set up" are part of roadmap Phase 0.
