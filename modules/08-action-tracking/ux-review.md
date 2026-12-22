# Module 08 — Action Tracking — UX Review

| Field | Value |
|---|---|
| Module | `08-action-tracking` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

> This is a **pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI before each phase is declared done (see `tasks.md` T-ACT-018 for MVP, T-ACT-027 for v1, T-ACT-033 for Later). The UI tasks it applies to are T-ACT-013 to T-ACT-016 (Screens 1–4, 7), T-ACT-026 (Screen 5) and T-ACT-032 (Screen 6). T-ACT-017 ("apply open UX findings") lists finding IDs from an earlier draft; the IDs below replace them, so T-ACT-017's list must be updated to match this review.

## 1. Scope and method

Reviewed: `design.html` Screens 1–7, including markup and CSS:

1. Incident page: Action items panel (IC, desktop)
2. Add / edit action item (with validation error)
3. My action items (Mei Tanaka)
4. Mobile (360 px): incident action items for on-call
5. Open follow-up report (P1)
6. Follow-up item: export to Jira and deletion flag (P2)
7. Viewer read-only and 403 states

Cross-checked against the designs of sibling modules that show the same data or conventions: `02` (notifications), `06` (Viewer screen), `09` (postmortem follow-ups), `10` (home "My open action items"), `11` (deletion banner).

| Check | What we looked for |
|---|---|
| Nielsen's 10 usability heuristics | Visibility of status, real-world match, user control, consistency, error prevention, recognition over recall, flexibility, minimalist design, error recovery, help |
| WCAG 2.1 AA | Contrast computed from the CSS colours (all text pairs pass: lowest is muted `#555E6C` on browser bar `#EEF0F3` at 5.7:1; badges 7.0–8.4:1; input border `#8A93A1` 3.1:1); labels; fieldset/legend for radio groups; accessible names of repeated or icon buttons; role/ARIA use; error identification and linking; live regions; 44 px touch targets on mobile |
| NFR-08 | "Add action" (a core flow) in ≤ 3 clicks; usable on a 360 px mobile browser |
| NFR-09 | Status, type, severity and overdue never conveyed by colour alone |
| Consistency | Shared tokens in the `:root` block; conventions and data in sibling modules |
| Incident stress | Speed of assigning and updating work, clarity of who owns what, error prevention, missing states (empty, error, loading, permission) |
| Data consistency | Names, times, dates, counts and computed values across screens and modules |

## 2. Summary

The design covers every P0 acceptance criterion with a UI, and P1/P2 parts are tagged. Status, type, severity and overdue always carry text and a glyph, and all text contrast passes. The weak points are in updating work, not creating it. On mobile there is no way to edit an item or change its status. On desktop, status changes need the full edit dialog. "My action items" rows lead nowhere. Due time is free text. The mobile primary button is below 44 px. The P2 deletion flag contradicts module `11`'s 14-day window, and several items and owners disagree between screens and with modules `09` and `10`.

**Verdict:** ready to build the add flow and list views. Resolve the six Major findings in the design before T-ACT-013 to T-ACT-016 start.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 6 | 6 | 0 |
| Minor | 16 | 16 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **25** | **25** | **0** |

## 3. Requirement coverage

