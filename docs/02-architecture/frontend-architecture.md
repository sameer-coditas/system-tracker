# Frontend Architecture

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `frontend/` scaffold, module `design.html` files, ADR-0005 |

## 1. Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | React 19 | Function components and hooks only |
| Language | TypeScript 7, strict | `@/` alias → `src/` |
| Build / dev server | Vite 8 | `npm run dev:frontend` (port 5173) |
| Routing | React Router (`react-router`) | Declarative routes, route-level code splitting |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) | Design tokens as CSS variables in `src/index.css` |
| Components | shadcn/ui on Radix (`radix-ui`), `class-variance-authority`, `lucide-react` icons | Components are copied into `src/components/ui` with `npx shadcn add …` |
| Font | Geist Variable | From the shadcn preset |
| State | React state + context; server data through a small fetch layer | **No Redux** (decided in scaffold; revisit by ADR if needed) |
| Lint | oxlint | `npm run lint` |
| Tests | Vitest + Testing Library + jsdom; Playwright + axe for E2E | |

## 2. Folder layout

```
frontend/src/
├── main.tsx                 mount <App/> in StrictMode
├── App.tsx                  providers + router
├── index.css                Tailwind, shadcn theme tokens, severity/status tokens
├── routes/                  route table; one file per top-level area
├── features/                one folder per product module
│   ├── incidents/           (04) declare, incident page header, status, severity
│   │   ├── api.ts           typed calls to /api/v1/incidents…
│   │   ├── hooks.ts         useIncident(key), useDeclareIncident() …
│   │   ├── components/      IncidentHeader.tsx, DeclareDialog.tsx …
│   │   ├── pages/           IncidentPage.tsx, DeclarePage.tsx
│   │   └── __tests__/
│   ├── timeline/            (05)
│   ├── people/              (06)
│   ├── communication/       (07)
│   ├── actions/             (08)
│   ├── postmortem/          (09)
│   ├── services/            (03)
│   ├── dashboard/           (10)
│   ├── notifications/       (02)
│   ├── retention/           (11)
│   └── admin/               (01)
├── components/
│   ├── ui/                  shadcn components (generated, lightly edited)
│   └── common/              app-wide building blocks: SeverityBadge, StatusBadge, TimeStamp, EmptyState, ErrorState, Forbidden
├── lib/
│   ├── utils.ts             cn() (scaffold)
│   ├── api-client.ts        the ONE fetch wrapper: base URL, credentials, JSON, error mapping
│   ├── realtime.ts          SSE connection + subscription
│   ├── auth.tsx             current user, role, permission helpers
│   └── time.ts              UTC → user time zone formatting with zone label
└── types/                   shared API types (DTOs)
```

Rule: a feature folder may import from `components/`, `lib/`, `types/` and the **public exports** of another feature (`features/x/index.ts`), never from its internals.

## 3. Routing

| Path | Screen | Module |
|---|---|---|
| `/login` | Sign-in | 01 |
| `/` | Home dashboard | 10 |
| `/incidents` | Incident list, filters, search | 10 |
| `/incidents/new` | Declare (also a dialog from anywhere) | 04 |
| `/incidents/:key` | Incident page (tabs: overview, timeline, updates, actions, people, postmortem) | 04–09 |
| `/incidents/:key/postmortem` | Postmortem editor | 09 |
| `/status` | Internal status page | 03, 07 |
| `/services`, `/services/:id` | Catalog, service detail | 03 |
| `/on-call` | Who's on call now, my shifts | 06 |
| `/me/actions` | My action items | 08 |
| `/me/subscriptions` | My subscriptions | 07 |
| `/reports` | Reports (v1) | 10 |
| `/admin/*` | Users, teams, rotas, services, severities, cadences/templates, integrations, retention, audit | 01, 02, 07, 11 |

- Unauthenticated users go to `/login`, with a return URL.
- `/admin/*` routes render a 403 screen for non-Admins. The API enforces the same rule.
- Each area is lazy-loaded (`React.lazy`) to keep first load fast on mobile.

## 4. Data fetching and state

| Kind of state | Where it lives |
|---|---|
| Server data (incidents, timeline, users …) | Feature hooks built on `lib/api-client.ts`, with a small per-key cache (invalidate on mutation or real-time event) |
| Current user, role, time zone | `AuthContext` |
| Real-time connection | `RealtimeContext` (one SSE connection per tab) |
| Form state | Local component state; validation messages mirror API `details` |
| UI state (dialogs, tabs, filters) | Component state; filters in the URL query string so lists are shareable |

The `api-client`:
- sends `credentials: 'include'` (cookie session);
- parses the error shape from the backend (`error.code`, `message`, `details`) into a typed `ApiError`;
- on 401, sends the user to `/login`; on 403, renders `Forbidden`; on network failure, shows a retry state.

If server-state caching grows past what a small hook layer handles (many screens sharing and invalidating the same data), propose a library by ADR. Do not add one silently.

## 5. Real-time

1. When the incident page mounts it subscribes to `incident:<key>`; the home dashboard and list pages subscribe to `scope:home`.
2. The SSE event `{type, incidentKey}` triggers invalidation of the matching hooks, which refetch.
3. If the connection drops, the client reconnects with backoff and refetches on reconnect. A small "Reconnecting…" indicator shows while it is down.

Target: a change is visible within 2 s (NFR-03).

## 6. UI kit and design system

- Use shadcn components from `@/components/ui`. Add a component with the shadcn CLI rather than hand-rolling a button, dialog, table, etc.
- App-specific components (`SeverityBadge`, `StatusBadge`, `TimeStamp`, `UserChip`, `IncidentKey`) live in `components/common` and are the **only** way to render those concepts.
- Tokens, severity/status colours and icons: [../03-ux/design-system.md](../03-ux/design-system.md).

## 7. Accessibility and responsiveness

- WCAG 2.1 AA. Radix gives keyboard and ARIA behaviour; keep it intact when styling.
- Severity and status always have **text and icon**, never colour alone (NFR-09).
- Mobile first: every screen in the module `design.html` files has a 360 px variant; core flows (declare, update, add action, add note) take ≤ 3 clicks (NFR-08).
- Every data screen handles **loading, empty, error and forbidden** states.

## 8. Time display

All API times are UTC ISO strings. `lib/time.ts` formats them in the user's time zone (from their profile, falling back to the browser zone) and **always shows the zone** (FR-DOC-05), for example `14:02 IST`. Relative times ("5 min ago") carry the absolute time in a tooltip.

## 9. Testing

| Level | Tool | What |
|---|---|---|
| Component | Vitest + Testing Library + jsdom | Behaviour of a screen or component: renders states, calls API, shows errors; API mocked at `api-client` |
| E2E | Playwright | Critical journeys (declare → page → update → resolve) in a real browser |
| Accessibility | @axe-core/playwright | Every E2E page scanned; zero serious/critical violations |

Query by role and label (`getByRole('button', { name: 'Declare incident' })`), not by class or test id, so tests check what users actually see.
