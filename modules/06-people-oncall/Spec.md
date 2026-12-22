# Module 06 — People, Roles & On-call — Specification

| Field | Value |
|---|---|
| Module | `06-people-oncall` |
| Source | requirement.md v1.1 — §5.2 FR-PPL-01 to FR-PPL-10, §7 (paging), §8 (OnCallRota, OnCallOverride, IncidentRole), US-1, NFR-02, NFR-03 |
| Priorities covered | P0, P1 |
| Status | Draft |

> **Rule:** this spec restates `requirement.md`. If the two disagree, `requirement.md` wins and this file must be corrected. Anything `requirement.md` does not decide is listed under §11 *Open points* and must not be invented during implementation.

## 1. Purpose

Get the right people onto an incident and keep clear who is doing what: incident roles, joining and following, the built-in on-call rota, paging and escalation, a live "who's here" list and the war-room link.

## 2. Scope

### 2.1 In scope

| ID | Requirement (from requirement.md) | Priority |
|---|---|---|
| FR-PPL-01 | The declarer becomes the initial Incident Commander; IC can be reassigned at any time. | P0 |
| FR-PPL-02 | Roles (IC, Comms Lead, Scribe, SME) can be assigned to users; one IC per incident at a time. | P0 |
| FR-PPL-03 | Users can join an incident as a responder or follow it as an observer. | P0 |
| FR-PPL-04 | The IC can page/notify a team or individual from inside the incident. | P0 |
| FR-PPL-05 | Each service has an owning team; declaring an incident against a service notifies that team's current on-call engineer from the built-in rota (FR-PPL-06). | P0 |
| FR-PPL-06 | **Built-in on-call rota** per team: primary and secondary on-call, weekly (or configurable) rotation, and temporary overrides (swaps, leave). This is the only source of on-call information; no external on-call tool is used. | P0 |
| FR-PPL-07 | "Who's on call now" view per team, plus each user's upcoming on-call shifts. | P0 |
| FR-PPL-08 | Escalation: if a page is not acknowledged within a configurable time (default 5 min for SEV1), escalate from primary to secondary, then to the team lead. Pages go by email, Slack DM and in-app notification only; no SMS or phone calls. | P1 |
| FR-PPL-09 | The incident page shows a live "who's here" list with each person's role. | P0 |
| FR-PPL-10 | A conference/war-room link (video call URL) can be attached and is prominently shown. | P1 |

### 2.2 Out of scope

- External on-call tools (PagerDuty, Opsgenie) and SMS/phone paging (§2.2).
- Notification delivery itself → `02-notifications-integrations`.
- Global roles (Admin/Responder/Viewer) → `01-access-administration`.

## 3. Actors and permissions

| Action | Admin | IC | Responder | Viewer |
|---|---|---|---|---|
| Manage rotas and overrides | ✔ | — | ✘ (see OP-6) | ✘ |
| View "who's on call now", own upcoming shifts | ✔ | ✔ | ✔ | ✔ |
| Assign / reassign incident roles | ✔ (OP-1) | ✔ | ✘ | ✘ |
| Join as responder | ✔ | ✔ | ✔ | ✘ |
| Follow as observer | ✔ | ✔ | ✔ | ✔ |
| Page a team or individual from the incident | ✔ (OP-1) | ✔ | ✘ | ✘ |
| Acknowledge a page sent to self | ✔ | ✔ | ✔ | — |
| Set war-room link | ✔ | ✔ | ✔ (OP-5) | ✘ |

## 4. Functional requirements and acceptance criteria

### FR-PPL-01 — Initial IC (P0)
- AC-01.1 On declaration, the declarer is assigned the IC role.
- AC-01.2 The IC can be reassigned at any time; the previous IC's role ends (unassigned at is set).
- AC-01.3 Each assignment records who assigned it and when (§8 IncidentRole) and creates a timeline entry.

### FR-PPL-02 — Incident roles (P0)
- AC-02.1 Roles: Incident Commander, Communications Lead, Scribe, Subject-Matter Expert.
- AC-02.2 Exactly one IC at a time; assigning a new IC replaces the old one in one step.
- AC-02.3 Assigned users are notified.

