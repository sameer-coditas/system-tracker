# Product Vision

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §1, §2, §3, §13 |

## Vision statement

> **When production breaks, everyone involved works from one live, trustworthy record, from the first alert to the last follow-up.**

System Tracker is the single place where an incident is declared, worked, communicated, resolved and reviewed, with one shared, time-stamped record from start to finish.

## The problem

When a production system goes down, engineering teams must at once:

1. **coordinate people**: get the right on-call engineer and the right roles in place;
2. **understand what's broken**: which services, how badly, what we know so far;
3. **communicate updates**: keep responders and stakeholders informed on a predictable cadence;
4. **track actions**: know who is doing what, by when;
5. **document what happened**: produce an accurate timeline and a blameless postmortem.

Today this work is scattered across chat threads, ad-hoc calls, spreadsheets and memory. That leads to slow response, duplicated effort, stakeholders left in the dark, and post-incident reviews built from incomplete records.

## Who it is for

| Persona | What they need from System Tracker |
|---|---|
| Responder / on-call engineer | Context fast; somewhere to record findings and take tasks |
| Incident Commander (IC) | Assign roles, drive cadence, request severity changes, make decisions |
| Communications Lead | Templates, cadence reminders, broadcast to subscribers and Slack |
| Service Owner / Team Lead | Know when their service is hit; review history and postmortems |
| Stakeholder (support, product, leadership) | Impact and next update time, without reading the engineering discussion |
| Administrator | Configure users, teams, rotas, services, severities; sole authority on severity changes |

## What it is

- A **web app** (desktop and mobile browser) that is internal only and needs a login.
- A **built-in on-call rota** and paging by in-app, email and Slack.
- An **append-only timeline** that writes itself as people work, and feeds the postmortem.
- An **internal status page** derived from open incidents.
- A tool that **forgets on purpose**: incident data is deleted 90 days after closure.

## What it is not

- Not a monitoring tool. It consumes alerts; it does not collect metrics or logs.
- Not a general ticketing system.
- Not an automated remediation tool.
- Not a public status page, not a pager (no SMS or phone), not multi-chat (Slack only).
- Not an archive.

Full list: [scope.md](scope.md).

## How we will know it works

| Outcome | Target |
|---|---|
| Median time from alert to incident declared | < 5 min |
| Median time to acknowledge a SEV1/SEV2 page | < 5 min |
| SEV1/SEV2 stakeholder updates published on cadence | ≥ 90 % of incidents |
| Required postmortems published by due date | ≥ 80 % |
| Postmortem follow-ups closed within 30 days | ≥ 70 % |
| Responder satisfaction (post-incident survey) | ≥ 4 / 5 |

Product-level quality bars that support these: declare in **under 30 s** and **≤ 3 clicks**; incident page **< 2 s p95**; changes visible to all viewers **within 2 s**; **99.9 %** monthly availability, hosted apart from the systems it tracks.

## Goals

1. **Faster coordination**: anyone permitted can declare in under 30 seconds and the right people are pulled in immediately.
2. **Shared understanding**: one live view of what is broken, how badly, who is on it, what is being tried.
3. **Clear communication**: structured internal and stakeholder updates on a predictable cadence.
4. **Action accountability**: every action item has an owner, a status and a due time.
5. **Reliable documentation**: an automatic timeline that becomes the postmortem, with follow-ups tracked to closure.
