# Module 09 — Postmortem — Specification

| Field | Value |
|---|---|
| Module | `09-postmortem` |
| Source | requirement.md v1.1 — §5.7 FR-PM-01 to FR-PM-08, §6 (Close rule), §7 (postmortem column), §8 (Postmortem), US-5, FR-ADM-08 |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Turn the incident record into a blameless post-incident review: pre-filled from the timeline, owned, reviewed, published, with follow-up actions tracked to closure and root causes categorized for trends.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-PM-01 | A postmortem is required for SEV1 and SEV2 incidents (configurable) and optional for others. | P0 |
| FR-PM-02 | The postmortem is pre-filled from the incident: summary, impact, timeline key events, responders, metrics. | P0 |
| FR-PM-03 | Default blameless template sections: Summary, Impact, Timeline, Root Cause(s), Contributing Factors, What Went Well, What Went Poorly, Where We Got Lucky, Action Items. | P0 |
| FR-PM-04 | Postmortem has an owner and a due date (default 5 business days after resolution). | P0 |
| FR-PM-05 | Postmortem status: Draft, In Review, Published. Reviewers can comment on the draft. | P1 |
| FR-PM-06 | Follow-up action items created in the postmortem are linked to the incident and tracked under §5.5. | P0 |
| FR-PM-07 | Root cause categories (e.g., deploy/change, config, capacity, dependency, hardware, human process, unknown) for trend reporting. | P1 |
| FR-PM-08 | An incident cannot move to **Closed** until its required postmortem is Published (admins can override with a reason). | P1 |

### 2.2 Out of scope

- Action item tracking itself → `08-action-tracking`.
- Key events and metrics computation → `05-timeline-documentation`.
- Reminders for incidents stuck in Resolved > 30 days → `11-data-retention` (FR-ADM-08).
- Root cause trend report → `10-dashboards-reporting` (uses categories from here).

## 3. Actors and permissions

| Action | Admin | Postmortem owner | Reviewer | Responder | Viewer |
|---|---|---|---|---|---|
| Configure which severities require a postmortem | ✔ | — | — | — | — |
| Create postmortem for an optional incident | ✔ | — | — | ✔ | ✘ |
| Edit draft | ✔ | ✔ | OP-2 | OP-2 | ✘ |
| Change owner / due date | ✔ | ✔ (OP-3) | ✘ | ✘ | ✘ |
| Add reviewers, move Draft → In Review → Published | ✔ | ✔ | ✘ | ✘ | ✘ |
| Comment on draft | ✔ | ✔ | ✔ | OP-4 | ✘ |
| Read published postmortem (non-private incident) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Override Close gate with reason | ✔ | ✘ | ✘ | ✘ | ✘ |

## 4. Functional requirements and acceptance criteria

### FR-PM-01 — Required vs optional (P0)
- AC-01.1 By default, SEV1 and SEV2 require a postmortem; SEV3 and SEV4 do not (§7). Admins can change which levels require one.
- AC-01.2 When an incident that requires a postmortem reaches Resolved, a draft is created automatically (US-5).
- AC-01.3 For incidents that do not require one, a responder can create one on demand.
- AC-01.4 If an Admin raises the severity of a Resolved incident to a level that requires a postmortem, a draft is created at that point (§6 allows severity changes before Closed).

### FR-PM-02 — Pre-fill (P0)
- AC-02.1 The draft is pre-filled with: incident summary, impact (FR-INC-10 fields), timeline key events (FR-DOC-03), responders and their roles (`06`), and metrics TTD/TTA/TTM/TTR (FR-DOC-06).
- AC-02.2 Pre-filled content is editable.

### FR-PM-03 — Template (P0)
- AC-03.1 Sections, in order: Summary, Impact, Timeline, Root Cause(s), Contributing Factors, What Went Well, What Went Poorly, Where We Got Lucky, Action Items.
- AC-03.2 Sections are rich text (§8).
- AC-03.3 The template states that the review is blameless.

### FR-PM-04 — Owner and due date (P0)
- AC-04.1 Owner defaults to the IC at resolution (US-5).
- AC-04.2 Due date defaults to 5 business days after "resolved at".
- AC-04.3 Owner and due date are shown on the postmortem and on the incident.

### FR-PM-05 — Status and review (P1)
- AC-05.1 Status: Draft → In Review → Published.
- AC-05.2 Reviewers can be added and can comment on the draft.
- AC-05.3 Status changes are recorded on the incident timeline.

### FR-PM-06 — Follow-up action items (P0)
- AC-06.1 Action items added in the Action Items section are created as **Follow-up** items in `08-action-tracking`, linked to the incident.
- AC-06.2 They appear in each owner's "My action items" (US-5).
- AC-06.3 The section shows each item's live status.

### FR-PM-07 — Root cause categories (P1)
- AC-07.1 A postmortem has a root cause category from a list: deploy/change, config, capacity, dependency, hardware, human process, unknown (the "e.g." list in requirement.md; see OP-5).
- AC-07.2 Category is available to `10` for the root cause breakdown report.

### FR-PM-08 — Close gate (P1)
- AC-08.1 An incident whose postmortem is required cannot move to Closed unless the postmortem is Published.
- AC-08.2 An Admin can override with a reason; the override is recorded on the timeline and in the audit log.
- AC-08.3 Incidents not requiring a postmortem can be closed without one.

## 5. Business rules

- BR-1 Postmortems are blameless (FR-PM-03).
- BR-2 The postmortem follows its incident's privacy and is deleted with it (NFR-07).
- BR-3 Due date and times stored in UTC; shown in user's zone.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| Postmortem | Owned | id, incident, owner, due date, status, sections (rich text), root cause category, reviewers |
| Postmortem comment | Owned | postmortem, author, body, created at |
| Postmortem-required setting per severity | Owned (config) | severity → required |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Incident resolved / severity changed (`04`); key events and metrics (`05`); responders and IC (`06`); impact fields (`04`) |
| Uses | Create Follow-up action item (`08`); send notification (`02`) |
| Provides | "Is postmortem published / required" → `04` Close gate; root cause category → `10`; postmortem owner → `11` reminders |
| Emits | Postmortem created / status changed → `05` |

## 8. Non-functional requirements that apply

NFR-03, NFR-05 (private), NFR-07, NFR-09.

## 9. Related user stories

US-5.

## 10. Dependencies

`01`, `02`, `04`, `05`, `06`, `08`.

## 11. Open points

- **OP-1** Whether "business days" excludes public holidays, and in which time zone, is not specified; this spec counts Monday–Friday.
- **OP-2** Who besides the owner can edit the draft is not specified.
- **OP-3** Whether the owner can reassign ownership or only Admins can is not specified.
- **OP-4** Whether any responder can comment, or only named reviewers, is not specified.
- **OP-5** The category list is given as examples ("e.g."); whether Admins can edit it is not specified.
- **OP-6** Whether a Published postmortem can still be edited is not specified.
- **OP-7** Whether the owner is notified when the postmortem is created and as the due date approaches is not specified.
