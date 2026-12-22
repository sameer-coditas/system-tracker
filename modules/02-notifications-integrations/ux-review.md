# Module 02 — Notifications & Integrations — UX Review

| Field | Value |
|---|---|
| Module | `02-notifications-integrations` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

> This is a **pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI, and on the real Slack app, before each phase is marked Done (T-INT-016 MVP, T-INT-035 v1, T-INT-041 Later). Findings are applied in T-INT-015 (MVP) and T-INT-034 (v1). Those two tasks still list finding IDs from an earlier draft; they must be re-pointed to the IDs below.

## 1. Scope and method

Reviewed all nine screens in `design.html`, including their HTML markup and CSS:

1. Notification bell and panel (in-app list), with the empty state
2. Incident page in degraded mode (email and Slack failing)
3. Admin › Integrations › Email and Slack delivery
4. Admin › Integrations › Alert sources (P1)
5. Admin › Integrations › API tokens (P1)
6. Slack app: `/incident`, page DM with Acknowledge, reminder DM with post update, refusals (P1)
7. Admin › Integrations › Outbound webhooks and Jira (P2)
8. Permission-limited: Responder opens Admin › Integrations (403)
9. Mobile (360 px): notifications and degraded banner

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA. Contrast was computed from the CSS colours. All text pairs pass 4.5:1 (lowest: muted `#555E6C` on info `#E3EEFD`, 5.59:1; `health-ok` `#1E6B3A` on `#E3F4E8`, 5.71:1). Non-text contrast, labels, fieldset/legend, accessible names, focusability, roles and ARIA, error identification, live regions and 44 px touch targets on mobile were checked in the markup.
- NFR-08: core flows in ≤ 3 clicks, usable on mobile by on-call engineers.
- NFR-09: severity and status never shown by colour alone.
- Consistency with the shared tokens and with sibling designs (01 Admin console shell, 06 paged-on-mobile screen, 07 update form).
- Use under incident stress: speed, clear copy, error prevention, and missing states (empty, loading, error, permission, not configured).
- Internal data consistency of the mockup: names, times, IST/UTC conversion, counts.

## 2. Summary

The design covers the delivery layer well on paper. Severity is always glyph plus text, all text contrast passes AA, the IST/UTC times are correct throughout, open points are marked "Blocked" instead of being invented, and the 403 state is clear. The main problems are in two places. First, the in-app notification entry point is not operable as drawn: the bell and the mobile menu are plain `<span>` elements, and notification items are not links, so keyboard and screen-reader users cannot open a notification. Second, the v1 Admin screens do not let an Admin finish the job: a new API token and a new alert-source token are never shown in full, revoke has no confirmation, and there is no first-time Slack install or "not configured" state. Screen 2 also gives contradictory fallback advice when both email and Slack are failing.

