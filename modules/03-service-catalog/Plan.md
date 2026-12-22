# Module 03 — Service Catalog & System Health — Implementation Plan

| Field | Value |
|---|---|
| Module | `03-service-catalog` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the detailed plan Claude follows to implement this module. Contains no code.

## 1. Summary and goals

This module helps responders understand **what is broken**. It delivers:

- A service catalog managed by Admins and browsable by everyone (FR-SVC-01, P0).
- Affected services with a per-service status on each incident (FR-SVC-02, P0).
- A system status dashboard derived from open incidents, live (FR-SVC-03, P0).
- Evidence attachments and a pinned "what we know" summary on each incident (FR-SVC-05, FR-SVC-06, P0).
- Recent incidents on the same service and the runbook shown in the incident view (FR-SVC-07, FR-SVC-08, P1).
- A dependency map that flags dependents as "potentially impacted" (FR-SVC-04, P2).

Goals: every acceptance criterion in `Spec.md` §4 is met and proven by the cases in `test-cases.md`; nothing beyond the Spec is built.

## 2. Inputs to read before starting

1. `requirement.md` v1.1 — especially §5.3, §8 (Service, Attachment), §10 NFR-02/03/05/07/09, §11.
2. `modules/03-service-catalog/Spec.md`.
3. `modules/03-service-catalog/test-cases.md`.
4. `modules/03-service-catalog/tasks.md` (follow its idempotency protocol).
5. `modules/03-service-catalog/design.html`.
6. `modules/03-service-catalog/ux-review.md` (open findings to apply).
7. §7 "Interfaces" of the Spec of modules 01, 04, 05, 06, 07, 10, 11.

## 3. Dependencies

### 3.1 Must exist first

| Module | Capability needed | Needed by |
|---|---|---|
| 01-access-administration | Current user, global role, time zone; permission check; teams; audit write (P1) | All tasks; T-SVC-002, T-SVC-021 |
| 04-incident-management | Incident entity; status-changed events; private-incident membership (P1) | T-SVC-003, T-SVC-006, T-SVC-022 |
| 05-timeline-documentation | Timeline write for service impact, attachment and summary events | T-SVC-005, T-SVC-008, T-SVC-010 |
| 11-data-retention | Deletion-hook contract | T-SVC-009 |

### 3.2 Modules that depend on this one

| Module | What it uses |
|---|---|
| 04-incident-management | Service list for the declare form; affected-services edit path (FR-INC-04) |
| 06-people-oncall | Service owning team, to page on-call (FR-PPL-05) |
| 07-communication | Current service status for the internal status page (FR-COM-08) |
| 10-dashboards-reporting | Current service status; services for filters |
| 11-data-retention | Calls this module's deletion hook |

## 4. Design

Follows requirement.md §11 suggested (non-binding) architecture: REST API with WebSocket/SSE, PostgreSQL, object storage for files, job queue, single-page web app.

### 4.1 Data model

| Entity | Fields | Constraints | Relationships | Indexes |
|---|---|---|---|---|
| Service | id, name, description, owning team, tier, runbook URL, dashboard URLs (list), current status | Name required and unique; owning team required (AC-01.2); current status one of the four values (BR-1), default Operational | Belongs to one Team (`01`) | Name (search), owning team |
| Service dependency | service, depends-on service | Both must be catalog services; a service cannot depend on itself (AC-01.1 "other services") | Many-to-many between services | depends-on service (to find dependents for FR-SVC-04) |
| Incident affected service | incident, service, status | One row per incident and service; status one of four values (AC-02.1, BR-1) | Incident (`04`), Service | service + incident (status derivation) |
| Incident "what we know" | incident, text, last edited by, last edited at (UTC) | One per incident (AC-06.1); history kept as timeline entries (AC-06.2, BR-3) | Incident | incident |
| Attachment | id, incident, uploader, kind (link / file / image), URL or storage key, label, created at (UTC) | Kind required; URL for links, storage key for uploads (AC-05.2) | Incident, uploader User | incident |

