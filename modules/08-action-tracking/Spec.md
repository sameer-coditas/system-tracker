# Module 08 — Action Tracking — Specification

| Field | Value |
|---|---|
| Module | `08-action-tracking` |
| Source | requirement.md v1.1 — §5.5 FR-ACT-01 to FR-ACT-08, §8 (ActionItem), US-4, US-5, NFR-03, NFR-07 |
| Priorities covered | P0, P1, P2 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Make sure every piece of work in and after an incident has an owner, a status and a due time: mitigation tasks during the incident, follow-ups after it, a personal "my action items" view, overdue reminders and follow-up reporting.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-ACT-01 | Create action items inside an incident with title, description, owner, due time, priority. | P0 |
| FR-ACT-02 | Action item types: **Mitigation** (during the incident) and **Follow-up** (after the incident, usually from the postmortem). | P0 |
| FR-ACT-03 | Action item status: Open, In Progress, Blocked, Done, Won't Do (with reason). | P0 |
| FR-ACT-04 | Action item changes appear on the incident timeline. | P0 |
| FR-ACT-05 | Owners are notified on assignment and when an item is overdue. | P1 |
| FR-ACT-06 | "My action items" view across all incidents for the logged-in user. | P0 |
| FR-ACT-07 | Follow-up action items can be exported to / synced with an external tracker (e.g., Jira) with a back-link. Items still open when their incident nears its deletion date (90 days after closure, NFR-07) must be moved to such a tracker to keep them. | P2 |
| FR-ACT-08 | Report of open follow-up items by team and age. | P1 |

### 2.2 Out of scope

- General-purpose ticketing for non-incident work (§2.2).
- Jira connection setup → `02-notifications-integrations` (FR-INT-05).
- Postmortem document → `09-postmortem` (it creates follow-up items through this module).
- Pre-deletion warnings to owners → `11-data-retention` (FR-ADM-07).

## 3. Actors and permissions

| Action | Admin | Responder | Viewer |
|---|---|---|---|
| Create, edit, reassign action items | ✔ | ✔ | ✘ |
| Change status of an item | ✔ | ✔ (OP-2) | ✘ |
| Be an action item owner | ✔ | ✔ | OP-3 |
| See action items (non-private incident) | ✔ | ✔ | ✔ |
| "My action items" | ✔ | ✔ | ✔ |
| Export/sync to Jira (P2) | ✔ | ✔ | ✘ |
| Follow-up report | ✔ | ✔ | ✔ (OP-5) |

## 4. Functional requirements and acceptance criteria

### FR-ACT-01 — Create (P0)
- AC-01.1 Fields: title, description, owner, due time, priority (§8 ActionItem: id, incident, type, title, description, owner, priority, due at, status, external link).
- AC-01.2 Every action item belongs to one incident.
- AC-01.3 Creating an item is reachable within ≤ 3 clicks from the incident page (NFR-08).
- AC-01.4 New items appear for all viewers within 2 s (NFR-03).

### FR-ACT-02 — Types (P0)
- AC-02.1 Type is Mitigation or Follow-up.
- AC-02.2 Items created from the postmortem are Follow-up (FR-PM-06).

### FR-ACT-03 — Status (P0)
- AC-03.1 Statuses: Open, In Progress, Blocked, Done, Won't Do.
- AC-03.2 New items start as Open.
- AC-03.3 Won't Do requires a reason.

### FR-ACT-04 — Timeline (P0)
- AC-04.1 Creating an item and changing its status, owner, due time or other fields creates a timeline entry on its incident (US-4).

### FR-ACT-05 — Notifications (P1)
- AC-05.1 The owner is notified when assigned (US-4).
- AC-05.2 The owner is notified when the item becomes overdue (due time passed and status not Done/Won't Do).
- AC-05.3 Channels per `02-notifications-integrations`.

### FR-ACT-06 — My action items (P0)
- AC-06.1 Lists all items owned by the logged-in user across all incidents, with incident, type, status, due time.
- AC-06.2 Follow-ups added in a postmortem appear here for their owners (US-5).
- AC-06.3 Overdue items are clearly marked (text, not color alone — NFR-09).

### FR-ACT-07 — External tracker (P2)
- AC-07.1 A Follow-up item can be exported/synced to Jira (or similar); the external link is stored and shown, and the external issue links back.
- AC-07.2 Items still open as the incident nears its deletion date are flagged so they can be moved to the external tracker (warning itself sent by `11`).

### FR-ACT-08 — Follow-up report (P1)
- AC-08.1 Report of open Follow-up items grouped by team and by age.
- AC-08.2 Only retained incidents are included; private incidents only for permitted users.

## 5. Business rules

- BR-1 "Open" for reporting = status Open, In Progress or Blocked.
- BR-2 Action items follow their incident's privacy and are deleted with it (NFR-07).
- BR-3 All due times are stored in UTC and shown in the user's zone (FR-DOC-05).

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| ActionItem | Owned | id, incident, type, title, description, owner, priority, due at, status, won't-do reason, external link |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Users/teams (`01`), incidents (`04`) |
| Uses | Send notification (`02`), Jira connector (`02`) |
| Emits | Item created / changed → `05` timeline |
| Provides | Create follow-up → `09`; my open items → `10` home; open items for an incident → `11` warnings |

## 8. Non-functional requirements that apply

NFR-03, NFR-07, NFR-08, NFR-09.

## 9. Related user stories

US-4, US-5.

## 10. Dependencies

`01`, `02`, `04`, `05`.

## 11. Open points

- **OP-1** Allowed priority values for action items are not specified.
- **OP-2** Whether only the owner (or IC) can change an item's status is not specified; this spec allows any responder.
- **OP-3** Whether Viewers can own action items is not specified.
- **OP-4** "By team" in FR-ACT-08 — the owner's team or the affected service's team — is not specified; owners may belong to several teams.
- **OP-5** Whether Viewers can see the follow-up report is not specified.
- **OP-6** Whether due time is mandatory is not specified (Goal 4 says every item has one, suggesting yes).