Verdict: **not ready to build as drawn.** The 7 Major findings should be fixed in the design before T-INT-011, T-INT-012, T-INT-019, T-INT-024 and T-INT-032 start. The Minor findings can be fixed during build.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 7 | 7 | 0 |
| Minor | 17 | 17 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **27** | **27** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-02.1 Notification with subject, body and link to the related object | Screens 1, 6, 9 | Partly. Items show subject and body, but in-app items are not links (UX-INT-02) |
| AC-02.2 In-app list, live without refresh; own items; mark read (Spec §3) | Screens 1, 9 | Partly. Bell is not operable and new items are not announced (UX-INT-01) |
| AC-02.3 Email and Slack within 30 s | — | No UI (timing). Covered by tests |
| AC-02.4 Failures logged and retried; channels independent | Screens 2, 3 | Covered (last error and queued count shown; retry numbers wait on OP-3) |
| AC-02.5 Degraded banner; page works; in-app still arrives | Screens 2, 9 | Partly. Fallback advice contradicts the email banner (UX-INT-03) |
| AC-02.6 No SMS or phone channel | Screen 3 (channel statement) | Covered |
| AC-02.7 Notification records deleted with the incident | — | No UI (back end) |
| AC-01.1 Admin registers a source with its own token | Screen 4 | Partly. Token and full webhook URL are never shown or copyable (UX-INT-06) |
| AC-01.2 / AC-01.3 Create or update an incident from an alert | Screen 4 (banner) | Not covered. Blocked by OP-1 and OP-2; banner says so |
| AC-01.4 Missing or invalid token rejected and logged | Screen 4 ("Last call" column) | Partly. Only the latest call is visible, so a rejection disappears after the next accepted call (UX-INT-06) |
| AC-01.5 Four named tools | Screen 4 (Tool select) | Covered |
| AC-06.1 `/incident` form, title and severity mandatory | Screen 6 | Partly. No validation-error state; option text too long for Slack (UX-INT-19, UX-INT-22) |
| AC-06.2 Post update from Slack | Screen 6 | Covered (form details in UX-INT-20) |
| AC-06.3 Acknowledge a page from the Slack DM | Screen 6 | Covered (already-acknowledged state missing, UX-INT-22) |
| AC-06.4 Slack user matched; role enforced | Screen 6 (refusals) | Partly. Linking blocked by OP-5; refusals give no next step (UX-INT-21) |
| AC-03.1 API covers incidents, status updates, action items, services | Screen 5 (scope options) | Covered |
| AC-03.2 Tokens scoped and revocable | Screen 5 | Partly. Token value not shown, revoke unconfirmed, scope unclear (UX-INT-04, UX-INT-05, UX-INT-12) |
| AC-03.3 Same permission and private-incident rules as the UI | Screen 5 (hint) | Covered as stated text |
| AC-03.4 Token create and revoke audited | 01 design, Screen 7 (Audit log) | Covered in 01 |
| AC-04.1 Target URLs and chosen events | Screen 7 | Covered (P2) |
| AC-04.2 Retried on failure; result logged | Screen 7 | Partly. Only the last delivery is visible (UX-INT-17) |
| AC-05.1 Connect a Jira instance | Screen 7 | Partly. No Save, Test or Disconnect control (UX-INT-17) |
| AC-05.2 Jira issue with back-link | Screen 7 (note) | Not in this module's UI (owned by 08) |
| Spec §3 Admin configures email and Slack | Screen 3 | Partly. No first-time setup or "not configured" state (UX-INT-07) |
| Spec §3 Admin-only configuration; Viewer cannot declare from Slack | Screens 6, 8 | Covered |