Code snippets are stored as attachments; the Spec's kind list (link/file/image) does not name snippets — see §8.

"Current status" on Service is a stored, derived value refreshed by the derivation service (AC-03.2); it is never edited directly.

### 4.2 Domain rules and services

| Service | Responsibility | Rules enforced |
|---|---|---|
| Catalog service | Create, edit, delete, list, search services | Admin only for writes (§3, AC-01.1); owning team required (AC-01.2); dependencies are other existing services; all roles can read (AC-01.3); writes audited (AC-01.4, P1) |
| Affected-services service | Add/remove a service on an incident, change its status | Admin/Responder only (§3); status vocabulary (BR-1); emits "service impact changed" to `05` (AC-02.2); triggers status derivation |
| Status derivation service | Compute each service's current state | Unaffected by any open incident → Operational; else most severe status across open incidents (AC-03.2, OP-1 provisional); open = not Resolved, Closed or Cancelled, so Mitigated counts (BR-2, OP-2 provisional) |
| Dependency service (P2) | Find dependents of affected services | Flags "potentially impacted" without changing own status (AC-04.1, AC-04.2) |
| Evidence service | Store links, screenshots, files, snippets | Admin/Responder only; uploader and kind recorded (AC-05.2); files to encrypted object storage (AC-05.4); emits "attachment added" (AC-05.3); size/type limits blocked (OP-3) |
| Summary service | Read and edit "what we know" | Admin/Responder only; emits "summary edited" with who and when (AC-06.2) |
| Recent-incidents service (P1) | List other incidents on the same services | Retained incidents only; private only for permitted users (AC-07.2); range/count blocked (OP-4) |
| Access filter | Applied to every read of incident-linked data | Private incidents' evidence, summary and service impact only for invited members and Admins (§3, NFR-05) |
| Deletion hook | Remove attachments, stored objects, summary when `11` purges an incident | AC-05.4, BR-3, NFR-07 |

### 4.3 API

| Method | Path | Purpose | Who may call | Traces to |
|---|---|---|---|---|
| GET | /services | List and search the catalog | All roles | AC-01.3 |
| GET | /services/{id} | Service detail | All roles | AC-01.3 |
| POST | /services | Create service | Admin (others 403) | AC-01.1, AC-01.2 |
| PATCH | /services/{id} | Edit service | Admin (others 403) | AC-01.1 |
| DELETE | /services/{id} | Delete service | Admin (others 403) | AC-01.1 |
| GET | /services/status | Status dashboard: every service, current state, affecting incidents the caller may see | All roles | AC-03.1–03.3 |
| GET | /services/{id}/recent-incidents | Recent incidents on a service (P1) | All roles, filtered | AC-07.1, AC-07.2 |
| GET | /incidents/{key}/services | Affected services with status (and potentially impacted, P2) | Roles with incident access | AC-02.1, AC-04.1 |
| PUT | /incidents/{key}/services/{serviceId} | Add a service or change its status | Admin, Responder (Viewer 403) | AC-02.1, AC-02.2 |
| DELETE | /incidents/{key}/services/{serviceId} | Remove an affected service | Admin, Responder (Viewer 403) | AC-02.1, AC-02.2 |
| GET | /incidents/{key}/attachments | List evidence | Roles with incident access | AC-05.1 |
| POST | /incidents/{key}/attachments | Add link, upload, or snippet | Admin, Responder (Viewer 403) | AC-05.1–05.3 |
| GET | /incidents/{key}/attachments/{id}/content | Download a stored file | Roles with incident access | AC-05.4 |
| GET | /incidents/{key}/summary | Read "what we know" | Roles with incident access | AC-06.1 |
| PUT | /incidents/{key}/summary | Edit "what we know" | Admin, Responder (Viewer 403) | AC-06.2 |
| GET | /incidents/{key}/recent-incidents | Recent incidents on its services (P1) | Roles with incident access | AC-07.1 |
| GET | /incidents/{key}/runbooks | Runbooks of affected services (P1) | Roles with incident access | AC-08.1 |