| FR / AC with UI | Screen in design.html | Coverage |
|---|---|---|
| AC-01.1 fields | Screen 2 | Partly: priority has no values (OP-1); the edit dialog has no title, description or priority field (UX-ACT-09) |
| AC-01.2 belongs to one incident | Screen 2 (Add dialog titled with incident ID) | Covered |
| AC-01.3 ≤ 3 clicks | Screens 1, 4, 7 (empty state) | Covered (2 clicks) |
| AC-01.4 live within 2 s | Screens 1, 4 (hint and annotation) | Partly: no visual or screen-reader cue for incoming changes (UX-ACT-19) |
| AC-02.1 type | Screens 1–7 | Covered |
| AC-02.2 postmortem items are Follow-up | Screen 3 ("from postmortem") | Covered (creation is in `09`) |
| AC-03.1 five statuses | Screen 2 (edit status select), legend | Covered |
| AC-03.2 starts Open | Screen 2 hint | Covered |
| AC-03.3 Won't Do reason | Screen 2 (error state) | Covered (error summary not linked, UX-ACT-10) |
| AC-04.1 timeline entries | Screen 1 (excerpt: create, status) | Covered (sample; rendering in `05`) |
| AC-05.1, AC-05.2 notifications (P1) | Overdue marker Screens 1, 3–7 | Partly: marker only; notification content belongs to `02` |
| AC-06.1 My action items | Screen 3 | Partly: listed, but rows cannot be opened (UX-ACT-03) |
| AC-06.2 postmortem follow-ups | Screen 3 | Covered (data does not match `09`, UX-ACT-23) |
| AC-06.3 overdue marked with text | Screens 3, 1, 4 | Covered |
| AC-07.1 Jira export (P2) | Screen 6 | Partly: no in-progress, failure or not-connected state (UX-ACT-18) |
| AC-07.2 deletion flag (P2) | Screen 6 | Partly: flag missing from My action items (UX-ACT-15); timing contradicts `11` (UX-ACT-14) |
| AC-08.1 report by team and by age (P1) | Screen 5 | Partly: by team blocked by OP-4; "by age" is a flat list, not groups (UX-ACT-21) |
| AC-08.2 retained, permitted only | Screen 5 banner | Covered (copy says 90 days, UX-ACT-21) |
| BR-1 "open" definition | Screens 1, 5 | Covered |
| BR-2 privacy (P1) | Screen 3 annotation only | Partly: no private-incident marker or state drawn |
| BR-3 time zone display | Screens 1–6 | Partly: dates shown without time or zone (UX-ACT-17) |
| US-4 incident page list | Screens 1, 4, 7 | Covered |
| §3 Viewer read-only and 403 | Screen 7 | Covered (inconsistencies in UX-ACT-12, UX-ACT-13) |
| Empty states | Screen 3, Screen 7 (Responder) | Partly: no Viewer empty state, no empty report (UX-ACT-13, UX-ACT-21) |
| NFR-08 mobile | Screen 4 | Partly: no edit or status path; targets under 44 px (UX-ACT-01, UX-ACT-06) |
| NFR-09 not colour alone | All screens | Covered |

## 4. Click-count check (NFR-08)

Counting rule: clicks on navigation, opening a dialog and submit buttons. Typing and choosing field values are noted but not counted.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Add action (desktop) | Incident page → "＋ Add action" (1) → fill fields (owner pick: 2 more taps if not the first name) → "Create" (2) | 2 | Pass |
| Add action (mobile) | Sticky "＋ Add action" (1) → form (not drawn at 360 px) → "Create" (2) | 2 | Pass, but form not drawn (UX-ACT-01) |
| Add first action (empty incident) | Empty state "＋ Add action" (1) → "Create" (2) | 2 | Pass |
| Change status (desktop) | "Edit" (1) → status select (2 taps) → "Save" (2) | 2 (+2 taps) | Pass; not an NFR-08 core flow, but frequent (UX-ACT-04) |
| Change status (mobile) | No control on cards | — | Not drawn (UX-ACT-01) |
| Mark Won't Do | "Edit" (1) → status + reason → "Save" (2) | 2 | Pass |
| Open My action items (desktop) | Nav "My actions" (1) | 1 | Pass |
| Open My action items (mobile) | "☰ Menu" (1) → "My actions" (2) | 2 | Pass |
| Update an item from My action items | Row has no link | — | Not drawn (UX-ACT-03) |
| Open follow-up report (P1) | Nav "Reports" (1) → report (2; Reports landing not drawn) | 2 | Pass (assumed) |
| Export follow-up to Jira (P2) | Item → "↗ Export to Jira" (1); path to the `/actions` page not drawn | 1 | Pass |

## 5. Findings

