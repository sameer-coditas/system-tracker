# Module 10 — Dashboards, Search & Reporting — UX Review

| Field | Value |
|---|---|
| Module | `10-dashboards-reporting` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation design review** of `design.html` against `Spec.md`. It must be repeated on the built UI before each phase is marked done: task T-RPT-012 (P0 screens 1, 2 and 5) and task T-RPT-025 (P1 screens 3 and 4). Those tasks list finding IDs from an earlier draft. Map them to the IDs below when the tasks are next updated.

## 1. Scope and method

Screens reviewed in `design.html`:

- Screen 1 — Home dashboard (Alex Chen, Responder), with the Admin variant card (Priya Nair).
- Screen 2 — Incident list, filters and search, with the no-results state.
- Screen 3 — Reports (P1), Mei Tanaka.
- Screen 4 — CSV export dialog (P1).
- Screen 5 — Mobile home dashboard (360 px) and Viewer home (Jordan Lee).

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA, checked against the markup and CSS: contrast computed from the CSS colours, labels and accessible names, keyboard focus, roles and ARIA, table semantics, text alternatives for charts, live regions. Touch targets of 44 px on mobile, following the sibling modules (01, 02, 05, 06, 08 use `min-height:44px`).
- NFR-08: core flows (declare, update, add action, add note) in ≤ 3 clicks; usable on mobile for on-call.
- NFR-09: severity and status never shown by colour alone.
- Consistency with the shared tokens and with sibling modules (04, 08, 01, 11).
- Clarity under incident stress: scanning speed of the home dashboard, metric definitions, time ranges and zones, empty / loading / error / permission states.
- Internal data consistency of the mockup and coverage of every Spec AC that has a UI.

Contrast results (all pass AA): muted text #555E6C on white 6.55:1, on #F6F7F9 6.11:1, on #E3EEFD 5.59:1; severity badges SEV1 7.86, SEV2 7.42, SEV3 7.05, SEV4 8.35; status chip 8.35; "Major Outage" white on #B42318 6.57; "Degraded" 7.42; P1 tag 7.96; primary button and links 6.62 (6.17 on #F6F7F9); chart bars #2952CC on white 6.62 (non-text, needs 3:1); input border #8C95A3 3.02 (just passes 3:1). Card borders (#DDE1E7, 1.31:1) do not carry meaning, so they are not a failure.

## 2. Summary

