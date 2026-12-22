# Module 01 — Access & Administration — UX Review

| Field | Value |
|---|---|
| Module | `01-access-administration` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

> This is a **pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI before the module is marked Done: MVP findings are applied in T-ADM-023 and checked in T-ADM-024 and T-ADM-025; v1 (P1) findings are applied in T-ADM-033 and checked in T-ADM-034. The finding IDs below replace those of the earlier draft, so the IDs listed in T-ADM-023 and T-ADM-033 must be updated to match this review.

## 1. Scope and method

Reviewed: all nine screens in `design.html`, including their HTML markup and CSS.

1. Screen 1 — Sign-in (state A: fallback enabled, with wrong-credentials error; state B: SSO only, after a failed attempt)
2. Screen 2 — Admin console › Users (list)
3. Screen 3 — Edit user (validation error state)
4. Screen 4 — Admin console › Teams (list + edit)
5. Screen 5 — Admin console › Severity levels (list + edit SEV3)
6. Screen 6 — Severity definitions on the declare form (rendered by 04)
7. Screen 7 — Admin console › Audit log (P1; results + empty state)
8. Screen 8 — 403 page for a Viewer opening an Admin URL
9. Screen 9 — Mobile (360 px): sign-in and Users list

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA: text contrast (1.4.3) and non-text contrast (1.4.11), computed from the CSS colours; labels and input purpose (1.3.1, 1.3.5, 3.3.2); fieldset/legend for radio groups; accessible names for icon-only and repeated controls (2.4.6, 4.1.2); keyboard operation (2.1.1); error identification (3.3.1); status messages (4.1.3). The 44 px touch target is checked because Screen 9 claims it and NFR-08 asks for on-call mobile use.
- NFR-08: core flows in ≤ 3 clicks; works on mobile browsers.
- NFR-09: severity and status never conveyed by colour alone.
- Consistency with the shared tokens and with the shell conventions drawn in sibling modules 02–11 (this module owns the shell, T-ADM-017).
- Use under incident stress: speed, clarity, error prevention, and missing states (empty, error, loading, success, permission).
- Internal data consistency of the mockup (names, counts, times, values across screens).

Text contrast checked from the CSS (all pass AA): muted `#555E6C` on white 6.55:1, on `#FAFBFC` 6.33:1, on `#F6F7F9` 6.11:1; SEV1 badge 7.86:1; SEV2 7.42:1; SEV3 7.05:1; SEV4 and chips 8.35:1; white on primary `#2952CC` 6.62:1; error text `#8A1C12` on white 9.31:1 and on the error banner 7.86:1; avatar 9.36:1. Non-text contrast failures are in UX-ADM-08.

## 2. Summary

The design traces every AC that has a UI, keeps severity, role and state as glyph plus text, and shows permissions honestly: no Admin nav for non-Admins, a clear 403 page, and a read-only audit log. Text contrast passes everywhere. The main problems are elsewhere. Deactivate acts at once with no confirmation. The mobile shell is not operable: the ☰ menu is a hidden `<span>`, the bell is not a control, and the mobile Users list has no way to edit a user. Team members cannot be removed by keyboard. A deactivated user is told to ask for reactivation, but no reactivate control exists. Signing in from a deep link does not return the user to the page they asked for, which hurts on-call use on a phone. Several values contradict each other across screens. OP-3, OP-4 and OP-5 remain open and are not resolved in the design.

