# Module 07 — Communication & Updates — UX Review

| Field | Value |
|---|---|
| Module | `07-communication` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

> This is a **pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI before each phase is declared done (`tasks.md` T-COM-020 for MVP, T-COM-034 for v1, T-COM-041 for Later). Findings are applied through T-COM-019 (MVP screens) and T-COM-033 (v1). Those two tasks, and some annotations in `design.html` (UX-COM-02, 06, 07, 08), cite finding IDs from an earlier draft. The IDs below replace them and the references need re-mapping.

## 1. Scope and method

Reviewed in `design.html`:

- Screen 1 — Incident page: Updates & discussion (Comms Lead, desktop)
- Screen 2 — Post update form (with validation error)
- Screen 3 — Internal status page (Viewer: Jordan Lee)
- Screen 4 — Subscriptions (subscribe dialog and My subscriptions)
- Screen 5 — Admin: update cadences, templates and Slack channels (P1)
- Screen 6 — Read-only and empty states (Viewer; new incident)
- Screen 7 — Mobile (360 px): incident updates for on-call
- Screen 8 — Pending approval and incident Slack channel (P2)

The HTML markup was read for accessibility, and contrast was computed from the CSS colour tokens. Sibling designs (`01`, `03`, `04`, `05`, `06`, `09`, `10`, `11`) were checked for shared conventions and shared mock data.

| Check | What we looked for |
|---|---|
| Nielsen's 10 heuristics | Visibility of status, match with real world, user control, consistency, error prevention, recognition over recall, flexibility, minimalist design, error recovery, help |
| WCAG 2.1 AA | Contrast (small text and badges), labels, fieldset/legend, accessible names for repeated or icon buttons, ARIA roles and states, error identification and linking, live regions, focus |
| NFR-08 | Post update (core flow) in ≤ 3 clicks; usable at 360 px; 44 px touch targets on mobile |
| NFR-09 | Severity, service status, audience and overdue never shown by colour alone |
| Consistency | Shared tokens; sibling module conventions (chrome, role names, mock data) |
| Incident stress | Speed, clarity, error prevention (wrong audience, destructive actions), missing states (empty, loading, error, permission) |
| Data consistency | Names, times, UTC conversions, counts and shared mock data across screens and modules |

Contrast results (all pass AA for text): muted `#555E6C` on white 6.55:1, on `--err` 5.53:1, on `--info` 5.59:1; SEV1 badge 7.86:1; SEV2 7.42:1; SEV3 7.05:1; SEV4/chip 8.35:1; Operational 5.71:1; Major Outage (white on `#B42318`) 6.57:1; phase tag (10 px, white on `#3D4654`) 9.53:1; mention 7.58:1; primary button 6.62:1; error text 9.31:1; input border `#8A93A1` 3.1:1. UTC conversions on Screens 1 and 2 (15:45 IST = 10:15 UTC, 16:20 IST = 10:50 UTC) are correct.

## 2. Summary

The design covers most P0 acceptance criteria and marks P1/P2 items. Text contrast passes everywhere, and severity, status, audience and overdue always carry text plus a glyph. The main problems are in the post-update flow, which is the core flow of this module. The error state does not flag the unselected audience. The Publish button looks the same for both audiences, so nothing at the moment of publishing shows where a company-wide update will go. The mobile post form is not drawn, and the mobile touch targets are 25–34 px. Admins can remove a broadcast channel or delete a template in one click. The Viewer sees a "Declare incident" button that requirement §16 PD-2 hides. The Viewer header shows only the time of the latest stakeholder update, not its text.

