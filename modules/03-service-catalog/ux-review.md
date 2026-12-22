# Module 03 — Service Catalog & System Health — UX Review

| Field | Value |
|---|---|
| Module | `03-service-catalog` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation review** of `design.html` against `Spec.md`. It must be repeated on the built UI before each phase is declared done (tasks T-SVC-018 for MVP, T-SVC-027 for v1, and the P2 UI task T-SVC-031). Note: T-SVC-018 and T-SVC-027 in `tasks.md` cite finding IDs from an earlier draft (UX-SVC-01–06). Those lists need to be updated to the IDs below; this review does not edit `tasks.md`.

## 1. Scope and method

Screens reviewed in `design.html`:

- Screen 1 — Service catalog (with empty-search and Viewer states)
- Screen 2 — Service detail and edit (Admin) (with validation error and Responder 403 states)
- Screen 3 — System status dashboard (with P2 dependency-map variant and no-open-incidents state)
- Screen 4 — Incident view: what we know, affected services, evidence (with Viewer and private-incident 403 states)
- Screen 5 — Add evidence dialog
- Screen 6 — System status dashboard, mobile (360 px)

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA: contrast computed from the CSS tokens, labels, fieldset/legend, accessible names, focusable controls, role/ARIA use, error identification, live regions, and 44 px touch targets on mobile.
- NFR-08: core flows in ≤ 3 clicks; usable on mobile for on-call.
- NFR-09: severity and status never shown by colour alone.
- Consistency with the shared tokens and with sibling module designs (`04` incident page and mobile frame, `07` status page, `10` home).
- Use under incident stress: speed, clarity, error prevention, and missing states (empty, loading, error, stale, permission).
- Internal data consistency of the mockup, and coverage of every Spec AC that has a UI.

Contrast results (WCAG relative luminance, computed from the CSS): all text pairs pass AA. Lowest text pairs: status badge Operational `#1E6B3A` on `#E3F4E8` = 5.7:1; muted text `#555E6C` on the URL bar `#E9ECF0` = 5.5:1; muted small text inside the dimmed (`opacity:.85`) Viewer card = 4.6:1. Input border `#8A94A3` on white = 3.1:1 (passes 1.4.11). Badges always pair a glyph with text (✓ ◐ ◑ ✕, ◆ ▲ ● ○), so NFR-09 holds on every screen.

## 2. Summary

The design covers the main P0 paths: catalog list, Admin add form, derived status dashboard, per-incident affected services, evidence list and the pinned "What we know" card. Colour contrast passes everywhere, and status and severity always carry glyph and text. The gaps are mostly missing states and missing screens, not visual problems. Destructive actions (remove affected service, delete service) have no drawn confirmation. The live dashboard has no stale or failed state, so viewers could trust old status during an outage. The service detail page that Viewers and Responders reach from the catalog is not drawn, so the runbook and dashboard links are not reachable from the catalog in the design. Three of the four evidence types and the "What we know" edit state are not drawn. Mobile covers only the dashboard, and its touch targets are below 44 px.

