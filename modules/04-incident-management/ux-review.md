# Module 04 — Incident Management — UX Review

| Field | Value |
|---|---|
| Module | `04-incident-management` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI before each phase is declared done (tasks T-INC-021 for MVP, T-INC-036 for v1). Those two tasks cite finding IDs from an earlier draft of this file; the IDs below replace them, and the note under §5 says which findings belong to which phase.

## 1. Scope and method

Reviewed, in `design.html` (markup and CSS):

- Screen 1 — Declare incident (with error state and Viewer state)
- Screen 2 — Incident page header (Responder view, Viewer state, Admin state)
- Screen 3 — Change status dialog (cancel-reason error, reopen window passed, close blocked by postmortem with Admin override)
- Screen 4 — Severity: request (Responder), decision panel and direct change (Admin), 403 state
- Screen 5 — Edit incident details (impact fields, tags, private toggle)
- Screen 6 — Merge duplicate and link related incidents
- Screen 7 — Private incident, not invited (403) and member view
- Screen 8 — Incident page, mobile (360 px)

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA: contrast computed from the CSS colour values; labels, fieldset/legend, accessible names of icon-only and repeated controls, focusable controls, role/ARIA use, error identification and linking, live regions. 44 px touch targets on mobile (project rule; WCAG 2.5.5 is AAA).
- NFR-08: core flows in ≤ 3 clicks (declare and update are the core flows here); usable on mobile for on-call.
- NFR-09: severity and status never by colour alone. NFR-11: degraded-mode banner.
- Consistency with the shared tokens and with sibling module designs (`02`, `05`, `07`, `10`, `11`).
- Use under incident stress: speed, clarity, error prevention, destructive actions, ambiguous copy, missing empty/error/loading/permission states.
- Internal data consistency of the mockup (names, times, cadence, counts) and coverage of every Spec AC that has a UI.

Contrast results (all text passes AA): muted `#555E6C` is 6.55:1 on white and 5.53:1 on the lowest banner background (`#FDE7E4`); severity badges 7.05–8.35:1; Major Outage badge 6.57:1; P1/P2 tag 9.53:1; primary button 6.62:1; links on banners ≥ 5.59:1; muted text in the dimmed (`opacity:.85`) Viewer header 4.59:1 (passes, little margin). Input borders `#8A94A3` are 3.07:1 (pass 1.4.11). Secondary button borders `#DDE1E7` are 1.31:1 (see UX-INC-27).

## 2. Summary

The design gets the module's central rule right: severity is a read-only badge with a "Request severity change" path for Responders, the pending request is visible, the 403 is explained, and the status dialog offers only allowed targets with a reason for the rest. Severity and status always carry a glyph and text, and text contrast passes everywhere. The weak points are error prevention on the declare form and in the status dialog, missing states for the core flows, and the mobile screen. The declare form can create an incident that pages no one without saying so, shows SEV1 pre-selected without stating what SEV1 triggers, and the terminal "Cancelled" status sits next to a "Cancel" button with no warning. No loading, failure or success state is drawn for declare or status change. The mobile frame has touch targets under 44 px despite its annotation, omits the declare and status flows and drops US-2 and NFR-11 content. Several times in the mockup contradict each other and the sibling `07` design.

