# Design System

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `frontend/src/index.css` (shadcn Nova theme), module `design.html` tokens, NFR-08/09 |

The app is built on **shadcn/ui** (Radix primitives + Tailwind CSS 4). This document adds the System Tracker layer on top: incident-specific tokens, components and rules. The module `design.html` mock-ups use the same values.

## 1. Foundations

### 1.1 Typography

| Role | Font | Size / line height | Weight |
|---|---|---|---|
| Page title | Geist Variable (`--font-sans`) | 24 / 32 | 600 |
| Section heading | Geist | 18 / 28 | 600 |
| Body | Geist | 14 / 20 | 400 |
| Small / meta | Geist | 12 / 16 | 400–500 |
| Incident key, code, times in tables | `ui-monospace, SFMono-Regular, Menlo, monospace` | 13 / 20 | 500 |

The mock-ups use the system UI stack; the app uses Geist (from the shadcn preset). Sizes and weights are the same.

### 1.2 Spacing

4 px base scale: `4 · 8 · 12 · 16 · 24 · 32` (Tailwind `1 · 2 · 3 · 4 · 6 · 8`). Card padding 16; page gutter 16 (mobile) / 24 (desktop).

### 1.3 Radius

`--radius: 0.625rem` (10 px) from the shadcn theme; mock-ups use 8 px. Badges and chips are fully rounded.

### 1.4 Core colours

Neutral palette from the shadcn theme in `src/index.css` (`--background`, `--foreground`, `--muted`, `--border`, `--primary`, `--destructive` …). The brand accent used in the mock-ups:

| Token | Value | Use |
|---|---|---|
| `--primary` (app accent) | `#2952CC` | Primary buttons, links, focus ring |
| `--primary-hover` | `#1F3FA3` | Hover/pressed |
| `--bg` | `#F6F7F9` | App background |
| `--surface` | `#FFFFFF` | Cards, dialogs |
| `--text` | `#161A20` | Body text |
| `--muted` | `#555E6C` | Secondary text |
| `--border` | `#DDE1E7` | Dividers, inputs |

Whether the app's `--primary` becomes this blue or stays the shadcn neutral is a design decision to make before the first screen ships. Until then, use the token, never a hex value.

## 2. Semantic tokens

### 2.1 Severity

Severity is **always** shown as icon + text label + colour (NFR-09). Never colour alone.

| Severity | Background | Text | Outline | Icon (lucide) | Label |
|---|---|---|---|---|---|
| SEV1 | `#FDE7E4` | `#8A1C12` | `#F2B8B0` | `octagon-alert` | `SEV1 · Critical` |
| SEV2 | `#FEF0D9` | `#7A3E00` | `#F5CD8A` | `triangle-alert` | `SEV2 · Major` |
| SEV3 | `#E3EEFD` | `#1B4C99` | `#A9C6F2` | `circle-alert` | `SEV3 · Minor` |
| SEV4 | `#EEF0F3` | `#3D4654` | `#CDD2D9` | `info` | `SEV4 · Low` |

Compact form (tables, mobile): `SEV1` with icon; the full name goes in `aria-label`.

### 2.2 Service status

| Status | Background | Text | Icon |
|---|---|---|---|
| Operational | `#E3F4E8` | `#1E6B3A` | `circle-check` |
| Degraded | `#FEF0D9` | `#7A3E00` | `circle-minus` |
| Partial outage | `#FDE7E4` | `#8A1C12` | `circle-alert` |
| Major outage | `#B42318` | `#FFFFFF` | `circle-x` |

### 2.3 Incident status

Neutral chip (`--chip-b #EEF0F3`, `--chip-t #3D4654`) with a distinct icon per state, so the severity colour stays the dominant signal:

| Status | Icon |
|---|---|
| Investigating | `search` |
| Identified | `crosshair` |
| Mitigated | `shield-check` |
| Resolved | `circle-check` |
| Closed | `lock` |
| Cancelled | `ban` |

