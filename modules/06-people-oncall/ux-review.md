# Module 06 — People, Roles & On-call — UX Review

| Field | Value |
|---|---|
| Module | `06-people-oncall` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**This is a pre-implementation review** of `design.html` (Design v1.0) against `Spec.md`. It must be repeated on the built UI: the UI tasks are T-PPL-014, T-PPL-015, T-PPL-016 (MVP) and T-PPL-028 (v1); findings are applied in T-PPL-017 and T-PPL-029; the review is repeated in T-PPL-018 and T-PPL-030. Note: T-PPL-017 and T-PPL-029 list finding IDs from an earlier draft. The IDs below replace them, so those two tasks must be re-pointed.

## 1. Scope and method

Reviewed, all in `design.html`:

- Screen 1 — Incident page: people, paging and war room (IC, desktop)
- Screen 2 — Assign or reassign a role (IC replace, validation error, 403)
- Screen 3 — Page a team or person from the incident
- Screen 4 — Who's on call now and my upcoming shifts
- Screen 5 — Manage a rota and overrides (Admin) and read-only state
- Screen 6 — Viewer on the incident page; private incident 403
- Screen 7 — Paged on mobile (360 px): acknowledge and on-call now

Criteria:

- Nielsen's 10 usability heuristics.
- WCAG 2.1 AA: contrast computed from the CSS colours, labels, fieldset/legend, accessible names, keyboard focus, role/ARIA use, error identification, live regions, 44 px touch targets on mobile.
- NFR-08 (core flows in ≤ 3 clicks; mobile use for on-call) and NFR-09 (not colour alone).
- Consistency with the shared tokens and with sibling modules (01 Admin console, 04 incident header, 05 incident tabs).
- Use under incident stress: speed, clarity, error prevention, missing states.
- Internal data consistency of the mockup (names, times, weekdays, computed values).
- Coverage of every Spec AC that has a UI.

Contrast results: all text and badge pairs pass AA. Lowest values: muted `#555E6C` on `#E3EEFD` 5.6:1, `.ok` `#1E6B3A` on `#E3F4E8` 5.7:1, field border `#8A93A3` on white 3.1:1 (non-text, passes 3:1). White on `#2952CC` (primary button, "Just joined", "Now") is 6.6:1. Weekdays and the IST/UTC conversion (14:44 IST = 09:14 UTC) are correct.

## 2. Summary

The design covers most ACs and gets several things right: the page dialog says who will be paged before sending, the IC replace dialog states the consequence before confirming, roles carry glyph plus text, form errors are linked with `aria-describedby`, and the mobile Acknowledge button is 48 px. The main problems are in the rota and on the incident page. The on-call views ignore the override they draw, so they state the wrong "until" time for Mei. The rota screen cannot add or remove members, and overrides cannot be edited or removed. The IC can leave the incident with one unguarded link, which would break BR-1. Pickers are free text, and the incident tabs cannot be reached by keyboard. Several states that matter under stress (escalated page, failed delivery, after acknowledge, no war-room link, Responder view) are not drawn.

Verdict: **not ready for the UI tasks until the six Major findings are fixed in the design.** The Minor findings can be applied during T-PPL-014 to T-PPL-016 and T-PPL-028.

| Severity | Count | Open | Fixed in design |
|---|---|---|---|
| Critical | 0 | 0 | 0 |
| Major | 6 | 6 | 0 |
| Minor | 18 | 18 | 0 |
| Suggestion | 3 | 3 | 0 |
| **Total** | **27** | **27** | **0** |

## 3. Requirement coverage

