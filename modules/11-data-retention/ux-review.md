# Module 11 — Data Retention — UX Review

| Field | Value |
|---|---|
| Module | `11-data-retention` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation review** of `design.html` against `Spec.md`. It must be repeated on the built UI. Findings are applied in T-RET-012 (Screen 4) and T-RET-026 (v1 screens), and the review is re-run on the built UI in T-RET-028. Related UI tasks: T-RET-011, T-RET-020, T-RET-021, T-RET-025. Note: the UX IDs listed in T-RET-012 and T-RET-026 refer to an earlier numbering. Map them to the IDs below before using them.

---

## 1. Scope and method

Screens reviewed (all of `design.html`):

- Screen 1: incident page with the "Deletes on" banner (INC-2026-0031, desktop).
- Screen 2: banner states. 2a Viewer, 2b closed before the warning window, 2c open incident, 2d private incident with no access (403).
- Screen 3: pre-deletion warning and "still in Resolved" reminder. 3a in-app panel, 3b email, 3c Slack DM.
- Screen 4: Admin › Data retention › Settings. 4a default, 4b validation error, 4c Responder gets 403.
- Screen 5: Admin › Data retention › Resolved > 30 days. 5a populated, 5b empty.
- Screen 6: mobile 360 px incident page with banner.

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA. Contrast was computed from the CSS colour values in the file. The review also checked labels, accessible names of icon-only controls, focusability, role and ARIA use, error identification, live regions and 44 px touch targets on mobile.
- NFR-08: core flows in ≤ 3 clicks; works on mobile. Counting rule (same as `08`): clicks on navigation and submit controls count; typing and choosing values do not.
- NFR-09: severity and status never shown by colour alone.
- Consistency with the shared tokens and with sibling modules (`01`, `04`, `05`, `08`).
- Error prevention around irreversible deletion: confirmation, clear date and zone, what exactly is deleted, export before deletion.
- Missing states (empty, error, loading, permission, after deletion) and internal data consistency (dates against the 90-day / day-83 rule, counts, names, shared sample data).

## 2. Summary

The design covers most UI-facing criteria. Copy is plain, dates carry a zone, and severity and status always have a glyph and text. All computed text contrast passes except faded "context" cards. The main problem is error prevention. One click on Save with a shorter period can permanently delete many incidents at the next daily run, with no confirmation and no warning. The banner also does not say *until when* data is still available. It offers no way to keep a copy (export). The state after deletion, which email and Slack links will reach, is not designed. The same deletion date is shown three different ways across `05`, `08` and `11`. Mobile controls are below 44 px.

**Verdict:** not ready to build as drawn. Fix the Critical and Major findings in the design first. Minor findings can be fixed during T-RET-011 / T-RET-020 to T-RET-025.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 1 | 1 | 0 |
| Major | 5 | 5 | 0 |
| Minor | 13 | 13 | 0 |
| Suggestion | 2 | 2 | 0 |
| **Total** | **21** | **21** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-06.1 delete-after set at Closed or Cancelled; default 90 | Screen 4a (default 90) | Partly: no Cancelled incident is shown with a banner (UX-RET-14) |
| AC-06.2 not closed → no date, never deleted | Screen 2c; Screen 4a info banner | Covered |
| AC-06.3 reopen clears the date | None | Not covered: blocked by 04 OP-2 / PD-1 |
| AC-06.4 everything attached is deleted | Screen 1 banner; Screen 3b email | Covered (email list differs from banner, UX-RET-13) |
| AC-06.5 purge at day 83 | Screen 4a item 2; banner date 22 Feb 2027 | Covered (OP-1 provisional); `05` and `08` contradict it (UX-RET-03) |
| AC-06.6 shorter period allowed; > 90 rejected; applies to all closed | Screen 4a, 4b | Partly: no confirmation before a destructive change (UX-RET-01); no lower bound or empty-value error (UX-RET-08) |
| AC-06.7 no restore | Screens 1, 3b, 4a | Covered |
| AC-06.8 idempotent job | No UI | n/a |
| AC-06.9 non-incident records 90 days | Screen 4a (read-only text) | Covered (wording ambiguity, UX-RET-09) |
| AC-07.1 warning to IC and open-item owners, in-app / email / Slack | Screens 3a, 3b, 3c | Covered |
| AC-07.2 "Deletes on <date>" in the user's zone, from warning to deletion | Screens 1, 2a, 2b, 6 | Partly: no time or "available until" (UX-RET-02); no Cancelled or deletion-day variant (UX-RET-14) |
| AC-07.3 move open follow-ups to an external tracker | Screens 1, 2a, 3a–3c, 6 | Covered in copy; no means to do it in v1 (§7, Gap C) |
| AC-07.4 one warning per person per closure | Screen 3 annotation | No UI (behaviour only) |
| AC-08.1 Admin list with key, title, resolved at, IC, PM owner, PM status | Screens 5a, 5b | Covered (clock time ambiguity, UX-RET-16) |
| AC-08.2 weekly reminder to IC and postmortem owner | Screen 3a (second item); Screen 5a info text | Partly: in-app only (channels unspecified, §7 Gap B); copy has no call to action (UX-RET-12) |
| BR-4 exports and Slack outside control | Screens 1, 2a, 4a, 6 | Covered as a statement; no export path offered (UX-RET-04) |
| §3 permissions | Screens 2a, 2d, 4c | Covered. A 403 for the "Resolved > 30 days" tab is stated in an annotation only, not drawn. |

