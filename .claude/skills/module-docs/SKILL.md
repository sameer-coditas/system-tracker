---
name: module-docs
description: Build or update a module's doc set in modules/<NN-name>/ — Spec.md, test-cases.md, Design.html, plan.md (the development guide agents follow) and status.md (per-task status log written by agents). Use when the user runs /module-docs, or asks to create, refresh or sync a module's spec, test cases, design, plan or status, or to record a task's progress. Argument forms - "/module-docs 03" (whole folder), "/module-docs 03 spec|tests|design|plan|status", "/module-docs 03 status T-SVC-004 done 'note'".
argument-hint: "<module> [spec|tests|design|plan|status] [status entry]"
---

# module-docs

Collates `requirement.md`, the module's existing docs and the codebase into one
traceable doc set per module. Every module lives in `modules/<NN-name>/`:

| # | File | Built from | Purpose | Guide |
|---|---|---|---|---|
| 0 | `Spec.md` | `requirement.md`, other modules' specs | What the module must do: scope, AC, rules, open points | [references/spec.md](references/spec.md) |
| 1 | `test-cases.md` | `Spec.md` | Test-first cases traced to every AC | [references/test-cases.md](references/test-cases.md) |
| 2 | `Design.html` | `Spec.md`, `test-cases.md`, frontend theme | Standalone screen designs, every state | [references/design.md](references/design.md) |
| 3 | `plan.md` | all of the above + codebase | Development guide that agents execute | [references/plan.md](references/plan.md) |
| 4 | `status.md` | `plan.md` + agent entries | Board + append-only log of each task's status, by agent | [references/status.md](references/status.md) |

The order is the dependency chain. A downstream doc never invents what its
upstream doc does not say; if something is missing upstream, it becomes an open
point (OP-n) in `Spec.md` and downstream items are marked **Blocked (OP-n)**.

**File names.** Match them case-insensitively. Some modules already have
`design.html` and `Plan.md`. If a file exists under any casing, keep that name and
edit it in place; never create a second copy with different casing (macOS treats
them as one file, Linux and git do not). For a new file, use the casing most
modules already use, so the repo stays consistent.

**Other docs in the folder** are inputs, not outputs. `ux-review.md` (a design
review with UX-<PFX>-nn findings) feeds `Design.html` fixes and plan tasks. A
legacy `tasks.md` is migrated (see below). Leave any other file alone.

## 1. Parse the arguments

`$ARGUMENTS` = `<module> [target] [extra…]`

- **module**: a number (`3`, `03`), the folder name (`03-service-catalog`) or its
  slug (`service-catalog`). Resolve against `modules/*`. If it matches nothing
  and looks like `NN-slug`, it is a **new module**: confirm the name with the user
  and which `requirement.md` sections it covers, then create the folder.
  If the module is missing from the arguments, infer it from the conversation;
  if that is ambiguous, ask.
- **target** (optional, case-insensitive):
  `spec` · `tests` / `test-cases` · `design` · `plan` · `status`.
  No target = **full run**.
- **extra** (status only): `<task-id> <new-status> [note…]` records one status
  entry instead of a sync — see [references/status.md](references/status.md) §Recording.

## 2. Look before writing

Run the checker first; it tells you what exists, what is stale, and where
traceability is broken:

```bash
node .claude/skills/module-docs/scripts/check.mjs modules/<NN-name>
```

Then read, for the target(s) you will build:

1. Its guide in `references/` (format, IDs, update rules). Read it every time;
   do not write a doc from memory of the format.
2. Its upstream docs (table above) and the doc itself if it exists.
3. `requirement.md` sections the Spec's **Source** row cites.

## 3. Build

**Single target** — build or update only that file.
- `Spec.md` is required by everything else. If it is missing, build it first and say so.
- Any other missing upstream doc: go ahead, record the gap in the target doc
  (e.g. plan UI tasks say "no design yet — re-run `/module-docs NN design`") and
  tell the user. Exception: `status` needs `plan.md`; without it, stop and say so.
- Building `plan` always ends with a `status` sync, so `status.md` exists and
  matches the plan's tasks. The `module-builder` skill relies on this.

**Full run** — process the five files in order 0 → 4. Each step is an **update**,
not a rewrite, and uses the files just written by the step before it. A step whose
sources have not changed and whose checks pass is left untouched (no version bump);
report it as "unchanged".

### Update rules (all five files)

- **IDs are permanent.** Never renumber or reuse AC, BR, OP, TC, T or screen IDs.
  New items take the next free number. An item that no longer applies is marked
  **Withdrawn** with the reason, not deleted.
- **No invention.** If a source does not decide something, add or reuse an OP-n in
  `Spec.md` §Open points; never fill the gap with a guess in a downstream doc. If
  you take a provisional reading, say "provisional (OP-n)" wherever it is used.
- **Keep human edits** that do not contradict the sources. If a source now
  contradicts a human edit, change it and list it in the change log.
- **Header**: every Markdown doc starts with the metadata table (Module, Source,
  Version, Date, Status, Built from). Bump the minor version and set Date to today
  on any content change. `Built from` records the hashes of its sources:
  ```bash
  node .claude/skills/module-docs/scripts/check.mjs hash modules/<NN-name>/Spec.md requirement.md
  ```
  → paste the output (`Spec.md@1a2b3c4d, requirement.md@…`). Recompute it after
  the upstream file is final, not before. `Design.html` keeps the same value in
  `<meta name="built-from">`.
- **Change log**: append one dated row per run that changed the file, naming
  what changed and why (e.g. "requirement.md §5.3 FR-SVC-09 added → AC-09.x").
- **Status lives only in `status.md`.** `plan.md`, `test-cases.md` and `Spec.md`
  never carry To do / Done.

### Legacy `tasks.md` and the older `Plan.md` layout

Several modules were generated with a `Plan.md` (summary, dependencies, technical
design, build steps that point at task IDs) plus a `tasks.md` (task table with
Status / Updated, plus an idempotency protocol). The first time you build the plan
for such a module:

1. Carry every task from `tasks.md` into the plan's task index and detail blocks
   with the **same ID**, definition, dependencies and Verify.
2. Keep the old `Plan.md` content that is still right (summary, dependencies,
   data model, API, jobs, real-time events, UI screen list, test strategy, risks,
   definition of done) in the matching sections of the new layout
   ([references/plan.md](references/plan.md)). Drop the "Build steps" table; the
   task index replaces it.
3. Move each task's Status / Updated into `status.md` as Log entries by agent
   `migrated-from-tasks.md`. Use the Updated date, or today if it is blank.
4. Replace references to `tasks.md` in `test-cases.md`, `Plan.md` and
   `ux-review.md` with `plan.md` / `status.md`.
5. Ask the user whether to delete `tasks.md`; do not delete it unasked.

If `tasks.md` was modified after `status.md` was last written (another tool is
still updating it), re-migrate its statuses before anything else, and warn the user
that two trackers are live.

## 4. Verify and report

1. Re-run `check.mjs` on the module. Fix every **ERROR** it reports for the
   files you wrote. **WARN**s may stand if they are explained by an OP-n or a
   Withdrawn item.
2. For `Design.html`, open it in a browser if a browser tool is available, at
   desktop width and at 360 px, and fix any layout breakage.
3. Reply briefly: which files were created / updated / unchanged, new and
   withdrawn IDs, new open points, remaining checker warnings, and the next
   command worth running (e.g. `/module-docs 03 plan` after a spec change).
