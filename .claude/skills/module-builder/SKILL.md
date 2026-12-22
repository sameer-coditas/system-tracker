---
name: module-builder
description: Build a module end to end (backend + frontend) from its doc set in modules/<NN-name>/ — follows plan.md, writes automated tests from test-cases.md, implements the tasks, runs the tests and reports a summary (overview, files, assumptions, blockers, decisions, test totals). Use when the user runs /module-builder, or asks to build, implement or develop a module (e.g. "/module-builder auth", "/module-builder 03", "build the service catalog module").
argument-hint: "<module> [p0|p1|p2|all|T-XXX-nnn …]"
---

# module-builder

Turns a module's doc set (made by `/module-docs`) into working, tested code:
backend (Express + TypeORM + Postgres in `backend/`) and frontend (React + Vite +
Tailwind + shadcn in `frontend/`). It is the **executor** of `plan.md`; it never
changes the docs it builds from.

## 1. Resolve the module and scope

`$ARGUMENTS` = `<module> [scope…]`

- **module** — resolve against `modules/*`, in this order:
  1. number (`1`, `01`) → the folder with that prefix;
  2. folder name or slug (`01-access-administration`, `access-administration`);
  3. substring of a folder slug (`catalog` → `03-service-catalog`);
  4. a word or common alias that names the module's purpose in its `Spec.md`
     title/§1 Purpose (`auth`, `login`, `sso`, `rbac` → `01-access-administration`;
     `oncall` → `06-people-oncall`; `pm`, `rca` → `09-postmortem`).
  Exactly one match → use it and state it in one line ("Building 01-access-administration").
  Several or none → ask the user with the candidates. Missing → ask.
- **scope** (optional, case-insensitive):
  - none → every buildable task of the **earliest phase that is not finished**
    (usually MVP / P0);
  - `p0` / `p1` / `p2` → that phase (its dependencies in earlier phases must be Done);
  - `all` → every phase in order;
  - one or more task IDs → just those (plus nothing else; refuse if a dependency is not Done).

## 2. Load the doc set

Read, from `modules/<NN-name>/`:

| File | Use | If missing |
|---|---|---|
| `Spec.md` | the truth: scope, AC, BR, permissions, open points | **Stop.** Tell the user to run `/module-docs NN spec`. |
| `plan.md` | tasks, order, files, steps, Verify | If only legacy `tasks.md` exists, or nothing: run the `module-docs` skill for `NN plan` first (it migrates `tasks.md`), record that under *Decisions taken*, then continue. |
| `test-cases.md` | what every test must prove | Run `module-docs` for `NN tests` first; same note. |
| `status.md` | what is already Done / In progress / Blocked | Created by the `module-docs` plan run; if still missing run `module-docs` for `NN status`. |
| `Design.html` / `design.html` | screens, states, components for UI tasks | Build UI from Spec + existing theme; list under *Assumptions*. |

Also read: `requirement.md` sections the Spec's **Source** row cites, the root /
`backend` / `frontend` `package.json`, and the current code under `backend/src`
and `frontend/src`. For cross-module dependencies named in plan §3, read the
other module's `status.md`.

Then run the doc checker and note any ERROR in the report (do not fix docs here):

```bash
node .claude/skills/module-docs/scripts/check.mjs modules/<NN-name>
```

## 3. Work out the build list

From `plan.md` §5 and `status.md`, list the tasks in scope and classify each:

- **Done** in `status.md` → skip (run its Verify only if later work could have broken it — the final test run covers that).
- **In progress** by another agent, last entry < 24 h → skip, list under *Blocker*.
- **Blocked (OP-n)** in the plan, or a dependency (local or cross-module) not Done
  and not in this run's list → skip, list under *Blocker* with the reason.
- otherwise → **build**, in dependency order.

Show the user the build list (task IDs + titles, and what is skipped and why) in
a few lines, then go ahead without waiting — this is the plan they asked to run.
If nothing is buildable, report that and stop.

## 4. Build — follow plan.md §1 Agent protocol for every task

Agent name for `status.md`: `module-builder/<git branch>`.

For each task in order:

1. **Claim** — append an **In progress** Log row to `status.md` and update its
   Board row (format in `.claude/skills/module-docs/references/status.md`
   §Recording; re-read the file right before writing).
2. **Tests first** — write the automated tests for the task's TCs (see §5), run
   them, and confirm they fail for the right reason (feature missing, not a
   broken test).
3. **Implement** exactly the task's *Steps* and *Files*. Before creating
   anything, check it does not exist already (entity, migration, route,
   component, seed); resume instead of duplicating.
   - Backend: entities in `backend/src/entities`, migrations in
     `backend/src/migrations` (idempotent), services → controllers → routes,
     auth/permission via `backend/src/middlewares`. Validate input at the API
     edge; return the exact status codes and messages `test-cases.md` expects.
   - Frontend: screens per `Design.html` (all states: loading, empty, error,
     forbidden), shared UI from `@/components/ui` (add shadcn components rather
     than hand-rolling), API calls through one client module. Respect
     accessibility notes in the Spec / design.
   - Before using any library API (TypeORM, Express 5, React 19, Vite, Vitest,
     Testing Library, shadcn, …) look it up with Context7; versions here are new.
