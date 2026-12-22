# Module 03 — Service Catalog & System Health — Test Cases

| Field | Value |
|---|---|
| Module | `03-service-catalog` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

## 1. How to use

- Tests are written from these cases **before** the feature is implemented. A task in `tasks.md` is Done only when its listed cases pass.
- Every case maps to one or more IDs in this module's `Spec.md` (FR, AC, BR, NFR). If a case cannot be traced, it does not belong here.
- A case passes only when **every** expected result holds. Partial passes are failures.
- Levels: **Unit** (one service or rule in isolation), **Integration** (API + database + queue + real-time channel, server-side), **E2E** (browser, real UI). Cases labelled "Integration / performance" measure timing and are run in the performance suite.
- Permission denials are always tested against the server (HTTP 403 from the API), not only by checking that a button is hidden.
- "Blocked by OP-n" means the expected result depends on an open point in `Spec.md` §11 and the case must not be implemented until the Spec is updated. Cases citing an OP with "provisional" follow the Spec's stated reading.
- Priority follows the FR: P0 = MVP, P1 = v1, P2 = Later.

## 2. Test data / fixtures

Viewer's time zone for all display checks: **IST (UTC+5:30)**.

| Kind | Fixture |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder); Sam Ortiz (Responder); Mei Tanaka (Responder, Payments team lead); Ravi Kumar (Responder, Platform team lead); Jordan Lee (Viewer, Support lead) |
| Teams | Payments (lead Mei Tanaka); Platform (lead Ravi Kumar); Web (lead Sam Ortiz) |
| Services | Payments API (Payments, Tier 1); Checkout Web (Web, Tier 1, depends on Payments API and Auth Service); Auth Service (Platform, Tier 1); Orders DB (Platform, Tier 1); Notifications Worker (Platform, Tier 2); Reporting Service (Web, Tier 3) |
| INC-2026-0042 | "Card payments failing at checkout", SEV1, Identified, declared 2026-12-22 09:14 UTC (14:44 IST) by Alex Chen. Payments API = Major Outage, Checkout Web = Degraded |
| INC-2026-0041 | "Slow report exports", SEV3, Investigating, declared 2026-12-22 06:02 UTC. Reporting Service = Degraded |
| INC-2026-0038 | "Login errors for SSO users", SEV2, Resolved 2026-12-19 11:30 UTC. Auth Service |
| INC-2026-0031 | "Orders DB replica lag", SEV2, Closed 2026-12-01. Orders DB |
| INC-2026-0040 | "Suspicious admin logins", SEV2, private, Investigating. Invited members: Ravi Kumar. Affected service in fixture: Auth Service = Degraded |
| Extra fixture F-1 | A second open incident on Payments API with status Degraded (used to test "most severe" derivation) |
| Extra fixture F-2 | An incident on Payments API in Mitigated state with Partial Outage (used for BR-2 / OP-2) |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-SVC-001, TC-SVC-003, TC-SVC-004, TC-SVC-005, TC-SVC-006 |
| AC-01.2 | TC-SVC-002 |
| AC-01.3 | TC-SVC-007, TC-SVC-008 |
| AC-01.4 | TC-SVC-009 |
| AC-02.1 | TC-SVC-010, TC-SVC-011, TC-SVC-012 |
| AC-02.2 | TC-SVC-013 |
| AC-02.3 | TC-SVC-014 |
| AC-03.1 | TC-SVC-015 |
| AC-03.2 | TC-SVC-015, TC-SVC-016, TC-SVC-017, TC-SVC-018, TC-SVC-023 |
| AC-03.3 | TC-SVC-019, TC-SVC-020, TC-SVC-021 |
| AC-03.4 | TC-SVC-022 |
| AC-04.1 | TC-SVC-025, TC-SVC-027 |
| AC-04.2 | TC-SVC-026 |
| AC-05.1 | TC-SVC-028, TC-SVC-029, TC-SVC-030, TC-SVC-032, TC-SVC-036 |
| AC-05.2 | TC-SVC-028, TC-SVC-029, TC-SVC-030 |
| AC-05.3 | TC-SVC-031 |
| AC-05.4 | TC-SVC-029, TC-SVC-033, TC-SVC-034 |
| AC-06.1 | TC-SVC-037 |
| AC-06.2 | TC-SVC-038, TC-SVC-039, TC-SVC-042 |
| AC-06.3 | TC-SVC-040 |
| AC-07.1 | TC-SVC-043, TC-SVC-044, TC-SVC-046 |
| AC-07.2 | TC-SVC-045 |
| AC-08.1 | TC-SVC-047, TC-SVC-048 |
| BR-1 | TC-SVC-011, TC-SVC-016 |
| BR-2 | TC-SVC-017, TC-SVC-018 |
| BR-3 | TC-SVC-034, TC-SVC-038 |
| §3 permissions (private incidents) | TC-SVC-020, TC-SVC-021, TC-SVC-035, TC-SVC-041 |

