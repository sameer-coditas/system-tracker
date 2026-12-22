# 02 — Architecture

How System Tracker is put together: the system as a whole, the backend and the frontend.

| Document | Read it to learn |
|---|---|
| [system-architecture.md](system-architecture.md) | Containers, external systems, data flows, deployment, how NFRs are met |
| [backend-architecture.md](backend-architecture.md) | Express + TypeORM + PostgreSQL layering, modules, API, events, jobs, security |
| [frontend-architecture.md](frontend-architecture.md) | React + TypeScript app structure, routing, data fetching, real-time, UI kit |

Decisions behind these documents are in [05-adr](../05-adr/README.md). An ADR marked **Proposed** is not decided yet; the documents show the proposed option and label it so.

`requirement.md` §11 describes the architecture as "suggested (non-binding)". This folder records what we have actually chosen for this web app.
