# Module 05 — Timeline & Documentation — UX Review

| Field | Value |
|---|---|
| Module | `05-timeline-documentation` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation review** of `design.html` (Design v1.0) against `Spec.md`. It must be repeated on the built UI: MVP screens after T-DOC-012 (checked in T-DOC-014, signed off in T-DOC-015), v1 screens after T-DOC-024 (checked in T-DOC-025, signed off in T-DOC-026). The finding IDs listed in T-DOC-014 and T-DOC-025 come from an earlier draft and must be re-mapped to the IDs below.

## 1. Scope and method

Reviewed: all seven screens in `design.html`, including markup and CSS.

- Screen 1 — Incident timeline (Responder, desktop)
- Screen 2 — Add a back-dated note (validation error)
- Screen 3 — Correct and hide entries (Admin view)
- Screen 4 — Key events and metrics (P1)
- Screen 5 — Export incident (P1)
- Screen 6 — Viewer read-only, private incident 403, and new-incident state
- Screen 7 — Timeline on mobile (360 px)

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA: contrast computed from the CSS colours, labels, fieldset/legend, accessible names, keyboard focus, ARIA roles, error identification, live regions, 44 px touch targets on mobile.
- NFR-08: core flows in ≤ 3 clicks (here: add note) and use on mobile browsers.
- NFR-09: severity, status and markers not conveyed by colour alone.
- Consistency with the shared tokens (`:root`) and with sibling module designs (04, 06, 07, 08).
- Use under incident stress: speed, clarity, error prevention, missing states.
- Internal data consistency of the mockup (names, times, counts, computed values).
- Coverage of every Spec AC that has a UI.

Contrast results (all text passes AA): muted `#555E6C` on white 6.55:1, on `#F3F4F6` 5.96:1; markers 7.05–9.26:1; links `#2952CC` 6.62:1; `.p` tag 9.53:1; error text `#8A1C12` 9.31:1; field border `#8A93A3` 3.10:1 (passes 1.4.11). Only the secondary button border `#DDE1E7` (1.31:1) is low (UX-DOC-26).

## 2. Summary

The design gets the core rules right. There is no Edit or Delete anywhere. Back-dated notes show both times. Hiding is Admin-only with a required reason. Markers and badges always carry a glyph and text. The weak points are in the details that matter during a SEV1. No entry shows a date. The event-time field is free text. The corrected fact is easy to miss. The hide dialog does not say which entry it hides. Loading, failure and lost-connection states are missing. The mobile frame drops entry actions and has small touch targets. The ≤ 3-click claim for "add note" depends on a default tab that no design defines, and the tabbed layout differs from module 04's single-page incident view.

