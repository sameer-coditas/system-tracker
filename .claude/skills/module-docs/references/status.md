# status.md — task status, by agent

**Role:** the single place where task progress lives. Agents append to it while
they work. `/module-docs NN status` keeps it in step with `plan.md`. Nothing else
records To do / Done.

## Format

```markdown
# Module NN — <Title> — Status

| Field | Value |
|---|---|
| Module | `NN-slug` |
| Source | plan.md v<x.y> |
| Date | YYYY-MM-DD |
| Built from | plan.md@… |

Status values: **To do** · **In progress** · **Done** · **Blocked (<reason>)** · **Withdrawn**

## Board

| Task | Title | Phase | Status | Agent | Updated (UTC) | Latest note |
|---|---|---|---|---|---|---|
| T-SVC-001 | Write failing tests for P0 cases | MVP | To do | — | — | |

## Log

Append-only. Newest last. Never edit or delete a row.

| When (UTC) | Agent | Task | From → To | Note |
|---|---|---|---|---|
| 2026-12-22 10:05 | alex-laptop/feat-svc-api | T-SVC-004 | To do → In progress | Starting catalog API |
```

- **Board**: one row per task in `plan.md`, same order. It is derived from the
  latest Log entry per task. Tasks with no entries show **To do**, or
  **Blocked (OP-n)** when the plan marks them blocked.
- **Log**: the history. A Board row and the last Log entry for that task
  must agree.
- **Agent** names who acted, stable across a session: the name given to the
  agent (subagent or teammate name), otherwise `<user or host>/<git branch>`.
  Humans use their name. Migrated rows use `migrated-from-tasks.md`.

## Sync — `/module-docs NN status`

1. Read `plan.md` and `status.md` (create `status.md` if missing).
2. Add Board rows for new tasks. Mark tasks the plan has withdrawn as
   **Withdrawn**, with a Log entry by agent `module-docs`. Update titles and
   phases that changed in the plan. Never touch other agents' Log rows.
3. Rebuild each Board row from the latest Log entry for its task.
4. Flag, in your reply (not in the file):
   - **In progress** entries older than 24 h (possibly abandoned),
   - **Done** tasks whose dependencies are not Done,
   - **Blocked (OP-n)** tasks whose OP is now resolved in `Spec.md` (can be unblocked),
   - tasks ready to start (all dependencies Done, status To do).
5. Reply with counts per status per phase and those flags.

## Recording — `/module-docs NN status <task> <status> [note]`

Status words: `todo`, `in-progress`, `done`, `blocked`, `withdrawn` (any
case; `blocked` needs a reason in the note). Then:

1. Re-read `status.md` right before writing, since another agent may have written since.
2. Refuse, and say why, if: the task is not in `plan.md`; `done` while a
   dependency is not Done; `in-progress` while another agent's In progress entry
   is under 24 h old (unless the user confirms a takeover).
3. Before `done`, run the task's Verify from `plan.md` if you can. Put the result
   in the note ("Verify: 12/12 pass"). If it fails, do not record done; report it.
4. Append the Log row with the current UTC time, then update the Board row. Change nothing else.