| FR / AC with UI | design.html screen | Coverage |
|---|---|---|
| AC-01.1 declarer is IC | Screen 1 (Alex Chen IC since 14:44, the declaration time) | Covered |
| AC-01.2 reassign IC | Screen 1 "Reassign IC", Screen 2 | Covered |
| AC-01.3 assignment recorded, timeline entry | Timeline is module 05; no UI here | Not applicable |
| AC-02.1 four roles | Screen 2 radio group | Covered |
| AC-02.2 one IC, replaced in one step | Screen 2 info banner, "Make Ravi IC" | Partly — "Leave incident" lets the IC leave with no IC left (UX-PPL-01) |
| AC-02.3 assigned user notified | Screen 2 "Ravi will be notified." | Covered |
| AC-03.1 join as responder | Screen 1 (result only: "Just joined") | Partly — no "Join as responder" control on any screen (UX-PPL-11) |
| AC-03.2 follow as observer; private 403 | Screen 6 | Partly — following state and stop-following not drawn (UX-PPL-12) |
| AC-03.3 joining or leaving | Screen 1 "Leave incident" | Partly — no guard for the IC (UX-PPL-01); join not drawn (UX-PPL-11) |
| AC-04.1 page a team or a person | Screen 1 "Page…", Screen 3 | Partly — "A person" branch not drawn; free-text pickers (UX-PPL-04) |
| AC-04.2 channels in-app, email, Slack DM (P1) | Screen 1, Screen 3 | Covered |
| AC-04.3 page and ack on timeline | Module 05 | Not applicable |
| AC-05.1 auto-page owning team | Screen 1 Pages panel, Screen 7 | Covered (SEV3 business hours not designed, OP-3) |
| AC-05.2 page within 30 s | No UI | Not applicable |
| AC-05.3 first ack sets acknowledged at | Screen 1 "✓ Ack 14:46 IST", Screen 7 | Partly — state after acknowledging not drawn (UX-PPL-13) |
| AC-06.1 rota fields | Screen 5 | Partly — no add/remove member (UX-PPL-05); free-text fields (UX-PPL-15) |
| AC-06.2 overrides with reason | Screen 5 | Partly — no edit or remove (UX-PPL-06) |
| AC-06.3 computed primary/secondary with overrides | Screen 3, Screen 4, Screen 5, Screen 7 | Partly — "until" ignores the drawn override (UX-PPL-02) |
| AC-06.4 handoff in rota's zone | Screen 4 footnote, Screen 5 | Partly — rota zone never shown to viewers (UX-PPL-16) |
| AC-06.5 / BR-3 rota is the only source | Screen 4 "Source: System Tracker rotas" | Covered |
| AC-07.1 who's on call now | Screen 4, Screen 7 | Partly — wrong "until" for Payments (UX-PPL-02) |
| AC-07.2 my upcoming shifts | Screen 4 | Partly — empty state not drawn (UX-PPL-13) |
| AC-08.1 escalation (P1) | Screen 1, Screen 3, Screen 7 | Partly — escalated state not drawn; redundant targets (UX-PPL-09, UX-PPL-13) |
| AC-08.2 ack stops escalation (P1) | Screen 7 | Partly — after-ack state not drawn (UX-PPL-13) |
| AC-08.3 steps on timeline (P1) | Module 05 | Not applicable |
| AC-08.4 channels only (P1) | Screen 1 "No SMS or phone." | Covered |
| AC-09.1 who's here with role | Screen 1, Screen 6 | Partly — Screen 6 list differs from Screen 1 (UX-PPL-12); missing on mobile (UX-PPL-24) |
| AC-09.2 live within 2 s | Screen 1 "live", "Just joined" | Covered visually; not announced to screen readers (UX-PPL-20) |
| AC-10.1 attach a video call URL (P1) | Screen 1 "Edit link" | Partly — no add/edit form, no empty state (UX-PPL-10) |
| AC-10.2 shown prominently (P1) | Screen 1, Screen 6, Screen 7 | Covered (differs from module 04 header, UX-PPL-23) |
| Spec §3 permissions | Screen 2 403, Screen 5 read-only, Screen 6 Viewer | Partly — Responder (non-IC) view not drawn (UX-PPL-07); read-only rota shown as banner only (UX-PPL-17) |
| NFR-08 mobile on-call | Screen 7 | Partly — no join, no who's here on mobile (UX-PPL-11, UX-PPL-24) |
| NFR-11 degraded mode | Screen 1 banner | Covered |