**Verdict:** not ready for implementation of T-SVC-013, T-SVC-015 and T-SVC-016 until the Major findings are drawn. T-SVC-012 and T-SVC-014 can start with the Minor findings tracked.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 8 | 8 | 0 |
| Minor | 14 | 14 | 0 |
| Suggestion | 4 | 4 | 0 |
| **Total** | **26** | **26** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 Admin manages all service fields | Screen 2 (add form), Screen 1 (Add button) | Partly — only the "Add service" form is drawn; edit of an existing service and the read-only detail view are not (UX-SVC-03). Delete confirmation not drawn (UX-SVC-06). |
| AC-01.2 Owning team required | Screen 2 (error state) | Covered — required marker semantics need work (UX-SVC-14) |
| AC-01.3 All users browse and search | Screen 1 (search, empty result, Viewer state) | Covered — no loading/error/first-run states (UX-SVC-21) |
| AC-01.4 Changes audited (P1) | Screen 2 (note) | Covered (note only; audit view is in `01`) |
| AC-02.1 Affected services, each with a status | Screen 4 | Partly — "+ Add affected service" picker not drawn; removing the last service not defined (UX-SVC-01) |
| AC-02.2 Changes create timeline entries | Screen 4 (annotation) | Covered by annotation; timeline UI is in `05`. Commit behaviour of the select unclear (UX-SVC-09) |
| AC-02.3 Status with text and icon | Screens 1, 3, 4, 6 | Covered |
| AC-03.1 Every service listed | Screens 3, 6 | Covered |
| AC-03.2 Derived from open incidents, most severe wins | Screen 3 (explanatory line) | Partly — no example of a service hit by two incidents (UX-SVC-19) |
| AC-03.3 Links to incident(s); private filtered | Screens 3, 6 | Partly — single-incident rows only (UX-SVC-19); private-incident effect on status undefined (§7) |
| AC-03.4 Live within 2 s | Screens 3, 6 (Live indicator) | Partly — no stale, reconnecting or error state; no screen-reader announcement (UX-SVC-02, UX-SVC-12) |
| AC-04.1 / AC-04.2 Potentially impacted (P2) | Screen 3 variant, Screen 4 note | Partly — the variant contradicts the main data (UX-SVC-16) |
| AC-05.1 Four evidence types | Screen 5, Screen 4 list | Partly — only the Link form is drawn (UX-SVC-04) |
| AC-05.2 Uploader and kind recorded | Screen 4 list | Covered |
| AC-05.3 Timeline entry on attach | Screen 5 (annotation) | Covered by annotation; timeline in `05` |
| AC-05.4 Encrypted, deleted with incident | Screen 5 (note) | Covered |
| AC-06.1 Summary pinned at top | Screen 4 | Covered on desktop; not on mobile (UX-SVC-08) |
| AC-06.2 Responders edit; who/when recorded | Screen 4 | Partly — edit state not drawn (UX-SVC-05) |
| AC-06.3 Changes live within 2 s | Screen 4 (annotation) | Partly — no design for an update arriving while someone edits (UX-SVC-05) |
| AC-07.1 Recent incidents in incident view and service page (P1) | Screen 4 (empty state only) | Partly — populated state not drawn; service page not drawn (UX-SVC-03, UX-SVC-20); range is OP-4 |
| AC-07.2 Retained and permitted only (P1) | Screen 4 | Partly — empty-state copy only (UX-SVC-20) |
| AC-08.1 Runbook shown in incident view (P1) | Screen 4 | Partly — excerpt placeholder; final form is OP-5 |
| §3 Viewer read-only, Responder 403, private 403 | Screens 1, 2, 4 | Covered — Viewer still sees "Declare incident" on Screen 3 (UX-SVC-15) |

## 4. Click-count check