The home dashboard is scannable. It states its sort order, puts SEV1 first, and carries glyph + text on every severity, status, service status and overdue badge, so NFR-09 holds everywhere. Contrast passes throughout. "Declare incident" is one click on desktop and mobile. The main risks are missing states. The active list has no empty, loading or error state, so a failed load could look like "all clear". The "Live" label has no disconnected state. MTTA/MTTR show no definition or sample size, and the stated sample contradicts the drawn data. Mobile buttons are about 33 px tall, below the 44 px target. Several mockup values conflict with each other or with sibling modules. Verdict: **ready for implementation once the four Major findings are designed**. The Minor findings can be fixed during the UI tasks.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 4 | 4 | 0 |
| Minor | 14 | 14 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **21** | **21** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 active incidents, severity then age | Screen 1 (caption), Screen 5 | Covered. Sort direction is provisional (OP-1). |
| AC-01.2 row fields incl. "Update overdue" | Screen 1, Screen 5 | Covered |
| AC-01.3 My roles, with the role | Screen 1, Screen 5 (incl. Viewer empty state) | Partly: on mobile the entry is not a link and drops title and severity (UX-RPT-06) |
| AC-01.4 My open action items, link to 08 | Screen 1, Screen 5 | Partly: statuses and sample items disagree with 08 (UX-RPT-07); no table headers (UX-RPT-08) |
| AC-01.5 live ≤ 2 s; new incident appears for all with access | Screen 1 ("● Live"), Admin variant card | Partly: no disconnected state (UX-RPT-02); arrivals not announced (UX-RPT-05) |
| AC-01.6 "Declare incident" entry point | Screen 1, Screen 5 | Covered (mobile target size: UX-RPT-04) |
| AC-02.1 filters, combined | Screen 2 | Partly: Team blocked (OP-5); Date range blocked (gap G-1); remove-chip control not operable (UX-RPT-09) |
| AC-02.2 full-text search | Screen 2 | Partly: no submit control or announced result count (UX-RPT-09) |
| AC-02.3 hidden entries not searchable by non-Admins | Screen 2 annotation only | Covered (server rule, no UI) |
| AC-02.4 retained incidents only | Screen 2 banner | Covered |
| AC-03.1 counts by severity, service, team over time | Screen 3 | Partly: totals only (OP-4); by team pending (OP-5); totals vs breakdown unclear (UX-RPT-12) |
| AC-03.2 MTTA / MTTR trends | Screen 3 | Partly: single values, no trend (OP-4); no definition or sample size, data conflict (UX-RPT-03) |
| AC-03.3 root cause breakdown | Screen 3 | Partly: incidents without a category are not shown (UX-RPT-12) |
| AC-03.4 follow-up completion rate | Screen 3 | Partly: "—", formula pending (gap G-2) |
| AC-03.5 scope stated on screen | Screen 3 banner | Partly: no absolute dates or "as of" time (UX-RPT-13) |
| AC-04.1 CSV export of list (current filters) and each report | Screen 2, Screen 3, Screen 4 | Covered |
| AC-04.2 exports respect private visibility | Screen 4 | Covered |
| AC-04.3 retention notice on export | Screen 4 | Covered |
| BR-3 times in user's zone, zone shown | Screen 1 (IST) | Partly: Screen 2 "Declared" has no time or zone (UX-RPT-11) |
| §3 Viewer access | Screen 5 (Viewer home), Screen 2 note | Partly: home and list covered; reports and export pending OP-3 |
| §3 private incidents only for invited members and Admins | Screen 1 Admin card, Screen 2 note, Screen 4 | Covered |
| T-RPT-009 empty states / missing states | Screen 1, 2, 3 | Partly: Screen 1 has no empty, loading or error state (UX-RPT-01); Screens 2 and 3 have no loading or error state (UX-RPT-14) |