**Verdict:** not ready to build the MVP screens as drawn. Fix the seven Major findings in the design or in T-COM-013, T-COM-014, T-COM-016 and T-COM-017 first. Screens 3–5 and 8 can go ahead with their Minor findings tracked.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 7 | 7 | 0 |
| Minor | 14 | 14 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **24** | **24** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 four-part update | Screens 1, 2 | Covered |
| AC-01.2 all parts required | Screen 2 (error state) | Partly: Impact error is shown, but the missing audience is not flagged (UX-COM-01); summary does not name or link the field (UX-COM-08) |
| AC-01.3 timeline entry, live within 2 s | Screen 1 (annotation) | Partly: no live-region announcement for new updates (UX-COM-12) |
| AC-01.4 ≤ 3 clicks | Screens 1, 2, 7 | Partly: passes on desktop; mobile steps 2–3 not drawn (UX-COM-05) |
| AC-02.1 audience internal / stakeholder | Screens 1, 2, 6, 7 | Covered |
| AC-02.2 stakeholder fan-out | Screen 2 (radio text), Screen 3 | Partly: destinations shown only in the radio label, not at Publish (UX-COM-02) |
| AC-02.3 internal visible to responders only | Screen 6 | Covered |
| AC-02.4 header: latest stakeholder update, next due | Screens 1, 6, 7 | Partly: Viewer header shows only the time, not the update (UX-COM-07) |
| AC-03.1 Admin templates (P1) | Screen 5 | Partly: list only; New / Edit template form not drawn (UX-COM-17) |
| AC-03.2 template pre-fill (P1) | Screen 2 | Partly: banner says pre-filled but Impact is empty, contradicting the Screen 5 template (UX-COM-10) |
| AC-04.1 cadence defaults, configurable (P1) | Screen 5 | Partly: no save or confirmation state (UX-COM-17) |
| AC-04.2 next due default, shown on incident (P1) | Screens 1, 2, 7 | Covered (free-text entry: UX-COM-09) |
| AC-04.3 reminder + "Update overdue" badge (P1) | Screens 1, 7 | Partly: badge covered; the reminder itself is a `02` notification, not drawn (UX-COM-11) |
| AC-04.4 SEV3/SEV4 prompt after status change (P1) | — | Not covered: no screen shows the prompt; where it appears is not specified (§7) |
| AC-04.5 severity change applies new cadence | — | Behaviour only |
| AC-04.6 reminders stop at Resolved / Closed / Cancelled | — | Not covered: no resolved-incident header state (UX-COM-15) |
| AC-05.1 subscribe to incident, service, SEV1/SEV2 | Screens 1, 4 | Covered |
| AC-05.2 channels in-app, email, Slack (P1) | Screen 4 | Partly: Add flow has no channel choice; Edit not drawn (UX-COM-16) |
| AC-05.4 private incidents, members only | Screen 4 (annotation) | Covered (behaviour; non-members cannot reach the incident) |
| AC-05.5 Viewer manages own subscriptions | Screens 4, 6 | Covered |
| AC-06.1–06.3 broadcast channels (P1) | Screen 5 | Partly: Add channel form not drawn; Remove has no confirmation (UX-COM-03, UX-COM-17) |
| AC-07.1 pending approval (P2) | Screens 2, 8 | Covered (approver blocked by OP-4) |
| AC-08.1 login required, no public page | Screen 3 | Covered |
| AC-08.2 all services + latest stakeholder updates | Screen 3 | Covered |
| AC-08.3 private incidents excluded | Screen 3 (annotation) | Covered |
| AC-08.4 live | Screen 3 ("Live") | Partly: no live region (UX-COM-12) |
| AC-09.1 comment thread | Screens 1, 6 | Covered |
| AC-09.2 @mention notifies | Screen 1 | Partly: no mention picker or recipient feedback (UX-COM-18) |
| AC-10.1–10.3 incident Slack channel (P2) | Screen 8 | Covered |
| BR-2 / NFR-11 degraded banner | Screen 1 | Partly: email variant only; Slack variant (P1) and mobile placement not drawn (UX-COM-05) |
| §3 permission states (403, read-only) | Screens 5, 6 | Covered (wording and way back: UX-COM-21) |
| Empty states | Screens 4, 6 | Partly: status page empty state missing; Viewer empty state shows Post update (UX-COM-15, UX-COM-21) |
| NFR-08 mobile | Screen 7 | Partly: touch targets under 44 px (UX-COM-04); post form not drawn (UX-COM-05) |
| NFR-09 not colour alone | All | Covered |

## 4. Click-count check