## 4. Click-count check

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Admin changes the retention period | Nav "Admin" (1) → side "Data retention" (2) → type value → "Save" (3) | 3 (4 once the UX-RET-01 confirmation is added) | Pass. Not an NFR-08 core flow, so the extra confirm click is acceptable. |
| Admin sees incidents stuck in Resolved | "Admin" (1) → "Data retention" (2) → "Resolved > 30 days" tab (3) | 3 | Pass |
| Owner goes from warning to the items to move (email / Slack) | "Open the incident" (1) → "View open action items (2)" (2) | 2 | Pass |
| Owner goes from warning to items (in-app) | Bell (1) → "My actions" (2) | 2 | Pass, but "My actions" shows all items, not this incident's (UX-RET-13) |
| Anyone checks when an incident will be deleted | Open the incident (1); banner is at the top | 1 | Pass (only inside the 14-day window) |
| Owner keeps a copy before deletion | No export entry point on any drawn screen | — | Not designed (UX-RET-04) |
| Mobile: warning to incident | Email/Slack link (1); or bell (1) → notification (2). Mobile bell panel not drawn. | 1–2 | Pass, but targets below 44 px (UX-RET-05) |
| IC acts on a "still Resolved" reminder | Bell (1) → "Open incident" (2) → close (in `04`) (3) | 3 | Pass |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-RET-01 | Critical | 4a | "Save" applies a shorter period to all closed incidents at once, with no confirmation. Example: on 22 Dec 2026 an Admin changes 90 → 30. INC-2026-0031 (closed 01 Dec) gets purge day 23 = 24 Dec 2026. Its 14-day warning instant (10 Dec) has already passed, so it is deleted two days later with no warning. Any incident closed more than 23 days ago goes at the next daily run. One click, irreversible. The only safeguard is the line under "Applies to". | Error prevention; user control and freedom; AC-06.6, AC-06.7, OP-2 | Show a confirmation step whenever the value decreases. State old → new period and the new purge day. Say that incidents closed more than N days ago will be deleted at the next daily run and that deleted data cannot be restored. Label the confirm button with the action ("Shorten to 30 days") and put initial focus on "Cancel". Whether those incidents get a warning stays with OP-2. An affected-count preview is in §6. | Open |
| UX-RET-02 | Major | 1, 2a, 3a–3c, 6 | "Deletes on 22 Feb 2027 (IST)" has no time and does not say until when the data can be used. The purge instant is 22 Feb 15:50 IST (01 Dec 10:20 UTC + 83 days). The daily job time is not defined, so data may disappear early on 22 Feb or only on 23 Feb. Many readers take "on 22 Feb" to mean "still there during 22 Feb" and plan to act that day. | Error prevention; match with the real world; AC-07.2 | Tell people the last safe day, e.g. "Deleted on 22 Feb 2027 (IST). Move or export anything you need by 21 Feb 2027." Add a time once the job time is decided (§7 Gap A). Use the same wording in banner, in-app, email and Slack. | Open |
| UX-RET-03 | Major | 1 (vs `08`, `05`) | The same deletion is shown three ways. `11` shows "⏳ Deletes on 22 Feb 2027 (IST)". The `08` design (incidents/INC-2026-0031/actions) shows its own banner: "🗑 … permanently deleted on 2027-02-22", ISO date, no zone. The `05` export notice says data is deleted "90 days after closure", which is 01 Mar 2027 and ignores a shorter Admin period. Users get two dates and two icons for one event. | Consistency and standards; AC-06.5, AC-07.2, FR-DOC-05, OP-1 | Use one banner component and one copy string from `11` (the Spec §7 provider) everywhere the date is shown. Show the date with its zone. Replace "90 days after closure" in `05` with "on its deletion date" or the actual date. Record the change for those modules; do not edit them from here. | Open |
| UX-RET-04 | Major | 1, 2a, 3a–3c, 6 | Nothing helps people keep a copy before deletion. The banner mentions exports only to say they are not deleted. There is no "Export" link, although incident export exists (FR-DOC-07, P1, `05`). The published postmortem and timeline are lost unless the user finds the export elsewhere. The BR-4 line also reads like a disclaimer, not advice. | Help users recognise and recover; error prevention; BR-4, FR-DOC-07 | Add an "Export incident (Markdown / PDF)" link to the banner and to the warning messages, for users allowed to export. Reword the BR-4 line as "To keep a copy, export it before 21 Feb 2027. Exported files and Slack messages are not deleted by System Tracker." | Open |
| UX-RET-05 | Major | 6 (and topbar on 1, 4, 5) | Mobile controls are below 44 px and the icon-only controls are not controls. Sizes from the CSS: ☰ about 26 px tall, no padding; bell about 31 × 28 px; `.m-tabs` links about 33 px tall; "View open action items (2)" is an inline text link about 20 px tall. That link is the main action on this screen. ☰ and 🔔 are `<span aria-label>` with no role or tabindex. They cannot be focused, and `aria-label` on a generic span is not reliably announced. | NFR-08 mobile; WCAG 2.1.1, 4.1.2; 2.5.5 target size (44 px rule) | Make ☰ and 🔔 `<button>`s with accessible names ("Menu", "Notifications, 1 unread") and 44 × 44 px hit areas. Make "View open action items" a full-width button on mobile. Give `.m-tabs` links at least 44 px height. | Open |
| UX-RET-06 | Major | 2, 3 | There is no state for after deletion. Email and Slack DMs survive the purge (BR-4), so their "Open incident" links will lead to a missing incident. Bookmarks and the `08` / `10` links will too. The design does not show what the user sees. | Help users recognise, diagnose and recover from errors; visibility of system status | Design a not-found page with neutral copy, e.g. "This incident does not exist or was deleted under the retention policy." Keep it identical for private incidents so it reveals nothing. Add a "Back to Home" link. Precise "deleted on <date>" copy depends on OP-3. | Open |
| UX-RET-07 | Minor | 4a, 4b | The period field is `<span role="textbox">` and `<label for="period">` points to it. A label cannot name a span, so the field has no accessible name. It is also not focusable or editable. A build copied from this markup fails. | WCAG 1.3.1, 4.1.2, 3.3.2 | Build it as `<input type="number" inputmode="numeric" min max required>` with the visible label, `aria-describedby` to the help text and the "days" unit outside the input. | Open |
| UX-RET-08 | Minor | 4b | Only "above 90" is designed. Empty, 0, negative, decimal and below-7 values have no error (OP-4). The summary banner "Fix the error below" does not link to the field, and the focus move on a failed save is not specified. | Error prevention; WCAG 3.3.1, 3.3.3 | Add errors for empty and non-integer values. Make the summary a link to the field and move focus to it on a failed save. Leave the minimum-value message blank until OP-4 is decided. | Open |
| UX-RET-09 | Minor | 4a | "Live data deleted on: **Day 83**" is fixed text. If the Admin types 30, it still says day 83. "Records not tied to an incident … deleted 90 days after they are written" does not say whether this setting changes them, so an Admin who sets 30 may think logs follow. | Visibility of system status; match with the real world; AC-06.5, AC-06.9 | Compute the day from the entered value ("Day 23 after closure (30 − 7)"). Add "Fixed at 90 days; not changed by this setting" to the non-incident records line. | Open |
| UX-RET-10 | Minor | 4a | The info banner says incidents "are permanently deleted after they are Closed or Cancelled". Read quickly, it says deletion happens at closure. | Match with the real world | "…permanently deleted once the retention period below has passed since they were Closed or Cancelled." | Open |
| UX-RET-11 | Minor | 4a, 5a | There is no feedback after "Save" (no success message, no "Last changed by Priya Nair on …", although T-RET-002 stores changed by/at). There are no loading or load-error states for the settings form or the Resolved list, and no save-failure state. | Visibility of system status | Add a "Saved. Retention period is now N days." status message (`role="status"`), a last-changed line, and loading and error states for both tabs. | Open |
| UX-RET-12 | Minor | 3a | The "still Resolved" reminder states a fact, not a task. "Its 90-day retention starts only when it is closed" does not tell Alex what to do or why he got it. It hard-codes 90, which is wrong once an Admin sets a shorter period. It also sits in Mei's panel labelled "(example sent to Alex Chen)", which mixes two recipients in one frame. | Match with the real world; help and documentation; AC-08.2 | Example: "You are the IC and postmortem owner. Finish the postmortem and close the incident." Add links to the postmortem and the incident. Use the configured period or leave the number out. Draw it in its own frame for Alex. | Open |
| UX-RET-13 | Minor | 3a, 3b, 3c | The warning variants differ. The email lists "timeline, updates, action items, attachments and postmortem" and drops "comments", which the Screen 1 banner includes. The email footer gives a generic "IC or own an open action item" instead of Mei's actual reason. Email and Slack link only to the incident, and in-app links to the generic "My actions". None links to this incident's open items. | Consistency and standards; recognition rather than recall; AC-07.3 | Use one list of deleted content in all variants. State the recipient's own reason ("You own 1 open action item on this incident"). Link to the incident's open items, as the banner already does. | Open |
| UX-RET-14 | Minor | 2 | Banner states are missing for a Cancelled incident (AC-06.1 makes Cancelled deletable too), for the deletion day ("Deletes today") and for the 2b → banner transition. | Visibility of system status; AC-06.1, AC-07.2 | Add a Cancelled variant (status chip with glyph and text) and a deletion-day variant. Keep the same structure as Screen 1. | Open |
| UX-RET-15 | Minor | 1, 3, 6 | The mockup data for INC-2026-0031 contradicts the shared sample used by `08` (design and test-cases). There, the items are "Tune Orders DB replica lag alert threshold" (Mei, Blocked, overdue) and "Upgrade replica instance class" (Ravi, Won't Do). Here they are three other items, including one owned by Sam Ortiz, and "open action items (2)". Screen 3's note "Ravi Kumar (IC and owner) gets one" depends on the invented data. With the shared data Ravi gets the warning only as IC. | Consistency (shared sample data) | Use the shared items. Banner count = 1 open. Mobile "My open items" = "Tune Orders DB replica lag alert threshold · ⛔ Blocked". Adjust the Screen 3 note. | Open |
| UX-RET-16 | Minor | 5a, 3a | Screen 5 states the clock as "22 Dec 2026" with no time. INC-2026-0025 was resolved 22 Nov 2026 14:30 IST, so it is exactly 30 days old at 14:30 IST on 22 Dec. Whether it is "more than 30 days" depends on the hour (test-cases use 12:00 UTC = 17:30 IST). INC-2026-0019 is marked † (not in the shared sample) on Screen 5 but used unmarked on Screen 3a. | Visibility of system status; data consistency | State the clock time ("22 Dec 2026 17:30 IST") in the screen note and in the list caption ("as of …"). Mark INC-2026-0019 † on Screen 3 too. | Open |
| UX-RET-17 | Minor | 1, 6 | `.ctx { opacity: .75 }` lowers muted text to #808691 on white = 3.66:1. This hits the 12 px table headers, the 11 px "context from …" notes and the 12 px timeline line on Screen 1, all below 4.5:1. On Screen 6 the "My open items" card is real content for Mei but is drawn faded. | WCAG 1.4.3 | Keep the fade as a mockup-only convention and do not build it. Draw Screen 6's "My open items" at full opacity. | Open |
| UX-RET-18 | Minor | 1, 2a, 6; 4a, 6 nav | The banner uses `role="status"` (a live region) for content present at page load, where announcement is unreliable and not needed. Its `<h3>` comes before the incident's `<h2>`, so heading order is broken. Mobile tabs are a `<div aria-label>` (no landmark; `aria-label` on a generic div), and the Admin side menu is a `<div>`, not `<nav>`. | WCAG 1.3.1, 4.1.2; consistency | Make the banner a plain region or `role="note"` with its heading at the right level (or a strong lead line). Use `<nav aria-label="Main">` for mobile tabs and `<nav aria-label="Admin">` for the side menu, as `01` does. | Open |
| UX-RET-19 | Minor | 4a, 5a | The Admin side menu does not match `01`. Here it is one flat "Admin" list in a different order, with "Audit log" and without "Integrations". `01` groups it under Access / Incident rules / Operations, with "Data retention" last under Operations. | Consistency and standards | Copy `01`'s grouped side menu exactly. | Open |
| UX-RET-20 | Suggestion | 1, 2a, 6 | The banner shows only an absolute date. Under stress, "in 12 days" is quicker to read than working it out from 10 Feb. | Recognition rather than recall | Add relative time next to the date: "Deletes on 22 Feb 2027 (IST) — in 12 days". | Open |
| UX-RET-21 | Suggestion | 3c | The Slack DM time "15:50" has no zone. Every other time in the mockup carries one. | Consistency; FR-DOC-05 | Leave Slack's own timestamp as is, but keep the zone on any time in the message body (the date already has "(IST)"). | Open |

Checks with no finding:

- Text contrast passes AA for all other pairs: muted #555E6C on white 6.55:1, on #EEF0F3 5.74:1 and on the warning banner 5.83:1. Severity badges are 7.05–8.35:1, the P1 tag 6.67:1, the white callout number on #6B5400 7.26:1, links on the warning banner 5.89:1, the error text 9.31:1 and the input border 3.10:1.
- Severity and status always have a glyph and text (NFR-09). The banners have an icon and heading.
- Date arithmetic is consistent: closure 01 Dec 2026 10:20 UTC, day 83 = 22 Feb 2027 15:50 IST, warning = 08 Feb 2027 15:50 IST. The reminder on 17 Dec 13:30 IST is exactly 37 days after INC-2026-0019 was resolved, which fits a weekly reminder from day 30. No weekdays are shown.
- The tokens match the shared set (the `:root` block is identical to `01` and `02`).

## 6. Suggestions that would need a requirement change (kept out of the design)

| Suggestion | Why it is out |
|---|---|
| In the UX-RET-01 confirmation, show how many closed incidents get earlier dates and how many will be deleted at the next run. | AC-06.6 defines no preview; it needs a new count query. |
| A guaranteed warning (or grace period) before any deletion caused by shortening the period. | Depends on OP-2. AC-07.1 defines only the 14-day warning. |
| Show the deletion date on every closed incident, not only in the last 14 days. | AC-07.2 limits the banner to the warning window. |
| A "days in Resolved" column on Screen 5. | AC-08.1 lists the columns exactly. |
| One-click "move open follow-ups to Jira" from the banner in v1. | FR-ACT-07 is P2; the warning is P1. |
| Warn the postmortem owner and Admins, not only the IC and open-item owners. | AC-07.1 names the recipients. |
| An Admin screen with purge-run history. | The run log exists (Spec §6), but no screen is specified. |
| "Extend retention" or "restore" for one incident. | Ruled out: maximum 90 days (BR-2, NFR-07) and no restore (AC-06.7). |

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 (PD-4) | Which date the banner shows: day 83 or day 90. `05` copy already says "90 days". | Design shows day 83 and explains it on Screen 4. Align sibling copy (UX-RET-03). Confirm with the Spec owner. |
| OP-2 | Whether shortening moves already-closed incidents earlier, and whether they get a warning first. | Design follows AC-06.6 (applies to all). The confirmation in UX-RET-01 is needed either way. The missing-warning case stays open (T-RET-022 blocked). |
| OP-3 | The purge log keeps no display keys, so the app cannot say "INC-… was deleted on …". | Post-deletion page uses neutral "does not exist or was deleted" copy (UX-RET-06). |
| OP-4 | Periods under 7 days make "period − 7" undefined, so the field's minimum is unknown. | No minimum-value error designed (UX-RET-08). T-RET-013 stays blocked. |
| OP-5 | A merged duplicate's banner date is undefined (own closure or primary's). | No banner variant for merged duplicates until decided. |
| 04 OP-2 / PD-1 | Whether a Closed incident can be reopened. | AC-06.3 not shown. T-RET-015 blocked. |
| Gap A (not numbered) | The daily job time is not defined, so the exact moment data disappears on the purge date is unknown. | Banner gives the last safe day (UX-RET-02). Raise with the Spec owner. |
| Gap B (not numbered) | AC-08.2 does not name the reminder channels. | Design shows in-app only. Do not add email or Slack until the Spec names them. |
| Gap C (not numbered) | The P1 warning tells owners to move follow-ups to an external tracker, but the means (FR-ACT-07) is P2. In v1 there is no in-app way to do it. | Keep the AC-07.3 sentence. Raise the priority mismatch with the Spec owner; see also §6. |
| Gap D (not numbered) | For periods under 21 days the warning instant (purge − 14 days) falls before closure, e.g. period 20 → purge day 13. When to warn is undefined. | No design. Raise together with OP-2 and OP-4. |
| Gap E (not numbered) | Interface "Deletes on → incident banner (04)": the `04` design reserves no banner slot, and `08` draws its own banner. | Agree with `04` and `08` on one component and slot (UX-RET-03). |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-RET-012 | UX-RET-02, 07, 10, 13, 14 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-RET-026 | UX-RET-01, 03, 04, 05, 06, 08, 09, 11, 12 where not blocked | Re-map to the IDs in §5 of this review, by phase. |
| `design.html` annotations | UX-RET-09, UX-RET-05, UX-RET-06, UX-RET-08 | Check each reference against §5 of this review; update or remove it. |