### 3.2 Testable non-functional requirements

| NFR | Test cases |
|---|---|
| NFR-02 (page load < 2 s p95) | TC-SVC-024 |
| NFR-03 (live within 2 s) | TC-SVC-022, TC-SVC-040 |
| NFR-05 (attachment security, private incidents server-side) | TC-SVC-021, TC-SVC-033, TC-SVC-035 |
| NFR-07 (attachments deleted with incident) | TC-SVC-034, TC-SVC-045 |
| NFR-09 (status not by color alone) | TC-SVC-014, TC-SVC-049 |

## 4. Test cases

Columns: ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes.

### 4.1 FR-SVC-01 — Service catalog (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-001 | Admin creates a service with all fields | AC-01.1 | Integration | P0 | Logged in as Priya Nair (Admin); teams exist | 1) Create "Search API" with description, owning team Web, tier 2, dependency Auth Service, runbook URL, two dashboard URLs. 2) Read it back. | Service saved with every field exactly as entered; it appears in the catalog list; current status Operational. | |
| TC-SVC-002 | Owning team is required | AC-01.2 | Unit + Integration | P0 | Admin logged in | 1) Submit a new service with a name but no owning team. | Request rejected with a validation error on "Owning team"; no service created. | UI shows the inline error (design Screen 2). |
| TC-SVC-003 | Responder cannot create a service | AC-01.1, §3 | Integration | P0 | Logged in as Alex Chen (Responder) | 1) Call the create-service API directly. | HTTP 403; no service created. | Server-side check, not only hidden button. |
| TC-SVC-004 | Viewer cannot edit or delete a service | AC-01.1, §3 | Integration | P0 | Logged in as Jordan Lee (Viewer) | 1) Call edit on Payments API. 2) Call delete on Payments API. | Both return HTTP 403; service unchanged. | |
| TC-SVC-005 | Admin edits and deletes a service | AC-01.1 | Integration | P0 | Admin; a service "Temp Service" with no incidents | 1) Change its tier and runbook URL. 2) Delete it. | Edit saved; after delete it no longer appears in catalog or status dashboard. | |
| TC-SVC-006 | Dependencies must be other catalog services | AC-01.1 | Unit | P0 | Admin | 1) Set Checkout Web dependencies to Payments API and Auth Service. 2) Try adding a dependency on a service that does not exist. 3) Try adding Checkout Web as its own dependency. | Step 1 saved. Steps 2 and 3 rejected with a validation error. | "Other services" wording in AC-01.1. |
| TC-SVC-007 | Viewer browses the catalog | AC-01.3 | E2E | P0 | Logged in as Jordan Lee (Viewer) | 1) Open Services. 2) Open Payments API. | All six fixture services listed with name, owning team, tier and current status; detail page shows description, dependencies, runbook and dashboard links; no Add/Edit/Delete controls. | |
| TC-SVC-008 | Search the catalog, including empty result | AC-01.3 | E2E | P0 | Any user | 1) Search "pay". 2) Search "zzz". | Step 1 shows Payments API only. Step 2 shows the empty state "No services match "zzz"". | |
| TC-SVC-009 | Service changes are audited | AC-01.4 | Integration | P1 | Admin; audit log available from `01` | 1) Create, edit and delete a service. | Three audit entries, each with actor, action, target, before and after values, timestamp. | FR-ADM-05 is P1; audit entries are written from MVP if `01` provides audit write earlier. |

