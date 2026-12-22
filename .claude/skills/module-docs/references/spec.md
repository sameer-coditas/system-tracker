# Spec.md — module specification

**Role:** restates the parts of `requirement.md` that belong to this module, made
precise enough to test. `requirement.md` always wins; the Spec is corrected, never
the other way round.

## Sources to read

- `requirement.md`: the module's §5.x functional requirements, §6 lifecycle and §7
  severities if relevant, §8 data model entities, §9 user stories, §10 NFRs, §12
  release phase, §15 decisions and clarifications.
- Every other `modules/*/Spec.md` §2.2 *Out of scope* and §7 *Interfaces*: they
  decide which module owns what. Two modules must never both own a requirement,
  and an interface one module "Provides" must be "Consumed" by the other.

## Format (match existing specs exactly)

```markdown
# Module NN — <Title> — Specification

| Field | Value |
|---|---|
| Module | `NN-slug` |
| Source | requirement.md v<x.y> — §5.x FR-XXX-01 to FR-XXX-nn, §8 (<entities>), US-n, NFR-nn |
| Priorities covered | P0, P1, P2 |
| Version | 1.0 |
| Date | YYYY-MM-DD |
| Status | Draft |
| Built from | requirement.md@<hash> |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose
## 2. Scope
### 2.1 In scope        — table: ID | Requirement (verbatim from requirement.md) | Priority
### 2.2 Out of scope    — bullets, each naming the owning module (→ `NN-slug`)
## 3. Actors and permissions   — action × role matrix (Admin / Responder / Viewer …), ✔ / ✘
## 4. Functional requirements and acceptance criteria
### FR-XXX-01 — <name> (P0)
- AC-01.1 …   (AC-<FR number>.<n>; each AC is one checkable statement)
## 5. Business rules           — BR-1 …
## 6. Data                     — Entity (§8) | Ownership (Owned / Read) | Fields
## 7. Interfaces with other modules — Direction (Consumes / Provides / Emits) | Interface
## 8. Non-functional requirements that apply
## 9. Related user stories
## 10. Dependencies            — other modules, by folder name
## 11. Open points             — **OP-n** what is undecided, and the reading used meanwhile (if any)
## Change log                  — Date | Change
```

## Rules

- Copy requirement text verbatim in §2.1. Put interpretation in ACs, which must be
  objectively testable (numbers, exact labels, HTTP 403, "within 2 s").
- Every FR in §2.1 has at least one AC. Every NFR in §8 that is testable for this
  module is cited by at least one AC or BR.
- A permission in §3 must be enforced server-side; say so when relevant.
- Ambiguity, contradiction or a missing value → an **OP-n** entry. When `requirement.md`
  later resolves an OP, keep the entry, mark it **Resolved (<date>): <decision>**
  and update the ACs. Downstream Blocked items then unblock on their next build.
- Cross-module conflict (both claim ownership, or an interface without its
  counterpart): fix this Spec if it is wrong. If the other module is wrong, record
  an OP-n naming it, and tell the user. Do not edit the other module's Spec unless
  they ask.