4. **Verify** — run the task's Verify command(s). Fix until they pass.
5. **Record** — append **Done** with the verify result ("Verify: 7/7 pass"), or
   **Blocked (reason)** if it cannot pass. Never Done on a partial pass.

Rules while building:

- **Never edit** `Spec.md`, `plan.md`, `test-cases.md` or `Design.html`. If they
  are wrong, contradictory or silent on something the code must decide:
  - if a safe, reversible reading exists, take it, put a `// ASSUMPTION (OP-n or "spec silent"): …`
    comment at that spot, and list it under *Assumptions*;
  - if not, mark the task **Blocked**, list it under *Blocker*, and continue with
    tasks that do not depend on it.
- Stay inside the module's scope. Need something another module owns? Use its
  interface if it is built; otherwise add the smallest stub behind an interface,
  mark it `// STUB (<module>: T-XXX-nnn)`, and list it under *Decisions taken*.
- Any choice you make that the docs did not (library, folder layout, naming, API
  shape detail, test DB approach, a stub) goes under *Decisions taken*, with a one-line why.
- Do not commit, push, or install global tools. Adding npm dependencies to a
  workspace is allowed; list each one under *Decisions taken*.
- No secrets in code; config from env, with keys added to `backend/.env.example`.

## 5. Tests from test-cases.md

- **One test per TC**, its title starting with the TC ID:
  `it("TC-ADM-013 — one global role per user", …)`. This is how results map back
  to cases; a TC may need several assertions but stays one test.
- Cover every non-blocked TC named in the *Tests* / *Verify* of the tasks built
  in this run. Blocked TCs (`Blocked by OP-n`) are written as `it.skip` with the
  OP in the title, so they show up as not run.
- Pick the level from the TC's **Level** column, at the lowest level that still
  proves every expected result:
  - **Unit** → service/rule in isolation, repositories mocked.
    Files: `backend/src/**/__tests__/*.test.ts`, `frontend/src/**/__tests__/*.test.tsx`.
  - **Integration** → HTTP against the Express app (supertest) with a real
    Postgres test database from `TEST_DATABASE_URL`. If none is available, try
    a throwaway Docker Postgres; if Docker is not available either, keep the
    tests, mark them skipped with the reason, and list it under *Blocker*.
  - **E2E** → write a component test (Testing Library + jsdom) for the
    behaviour of the screen, and note in the report that the browser-level
    part is not automated (it is not in this skill's scope).
  - **Integration / performance** → skip with reason "performance suite".
- Expected values (status codes, labels, counts, messages) are copied exactly
  from the TC. Fixtures come from test-cases.md §2; put them in a shared
  fixtures file per workspace, and reuse existing fixtures from other modules.
- **Test runner:** Vitest in both workspaces with `"test": "vitest run"` in each
  workspace (so §6 can append reporter flags) and `"test": "npm run test --workspaces --if-present"` at the root.
  If a runner is already set up, use it — never add a second one.

## 6. Final run and checks

1. Run the full suites and collect JSON results:
   ```bash
   mkdir -p .module-builder
   npm run test --workspace backend  -- --reporter=default --reporter=json --outputFile=../.module-builder/backend.json
   npm run test --workspace frontend -- --reporter=default --reporter=json --outputFile=../.module-builder/frontend.json
   node .claude/skills/module-builder/scripts/summarize-tests.mjs .module-builder/backend.json .module-builder/frontend.json --prefix <TC prefix, e.g. TC-ADM>
   ```
   Add `.module-builder/` to `.gitignore` if it is not there. Run the whole
   suite, not just this module's tests, so regressions in other modules show.
2. Run `npm run lint` and `npm run build` at the root. Errors you introduced:
   fix them and re-run step 1. Errors that existed before: list under *Blocker*.
3. A test that still fails after reasonable effort stays failing — do not skip,
   weaken or delete it to get a green run. Report it.
4. Make sure every task's final `status.md` entry matches reality (a task whose
   tests fail in the final run is not Done).

## 7. Report

Reply with exactly this structure (keep each section short; write "None" for an
empty section):

```markdown
# Overview
- 3–5 bullets: what now works end to end (backend + frontend), which tasks
  were built (IDs), which were skipped and why, in a phrase each.

# Files
1. `path/to/file` — new | changed — what it holds, in a few words
2. …

# Assumptions
- Each reading taken where the docs were silent or ambiguous, with its OP-n
  and the file where it lives.

# Blocker
- Each blocked task / test / check, with the reason (OP-n, missing dependency,
  no test database, pre-existing failure) and what would unblock it.

# Decisions taken
- Each choice made without asking (dependencies added, stubs, structure,
  test approach, migrated docs), with a one-line why.

# Test cases
Total - <n>
Passed - <n>
Failed - <n>
```

Under *Test cases*, numbers come from `summarize-tests.mjs` for the whole run.
Below the three lines add, only when non-zero: `Skipped - <n>` (with the
reasons grouped: blocked by OP, no DB, performance suite), the IDs of failed
TCs with one-line causes, and this module's TCs in scope that have no test.

List files from `git status --porcelain` plus the files you know you changed;
exclude `node_modules`, `dist`, `.module-builder/` and lockfiles (mention a
lockfile change in one line).

No AI attribution anywhere in code, comments, docs or the report.