Counted from any page with the top navigation visible. Typing is not counted.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| See system status (desktop) | Services → System status | 2 | Pass |
| See system status (mobile) | ☰ → Services → System status | 3 | Pass, if the menu becomes a real control (UX-SVC-07) |
| Find a service's runbook from the catalog | Services → service row → runbook link | 3 | Not verifiable — service detail page not drawn (UX-SVC-03) |
| Add a service (Admin) | Services → + Add service → Save service | 3 | Pass |
| Change an affected service's status (on the incident page) | Status select → choose value | 2 | Pass; commit behaviour unclear (UX-SVC-09) |
| Add an affected service (on the incident page) | + Add affected service → pick service → pick status → confirm | 3–4 | Not verifiable — picker not drawn |
| Edit "What we know" (on the incident page) | Edit → Save | 2 (3 from Home) | Pass; edit state not drawn (UX-SVC-05) |
| Add evidence link (on the incident page) | + Add evidence → Attach (Link is default) | 2 | Pass |
| Add screenshot (on the incident page) | + Add evidence → Screenshot → choose file → Attach | 4 + OS picker | Fail — no paste or drop path (UX-SVC-04) |
| Any incident-panel action on mobile | Not designed at 360 px | — | Open (UX-SVC-08) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-SVC-01 | Major | Screen 4 | "Remove" next to each affected service is a plain link that acts in one click, with no confirmation or undo. One slip during a SEV1 removes Payments API from the incident, and the status dashboard (Screens 3, 6) flips it to Operational for everyone. What happens when the last affected service is removed is not drawn. | Nielsen 5 (error prevention), Nielsen 3 (user control) | Confirm with the service name and current status ("Remove Payments API (✕ Major Outage) from INC-2026-0042? The status page will show it as Operational."), or show an undo toast for ~10 s. Draw the last-service case. | Open |
| UX-SVC-02 | Major | Screens 3, 6 | "● Live — updated 15:02 IST" has no other state. There is no reconnecting, stale or failed-to-load design, and no loading state. During an outage, viewers could act on old status without knowing it. | Nielsen 1 (visibility of system status), AC-03.4, NFR-03 | Add a warning banner when the live channel drops ("Reconnecting — status may be out of date. Last update 15:02 IST.") and change the indicator text, not only its colour. Add loading and load-error states with a Retry button. | Open |
| UX-SVC-03 | Major | Screens 1, 2 | The service detail page is not drawn. Catalog rows link to a service, but Screen 2 is only the "Add service" form (URL `/services/new`, heading "Add service"). The catalog table has no runbook or dashboard column. So Viewers and Responders cannot reach a service's runbook, dashboards, dependents or recent incidents (AC-07.1 "service page") from the catalog, and editing an existing service is not shown. | Nielsen 6 (recognition), AC-01.1, AC-07.1, NFR-08 | Draw a read-only service detail page for all roles: description, owning team, tier, depends on / depended on by, runbook and dashboard links, current status, recent incidents (P1). Show "Edit" there for Admins only, and draw the edit form for an existing service. | Open |
| UX-SVC-04 | Major | Screen 5 | Only the Link form is drawn. The Screenshot and File upload controls (file picker, drop zone, paste from clipboard, progress, failure and retry) and the Code snippet input are not. Attaching a screenshot needs 4 clicks plus the OS picker, the slowest path for the most common evidence during an incident. | AC-05.1, Nielsen 7 (flexibility), NFR-08 | Draw all four variants. For Screenshot, accept paste (Ctrl/Cmd+V) and drag-and-drop into the dialog. For Snippet, use a monospace textarea. Show upload progress, a failure message with Retry, and disable Attach while uploading. | Open |
| UX-SVC-05 | Major | Screen 4 | The "What we know" edit state is not drawn: no editor, Save/Cancel, length limit or saved confirmation. There is no design for a live update (AC-06.3) arriving while another responder is editing, so one edit can silently overwrite another during a SEV1. | Nielsen 5, Nielsen 1, AC-06.2, AC-06.3 | Draw the inline editor with Save and Cancel. When the text changes underneath an open editor, show "Mei Tanaka updated this at 15:03 IST — review before saving", with their text visible. Concurrency rule is a Spec gap (§7). | Open |
| UX-SVC-06 | Major | Screen 2 | "Delete service…" has no drawn confirmation (the annotation says there is one). The design does not say what happens if the service is on an open incident, is a dependency of other services (e.g., Payments API for Checkout Web), or owns paging. The Delete button is also shown on the "Add service" form, where there is nothing to delete. | Nielsen 5, AC-01.1 | Draw the confirmation dialog naming the service and listing open incidents and dependents that use it; require typing the name for Tier 1. Hide Delete on the add form. Blocking rules are a Spec gap (§7). | Open |
| UX-SVC-07 | Major | Screen 6 | Touch targets are below 44 px. "Declare" (`padding:4px 8px; font-size:12px`) is about 27 px tall. The incident key links (`INC-2026-0042`, 12 px mono) are about 17 px tall. The ☰ menu and 🔔 are `<span>` elements, not focusable or operable, so the main navigation cannot be opened by keyboard or screen reader. The annotation claims "tap targets ≥ 44 px rows", but the rows are not interactive. | NFR-08, WCAG 2.1.1, 4.1.2, 44 px target check | Make the menu and notifications `<button>`s with names. Give Declare and the incident links at least 44 × 44 px hit areas, or make each affected row a single link to its incident. | Open |
| UX-SVC-08 | Major | Screens 4, 6 | The incident panels have no mobile design. On-call responders edit "What we know", change service status and add evidence from a phone. The sibling `04` Screen 8 mobile incident page shows "What we know" only as a collapsed link at the bottom, which breaks AC-06.1 (pinned at the top) on mobile. | NFR-08, AC-06.1, consistency with `04` | Add a 360 px frame of Screen 4: "What we know" directly under the header, then affected services with large status controls, then evidence and runbook as collapsible sections. Agree the order with `04` Screen 8. | Open |
| UX-SVC-09 | Minor | Screen 4 | The per-service status `<select>` has no Save button, so it seems to commit on change. With keyboard arrows, many browsers fire `change` on each option, which would create several timeline entries and flip the dashboard. There is no saved feedback. | WCAG 3.2.2 (on input), Nielsen 1, AC-02.2 | Commit only on an explicit choice (custom listbox, or select plus "Apply"), then show "Status updated — on timeline" next to the row. | Open |
| UX-SVC-10 | Minor | Screen 2 | "Depends on" is a plain text input holding "Auth Service ✕". It does not show that only catalog services are allowed, the ✕ is text rather than a button, and nothing prevents a service depending on itself or a cycle. | Nielsen 5, AC-01.1, WCAG 4.1.2 | Use a labelled searchable multi-select listing catalog services only, excluding the current service. Each chip gets a remove button named "Remove Auth Service". | Open |
| UX-SVC-11 | Minor | All screens | Actions are drawn as `<a href="#">`: Save service, Cancel, Delete service…, Edit, Remove, + Add evidence, + Add affected service, Attach, + Add another dashboard link. Each frame also has `role="img"`, which hides its content from screen readers. The 🔔 is a non-focusable `<span>` with an `aria-label` (count shown only on Screen 1). | WCAG 4.1.2, 2.1.1 | Build actions as `<button>` and navigation as links. Do not copy `role="img"` from the mockup. Make notifications a button with a name that includes the unread count on every page. | Open |
| UX-SVC-12 | Minor | Screens 3, 6 | Live status changes have no live region. A screen-reader user is not told when a service changes to Major Outage or recovers. | WCAG 4.1.3 (status messages), AC-03.4 | Add a polite live region that announces changes ("Payments API is now Major Outage — INC-2026-0042"). Throttle so a burst reads as one message. | Open |
| UX-SVC-13 | Minor | Screen 5 | The dialog has no `role="dialog"`, `aria-modal` or `aria-labelledby`, no close (✕) control, and no stated focus order (first field on open, back to "+ Add evidence" on close). | WCAG 4.1.2, 2.4.3 | Use a modal dialog labelled by its heading, with a close button, Esc to close, focus trapped while open and returned on close. | Open |
| UX-SVC-14 | Minor | Screen 2, Screen 5 | Required fields use a red "*" with no legend and no `required`/`aria-required` on the inputs. The error banner "1 field needs attention" does not link to the Owning team field. | WCAG 3.3.2, 3.3.1, Nielsen 9 | Add "* required" at the top of the form and `aria-required="true"` on Name, Owning team and URL. Make the banner text a link that moves focus to the first invalid field. | Open |
| UX-SVC-15 | Minor | Screen 3 | Jordan Lee is the Viewer persona (Screen 1, and "Admin nav item hidden for Viewer"), yet the top bar shows "Declare incident". The interim handling of PD-2 hides the button for Viewers, and `04` Screen 1 draws a Viewer "can't declare" state. (`04` Screen 7 has the same slip.) | Consistency (Nielsen 4), requirement.md §16 PD-2 | Hide "Declare incident" for Viewers on Screen 3 to match PD-2's interim handling, and keep it in step with `04`. | Open |
| UX-SVC-16 | Minor | Screen 3 | The P2 dependency-map variant contradicts the main data. It shows Checkout Web as "✓ Operational" and potentially impacted through Auth Service ("INC-…"), but the main table shows Checkout Web Degraded on INC-2026-0042 and Auth Service Operational with no incident. Checkout Web also depends on Payments API, which is in Major Outage. | Data consistency, AC-04.1 | Redraw the variant with consistent data, e.g., an operational service that depends on Payments API, linking to INC-2026-0042. | Open |
| UX-SVC-17 | Minor | Screens 3, 6 | Two "status" destinations compete. The top nav has "Status" (the `07` internal status page), and the Services section has "System status" (this dashboard). On the System status page the highlighted nav item is "Services", not "Status". Under stress users may open the wrong one. | Consistency (Nielsen 4), Nielsen 2 | Agree names with `07` (e.g., "Service health" here), and cross-link both pages ("Stakeholder status page →" / "Service detail →"). | Open |
| UX-SVC-18 | Minor | Screen 6 | Mobile rows show only the incident key and severity; the desktop rows also show the incident title. "3 of 6 affected · 15:02 IST" drops the word "updated", so the time reads as a start time. | Consistency (Nielsen 4), Nielsen 2 | Show the incident title under the key on mobile. Write "updated 15:02 IST". | Open |
| UX-SVC-19 | Minor | Screens 3, 6 | No row shows a service affected by two open incidents, so the "most severe wins" rule (AC-03.2) and the "incident(s)" links (AC-03.3) are not drawn. It is unclear which incident sets the shown status. | AC-03.2, AC-03.3, Nielsen 1 | Add a row with two incidents, listing both, ordered by the status each records, with the deciding one first. | Open |
| UX-SVC-20 | Minor | Screen 4 | The recent-incidents panel shows only the empty state, and its copy uses the internal word "retained" ("No other retained incidents…"). It does not say what period it covers (OP-4). The populated list is not drawn. | Nielsen 2 (match real world), AC-07.1 | Use plain copy ("No other incidents on these services in the last N days"), and draw a populated list (key, severity, title, date, status). Fill N when OP-4 is decided. | Open |
| UX-SVC-21 | Minor | Screen 1 | The catalog has no loading state, no load-error state, and no first-run state for an Admin with zero services. | Nielsen 1, Nielsen 9 | Add a skeleton or loading line, an error banner with Retry, and an empty catalog state with "+ Add service" for Admins and an explanation for others. | Open |
| UX-SVC-22 | Minor | Screen 4 | The "What we know" button is named only "Edit". The full incident page also has `04`'s Edit button (see `04` Screen 8), so screen-reader and voice-control users hear two identical "Edit" controls. | WCAG 2.4.6, 2.4.4 | Give it the accessible name "Edit what we know" (visible text can stay "Edit"). | Open |
| UX-SVC-23 | Suggestion | Screens 2, 4 | The permission messages show raw codes: "You don't have permission to change services (403)" and "You don't have access to this incident (403)". The code means nothing to most users. | Nielsen 2, Nielsen 9 | Drop "(403)" from the heading, or move it to small muted text. Align with `04`. | Open |
| UX-SVC-24 | Suggestion | Screen 4 | Each status select has a visible label "Status for Payments API" directly beside the "Payments API" cell, which doubles the text in a two-row table. | Nielsen 8 (minimalist design) | Keep the label for assistive technology but hide it visually, or use the row's service cell as the label via `aria-labelledby`. | Open |
| UX-SVC-25 | Suggestion | Screen 4 | "Open full runbook ↗" and the evidence links open outside the app, but only the ↗ glyph says so. | WCAG 3.2.5 (advisory), Nielsen 1 | Add "(opens in new tab)" as visually hidden text on external links. | Open |
| UX-SVC-26 | Suggestion | Screen 5 | The dialog copy contains an internal reference ("to be confirmed (OP-3)"), which must not ship. The URL error for "grafana/payments" asks the user to retype the scheme. | Nielsen 2, Nielsen 5 | Replace the OP-3 note with the real limits once decided. Offer "Use https://grafana/payments?" as a one-click fix instead of only an error. | Open |