**Verdict:** not ready for build of Screens 1, 3 and 8 until the Major findings are resolved in the design; Screens 2, 4–7 can proceed with the Minor findings tracked.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 8 | 8 | 0 |
| Minor | 18 | 18 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **29** | **29** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 declare fields; title and severity mandatory | Screen 1 | Covered |
| AC-01.2 severity picker shows description and example | Screen 1 | Covered |
| AC-01.3 status Investigating, declarer is IC | Screen 1 (annotation), Screen 2 | Partly — only stated in an annotation; no post-declare confirmation drawn (UX-INC-04) |
| AC-01.4 ≤ 3 clicks from any page, mobile | Screens 1, 8 | Partly — 3 clicks on desktop only without services; mobile declare not drawn (UX-INC-01, UX-INC-06) |
| AC-01.5 primary on-call of each selected service paged | Screen 1 (hint) | Partly — hint is wrong for SEV3/SEV4 and silent when no service is chosen (UX-INC-01) |
| AC-01.6 appears on home dashboard | — (home is `10`) | Not in this module's UI |
| AC-02.1 display key | Screens 2, 3, 6, 7, 8 | Covered |
| AC-03.2 alert payload visible (P1) | — | Not covered (blocked by PD-5 / OP-7) |
| AC-04.1 edit title, description, affected services, impact summary | Screen 5 | Partly — affected services deferred to a `03` panel that is not linked (UX-INC-19) |
| AC-04.2 timeline entry per edit | Screen 5 (note) | Covered (display is `05`) |
| AC-04.3 severity not editable on this path | Screen 5 | Covered |
| AC-04.4 edits live within 2 s | Screen 2 (annotation) | Partly — no live-region or "changed by" cue (UX-INC-16) |
| AC-05.1 allowed targets, skips allowed | Screen 3 | Partly — only the dialog from Identified is drawn; the dialog from Resolved is not (UX-INC-08) |
| AC-05.2 invalid transition rejected, no change | Screen 3 | Partly — disallowed targets explained; server-rejection message (e.g. concurrent change) not drawn (UX-INC-04) |
| AC-05.3 optional note on transition | Screen 3 | Covered |
| AC-05.5 window passed → new linked incident | Screen 3 | Partly — drawn, but its dates contradict the 72 h rule (UX-INC-11) |
| Lifecycle: Cancelled needs a reason | Screen 3 | Covered (consequences not stated, UX-INC-03) |
| Lifecycle: Resolved → Investigating (reopen) within window | — | Not covered (UX-INC-08) |
| Lifecycle: Close gate + Admin override with reason (P1) | Screen 3 | Covered |
| AC-06.1–06.3 merge into primary (P1) | Screen 6 | Partly — no entry point on the incident page, no preview of the primary (UX-INC-23) |
| AC-07.1 related links shown on both incidents (P2) | Screen 6 | Covered (one side drawn; other side by annotation) |
| AC-08.1 tags add/remove (P1) | Screens 2, 5 | Covered (remove control not accessible, UX-INC-13) |
| AC-09.1 mark private, members (P1) | Screens 5, 7 | Partly — no consequence warning on the toggle (UX-INC-20) |
| AC-09.2 non-member gets nothing (P1) | Screen 7 | Covered |
| AC-10.1 customer impact fields (P1) | Screen 5 | Partly — mixed number/% field, free-text times (UX-INC-17, UX-INC-18) |
| AC-11.1 declarer sets initial severity | Screen 1 | Covered |
| AC-11.2 Admin changes severity before Closed | Screens 2, 4 | Covered |
| AC-11.3 non-Admin gets 403; control read-only | Screens 2, 4, 5 | Covered |
| AC-11.4 reason required | Screen 4 | Covered |
| AC-11.5 new paging and cadence apply at once | Screen 4 | Partly — stated on approval, not on Admin direct change (UX-INC-21) |
| AC-12.1 request with target and reason | Screen 4 | Covered |
| AC-12.2 all Admins notified | Screen 4 (copy) | Covered (delivery is `02`) |
| AC-12.3 "Severity change requested: SEVx → SEVy" | Screens 2, 8 | Covered |
| AC-12.4 Admin approves or rejects | Screens 2, 4 | Covered |
| AC-12.5 request and outcome on timeline and audit | — (`05`, `01`) | Not in this module's UI |
| US-2 header fields | Screens 2, 8 | Partly — desktop complete; mobile drops latest stakeholder update (UX-INC-07) |
| §3 / US-2 Viewer read-only except subscriptions | Screens 1, 2, 7 | Partly — Viewer shown a "Declare incident" button on Screen 7 (UX-INC-09) |
| NFR-11 degraded-mode banner | Screen 2 | Partly — missing on mobile (UX-INC-07) |

## 4. Click-count check

