# Scope

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §2, §5, §12, §15, §16 |

Priority key (from `requirement.md`): **P0** = MVP, **P1** = v1, **P2** = later.

## Product shape

- **Platform:** a responsive web application (desktop and mobile browsers). No native mobile apps in scope.
- **Audience:** internal only; every page needs a login (SSO, with email + password fallback).
- **Stack:** Node.js + Express + TypeORM + PostgreSQL backend; React + TypeScript frontend. See [02-architecture](../02-architecture/README.md).

## In scope, by capability

| Capability | Module | P0 (MVP) | P1 (v1) | P2 (later) |
|---|---|---|---|---|
| Access & administration | `01-access-administration` | SSO + password fallback, RBAC (Admin / Responder / Viewer), manage users, teams, rotas, services, severities, cadences, templates | Audit log | — |
| Notifications & integrations | `02-notifications-integrations` | In-app + email notifications | Slack DM/channel, Slack app (`/incident`, post update, ack), alert webhooks, REST API with tokens | Outbound webhooks, Jira |
| Service catalog | `03-service-catalog` | Catalog, per-incident affected-service status, status dashboard, evidence, "what we know" | Recent incidents on service, runbook in incident | Dependency map |
| Incident management | `04-incident-management` | Declare, ID, edit, lifecycle, Admin-only severity + change requests | Alert-created incidents, merge, tags, private incidents, impact fields | Link related incidents |
| Timeline & documentation | `05-timeline-documentation` | Automatic append-only timeline, manual back-dated notes, correct/hide, UTC storage | Key events, TTD/TTA/TTM/TTR, Markdown/PDF export | — |
| People & on-call | `06-people-oncall` | IC + roles, join/follow, page from incident, built-in rota, who's on call, who's here | Escalation, war-room link | — |
| Communication | `07-communication` | Structured updates, audiences, subscriptions, internal status page, comments + @mentions | Templates, cadence reminders, Slack broadcast | Approval step, per-incident Slack channel |
| Action tracking | `08-action-tracking` | Action items, types, statuses, timeline entries, "My action items" | Assignment/overdue notifications, follow-up report | Jira export/sync |
| Postmortem | `09-postmortem` | Required for SEV1/2, pre-fill, blameless template, owner + due date, linked follow-ups | Review workflow, root cause categories, close gate | — |
| Dashboards & reporting | `10-dashboards-reporting` | Home dashboard, incident list, filters, full-text search | Reports, CSV export | — |
| Data retention | `11-data-retention` | Daily purge 90 days after closure | 14-day pre-deletion warnings, "Resolved > 30 days" list | — |

Full requirement IDs: `requirement.md` §5.

## Out of scope (v1 non-goals)

Settled in `requirement.md` §2.2 and §15. Do not build these:

| Out of scope | Instead |
|---|---|
| Monitoring / observability (metrics, logs) | Consume alerts via webhook |
| General-purpose ticketing | Incident action items only; follow-ups can go to Jira (P2) |
| Automated remediation | — |
| External on-call tools (PagerDuty, Opsgenie) | Built-in rota |
| SMS or phone-call paging | In-app, email, Slack DM |
| Public status page | Internal status page, login required |
| Microsoft Teams or any chat other than Slack | Slack |
| Long-term archiving | Data deleted ≤ 90 days after closure; export before then |
| Native mobile apps | Responsive web |

## Not yet decided (do not resolve in implementation)

These conflicts are recorded in `requirement.md` §16. Work that depends on them is **Blocked**; the interim handling applies until the product owner decides.

| ID | Question | Interim handling |
|---|---|---|
| PD-1 | Can a Closed incident be reopened? | Reopen only from Resolved, within 72 h |
| PD-2 | Can Viewers declare incidents? | No; button hidden |
| PD-3 | P0 features that depend on P1 (Slack paging, audit, pre-fill metrics) | Dependent parts ship in v1 |
| PD-4 | Purge at day 83 or day 90? | Day 83 (NFR-07) |
| PD-5 | Severity and declarer/IC for alert-created incidents | Alert-created incidents blocked |

Module-level doc issues: `requirement.md` §17 (KI-*).

## Assumptions and dependencies

From `requirement.md` §14: the organisation has an SSO provider; monitoring tools can send webhooks; an email service is available; installing the Slack app needs workspace-admin approval; teams keep catalog, ownership and rotas current; teams accept the 90-day limit; at least one Admin is reachable at all hours for SEV1/SEV2 severity changes.
