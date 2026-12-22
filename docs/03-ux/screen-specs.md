# Screen Specs

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `modules/*/design.html`, `modules/*/ux-review.md` |

Each module's `design.html` holds the full specification of its screens: layout, fields, states and sample data. This page is the index, plus the rules that apply to every screen spec.

## 1. What every screen spec must contain

| Item | Detail |
|---|---|
| Purpose | One line: who uses it and why |
| Entry points | How users get there (nav, link, notification) |
| Layout | Desktop and 360 px mobile |
| Content and fields | Each field with type, required/optional, validation message |
| Actions | Buttons, who can see each (Admin / Responder / Viewer), result |
| States | Loading, empty, error, forbidden, read-only, plus any domain states (pending request, overdue, deletes-on) |
| Real-time | What updates live |
| Accessibility notes | Labels, focus order, announcements |
| Traceability | Requirement IDs (FR / NFR / US) and module AC IDs |

## 2. Screen index

### Shell and shared

| Screen | Route | Owner | Spec |
|---|---|---|---|
| App shell, top/bottom nav, declare button, notification bell | all | 10 / 02 | [ux-flows §1](ux-flows.md#1-global-navigation) |
| Notification panel | overlay | 02 | `modules/02-notifications-integrations/design.html` Screen 1 |
| Degraded-mode banner | overlay | 02 | 02 Screen 2 |
| 403 / private incident | any | 01 / 04 | 01 Screen 8, 04 Screen 7 |

### 01 — Access & Administration · `modules/01-access-administration/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Sign-in (SSO, password fallback, error) | `/login` |
| 2 | Admin › Users list | `/admin/users` |
| 3 | Edit user | `/admin/users/:id` |
| 4 | Admin › Teams | `/admin/teams` |
| 5 | Admin › Severity levels | `/admin/severities` |
| 6 | Severity definitions on declare form | (in 04 Screen 1) |
| 7 | Admin › Audit log | `/admin/audit` |
| 8 | 403 on Admin URL | `/admin/*` |
| 9 | Mobile: sign-in, Users | — |

### 02 — Notifications & Integrations · `modules/02-notifications-integrations/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Notification bell and panel | overlay |
| 2 | Incident page in degraded mode | `/incidents/:key` |
| 3 | Admin › Integrations › Email and Slack | `/admin/integrations/delivery` |
| 4 | Admin › Integrations › Alert sources (v1) | `/admin/integrations/alerts` |
| 5 | Admin › Integrations › API tokens (v1) | `/admin/integrations/tokens` |
| 6 | Slack app messages (v1) | Slack |
| 7 | Outbound webhooks and Jira (P2) | `/admin/integrations/outbound` |
| 8 | 403 on Integrations | — |
| 9 | Mobile: notifications, degraded banner | — |

### 03 — Service Catalog · `modules/03-service-catalog/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Service catalog | `/services` |
| 2 | Service detail and edit (Admin) | `/services/:id` |
| 3 | System status dashboard | `/status` |
| 4 | Incident: what we know, affected services, evidence | `/incidents/:key` (Overview) |
| 5 | Add evidence dialog | dialog |
| 6 | Status dashboard mobile | — |

### 04 — Incident Management · `modules/04-incident-management/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Declare incident | dialog / `/incidents/new` |
| 2 | Incident page header | `/incidents/:key` |
| 3 | Change status dialog | dialog |
| 4 | Severity request / Admin decision | dialog + banner |
| 5 | Edit incident details | sheet |
| 6 | Merge and link (v1 / P2) | dialog |
| 7 | Private incident, not invited | `/incidents/:key` |
| 8 | Incident page mobile | — |

### 05 — Timeline & Documentation · `modules/05-timeline-documentation/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Incident timeline | `/incidents/:key` (Timeline) |
| 2 | Add back-dated note (validation) | dialog |
| 3 | Correct and hide entries (Admin) | inline |
| 4 | Key events and metrics (v1) | Timeline |
| 5 | Export incident (v1) | dialog |
| 6 | Viewer read-only, 403, new-incident state | — |
| 7 | Timeline mobile | — |

### 06 — People & On-call · `modules/06-people-oncall/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Incident: people, paging, war room | `/incidents/:key` (People) |
| 2 | Assign / reassign role | dialog |
| 3 | Page a team or person | dialog |
| 4 | Who's on call now, my upcoming shifts | `/on-call` |
| 5 | Manage rota and overrides (Admin) | `/admin/rotas/:id` |
| 6 | Viewer; private 403 | — |
| 7 | Paged on mobile: acknowledge | — |

### 07 — Communication · `modules/07-communication/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Updates and discussion | `/incidents/:key` (Updates) |
| 2 | Post update form | dialog |
| 3 | Internal status page (Viewer) | `/status` |
| 4 | Subscriptions | dialog, `/me/subscriptions` |
| 5 | Admin: cadences, templates, Slack channels | `/admin/communication` |
| 6 | Read-only and empty states | — |
| 7 | Updates on mobile | — |
| 8 | Pending approval, incident Slack channel (P2) | — |

### 08 — Action Tracking · `modules/08-action-tracking/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Action items panel | `/incidents/:key` (Actions) |
| 2 | Add / edit action item | dialog |
| 3 | My action items | `/me/actions` |
| 4 | Action items mobile | — |
| 5 | Open follow-up report (v1) | `/reports/follow-ups` |
| 6 | Export to Jira, deletion flag (P2) | — |
| 7 | Viewer read-only, 403 | — |

### 09 — Postmortem · `modules/09-postmortem/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Postmortem editor | `/incidents/:key/postmortem` |
| 2 | Postmortem card and Close gate | `/incidents/:key` |
| 3 | Optional postmortem (SEV3/4) | — |
| 4 | Admin: severities requiring postmortem | `/admin/severities` |
| 5 | Private incident: no access | — |
| 6 | Reviewing on mobile | — |

### 10 — Dashboards & Reporting · `modules/10-dashboards-reporting/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | Home dashboard | `/` |
| 2 | Incident list, filters, search | `/incidents` |
| 3 | Reports (v1) | `/reports` |
| 4 | CSV export (v1) | dialog |
| 5 | Mobile home, Viewer state | — |

### 11 — Data Retention · `modules/11-data-retention/design.html`

| # | Screen | Route |
|---|---|---|
| 1 | "Deletes on" banner | `/incidents/:key` |
| 2 | Banner states | — |
| 3 | Pre-deletion warning and "still Resolved" reminder | notification / email |
| 4 | Admin › Data retention › Settings | `/admin/retention` |
| 5 | Admin › Resolved > 30 days | `/admin/retention/stale` |
| 6 | Banner on mobile | — |

Routes are proposed in [frontend-architecture §3](../02-architecture/frontend-architecture.md#3-routing). Where a module `Plan.md` names a different route, the Plan wins and this index is updated.

## 3. The incident page is shared

The incident page (`/incidents/:key`) is composed from several modules. Each owns a region:

| Region | Owner |
|---|---|
| Sticky header (SEV, status, services, IC, next update, actions) | 04 (+ 07 for next update, 06 for IC) |
| Banners: severity request, degraded, deletes-on, update overdue | 04, 02, 11, 07 |
| "What we know", affected services, evidence | 03 |
| Timeline tab | 05 |
| Updates & discussion tab | 07 |
| Actions tab | 08 |
| People tab, war-room link, who's here | 06 |
| Postmortem tab / card | 09 |

A change to the header or the banner stack needs a check against every owner's `design.html`.

## 4. Review

Each module's `ux-review.md` records the UX review (requirement coverage, click counts, findings). A screen is ready to build when its module's review has no open **blocking** findings.
