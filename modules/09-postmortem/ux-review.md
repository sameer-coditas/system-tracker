# Module 09 — Postmortem — UX Review

| Field | Value |
|---|---|
| Module | `09-postmortem` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation review** of `design.html` against `Spec.md`. It must be repeated on the built UI: after the P0 UI (T-PM-013, findings applied in T-PM-014) and after the P1 UI (T-PM-028, findings applied in T-PM-029). The finding IDs in this run replace earlier ones, so the ID lists in T-PM-014 and T-PM-029 need to be re-mapped to the IDs below.

## 1. Scope and method

Screens reviewed in `design.html`:

- Screen 1 — Postmortem editor (INC-2026-0038, owner view), including the annotated read-only state.
- Screen 2 — Incident page: postmortem card and Close gate, with the Admin override dialog.
- Screen 3 — Optional postmortem (INC-2026-0041, SEV3): Responder and Viewer.
- Screen 4 — Admin: which severities require a postmortem, plus the Responder 403 state.
- Screen 5 — Private incident: no access (INC-2026-0040).
- Screen 6 — Mobile (360 px): reviewing a postmortem.

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA, checked against the markup and CSS: contrast computed from the CSS colours (text and non-text), labels and their association, fieldset/legend, accessible names, focusable controls, roles and ARIA, error identification, live regions, heading structure. 44 px touch targets on mobile, as set by `01-access-administration` for mobile screens.
- NFR-08: core flows (declare, update, add action, add note) in ≤ 3 clicks; works on mobile browsers.
- NFR-09: severity and status never shown by colour alone.
- Consistency with the shared tokens and with sibling designs (`04-incident-management` Close gate, `08-action-tracking` action item fields and status glyphs).
- Clarity and error prevention: unconfirmed destructive or irreversible actions, lost edits, ambiguous copy, missing empty/error/loading/permission states.
- Internal data consistency of the mockup (names, times, weekdays, counts, computed metrics).
- Coverage of every Spec AC that has a UI.

Contrast results: all text passes AA. Lowest text pairs are muted `#555E6C` on `--info` `#E3EEFD` (5.59:1) and on `--bg` `#F6F7F9` (6.11:1). Badges and chips are 7.05:1 or higher; the P1 tag is 7.96:1; error text `#8A1C12` on white is 9.31:1. The disabled button (`#6B7380` on `#F1F2F4`, 4.27:1) is exempt. The one failure is non-text: the rich-text editor border (see UX-PM-03).

Data checks that pass: impact start 14:23 and detection 14:35 give TTD 12 min; mitigation 15:45 gives TTM 1 h 22 min from impact start; resolution 17:00 gives TTR 2 h 37 min, which matches the Summary text; 17:00 IST = 11:30 UTC; "Action Items (2)" on mobile matches the two rows on desktop; responder and reviewer names are used consistently across screens.

## 2. Summary

