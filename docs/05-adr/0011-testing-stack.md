# ADR-0011: Vitest, Supertest, Testing Library, Playwright + axe

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

Every module has a `test-cases.md`; each test case must become an automated test whose title starts with its TC ID. We need unit, API-integration, component and browser tests, plus accessibility checks for WCAG 2.1 AA (NFR-09). The repo already has these dev dependencies installed.

## Decision

| Level | Tool |
|---|---|
| Unit + component (both workspaces) | **Vitest** (`frontend` with jsdom + **Testing Library**) |
| API integration | **Vitest + Supertest** against `createApp()`, with a real PostgreSQL from `TEST_DATABASE_URL` |
| End-to-end | **Playwright** (root) |
| Accessibility | **@axe-core/playwright** on every E2E page |

One runner (Vitest) for unit and integration in both workspaces; `"test": "vitest run"` per workspace and a root `test` script that runs both.

## Consequences

- Same assertion API front and back; fast, ESM-friendly.
- Integration tests need PostgreSQL in CI (service container).
- Jest is not added; a second runner is not allowed.
