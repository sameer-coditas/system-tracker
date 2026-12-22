# test-cases.md — test-first cases

**Role:** the source that unit, integration and E2E tests are written from,
**before** the feature. Every case traces to a Spec ID; every AC has a case.

## Format (match `modules/03-service-catalog/test-cases.md`)

```markdown
# Module NN — <Title> — Test Cases

| Field | Value |
|---|---|
| Module | `NN-slug` |
| Source | Spec.md + requirement.md v<x.y> |
| Version | 1.0 |
| Date | YYYY-MM-DD |
| Status | Draft |
| Built from | Spec.md@<hash> |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use          — the standard rules (copy from an existing module, pointing at plan.md / status.md)
## 2. Test data / fixtures — Kind | Fixture   (named users per role, teams, services, incidents with exact times)
## 3. Coverage matrix
### 3.1 Acceptance criteria and business rules — Spec ID | Test cases
### 3.2 Testable non-functional requirements   — NFR | Test cases
## 4. Test cases
### 4.n FR-XXX-nn — <name> (Pn)
| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
## Change log
```

The standard "How to use" rules:
- Tests are written from these cases before the feature is implemented. A task in
  `plan.md` is Done (in `status.md`) only when its listed cases pass.
- Every case maps to one or more Spec IDs (FR, AC, BR, NFR); untraceable cases do not belong.
- A case passes only when every expected result holds.
- Levels: Unit, Integration (API + DB + queue + real-time, server-side), E2E (browser).
  "Integration / performance" cases run in the performance suite.
- Permission denials are tested against the server (HTTP 403), not only hidden UI.
- "Blocked by OP-n" = depends on an open point; not implemented until the Spec is updated.
  "Provisional (OP-n)" cases follow the Spec's stated reading.
- Priority follows the FR.

## Rules

- IDs: `TC-<PFX>-NNN`, three digits, PFX = the module's FR prefix (SVC, ADM, DOC …).
  Numbered globally in the file, never per section.
- **Coverage:** every AC and BR appears in §3.1 and in the *Traces to* of at least
  one case. Include, per AC: the happy path, a validation failure, a permission
  denial (each role that must be refused), and boundary values where a number
  is involved. Add cases for private / restricted data where §3 of the Spec says so.
- Fixtures are concrete and shared across modules where possible: reuse names,
  IDs (e.g. `INC-2026-0042`) and times already used in other modules' test-cases.
- Expected results are exact: values, labels, status codes, counts, time limits.
  No "works correctly".
- UI cases name the design screen they exercise ("design Screen 2") once
  `Design.html` exists. Screen numbers must exist in it.
- Cases that cannot be specified because of an open point: keep the row, put
  "—" in Steps/Expected, and **Blocked by OP-n** in Notes.
- If you find an inconsistency in the Spec while writing cases, record it in
  Notes as "reported as inconsistency" and tell the user; propose the OP-n to add.
- On update: a Spec AC that changed → update its cases in place (same ID) and
  log it. An AC withdrawn → mark its cases **Withdrawn** in Notes. Unblocked OP →
  fill in the blocked case.