### 4.2 FR-SVC-02 — Affected services on an incident (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-010 | Responder sets two affected services with statuses | AC-02.1 | Integration | P0 | Alex Chen; INC-2026-0042 with no services | 1) Add Payments API = Major Outage. 2) Add Checkout Web = Degraded. | Incident lists both services with those statuses. | |
| TC-SVC-011 | Status outside the vocabulary is rejected | AC-02.1, BR-1 | Unit | P0 | — | 1) Submit a service status of "Down". 2) Submit each of Operational, Degraded, Partial Outage, Major Outage. | Step 1 rejected with a validation error. Step 2 all accepted. | |
| TC-SVC-012 | Viewer cannot change affected services | AC-02.1, §3 | Integration | P0 | Jordan Lee (Viewer) | 1) Call the API to add Orders DB to INC-2026-0042. 2) Call the API to change Payments API status. | Both HTTP 403; incident unchanged. | |
| TC-SVC-013 | Service impact changes are on the timeline | AC-02.2 | Integration | P0 | Alex Chen; INC-2026-0042 | 1) Add Orders DB = Degraded. 2) Change Orders DB to Partial Outage. 3) Remove Orders DB. | Three timeline entries (via `05`), each with actor Alex Chen, time, service and old/new status. | |
| TC-SVC-014 | Service status shown with text and icon | AC-02.3, NFR-09 | E2E | P0 | INC-2026-0042 open | 1) View the incident and the status dashboard. 2) Inspect each status with color removed (grayscale). | Every status shows its glyph and text label ("✕ Major Outage", "◐ Degraded" etc.); meaning is clear in grayscale; contrast ≥ 4.5:1. | |

### 4.3 FR-SVC-03 — System status dashboard (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-015 | Dashboard lists every service; unaffected ones are Operational | AC-03.1, AC-03.2 | Integration | P0 | Fixture data | 1) Load the status dashboard as Jordan Lee. | All six services listed. Payments API = Major Outage, Checkout Web = Degraded, Reporting Service = Degraded; Orders DB, Notifications Worker = Operational. | Auth Service result for Jordan depends on private incident — see TC-SVC-020. |
| TC-SVC-016 | Most severe status across open incidents wins | AC-03.2, BR-1 | Unit | P0 | Fixture F-1 plus INC-2026-0042 | 1) Compute status of Payments API (Major Outage in one incident, Degraded in another). | Payments API = Major Outage. | Provisional reading, OP-1. |
| TC-SVC-017 | Resolved, Closed and Cancelled incidents do not count | AC-03.2, BR-2 | Unit | P0 | INC-2026-0038 (Resolved, Auth Service), INC-2026-0031 (Closed, Orders DB), a Cancelled incident on Notifications Worker | 1) Compute status of those services ignoring private incidents. | Orders DB and Notifications Worker = Operational; Auth Service gets nothing from INC-2026-0038. | |
| TC-SVC-018 | Mitigated incidents still count as open | AC-03.2, BR-2 | Unit | P0 | Fixture F-2 | 1) Compute Payments API status with only F-2 open. | Payments API = Partial Outage. | Provisional reading, OP-2. |
| TC-SVC-019 | Non-operational service links to its incidents | AC-03.3 | E2E | P0 | Fixture data, Alex Chen | 1) Open the dashboard. 2) Activate the Payments API row link. | Row shows "INC-2026-0042"; link opens that incident. | |
| TC-SVC-020 | Private incident link hidden from non-members | AC-03.3, §3 | E2E | P1 | INC-2026-0040 private on Auth Service; Jordan Lee not invited | 1) Jordan opens the dashboard. 2) Ravi Kumar (invited) opens the dashboard. 3) Priya Nair (Admin) opens it. | Jordan sees no link or title for INC-2026-0040. Ravi and Priya see the link. | Whether the private impact counts toward the status Jordan sees is not stated in Spec — reported as an inconsistency; status assertion for Jordan withheld. |
| TC-SVC-021 | Private incident impact not exposed by the API | AC-03.3, §3, NFR-05 | Integration | P1 | As TC-SVC-020 | 1) As Jordan, request the dashboard data and the service's affecting-incidents list via API. | No reference to INC-2026-0040 (no key, title or link) in any response. | |
| TC-SVC-022 | Dashboard updates live within 2 s | AC-03.4, NFR-03 | Integration / performance | P0 | Jordan's dashboard open; Alex on INC-2026-0042 | 1) Alex changes Checkout Web from Degraded to Partial Outage. 2) Measure time until Jordan's dashboard shows it, without refresh. | Shown within 2 s (p95 over 50 runs). | |
| TC-SVC-023 | Status recomputed on incident status change | AC-03.2, §7 | Integration | P0 | INC-2026-0041 open on Reporting Service | 1) Move INC-2026-0041 to Resolved (event from `04`). | Reporting Service becomes Operational on the dashboard within 2 s. | |
| TC-SVC-024 | Dashboard loads in under 2 s | NFR-02 | Integration / performance | P0 | Catalog with 200 services, 50 open incidents | 1) Load the dashboard 100 times. | p95 load < 2 s. | |