Typing and moving focus into text fields are not counted. Start point is the incident page unless stated (see §7 on the start point).

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Post update (desktop) | Screen 1 "✎ Post update" (1) → audience radio (2) → "Publish update" (3) | 3 | Pass (status pre-set; in MVP, next update time must be typed because the cadence default is P1) |
| Post update after a validation error | as above + fix field + "Publish update" (4) | 4 | Pass on first attempt only; expected |
| Post update from Home | Home → incident (1) → "Post update" (2) → audience (3) → Publish (4) | 4 | Form reached in 2; publish in 4. Depends on how AC-01.4 "reachable" is read (§7) |
| Post update after an overdue reminder | Bell (1) → reminder (2) → "Post update" (3) → audience (4) → Publish (5) | 5 | Fail if counted from the reminder; see UX-COM-11 |
| Post update (mobile) | Sticky "✎ Post update" (1) → audience (2) → Publish (3) | 3 | Not verifiable: steps 2–3 not drawn (UX-COM-05) |
| Subscribe to incident | "🔔 Subscribe" (1) → dialog "Subscribe" (2) | 2 | Pass |
| Add a comment | "Post comment" (1) | 1 | Pass |
| Open status page | Nav "Status" (1) | 1 | Pass |
| Approve pending update (P2) | "✓ Approve and publish" (1) | 1 | Pass (approver: OP-4) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-COM-01 | Major | 2 | The error state has no audience radio checked, yet the summary says "1 field needs attention" and only Impact is marked. The summary also says "All four parts are required", which leaves out audience, the required fifth choice. The field with the highest consequence has no error design. | WCAG 3.3.1, 3.3.2; AC-01.2, AC-02.1; Nielsen: error prevention | Add an audience error state: error text inside the fieldset, linked with `aria-describedby`, plus a summary count of 2. Reword the summary to "Choose an audience and fill in all four parts". | Open |
| UX-COM-02 | Major | 2 | "Publish update" reads the same for both audiences. The destinations (subscribers, `#incidents`, `#team-payments`, status page) appear only in the Stakeholder radio label, not at the moment of publishing. A stakeholder update cannot be withdrawn after it is sent. | Nielsen: error prevention, visibility of status; AC-02.2 | Make the button text follow the audience: "Publish to stakeholders" or "Post internal update". Next to it, add one line naming the destinations, for example "Goes to 14 subscribers, #incidents, #team-payments, status page". No extra click. | Open |
| UX-COM-03 | Major | 5, 4 | Screen 5: "Remove" (Slack channel) and "Delete" (template) act in one click, with no confirmation and no undo. Removing `#incidents` during a SEV1 stops company-wide broadcasts without warning. Screen 4: "Unsubscribe" has no undo either. | Nielsen: error prevention, user control; incident stress | Confirm Remove and Delete with a dialog that names the item and the effect, for example "Stakeholder updates will no longer post to #incidents". Give Unsubscribe an undo toast. | Open |
| UX-COM-04 | Major | 7 | Mobile touch targets are too small. The top-bar `.btn.small` buttons ("＋ Declare", "🔔 3", "☰ Menu") are about 25 px tall (12 px × 1.45 + 6 px padding + 2 px border). The sticky "💬 Comment" and "✎ Post update" buttons are about 34 px. Siblings `01`, `02`, `05`, `06` and `08` use `min-height:44px` on mobile. | NFR-08; 44 px touch target brief; consistency | Set `min-height:44px` on every mobile button, the sticky bar included. | Open |
| UX-COM-05 | Major | 7, 2 | The mobile core flow is drawn only up to its entry point. Taps 2 and 3 (audience, Publish) have no 360 px form. Screen 2 is a 640 px desktop form, with long radio labels and Publish at the end of the form. The target of "💬 Comment" is not drawn. The degraded banner shown on Screen 1 does not appear on mobile. | NFR-08 (mobile); AC-01.4; BR-2 | Add a 360 px post form: audience first, fields stacked, Publish in a sticky bottom bar, error state included. Show the comment target and the degraded banner on mobile. | Open |
| UX-COM-06 | Major | 3 | The Viewer Jordan Lee sees "＋ Declare incident" in the top bar. Requirement §16 PD-2's interim handling hides this button for Viewers. Siblings `01`, `09` and `11` hide it, and `05` disables it. | Consistency; requirement §16 PD-2; FR-ADM-02 | Remove the button from the Viewer top bar (Screen 3), as in `01`. | Open |
| UX-COM-07 | Major | 6 | The Viewer header shows "Latest stakeholder update · 15:15 IST · Next update due 15:45 IST", which is the time only, with no update text. It also lacks affected services and the impact summary, which Screen 1 shows. The Viewer is the stakeholder in US-2 ("one page that tells me what's broken, impact and next update time"). | AC-02.4; US-2; consistency with Screen 1 | Reuse the Screen 1 header for Viewers, without the Post update button: affected services with status, plus the latest update text. | Open |
| UX-COM-08 | Minor | 2 | The error summary ("1 field needs attention") does not name or link the failing field. The design does not say where focus goes after a failed publish. Required fields say "(required)" in the label but have no `required` or `aria-required`, and the radio group has none either. | WCAG 3.3.1, 2.4.3, 1.3.1; Nielsen: error recovery | Name each failing field in the summary, as a link to that field. Move focus to the summary after a failed publish and keep the entered text. Add `aria-required` to the inputs and the radio group. | Open |
| UX-COM-09 | Minor | 2 | "Next update time" is free text ("16:20 IST") with no date and no format hint. In MVP the field starts empty, because the cadence default is P1. A time past midnight, or one typed in another zone, is ambiguous. | Nielsen: error prevention; FR-DOC-05 | Use a time picker that includes the date when it crosses midnight. Keep the "= 10:50 UTC" hint. | Open |
| UX-COM-10 | Minor | 2, 5 | The banner says the form is "Pre-filled from the template SEV1 · Identified", yet Impact is empty. On Screen 5, the SEV1 / Identified template has impact text ("We have identified the cause of …"). The error state cannot happen with this template. | Data consistency; AC-03.2 | Either show Impact pre-filled and put the error on another field, or remove the template banner from this error example. | Open |
| UX-COM-11 | Minor | 1, 7 | The "⏰ Update overdue" badge does not lead anywhere. Acting on a reminder takes 5 clicks (bell → reminder → Post update → audience → Publish). | Nielsen: flexibility, recognition over recall; AC-04.3; incident stress | For users who may post, make the badge open the post form. Make the reminder notification link straight to the form. | Open |
| UX-COM-12 | Minor | 1, 3 | The feed (AC-01.3), the status page ("Live", AC-08.4) and the overdue badge change without a refresh, but no live region is marked up. Screen-reader users get no notice of a new update or of an overdue state. | WCAG 4.1.3 | Add a polite live region that announces "New stakeholder update, 15:15 IST" or "Update overdue". Do not make the whole feed live. | Open |
| UX-COM-13 | Minor | 4, 5 | The repeated buttons ("Edit" and "Unsubscribe" on two rows of Screen 4; "Remove", "Edit" and "Delete" on two rows of Screen 5) have identical accessible names, with no row context. | WCAG 2.4.6, 4.1.2 | Add row context to the accessible name, for example `aria-label="Unsubscribe from INC-2026-0042"` or "Remove #incidents". | Open |
| UX-COM-14 | Minor | 4, 6, 7 | ARIA states are missing. The subscribe card has `role="dialog"` but no `aria-modal`, initial focus or return focus. "🔔 Subscribed ✓" has no `aria-pressed`, and the design does not say what a click does (unsubscribe at once, or open the dialog). The mobile "☰ Menu" has no `aria-expanded`, and its accessible name hard-codes the nav item list. | WCAG 4.1.2; Nielsen: visibility of status | Add `aria-modal` and focus handling to the dialog. Make "Subscribed" a toggle with `aria-pressed` and say what a click does. Name the menu button "Menu" and add `aria-expanded` and `aria-controls`. | Open |
| UX-COM-15 | Minor | 1, 2, 3 | States are missing. The feed has no loading state. Publish has no in-progress state, so a double click could send two updates to every stakeholder. A failed publish has no state, and the text must not be lost. "Cancel" discards a typed draft without asking. The status page has no state for no open incidents and no load-error state. No header is drawn for a Resolved or Cancelled incident, where reminders stop and the overdue badge clears (AC-04.6). | Nielsen: visibility of status, error recovery; incident stress | Draw these states. Disable Publish while it sends. Ask before discarding a draft that has content. | Open |
| UX-COM-16 | Minor | 4 | The dialog "Subscribe to INC-2026-0042" appears next to a My subscriptions list that already contains INC-2026-0042. The dialog lets the user uncheck every channel, and no error is drawn for that. "Add a subscription" goes straight to "Add" with no channel choice. "Edit" has no design. "A service…" is a second step that relies on remembering service names. | Data consistency; Nielsen: error prevention, recognition over recall; AC-05.2 | Show the dialog for an incident not yet subscribed. Require at least one channel. Add a channel choice to the Add flow, and use a searchable service list in the same control. Draw Edit. | Open |
| UX-COM-17 | Minor | 5 | "＋ New template", template "Edit" and "＋ Add channel" have no forms (template fields; channel scope, company-wide or team). The cadence selects have no Save button and no saved confirmation, so the user cannot tell whether a change applied. | Nielsen: visibility of status; AC-03.1, AC-04.1, AC-06.1 | Draw the template and channel forms. Add Save with a confirmation, or an autosave notice, for cadences. | Open |
| UX-COM-18 | Minor | 1 | The @mention has no suggestion list and no feedback on who will be notified. No state covers mentioning someone who cannot see the incident. Discussion runs oldest first while the Updates feed next to it runs newest first, and neither card's ordering label matches the other. | Nielsen: recognition over recall, consistency; AC-09.2 | Add a mention listbox (`role="listbox"`, keyboard support). After posting, show "Mei Tanaka will be notified". Label the order on both cards, or use the same order. | Open |
| UX-COM-19 | Minor | 1, 6, 7 | Mock data in the `04` header differs for the same incident at the same moment. `04` shows "Latest stakeholder update · 15:01 IST — We have identified a configuration change…". `07` shows 15:15 IST by Sam Ortiz, "Card payments fail for all checkout users…". In `04`, 15:01 plus the 30 min SEV1 cadence would give 15:31, but `04` shows a next due of 15:45. | Data consistency across modules (§7 Provides → `04` header) | Align the latest update time and text with `04`. Since `07` owns this data, `04` should change. | Open |
| UX-COM-20 | Minor | 3 | On the status page, incident titles and service rows are plain text. A stakeholder cannot open an incident or subscribe from the page they are most likely to check. | Nielsen: user control, flexibility; AC-05.1 | Link each incident to its page and each service to its service page, where Subscribe is available. | Open |
| UX-COM-21 | Minor | 5, 6 | Screen 6, titled "(Viewer; new incident)", shows the empty state with a "✎ Post update" button that the Viewer cannot use. The Viewer 403 panel says "Ask the Incident Commander or Comms Lead" but does not name Alex Chen or Sam Ortiz. Neither 403 panel (Screens 5 and 6) offers a way back. | Nielsen: help users recover, match with real world; §3 | Give Viewers an empty state without the button ("No stakeholder updates yet"). Name the IC and Comms Lead in the 403 panel. Add a "Back to incident" or "Back to Home" link. | Open |
| UX-COM-22 | Suggestion | all | The glyphs inside badges and buttons (◆ ▲ ● ○ ⏰ 🎯 🔍 ✎ 🔔) are read aloud ("black diamond SEV1", "alarm clock Update overdue"). Emoji also render differently by platform. | WCAG 1.1.1 (decorative); consistency | Wrap the glyphs in `aria-hidden="true"` spans and keep the text label, as `04` does for banners. | Open |
| UX-COM-23 | Suggestion | 1, 6, 7 | Role names vary. This module uses "Comms Lead"; `06` uses "Communications Lead". Screen 6 writes "IC:" where Screen 1 writes "Incident Commander". | Consistency | Use the role names from `06` in full, or define one short form for every module. | Open |
| UX-COM-24 | Suggestion | 1, 7 | Internal and stakeholder updates share one feed, and only a small `.aud` label tells them apart. | Nielsen: visibility; AC-02.3 | Give internal updates a distinct left border as well as the 🔒 label. Do not rely on colour alone. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- **Edit, correct or retract a published stakeholder update.** No FR covers it, so a wrong update can only be followed by another one.
- **A mandatory confirm step before a stakeholder publish.** It would make the flow 4 clicks, beyond NFR-08. UX-COM-02 gets most of the benefit at no click cost.
- **"Update overdue" or "next update passed" on the status page.** AC-08.2 lists only service status and latest stakeholder updates. At 15:50 the status page shows "Next update due 15:45 IST" with no context. Showing an overdue state there would need AC-08.2 to change.
- **Filter the update feed by audience.** Not in FR-COM-02.
- **Reject or return a pending update (P2).** AC-07.1 has only approve, so a bad update stays pending until someone approves it.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 | Who sees "Post update" and the Stakeholder radio. The design shows them to Sam (Comms Lead) and assumes any Responder. | Follows the Spec table. If OP-1 limits stakeholder updates to the IC and Comms Lead, Screen 2 needs a disabled Stakeholder option with a reason. |
| OP-2 | Viewers do not see internal updates (Screen 6). | Follows the Spec's provisional "no". |
| OP-3 | No comment box for Viewers (Screen 6). | Follows the Spec's provisional "no". |
| OP-4 | Who sees "✓ Approve and publish" (Screen 8). The card shows the button next to "Submitted by Sam Ortiz", which leaves self-approval open. | Blocked (T-COM-037); keep the Screen 8 note. |
| OP-5 | Overdue badge while Mitigated. No Mitigated incident is drawn. | Follows the Spec (continues until Resolved). |
| Requirement §16 PD-2 | Viewers declaring incidents. Screen 3 conflicts with the interim handling (UX-COM-06). | Follow the interim handling (hide the button). |
| Not an OP (gap) | Whether an **internal** update sets the next update due. On Screen 1 the internal update at 15:05 says "Next 15:35 IST", while the header uses 15:45 from the stakeholder update. | Report to the Spec owner. The design ties next due to the stakeholder update. |
| Not an OP (gap) | Whether the update's "Current status" field changes the incident status. Screen 8 has a pending update with "Status: Mitigated" while the incident is Identified. | Report to the Spec owner. Clarify in the field's hint once decided. |
| Not an OP (gap) | Viewer read access to the discussion is not in §3. Screen 6 shows the thread read-only, but comments can hold internal detail ("Auth rate back to 62%") that OP-2 keeps from Viewers. US-2 also says stakeholders should not have to read the engineering discussion. | Report to the Spec owner before building T-COM-016. |
| Not an OP (gap) | Whether Viewers see the "Update overdue" badge on the incident page. AC-04.3 says "the incident shows" it. Screen 6 has none. | Report to the Spec owner. |
| Not an OP (gap) | The start point for AC-01.4 / NFR-08 (incident page, Home or reminder), and whether "reachable" includes publishing. See §4. | Report to the Spec owner. The review counts from the incident page. |
| Not an OP (gap) | Where the AC-04.4 SEV3/SEV4 prompt appears: an in-app notification from `02` or a prompt on the incident page. | Report to the Spec owner. Not designed. |
| Not an OP (gap) | Whether a cadence change by an Admin applies to open incidents. AC-04.5 covers only severity changes. Screen 5 says nothing about it. | Report to the Spec owner. |
| Not an OP (gap, P2) | Whether the cadence clock and the overdue badge keep running while a stakeholder update is pending approval. | Report to the Spec owner before T-COM-036. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-COM-019 | UX-COM-03, 04, 05, 08 (after Spec owner answer), 09, 10, 11 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-COM-033 | UX-COM-01 (overdue badge opens post form) | Re-map to the IDs in §5 of this review, by phase. |
| `design.html` annotations | UX-COM-02, UX-COM-07, UX-COM-08, UX-COM-06 | Check each reference against §5 of this review; update or remove it. |