Typing is not counted. A native `<select>` counts as 2 (open, choose).

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Declare, desktop, no service | Declare incident → choose severity → Declare | 3 | Pass — but pages no one (UX-INC-01) |
| Declare, desktop, one affected service | Declare incident → services field → pick service → choose severity → Declare | 5 | Fail — paging needs a service (UX-INC-01) |
| Declare, desktop, if SEV1 stays pre-selected | Declare incident → Declare | 2 | Pass, but the pre-selection is the risk (UX-INC-02) |
| Declare, mobile | Not drawn | — | Cannot verify (UX-INC-06) |
| Update status, from incident page | Change status → choose target → Move to … | 3 (2 if the pre-selected target is right) | Pass |
| Update status, from Home or a list | Open incident → Change status → choose target → Move to … | 4 (3 if pre-selected) | Fail if NFR-08 counts from any page (see §7) |
| Update status, mobile | Change status → choose → Move | 3 (annotation says 2) | Pass; dialog not drawn (UX-INC-06) |
| Edit details, from incident page | Edit → Save changes | 2 | Pass |
| Cancel an incident | Change status → Cancelled → Move | 3 | Pass — too easy for a terminal action (UX-INC-03) |
| Request severity change | Request severity change → open select → choose → Send request | 4 | Not a core flow; reducible to 3 (UX-INC-22) |
| Admin approves request, from incident page | Review request (1) → Approve → SEV1 | 2 | Pass |
| Merge duplicate | Entry point not drawn → confirm primary → Merge | — | Cannot verify (UX-INC-23) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-INC-01 | Major | Screen 1 | Affected services are "(optional)" and the hint says "The primary on-call of each service's team is paged when you declare." Nothing warns that with no service chosen no one is paged. Picking one service takes the flow from 3 to 5 clicks. The hint is also wrong for SEV3 (business hours only) and SEV4 (no page) per §7 of requirement.md. | Nielsen 5 (error prevention), Nielsen 1, AC-01.5, US-1, NFR-08 | When no service is chosen, show an inline warning before Declare: "No service selected — no one will be paged." Make the service field type-ahead with Enter to add, so one service costs at most 1 click. Make the hint depend on the chosen severity ("SEV3: paged in business hours", "SEV4: no page"). | Open |
| UX-INC-02 | Major | Screen 1 | SEV1 is drawn checked while the title is still empty, so it reads as the default. The options give definition and example but not what each level triggers (page all hours, 30/60 min cadence, postmortem required). The declarer cannot change severity afterwards (only an Admin can), so a wrong pick under stress is costly. | Nielsen 5, Nielsen 2, AC-01.2, AC-11.1, US-1a | No pre-selected severity; validation error if none chosen. Add one consequence line per option from the §7 table, e.g. "Pages on-call now · updates every 30 min · postmortem required". State in the annotation that there is no default. | Open |
| UX-INC-03 | Major | Screen 3 | "⊘ Cancelled — declared by mistake" sits in the same list as the other targets with no warning that it is terminal and starts the 90-day deletion clock. The dialog dismiss button is also labelled "Cancel", next to "Reason for cancelling" — two meanings of one word in one dialog. "✓ Resolved" does not say it starts the 72 h reopen window and creates a postmortem draft for SEV1/SEV2. | Nielsen 5, Nielsen 2 (wording), lifecycle table, AC-05.6, AC-05.7 | Rename the dismiss button "Close" or "Keep current status"; label the option "Cancel incident". When Cancelled is selected, show "This can't be undone. The incident will be deleted 90 days from now." and set the button to "Cancel incident" in a danger style. Add a consequence line under Resolved. | Open |
| UX-INC-04 | Major | Screens 1, 3, 5 | No loading, failure or success state is drawn for the core flows. Declare has no "Declaring…" state, no failure state that keeps the typed input, and no confirmation after submit (key, "You are IC", who was paged). Change status has no state for a server rejection (AC-05.2), e.g. another responder moved the incident first. Edit has no save-failure or conflict state. | Nielsen 1 (visibility), Nielsen 9 (recover from errors), AC-01.3, AC-05.2, NFR-02 | Draw: declare in progress (button disabled, label "Declaring…"); declare failed (input kept, retry); success toast or banner on the new incident page with key, IC and paged people; status rejected ("Status was changed to Resolved by Mei Tanaka at 15:40. Choose again."); edit save failed and edit conflict. | Open |
| UX-INC-05 | Major | Screen 8 | The annotation says "Tap targets ≥ 44 px", but from the CSS: the top-bar "Declare" button is about 27 px high (12 px font, 4 px padding); the ☰ menu (~26 px) and 🔔 (~20 px) are bare spans; the four action buttons are about 42 px (14 px × 1.45 line height + 2 × 10 px padding + borders). | NFR-08 (on-call mobile), project 44 px rule, WCAG 2.5.5 | Set a 44 px minimum height and width on all mobile controls (e.g. `min-height:44px` on `.btn`, 44 × 44 icon buttons). Fix the annotation to match. | Open |
| UX-INC-06 | Major | Screen 8 | The core flows are not drawn at 360 px: no mobile declare form (four long severity cards, services picker), no mobile Change status dialog, no mobile severity request. "More ▾" has no defined content. The mobile claim in NFR-08 cannot be checked for declare or update. | NFR-08, AC-01.4 | Add mobile frames for declare, change status and request severity (full-screen sheets, sticky primary button). List what "More ▾" holds (Edit details, Merge, Link, Private, Subscribe). | Open |
| UX-INC-07 | Major | Screen 8 | The mobile header drops US-2 content and degraded mode: no "Latest stakeholder update", no war-room link (most useful on a phone), no Slack-delivery-failure banner (NFR-11), and the pending request strip has no reason or time. The annotation says "US-2 header fields stacked", which is not true. | US-2, NFR-11, AC-12.3, Nielsen 1 | Add latest stakeholder update (time + first line), war-room link and the degraded banner as a one-line strip. Show the request reason and time, or a tap to expand. | Open |
| UX-INC-08 | Major | Screen 3 | The Change status dialog is drawn only from Identified. The dialog for a Resolved incident (targets Closed and Reopen → Investigating within the window) is not drawn, so the P0 reopen action has no design. The close-gate and window-passed states appear without the dialog they belong to. | AC-05.1, lifecycle table (Resolved → Investigating), Nielsen 3 (user control) | Draw the dialog from Resolved: "Close" and "Reopen (until 25 Dec, 17:00 IST)" with time left, plus the close-gate and window-passed states inside it. Draw the dialog from Mitigated too (Resolved, Cancelled). | Open |
| UX-INC-09 | Minor | Screens 1, 7 | Jordan Lee is the Viewer on Screens 1 and 2, but on Screen 7 Jordan's top bar shows "Declare incident". PD-2 interim handling and `10` Screen 5 hide that button for Viewers. Screen 1's Viewer banner shows internal text "(Provisional rule, 01 OP-1.)" to end users. | Consistency (Nielsen 4), §3, PD-2 | Remove "Declare incident" from every Viewer frame. Move the OP reference to the annotation panel. | Open |
| UX-INC-10 | Minor | Screens 2, 8 | Times contradict each other. SEV1 has a 30-minute cadence, but after a stakeholder update at 15:01 IST the next update is due 15:45 IST (should be 15:31). Module `07` draws the same incident with the latest update at 15:15 and "5 min past due", which matches 15:45. The mockup gives no "now", so "⏰ Update overdue" cannot be checked; `10` states "now = 22 Dec 2026 15:50 IST". | Data consistency, FR-COM-04, US-2 | Change the latest update to 15:15 IST to match `07`, and state "Now = 22 Dec 2026 15:50 IST" in the page header as `10` does. | Open |
| UX-INC-11 | Minor | Screen 3 | The "reopen window passed" state says the incident "was resolved more than 72 hours ago" but gives "Resolved 19 Dec, 17:00 IST". 72 h later is 22 Dec 17:00 IST, after the mockup's time (~15:50 IST), so the window has not passed. The state also sits under "Change status of INC-2026-0042" but refers to INC-2026-0038. | Data consistency, AC-05.5 | Use a resolve time more than 72 h back (e.g. 18 Dec, 11:00 IST), show the configured window value from settings, and label the state with its own incident key. | Open |
| UX-INC-12 | Minor | Screens 1, 3, 4 | The error summary "Add a title to declare." (role="alert") does not link to or move focus to the field, though the annotation claims "linked to the field". Required fields are marked only by a red "*" with no `aria-required`/`required` and no legend for "*". Cancel-reason and request-reason errors have no summary and no focus handling. | WCAG 3.3.1, 3.3.2, 1.3.1, Nielsen 9 | Make the summary a link to `#t1` and move focus to it on submit. Add `required` to title, severity group and reason fields. Add "* required" once at the top of each form. | Open |
| UX-INC-13 | Minor | Screens 1, 2, 5, 6, 7, 8 | Icon-only and repeated controls lack accessible, focusable forms. 🔔, ☰ and the avatar are `<span>`s with `aria-label` (not focusable, not buttons). The "✕" chip removers on services and tags are plain text inside an `<input value>`. "Unlink" would repeat per row with no context, and the related-incidents table has no header row. Module `07` draws the bell as `<button aria-label="Notifications, 3 unread">`. | WCAG 4.1.2, 2.1.1, 2.4.6, 1.3.1, consistency with `07` | Use `<button>` with names for bell, menu and account; chips as items with a "Remove Payments API" button; "Unlink INC-2026-0038" as the accessible name; add `<th>` headers (Key, Severity, Status, Title, Action). | Open |
| UX-INC-14 | Minor | All screens | Actions (Declare, Change status, Move to Mitigated, Approve, Reject, Merge, Save) are `<a href="#">`, not `<button>`. The dialogs on Screens 3–6 have no `role="dialog"`, `aria-modal`, `aria-labelledby` or close (×) control. Every frame is `role="img"`, which hides its content from assistive technology, so the markup cannot be audited with a screen reader. Siblings `02`, `05`, `07` use `<button>` and `role="dialog"`. | WCAG 4.1.2, 2.1.1, consistency with siblings (Nielsen 4) | Use `<button>` for actions; give dialogs `role="dialog" aria-modal="true" aria-labelledby` the h3, a close button, Esc to close, and focus return to the trigger. Remove `role="img"` from the frames. | Open |
| UX-INC-15 | Minor | All screens | Glyphs inside badges and messages are not hidden from screen readers: "🎯 Identified" is read as "direct hit Identified", "◆ SEV1" as "black diamond SEV1", "⚠ Title is required" as "warning Title is required". Banners already wrap their icons in `aria-hidden`. | WCAG 1.1.1, 1.3.1, NFR-09 | Wrap badge and message glyphs in `<span aria-hidden="true">`; keep the text. | Open |
| UX-INC-16 | Minor | Screen 2 | Header values update live (annotation, AC-04.4), but no live region or visual cue is defined. A screen-reader user is not told when another responder changes the status or a severity request appears, and a sighted user is not told who changed what. | WCAG 4.1.3, Nielsen 1, AC-04.4, NFR-03 | Announce status, severity and request changes through one polite live region ("Status changed to Mitigated by Mei Tanaka"). Briefly highlight the changed field. | Open |
| UX-INC-17 | Minor | Screen 5 | "Users affected (number or %)" is one free-text field. It holds "12%", while the impact summary says "Card payments fail for most customers", which is a contradiction. Mixed values cannot feed metrics reliably (AC-10.2). | Nielsen 2, data consistency, AC-10.1, AC-10.2 | Two fields, "Number of users affected" and "Percentage of users affected" (either may be filled). Align the sample data with the impact summary. | Open |
| UX-INC-18 | Minor | Screen 5 | Impact start and detection time are free-text inputs holding "22 Dec 2026, 14:30 IST". No format hint, picker or validation is drawn (e.g. impact start after detection, or detection after the declared time 14:44). | Nielsen 5, WCAG 3.3.2, AC-10.1, BR-3 | Use a date-time control in the viewer's zone with the zone shown; draw the error for out-of-order times. | Open |
| UX-INC-19 | Minor | Screen 5 | AC-04.1 lets Responders edit affected services. The annotation says this happens "in the 03 panel", but the Edit dialog has no link to it. A user editing the incident will not find it. | Nielsen 6 (recognition), AC-04.1 | Add "Affected services are edited in the services panel → Go to services" in the dialog, or include the services picker. | Open |
| UX-INC-20 | Minor | Screen 5 | The "Private (security incident)" checkbox has no consequence warning. Ticking it hides the incident at once from everyone not invited, including the status page and subscribers. The design does not show whether the current responders keep access. | Nielsen 5, AC-09.1, AC-09.2 | On tick, show a confirmation listing what changes and who keeps access (current members list), with "Make private" as the confirm button. | Open |
| UX-INC-21 | Minor | Screen 4 | The Admin direct-change card does not show the current severity. It has no consequence line, while the approval card has one ("SEV1 paging and the 30-minute update cadence apply at once"). "New severity" is not marked required, and the reason is a single-line input where the other reasons use textareas. Its sample reason "Impact limited to EU region." with SEV2 belongs to INC-2026-0042's story, but the frame is INC-2026-0041 (SEV3), where it would be an upgrade. | Consistency (Nielsen 4), AC-11.4, AC-11.5, data consistency | Show "Current: SEV3"; add the same consequence line as on approval; mark the field required; use a textarea; make the sample reason fit SEV3 → SEV2 on INC-2026-0041. | Open |
| UX-INC-22 | Minor | Screen 4 | Requested severity is a native `<select>` (one option drawn). It costs 2 clicks, hides the definitions, and differs from the radio cards on Screen 1. | Consistency (Nielsen 4), Nielsen 6, AC-12.1 | Reuse the severity radio cards from Screen 1, without the current level. The request then takes 3 clicks. | Open |
| UX-INC-23 | Minor | Screens 2, 6 | No entry point for Merge, Link, Private or Invite appears in the desktop header (only Request severity change, Change status, Edit). The merge "Primary incident" is a pre-filled text input with no search results or preview of the primary's severity and status. The banner does not say whether the merge can be undone or what happens to the duplicate's status and paging. | Nielsen 6, Nielsen 5, AC-06.1, AC-06.2 | Add a "More" menu to the desktop header. Make the primary a search picker that shows key, severity, status and title of both incidents before "Merge". State reversibility and the duplicate's resulting status once decided (see §7). | Open |
| UX-INC-24 | Minor | Screen 7 | The 403 page says "Ask its Incident Commander or an Admin to invite you", but the IC's name is hidden (correctly), so the first option cannot be acted on. There is no link back to the incident list. | Nielsen 9, Nielsen 3 | "Ask an Admin to invite you" with a link to the Admin list, and a "Back to incidents" link. | Open |
| UX-INC-25 | Minor | Screen 2 | Header empty and edge states are not drawn: a new incident with no stakeholder update yet, SEV3/SEV4 where the cadence is "on status change" so "Next update due" has no time, no affected services, no IC (Spec allows "one IC at a time", not "always one"). | Nielsen 1, US-2 | Draw: "No stakeholder update yet"; "Next update: on next status change" for SEV3/SEV4; "No services selected" with an add link; "No IC" with an assign link (`06`). | Open |
| UX-INC-26 | Minor | Screen 2 | Two banners (Slack failing, severity request) sit above the header and push the key, severity, status and title down. `11` also places a "Deletes on <date>" banner in this header (its Screen 1), and the 04 design leaves no place for it. | Nielsen 8 (minimalist design), incident stress, US-2 | Keep the key, severity, status and title first; render banners as compact one-line strips below that line, the degraded-mode banner collapsible; reserve a slot and order for the `11` banner. | Open |
| UX-INC-27 | Suggestion | All screens | Secondary button borders (`#DDE1E7` on white) are 1.31:1, so "Edit", "Reject" and "Cancel" read as plain text next to the primary button. Text alone identifies them, so this passes 1.4.11, but it slows scanning. | Nielsen 4, WCAG 1.4.11 (advisory) | Use `#8A94A3` (3.07:1, already the input border) for secondary button borders. | Open |
| UX-INC-28 | Suggestion | Screens 4, 7 | User copy shows HTTP codes: "Only Admins can change severity (403)" and "You don't have access to this incident (403)". | Nielsen 2 (match the real world) | Drop "(403)" from the visible text; keep it in logs and tests. | Open |
| UX-INC-29 | Suggestion | Screen 7 | "🔒 Private" uses the same grey chip as the status chips, so it can be read as a status in a row of chips. | Nielsen 4, NFR-09 | Give the Private marker its own style (e.g. outlined, dark text), separate from the status chip. | Open |