## 6. Suggestions that would need a requirement change

Kept out of the design:

- **Remove or redact evidence.** No requirement lets a responder delete a mis-attached file or a snippet that contains a secret. The timeline is append-only (NFR-06). Under incident stress this mistake is likely, so it needs a requirement (who may redact, what stays on the timeline).
- **Live metric graphs inside System Tracker.** Excluded by the §2.2 non-goal; dashboards are links only.
- **A public, customer-facing view of the status dashboard.** Excluded by §2.2 and FR-COM-08 (internal only).
- **Service owners editing their own services.** Spec §3 gives create, edit and delete to Admins only.
- **Showing "potentially impacted" dependents in MVP.** FR-SVC-04 is P2; moving it earlier is a priority change.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 Most-severe status across open incidents | The explanatory line on Screen 3 states this reading as fact. | Keep the line, but it must change if OP-1 is decided otherwise. Draw the two-incident row (UX-SVC-19) so the rule is visible. |
| OP-2 Mitigated counts as open | Screen 3 lists Mitigated among the states that drive status. | Keep as provisional; revisit copy when decided. |
| OP-3 File size limits and types | Screen 5 cannot show limits; it shows an internal placeholder note. | Design the upload variants (UX-SVC-04) with a slot for limits; replace the note (UX-SVC-26). T-SVC-017 stays Blocked. |
| OP-4 Recent-incidents range and count | The panel cannot say what period it covers. | Plain copy with a placeholder period (UX-SVC-20). T-SVC-024 stays Blocked. |
| OP-5 Runbook embed vs preview | Screen 4 shows a text excerpt as a placeholder. | Keep the excerpt plus "Open full runbook". T-SVC-026 stays Blocked. |
| Gap (not numbered) — private incidents on the dashboard | The Spec does not say whether a private incident's service impact changes the status and the "3 of 6 affected" count that non-members see. Showing it leaks that something is wrong; hiding it shows a wrong status. Screen 3 shows no private data to Jordan Lee. | Flag to the Spec owner as a new OP. Do not decide in design. |
| Gap — tier values | Screen 2's Tier select shows only "Tier 2". The Spec and §8 do not define the tier vocabulary. | Flag as a new OP; the select stays a placeholder. |
| Gap — evidence data model | §8 Attachment kind is link/file/image; there is no snippet kind, label or file size. Screen 5 has a Label field and Screen 4 shows "312 KB". | Flag to the Spec owner: confirm snippet storage and whether label and size are stored. |
| Gap — deleting a service in use | No rule for deleting a service that is on open incidents, is a dependency, or appears in past incidents. | Flag as a new OP; the confirmation (UX-SVC-06) lists the impact but blocks nothing until decided. |
| Gap — concurrent edits of "What we know" | No rule for two responders editing at once (last write wins, lock, or warn). | Flag as a new OP; design shows a warn-before-save pattern (UX-SVC-05) as a proposal. |
| Gap — removing the last affected service | AC-02.1 says "one or more", but the Spec does not say whether the last one can be removed. | Flag as a new OP; draw the case once decided (UX-SVC-01). |
| PD-2 (requirement.md §16) — can Viewers declare | Affects the "Declare incident" button for Viewers on Screen 3. | Follow the interim handling (hidden for Viewers) (UX-SVC-15). Do not resolve here. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-SVC-018 | UX-SVC-01, 02, 04, 05 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-SVC-027 | UX-SVC-03, 06 | Re-map to the IDs in §5 of this review, by phase. |
