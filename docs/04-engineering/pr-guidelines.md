# Pull Request Guidelines

| Status | Last updated |
|---|---|
| Draft | 2026-12-22 |

## 1. Before opening

- [ ] Branch named per [branching-strategy.md](branching-strategy.md), rebased on `main`.
- [ ] `npm run build`, `npm run lint`, `npm test` pass locally.
- [ ] You've read your own diff top to bottom.
- [ ] The task's [Definition of Done](definition-of-done.md) level 1 is met, or the PR is a **Draft**.

## 2. Size

- Aim for **< 400 changed lines** excluding generated files, lockfiles and migrations' boilerplate.
- One task (or a tightly related few) per PR. Split by layer if needed: migration + entity → service + API → UI.
- Docs-only and code PRs are separate, except the `.env.example` / `tasks.md` updates that belong to the change.

## 3. Title

Conventional Commit form; it becomes the squash commit:

```
feat(04): declare incident with IC assignment and initial page
```

## 4. Description template

```markdown
## What
One or two sentences on the change.

## Why
Task / requirement: T-INC-005 · FR-INC-01, FR-PPL-01 · AC-01.1–01.3

## How
Key design points a reviewer should know (transaction boundary, new index, event emitted…).

## Tests
- TC-INC-001 … TC-INC-004: unit + integration, passing
- TC-INC-006: skipped — blocked by PD-2
- Manual: declared on local, checked 360 px and keyboard

## Screenshots
Desktop + 360 px for UI changes (before/after if changing existing UI).

## Assumptions / decisions
- ASSUMPTION (OP-3): per-year display key sequence
- New dependency: none

## Checklist
- [ ] Migration has up and down; ran on a copy of current schema
- [ ] New env keys in backend/.env.example
- [ ] Permissions enforced in API, with a 403 test
- [ ] Loading / empty / error / forbidden states (UI)
- [ ] tasks.md updated
```

## 5. Reviewing

**Reviewer turnaround:** first response within one working day; small PRs same day.

What to check, in order:

1. **Correctness against the docs**: does it do what `Spec.md` / the TCs say, and nothing more? Are PD-*/OP-* items left unresolved?
2. **Permissions and privacy**: role and data-level checks on the server; private incidents never leak (queries, SSE, search, exports, notifications).
3. **Data integrity**: transaction boundaries; timeline/outbox written with the change; migration safety; append-only rules kept.
4. **Tests**: one per TC, titled with the ID, meaningful assertions, deterministic time.
5. **Failure paths**: Slack/email down, retries, idempotency, validation errors.
6. **UX**: matches `design.html`, all states, mobile, accessibility.
7. **Readability and standards**: naming, layering, no dead code.

Comment conventions:

| Prefix | Meaning |
|---|---|
| `blocking:` | Must change before merge |
| `question:` | Need to understand; may or may not lead to a change |
| `suggestion:` | Optional improvement |
| `nit:` | Trivial, author's call |
| `praise:` | Worth saying |

Approve when nothing blocking is left. Do not approve a PR you haven't read.

## 6. Author responsibilities after review

- Reply to every comment (change it, or explain why not). The reviewer resolves their own threads.
- Push fixes as new commits during review (easier to re-review); the squash at merge tidies history.
- Re-request review after significant changes.
- The **author merges** once approved and green, then deletes the branch and updates `tasks.md`.

## 7. Extra reviewers required

| Change touches | Needs |
|---|---|
| Auth, sessions, SSO, API tokens, permissions | 2 approvals, one from the tech lead |
| Retention purge or any data deletion | 2 approvals; dry-run evidence |
| Migrations that drop or rewrite data | 2 approvals; expand/contract plan |
| New runtime dependency | Tech lead approval; ADR if it shapes the architecture |
| `docs/05-adr` | Tech lead + one other engineer |
| `requirement.md` | Product owner |