## 4. Click-count check

Counted from the incident page (default tab assumed to be Overview) unless stated. Typing is not counted. NFR-08's listed core flows (declare, update, add action, add note) belong to modules 04, 07, 08 and 05; the flows below are this module's main tasks.

| Flow | Path | Clicks | Result |
|---|---|---|---|
| Acknowledge a page (mobile) | Notification → "✓ Acknowledge" | 2 | Pass |
| Join the war room from the page (mobile) | "🎥 Join war room" on the paged screen | 1 | Pass |
| Page a team (IC) | People tab → "📣 Page…" → "📣 Send page" | 3 (+ typing the team, UX-PPL-04) | Pass at the limit; see UX-PPL-25 |
| Page a person (IC) | People tab → "Page…" → "A person" → "Send page" | 4 (+ typing) | Above 3; see UX-PPL-25 |
| Reassign IC | People tab → "Reassign IC" → "Make … IC" | 3 (+ typing the person) | Pass |
| Assign a role to a new joiner | People tab → "Assign role" (row) → role radio → confirm | 4 | Above 3; acceptable, not a core flow |
| Join as responder | Not drawn | — | Cannot check (UX-PPL-11) |
| Follow (Viewer) | "👁 Follow" | 1 | Pass |
| See who's on call now | "On-call" nav | 1 | Pass |
| Add an override (Admin, from Home) | Admin → On-call rotas → Payments → "+ Add override" → "Add override" | 5 | Above 3; no entry from the On-call page (UX-PPL-14) |

## 5. Findings

