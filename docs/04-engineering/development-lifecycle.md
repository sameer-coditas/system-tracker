# Development Lifecycle

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

The lifecycle is **docs-first**: every feature is specified, tested on paper, designed and planned before code. The repo's Claude Code skills (`module-docs`, `module-builder`) automate parts of it, but people own each gate.

## 1. Stages

```
 ① Requirement ─▶ ② Module docs ─▶ ③ Plan ready ─▶ ④ Build ─▶ ⑤ Review ─▶ ⑥ Verify ─▶ ⑦ Release ─▶ ⑧ Operate & learn
   requirement.md   Spec, test-cases,   tasks.md      branch,     PR,         staging,     tag,         monitor, metrics,
   ADRs             design, ux-review   gates met     tests→code  CI          E2E, NFR     deploy       feedback → ①
```

| # | Stage | Input | Output | Gate to leave | Owner |
|---|---|---|---|---|---|
| ① | Requirement | Problem, stakeholder input | `requirement.md` change (FR/NFR, priority), ADR if architectural | Product owner approves; open conflicts logged in §16 | Product owner |
| ② | Module docs | `requirement.md` | `Spec.md` → `test-cases.md` → `design.html` → `ux-review.md` | Spec traces every AC to an FR; UX review has no blocking finding | Product + design + tech lead |
| ③ | Plan | Module docs | `Plan.md` + `tasks.md` (tasks with IDs, order, dependencies, verify steps) | Dependencies available or stubbable; blocked tasks marked | Tech lead |
| ④ | Build | Task | Branch with tests and code | Tests written first and failing for the right reason, then passing | Engineer |
| ⑤ | Review | PR | Approved PR | [pr-guidelines.md](pr-guidelines.md) checklist; CI green | Reviewer(s) |
| ⑥ | Verify | Merged `main` | Staging deploy, E2E + a11y pass, NFR spot checks | [definition-of-done.md](definition-of-done.md) level 2 | Engineer + QA |
| ⑦ | Release | Release candidate | Tagged release in production | [release-strategy.md](release-strategy.md) checklist | Release owner |
| ⑧ | Operate & learn | Production | Metrics vs. targets (vision.md), incidents, feedback | Findings become requirements or issues | Team |

## 2. Rules that hold across stages

1. **`requirement.md` wins.** Code follows `Spec.md`; `Spec.md` follows `requirement.md`. A disagreement is fixed in the docs first, not worked around in code.
2. **Don't settle open decisions in code.** PD-* and OP-* items stay blocked until the product owner decides. Then update `requirement.md` §16, the affected `Spec.md`, and the `tasks.md` change log.
3. **Tests come from `test-cases.md`.** One automated test per TC, titled with the TC ID, so coverage is traceable.
4. **Idempotent work.** Before creating an entity, migration, route or component, check whether it already exists. `tasks.md` records who is doing what.
5. **Architecture changes need an ADR** ([05-adr](../05-adr/README.md)). Examples: adding a runtime dependency that shapes the system, changing data flow, or changing a convention in these docs.

## 3. Working with the repo skills

| Skill | Use it for | Human check afterwards |
|---|---|---|
| `/module-docs NN [spec\|tests\|design\|plan\|status]` | Create or refresh a module's doc set | Review diffs to Spec and test cases like code |
| `/module-builder NN [p0\|p1\|…\|T-…]` | Build tasks from `Plan.md`, write tests, run them, report | Read the summary's *Assumptions*, *Decisions taken* and *Blockers*; review the PR as usual |

KI-GEN-1 (`requirement.md` §17): the skills expect `plan.md` / `status.md` / `Design.html`, while the module folders use `Plan.md` / `tasks.md` / `design.html`. Align the names before relying on the skills.

## 4. Cadence (suggested)

| Rhythm | What |
|---|---|
| Daily | Short sync on blocked tasks; update `tasks.md` |
| Weekly | Review PD-*/OP-* list with the product owner; demo merged work on staging |
| Per phase exit | Release checklist, retrospective, roadmap update |

## 5. Local setup

```bash
nvm use                    # Node 24 from .nvmrc
npm install                # installs both workspaces
cp backend/.env.example backend/.env   # fill DATABASE_URL (or DB_*), SESSION_SECRET, SSO keys
npm run dev:backend        # tsc --watch + node --watch
npm run dev:frontend       # Vite on http://localhost:5173
npm run build && npm run lint
```

You need a local PostgreSQL. A tests-only database goes in `TEST_DATABASE_URL`; the tests migrate and wipe it.