The design covers most UI-facing ACs. Severity and status always carry a glyph and text, and the private and permission states are clear. The main risks are in the editor. Publish has no confirmation, although editing after publish is undecided and Publish unlocks Close. Nine rich-text sections have no save state. The editors and toolbar are not accessible. Pre-filled timeline, responders and metrics are drawn as static, not editable, content. The root cause field silently defaults to "config". The Close gate is drawn differently here and in `04`. Mobile controls are below 44 px. Verdict: **not ready for build as drawn**. The 7 Major findings should be fixed in the design first. None is Critical.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 7 | 7 | 0 |
| Minor | 13 | 13 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **23** | **23** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 SEV1/SEV2 required by default, Admin can change | Screen 4; Screen 2 card "required for SEV2"; Screen 3 "optional for SEV3" | Covered (Admin form issues: UX-PM-19) |
| AC-01.2 draft auto-created on Resolved | Screen 2 (card exists on a Resolved SEV2 incident) | Covered (outcome only; creation is a background event) |
| AC-01.3 Responder creates on demand | Screen 3, Responder panel | Covered (creation before Resolved: §7 G-1) |
| AC-01.4 draft when severity is raised on a Resolved incident | Screen 3 annotation only | Partly — no state drawn; annotation says the card switches to the Screen 2 card |
| AC-02.1 pre-fill summary, impact, key events, responders, metrics | Screen 1 sections 1–3 and responders/metrics line | Partly — no state for parts that are not pre-filled in MVP (PD-3) (UX-PM-18) |
| AC-02.2 pre-filled content editable | Screen 1 | Partly — timeline, responders and metrics drawn as static content (UX-PM-04) |
| AC-03.1 nine sections in order | Screen 1; Screen 6 | Covered on desktop; mobile merges sections 4–8 (UX-PM-16) |
| AC-03.2 rich text | Screen 1 toolbar and editors | Partly — toolbar is plain text, editors have no role/name (UX-PM-03) |
| AC-03.3 blameless statement | Screen 1 banner; Screen 6 banner | Covered |
| AC-04.1 owner defaults to IC | Screen 1 (Ravi Kumar, IC) | Covered |
| AC-04.2 due date default 5 business days | Screen 1 help text | Partly — shown date is not the default and is not marked as changed (UX-PM-08) |
| AC-04.3 owner and due date on postmortem and incident | Screen 1; Screen 2 card; Screen 6 | Covered |
| AC-05.1 Draft → In Review → Published | Screen 1 Status card | Partly — only In Review drawn; no Draft → In Review control (UX-PM-09) |
| AC-05.2 reviewers added and comment | Screen 1 Reviewers and Comments cards; Screen 6 | Covered (no empty-comment error: UX-PM-12) |
| AC-05.3 status changes on incident timeline | Screen 1 annotation 7 | Partly — annotation only; no timeline entry drawn |
| AC-06.1 items created as Follow-up items in `08` | Screen 1 section 9 form | Partly — form omits Description, a `08` field (UX-PM-10) |
| AC-06.2 items appear in My action items | Screen 1 annotation 6 | Covered by annotation; screen owned by `08` |
| AC-06.3 live item status | Screen 1 section 9; Screen 6 | Covered (glyph conflict: UX-PM-11) |
| AC-07.1 root cause category from list | Screen 1 select | Partly — silent default "config", order differs from Spec (UX-PM-05) |
| AC-07.2 category feeds `10` | No UI in this module | n/a |
| AC-08.1 Close blocked until Published | Screen 2 | Covered (differs from `04`: UX-PM-06) |
| AC-08.2 Admin override with reason | Screen 2 dialog | Covered (differs from `04`: UX-PM-06) |
| AC-08.3 no gate when not required | Screen 2 annotation only | Partly — no state drawn |
| BR-1 blameless | Screen 1, Screen 6 | Covered |
| BR-2 privacy follows incident | Screen 5 | Covered |
| BR-3 times in user zone | Screen 1 (IST, UTC for resolved time) | Covered (year missing on a cross-year date: UX-PM-22) |
| §3 Viewer read-only | Screen 1 annotation; Screen 3 Viewer panel | Partly — read-only editor not drawn (UX-PM-21) |
| §3 Admin-only settings and 403 | Screen 4 | Covered (403 copy: UX-PM-20) |

## 4. Click-count check