Verdict: **not yet ready for the MVP UI task (T-DOC-012)**. Resolve the Major findings in the design first. The backend tasks are not blocked.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 10 | 10 | 0 |
| Minor | 13 | 13 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **26** | **26** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 automatic entries of every kind | Screen 1, Screen 6 | Partly — system, note, update and action entries drawn; attachment, severity change/request and role change entries not drawn (UX-DOC-20) |
| AC-01.2 type, actor, event and recorded time shown | Screen 1 | Covered (actor missing on mobile system entries, UX-DOC-08) |
| AC-01.3 chronological by event time | Screen 1, Screen 7 | Covered (tie order undefined, §7) |
| AC-01.4 live within 2 s | Screen 1, Screen 7 | Partly — one live region per entry; no lost-connection state (UX-DOC-06, UX-DOC-07) |
| AC-01.5 no edit or delete | Screen 1, Screen 3, Screen 6 | Covered |
| AC-02.1 add note, event time defaults to now | Screen 1, Screen 2, Screen 7 | Partly — free-text time field (UX-DOC-03) |
| AC-02.2 recorded time kept | Screen 1, Screen 2 | Covered |
| AC-02.3 back-dated marker and position | Screen 1, Screen 2, Screen 7 | Covered |
| AC-02.4 note in ≤ 3 clicks | Screen 1, Screen 7 | Partly — depends on the incident's default tab (UX-DOC-01, §4) |
| BR-2 no future event time | Screen 2 | Covered |
| AC-03.1 four key-event kinds (P1) | Screen 1, Screen 4 | Partly — not available on mobile (UX-DOC-08); menu ARIA (UX-DOC-12) |
| AC-03.2 flag/unflag recorded (P1) | Screen 4 | Covered |
| AC-03.3 key events to postmortem (P1) | — | No UI in this module |
| AC-04.1 no delete | Screen 1, Screen 3 | Covered |
| AC-04.2 correction with "Corrected" marker | Screen 1, Screen 3, Screen 7 | Partly — marker is not a link, corrected fact buried, no correction on mobile (UX-DOC-04, UX-DOC-08) |
| AC-04.3 Admin hide with reason, audit, hidden from non-Admins | Screen 3, Screen 6 | Partly — dialog does not identify the entry (UX-DOC-05); hidden entry still visible in Screen 1 (UX-DOC-14) |
| AC-05.1 stored in UTC | Screen 2 ("Saved as 08:58 UTC") | Covered (copy, UX-DOC-16) |
| AC-05.2 viewer's zone with zone label | All screens | Partly — zone shown, date never shown (UX-DOC-02); UTC by hover only (UX-DOC-09) |
| AC-06.1 / AC-06.3 metrics, "—" when missing (P1) | Screen 1, Screen 4 | Covered (data and labels, UX-DOC-13, UX-DOC-17) |
| AC-06.2 metrics update when timestamps change (P1) | Screen 4 (hint text) | Partly — stated in copy only; no changed state drawn |
| AC-06.4 metrics to 09 and 10 (P1) | — | No UI in this module |
| AC-07.1 export Markdown / PDF (P1) | Screen 5 | Partly — no generating or failed state (UX-DOC-07) |
| AC-07.2 retention notice (P1) | Screen 5 | Covered (day count, §7) |
| AC-07.3 hidden excluded for non-Admins (P1) | Screen 3 dialog copy | Partly — Admin case not stated on the export screen (UX-DOC-19) |
| AC-07.4 private export limited (P1) | Screen 5 | Covered (copy, UX-DOC-18) |
| BR-3 visibility follows privacy | Screen 5, Screen 6 | Covered |
| §3 Viewer read-only | Screen 6 | Covered (empty-state copy, UX-DOC-21) |
| §3 Hide is Admin-only | Screen 3 | Covered |
| NFR-08 mobile | Screen 7 | Partly — missing actions, small targets (UX-DOC-08) |
| NFR-09 not colour alone | All screens | Covered |

## 4. Click-count check