### 4.4 FR-SVC-04 — Dependency map (P2)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-025 | Dependents shown as potentially impacted on the dashboard | AC-04.1 | E2E | P2 | Auth Service affected by an open, non-private incident; Checkout Web depends on Auth Service and has no impact of its own | 1) Open the dashboard. | Checkout Web shows "Potentially impacted" with a text label and glyph, naming Auth Service. | |
| TC-SVC-026 | Potentially impacted does not change own status | AC-04.2 | Unit | P2 | As TC-SVC-025 | 1) Compute Checkout Web's status. | Status = Operational; the "potentially impacted" flag is separate. | |
| TC-SVC-027 | Dependents highlighted in the incident view | AC-04.1 | E2E | P2 | INC-2026-0042 with Payments API affected | 1) Open the incident. | Affected services panel lists Checkout Web under "Potentially impacted (depends on Payments API)". | |

### 4.5 FR-SVC-05 — Evidence (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-028 | Attach a link | AC-05.1, AC-05.2 | Integration | P0 | Mei Tanaka on INC-2026-0042 | 1) Attach a dashboard link with a label. | Attachment saved with kind link, the URL, uploader Mei Tanaka; listed under Evidence. | |
| TC-SVC-029 | Upload a screenshot and a file | AC-05.1, AC-05.2, AC-05.4 | Integration | P0 | Mei Tanaka | 1) Upload a PNG screenshot. 2) Upload a log file. | Kinds image and file; each stores a storage key in object storage; uploader recorded; both downloadable by permitted users. | |
| TC-SVC-030 | Attach a code snippet | AC-05.1, AC-05.2 | Integration | P0 | Alex Chen | 1) Attach a code snippet as text. | Snippet saved and shown in monospace; uploader recorded. | Which "kind" a snippet uses is not in the §8 list (link/file/image) — reported as inconsistency. |
| TC-SVC-031 | Attachment creates a timeline entry | AC-05.3 | Integration | P0 | As TC-SVC-028 | 1) Attach a link. | One timeline entry "Mei Tanaka attached …" with time. | |
| TC-SVC-032 | Viewer cannot attach evidence | AC-05.1, §3 | Integration | P0 | Jordan Lee | 1) Call attach API on INC-2026-0042. | HTTP 403; nothing stored in database or object storage. | |
| TC-SVC-033 | Files are encrypted at rest | AC-05.4, NFR-05 | Integration | P0 | File uploaded | 1) Inspect the stored object metadata. | Object stored with encryption at rest enabled; no public URL; download only through the authenticated app. | |
| TC-SVC-034 | Attachments deleted with the incident | AC-05.4, BR-3, NFR-07 | Integration | P0 | Closed incident with one file and one link; retention purge triggered via `11` | 1) Run the deletion hook for the incident. | Attachment records and stored objects are gone; "what we know" summary and its history are gone. | |
| TC-SVC-035 | Private incident evidence hidden from non-members | §3, NFR-05 | Integration | P1 | INC-2026-0040 has a file | 1) Jordan requests the evidence list and the file download. | HTTP 403 on both. Ravi Kumar (invited) and Priya (Admin) get the file. | |
| TC-SVC-036 | File size and type limits | AC-05.1 | Integration | P0 | — | — | — | **Blocked by OP-3.** |

