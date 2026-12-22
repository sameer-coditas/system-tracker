# UX Flows

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §3, §6, §9, NFR-08; module `design.html` / `ux-review.md` |

Click budget: core flows (declare, post update, add action, add note) take **≤ 3 clicks** from the incident page or home (NFR-08). Counts below start from the screen named in "Start".

## 1. Global navigation

```
┌───────────────────────────────────────────────────────────────────────┐
│ ◆ System Tracker   Home  Incidents  Status  On-call  My actions   [+ Declare]  🔔  (avatar) │
└───────────────────────────────────────────────────────────────────────┘
  Admin users also see:  Admin ▸ Users · Teams · Rotas · Services · Severities ·
                                 Cadences & templates · Integrations · Retention · Audit log
```

- **Declare** is a persistent primary button on every page (hidden for Viewers, PD-2 interim).
- The notification bell (02) is on every page.
- On mobile (≤ 640 px) the nav collapses to a bottom bar: Home, Incidents, **Declare**, My actions, More.

## 2. Flows by journey

### F1 — Declare an incident (Responder) · US-1

Start: any page. Budget: **2 clicks + typing**.

```
[+ Declare] ─▶ Declare dialog
                 • Title*            (type)
                 • Severity*         SEV1–SEV4 radio, each with definition + example (FR-ADM-04)
                 • Affected services (optional, multi-select)
                 • Description       (optional)
               [Declare incident] ─▶ Incident page INC-2026-0042
                                      • status Investigating, you are IC
                                      • toast: "Paged: Payments on-call (Alex Chen)"
```
Errors: missing title or severity → inline message; the form keeps what was typed. Network error → retry, no duplicate (idempotency key).

### F2 — Get the picture (Stakeholder) · US-2

Start: Slack/email link or `/status`.

```
Status page ─▶ service "Degraded" ─▶ incident summary (read-only)
                                     header: SEV, status, services, impact, IC,
                                     latest stakeholder update, next update due
            ─▶ [Subscribe] ─▶ incident / service / all SEV1–2 · email / Slack
```
Viewers see no edit controls; only their own subscriptions are editable.

### F3 — Work the incident (Responder / IC)

Start: incident page. Header is pinned; the body has tabs.

```
Incident page
 ├─ Header: SEV badge · status · services · IC · next update due · [Change status] [Request severity change]
 ├─ "What we know" (pinned, editable)
 ├─ Tabs: Overview | Timeline | Updates | Actions | People | Postmortem
 │
 ├─ Add note        Timeline ▸ [Add note] ▸ text, optional event time ▸ [Save]        (3 clicks)
 ├─ Add evidence    Overview ▸ [Add evidence] ▸ link / file / image ▸ [Attach]
 ├─ Add action      Actions ▸ [Add action] ▸ title, owner, due, type ▸ [Create]        (3 clicks)
 ├─ Assign role     People ▸ role ▸ [Assign] ▸ user                                     (IC)
 ├─ Page someone    People ▸ [Page] ▸ team or person ▸ [Page now]                        (IC)
 └─ Join / follow   [Join as responder] / [Follow]
```

### F4 — Severity change · US-1a

```
Responder / IC:  header SEV badge (read-only) ▸ [Request change] ▸ target SEV + reason ▸ [Send request]
                 → banner on incident: "Severity change requested: SEV3 → SEV1" (pending)
Admin:           notification ▸ incident ▸ banner [Approve] / [Reject] (+ reason)
                 or header SEV ▸ [Change severity] ▸ new SEV + reason ▸ [Save]
                 → timeline records requester, Admin, old → new, reason; new cadence/paging apply
```

### F5 — Post an update (Comms Lead) · US-3

Start: incident page or reminder notification. Budget: **3 clicks**.

```
Updates ▸ [Post update] ▸ audience (Internal / Stakeholder) ▸ template (v1) ▸
  status · impact · what's being done · next update time ▸ [Publish]
→ subscribers notified; "Next update due 15:30 IST" in header; overdue badge clears
```

### F6 — Lifecycle

```
Investigating ─▶ Identified ─▶ Mitigated ─▶ Resolved ─▶ Closed
     (forward skips allowed; Cancel with reason before Resolved;
      Resolved → Investigating within 72 h; Closed needs published postmortem if required)
[Change status] ▸ target state (only valid targets enabled) ▸ note ▸ [Confirm]
```
Invalid targets are shown disabled with the reason, not hidden, so users learn the rules.

### F7 — Postmortem (Service owner / IC) · US-5

```
Resolve SEV1/2 ─▶ draft created, owner = IC, due = +5 business days
Incident ▸ Postmortem tab ▸ [Open editor] ▸ edit sections ▸ add follow-ups ▸ [Send for review] ▸ [Publish]
→ follow-ups appear in each owner's My actions; [Close incident] becomes available
```

### F8 — Get paged (On-call engineer, mobile)

```
Slack DM / email / in-app ─▶ incident page (mobile) ─▶ [Acknowledge] ─▶ [Join as responder]
```
If not acknowledged in time: escalate to secondary, then team lead (v1).

### F9 — My work

`/me/actions`: open action items across incidents, overdue first. Each row links to its incident.

### F10 — Administer (Admin)

`Admin ▸ section ▸ list ▸ [New] / row ▸ edit drawer ▸ [Save]`. The same list → drawer pattern is used for users, teams, rotas, services, severities, templates, integrations and tokens.

### F11 — Before deletion

```
14 days before purge: IC + open-action owners notified; banner "Deletes on 2027-03-15" on the incident
Incident ▸ [Export] (MD / PDF) — screen states the export is outside retention control
Open follow-ups ▸ [Export to Jira] (P2)
```

## 3. States every screen must handle

| State | Pattern |
|---|---|
| Loading | Skeleton matching the layout; no spinner-only pages |
| Empty | One line explaining what goes here plus the primary action, e.g. "No action items yet. [Add action]" |
| Error | What failed, plus [Retry]; data already shown stays visible |
| Forbidden (403) | "You don't have access to this incident." No details of private incidents leak |
| Read-only (Viewer) | Controls hidden; a subtle "View only" label in the header |
| Degraded (02) | Top banner: "Slack delivery is failing. In-app notifications still work." |
| Real-time reconnecting | Small inline indicator; content stays usable |