### 2.4 Feedback

| Token | Background | Use |
|---|---|---|
| `--info` | `#E3EEFD` | Neutral banners |
| `--warn` | `#FEF0D9` | Overdue update, "Deletes on" banner, degraded mode |
| `--err` | `#FDE7E4` | Form errors, failed actions |
| `--ann-b` / `--ann-o` | `#FFFBE6` / `#E8D97A` | Pending severity request banner |

All text/background pairs above meet **4.5:1** contrast. Re-check any new pair.

## 3. Components

### 3.1 From shadcn (add with `npx shadcn add <name>`)

Button, Input, Textarea, Select, Combobox (Command + Popover), Checkbox, Radio Group, Switch, Dialog, Sheet (mobile drawers), Dropdown Menu, Tabs, Table, Badge, Tooltip, Toast (Sonner), Alert, Skeleton, Avatar, Calendar / date-time picker, Separator, Scroll Area.

### 3.2 System Tracker components (`src/components/common`)

| Component | Purpose | Rules |
|---|---|---|
| `SeverityBadge` | Shows SEV1–4 | Icon + label + colour; `size="sm"\|"md"`; never re-implemented inline |
| `StatusBadge` | Incident lifecycle state | Icon + label |
| `ServiceStatusBadge` | Operational … Major outage | Icon + label + colour |
| `IncidentKey` | `INC-2026-0042` | Monospace, copy-to-clipboard |
| `TimeStamp` | Any time | User zone + zone label; relative + absolute tooltip |
| `UserChip` | Person + optional role | Avatar, name, role tag (IC, Comms, Scribe, SME) |
| `IncidentHeader` | Sticky incident header | SEV, status, services, IC, next update due, primary actions |
| `Banner` | Page-level notices | `info \| warn \| error`; dismissible only if non-critical |
| `EmptyState`, `ErrorState`, `Forbidden` | Standard states | One sentence + one action |
| `TimelineEntry` | One timeline row | Actor, time, type icon, body, key-event flag, hidden marker (Admin) |

### 3.3 Buttons

| Variant | Use | Example |
|---|---|---|
| Primary | The one main action on a screen | Declare incident, Publish update |
| Secondary / outline | Other actions | Add note, Export |
| Destructive | Irreversible or risky | Cancel incident, Revoke token |
| Ghost | Toolbar / inline | Row actions |

One primary button per view. Labels are verb + object ("Publish update", not "Submit").

## 4. Layout

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | < 640 px (designed at 360) | Single column, bottom nav, sheets instead of side panels |
| Tablet | 640–1023 | Single column, top nav |
| Desktop | ≥ 1024 | Top nav; incident page = main column + right rail (people, actions summary) |

The incident header is sticky on every breakpoint. Touch targets are ≥ 44 × 44 px on mobile.

## 5. Accessibility (WCAG 2.1 AA)

- Keyboard: everything reachable; visible focus ring (`--ring`); Radix focus management in dialogs is kept.
- Colour is never the only signal (severity, status, overdue, errors).
- Live regions: new timeline entries and toasts are announced politely; severity change and errors assertively.
- Forms: every input has a visible label; errors are linked with `aria-describedby` and summarised on submit.
- Times: machine-readable `<time datetime="…">`.
- Motion: respect `prefers-reduced-motion`.
- Check: axe in Playwright (zero serious/critical), plus a manual keyboard pass per screen.

## 6. Content style

- Plain, calm, specific. "Payments API is degraded in eu-west", not "Something went wrong!".
- Sentence case for labels and headings.
- Times always carry a zone: `14:02 IST`.
- Name people, not roles, where known: "Paged Alex Chen (Payments primary)".
- Error messages say what happened and what to do next.
- Blameless language in postmortem templates and prompts.

## 7. Dark mode

The shadcn theme includes a `.dark` variant. It is **not in scope for MVP**. Semantic tokens above must get dark values (with the same contrast rules) before it is enabled.