### 4.6 FR-SVC-06 — "What we know" summary (P0)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-037 | Summary is pinned at the top | AC-06.1 | E2E | P0 | INC-2026-0042 with a summary | 1) Open the incident and scroll the page. | One "What we know" panel is shown at the top of the incident page above the timeline. | |
| TC-SVC-038 | Responder edits the summary; timeline records it | AC-06.2, BR-3 | Integration | P0 | Alex Chen | 1) Edit the summary. 2) Edit it again. | Summary shows latest text; two timeline entries each with Alex Chen and time; earlier text kept in timeline history. | |
| TC-SVC-039 | Viewer cannot edit the summary | AC-06.2, §3 | Integration | P0 | Jordan Lee | 1) Call the edit-summary API. | HTTP 403; summary unchanged. UI shows the panel read-only with no Edit button. | |
| TC-SVC-040 | Summary edits appear live within 2 s | AC-06.3, NFR-03 | Integration / performance | P0 | Jordan viewing INC-2026-0042 | 1) Alex saves a new summary. | Jordan sees it within 2 s without refresh (p95 over 50 runs). | |
| TC-SVC-041 | Private incident summary hidden | §3, NFR-05 | Integration | P1 | INC-2026-0040 | 1) Jordan requests the summary via API. | HTTP 403. | |
| TC-SVC-042 | Edit time shown in viewer's zone | AC-06.2 | E2E | P0 | Edit stored at 09:14 UTC; viewer zone IST | 1) View "Last edited". | Shows "14:44 IST" with the editor's name; UTC value available on hover/tooltip text. | Display rule FR-DOC-05 owned by `05`. |

### 4.7 FR-SVC-07 — Recent incidents on the same service (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-043 | Incident view lists other recent incidents on the same service | AC-07.1 | E2E | P1 | INC-2026-0042 on Payments API; another retained incident on Payments API | 1) Open INC-2026-0042. | "Recent incidents on these services" lists the other incident (key, title, severity, status), not INC-2026-0042 itself. | |
| TC-SVC-044 | Service page lists recent incidents | AC-07.1 | E2E | P1 | Auth Service; INC-2026-0038 | 1) Open Auth Service page as Alex. | INC-2026-0038 listed. | |
| TC-SVC-045 | Only retained and permitted incidents listed | AC-07.2, NFR-07 | Integration | P1 | An incident on Orders DB purged by `11`; INC-2026-0040 private on Auth Service | 1) As Jordan, list recent incidents for Orders DB and Auth Service. | Purged incident not listed; INC-2026-0040 not listed for Jordan; listed for Ravi. | |
| TC-SVC-046 | How far back and how many | AC-07.1 | Integration | P1 | — | — | — | **Blocked by OP-4.** |

### 4.8 FR-SVC-08 — Runbook in the incident view (P1)

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-047 | Runbook content shown in the incident view | AC-08.1 | E2E | P1 | Payments API has a runbook URL | 1) Open INC-2026-0042. | The runbook content is visible inside the incident view (not only a link). | **Blocked by OP-5** (embed vs preview). |
| TC-SVC-048 | No runbook panel for services without a runbook link | AC-08.1 | E2E | P1 | Checkout Web has no runbook URL | 1) Open INC-2026-0042. | Runbook area shows Payments API only; Checkout Web shows "No runbook linked". | |

### 4.9 Cross-cutting

| ID | Title | Traces to | Level | Priority | Preconditions | Steps | Expected result | Notes |
|---|---|---|---|---|---|---|---|---|
| TC-SVC-049 | Accessibility of catalog and dashboard | NFR-09, AC-02.3 | E2E | P0 | — | 1) Run an automated WCAG 2.1 AA scan on Services, dashboard and incident panels. 2) Navigate by keyboard only. | No AA violations; every control reachable with visible focus; status always text + glyph. | |