| ID | Severity | Screen | Finding | Heuristic or requirement | Recommendation | Status |
|---|---|---|---|---|---|---|
| UX-PPL-01 | Major | Screen 1 | The IC sees "You are a participant as Incident Commander. Leave incident" as a bare text link with no confirmation and no guard. One click would leave a SEV1 with no IC. | BR-1, AC-02.2; Nielsen: error prevention | When the current IC clicks "Leave incident", open a dialog that requires choosing a new IC first (reuse Screen 2). Do not offer a plain leave for the IC. Raise the rule itself in §7. | Open |
| UX-PPL-02 | Major | Screen 4, Screen 7, Screen 5 | Screen 5 draws an override: Lin Park replaces Mei Tanaka Thu 24 Dec 00:00 – Sat 26 Dec 00:00 IST. Yet Screen 4 and Screen 7 show "① Mei Tanaka … until Mon 28 Dec 09:00 IST", and Screen 5 says "This week: ① Mei Tanaka primary" with no mention of the override. Screen 4 also has one "Until" column for both primary and secondary, which cannot be right when an override changes only one. The page dialog depends on the same calculation. | AC-06.3, AC-07.1; Nielsen: visibility of system status; data consistency | Give primary and secondary their own end time ("Mei Tanaka until Thu 24 Dec 00:00 IST, then Lin Park (override)"). Show an "override" marker (glyph + text) when the current person comes from an override. Make the Screen 5 preview list the overrides inside the period. | Open |
| UX-PPL-03 | Major | Screen 1 | Tabs use `role="tablist"`, but only "People" has `role="tab"`. Overview, Timeline, Updates and Actions are plain `<span>`s: not focusable, no role, no `aria-controls`, no tabpanel. Keyboard users cannot reach the People tab, where "Page…" and "Assign role" live. Module 05 copies the same markup. | WCAG 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Use focusable tab elements (`button role="tab"`, roving tabindex, arrow keys) with `aria-selected` on all tabs and a `role="tabpanel"`, or plain links with `aria-current`. Fix it in the shared incident-page shell so 04 and 05 match. | Open |
| UX-PPL-04 | Major | Screen 2, Screen 3, Screen 5 | Person, team, Cover and Replaces are plain text inputs ("Ravi Kumar", "Platform", "Alex Chen", "Mei Tanaka"). Under stress, typing an exact name is slow and error-prone. Nothing stops a name that is not a user, or a "Replaces" user who is not on the rota. The "A person" branch of Screen 3 is not drawn at all. | Nielsen: recognition rather than recall, error prevention; AC-04.1, AC-06.2 | Use a searchable combobox (WAI-ARIA combobox pattern) of users or teams. For teams, show the current primary next to each name. Limit "Replaces" to members of this rota. Draw the "A person" state. | Open |
| UX-PPL-05 | Major | Screen 5 | "Members, in order" has only ↓/↑ buttons for Mei Tanaka and Alex Chen. There is no way to add or remove a member, so a rota cannot be built for the Web team ("No rota set up") or changed when someone leaves. | AC-06.1; Nielsen: user control and freedom | Add an "Add member" picker and a "Remove" button per member, each with a name in its accessible label ("Remove Alex Chen"). Show which positions give primary and secondary next to the list. | Open |
| UX-PPL-06 | Major | Screen 5 | The Overrides table has no edit or remove action. If leave is cancelled or the wrong person was entered, the wrong engineer gets paged and the Admin cannot correct it. T-PPL-004 plans "add/remove override", but the UI does not have it. | AC-06.2; Nielsen: user control and freedom, error recovery | Add "Edit" and "Remove" per override row, with named labels ("Remove override Lin Park for Mei Tanaka"). Confirm removal and show who will be on call after it. | Open |
| UX-PPL-07 | Minor | Screen 2, Screen 1 | The 403 banner "Only the Incident Commander or an Admin can assign roles" is "shown to Mei Tanaka (SME) if a role change is attempted". That implies a Responder sees the Assign/Change/Page controls and only learns on submit. No Responder (non-IC participant) view of Screen 1 is drawn, so it is unclear which controls they see (Spec §3: Responders cannot assign or page, but may edit the war-room link per OP-5). | Spec §3; Nielsen: error prevention | Draw the Responder view of Screen 1. Hide "+ Assign role", "Change", "Reassign IC" and "Page…" for users without the right. Keep the 403 banner only as a fallback for stale pages. | Open |
| UX-PPL-08 | Minor | Screen 1 | Ravi Kumar is listed "● Responder · Just joined", but the Pages panel shows his Platform page "⏳ Awaiting ack" and escalating to Sam Ortiz at 15:07. An IC under stress may read "joined" as "has it" while escalation still runs. | Nielsen: visibility of system status, consistency; data consistency | Show the page state next to the person in Who's here ("Paged 15:02 · not acknowledged"). Whether joining acknowledges a page is not in the Spec (§7); do not assume it. | Open |
| UX-PPL-09 | Minor | Screen 3, Screen 1, Screen 7 | The escalation preview reads "escalates to Sam Ortiz (secondary), then team lead Ravi Kumar", while Ravi is the primary being paged. On Screen 1, Platform escalates to Sam Ortiz, who is already Comms Lead on the incident. On Screen 7, Mei's page escalates to Alex Chen, who is the IC. On Screen 4, both team leads (Mei, Ravi) are also their team's primary. | AC-08.1; Nielsen: visibility of system status, match with real world | Show the path as computed, but mark a repeated or already-present target ("Ravi Kumar — same as primary", "Sam Ortiz — already on this incident"). The behaviour is a Spec gap (§7); do not design around it. | Open |
| UX-PPL-10 | Minor | Screen 1 | The war-room area shows only a filled link plus "Edit link". There is no empty state ("No war-room link yet — Add link"), no add/edit form, and no invalid-URL error (TC-PPL-059/060). | AC-10.1; missing state | Draw the empty state with an "Add war-room link" button, and the edit form with a labelled URL field, a linked error message and Save/Cancel. | Open |
| UX-PPL-11 | Minor | Screen 6, Screen 7 | No screen shows a "Join as responder" control. Screen 6 only says "joining as responder needs the Responder role". Screen 7, where the paged engineer lands, has Acknowledge and Join war room but no join. | AC-03.1, NFR-08 | Draw "Join as responder" next to "Follow" for Responders who are not participants, on desktop and on mobile (≥ 44 px). | Open |
| UX-PPL-12 | Minor | Screen 6 | Jordan Lee is shown "following" as Observer on Screen 1. On Screen 6 (same incident, same user) he still sees a "👁 Follow" button, and Who's here lists only 3 people (no Ravi Kumar, no Jordan) against "5 people" on Screen 1. The following state and a way to stop following are not drawn. | AC-03.2, AC-09.1; Nielsen: visibility of system status; data consistency | Make Screen 6 match Screen 1's list. Draw the followed state ("✓ Following" with "Stop following"). | Open |
| UX-PPL-13 | Minor | Screen 1, Screen 3, Screen 4, Screen 7 | Missing states. The legend defines "⇧ Escalated" but no page row uses it. There is no per-page delivery failure, even though the banner says email is failing. "Send page" has no sending or failed state. Screen 7 has no state after "Acknowledge" (who acked, escalation stopped). "My upcoming shifts" has no empty state. | AC-08.1, AC-08.2, AC-07.2, NFR-11; Nielsen: visibility of system status | Draw each state: escalated row ("⇧ Escalated to Sam Ortiz 15:07"), delivery status per channel, send error with retry, acknowledged confirmation on mobile, and "You have no upcoming shifts". | Open |
| UX-PPL-14 | Minor | Screen 5, Screen 4 | The Admin rota page (`/admin/rotas/payments`) highlights "On-call" in the main nav while "Admin" is not highlighted. Module 01 places "On-call rotas" in the Admin console and highlights "Admin". Screen 4 has no "Manage rota" entry for Admins, and the Web row says "Ask an Admin to create one" with no action, even for an Admin. | Consistency with module 01; Nielsen: consistency, user control | Highlight "Admin" on Screen 5 with a breadcrumb (Admin › On-call rotas › Payments). On Screen 4, show Admins a "Manage rota" link per team and "Create rota" in the Web row. | Open |
| UX-PPL-15 | Minor | Screen 5 | Rotation length ("1 week (default)"), start date, handoff time and rota time zone are free text. Time zone is the field already in error. Start date has no weekday shown. | AC-06.1; Nielsen: error prevention | Rotation length: number + unit (days/weeks) with 1 week preselected. Date and time pickers. Time zone: searchable list of IANA zones. Show the weekday next to the start date. | Open |
| UX-PPL-16 | Minor | Screen 4 | The footnote says "Handoffs follow each rota's own time zone; shown here in your zone (IST)", but no row shows the rota's zone or local handoff time. A user cannot check a handoff in the rota's terms. | AC-06.4; Nielsen: visibility of system status | Add the rota zone per team ("Handoff Mon 09:00 Asia/Kolkata"), keeping viewer-zone times in the table. | Open |
| UX-PPL-17 | Minor | Screen 5 | The read-only state is only an info banner. It does not show whether fields are disabled, whether "Save rota", "+ Add override" and the move buttons are hidden, or what Ravi actually sees. | Spec §3, OP-6; Nielsen: visibility of system status | Draw the read-only rota: values as text (not inputs), no edit buttons, banner on top. | Open |
| UX-PPL-18 | Minor | Screen 1 | Row buttons "Change", "Change" and "Assign role" repeat with no person in their accessible names; a screen-reader user hears "Change, button" twice. Labels are also inconsistent: "+ Assign role", "Assign role", "Change", "Reassign IC" all open the same dialog. | WCAG 2.4.6, 2.4.9 (advisory), 4.1.2; Nielsen: consistency | Name each button with the person ("Change role for Sam Ortiz"), visually or with `aria-label`. Use one verb set: "Assign role" for no role, "Change role" for a role, "Reassign IC" for the IC. | Open |
| UX-PPL-19 | Minor | Screen 7 | The mobile "☰" menu and "🔔" bell are `<span>`s with `aria-label`: not focusable, no button role, and no 44 px target (the bell is a 16 px glyph). The same bell markup is on desktop screens and in module 04. | WCAG 2.1.1, 4.1.2; 44 px mobile target (brief) | Make both `<button>`s with accessible names and a minimum 44 × 44 px hit area on mobile. Fix in the shared top bar. | Open |
| UX-PPL-20 | Minor | Screen 1, Screen 3 | The "live" Who's here list and the Pages panel have no live region, so "Just joined" or a new "✓ Ack" is not announced. The Screen 3 preview banner ("Will page Ravi Kumar…") changes with the team but is not a live region. The Pages table has no header row or caption. | WCAG 4.1.3 Status messages, 1.3.1 Info and relationships; AC-09.2 | Add a polite live region that announces joins, role changes and acknowledgements once (not the whole list). Make the preview `role="status"`. Give the Pages table headers (Target, Status) or render it as a list. | Open |
| UX-PPL-21 | Minor | Legend, Screen 1, Screen 4 | The "●" glyph means SEV3, the Responder role, "Just joined" and "Now". "◈" SME and "◆" SEV1 are also hard to tell apart at 12 px. Text is present, so this is not colour-only, but the glyph no longer carries a single meaning. | NFR-09; Nielsen: consistency | Keep "●" for SEV3 only (shared token). Give Responder its own glyph, and use a non-glyph style (e.g. "New", "Now" text only) for the transient marks. | Open |
| UX-PPL-22 | Minor | Screen 1, Screen 2, Screen 5, Screen 6 | User-facing copy contains design references and HTTP codes: "○ No rota — see OP-4", "see OP-6", "(403)". Users do not know what OP-4 is, and "(403)" adds nothing for them. | Nielsen: match between system and real world, help users recognise errors | Write "No rota for this team" and "Only Admins can change rotas". Move OP references to annotations. Drop "(403)" or move it to a details line. | Open |
| UX-PPL-23 | Minor | Screen 1, Screen 6 | Differences from module 04's incident header: module 04 shows the war room as a small "War room: meet.example.com/inc-0042" text link in the tags row, while 06 shows a large "🎥 Join war room" button. Module 04's Viewer header has "Subscribe", while 06 has "👁 Follow" for the same action. | Consistency with sibling modules; Nielsen: consistency and standards | Agree one header treatment for the war-room link (06's prominent button meets AC-10.2) and one term for observer follow. Update the other module's design to match. | Open |
| UX-PPL-24 | Minor | Screen 7 | The mobile paged screen shows only "IC: Alex Chen". It does not show who else is on the incident, which the paged engineer needs in order to coordinate. | AC-09.1, NFR-08 | Add a compact Who's here list (name + role text) below the war-room link. | Open |
| UX-PPL-25 | Suggestion | Screen 1 | "📣 Page…" is only on the People tab. Paging a person takes 4 clicks from the incident page. | Incident stress (speed); NFR-08 spirit | Also put "Page…" in the incident header actions for the IC and Admin. | Open |
| UX-PPL-26 | Suggestion | Screen 1, Screen 7 | Escalation is shown only as a clock time ("at 15:07 IST", "at 14:49 IST"). A relative time is quicker to read under stress. | Nielsen: visibility of system status | Show both ("in 3 min · 15:07 IST"). Update the text quietly; do not announce every minute to screen readers. | Open |
| UX-PPL-27 | Suggestion | Screen 5 | The "Add override" dialog does not preview the effect. The Admin cannot see who will be primary and secondary during the range before saving. | Nielsen: visibility of system status, error prevention | Under the dates, show "During this time: ① Alex Chen (override), ② …" computed from the rota. | Open |

## 6. Suggestions that would need a requirement change (kept out of the design)

- Letting team leads edit their own team's rota (OP-6; FR-ADM-03 gives rota management to Admins only).
- Letting any Responder page a team from the incident (Spec §3 limits paging to the IC, and Admins per OP-1).
- Joining an incident automatically acknowledging one's own page — not in Spec.md (see §7).
- A "decline / can't take it" action on a page that escalates at once — not in Spec.md.
- Notifying users at each on-call handoff, or a day before their shift — not in Spec.md.
- SMS or phone as a last escalation step — ruled out by requirement.md §2.2 and AC-08.4.
- Syncing rotas from PagerDuty or Opsgenie — ruled out by requirement.md §2.2, BR-3 and §15 decision 1.

## 7. Open points affecting UX

| OP | Effect on the design | Handling |
|---|---|---|
| OP-1 Admins assigning roles and paging | Whether Admins see "Assign role" and "Page…" | Design follows Spec §3's provisional "✔ (OP-1)"; no Admin view of Screen 1 drawn. Keep provisional. |
| OP-2 SEV2/SEV3 escalation defaults | Escalation text and countdown for non-SEV1 | Only the SEV1 5-minute default is shown. Not designed for SEV2/SEV3. |
| OP-3 Business hours for SEV3 | Whether a SEV3 shows "will page" or a deferred page | Not designed (footer). |
| OP-4 Team with no rota or nobody on call | Pages panel, page dialog, on-call views for such teams | Shows the fact only ("No rota"). Copy must drop the "see OP-4" text (UX-PPL-22). |
| OP-5 Who sets the war-room link | Who sees "Edit link" | Annotated as Responder allowed (provisional); no Responder view drawn (UX-PPL-07). |
| OP-6 Team-lead rota rights | Editability of Screen 5 for leads | Read-only for non-Admins (UX-PPL-17 for the drawn state). |
| OP-7 Several roles per person; several SMEs/Scribes | Assign-role dialog rules; whether the old IC keeps any role after replacement | Not designed; single selection per assignment. |
| Gap (no OP): can the IC leave the incident, and what happens to the IC role | "Leave incident" for the IC | BR-1 requires one IC at all times; UX-PPL-01 asks for handover first. Spec owner to confirm. |
| Gap (no OP): does joining (or acting on) an incident acknowledge one's own page | Ravi "Just joined" with page "Awaiting ack" | Shown as two separate states (UX-PPL-08). Spec owner to decide. |
| Gap (no OP): escalation when the team lead is the primary or secondary, or the target is already on the incident; wait time before the team-lead step | Escalation preview (Screen 1, 3, 7) | Shown as computed with a marker (UX-PPL-09). Spec owner to decide. |
| Gap (no OP): escalation when a rota has no secondary (one member) | Escalation preview | Not designed. |
| Gap (no OP): who may edit or remove an override, and whether past overrides can be changed | Override edit/remove controls (UX-PPL-06) | Assume Admin only, like add (Spec §3). Spec owner to confirm. |
| Gap (no OP): one term for observing an incident ("Follow" in 06, "Subscribe" in 04) | Viewer header and Who's here | Raised in UX-PPL-23; owners of 04 and 06 to agree. |

## 8. Stale references to revisit

This review was rerun from scratch on 2026-12-22, and the finding IDs were renumbered. The references below were written against the earlier draft. They no longer point to the right findings. They have not been changed: revisit them before the UI tasks start.

| Where | Cites (old numbering) | Action |
|---|---|---|
| `tasks.md` T-PPL-017 | UX-PPL-03, 05, 06, 07, 08, 09, 10 | Re-map to the IDs in §5 of this review, by phase. |
| `tasks.md` T-PPL-029 | UX-PPL-04, UX-PPL-11 | Re-map to the IDs in §5 of this review, by phase. |