## 4. Click-count check

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Open a new notification's incident (desktop) | Bell › item | 2 | Fail as drawn. Items are not links (UX-INT-02). Pass once fixed |
| Same on mobile | Bell › "Open incident" | 2 | Pass for the page item only. The mention and action items have no link (UX-INT-02) |
| Acknowledge a page from Slack | "Acknowledge" in DM | 1 | Pass |
| Acknowledge a page from an in-app notification (MVP has no Slack) | Bell › "Open incident" › Acknowledge (06 page) | 3 | Pass, at the limit (UX-INT-24) |
| Declare from Slack | `/incident` › fill › Declare | 2 + typing | Pass |
| Post an update from a Slack reminder | "Post update" › fill › Publish | 2 + typing | Pass |
| Mark all notifications read | Bell › Mark all read | 2 | Pass |
| Admin: see why Slack or email is failing | Admin › Email & Slack | 2 | Pass |
| Admin: revoke an API token | Admin › API tokens › Revoke › confirm | 4 with the confirmation of UX-INT-05 | Acceptable. Not an NFR-08 core flow |
| Admin: register an alert source | Admin › Alert sources › Add › fill › Save | 4 + typing | Acceptable. Not a core flow |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-INT-01 | Major | Screens 1–9 (top bar), 9 | The bell is a `<span>` with `aria-label` and `aria-expanded` but no role and no `tabindex`. It cannot be reached by keyboard, and `aria-label` on a generic element is not reliably announced. The focus ring on Screen 1 is drawn on an element that cannot take focus. On mobile the ☰ menu is an `aria-hidden` span, so the nav cannot be opened by keyboard or screen reader. The count changes live (AC-02.2) but sits in no live region, so screen-reader users are not told a page or mention arrived. | WCAG 2.1.1, 4.1.2, 4.1.3; AC-02.2; NFR-09 | Make the bell a `<button aria-expanded aria-controls>` whose name includes the count. Make ☰ a `<button aria-label="Menu">`. Add a polite live region that announces new items ("New: SEV1 page, INC-2026-0042"). | Open |
| UX-INT-02 | Major | Screens 1, 9 | Notification items are `<div>`s. Annotation 2 says clicking an item opens its link, but nothing in an item is a link or button, so it cannot be opened by keyboard or screen reader. On mobile only the page item has "Open incident"; the mention and the action-item rows have no link at all. | WCAG 2.1.1, 4.1.2; AC-02.1 (link to the related object); NFR-08 | Make each item's title a link to its object (incident, action item). Keep the extra "Open incident" button on mobile only if it adds a different target. | Open |
| UX-INT-03 | Major | Screen 2 | The Slack banner says "If someone must be reached now, use in-app mentions or email", while the banner below it says email is also failing. Under stress a responder may email and wait. Two full banners also stack above the incident header and push severity, status and the next-update time down. | Nielsen: error prevention, consistency; incident stress; NFR-11 | Show one banner built from the failing channels ("Email and Slack notifications are failing since 15:31 IST…"), with queued counts on one line. List as fallback only channels that are healthy (here: in-app). | Open |
| UX-INT-04 | Major | Screen 5 (P1) | The "created" banner shows the new token masked (`st_••••••••••••••••3f9a`) next to "Copy it now". The Admin cannot see or check the value, and it is unclear what Copy copies. Once the banner is dismissed the token is gone for good. | Nielsen: visibility of system status; AC-03.2; NFR-05 | Right after creation, show the full token once in a labelled read-only field with Copy and a "Copied" confirmation, plus the line "You won't see this again". Show it masked everywhere else. | Open |
| UX-INT-05 | Major | Screen 5 (P1) | "Revoke" acts at once and cannot be undone. Three Revoke buttons sit in adjacent rows, and `status-bot` and `status-bot-2` have the same scope. A wrong click breaks a live integration, perhaps during an incident. | Nielsen: error prevention | Confirm before revoking, naming the token, its scope and the effect ("Calls using status-bot will fail at once"). | Open |
| UX-INT-06 | Major | Screen 4 (P1) | An Admin cannot finish setting up a source. The list shows a truncated URL (`…/webhooks/alerts/src_01`) and a masked token, with no Copy. After "Save source" the banner says to paste the token into the tool, but the token is never shown. The Grafana row says "rejected: invalid token" but offers no action (regenerate, edit, remove). Only the last call is shown, so a rejection is hidden by the next accepted call. | Nielsen: recognition rather than recall, help users recover from errors; AC-01.1, AC-01.4 | After save, show the full webhook URL and the token once, each with Copy (same pattern as UX-INT-04). Add per-row actions: Copy URL, Regenerate token (with confirmation), Edit, Remove. Link "Last call" to a short list of recent calls. | Open |
| UX-INT-07 | Major | Screen 3 | Only the "already connected and failing" state is drawn. There is no first-time state: no "Install Slack app" flow, no "email not configured yet" state, and no MVP view (Slack is P1 per PD-3, but its card is drawn without saying it is hidden in MVP). The only Slack action is "Reconnect". | Nielsen: visibility of system status; missing states; Spec §3; T-INT-010, T-INT-018 | Draw the not-configured state for email and Slack, the Slack install step, and the MVP view (Slack card hidden or "Available in v1"). | Open |
| UX-INT-08 | Minor | Screen 9 | Touch targets in the mobile top bar are below 44 px. The bell is about 30 px tall (14 px text, 4 px padding, border), the avatar is 26 px and ☰ is a bare glyph. Notification rows are not tappable (see UX-INT-02). | NFR-08 (mobile); 44 px target rule | Give the bell, menu and avatar at least 44 × 44 px hit areas. Make the whole row tappable. | Open |
| UX-INT-09 | Minor | Screen 9 | Desktop items carry a hidden "Unread." label for screen readers. The mobile items do not, so unread state is only the filled dot and row tint (tint vs white is 1.08:1). | WCAG 1.3.1; NFR-09 | Use the same "Unread." text on mobile. Consider a visible "New" tag on both. | Open |
| UX-INT-10 | Minor | Screens 1, 2 | Data and copy do not agree. The first item reads "Update due for INC-2026-0042" at 15:46, when the update is already overdue (Screen 2 and Screen 6 say "⏰ Update overdue"). The action-item row for the same SEV1 incident has no severity badge while the other rows do. Only some rows have a relative time ("1 min ago"). Sam's bell shows 3 unread on Screen 1 but 1 on Screen 2 during the same overdue window. | Nielsen: consistency and standards | Title it "Update overdue" with the ⏰ badge. Show the severity badge on every incident-related item. Use one time format on all rows. Align the counts. | Open |
| UX-INT-11 | Minor | Screens 1, 9 | "Mark all read" clears all unread state at once with no undo. On mobile it sits right above the first item. It is drawn as `<a href="#">` though it is an action. | Nielsen: error prevention, user control; WCAG 4.1.2 | Use a `<button>`. Show a short "Marked 3 as read · Undo" notice. On mobile move it into an overflow menu or away from the list. | Open |
| UX-INT-12 | Minor | Screen 5 (P1) | The form offers four plain resource checkboxes, but the table shows values such as "Incidents (read), Status updates (write)". The form cannot produce what the table shows, and the Admin cannot tell what checking "Incidents" grants. The scope model is a Spec gap (§7). | Nielsen: match between system and real world, consistency | Until the Spec defines scopes, show the same values in the list as in the form. Add a one-line hint under each checkbox once defined. | Open |
| UX-INT-13 | Minor | Screen 5 (P1) | The success message uses the blue info banner with a ✓, unlike other success states. It has no `role="status"`, so a screen reader is not told the token was created. Copy gives no "Copied" feedback. | WCAG 4.1.3; Nielsen: visibility of system status | Use a success style, add `role="status"`, and confirm the copy action in text. | Open |
| UX-INT-14 | Minor | Screens 5, 7 | Repeated controls share one name: three "Revoke" buttons on Screen 5 and two "Edit" links on Screen 7. In a screen reader's list of controls they all sound the same. | WCAG 2.4.6, 4.1.2 | Add row-specific names, for example `aria-label="Revoke ci-reporting"` and `aria-label="Edit https://hooks.example.com/tracker"`. | Open |
| UX-INT-15 | Minor | Screen 3 | The Slack card shows "Last error: rate limited" and offers only "Reconnect Slack app". Reconnecting does not fix rate limiting, and the screen does not say what reconnecting does or whether it drops queued messages. The email card shows "provider refused connection" with no hint what to check. | Nielsen: help users recognise, diagnose and recover from errors | Add one line of guidance per error type ("Rate limited by Slack. Messages are retried automatically."). Explain the effect of Reconnect before it runs. | Open |
| UX-INT-16 | Minor | Screens 3, 7 | Secret fields are drawn as password inputs pre-filled with a value (`xxxxxxxxxxxx`), while the hint says "never shown again". A filled field suggests the secret is sent back to the browser, and the Admin cannot tell whether saving will keep or overwrite it. On Screen 3 the "Save email settings" button sits outside the `<form>`, so Enter does not submit. | Nielsen: match between system and real world; BR-4; NFR-05 | Show "Set · last changed <date>" with a "Replace" action that reveals an empty field. Put the Save button inside the form. | Open |
| UX-INT-17 | Minor | Screen 7 (P2) | The Jira card has URL and credential fields but no Save, Test or Disconnect control, so the form cannot be submitted. Outbound webhook rows show only the last delivery (AC-04.2 says each result is logged), and have no Remove or Disable action. The new-target URL field is `type="text"`. | Nielsen: user control; AC-04.2, AC-05.1 | Add Save and Disconnect to the Jira card. Link "Last delivery" to a delivery log. Add Remove/Disable per target. Use `type="url"` with a validation message. | Open |
| UX-INT-18 | Minor | Screens 3, 4, 5, 7 | The Admin shell is inconsistent. Only Screen 3 has the Admin side nav; Screens 4, 5 and 7 have none. The 01 design lists one "Integrations · 02" item under Operations; Screen 3 drops it and adds an "Integrations" group with five items instead. Screen 7 shows webhooks and Jira on one page under the URL `/outbound-webhooks`, while the side nav lists them as two entries. | Nielsen: consistency and standards; sibling consistency (01) | Agree one structure with 01 (see 01 UX review) and draw the side nav on every Admin screen. Split Screen 7 or make the side nav match it. | Open |
| UX-INT-19 | Minor | Screen 6 (P1) | The `/incident` severity option text is 90 characters ("◆ SEV1 — Critical: core service down…"). Slack select options allow 75 characters of text, so the definition will be cut. | Platform constraint; AC-06.1 | Put "◆ SEV1 — Critical" in the option text and the definition in the option's description field. | Open |
| UX-INT-20 | Minor | Screen 6 (P1) | The Slack post-update form differs from the 07 web form. "Next update" is free text ("16:15 IST") with no UTC hint or cadence default, required fields are not marked, and the button reads "Publish" where 07 says "Publish update". Typing a time and zone under stress invites errors. | Nielsen: consistency, error prevention; 07 sibling design | Mirror 07: mark required fields, offer a time picker or a select defaulted from the cadence, show the UTC equivalent, and use the same button label. | Open |
| UX-INT-21 | Minor | Screen 6 (P1) | The refusals say what is not allowed but not what to do. The Viewer refusal gives no route (ask an Admin, or open System Tracker). The unlinked-account refusal cannot say how to link (OP-5). Both refusals are drawn in one message, which reads as a single reply. | Nielsen: help users recover from errors | Draw each refusal as its own reply. Add a next step to the Viewer refusal now. Add the linking step once OP-5 is decided. | Open |
| UX-INT-22 | Minor | Screens 1, 6, 9 | Several states are missing: notification panel loading and load-error; live connection lost (the list may be stale); `/incident` validation error (title missing); Acknowledge when the page was already acknowledged or escalated to someone else; any Slack action when System Tracker cannot be reached. | Nielsen: visibility of system status; incident stress | Draw each state with its message. For a late Acknowledge, say who acknowledged and when. | Open |
| UX-INT-23 | Minor | Screens 3, 4, 5, 7 | Input borders use `#9AA3B0` on white, 2.55:1. Form fields need 3:1 against their background to be identifiable. This comes from the shared stylesheet, so other modules are affected too. | WCAG 1.4.11 | Darken the input border to reach 3:1, for example `#8A93A0` (3.11:1) or `#7D8796` (3.63:1), and change it in the shared tokens. | Open |
| UX-INT-24 | Minor | Screen 9 | The in-app "You were paged" item has only "Open incident". It shows no acknowledged state, so Mei's page at 14:44 still looks open although Screen 6 shows her acknowledging at 14:46. In MVP, pages arrive only in-app and by email (PD-3), so this item is the main entry point. | Incident stress; NFR-08; sibling consistency (06 Screen 7) | Link the item straight to 06's paged view with Acknowledge, and show "✓ Acknowledged by … at …" on the item once done. | Open |
| UX-INT-25 | Suggestion | Screens 2, 9 | An Admin who sees the degraded banner must find the delivery settings alone. | Nielsen: flexibility and efficiency | For Admins only, add "View delivery status" in the banner, linking to Screen 3. | Open |
| UX-INT-26 | Suggestion | Screen 9 | The mobile banner drops the start time that the desktop banner shows ("since 15:31 IST"). | Consistency | Keep the start time on mobile; it is short. | Open |
| UX-INT-27 | Suggestion | Screen 6 (P1) | The Slack page DM does not say when the page escalates. The 06 mobile paged screen does ("escalates to Alex Chen at 14:49 IST"). | Consistency with 06; incident stress | Add the escalation deadline line to the DM, using 06's wording. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- **"Send test" action** for email, Slack, outbound webhooks and Jira. Useful when fixing a failing channel, but not in any FR.
- **Manual "Retry now"** for queued notifications. AC-02.4 only asks for automatic retry.
- **Token "last used" date and expiry** on API tokens and alert-source tokens. Would make revoking safer, but neither field is in the Spec data.
- **Notification history** (filters, search, older items) beyond the list. Not in FR-INT-02.
- **Decline or hand off a page from Slack.** FR-INT-06 covers acknowledge only.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 Dedup key for alerts | Screen 4 cannot promise that repeat alerts update one incident | Banner says creation from alerts is not on yet; Blocked |
| OP-2 Severity and IC of alert-created incidents | Screen 4 cannot show what an alert-created incident looks like | Same banner; Blocked |
| OP-3 Retry count and back-off | Screens 2, 3 and 7 say "retried" without times or limits | No numbers shown until decided |
| OP-4 User-chosen channels | No preferences screen | Not designed; Blocked |
| OP-5 Slack user linking | Screen 6 refusal cannot say how to link; no linking screen | Message kept generic (UX-INT-21) |
| 01 OP-1 / requirement PD-2 Viewers declaring | Screen 6 refuses `/incident` for a Viewer | Follows the provisional reading; revisit if PD-2 changes |
| Gap: API token scope model (not numbered in Spec) | AC-03.2 says "scoped" but defines no scopes (read/write, per resource) and no identity a token acts as, which AC-03.3 needs. Screen 5's form and list already disagree (UX-INT-12) | Raise as a Spec open point; keep scope values illustrative |
| Gap: when a channel counts as "failing" and who sees the banner (not numbered) | Spec does not say how many failures raise the banner, when it clears, or whether all users or only incident participants see it | Raise as a Spec open point; design assumes all users on the incident page |
| Gap: Slack channel target for channel notifications (not numbered) | AC-02.1 lists "Slack channel" but no screen says which channel or who picks it; per-incident channels are in 07 | Confirm with 07 before T-INT-018 |
| Gap: retention of notifications not tied to an incident (not numbered) | NFR-07 names only logs and admin audit entries for the 90-day rule; how long such in-app items stay in the list is not stated | Raise as a Spec open point; no UI change now |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-INT-015 | UX-INT-01, UX-INT-02, UX-INT-03, UX-INT-04 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-INT-034 | UX-INT-05, UX-INT-06, UX-INT-07, UX-INT-08, UX-INT-09 | Re-map to the IDs in §5 of this review, by phase. |
| `design.html` annotations | UX-INT-03, UX-ADM-08 | Check each reference against §5 of this review; update or remove it. |
