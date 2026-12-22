# ADR-0001: Record architecture decisions

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

System Tracker is built module by module, partly by people and partly by agents following module `Plan.md` files. Decisions made in conversation (for example, PostgreSQL instead of MongoDB) are easy to lose, and later contributors re-open them.

## Options considered

1. **No formal record**: decisions live in chat and PR threads. Cheap, but not findable.
2. **Architecture section in `requirement.md`**: mixes product requirements with technical choices; `requirement.md` §11 is explicitly non-binding.
3. **Lightweight ADRs in `docs/05-adr`**: one Markdown file per decision, versioned with the code.

## Decision

Use ADRs (option 3), in the format in this folder's README.

## Consequences

- Each significant technical choice has a findable "why".
- Agents and new contributors can check ADRs before introducing a library or pattern.
- Small overhead per decision; reviewers should ask for an ADR when a PR makes an architectural choice.
