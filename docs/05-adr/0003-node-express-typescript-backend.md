# ADR-0003: Node.js + Express 5 + TypeScript backend

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Project owner | — |

## Context

`requirement.md` §11 suggests a REST API with real-time support, naming NestJS, Spring Boot or FastAPI as examples (non-binding). The team wants one language across the stack, and the scaffold brief named Node + Express + TypeORM.

## Options considered

1. **Express 5**: minimal, well known, async error handling built in from v5; structure is our responsibility.
2. **NestJS**: opinionated modules, DI and decorators; more framework to learn and more than the brief asked for.
3. **Fastify**: faster, schema-first; smaller ecosystem than Express for middleware we may need (SAML, sessions).
4. **Non-Node (Spring, FastAPI)**: two languages across the stack.

## Decision

**Express 5 on Node 24, in TypeScript (strict)**. We impose structure through a layered layout (ADR-0006) instead of a framework.

## Consequences

- Fewer abstractions; conventions are enforced by [coding standards](../04-engineering/coding-standards.md) and review rather than the framework.
- We pick and own middleware for validation, logging and sessions (each chosen deliberately, noted in the PR or by ADR).
- Express 5 forwards rejected promises from async handlers to the error middleware, so no wrapper is needed.
