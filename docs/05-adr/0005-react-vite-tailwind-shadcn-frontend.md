# ADR-0005: React + Vite + Tailwind + shadcn frontend, no Redux for now

| Status | Date | Deciders | Supersedes |
|---|---|---|---|
| Accepted | 2026-12-22 | Project owner | — |

## Context

`requirement.md` §11 suggests a React + TypeScript single-page app, responsive for mobile, and NFR-09 requires WCAG 2.1 AA. The scaffold brief asked for React, TypeScript, shadcn components, Redux "if required", and no extra libraries.

## Options considered

- **Build tool:** Vite (fast, standard for SPAs) vs. Next.js (SSR not needed for an internal, login-only app).
- **Components:** shadcn/ui on Radix (accessible primitives, code owned in-repo) vs. a packaged library (MUI, Chakra).
- **State:** Redux Toolkit vs. React state/context plus a thin data layer.

## Decision

- **React 19 + TypeScript + Vite**, **React Router**, **Tailwind CSS 4**, **shadcn/ui** (Radix, `class-variance-authority`, `lucide-react`), Geist font from the shadcn preset.
- shadcn was initialised only; components are added as screens need them.
- **No Redux for now.** Server data lives in a small fetch/caching layer per feature; app-wide client state (user, real-time connection) in React context.

## Consequences

- Accessible primitives by default; we own and can adjust component code.
- If shared server state grows complex, a server-state library (or Redux Toolkit) is proposed by a new ADR, not added ad hoc.
- An SPA with no SSR: the first load matters on mobile, so routes are code-split.
