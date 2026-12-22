# Module 05 — Timeline & Documentation — Specification

| Field | Value |
|---|---|
| Module | `05-timeline-documentation` |
| Source | requirement.md v1.1 — §5.6 FR-DOC-01 to FR-DOC-07, §8 (TimelineEntry), NFR-03, NFR-06, NFR-07 |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Keep one automatic, append-only, time-stamped record of everything that happens in an incident, let responders add notes and mark key events, compute response metrics, and export the incident.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-DOC-01 | Every incident has an automatic, append-only timeline: creation, status/severity changes, role changes, updates, action items, attachments, notes. | P0 |
| FR-DOC-02 | Responders can add manual timeline notes with an optional back-dated event time (e.g., "deploy at 14:02 caused the spike"). | P0 |
| FR-DOC-03 | Timeline entries can be flagged as **key events** (detection, root cause found, mitigation applied, resolved) to build the postmortem summary. | P1 |
| FR-DOC-04 | Timeline entries cannot be deleted; they can be corrected by a later entry or hidden by an admin with an audit record. | P0 |
| FR-DOC-05 | All times are stored in UTC and displayed in the user's time zone, with the zone shown. | P0 |
| FR-DOC-06 | Key metrics are computed automatically: time to detect (TTD), time to acknowledge (TTA), time to mitigate (TTM), time to resolve (TTR). | P1 |
| FR-DOC-07 | The full incident (summary, timeline, updates, actions) can be exported as Markdown and PDF. Exported files are outside System Tracker's retention control; the export screen says so. | P1 |

### 2.2 Out of scope

- The postmortem document → `09-postmortem` (it reads key events and metrics from here).
- Discussion comments (FR-COM-09) → `07-communication`; they are not timeline entries unless that module records them.
- Deletion of timeline entries at end of retention → `11-data-retention` (the only way entries are removed).

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| View timeline (non-private incident) | ✔ | ✔ | ✔ |
| Add note (with optional back-dated event time) | ✔ | ✔ | ✘ |
| Add correction entry | ✔ | ✔ | ✘ |
| Flag/unflag key event | ✔ | ✔ | ✘ |
| Hide an entry (with reason, audited) | ✔ | ✘ | ✘ |
| Export Markdown / PDF | ✔ | ✔ | see OP-3 |

## 4. Functional requirements and acceptance criteria

### FR-DOC-01 — Automatic, append-only timeline (P0)
- AC-01.1 A timeline entry is created automatically for: incident creation, status changes, severity changes and requests, role changes, status updates, action item changes, attachments, notes (and the other changes other modules emit, e.g., edits, merges).
- AC-01.2 Each entry stores: id, incident, type (system/note/update/action/attachment), actor, event time, recorded time, body, key-event flag, hidden flag (§8).
- AC-01.3 Entries are shown in chronological order of event time.
- AC-01.4 New entries appear for all viewers within 2 s without refresh (NFR-03).
- AC-01.5 No API or UI can edit an entry's body or delete an entry (NFR-06).

### FR-DOC-02 — Manual notes (P0)
- AC-02.1 Responders can add a note; event time defaults to now and can be set to an earlier time.
- AC-02.2 Recorded time is always the real time the note was saved; both times are kept.
- AC-02.3 Back-dated notes appear in the timeline at their event time and are visibly marked as back-dated.
- AC-02.4 Adding a note is reachable within ≤ 3 clicks (NFR-08).

### FR-DOC-03 — Key events (P1)
- AC-03.1 Any entry can be flagged as a key event with one of: detection, root cause found, mitigation applied, resolved.
- AC-03.2 Flagging and unflagging are themselves recorded.
- AC-03.3 Key events are available to `09-postmortem` to pre-fill its Timeline section (FR-PM-02).

### FR-DOC-04 — No deletion; correction and hiding (P0)
- AC-04.1 There is no delete action for timeline entries.
- AC-04.2 A responder can add a correction entry that references the entry it corrects; the original stays visible with a "corrected" marker.
- AC-04.3 An Admin can hide an entry with a reason; hidden entries are not shown to non-Admins; the hide action writes an audit record (FR-ADM-05).

### FR-DOC-05 — Time zones (P0)
- AC-05.1 All times are stored in UTC.
- AC-05.2 All times are displayed in the viewing user's time zone (from their profile) with the zone shown (e.g., `14:02 IST`).

### FR-DOC-06 — Metrics (P1)
- AC-06.1 TTD, TTA, TTM and TTR are computed automatically from the incident's timestamps (impact start, detected at, declared at, acknowledged at, mitigated at, resolved at) — exact formulas per OP-1.
- AC-06.2 Metrics update when the underlying timestamps change.
- AC-06.3 A metric whose timestamps are missing shows "—", not zero.
- AC-06.4 Metrics are available to `09-postmortem` and `10-dashboards-reporting` (MTTA/MTTR).

### FR-DOC-07 — Export (P1)
- AC-07.1 The full incident — summary, timeline, updates, action items — can be exported as Markdown and as PDF.
- AC-07.2 The export screen states that exported files are outside System Tracker's retention control.
- AC-07.3 Hidden entries are excluded from exports by non-Admins.
- AC-07.4 Private incidents can be exported only by permitted users.

## 5. Business rules

- BR-1 Append-only; the only removal is the retention purge of the whole incident (NFR-07).
- BR-2 Event time ≤ recorded time for back-dated notes (a note cannot be dated in the future).
- BR-3 Timeline visibility follows the incident's privacy.

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| TimelineEntry | Owned | id, incident, type, actor, event time, recorded time, body, key-event flag (+ key-event kind), hidden flag (+ hide reason), corrects entry (reference) |
| Incident metrics | Computed | TTD, TTA, TTM, TTR |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Events from 03, 04, 06, 07, 08, 09 → timeline entries |
| Provides | Timeline read (UI, export, search in `10`) |
| Provides | Key events and metrics → `09`, `10` |
| Uses | Audit write (`01`) for hide actions |

## 8. Non-functional requirements that apply

NFR-03 (live), NFR-06 (append-only, audited), NFR-07 (deleted only with incident), NFR-08 (note in ≤ 3 clicks), NFR-04 (200 concurrent viewers on a SEV1 timeline).

## 9. Related user stories

US-4 (changes appear on the timeline), US-5 (key events and metrics pre-fill postmortem), US-1a (severity request recorded).

## 10. Dependencies

`01` (users, time zones, audit), `04` (incidents).

## 11. Open points

- **OP-1** Exact metric formulas are not specified. Proposed for confirmation: TTD = detected at − impact start; TTA = acknowledged at − declared at; TTM = mitigated at − impact start; TTR = resolved at − impact start.
- **OP-2** Whether an Admin can un-hide an entry is not specified.
- **OP-3** Whether Viewers may export is not specified.
- **OP-4** Whether discussion comments (FR-COM-09) should also appear on the timeline is not specified.