UX-ACT-05 and UX-ACT-08 keep the meaning used in the `design.html` annotations, so IDs are not strictly in severity order.

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-ACT-01 | Major | 4 | Mobile cards have no Edit button and no status control, so on-call cannot change status, owner or due time on a phone. The add/edit form is not drawn at 360 px either (Screen 2's dialogs sit in a two-column grid). | NFR-08 (mobile for on-call); Nielsen: user control | Make each card tappable (or add a 44 px "Edit" / status control) and draw the add/edit form as a full-screen sheet at 360 px. | Open |
| UX-ACT-02 | Major | 2 | Due time is `<input type="text">` with values like "2026-12-22 15:30 IST". Easy to mistype; format and zone must be recalled; no example of the expected format. | Nielsen: error prevention, recognition over recall; BR-3 | Use date and time pickers in the user's zone, keep the UTC hint, and offer quick choices (e.g. +30 min, +1 h, end of day) for Mitigation items. | Open |
| UX-ACT-03 | Major | 3, 5 | In My action items the incident ID is a plain `<span>` and the action title is plain text: no link to the item or the incident, so an owner cannot act on an overdue item from the list. Screen 5 incident IDs are also plain text. | Nielsen: recognition over recall, flexibility; AC-06.1 | Link the action title to the item (opening its edit view) and the incident ID to the incident page, on Screens 3 and 5. | Open |
| UX-ACT-04 | Major | 1 | Changing status needs "Edit" → status select → "Save" in the full edit dialog. Status is the most frequent change during an incident and owners make it under pressure. | Nielsen: flexibility and efficiency; incident stress | Put a status control in the Status cell (same five statuses). Choosing Won't Do opens a small reason prompt (AC-03.3). | Open |
| UX-ACT-06 | Major | 4 | Touch targets under 44 px on mobile. From the CSS: sticky "＋ Add action" (`.btn`, 6 px padding, 14 px × 1.45 line height) is about 34 px tall; top-bar "＋ Declare", "🔔 2" and "☰ Menu" (`.btn.small`) are about 25 px. Only the "Done and Won't Do" toggle sets `min-height:44px`. "☰ Menu" also has no `aria-expanded`. | 44 px mobile target (review brief; WCAG 2.5.5 as reference); NFR-08 | Set `min-height:44px` on all mobile buttons, the sticky primary button first; add `aria-expanded` to the menu button. | Open |
| UX-ACT-07 | Major | 1 | The three row buttons are all named "Edit" (column header is a visually hidden "Edit"). In a screen reader's button list they cannot be told apart, so a user can edit the wrong item. | WCAG 2.4.6, 4.1.2 | Give each button a unique name, e.g. visible "Edit" plus `aria-label="Edit: Fail over card processing to secondary provider"`, or `aria-describedby` pointing at the title cell. | Open |
| UX-ACT-08 | Minor | 4 | The "Done and Won't Do (1) ›" toggle is now a 44 px button with `aria-expanded="false"`, but its expanded state is not drawn and it has no `aria-controls`. It is unclear how closed items look on mobile and whether they can be edited. | Nielsen: visibility of status; WCAG 4.1.2 | Draw the expanded state (closed-item cards, muted) and point `aria-controls` at the list it reveals. | Open |
| UX-ACT-09 | Minor | 2 | The edit dialog shows only Status, Reason, Owner and Due time: no Title, Description or Priority, so a typo in the title cannot be fixed. Its heading has no incident ID (the Add dialog has one), and "Upgrade replica instance class" appears on no other screen. Neither dialog has `aria-modal="true"`. | AC-01.1, AC-04.1 ("other fields"); Nielsen: consistency; WCAG 4.1.2 | Reuse the add form's fields in edit mode, add the incident ID to the heading, use an item that exists on Screen 1, and set `aria-modal="true"` with focus kept in the dialog. | Open |
| UX-ACT-10 | Minor | 2 | The error summary ("1 field needs attention. Give a reason for Won't Do.") is plain text, not a link to the reason field, and nothing shows focus moving to it or to the field. | WCAG 3.3.1, 2.4.3; Nielsen: help users recover from errors | Make the summary item a link to `#e-reason`, move focus to the summary on Save, and use the same wording in summary and inline error. | Open |
| UX-ACT-11 | Minor | 2 | Owner is a native `<select>` of five names with the first ("Alex Chen", the current user) preselected and no "Choose owner" option. It will not scale to 1,000 users (NFR-04), and an unchanged field silently assigns the first person. | Nielsen: error prevention, recognition over recall | Use a searchable owner picker that lists the incident's responders first and starts empty (or explicitly "Assign to me"). | Open |
| UX-ACT-12 | Minor | 7 | The Viewer (Jordan Lee) sees an enabled "＋ Declare incident" button. Module `06`'s Viewer screen shows it `disabled`, and requirement.md PD-2 interim handling says it is hidden for Viewers. | Consistency across modules; PD-2 | Hide the button for Viewers, as PD-2 says; raise the `06` difference with that module. | Open |
| UX-ACT-13 | Minor | 7 | The Viewer table shows 2 rows and omits the "Done and Won't Do (1)" group that Screen 1 shows for the same incident. The 403 message is shown on the incident page but offers "Back to incident", leads with the technical code "403", and there is no Viewer empty state (the only empty state has an Add button). | Nielsen: consistency, match with the real world; §3 | Show the same groups to Viewers (read-only); write the message as "You can't change action items. Your role is Viewer." without the code or the back link; draw a Viewer empty state with no button. | Open |
| UX-ACT-14 | Minor | 6 | The deletion banner and "🗑 Deletes 2027-02-22" flag are drawn on 2026-12-22, 62 days before deletion. FR-ADM-07 and module `11` show the "Deletes on" banner only in the last 14 days (`11` sets its clock to 10 Feb 2027 for this). The annotation says the banner text comes from `11`, but `11` uses "⏳" and "22 Feb 2027 (IST)" while this screen uses "🗑" and an ISO date. | Data consistency; consistency across modules; AC-07.2 | Redraw Screen 6 inside the 14-day window (or state its own clock) and use `11`'s glyph, date format and wording. | Open |
| UX-ACT-15 | Minor | 3 | My action items shows Mei's INC-2026-0031 item ("Tune Orders DB replica lag alert threshold") without the deletion flag that Screen 6 shows for the same item. The owner, who must move it, does not see the warning where she tracks her work. | AC-07.2 (P2); Nielsen: visibility of status | Show the same "Deletes on" flag in the My action items row when the incident is in the warning window. | Open |
| UX-ACT-16 | Minor | 6 | Screen 6's URL is `/incidents/INC-2026-0031/actions`, but its second card, "Add alert on SSO token error rate" (Ravi Kumar, OPS-1287), belongs to INC-2026-0038 on Screen 5. INC-2026-0038 is Resolved, not Closed, so it has no deletion date. That open card also has no deletion flag, which contradicts the banner if it were on INC-2026-0031. | Data consistency | Use a second follow-up that belongs to INC-2026-0031, and show whether an exported open item still carries the flag (see §7). | Open |
| UX-ACT-17 | Minor | 3, 5, 6 | Due values mix formats: "15:30 IST" (time only), "16:00 IST today", and "2026-12-15" (date only, no time, no zone). Due is a time stored in UTC; FR-DOC-05 requires the zone shown. Modules `09` and `10` use "29 Dec 18:00". | BR-3, FR-DOC-05; consistency | Use one format everywhere: time + zone for today, date + time + zone otherwise, matching the sibling modules' date style. | Open |
| UX-ACT-18 | Minor | 1, 2, 6 | No states drawn for: save in progress or failed (network, 403 after role change, item changed by someone else), success confirmation after Create/Save, export in progress, export failed, or Jira not connected (`02`). | Nielsen: visibility of status, error recovery; incident stress | Draw an inline save error that keeps the user's input, a short confirmation, and the export states including "Jira is not connected — ask an Admin". | Open |
| UX-ACT-19 | Minor | 1, 4 | The hint says changes "update live for everyone viewing", but nothing marks a row that just changed and there is no `aria-live` region, so screen-reader users miss status changes by others. | WCAG 4.1.3; Nielsen: visibility of status; AC-01.4 | Briefly highlight changed rows and announce changes through a polite live region (e.g. "Mei Tanaka set Roll back… to Done"). | Open |
| UX-ACT-20 | Minor | 2, 5 | User-facing copy contains design notes: "Whether due time is mandatory: open point OP-6.", "Allowed values not yet defined (OP-1).", "— values pending —", "By team (pending OP-4)" and "the Spec has not decided whether…". Responders do not know what an OP or the Spec is. | Nielsen: match with the real world, minimalist design | Move these notes to the annotations. In the UI, hide undecided controls or use neutral copy ("Grouping by team is not available yet"). | Open |
| UX-ACT-21 | Minor | 5 | "By age" is the selected grouping, but the table is a flat list with an "Age (days)" number, not groups. The banner says "incidents closed in the last 90 days", while PD-4 interim handling purges at day 83. No empty report state is drawn. | AC-08.1; data consistency (PD-4); Nielsen: consistency | Label the control as sorting by age until buckets are defined (§7), word the banner as "retained incidents", and draw the empty state. | Open |
| UX-ACT-22 | Minor | all | Action status chips use "▶ In Progress" here; modules `09` and `10` use "◔ In Progress" for the same status. All five statuses share one grey chip, so "⛔ Blocked" does not stand out. The chips are not in the shared token set. | Consistency across modules; NFR-09 | Define the action-status chips (glyph and colour) once, owned by `08`, in the shared tokens; give Blocked a warning tint while keeping text and glyph. | Open |
| UX-ACT-23 | Minor | 1, 3, 5 | Item data disagrees with sibling modules. `10` shows Alex Chen owning "Roll back payment gateway config" (In Progress) and "Confirm card retries are safe" (Blocked) on INC-2026-0042; here Mei owns the rollback and Alex owns "Fail over card processing…". `09` lists INC-2026-0038 follow-ups "Add alert on SSO certificate expiry" (Mei, In Progress, 29 Dec) and "Honour certificate rotation in Auth Service cache" (Ravi, 05 Jan); Screens 3 and 5 show different items. `02` notifies Sam of "Notify support leads of checkout workaround" at 14:58, which is not on Screen 1. | Data consistency across modules | Align the sample items, owners and statuses for INC-2026-0042 and INC-2026-0038 across `02`, `08`, `09` and `10`. | Open |
| UX-ACT-05 | Suggestion | 3 | My action items orders overdue first, then by due time. The Spec does not set an order and the screen does not say how it is sorted. | Nielsen: visibility of status; AC-06.3 | Keep the order as a presentation choice, show "Sorted: overdue first, then due time", and use the same rule for open items on Screen 1. Do not add sort or filter features (see §6). | Open |
| UX-ACT-24 | Suggestion | 2 | Type always defaults to "🛠 Mitigation". After an incident is Resolved, new items are usually Follow-ups, and a wrong default is easy to miss. | Nielsen: error prevention | Default to Mitigation while the incident is active and to Follow-up once it is Resolved or Closed. | Open |
| UX-ACT-25 | Suggestion | 3 | The INC-2026-0042 row shows its "◆ SEV1" badge; the INC-2026-0031 and INC-2026-0038 rows (both SEV2 in `04` and `11`) show none. | Nielsen: consistency | Show the severity badge on every row, or on none. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- Filters or sorting on "My action items" (by type, status, incident). FR-ACT-06 does not include them.
- Reminder before an item becomes overdue. FR-ACT-05 notifies only on assignment and when overdue.
- Notify the IC when an item becomes Blocked. FR-ACT-05 notifies only the owner.
- A "blocked by" or blocker note field. Not in the ActionItem fields of §8.
- Bulk export of all open follow-ups of an incident to Jira when it nears deletion. FR-ACT-07 covers per-item export.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 | Priority field has no values | Placeholder in Screen 2; Blocked. Remove "pending" copy from the UI (UX-ACT-20) |
| OP-2 | Who sees status controls, including any inline control (UX-ACT-04) | Follows Spec reading: any Responder (Screens 1, 2) |
| OP-3 | Whether Viewers appear in the owner list | Annotation says Admins and Responders only; Viewer part Blocked |
| OP-4 | "By team" grouping in the report | Disabled with explanation (Screen 5); Blocked |
| OP-5 | Viewer access to the report | Not shown to Viewers; Blocked |
| OP-6 | Whether due time is mandatory | Field shown without "required"; Blocked |
| PD-2 (requirement.md) | Whether Viewers can declare | Interim: button hidden for Viewers (UX-ACT-12) |
| PD-4 (requirement.md) | Day 83 or day 90 deletion | Interim: day 83; affects the Screen 5 banner and the Screen 6 date (UX-ACT-14, UX-ACT-21) |
| Gap (not numbered) | AC-07.2 "nears its deletion date" has no threshold in the Spec | Design should follow `11`'s 14-day window (FR-ADM-07); raise with the Spec owner |
| Gap (not numbered) | Whether an exported open Follow-up is still flagged, still counts as open in the report, and what "sync" updates | Not drawn (UX-ACT-16); raise with the Spec owner |
| Gap (not numbered) | Whether owner is mandatory (Purpose says every item has an owner) | Owner field shown without "required"; raise with the Spec owner |
| Gap (not numbered) | "Age" in the report: from item creation, incident closure or due time; and whether there are age buckets | Design shows days since creation per item (UX-ACT-21); raise with the Spec owner |
| Gap (not numbered) | Which fields can be edited after creation (type, title) and whether Done / Won't Do items can be reopened | Edit dialog shows a subset (UX-ACT-09); raise with the Spec owner |
| Gap (not numbered) | Handling of two people editing the same item at once | No conflict state drawn (UX-ACT-18); raise with the Spec owner |
| Gap (not numbered) | Order of items in My action items and the incident panel | Presentation choice (UX-ACT-05) |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-ACT-017 | UX-ACT-01, 02, 03, 04, 05, 07, 09 | Re-map to the IDs in §5 of this review, by phase. |
| `design.html` annotations | UX-ACT-05, UX-ACT-08 | Check each reference against §5 of this review; update or remove it. |