## 4. Click-count check

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Declare an incident (desktop) | Home → "Declare incident" | 1 (+ form in 04) | Pass |
| Declare an incident (mobile) | Home → "＋ Declare" | 1 | Pass (target too small: UX-RPT-04) |
| Post an update on my incident | Home → My roles link → update action (07) → Publish | 3 | Pass (depends on 07 design) |
| Add an action item | Home → incident row → Add action (08) → Save | 3 | Pass (depends on 08 design) |
| Add a note | Home → incident row → type → Add note (05) | 2 | Pass |
| Mobile: open the incident I command | Home → tap card | 1 | Pass via the card; the My roles entry is not tappable (UX-RPT-06) |
| Open my action items in full | Home → "View all my action items" | 1 | Pass |
| Find an incident by text | Incidents → type → Enter | 2 (+ typing) | Pass |
| Filter list by severity | Incidents → Severity select → option | 3 | Pass (not an NFR-08 core flow) |
| Export the filtered list | (after filtering) Export CSV → Download CSV | 2 | Pass (not a core flow) |
| Export one report | Reports → Export CSV → Download CSV | 3 | Pass |
| Mobile: open Incidents or Reports | ☰ → item | 2 | Not drawn: mobile menu contents not designed |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-RPT-01 | Major | Screen 1, Screen 5 | The "Active incidents" table has no empty, loading or error state. If the query fails or is slow, an empty table looks the same as "no active incidents". During an outage a user could read that as "all clear". T-RPT-009 asks for empty states, but none is drawn for this table. | Nielsen 1, 9; AC-01.1; T-RPT-009 | Draw three states. Empty: "✓ No active incidents" with the time checked. Loading: a skeleton with "Loading active incidents…". Error: an error banner (icon + text) "Couldn't load active incidents. Retry" with a Retry button, keeping the last data marked as stale. | Open |
| UX-RPT-02 | Major | Screen 1, Screen 5 | "● Live — updates without refresh" has no counterpart for a lost connection, and no "last updated" time. A user cannot tell when the dashboard stops updating. | Nielsen 1; AC-01.5, NFR-03 | When the live channel drops, replace "Live" with a warning banner (icon + text, `role="status"`): "Live updates paused, reconnecting. Last update 15:48 IST." Refresh the list on reconnect. Use the shared warn banner from 02/07. | Open |
| UX-RPT-03 | Major | Screen 3 | MTTA "4 min" and MTTR "2 h 37 min" show no definition and no sample size. Annotation 3 says the values come from INC-2026-0038 only. But Screen 2 shows INC-2026-0031 as Closed, so it was resolved and should count towards MTTR. The help text "Resolved incidents with the metric only" would also drop active incidents that already have a time to acknowledge (0041, 0042) from MTTA. A lead reading one incident's values as a trend may draw wrong conclusions. | Nielsen 1, 2; AC-03.2; FR-DOC-06 | Under each value show the definition ("mean time from declared to acknowledged") and "based on N incidents". Show "Not enough data" when N = 0. Make the sample match the drawn incidents. Take the formula from 05 (see §7). | Open |
| UX-RPT-04 | Major | Screen 5 (mobile) | Touch targets are below 44 px. `.btn` gives ≈ 33 px height (13 px × 1.45 line-height + 12 px padding + 2 px border) for "＋ Declare" and "☰". The bell is a ≈ 23 px span. "View all →" is an inline text link about 20 px tall. On-call users tap these under stress on a phone. | NFR-08; sibling convention (`min-height:44px` in 01, 02, 05, 06, 08) | Set `min-height:44px` (and min width 44 px) on mobile header buttons, the bell and "View all". Make "View all my action items" a full-width row, as module 08 does. | Open |
| UX-RPT-05 | Minor | Screen 1 | A newly declared incident (US-1) or a re-sort arrives without any announcement. There is no `aria-live` region, so screen-reader users do not learn that a new SEV1 appeared. | WCAG 4.1.3; AC-01.5 | Add a polite live region that announces "New SEV1 incident INC-… declared" and status or severity changes. Do not move focus. | Open |
| UX-RPT-06 | Minor | Screen 5 (mobile) | On mobile, "My roles" is plain text ("INC-2026-0042 · Incident Commander"). It is not a link and has no title or severity, while desktop shows a link, the title and the SEV1 badge. Action items on mobile also drop the incident key. | Nielsen 4, 7; AC-01.3; NFR-08 | Render My roles and action items as tappable rows (≥ 44 px) with key, title, severity and role, matching desktop. | Open |
| UX-RPT-07 | Minor | Screen 1, Screen 5 | The action-item statuses and sample data disagree with module 08. 10 uses "◔ In Progress", and 08 uses "▶ In Progress". In 08, "Roll back payments-gateway config to v41" belongs to Mei Tanaka, while Alex's own item "Fail over card processing to secondary provider" (○ Open, ⏰ Overdue) is missing from Alex's home here. Home shows no due time or overdue mark, which 08 does show. | Consistency; NFR-09; AC-01.4 | Reuse 08's status chips and overdue badge. Align the sample items and owners with 08. Show the due time with zone, and "⏰ Overdue" when applicable. | Open |
| UX-RPT-08 | Minor | Screen 1 | The "My open action items" table has no header row or caption, so the status column is unlabelled for screen readers. Item titles are plain text. The only way into 08 is "View all". | WCAG 1.3.1; Nielsen 7 | Add `<th scope="col">` headers (Action, Status) or use a list. Link each title to the item in 08. | Open |
| UX-RPT-09 | Minor | Screen 2 | The filter chip "Severity: SEV2 ✕" is a `<span>`. The ✕ is not a button and has no accessible name, so the filter cannot be removed by keyboard from the chip. The count "2 incidents" is not in a status region, so result changes are not announced. The search field has no submit button, so it is unclear whether search runs as you type or on Enter. | WCAG 2.1.1, 4.1.2, 4.1.3; Nielsen 1, 6 | Make each chip's ✕ a `<button aria-label="Remove filter Severity: SEV2">`. Wrap the count in `role="status"`. Add a labelled "Search" button and support Enter. | Open |
| UX-RPT-10 | Minor | Screen 2 | Row INC-2026-0031 shows IC "—" and Declared "—". Every incident gets an IC and a declared time at creation (US-1), and module 11 shows 0031 closed on 01 Dec 2026. A dash reads as missing data. | Data consistency; Nielsen 2 | Fill in a real IC and declared date for 0031. Decide and draw what shows if an IC is ever unassigned. | Open |
| UX-RPT-11 | Minor | Screen 2 | "Declared" shows a date only ("19 Dec 2026") with no time and no zone. Near midnight the date differs between zones. The default sort order of the list is not stated, and the column headers are not sortable. | BR-3, FR-DOC-05; Nielsen 1 | Show date + time + zone (for example "19 Dec 2026, 14:23 IST"). Add a caption with the sort order, as Screen 1 does (default order is a Spec gap, see §7). | Open |
| UX-RPT-12 | Minor | Screen 3 | No total is shown. "Incidents by severity" adds up to 4, while "Incidents by service" adds up to 5, because 0042 affects two services, and nothing says so. "Root cause breakdown" covers 2 of the 4 incidents and does not show how many have no category yet. Two leads comparing cards may think a number is wrong. | Nielsen 2; AC-03.1, AC-03.3 | Show "4 incidents in scope" above the cards. Add "An incident can affect several services" under the service table. Add a row "No category yet (no published postmortem): 2". | Open |
| UX-RPT-13 | Minor | Screen 3 | The scope banner says "closed in the last 90 days" but gives no dates and no "as of" time. Counts also differ between users, because private incidents count only for invited members and Admins, and the screen does not say so. | Nielsen 1; AC-03.5; BR-3; §3 | Add "Closed since 23 Sep 2026 · as of 22 Dec 2026 15:50 IST" and "Counts include only incidents you can see". | Open |
| UX-RPT-14 | Minor | Screen 2, Screen 3 | Screen 2 has a no-results state, but neither screen has a loading or error state. Examples: the search index is unavailable, or a report fails. Reports have no empty state for "no incidents in scope". | Nielsen 9; T-RPT-010, T-RPT-024 | Draw an error banner with Retry for list, search and each report card. Add an empty state per report ("No incidents in the last 90 days"). Keep the export disabled while there is no data. | Open |
| UX-RPT-15 | Minor | Screen 2, Screen 3 | Undecided controls (Team, Date range, Time bucket) are drawn disabled with the value "Pending". Design tags sit inside `<label>` ("OP-5", "gap", "P1"), so the accessible names become "Team OP-5" and "Date range gap". | Nielsen 8; WCAG 1.3.1, 2.5.3 | In the built UI, leave out a control until its rule is decided (OP-4, OP-5, gap G-1). Keep design tags outside the label element. | Open |
| UX-RPT-16 | Minor | Screen 4 | The export dialog has `role="dialog"` but no `aria-modal="true"`, no close (✕) control, and no stated focus rules (initial focus, Esc, focus return to "Export CSV"). | WCAG 2.1.2, 2.4.3; Nielsen 3 | Add `aria-modal="true"` and a labelled close button. Specify that focus goes to the heading or Download, that Esc cancels, and that focus returns to the trigger. | Open |
| UX-RPT-17 | Minor | Screens 1–3, 5 | The notifications bell is a `<span>` with `aria-label`. It is not focusable, and `aria-label` on a generic element is not reliably announced. For the same user (Alex), Screen 1 shows 3 unread and Screen 2 shows none. The avatar is not a control. Module 08 draws the bell as a `<button>`. | WCAG 2.1.1, 4.1.2; consistency | Use the shared header from 02/08: bell as `<button aria-label="Notifications, 3 unread">` with a consistent count, and the avatar as an account menu button. | Open |
| UX-RPT-18 | Minor | Screen 1, Screen 5 | INC-2026-0041 is shown as SEV3 at 15:50 IST. Module 01's audit log shows "Severity change approved SEV3 → SEV2" for 0041 at 15:10 IST, and module 04 shows a SEV3 → SEV1 request at 15:12. Severity drives the home sort order, so the sample data must agree. | Data consistency (cross-module) | Agree one sample history for 0041 across 01, 04 and 10, and show the resulting severity here. | Open |
| UX-RPT-19 | Suggestion | Screen 1, Screen 5 | "● Live" uses the same ● glyph as the SEV3 badge ("● SEV3"). The desktop heading "Active incidents" has no count, while mobile shows "Active incidents (2)". | Nielsen 4 | Use a distinct marker or plain text for Live. Show the count in both layouts. | Open |
| UX-RPT-20 | Suggestion | Screen 2 | The result table and the "No incidents match these filters" state are drawn together without a label saying they are alternative states. The retention banner sits below the results, while Reports put the same notice at the top. | Nielsen 4; mockup clarity | Label the empty state "Alternative state: no results". Place the retention notice above the results, as on Screen 3. | Open |
| UX-RPT-21 | Suggestion | Screen 1 | The UTC time is only in a `title` tooltip, and only on the first row's Age cell. Tooltips from `title` cannot be reached by keyboard or touch. | WCAG 1.4.13, 2.1.1 (best practice); FR-DOC-05 | Local time with zone is already visible, so this is optional. If UTC matters, show it as secondary text or in an accessible tooltip on every row. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- Show "next update due" on each home row. US-2 puts it on the incident page, but AC-01.2 lists only the overdue badge.
- A "Recently resolved" panel on Home. BR-1 and OP-2 exclude Resolved from "active", and a separate panel would be a new feature.
- A "my services / my teams" scope toggle on Home or the list. Not in FR-RPT-01 or FR-RPT-02.
- Saved filters and saved searches. Not in FR-RPT-02.
- Showing the matched snippet (for example the timeline entry that matched) in search results. FR-RPT-02 asks only for search over those fields.
- Trends beyond retention. Ruled out by NFR-07 and requirement.md §2.2.
- Success-metric widgets from requirement.md §13. The Spec's source line cites §13, but no FR or AC asks for them.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 "then age" direction | Order of same-severity rows on Home | Oldest first, stated in a caption (Screen 1) and on mobile. Provisional. |
| OP-2 Resolved as active | Whether Resolved incidents appear on Home | Excluded, stated in the Screen 1 caption. Provisional. |
| OP-3 Viewer reports / CSV | Whether Viewers see the Reports nav item and Export | Reports nav hidden for Jordan (Screen 5). Screen 2 Export CSV shown to all; Viewer state of that button not drawn. |
| OP-4 time buckets | "Over time" counts and MTTA/MTTR trends cannot be drawn | Time bucket select disabled; totals and single values only. See UX-RPT-15. |
| OP-5 meaning of "team" | Team filter and "Incidents by team" card | Disabled filter; placeholder card. See UX-RPT-15. |
| Gap G-1 date-range field | Which date the Date range filter applies to (declared, resolved, closed) | Disabled filter. |
| Gap G-2 completion-rate formula | Follow-up completion rate value | Shows "—" with a note. |
| Gap (unnumbered): MTTA/MTTR formula | Definition shown on screen; whether active incidents count towards MTTA; mean or median | Not decided in this Spec; depends on 05's metric formulas (05 OP-1). Blocks the fix for UX-RPT-03. |
| Gap (unnumbered): severity used in reports | Whether a severity change (as on 0041) counts at initial, current or highest severity | Not designed. Needs a rule in the Spec. |
| Gap (unnumbered): Cancelled incidents | Whether Cancelled incidents appear in list defaults and in report counts | Not designed. The Status filter defaults to "Any". |
| Gap (unnumbered): root cause for incidents without a postmortem | How SEV3/SEV4 incidents with no postmortem, or with an unpublished one, show in the breakdown | Not designed. See UX-RPT-12. |
| Gap (unnumbered): default list sort and search behaviour | Default order of Screen 2; search on Enter or as you type | Not specified. See UX-RPT-09 and UX-RPT-11. |
| Gap (unnumbered): Viewer "My roles" / "My open action items" | Viewers are read-only (FR-ADM-02), so these panels may always be empty. The "My actions" nav item is still shown to Jordan. | Drawn with empty states (Screen 5). Needs a decision on whether to show them to Viewers. |
| PD-4 day 83 vs 90 (requirement.md) | Screens 2, 3 and 4 say "closed in the last 90 days" and "deleted 90 days after closure". Live data is purged at day 83, so the real coverage is shorter. | Text follows FR-RPT-03 wording. Align the text once PD-4 is decided. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-RPT-012 | UX-RPT-01, UX-RPT-02, UX-RPT-04, UX-RPT-06 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-RPT-025 | UX-RPT-03, UX-RPT-05, UX-RPT-07 | Re-map to the IDs in §5 of this review, by phase. |