Counted from the Home dashboard. Typing is not counted. Focusing a field counts as a click, as in TC-DOC-017.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Add a note, default time — incident opens on Timeline tab | Incident row → note box → "Add note" | 3 | Pass |
| Add a note, default time — incident opens on Overview | Incident row → Timeline tab → note box → "Add note" | 4 | Fail (UX-DOC-01). No design defines the default tab. |
| Add a back-dated note | Above + event-time field | 4–5 | Over 3; back-dating is optional, but the free-text field adds typing errors (UX-DOC-03) |
| Add a note on mobile (Screen 7) | Incident → Timeline tab → note box → "Add note" | 4 | Fail unless Timeline is the default tab (UX-DOC-01) |
| Add a correction (desktop, from timeline) | "Add correction" → correction box → "Add correction" | 3 | Pass |
| Add a correction on mobile | — | — | Not possible: no entry actions in Screen 7 (UX-DOC-08) |
| Admin hides an entry (from timeline) | "Hide…" → reason box → "Hide entry" | 3 | Pass |
| Flag a key event (P1, from timeline) | "Key event ▾" → kind | 2 | Pass |
| Export Markdown (P1, from timeline) | "Export…" → "Download" | 2 | Pass |
| Export PDF (P1, from timeline) | "Export…" → PDF → "Download" | 3 | Pass |
| Reach the newest entry | "↓ Jump to latest" | 1 | Pass (desktop only) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-DOC-01 | Major | Screen 1, Screen 7 | The composer sits on a "Timeline" tab, and no design says which tab an incident opens on. If it opens on Overview, adding a note takes 4 clicks (row, Timeline tab, note box, "Add note"), on desktop and on mobile. The Screen 1 annotation claims "≤ 3 clicks" without this condition. Module 04 draws the incident page as one page with sections ("What we know · Timeline · Roles · Updates · Actions ↓"), not tabs, so the two designs disagree. | NFR-08; AC-02.4; TC-DOC-017; consistency with 04 | Agree the incident page structure with 04. Either make the note composer reachable without a tab switch (on the default view or as a "+ Note" control in the incident header), or make Timeline the default tab. Restate the click path in the annotation. | Open |
| UX-DOC-02 | Major | Screen 1, Screen 3, Screen 4, Screen 7 | No time on the timeline shows a date. Entries, "recorded 14:51 IST", "see 15:05 IST", "Hidden … at 15:22 IST" and the metric sources show only HH:MM. Incidents can run past midnight or for days. TC-DOC-033 expects "2026-12-23 01:30 IST" after a roll-over. Module 04 shows "09:14 UTC, 22 Dec 2026". | AC-05.2; TC-DOC-033; Nielsen: visibility of system status | Add a date separator row whenever the date changes (e.g. "Tue 22 Dec 2026"). Add the date to cross-references when it differs from the entry's own date. Include the full date in each time's accessible name. | Open |
| UX-DOC-03 | Major | Screen 1, Screen 2, Screen 7 | The event-time field is a plain text input with the prose value "Now — 15:30 IST". The expected format ("2026-12-22 16:10") appears only in the error state. "Use now" appears only in Screen 2. There is no date or time picker. On a phone, responders must type a date string by hand. | Nielsen: error prevention; AC-02.1; NFR-08 | Use a date-and-time control (native `datetime-local` or a picker) that defaults to now, is labelled with the user's zone, and shows the format. Always show "Use now". Keep the BR-2 server check. | Open |
| UX-DOC-04 | Major | Screen 1, Screen 7 | The corrected fact is easy to miss. The 14:28 note still reads "v4.12". Its "✎ Corrected — see 15:05 IST" marker is the 7th item in a crowded header (time, type, author, back-dated, key event, P1, corrected). It is a `<span>`, not a link, although the annotation says it "links both ways". On mobile it reads only "✎ Corrected", with no reference. A responder skimming under stress will act on the wrong version. | Nielsen: visibility, recognition rather than recall; AC-04.2 | Put the "Corrected" marker first among the markers, as a link to the correction. Make "Corrects 14:28 IST note" a link back. Show a one-line excerpt of the latest correction under the original body (the original stays unchanged). Move markers to a second line on desktop too. | Open |
| UX-DOC-05 | Major | Screen 3 | The "Hide this entry?" dialog does not say which entry it hides. The correction dialog next to it does ("Correcting: 14:28 IST note by Mei Tanaka — …"). Whether hiding can be undone is unknown (OP-2), so hiding the wrong entry may be permanent from the UI. The dialog shows the "A reason is required" error before any submit. It has `role="dialog"` but no `aria-modal` or focus handling. | Nielsen: error prevention; WCAG 4.1.2; AC-04.3 | Quote the entry (time, type, author, first line) in the dialog. Show the reason error only after a submit attempt. Add `aria-modal="true"`, move focus into the dialog and return it on close. Do not promise un-hide in the copy until OP-2 is decided. | Open |
| UX-DOC-06 | Major | Screen 1, Screen 7 | Each new entry `<li>` carries `role="status" aria-live="polite"`. This replaces the list-item role, and on a busy SEV1 timeline (200 viewers, NFR-04) screen-reader users would hear every entry and lose their place. The mobile "New" entry has no live region at all. | WCAG 4.1.3, 1.3.1; incident stress | Use one visually hidden polite live region outside the list that announces a short, batched summary ("2 new entries"). Keep the `<li>` semantics. Do not move focus. Use the same pattern on mobile. | Open |
| UX-DOC-07 | Major | All screens | Key states are missing. Nothing shows the timeline loading or failing to load. Nothing shows the live connection lost or reconnecting, so a responder may read a stale timeline during a SEV1 (NFR-03). There is no submitting, success or failure state for "Add note". Because the list is oldest first and the composer is at the top, a new note lands out of view with no confirmation. There is no error for an empty note or empty correction. Export (a background job, T-DOC-022) has no generating or failed state. | Nielsen: visibility of system status, error recovery; NFR-03 | Draw these states: skeleton loading; load error with retry; a "Live updates paused — reconnecting…" banner; button busy state and no double submit; on success, a toast "Note added at 15:30 IST" with a "Show" link that scrolls to it; inline empty-text errors; export progress and failure with retry. | Open |
| UX-DOC-08 | Major | Screen 7 | The mobile frame drops several things. Entries have no "Add correction" or "Key event" actions, so an on-call responder cannot correct an entry from a phone. There is no "Jump to latest" or entry count. System entries lose their actor. The Updates tab is missing (desktop has five tabs, mobile four). Touch targets are too small: only "Add note" has `min-height:44px`. The ☰ menu and the bell are `<span>`s, not buttons, so they are not focusable. Tabs are about 35 px high. The event-time input is about 32 px high. | NFR-08; WCAG 2.5.5 (44 px target used as the project bar); 2.1.1 | Add an entry action menu (one "⋯" button per entry, ≥ 44 px) with the same actions as desktop. Add "Jump to latest". Keep the actor. Use the same tab set as desktop, or the section layout agreed with 04. Make ☰ and the bell real buttons. Give every control a 44 px minimum height. | Open |
| UX-DOC-09 | Major | Screen 1, Screen 7 | UTC is available only through "Hover a time to see UTC". Times are non-focusable `<span>`s. Keyboard users cannot reach it, and touch devices have no hover. Responders in other zones need UTC to match logs. Modules 04 and 06 show UTC inline ("14:44 IST (09:14 UTC)"). | WCAG 2.1.1, 1.4.13; NFR-08; consistency with 04/06 | Render each time as a `<time datetime="…">`. Show UTC on focus and on tap (or inline, as in 04 and 06). Include UTC in the accessible name. | Open |
| UX-DOC-10 | Major | Screen 1, Screen 7 | The tab strip has `role="tablist"`, but only "Timeline" has `role="tab"`. Overview, Updates, Actions and People are plain `<span>`s with no role and no focus, so keyboard users cannot switch tabs. The mobile tab strip has no roles at all. | WCAG 2.1.1, 4.1.2 | Give each tab `role="tab"`, `aria-selected`, `aria-controls` and roving `tabindex` with arrow keys. Or use links with `aria-current="page"` if each tab is its own URL. | Open |
| UX-DOC-11 | Minor | Screen 1, Screen 3 | "Add correction" and "Key event ▾" repeat on all seven entries with identical names, so a screen-reader list of buttons reads "Add correction" seven times. "Key event ▾" has no `aria-haspopup` or `aria-controls`, and `aria-expanded` appears only in Screen 4. These links are 12 px text with no padding (about 17 px tall). | WCAG 2.4.6, 4.1.2; Fitts | Add context to the accessible name ("Add correction to 14:28 IST note by Mei Tanaka"). Add `aria-haspopup="menu"` and `aria-expanded` to every "Key event" button. Pad the controls to at least 24 px tall on desktop. | Open |
| UX-DOC-12 | Minor | Screen 4 | The key-event menu items are `<div>`s with no `tabindex`. "Remove key-event flag" and the "Flag as key event" heading sit inside `role="menu"` with no role. | WCAG 4.1.2 | Group the four kinds as `menuitemradio` items. Add a `separator` and make "Remove key-event flag" a `menuitem`. Label the menu with `aria-label` instead of a heading div. Support arrow keys and Esc. | Open |
| UX-DOC-13 | Minor | Screen 4 | The example data contradicts itself. "Page acknowledged by Mei Tanaka" is flagged as "Mitigation applied", which is not a mitigation. Right after the flag, TTM and "Mitigated" still show "—". The flagged 14:46 entry shows no "★ Key event" marker. Users will not know whether flagging mitigation sets the metric (see §7 G-1). | Nielsen: match with the real world, consistency | Use a realistic entry (e.g. "Rollback to v4.12 complete") for the example. Show the ★ marker on the flagged entry. Add a short hint saying where "Mitigated at" comes from, once G-1 is decided. | Open |
| UX-DOC-14 | Minor | Screen 1, Screen 3 | Screen 1 is drawn at 15:30 IST ("Now — 15:30 IST"). It still shows Sam Ortiz's 15:15 update to a Responder, but Screen 3 says that entry was hidden at 15:22 IST. The body also differs: Screen 1 reads "card payments failing for most customers; rollback in progress…", Screen 3 reads "… contact jane.doe@customer.example …". The "7 entries" count would also drop to 6. | Internal data consistency | Make the screens agree: either hide a different entry in Screen 3, or remove the 15:15 entry from Screen 1 and set the count to 6. | Open |
| UX-DOC-15 | Minor | Screen 1, Screen 4 | More data conflicts. The "Detection" key event is on the 14:44 "Incident declared" entry, but Screen 4 says "Detected 14:38 IST". Screen 4 uses impact start 14:32 and detection 14:38. Module 04 uses 14:30 and 14:40 for the same incident, which would make TTD 10 min, not 6. Module 04's 15:01 update already names the cause, but here status changes to Identified only at 15:10. After the correction says v4.13 was faulty, the action rolls back to v4.11, not v4.12. | Internal and cross-module data consistency | Align the INC-2026-0042 example data with 04 and 06 (impact start, detection, update times). Put the Detection flag on an entry at the detection time. Make the rollback target match the corrected version. | Open |
| UX-DOC-16 | Minor | Screen 2 | The error `e2` is referenced by `aria-describedby` on the note textarea as well as on the time field, so the valid textarea is described by the time error. The hint "Saved as 08:58 UTC" reads like the saved (recorded) time, while the line above says the note is saved with the real time it was recorded. | WCAG 3.3.1, 1.3.1; Nielsen: clear language | Remove `aria-describedby="e2"` from the textarea. Reword the hint to "Event time: 08:58 UTC". | Open |
| UX-DOC-17 | Minor | Screen 1, Screen 4 | The metrics panel differs between screens. Screen 1 says "Time to detect", Screen 4 says "TTD — time to detect". Screen 1 shows "Formulas provisional (OP-1)" to end users, which is an internal reference. `aria-label="not available yet"` sits on a `<b>` with no role, so it is not reliably announced, and Screen 4 lacks it. | Nielsen: consistency; WCAG 1.1.1, 4.1.2 | Use one label set (e.g. "TTD — time to detect") in both screens. Replace "OP-1" with plain copy or remove it once OP-1 closes. Write "Not recorded yet" as visible text, or use a visually hidden span, instead of `aria-label` on `<b>`. | Open |
| UX-DOC-18 | Minor | Screen 5, Screen 6 | There are three different 403 texts. Screen 6 says "Private incident. INC-2026-0040 is visible only to invited members and Admins. Ask the Incident Commander for access. (403)". Screen 5 says "You don't have access to this private incident. Export is limited to invited members and Admins. (403)". Module 04 says "You don't have access to this incident (403). It is private. Ask its Incident Commander or an Admin to invite you." with a 🔒 glyph. | Nielsen: consistency and standards | Reuse 04's 403 text and glyph on both screens. | Open |
| UX-DOC-19 | Minor | Screen 5 | The export dialog does not tell an Admin whether hidden entries are included. Screen 3 hid a customer email address, and an Admin export could carry it outside retention control without warning (see §7 G-4). | Nielsen: error prevention; AC-07.3 | Once G-4 is decided, state it on the dialog (e.g. "Includes 1 hidden entry (Admin)" or "Hidden entries are not included"). | Open |
| UX-DOC-20 | Minor | Screen 1 | Several entry types listed in AC-01.1 are never drawn: attachment, severity change, severity request and its outcome (US-1a), role change. How an attachment entry links to its file, and how a pending request reads, is undefined. | AC-01.1; coverage | Add these entries to the Screen 1 timeline with their type label and body format. | Open |
| UX-DOC-21 | Minor | Screen 6 | The "Just declared — INC-2026-0043" frame says "No notes yet. Add what you know — times can be back-dated." It sits in the Viewer screen and shows no composer, so it is unclear who sees it, and a Viewer is invited to do something they cannot do. | Nielsen: match with the real world; §3 | Label the frame with its role. Show the composer with this prompt for Responders. For Viewers show "No notes yet." only. | Open |
| UX-DOC-22 | Minor | Screen 1, Screen 4 | The key-event marker colours (`#3D2C8D` on `#EFEBFF`) are defined only in `.m-key`, not in the shared `:root` tokens. Module 06 copies the same values. | Consistency with shared tokens | Add a key-event token pair to the shared set and use it in both modules. | Open |
| UX-DOC-23 | Minor | Screen 1, Screen 3, Screen 6 | The bell is a `<span>` with `aria-label`. It is not focusable, and `aria-label` on a generic span is not reliably announced. Modules 07 and 08 draw it as a `<button>`. | WCAG 2.1.1, 4.1.2; consistency with 07/08 | Use a `<button>` with the label ("Notifications, 2 unread"), as in 07 and 08. | Open |
| UX-DOC-24 | Suggestion | Screen 3 | The Admin view of a hidden entry still shows the full body, including the customer email. Incident calls are often screen-shared. | Incident stress; privacy | Collapse the hidden entry's body behind a "Show hidden content" button. | Open |
| UX-DOC-25 | Suggestion | Screen 7 | Metrics and "Export…" (P1) are not placed in the mobile layout. | NFR-08 | When P1 is built, put the metrics block and "Export…" under the mobile Overview tab or section. | Open |
| UX-DOC-26 | Suggestion | Screen 2, Screen 3, Screen 5 | Secondary buttons ("Use now", "Cancel", "Export…") have a `#DDE1E7` border on white (1.31:1). The text label identifies them, so this is not a 1.4.11 failure, but the buttons look like plain text. | WCAG 1.4.11 (good practice) | Use `#8A93A3` (3.10:1), already used for field borders, for secondary button borders. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- Filter the timeline by entry type, or show key events only. Not in Spec.md.
- Let the author fix a typo in their own note within a short window. This conflicts with AC-01.5 and NFR-06 (append-only).
- Offer newest-first order as an option. AC-01.3 requires chronological order by event time.
- Redact part of an entry (e.g. only the email address) instead of hiding the whole entry. FR-DOC-04 allows only hiding.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 Metric formulas | Values and labels in the metrics panel (Screen 1, Screen 4). | Provisional values shown. Remove the "OP-1" text from product copy (UX-DOC-17). Left open. |
| OP-2 Admin un-hide | The hide dialog cannot say whether hiding is reversible. No "Un-hide" action is drawn. | Do not promise un-hide in the copy (UX-DOC-05). T-DOC-016 is blocked. Left open. |
| OP-3 Viewer export | Whether Viewers see "Export…". | Viewer case not designed (Screen 5). T-DOC-027 is blocked. Left open. |
| OP-4 Comments on the timeline | Whether discussion comments appear as entries. | Not shown. T-DOC-028 is blocked. Left open. |
| G-1 (not numbered) Key events vs metric timestamps | Spec does not say whether flagging "Mitigation applied" or "Resolved" sets the incident's mitigated at / resolved at. Screen 4 shows a flag with TTM still "—" (UX-DOC-13). | Raise as a Spec open point. Design must not imply a link until decided. |
| G-2 (not numbered) Key event on a corrected entry | Screen 1 flags the 14:28 note "Root cause found", then corrects it. Spec does not say whether 09's pre-fill uses the original text or the correction. | Raise as a Spec open point. |
| G-3 (not numbered) Same key-event kind on several entries | Spec does not say whether two entries can both be "Detection". This affects whether the menu should warn or move the flag. | Raise as a Spec open point. |
| G-4 (not numbered) Hidden entries in Admin exports | AC-07.3 covers only non-Admins. The export dialog cannot tell an Admin what is included (UX-DOC-19). | Raise as a Spec open point. |
| G-5 (not numbered) Hiding an Update-type entry | Screen 3 hides a stakeholder update. Spec does not say whether this affects the update in 07 or copies already sent to subscribers. The dialog copy must not suggest the update is retracted. | Raise as a Spec open point (with 07). |
| G-6 (not numbered) Audit of hide in the MVP | AC-04.3 (P0) requires an audit record, but the audit log is P1 (FR-ADM-05). PD-3 moves audit writes to v1. Screen 3 says "Audit recorded" and "This action is written to the audit log", which may be untrue in the MVP. | Follows PD-3 once decided. Adjust copy per phase. |
| G-7 (not numbered) Retention day count | Screen 5 says exports are not deleted "when this incident is deleted (90 days after closure)". PD-4's provisional reading purges live data at day 83, and module 11 shows the day-83 date. | Follows PD-4. Avoid a day count in the export copy, or match 11. |
| G-8 (not numbered) Incident page structure and default tab | Owned by 04. Decides whether "add note" meets ≤ 3 clicks (UX-DOC-01). | Agree with 04 before T-DOC-012. |
| G-9 (not numbered) Order of entries with the same event time | Times show minutes only. Spec does not say how entries with the same event time are ordered (e.g. by recorded time). | Raise as a Spec open point. Show seconds on focus if needed. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-DOC-014 | UX-DOC-04, UX-DOC-05, UX-DOC-06, UX-DOC-07, UX-DOC-09, UX-DOC-10, UX-DOC-11 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-DOC-025 | UX-DOC-07 (key-event marker) if not already done, UX-DOC-08 (mobile metrics and export) | Re-map to the IDs in §5 of this review, by phase. |
| `design.html` annotations | UX-DOC-01 | Check each reference against §5 of this review; update or remove it. |