**Verdict:** not ready to build as drawn. Fix the seven Major findings in the design first. The Minor findings can be fixed during T-ADM-016 to T-ADM-021 and checked in T-ADM-023/024.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 7 | 7 | 0 |
| Minor | 16 | 16 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **26** | **26** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 SSO sign-in (OIDC/SAML) | Screen 1, Screen 9 | Covered |
| AC-01.2 Email+password fallback | Screen 1 (state A), Screen 9 | Partly. Form semantics are missing (UX-ADM-12). Password rules and reset are not designed (OP-4) |
| AC-01.3 Unauthenticated → sign-in | Screen 1 (annotation only) | Partly. The requested page is not kept after sign-in (UX-ADM-05) |
| AC-01.4 TLS | URL bars show `https://` | Covered (not a visual element) |
| AC-02.1 One global role | Screens 2, 3 | Covered |
| AC-02.2 Server-side checks; UI hides controls | Screens 2, 8 | Covered |
| AC-02.3 Viewer read-only except subscriptions | Screen 8 (Viewer chrome only) | Partly. The Viewer's incident and subscription screens belong to 04 and 07 |
| AC-02.4 Non-Admin severity change → 403 | — | Not covered here. The UI is 04's incident page; the role check is this module's |
| AC-02.5 Role change on next request | Screen 3 (info banner) | Covered |
| AC-03.1 Users: create, edit, deactivate, role, time zone | Screens 2, 3, 9 | Partly. No create form (UX-ADM-15), no reactivate path (UX-ADM-06), no edit on mobile (UX-ADM-03), no confirmation on deactivate (UX-ADM-01) |
| AC-03.2 Teams: create, edit, delete | Screen 4 | Partly. No create form (UX-ADM-15), no delete confirmation (UX-ADM-01), members not removable by keyboard (UX-ADM-04). Delete of an owning team: OP-5 |
| AC-03.3 Admin console navigation | Screens 2, 4, 5 | Partly. Screens 3 and 7 drop the side nav (UX-ADM-13); extra "Integrations" entry and sibling mismatch (UX-ADM-14); no Admin nav on mobile (UX-ADM-03) |
| AC-03.4 Non-Admins get 403 | Screen 8 | Covered (heading structure: UX-ADM-22) |
| AC-04.1 Configurable levels, §7 defaults | Screen 5 | Covered. Table value contradicts the saved edit (UX-ADM-17) |
| AC-04.2 Description and example at declaration | Screen 6 | Covered |
| AC-04.3 Rules readable by 06, 07, 09 | Screen 5 (info banner) | Covered (not a visual element) |
| AC-05.1 Audit entry fields (P1) | Screen 7 | Partly. Rows show a time but no date (UX-ADM-18) |
| AC-05.2 Access changes audited (P1) | Screen 7 (role change, token revoked) | Covered |
| AC-05.3 Severity changes and requests audited (P1) | Screen 7 (requested, approved) | Covered |
| AC-05.4 Audit entries immutable (P1) | Screen 7 (no edit/delete controls; banner) | Covered |
| AC-05.5 Audit filters (P1) | Screen 7 | Partly. Free-text date range, incomplete action list, no result count (UX-ADM-18) |
| NFR-08 mobile use | Screen 9 | Partly. Shell and Users list not usable on mobile (UX-ADM-02, UX-ADM-03); other Admin screens not drawn (UX-ADM-23) |
| NFR-09 not colour alone | All screens | Covered for severity, role and state. Selected rows rely on a faint tint (UX-ADM-08) |

## 4. Click-count check

