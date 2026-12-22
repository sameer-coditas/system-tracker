# System Tracker — Documentation

System Tracker is an internal web app for running production incidents end to end: declare, coordinate, communicate, resolve, review. This folder holds the product, architecture, UX and engineering documents that sit **above** the per-module docs in `modules/`.

| Status | Last updated | Source of truth |
|---|---|---|
| Draft | 2026-12-22 | [`requirement.md`](../requirement.md) v1.1 |

## How the documents fit together

```
requirement.md            What the product must do (FR / NFR / decisions)        ← wins on conflict
   │
   ├── docs/              Why, how it is built, how we work   (this folder)
   │     01-product         vision, principles, scope, roadmap
   │     02-architecture    system, backend, frontend
   │     03-ux              flows, design system, screen index
   │     04-engineering     DoD, lifecycle, release, standards, branching, PRs
   │     05-adr             architecture decision records
   │
   └── modules/NN-name/   Per-feature Spec, test cases, Plan, design, tasks, UX review
```

If a document here disagrees with `requirement.md`, `requirement.md` is right and this document is fixed. If it disagrees with a module `Spec.md` on a module detail, the `Spec.md` is right. Pending decisions (PD-1 … PD-5, `requirement.md` §16) and known doc issues (KI-*, §17) are **not** resolved in these documents; they are referenced where they matter.

## Sections

| # | Folder | What it answers | Documents |
|---|---|---|---|
| 01 | [Product](01-product/README.md) | Why are we building this, for whom, and what's in and out? | vision, principles, scope, roadmap |
| 02 | [Architecture](02-architecture/README.md) | How is the system put together? | system, backend, frontend |
| 03 | [UX](03-ux/README.md) | How do people move through it, and what does it look like? | UX flows, design system, screen specs |
| 04 | [Engineering](04-engineering/README.md) | How do we build, review and ship it? | definition of done, lifecycle, release, coding standards, branching, PR guidelines |
| 05 | [ADR](05-adr/README.md) | Why did we choose X over Y? | numbered decision records |

## Stack at a glance

| Layer | Choice |
|---|---|
| Repo | npm workspaces monorepo (`frontend/`, `backend/`), Node 24 |
| Backend | Node.js + Express 5 + TypeScript, TypeORM, PostgreSQL |
| Frontend | React 19 + TypeScript + Vite, Tailwind CSS 4, shadcn/ui (Radix), React Router |
| Tests | Vitest (both workspaces), Supertest (API), Testing Library (components), Playwright + axe (E2E / accessibility) |
| Lint | oxlint (frontend) |

Details and reasons: [02-architecture](02-architecture/README.md) and [05-adr](05-adr/README.md).
