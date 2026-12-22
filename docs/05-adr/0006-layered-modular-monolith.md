# ADR-0006: Layered modular monolith

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

The product is split into 11 modules (`modules/01…11`), each with its own Spec and Plan, and they interact heavily around the incident. Scale targets (NFR-04: 1,000 users, 50 concurrent incidents) are modest. The backend scaffold already has layer folders (`routes`, `controllers`, `services`, `entities`, `middlewares`, `migrations`, `config`), and the `module-builder` skill builds into them.

## Options considered

1. **Microservices per module**: independent deploys, but distributed transactions across incident/timeline/notifications and far more operational work.
2. **Monolith, folders by module** (`src/modules/incidents/{routes,service,…}`): strong boundaries, but differs from the scaffold and the build skill.
3. **Monolith, folders by layer, files named by module**: matches the scaffold; module boundaries kept by convention.

## Decision

One backend deployable (API + worker entry points), organised **by layer** with **module-named files** (`incident.service.ts`). Modules talk to each other only through services and domain events, as listed in each `Spec.md` §7.

## Consequences

- One transaction can cover an incident change, its timeline entry and its outbox event.
- Boundaries are kept by review and convention, not the compiler. A service must not use another module's repository.
- If one module ever needs to scale or deploy on its own, its events and service interface are the seam for extracting it.
