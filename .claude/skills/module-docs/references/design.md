# Design.html — screen designs

**Role:** the visual and behavioural source for every screen in the module. It is
read by people, and also by agents building the UI, so structure matters as much
as looks. It is one self-contained HTML file that opens offline from disk. It
loads no CDN, no fonts and no scripts from the network.

Start from [design-template.html](design-template.html): copy it, then fill it in.

## Sources to read

- `Spec.md` §3 (who can do what → permission-limited states), §4 ACs (what each
  screen must show), §8 NFRs (NFR-08 ≤ 3 clicks and mobile, NFR-09 never colour
  alone, WCAG 2.1 AA).
- `test-cases.md`: every E2E case is a state the design must show (empty search
  result, validation error text, Viewer read-only, 360 px mobile, …). Use the
  exact strings the cases assert, e.g. `No services match "zzz"`.
- `frontend/src/index.css` `:root` and `.dark`: copy the CSS custom properties
  into the template's `<style>` so colours, radius and font match the app.
  `frontend/components.json` says the component library (shadcn, lucide icons):
  draw components the way those render (Button, Input, Badge, Table, Dialog,
  Card, Tabs). Do not invent a new visual language.
- Other modules' `Design.html` for the shared shell (top bar, nav, incident
  header). Reuse it exactly so screens across modules agree.

## Structure (required: the checker and agents rely on it)

- `<meta name="built-from" content="Spec.md@…, test-cases.md@…">` in `<head>`.
- A header block with module, version, date, and a **screen index** linking to each screen.
- One `<section class="screen" id="screen-N" data-screen="N" data-traces="AC-01.1 AC-01.3">`
  per screen. Numbering is permanent (same rule as other IDs). Inside each:
  - `<h2>Screen N — <name></h2>` and a one-line purpose.
  - Route / entry point and who can see it.
  - One `<figure class="state" data-state="default|empty|loading|error|validation|readonly|mobile|…">`
    per state, each with a `<figcaption>` naming the state and the TC IDs that
    exercise it.
  - An **annotations** list: behaviour that a picture cannot show — what each
    control does, validation messages verbatim, live-update behaviour, focus
    order, keyboard shortcuts, which API data fills which field.
- A final **Components** section listing the shared components used and any new
  ones the module needs (name, variants, props in plain words).
- A **Change log** section.

## Rules

- Real content: use the fixtures from `test-cases.md` (names, incident IDs, times
  in the viewer's zone), not lorem ipsum.
- Every status / severity is shown as glyph + text label, readable in grayscale;
  contrast ≥ 4.5:1 for text.
- Show mobile (360 px) for every screen used during an incident (NFR-08).
- Show the permission-limited version of any screen whose actions are role-gated.
- Things the Spec leaves open: draw the provisional reading, label it
  "Provisional (OP-n)" on the screen, or leave a placeholder box marked
  **Blocked (OP-n)**.
- No JavaScript is needed. If you add any (e.g. a light/dark toggle), keep it
  inline and optional; the page must read fully without it.
- On update: keep screen numbers; a screen no longer needed gets a
  "Withdrawn — <reason>" banner instead of being removed.