Counted from Home as Priya (Admin), desktop unless stated. NFR-08's ≤ 3-click rule is for the incident core flows, which belong to other modules. This module's frequent Admin flows and the sign-in step that precedes every core flow are checked against the same limit. Selecting a radio or option counts as a click; Save counts as a click.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Sign in with SSO | Sign-in › "Sign in with SSO" (provider step excluded) | 1 | Pass |
| Open an incident from a link while signed out (phone) | Link › Sign-in › SSO › lands on Home › Incidents › incident | 3 after sign-in | Fail. The requested page is lost (UX-ADM-05) |
| Change a user's role | Admin › user "Edit" › role radio › Save changes | 4 | Pass to reach the control (2); Save is a deliberate 4th action |
| Deactivate a user | Admin › user "Edit" › Deactivate user | 3 | Pass on count, but no confirmation (UX-ADM-01) |
| Reactivate a user | Admin › Tom Reyes "Edit" › ? | — | Fail. No control drawn (UX-ADM-06) |
| Edit a user on mobile | ☰ › ? › Users › card | — | Fail. ☰ not operable, no Admin nav, cards have no edit action (UX-ADM-02, UX-ADM-03) |
| Edit a severity level | Admin › Severity levels › Edit › change › Save SEV3 | 3 to the form | Pass |
| Edit a team | Admin › Teams › row ? | — | Unclear. Team rows have no Edit control (UX-ADM-13) |
| Add a team | Admin › Teams › Add team | 3 | Pass to reach; form not drawn (UX-ADM-15) |
| Filter the audit log by actor (P1) | Admin › Audit log › Actor › choose name | 4 | Pass to reach the filter (3) |
| Declare incident on mobile (shell check) | ☰ › Declare incident | 2 | Pass on count; fails for keyboard and screen-reader users (UX-ADM-02) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-ADM-01 | Major | Screens 3, 4 | "⊘ Deactivate user" is a plain `<button>` in the same toolbar as "Save changes" and nothing shows a confirmation. Locking out an on-call engineer by a slip during an incident is easy. "Delete team" (allowed for a team that owns nothing, per the Screen 4 note) also has no confirmation drawn, and delete is permanent. | Nielsen: error prevention; user control; incident stress | Add a confirmation dialog for both. Name the target and state the effect, for example "Deactivate Jordan Lee? Jordan will not be able to sign in." and "Delete team Web? This cannot be undone." Focus the safe choice first. Keep the destructive button visually apart from Save. | Open |
| UX-ADM-02 | Major | Screens 2–9 (shell) | The mobile menu is `<span aria-hidden="true">☰</span>`: hidden from assistive technology, not focusable, and not a button. On mobile the whole main nav, including "Declare incident" (Screen 9 note 3), is out of reach for keyboard and screen-reader users. The bell is a `<span class="bell" aria-label=…>`: not focusable, and `aria-label` on a role-less span is not reliably announced. Siblings 07 and 08 draw both as `<button>`, 09 and 10 draw the menu as a button. | WCAG 2.1.1, 4.1.2; consistency with siblings | Make ☰ a `<button aria-label="Open menu" aria-expanded>` and the bell a `<button aria-label="Notifications, 2 unread">`. This module owns the shell (T-ADM-017), so publish this as the convention for 02–11. | Open |
| UX-ADM-03 | Major | Screen 9 | Mobile Users list: the cards have no Edit action and are not links, so an Admin cannot edit or deactivate a user on a phone. There is no route to Teams, Severity levels or Audit log on mobile. The annotation says touch targets are ≥ 44 px, but "Add user" uses `.btn` (`min-height:32px`), the bell is about 26 px high (`padding:4px 8px`, 14 px text), and the avatar is 26 px. | NFR-08; Nielsen: consistency; design's own 44 px claim | Make each card a link (or add an "Edit" button) at ≥ 44 px. Put the Admin sections in the ☰ menu or a section picker. Raise `.btn`, bell and avatar to 44 px inside `.frame.mobile`. | Open |
| UX-ADM-04 | Major | Screen 4 | Member chips are `<span class="chip">Mei Tanaka ✕</span>`. The ✕ is text, not a control: no focus, no accessible name, no keyboard way to remove a member. "Add member" is a plain text input with no combobox or suggestion list drawn. | WCAG 2.1.1, 4.1.2; Nielsen: recognition over recall | Draw each ✕ as a `<button aria-label="Remove Mei Tanaka from Payments">` with a 24 px minimum target (44 px on mobile). Draw "Add member" as a combobox (`role="combobox"`, listbox of active users, `aria-expanded`). | Open |
| UX-ADM-05 | Major | Screens 1, 9 | The Screen 1 note says any page opened while signed out "lands here". Nothing says the user returns to that page after signing in. An on-call engineer who taps an incident link on a phone ends up on Home and must find the incident again. | NFR-08 (on-call mobile use, ≤ 3 clicks); Nielsen: user control | State that sign-in returns the user to the originally requested URL (same origin only, to avoid open redirects). Add this to the Screen 1 annotation and to TC-ADM-009/E2E. | Open |
| UX-ADM-06 | Major | Screens 1, 2, 3 | State B tells a deactivated user "Ask a System Tracker Admin to reactivate it". Screen 2 shows Tom Reyes as "⊘ Inactive" with the same "Edit" button as everyone else. Screen 3 shows only "Deactivate user". No reactivate control or inactive-user edit state is drawn, so the promised path does not exist. | Nielsen: match between system and the real world; consistency | Draw the Edit user state for an inactive user: a banner "Tom Reyes is deactivated" and a "Reactivate user" button in place of Deactivate. Confirm with the Spec owner that reactivation is part of "edit" in AC-03.1 (see §7). | Open |
| UX-ADM-07 | Major | Screens 2, 9 | The Users table and mobile cards show every user on one page, with no sort order, paging or count of shown rows. NFR-04 sizes the tool for 1,000 users. Finding one person to fix their role during an incident means scrolling a 1,000-row table, worse on a phone. | NFR-04, NFR-08; Nielsen: flexibility and efficiency | Sort by name and paginate (for example 50 per page) with "1–50 of 1,000" shown, on desktop and mobile. Search is in §6 because the Spec does not include it. | Open |
| UX-ADM-08 | Minor | All form screens; Screens 4, 5 | Non-text contrast is too low. Input borders `#9AA3B0` on white are 2.55:1. Secondary button borders `#DDE1E7` ("Edit", "Cancel", fallback "Sign in") are 1.31:1, and the "Deactivate user" border `#F2B8B0` is 1.71:1. The selected team row (Screen 4) and the SEV3 row being edited (Screen 5) are marked only by background `#F3F6FD`, 1.08:1 against white, with no programmatic state. | WCAG 1.4.11, 1.4.1; NFR-09 | Darken the input border to at least 3:1, for example `#7A8494` (3.78:1). Give secondary buttons a 3:1 border. Mark the selected row with a left bar or "Editing" text and `aria-current="true"`. | Open |
| UX-ADM-09 | Minor | Screens 2, 5 | Each Users row and each Severity row has a link named just "Edit". A screen-reader list of links reads "Edit, Edit, Edit…" with no target. | WCAG 2.4.6; Nielsen: recognition over recall | Add hidden text: `Edit <span class="sr">Jordan Lee</span>`, `Edit <span class="sr">SEV3</span>`. | Open |
| UX-ADM-10 | Minor | Screens 1, 2, 3, 5, 7, 8, 9 | Role, state, severity and error glyphs (★ ⚒ 👁, ✓ ⊘, ◆ ▲ ● ○, ✕) are in the accessible text. Screen readers say "hammer and pick Responder", "black diamond SEV1", "multiplication x Email or password…". Banner icons are already `aria-hidden`; these are not. | WCAG 1.1.1; consistency | Wrap each glyph in `<span aria-hidden="true">` so the word is the accessible name. Keep the glyph visible for NFR-09. | Open |
| UX-ADM-11 | Minor | Screen 1 (state B) | State B draws two error banners at once: "Sign-in did not complete" (`role="alert"`) above the SSO button and "Your account is deactivated" (no `role`) below it. A user cannot tell which one applies, and the deactivated case still invites a retry. | Nielsen: visibility of status, help users recognise errors; WCAG 4.1.3 | Split into two named states. For the deactivated state, give the banner `role="alert"`, place it above the button, and do not make SSO retry the primary action. | Open |
| UX-ADM-12 | Minor | Screens 1, 9 | Fallback form: email and password inputs have no `autocomplete` (`username`, `current-password`), which blocks password managers on phones. The wrong-credentials message is not linked to the inputs, and it is drawn with `role="alert"` on first render, so it would be announced on page load. | WCAG 1.3.5, 3.3.1; NFR-08 | Add `autocomplete="username"` and `autocomplete="current-password"`. Insert the error only after a failed submit, move focus to it, and link it with `aria-describedby` on both inputs. | Open |
| UX-ADM-13 | Minor | Screens 3, 4, 7 | The Admin console is inconsistent. Screens 2, 4 and 5 have the side nav; Screen 3 (Edit user) and Screen 7 (Audit log) do not. The Screen 3 breadcrumb "Admin › Users › Jordan Lee" is plain text, not links and not in a `<nav aria-label="Breadcrumb">`. The Teams table has no Edit control (Users has one per row), so how to open a team is not shown. | Nielsen: consistency and standards; AC-03.3 | Keep the side nav on every Admin page. Make the breadcrumb links in a labelled nav. Add an "Edit" button per team row, as on Users. | Open |
| UX-ADM-14 | Minor | Screens 2, 4, 5 | The side nav has a single "Integrations" link under Operations. AC-03.3 does not list it. Sibling 02 draws the same shell with "Integrations" as its own group of five entries; sibling 11 draws a flat list with no Integrations and a different order. Three versions of one shell exist. | Consistency with Spec and siblings | Keep an Integrations entry (02's Admin screens need a home) and ask the Spec owner to add it to AC-03.3. Fix one canonical nav (groups, order, labels) here and have 02 and 11 follow it. | Open |
| UX-ADM-15 | Minor | Screens 2, 3, 4 | "Add user" links to the Edit user screen and "Add team" goes nowhere. No create form is drawn for either: empty fields, title, which role is preselected, and no Deactivate or Delete button. | AC-03.1, AC-03.2 coverage; Nielsen: error prevention | Draw "Add user" and "Add team" states. For a new user, select no role by default and require an explicit choice, so nobody is made Admin by accident. | Open |
| UX-ADM-16 | Minor | Screens 2, 3, 4, 5 | Missing states. No success feedback after "Save changes", "Save team" or "Save SEV3". No save-failure (server or network error), loading, or empty state for Users and Teams. No live region for status messages. | Nielsen: visibility of system status; WCAG 4.1.3 | Draw a "Saved" status in a `role="status"` region, a server-error banner that keeps the entered values, a loading state, and empty states ("No teams yet. Add team"). | Open |
| UX-ADM-17 | Minor | Screens 2, 3, 5, 7, 8, 9 | Values contradict each other. (a) Audit log, 14:20 IST today: Jordan Lee "👁 Viewer → ⚒ Responder"; Screens 2, 3, 8 and 9 (same day) still show Jordan as Viewer, as does 04's design. (b) Audit log, 13:40 IST: SEV3 example saved as "Report export slow for one team"; the Screen 5 table still shows "Report export slow" while Screen 6 shows the new text. (c) Audit log, 15:10 IST: INC-2026-0041 approved SEV3 → SEV2; 02 and 03 show it as SEV3. (d) Screen 2 "Platform, Web (lead)" reads as lead of both; Screen 4 says Sam leads Web only. | Nielsen: consistency; mockup accuracy | Align the sample data: reverse the Jordan audit row (Responder → Viewer) or show Jordan as Responder everywhere; update the Screen 5 SEV3 example; align INC-2026-0041 across modules. Write "Web (lead), Platform". | Open |
| UX-ADM-18 | Minor | Screen 7 (P1) | Audit rows show "15:10 IST / 09:40 UTC" with no date, while the date range can span 90 days. The date range is one free-text field ("2026-12-22 – 2026-12-22") with no format hint. The Action filter offers "Role changed" and "Severity change requested" only, but the table shows "Severity change approved", "API token revoked" and "Severity level edited". No Apply button, result count or paging is shown. | AC-05.1, AC-05.5; WCAG 3.3.2, 4.1.3; Nielsen: error prevention | Show date and time per row ("22 Dec 2026, 15:10 IST"). Use two labelled date fields, "From" and "To", with the zone in the label. List every action type. Show "5 entries" in a `role="status"` region and paginate. | Open |
| UX-ADM-19 | Minor | Screen 4 | The Delete-team note is user-facing but reads "Delete rule not decided yet… is open (OP-5)". Internal decision status and an OP number would ship to Admins. The disabled button is not focusable, so its `aria-describedby` is never reached by Tab. | Nielsen: match with the real world; WCAG 4.1.2 | Treat the banner as a design placeholder only; final copy waits for OP-5 (T-ADM-014). Whatever the rule, state the reason in plain words next to the control, as visible text, not only via a disabled button's description. | Open |
| UX-ADM-20 | Minor | Screen 5 | An Admin can set SEV1 or SEV2 to "No page" or change cadence from a dropdown and save with no warning. A slip silences paging for the most severe incidents. | Nielsen: error prevention; incident stress | On saving a change to paging rule or cadence, show a confirmation that states the before and after ("SEV1 will no longer page anyone"). When the change applies to open incidents is a gap (§6, §7). | Open |
| UX-ADM-21 | Minor | Screens 2–8 (shell) | No sign-out control or user menu is drawn, though T-ADM-004 builds sign-out. Priya's avatar shows no role, while Jordan's (Screen 8) shows "👁 Viewer" and 06 shows "Priya Nair · Admin". | Nielsen: user control; consistency | Make the avatar a button that opens a menu with name, role and "Sign out". Show the role the same way for every user. | Open |
| UX-ADM-22 | Minor | Screen 8 | The 403 message "You don't have access to this page (403)" is a `<b>`, not a heading, and the page has no `<main>` or `<h1>`. Screen-reader users get no heading to jump to. | WCAG 1.3.1, 2.4.6 | Use `<main>` and an `<h1>` for the 403 message. Apply the same to every Admin page title (Screens 2–7 use `<h3>` as the page title). | Open |
| UX-ADM-23 | Minor | Screens 3, 4, 5, 7 | Only sign-in and the Users list are drawn at 360 px. Edit user (two-column grid), Teams (five-column table and form), Severity levels (seven-column table) and Audit log (five fields in one toolbar) have no mobile layout. | NFR-08 | Draw 360 px layouts: single-column forms, card lists for the tables, stacked filters. Confirm no horizontal page scroll. | Open |
| UX-ADM-24 | Suggestion | Screens 3, 4, 5 | "Cancel" on Edit user and Severity edit leaves without asking, even with unsaved changes. | Nielsen: user control and freedom | Ask before discarding changed fields. | Open |
| UX-ADM-25 | Suggestion | Screen 7 (P1) | Before/after values for template or definition edits can be long and will make rows very tall. | Nielsen: aesthetic and minimalist design | Truncate to two lines with a "Show full change" disclosure per row. | Open |
| UX-ADM-26 | Suggestion | Screen 3 | The info banner says a role change applies on the next request, but saving gives no summary of what the user gains or loses. Demoting an Admin removes their Admin console access at once. | Nielsen: visibility of system status; error prevention | On saving a role change, show the effect in the confirmation ("Jordan will be able to declare incidents"; "Priya will lose Admin access"). | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- **Search users by name or email** in Admin › Users. Useful at 1,000 users, but not in FR-ADM-03.
- **Protect against losing the last Admin.** Block deactivating or demoting the last active Admin, and an Admin deactivating themself. The Spec has no such rule.
- **When severity-definition edits take effect on open incidents.** For example, if SEV2's cadence changes from 60 to 45 minutes, does an open SEV2 incident change at once? Screen 5 should say so once decided.
- **Custom values for paging rule and update cadence.** AC-04.1 says levels are "configurable" but defines no values beyond the §7 defaults. Screen 5 offers only those.
- **Adding or removing severity levels** (for example a SEV5). The design shows editing only.
- **Bulk user actions** (import, bulk role change). Would help set up 1,000 users; not in FR-ADM-03.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 Can Viewers declare? (requirement.md PD-2) | Viewers have no "Declare incident" button (Screen 8). Role copy on Screen 3 says Viewer is read-only. | Follows the Spec's provisional reading (FR-ADM-02 wins). Not resolved here. |
| OP-2 Do Admins have Responder abilities? | Screen 3's Admin description does not say "includes Responder"; the annotation assumes yes. | Follows the Spec's assumption. Role copy must be updated once confirmed. |
| OP-3 SSO group mapping; first-time SSO user's role | No first-time screen and no group-mapping screen. | Not designed: blocked (T-ADM-005). |
| OP-4 Password rules and reset for the fallback | No "Forgot password" link, no rules shown; the wrong-credentials state has no recovery path. How an Admin-created user gets a first password is also unknown. | Not designed: blocked (T-ADM-007). |
| OP-5 Deleting a team that owns services or rotas | Screen 4 shows Delete disabled, with placeholder copy naming OP-5 (UX-ADM-19). | Not resolved. Waits for OP-5 (T-ADM-014 Blocked). |
| Gap (not numbered): reactivating a user | Screen 1 promises reactivation; no control exists (UX-ADM-06). | Confirm with the Spec owner that reactivation is part of "edit" in AC-03.1, then draw it. |
| Gap: effect of deactivation on a signed-in user | AC-02.5 covers role changes only. Whether deactivation ends active sessions at once is not stated, so the confirmation copy in UX-ADM-01 cannot be final. | Raise with the Spec owner. |
| Gap: default role for a user created by an Admin | OP-3 covers SSO first-time users only. Screen 3 draws no create state (UX-ADM-15). | Design requires an explicit choice; confirm with the Spec owner. |
| Gap: team lead rules | Screen 4's Lead dropdown does not say whether the lead must be a member, or what happens when the lead is deactivated. | Raise with the Spec owner. |
| Gap: "Business hours" paging rule | Screen 5 does not say whose business hours (team, rota or user time zone). | Raise with the Spec owner; add a hint on Screen 5 once decided. |
| Gap: session length on mobile | How long an on-call engineer stays signed in on a phone is not specified; it decides how often the sign-in step (Screen 9) is hit. | Raise with the Spec owner. |
| PD-3 audit writes are P1 | Screens 3 and 5 mark changes "Audited P1". In MVP these changes leave no audit trail. | No UI change; MVP screens must not claim changes are audited. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-ADM-023 | UX-ADM-02, UX-ADM-05) and resolve the Open ones (UX-ADM-01, UX-ADM-03, UX-ADM-04, UX-ADM-08 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-ADM-033 | UX-ADM-06, UX-ADM-07 | Re-map to the IDs in §5 of this review, by phase. |
| `Plan.md` | UX-ADM-08 | Check each reference against §5 of this review; update or remove it. |