"Roles with incident access" means any role for a non-private incident; invited members and Admins for a private one (403 otherwise).

### 4.4 Background jobs (queue)

| Job | Trigger | Schedule | Idempotency |
|---|---|---|---|
| Recompute service status | Incident status changed / impact changed / incident purged events | On event | Recomputes from current data, so a repeated run gives the same result; keyed by service id |
| Delete incident attachments | Deletion hook call from `11` | On call | Deleting an already-deleted object or row is a no-op |

### 4.5 Real-time events

| Event | Direction | Audience | Traces to |
|---|---|---|---|
| Service status changed (service, new state, affecting incidents) | Published | Status dashboard viewers (filtered per user for private incidents) | AC-03.4 |
| Incident services changed | Published | Viewers of that incident | AC-02.1, NFR-03 |
| Summary edited | Published | Viewers of that incident | AC-06.3 |
| Attachment added | Published | Viewers of that incident | NFR-03 |
| Incident status changed | Consumed from `04` | Status derivation | AC-03.2 |

### 4.6 Notifications sent

None directly. This module emits timeline events to `05`; paging of the owning team on declaration is done by `06` using the owning team this module provides.

### 4.7 UI screens

| Screen (design.html) | Built in task | Traces to |
|---|---|---|
| Screen 1 — Service catalog | T-SVC-012 | AC-01.1, AC-01.3 |
| Screen 2 — Service detail and edit | T-SVC-013 | AC-01.1, AC-01.2 |
| Screen 3 — System status dashboard | T-SVC-014 | AC-03.1–03.4, AC-04.1 |
| Screen 4 — Incident panels | T-SVC-015, T-SVC-023, T-SVC-025 | AC-02.x, AC-05.1, AC-06.x, AC-07.1, AC-08.1 |
| Screen 5 — Add evidence dialog | T-SVC-016 | AC-05.1–05.4 |
| Screen 6 — Mobile status dashboard | T-SVC-014 | NFR-08, AC-03.x |

## 5. Build steps

### Phase P0 — MVP

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 1 | Write P0 tests first | T-SVC-001 | — | Tests exist and fail |
| 2 | Data model | T-SVC-002, T-SVC-003 | AC-01.2, AC-02.1, BR-1 | TC-SVC-002, 006, 011 |
| 3 | Catalog API | T-SVC-004 | AC-01.1–01.3 | TC-SVC-001, 003–008 |
| 4 | Affected services and derivation | T-SVC-005, T-SVC-006, T-SVC-007 | AC-02.1, AC-02.2, AC-03.1–03.3, BR-2 | TC-SVC-010–019, 023, 024 |
| 5 | Evidence and deletion hook | T-SVC-008, T-SVC-009 | AC-05.1–05.4, BR-3 | TC-SVC-028–034 |
| 6 | "What we know" | T-SVC-010 | AC-06.1, AC-06.2 | TC-SVC-038, 039 |
| 7 | Real-time | T-SVC-011 | AC-03.4, AC-06.3 | TC-SVC-022, 040 |
| 8 | UI screens 1–6 | T-SVC-012–016 | AC-02.3 and all above | TC-SVC-007, 008, 014, 037, 042 |
| 9 | Apply MVP UX findings | T-SVC-018 | NFR-08, NFR-09 | TC-SVC-049 |
| 10 | Verify MVP | T-SVC-019 | All P0 | All P0 TCs except Blocked (TC-SVC-036) |