Phase mapping for re-check on the built UI: MVP (T-INC-021) covers UX-INC-01–16, 21, 22, 25–28 (Screens 1–4, 8 and shared markup). v1 (T-INC-036) covers UX-INC-17–20, 23, 24, 29 (Screens 5–7). UX-INC-23's link part is P2 (T-INC-039).

## 6. Suggestions that would need a requirement change

Kept out of the design:

- Make at least one affected service mandatory at declare, or page a default on-call when none is chosen. FR-INC-01 makes only title and severity mandatory; UX-INC-01 uses a warning instead.
- Let the IC change severity directly when no Admin answers within a set time. This conflicts with FR-INC-11 (Admin only); requirement.md §14 assumes an Admin is reachable at all hours.
- Escalate an unanswered severity request after N minutes. Not in FR-INC-12.
- Undo for an accidental Cancel. Cancelled is terminal in the lifecycle table.
- Require a reason when an Admin rejects a severity request. FR-INC-12 asks for a reason only on the request.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 (01 OP-1, PD-2) | Viewer declare state on Screen 1; Viewer must not see "Declare incident" | Keep the provisional rule; fix Screen 7 (UX-INC-09) |
| OP-2 (PD-1) | No reopen from Closed; the Resolved dialog with reopen is not drawn either | Draw reopen from Resolved only (UX-INC-08); leave Closed without reopen |
| OP-3 | No visible effect; key format unchanged | None |
| OP-4 | Private toggle and "Invite member" shown; who besides Admins may use them is undecided | Show for Admin and Responder as drawn; note as provisional; also undecided: who can make an incident public again |
| OP-5 | Only one pending request drawn; "Request severity change" stays visible while one is pending (Screens 2, 8) | Do not design a second request; flag that the button's state while pending depends on OP-5 |
| OP-6 | Merge and link shown to Responders | Keep as provisional |
| OP-7 / PD-5 | Alert-created incident: declarer, IC, severity and payload display not designed (AC-03.2) | Blocked; no design until decided |
| PD-3 | Screen 4 copy promises Slack (P1); MVP notifies Admins in-app and by email only; paging hint on Screen 1 implies Slack DM | Phase the copy: MVP text without Slack |
| PD-4 | "Deletes on <date>" banner (day 83) is placed in this header by `11` | Reserve a slot in the header (UX-INC-26) |
| Gap (unnumbered) | Declare with no affected service: who, if anyone, is paged is not stated | Warn in the UI (UX-INC-01); ask for a decision |
| Gap (unnumbered) | Merge: whether it can be undone, and what status, paging and retention the duplicate gets | Do not invent; add copy once decided (UX-INC-23) |
| Gap (unnumbered) | Whether the requester is notified when a request is approved or rejected | Not designed; ask |
| Gap (unnumbered) | What happens to a pending request when an Admin changes severity directly, or the incident is Closed or Cancelled | Not designed; ask |
| Gap (unnumbered) | Whether current responders of an incident made private become members automatically | Not designed; affects UX-INC-20 |
| Gap (unnumbered) | Private incident to a non-member: 403 "It is private" confirms the incident exists; 404 would not | Kept as 403 per AC-09.2; flag for security review |
| Gap (unnumbered) | NFR-08 does not say where the 3 clicks start for "update"; from Home, a status change takes 4 clicks | Counted from the incident page in §4; ask for a decision |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-INC-021 | UX-INC-01, 02, 03, 05, 07 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-INC-036 | UX-INC-04, 06 | Re-map to the IDs in §5 of this review, by phase. |