### FR-PPL-03 — Join / follow (P0)
- AC-03.1 A Responder or Admin can join an incident as a responder.
- AC-03.2 Any user with access can follow as an observer (read-only; receives the incident's notifications).
- AC-03.3 Joining or leaving is shown on the timeline.

### FR-PPL-04 — Page from the incident (P0)
- AC-04.1 The IC can page a team (its current primary on-call) or a named individual from the incident page.
- AC-04.2 A page is delivered in-app, by email and by Slack DM (Slack is P1 per FR-INT-02).
- AC-04.3 The page and its acknowledgement are recorded on the timeline.

### FR-PPL-05 — Auto-page owning team (P0)
- AC-05.1 When an incident is declared or a service is added to it, the current primary on-call of each affected service's owning team is paged, following the severity's paging rule (§7): SEV1/SEV2 immediately at all hours, SEV3 during business hours, SEV4 no page.
- AC-05.2 The page is sent within 30 s of declaration (US-1, NFR-02).
- AC-05.3 The first acknowledgement sets the incident's "acknowledged at".

### FR-PPL-06 — Built-in rota (P0)
- AC-06.1 Each team can have a rota with: rotation length (default weekly, configurable), start date, ordered members giving primary and secondary, handoff time and time zone (§8 OnCallRota).
- AC-06.2 Overrides replace one user with another for a time range with a reason (swaps, leave) (§8 OnCallOverride).
- AC-06.3 The rota computes, for any moment, the primary and secondary on-call of a team, applying overrides.
- AC-06.4 Handoffs happen at the configured handoff time in the rota's time zone.
- AC-06.5 No external on-call source is used.

### FR-PPL-07 — On-call views (P0)
- AC-07.1 "Who's on call now" shows each team's current primary and secondary.
- AC-07.2 Each user can see their own upcoming shifts.

### FR-PPL-08 — Escalation (P1)
- AC-08.1 If a page is not acknowledged within the configured time (default 5 minutes for SEV1), it escalates to the secondary, and if still unacknowledged, to the team lead.
- AC-08.2 Acknowledging (web or Slack, FR-INT-06) stops escalation.
- AC-08.3 Each escalation step is recorded on the timeline.
- AC-08.4 Channels: email, Slack DM and in-app only.

### FR-PPL-09 — Who's here (P0)
- AC-09.1 The incident page lists the people currently involved with each person's role.
- AC-09.2 The list updates live within 2 s (NFR-03).

### FR-PPL-10 — War-room link (P1)
- AC-10.1 A video call URL can be attached to the incident.
- AC-10.2 It is shown prominently in the incident header.

## 5. Business rules

- BR-1 One IC per incident at any moment.
- BR-2 Paging respects §7 per severity; a severity change by an Admin applies the new paging rule at once (US-1a).
- BR-3 The rota is the only on-call source (§15 decision 1).

## 6. Data

| Entity (§8) | Ownership | Fields |
|---|---|---|
| OnCallRota | Owned | id, team, rotation length, start date, ordered members (primary/secondary), handoff time and timezone |
| OnCallOverride | Owned | id, rota, user, replaces user, start, end, reason |
| IncidentRole | Owned | incident, user, role, assigned at, assigned by, unassigned at |
| Page (record) | Owned | incident, target, sent at, acknowledged by/at, escalation step |
| Incident participants (responder/observer) | Owned | incident, user, kind |
| Incident.acknowledged at, war-room URL | Written | on Incident |

## 7. Interfaces with other modules

| Direction | Interface |
|---|---|
| Consumes | Incident declared / service added / severity changed (`04`); service owning team (`03`); teams (`01`); severity paging rules (`01`) |
| Uses | Send notification (`02`); Slack acknowledge action (`02`) |
| Emits | Role assigned, joined/left, page sent, page acknowledged, escalated → `05`; acknowledged at → `05` metrics |
| Provides | Current IC and Comms Lead → `07` (reminders), `09` (postmortem owner default) |

## 8. Non-functional requirements that apply

NFR-02 (page within 30 s), NFR-03 (live who's here), NFR-08 (mobile for on-call), NFR-10/11 (delivery retries, degraded mode).

## 9. Related user stories

US-1 (declarer becomes IC; on-call paged within 30 s), US-4 (IC assigns people).

## 10. Dependencies

`01`, `02`, `03`, `04`, `05`.

## 11. Open points

- **OP-1** Who besides the IC may assign roles and page (e.g., Admins) is not specified.
- **OP-2** Escalation default times for SEV2/SEV3 are not specified (only SEV1 = 5 min).
- **OP-3** "Business hours" for SEV3 paging (hours, days, time zone) is not defined.
- **OP-4** What happens when a team has no rota or no one on call (e.g., notify team lead) is not specified.
- **OP-5** Who can set the war-room link is not specified.
- **OP-6** Whether team leads (not only Admins) can manage their team's rota is not specified; FR-ADM-03 gives it to Admins.
- **OP-7** Whether one user can hold several roles, and whether several SMEs/Scribes are allowed, is not specified.