### Phase P1 — v1

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 11 | Write P1 tests | T-SVC-020 | — | Tests exist and fail |
| 12 | Audit of service changes | T-SVC-021 | AC-01.4 | TC-SVC-009 |
| 13 | Private-incident filtering | T-SVC-022 | AC-03.3, §3 | TC-SVC-020, 021, 035, 041 |
| 14 | Recent incidents | T-SVC-023 | AC-07.1, AC-07.2 | TC-SVC-043–045 |
| 15 | Runbook panel | T-SVC-025 | AC-08.1 (part) | TC-SVC-048 |
| 16 | Apply v1 UX findings, verify | T-SVC-027, T-SVC-028 | — | All P1 TCs except Blocked (TC-SVC-046, 047) |

### Phase P2 — Later

| Step | What | Tasks | AC satisfied | TCs that must pass |
|---|---|---|---|---|
| 17 | Write P2 tests | T-SVC-029 | — | Tests exist and fail |
| 18 | Dependency map service and UI | T-SVC-030, T-SVC-031 | AC-04.1, AC-04.2 | TC-SVC-025–027 |
| 19 | Verify Later | T-SVC-032 | All P2 | All P2 TCs |

Blocked work (T-SVC-017 by OP-3, T-SVC-024 by OP-4, T-SVC-026 by OP-5) is picked up only after `Spec.md` is updated.

## 6. Test strategy

- Test-first: each phase starts by turning its cases in `test-cases.md` into failing automated tests.
- **Unit:** status vocabulary, derivation rule (most severe, open-incident definition), dependency rules, potentially-impacted computation.
- **Integration:** every API endpoint, including 403 for each forbidden role and private-incident filtering; timeline events emitted to `05`; object storage encryption; deletion hook; live events within 2 s; dashboard p95 load < 2 s.
- **E2E:** catalog browse/search, dashboard, incident panels, evidence dialog, mobile 360 px, keyboard and WCAG 2.1 AA scan.
- Timing cases (TC-SVC-022, 024, 040) run in the performance suite with p95 over the stated number of runs.

## 7. Definition of done per phase

| Phase | Done when |
|---|---|
| MVP | All P0 cases pass (except those marked Blocked); WCAG scan clean; MVP UX findings re-checked on the built UI; tasks T-SVC-001–016, 018, 019 are Done; no feature beyond Spec. |
| v1 | All P1 cases pass except Blocked; private-incident filtering proven server-side; T-SVC-020–023, 025, 027, 028 Done. |
| Later | All P2 cases pass; T-SVC-029–032 Done. |

## 8. Risks and open points

| Item | How the plan handles it |
|---|---|
| OP-1 most-severe rule | Follows the provisional reading; TC-SVC-016 cites OP-1. |
| OP-2 Mitigated counts as open | Follows the provisional reading; TC-SVC-018 cites OP-2. |
| OP-3 file size/type limits | Blocks T-SVC-017 and TC-SVC-036. Uploads ship without limits only if the Spec owner accepts that; otherwise MVP waits. |
| OP-4 recent-incidents range | Blocks T-SVC-024 and TC-SVC-046; the list ships in v1 without a fixed range only once confirmed. |
| OP-5 runbook embed vs preview | Blocks T-SVC-026 and TC-SVC-047. |
| Code snippet "kind" | §8 lists link/file/image only; ask the Spec owner which kind snippets use before T-SVC-003. |
| Private impact on dashboard status for non-members | Not stated in Spec; ask before T-SVC-022. |
| Audit (FR-ADM-05) is P1 while catalog is P0 | Audit write is added in v1 (T-SVC-021). |
| Status drift if a status event is missed | Derivation recomputes from data, not deltas; recompute is idempotent. |

## 9. Rules for Claude while implementing

1. Follow the idempotency protocol in `tasks.md`; read it first, skip Done tasks, resume In-progress tasks after running their Verify check.
2. Never implement beyond `Spec.md`. If a needed behaviour is not in the Spec, stop and ask.
3. If `Spec.md` and `requirement.md` conflict, stop and ask; `requirement.md` wins once confirmed.
4. Do not resolve open points; leave Blocked tasks blocked until `Spec.md` changes.
5. Write tests from `test-cases.md` before the code they test.
6. Update `tasks.md` (status and Updated date) after each task.
