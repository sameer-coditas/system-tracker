# ADR-0012: TypeScript 7; CommonJS backend

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Tech lead | — |

## Context

The scaffold installed **TypeScript 7** (the native-compiled compiler) in both workspaces. TypeORM relies on legacy decorators and `emitDecoratorMetadata`, and its entity loading has historically been more reliable under CommonJS. TypeScript 7 no longer accepts `baseUrl`.

## Decision

- TypeScript 7 in both workspaces, `strict`.
- Backend: `"type": "commonjs"`, `module`/`moduleResolution: nodenext`, `experimentalDecorators` + `emitDecoratorMetadata` on, `strictPropertyInitialization` off (for entities). Decorator metadata output was checked under TypeScript 7 during scaffolding.
- Frontend: ESM (`"type": "module"`), `@/` alias with `paths` only (no `baseUrl`).

## Consequences

- Fast type-checking and builds.
- Some tools or guides that assume TypeScript 5 settings (`baseUrl`) need adapting.
- Moving the backend to ESM later needs a new ADR, and a check that TypeORM entities and migrations still load.
