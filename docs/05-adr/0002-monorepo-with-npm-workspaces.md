# ADR-0002: Monorepo with npm workspaces

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Project owner | — |

## Context

The app has a frontend and a backend that change together (API contracts, shared domain terms). The scaffold brief asked for a full-stack monorepo with **no extra libraries**.

## Options considered

1. **npm workspaces**: built into npm; no extra tool.
2. **pnpm / Yarn workspaces**: faster installs, stricter dependency isolation, but adds a package manager.
3. **Nx / Turborepo**: task caching and graph, but a significant extra tool for two packages.
4. **Two repositories**: independent, but contracts drift and cross-cutting changes need two PRs.

## Decision

A single repository with **npm workspaces**: `frontend/` and `backend/`, root scripts `dev:frontend`, `dev:backend`, `build`, `lint`. Node 24 is pinned in `.nvmrc` and `engines`.

## Consequences

- One install, one lockfile, one PR per cross-cutting change.
- No build caching; acceptable at two packages. Revisit if a shared package or more apps appear.
- A shared types package (`packages/contracts`) may be added later as a third workspace; that needs its own ADR.