Clicks count activations only (links, buttons, focusing a field, opening a select). Typing is not counted.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Open postmortem from incident | Incident page → "Open postmortem" | 1 | Pass |
| Create optional postmortem | Incident page → "Create postmortem" | 1 | Pass |
| Add follow-up item (NFR-08 "add action") | Incident page → "Open postmortem" → Title field → "+ Add follow-up item" | 3 with default owner and priority | Pass only if defaults are accepted. Priority shows a placeholder, so choosing it adds 2 (open select, pick) = 5. At risk; depends on `08` OP-1 |
| Add follow-up item on mobile | Screen 6 | — | Not possible; no form on mobile (UX-PM-16) |
| Comment as reviewer (NFR-08 "add note") | Postmortem → comment box → "Comment" | 2 (3 from incident page) | Pass |
| Comment on mobile | Comment field → "Comment" | 2 | Pass (targets too small: UX-PM-07) |
| Publish (owner) | Postmortem → "Publish" | 1 (2 from incident page) | Pass, but no confirmation (UX-PM-01) |
| Admin closes with override | "Close anyway (Admin override)" → Reason field → "Close incident" | 3 | Pass |
| Change owner or due date | "Change" → picker (not drawn) → confirm (not drawn) | Unknown | Not verifiable; picker not drawn |
| Change severity requirement (Admin) | Admin nav → Postmortems page (no sub-nav drawn) → checkbox → "Save" | 4 | Not a core flow under NFR-08; path to the page is not drawn |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-PM-01 | Major | Screen 1 | "Publish" in the Status card acts in one click with no confirmation. Annotation 7 says editing after publish is not shown (OP-6), and publishing unlocks Close (AC-08.1). An accidental publish may not be reversible and lets the incident be closed. Sections 5–8 are still empty when Publish is offered. | Nielsen 5 (error prevention), Nielsen 3 (user control); AC-05.1, AC-08.1, OP-6 | Add a confirmation dialog: "Publish this postmortem? The incident can then be closed." Name the consequence that OP-6 decides once it is resolved. No new behaviour. | Open |
| UX-PM-02 | Major | Screen 1 | Nine rich-text sections and the category select have no save model. There is no Save button, no "Saved / Saving / Unsaved changes" indicator, no save-failure state, and no warning on leaving the page with unsaved edits. Nothing shows when someone else (Admin, owner) is editing the same section, though NFR-03 pushes live changes. Long free-text edits can be lost. | Nielsen 1 (visibility of system status), Nielsen 5; NFR-03 | Draw the save state next to the Status card (autosave with "Saved 11:04 IST" or an explicit Save), a save-error banner with retry, a leave-page guard, and a notice when another user changed the section. | Open |
| UX-PM-03 | Major | Screen 1 | The rich-text editors are not accessible. The toolbar is plain text ("B · I · List · Link · Heading" in `div.toolbar`), not buttons. It appears only above Summary. Only Summary has `role="textbox"` and an `aria-label`. Impact and sections 4–8 are `div.rt tabindex="0"` with no role, no name and no `aria-multiline`, so a screen reader announces an unnamed group. The editor border `#DDE1E7` on white is 1.31:1, below the 3:1 needed to see the field boundary (1.4.11). Text inputs use `#8C95A3` (3.02:1). | WCAG 1.3.1, 1.4.11, 4.1.2; AC-03.2 | Use a real toolbar (`role="toolbar"`, buttons with names and pressed state, keyboard shortcuts) on every section. Give each editor `role="textbox"`, `aria-multiline="true"` and `aria-labelledby` pointing to its h5. Use the input border colour `#8C95A3` for editors. | Open |
| UX-PM-04 | Major | Screen 1 | Pre-filled timeline, responders and metrics are not editable. Section 3 is a static `table.t`, and responders and metrics are a muted 12 px `p.help` line under it. AC-02.2 says pre-filled content is editable. The responders and metrics also look like hint text, not content. | Nielsen 4 (consistency); AC-02.1, AC-02.2 | Draw section 3 as an editable block, like sections 1–2, with the key events inserted as rows or list items. Show responders and metrics as normal body text inside the section. Show their pre-fill source with the same "pre-filled … · editable" hint as Summary. | Open |
| UX-PM-05 | Major | Screen 1 | The root cause select (`#rc`) has no empty option. A new postmortem shows "config" as if chosen, and an untouched field would send "config" to the `10` root cause report. The option order (config first) also differs from the Spec list (deploy/change first). | Nielsen 5 (error prevention); AC-07.1, AC-07.2 | Add a first option "Not set". Report a missing category as "Not set", not as a real category. Use the Spec order. Whether Publish requires a category is not in the Spec; flag it, do not add it. | Open |
| UX-PM-06 | Major | Screen 2 | The Close gate is drawn differently here and in `04-incident-management/design.html`. `04` uses an error banner (⛔, `banner err`) naming owner and due date, and an inline override field with "Close with override". `09` uses a warning banner (⚠️, `banner warn`), a "Close anyway (Admin override)" button and a dialog whose confirm is "Close incident". The 09 override button also has the same visual weight as the disabled Close button. | Nielsen 4 (consistency and standards); AC-08.1, AC-08.2 | Agree one gate design with `04`: one banner type, one override label, one layout (a dialog is better, because it allows a confirm step). Style the override as secondary, below the banner. Put "Open postmortem" in the banner as the first next step. | Open |
| UX-PM-07 | Major | Screen 6 | Touch targets on mobile are below 44 px. `.btn` (13 px text × 1.45 line height, 6 px padding) is about 33 px tall: "＋ Declare", "☰", "Comment". The `<summary>` rows of the collapsed sections are about 20 px. The bell is a `span`, so it is not a target at all. `01-access-administration` sets ≥ 44 px for mobile screens. | NFR-08 (mobile use); consistency with `01`; WCAG 2.5.5 (AAA, used here as project convention) | Set `min-height:44px` for buttons, summary rows and form controls in the mobile layout. Pad summary rows to full width. | Open |
| UX-PM-08 | Minor | Screen 1, Screen 2, Screen 6 | The due date shown (26 Dec 2026) is a Saturday. It sits next to help text "Default: 5 business days after resolved". Resolution was Saturday 19 Dec, so the Mon–Fri default is Friday 25 Dec (a public holiday, OP-1). Only annotation 3 explains that the date was set by hand. A reader sees a date that matches neither the rule nor a business day. | Nielsen 1, Nielsen 2 (match with real world); AC-04.2, OP-1 | When the date was changed, say so: "26 Dec 2026 (changed from default 25 Dec)". Choose a weekday for the mockup's manual date. | Open |
| UX-PM-09 | Minor | Screen 1 | The Status card draws only the In Review state, with a Publish button. It does not show how a Draft moves to In Review, or whether In Review can go back to Draft. The status is also shown twice (title chip and Status card). | Nielsen 1; AC-05.1 | Draw the Draft state with "Send for review" and the Published state. Keep the title chip and use the card for the action only. Do not decide on moving back to Draft (§7 G-6). | Open |
| UX-PM-10 | Minor | Screen 1 | The legend of the new follow-up form says it uses the fields and rules from 08-action-tracking, but the form omits Description, which `08` AC-01.1 lists. Due is a free-text input pre-filled "29 Dec 2026 18:00 IST", with no format hint or picker. Priority shows only the placeholder "— values per 08 OP-1 —". | Nielsen 4, Nielsen 5; AC-06.1; `08` AC-01.1 | Add Description, or say it is optional and editable later in `08`. Use the same date-time control as `08`. Leave Priority to `08` OP-1. | Open |
| UX-PM-11 | Minor | Screen 1, Screen 6 | Action item status glyphs do not match `08`. `09` draws "◔ In Progress" where `08` uses "▶ In Progress". "○ Open" (shared with `08`) uses the same glyph as "○ SEV4". | NFR-09; consistency with `08` | Use `08`'s glyph set for item status. Raise the ○ conflict with `08`, so that one glyph means one thing across modules. | Open |
| UX-PM-12 | Minor | Screen 1, Screen 6 | The comment box has no empty-comment error, no posting or posted feedback, and no list update shown. The section 9 form, by contrast, shows its error state. | Nielsen 9 (error recovery), Nielsen 1; AC-05.2 | Show "Enter a comment" inline with `aria-invalid` and `aria-describedby`, as in the follow-up form. Show the new comment at the end of the list after posting. | Open |
| UX-PM-13 | Minor | Screen 2 | Wrong or missing ARIA on the gate. The banner is a static message on page load but uses `role="alert"`, so it interrupts on every visit. The disabled "■ Close incident" button cannot take focus and has no `aria-describedby` to the banner, so keyboard and screen-reader users do not learn why it is disabled. The dialog has `role="dialog"` but no `aria-modal="true"` and no `aria-describedby` for its audit-log note. | WCAG 4.1.2, 4.1.3, 1.3.1 | Use `role="status"` or no role for the static banner. Use `aria-disabled="true"` on the Close button (so it stays focusable) with `aria-describedby` to the banner. Add `aria-modal` and `aria-describedby` to the dialog and move focus into it on open. | Open |
| UX-PM-14 | Minor | Screen 1 | Weak structure for assistive technology. Section headings jump from h3 to h5, while h4 is used only in the side cards. The `.meta` items use `<label>` for Owner, Due and Resolved with no associated control. Status glyphs are emoji (👁, 📘, ✎) and are read aloud ("eye", "blue book") before the status text. | WCAG 1.3.1, 2.4.6 | Use h4 for template sections. Use `<dl>`/`<dt>` or plain text for read-only meta. Mark decorative glyphs `aria-hidden="true"` so the text carries the status (NFR-09 is still met visually). | Open |
| UX-PM-15 | Minor | All screens | The notification bell is a `span` with `aria-label` in every frame. It is not focusable and not a button, and `aria-label` on a span with no role is not reliably announced. The unread count appears only on Screen 1. | WCAG 2.1.1, 4.1.2; consistency | Draw the bell as a button with "Notifications, N unread", as in the shared shell. Show the count consistently. | Open |
| UX-PM-16 | Minor | Screen 6 | The mobile view leaves out things the desktop has. Action items drop their due date, so overdue items cannot be spotted. Sections 4–8 are merged under "4–8 Analysis sections", so Root Cause(s) cannot be opened directly. There are no owner controls (Publish, Add reviewer, add follow-up item, edit). The annotation states only that reviewer edit rights are pending. | NFR-08 (mobile use), Nielsen 7 (flexibility); AC-03.1, AC-06.3 | Keep one collapsible row per section. Show due time on items. Say on the screen what an owner sees on mobile (at least Publish and the item list), or state that editing is desktop-only. | Open |
| UX-PM-17 | Minor | Screen 1 | Action item titles in section 9 are plain text. They do not link to the item in `08`, where status, notes and Won't Do reasons live, so users must find the item again through My actions. | Nielsen 7 (efficiency), Nielsen 3 | Make each title a link to the `08` item detail. | Open |
| UX-PM-18 | Minor | Screen 1 | No state is drawn for pre-fill that is missing. PD-3 schedules MVP pre-fill of summary and responders only, with key events and metrics in P1. Pre-fill can also fail or be empty (no key events flagged). Screen 1 shows every part filled. | Nielsen 1; AC-02.1; requirement.md PD-3 | Draw the MVP empty state for Impact, Timeline and Metrics ("No key events flagged yet — add them on the timeline or write here"). | Open |
| UX-PM-19 | Minor | Screen 4 | Each checkbox label holds static text ("Required" / "Optional") that repeats the checkbox state. It will contradict the box as soon as the box is toggled, and screen readers announce "SEV3 Optional, not checked". There is no saved confirmation, no save error and no guard against leaving with unsaved changes. The path from the Admin nav item to this page is not drawn. | Nielsen 1, Nielsen 5; WCAG 2.5.3 | Make the label the severity only, under the legend "Require a postmortem for". Show "Saved" feedback and a leave guard. Draw the Admin sub-navigation entry. | Open |
| UX-PM-20 | Minor | Screen 4, Screen 5 | Permission messages differ. Screen 4 shows "(403)" in user-facing copy and gives no way out. Screen 5 explains whom to ask and offers "Back to incidents". | Nielsen 4, Nielsen 9 | Remove the status code from the copy. Add a "Back to home" link and say who can change the setting. | Open |
| UX-PM-21 | Suggestion | Screen 1 | The Viewer read-only state of a Published postmortem is described in a paragraph under the annotations but not drawn. It is a T-PM-028 deliverable. It is not shown whether Viewers see comments and reviewer names. | Nielsen 1; §3 | Draw the read-only state, including how comments are shown or hidden (see §7 G-3). | Open |
| UX-PM-22 | Suggestion | Screen 1 | The second action item's due date "05 Jan 18:00" has no year, and it falls in 2027 while the rest of the page is in 2026. The Timeline also omits the year. | Nielsen 2; BR-3 | Show the year when a date is outside the current year. | Open |
| UX-PM-23 | Suggestion | Screen 1 | Nothing tells the owner which sections are still empty before Publish (sections 5–8 are empty in the mockup). | Nielsen 5 | In the Publish confirmation (UX-PM-01), list the empty sections as information. Do not block publishing; the Spec defines no completeness rule. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- An "Overdue" badge on postmortems past their due date, on the incident card and in the editor. The Spec defines a due date (AC-04.2) but no overdue state. OP-7 covers notifications only.
- A list of all postmortems with owner, status and due date. Not in FR-PM-01 to 08; the nearest is the Resolved > 30 days list in `11-data-retention` (FR-ADM-08).
- Reviewer sign-off ("Approve") before Publish. FR-PM-05 gives reviewers comments only.
- Requiring a root cause category or non-empty sections before Publish. No completeness rule exists in FR-PM-05 or FR-PM-07.
- Templates per severity or team. FR-PM-03 defines one default template.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 | Default due date may differ by holidays or zone. Mockup default 25 Dec is a public holiday. | Help text names the rule; Mon–Fri used. UX-PM-08 asks to mark changed dates. Not resolved here. |
| OP-2 | Unknown whether reviewers or responders get edit controls | Edit controls drawn for owner/Admin only; Screen 6 notes reviewer edit rights pending. Draw both variants once decided. |
| OP-3 | Unknown whether the owner may reassign ownership | "Change" link shown to owner, following the Spec's provisional ✔. |
| OP-4 | Unknown whether non-reviewer responders see the comment box | Comment box shown to reviewer, owner and Admin. |
| OP-5 | Category list may change or be Admin-editable | Fixed seven-value list, no Admin screen. UX-PM-05 adds "Not set" only. |
| OP-6 | Unknown whether a Published postmortem can be edited | No post-publish editing drawn. Raises the stakes of UX-PM-01. |
| OP-7 | Unknown whether the owner is notified on creation or near the due date | No notification UI drawn. |
| G-1 (not numbered in Spec) | Screen 3 offers "Create postmortem" on an Investigating incident. AC-04.1 (IC at resolution) and AC-04.2 (5 business days after resolved) then give no owner or due date. | Flag to the Spec owner. Do not show owner or due until decided. |
| G-2 (not numbered in Spec) | Screen 4 says changes apply to incidents that reach Resolved after saving. The Spec does not say what happens to incidents that are already Resolved, which affects the Close gate. | Keep the help text; confirm the rule in the Spec. |
| G-3 (not numbered in Spec) | Not specified whether comments stay visible after Publish, and to whom (Viewers read Published postmortems per §3). | Affects UX-PM-21. Flag to the Spec owner. |
| G-4 (`08` OP-1) | Action item priority values are undefined, so the follow-up form shows a placeholder and the add-action click count is uncertain. | Placeholder kept; resolve in `08`. |
| G-5 (requirement.md PD-3) | MVP pre-fills only summary and responders; key events and metrics come in P1. | UX-PM-18 asks for the MVP state. |
| G-6 (not numbered in Spec) | AC-05.1 lists only forward moves. Not specified whether In Review can go back to Draft, or Published back to In Review. | UX-PM-09 draws forward moves only until decided. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-PM-014 | UX-PM-02, UX-PM-05, UX-PM-07 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-PM-029 | UX-PM-01, UX-PM-04, UX-PM-06, UX-PM-08 | Re-map to the IDs in §5 of this review, by phase. |
| `Plan.md` | UX-PM-01 | Check each reference against §5 of this review; update or remove it. |
