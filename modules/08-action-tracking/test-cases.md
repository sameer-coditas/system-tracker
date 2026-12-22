# Module 08 — Action Tracking — Test Cases

| Field | Value |
|---|---|
| Module | `08-action-tracking` |
| Source | Spec.md + requirement.md v1.1 |
| Version | 1.0 |
| Date | 2026-12-22 |
| Status | Draft |

**Purpose:** the source from which unit, integration and E2E tests are written and run (test-first) to ensure quality.

---

## 1. How to use

- Tests are written from these cases **before** the feature is implemented. A task in `tasks.md` is Done only when the test cases it names pass.
- Every case traces to one or more IDs in this module's `Spec.md` (FR-ACT-*, AC-*, BR-*, NFR-*, the §3 permission table, or §7 interfaces). Nothing here goes beyond the Spec.
- A case passes only when **every** expected result holds.
- Level: **Unit** (one rule, no network), **Integration** (API + database + queue, notification delivery replaced by a recording fake), **E2E** (browser against a running system). Timing checks (≤ 2 s) are Integration/performance tests on production-like infrastructure.
- Permission denials are checked at the **server** (HTTP 403), not only by hidden controls.
- "Blocked by OP-n": write the skeleton, do not assert the blocked part until `Spec.md` is updated. Where the Spec gives a provisional reading, the case follows it and cites the OP.

## 2. Test data / fixtures

Viewer's time zone is IST (UTC+5:30) unless stated. All times stored in UTC. Default clock: 2026-12-22 10:05 UTC (15:35 IST).

| Kind | Fixture |
|---|---|
| Users | Priya Nair (Admin); Alex Chen (Responder, IC of INC-2026-0042); Sam Ortiz (Responder, Comms Lead); Mei Tanaka (Responder, SME, Payments lead); Ravi Kumar (Responder, Platform lead); Jordan Lee (Viewer, Support lead) |
| Teams | Payments (lead Mei Tanaka), Platform (lead Ravi Kumar), Web (lead Sam Ortiz) |
| Incidents | INC-2026-0042 (SEV1, Identified, declared 09:14 UTC); INC-2026-0041 (SEV3, Investigating); INC-2026-0038 (SEV2, Resolved 2026-12-19, postmortem In Review, owner Ravi Kumar); INC-2026-0031 (SEV2, Closed 2026-12-01, deletes on 2027-02-22); INC-2026-0040 (SEV2, private, members Alex Chen and Ravi Kumar) |
| AI-1 | INC-2026-0042 · Mitigation · "Roll back payments-gateway config to v41" · owner Mei Tanaka · due 2026-12-22 10:30 UTC (16:00 IST) · In Progress |
| AI-2 | INC-2026-0042 · Mitigation · "Fail over card processing to secondary provider" · owner Alex Chen · due 2026-12-22 10:00 UTC (15:30 IST) · Open (overdue at default clock) |
| AI-3 | INC-2026-0042 · Mitigation · "Draft support macro for failed payments" · owner Sam Ortiz · Done |
| AI-4 | INC-2026-0038 · Follow-up · "Add alert on SSO token error rate" · owner Ravi Kumar · due 2027-01-08 · Open |
| AI-5 | INC-2026-0038 · Follow-up · "Review SSO session timeout for payments console" · owner Mei Tanaka · due 2027-01-05 · Open |
| AI-6 | INC-2026-0031 · Follow-up · "Tune Orders DB replica lag alert threshold" · owner Mei Tanaka · due 2026-12-15 · Blocked (overdue) |
| AI-7 | INC-2026-0031 · Follow-up · "Upgrade replica instance class" · owner Ravi Kumar · Won't Do, reason "Covered by capacity plan" |
| AI-8 | INC-2026-0040 (private) · Mitigation · "Rotate admin credentials" · owner Ravi Kumar · Open |
| Priority | Values not defined (OP-1); fixtures use a placeholder value accepted by the test build |
| Test doubles | Notification sending from `02` and the Jira connector replaced by recording fakes |

## 3. Coverage matrix

### 3.1 Acceptance criteria and business rules

| Spec ID | Test cases |
|---|---|
| AC-01.1 | TC-ACT-001, TC-ACT-006, TC-ACT-007 |
| AC-01.2 | TC-ACT-001, TC-ACT-002 |
| AC-01.3 | TC-ACT-003 |
| AC-01.4 | TC-ACT-004 |
| AC-02.1 | TC-ACT-010 |
| AC-02.2 | TC-ACT-011 |
| AC-03.1 | TC-ACT-012 |
| AC-03.2 | TC-ACT-001, TC-ACT-013 |
| AC-03.3 | TC-ACT-014 |
| AC-04.1 | TC-ACT-017, TC-ACT-018 |
| AC-05.1 | TC-ACT-019 |
| AC-05.2 | TC-ACT-020, TC-ACT-021, TC-ACT-023 |
| AC-05.3 | TC-ACT-022 |
| AC-06.1 | TC-ACT-024, TC-ACT-028 |
| AC-06.2 | TC-ACT-025 |
| AC-06.3 | TC-ACT-026 |
| AC-07.1 | TC-ACT-031, TC-ACT-032, TC-ACT-033, TC-ACT-035 |
| AC-07.2 | TC-ACT-034 |
| AC-08.1 | TC-ACT-036, TC-ACT-037 |
| AC-08.2 | TC-ACT-038 |
| BR-1 | TC-ACT-037, TC-ACT-041 |
| BR-2 | TC-ACT-009, TC-ACT-029, TC-ACT-035, TC-ACT-040 |
| BR-3 | TC-ACT-027 |
| §3 permission table | TC-ACT-005, TC-ACT-008, TC-ACT-015, TC-ACT-016, TC-ACT-030, TC-ACT-033, TC-ACT-039 |
| §7 Provides (create follow-up → `09`; my open items → `10`; open items for an incident → `11`) | TC-ACT-011, TC-ACT-041 |
| US-4 (incident page lists items with owner and status) | TC-ACT-042 |

### 3.2 Testable non-functional requirements

| NFR | What is checked | Test cases |
|---|---|---|
| NFR-03 | New and changed items visible to all viewers within 2 s without refresh | TC-ACT-004, TC-ACT-018 |
| NFR-07 | Items deleted with their incident at purge | TC-ACT-040 |
| NFR-08 | Add action in ≤ 3 clicks; works on a 360 px mobile browser | TC-ACT-003 |
| NFR-09 | Status, type and overdue shown with text and glyph, never color alone | TC-ACT-026, TC-ACT-043 |

---

## 4. Test cases

### FR-ACT-01 — Create (P0)

**TC-ACT-001 — Create an action item with all fields**
| Field | Value |
|---|---|
| Traces to | FR-ACT-01, AC-01.1, AC-01.2, AC-03.2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Alex Chen (IC) on INC-2026-0042 |
| Steps | 1. Create an item: type Mitigation, title "Fail over card processing to secondary provider", description "Switch acquirer routing", owner Alex Chen, due 10:00 UTC, priority (placeholder). |
| Expected result | Item stored with id, incident INC-2026-0042, type, title, description, owner, priority, due at 10:00 UTC, status **Open**, empty external link. |
| Notes | Priority value set is OP-1; only presence of the field is asserted. |

**TC-ACT-002 — Every item belongs to exactly one incident**
| Field | Value |
|---|---|
| Traces to | AC-01.2 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1. Validate an item with no incident. 2. Validate an item referencing a non-existent incident. 3. Try to change the incident of an existing item. |
| Expected result | 1 and 2 rejected with a validation error; 3 rejected (the incident reference cannot be changed). |
| Notes | — |

**TC-ACT-003 — Add action within 3 clicks, desktop and mobile**
| Field | Value |
|---|---|
| Traces to | AC-01.3, NFR-08 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Alex on the INC-2026-0042 incident page; run at 1280 px and at 360 px |
| Steps | 1. Click "Add action". 2. Type title, pick owner, pick due time. 3. Click "Create". |
| Expected result | The create form is reached in 1 click and the item is created with the "Create" click: no more than 3 navigation/submit clicks in total (entering field values is not counted, as in ux-review.md §4). The form is usable at 360 px without horizontal scrolling. |
| Notes | — |

**TC-ACT-004 — New item appears for all viewers within 2 s**
| Field | Value |
|---|---|
| Traces to | AC-01.4, NFR-03 |
| Level | Integration / performance |
| Priority | P0 |
| Preconditions | Mei, Sam and Jordan have INC-2026-0042 open; 200 concurrent viewers simulated |
| Steps | 1. Alex creates an item. 2. Measure until each open page shows it. |
| Expected result | Item visible on every open page without refresh in ≤ 2 s (p95). |
| Notes | — |

**TC-ACT-005 — Viewer cannot create, edit or reassign**
| Field | Value |
|---|---|
| Traces to | §3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan Lee (Viewer) |
| Steps | 1. Open INC-2026-0042. 2. Call create, edit and reassign APIs for AI-1. |
| Expected result | No "Add action" or edit controls shown; each API call returns 403; AI-1 unchanged. |
| Notes | — |

**TC-ACT-006 — Allowed priority values**
| Field | Value |
|---|---|
| Traces to | AC-01.1, OP-1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1. Validate items with each candidate priority value and with an unknown value. |
| Expected result | **Blocked by OP-1** (allowed values not specified). |
| Notes | Blocked by OP-1. |

**TC-ACT-007 — Due time mandatory or optional**
| Field | Value |
|---|---|
| Traces to | AC-01.1, OP-6 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | 1. Validate an item with no due time. |
| Expected result | **Blocked by OP-6.** |
| Notes | Blocked by OP-6. |

**TC-ACT-008 — Viewer as owner**
| Field | Value |
|---|---|
| Traces to | §3 (Be an action item owner: Viewer OP-3) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Alex creates an item |
| Steps | 1. Set owner to Jordan Lee (Viewer). |
| Expected result | **Blocked by OP-3.** Admin and Responder owners are accepted (asserted). |
| Notes | Blocked by OP-3 for the Viewer part. |

**TC-ACT-009 — Private incident items hidden from non-members**
| Field | Value |
|---|---|
| Traces to | BR-2, §3 (See action items: non-private) |
| Level | Integration |
| Priority | P1 |
| Preconditions | AI-8 on private INC-2026-0040 |
| Steps | 1. Mei (non-member) and Jordan request INC-2026-0040's items and AI-8 by id. 2. Ravi (member) and Priya (Admin) do the same. |
| Expected result | Step 1 denied (403 or not-found per `04`'s private rule), no data. Step 2 returns AI-8. |
| Notes | Private incidents are P1 (FR-INC-09). |

### FR-ACT-02 — Types (P0)

**TC-ACT-010 — Type must be Mitigation or Follow-up**
| Field | Value |
|---|---|
| Traces to | AC-02.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | — |
| Steps | Validate type 1. Mitigation, 2. Follow-up, 3. missing, 4. any other value. |
| Expected result | 1 and 2 accepted; 3 and 4 rejected. |
| Notes | — |

**TC-ACT-011 — Items created from the postmortem are Follow-up**
| Field | Value |
|---|---|
| Traces to | AC-02.2, §7 (create follow-up → `09`) |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0038 postmortem (from `09`) |
| Steps | 1. `09` calls the create-follow-up interface for "Add alert on SSO token error rate", owner Ravi Kumar. 2. `09` calls it with type Mitigation requested. |
| Expected result | Both items are stored as **Follow-up**, linked to INC-2026-0038, status Open. |
| Notes | — |

### FR-ACT-03 — Status (P0)

**TC-ACT-012 — Allowed status values**
| Field | Value |
|---|---|
| Traces to | AC-03.1 |
| Level | Unit |
| Priority | P0 |
| Preconditions | AI-2 |
| Steps | Set status to each of Open, In Progress, Blocked, Done, Won't Do (with reason), and to an unknown value. |
| Expected result | The five listed values are accepted; the unknown value is rejected. |
| Notes | The Spec defines no transition restrictions; none are asserted. |

**TC-ACT-013 — New items start Open**
| Field | Value |
|---|---|
| Traces to | AC-03.2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | — |
| Steps | 1. Create an item via API with status "Done" in the request. |
| Expected result | Item stored with status Open (requested status ignored or rejected, never stored). |
| Notes | — |

**TC-ACT-014 — Won't Do requires a reason**
| Field | Value |
|---|---|
| Traces to | AC-03.3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | AI-7 is Open before the test |
| Steps | 1. Set Won't Do with no reason. 2. Set Won't Do with reason "   " (spaces). 3. Set Won't Do with reason "Covered by capacity plan". |
| Expected result | 1 and 2 rejected with a field error naming the reason; 3 accepted and the reason stored and shown. |
| Notes | — |

**TC-ACT-015 — Any responder can change status**
| Field | Value |
|---|---|
| Traces to | §3, OP-2 |
| Level | Integration |
| Priority | P0 |
| Preconditions | AI-1 owned by Mei |
| Steps | 1. Sam (Responder, not owner, not IC) sets AI-1 to Blocked. |
| Expected result | Accepted. |
| Notes | Follows Spec's provisional reading of OP-2 ("this spec allows any responder"). |

**TC-ACT-016 — Viewer cannot change status**
| Field | Value |
|---|---|
| Traces to | §3 |
| Level | Integration |
| Priority | P0 |
| Preconditions | Jordan Lee |
| Steps | 1. Call the status-change API for AI-1. |
| Expected result | 403; status unchanged; no timeline entry. |
| Notes | — |

### FR-ACT-04 — Timeline (P0)

**TC-ACT-017 — Creating an item adds a timeline entry**
| Field | Value |
|---|---|
| Traces to | AC-04.1 |
| Level | Integration |
| Priority | P0 |
| Preconditions | — |
| Steps | 1. Alex creates an item on INC-2026-0042. 2. Read the timeline. |
| Expected result | One new timeline entry of type "action" with actor Alex Chen, naming the item, emitted to `05`. |
| Notes | — |

**TC-ACT-018 — Every change adds a timeline entry, live**
| Field | Value |
|---|---|
| Traces to | AC-04.1, NFR-03 |
| Level | Integration |
| Priority | P0 |
| Preconditions | AI-1; timeline open in another browser |
| Steps | Separately: 1. change status; 2. change owner; 3. change due time; 4. change title; 5. change description; 6. change priority. |
| Expected result | Each change creates exactly one timeline entry on INC-2026-0042 with actor and what changed; each shows on the open timeline in ≤ 2 s. A rejected change (e.g., Won't Do without reason) creates none. |
| Notes | — |

### FR-ACT-05 — Notifications (P1)

**TC-ACT-019 — Owner notified on assignment and reassignment**
| Field | Value |
|---|---|
| Traces to | AC-05.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | — |
| Steps | 1. Alex creates an item owned by Mei. 2. Alex reassigns it to Ravi. |
| Expected result | Mei is notified after step 1; Ravi after step 2; each notification is handed to `02` once. |
| Notes | — |

**TC-ACT-020 — Overdue notification boundary**
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | AI-2 due 10:00:00 UTC, status Open |
| Steps | 1. Run the overdue check at 09:59:59 UTC. 2. Run it at 10:00:01 UTC. 3. Run it again at 10:05 UTC. |
| Expected result | 1: no notification. 2: Alex Chen notified once that AI-2 is overdue. 3: no duplicate notification for the same due time. |
| Notes | — |

**TC-ACT-021 — Done and Won't Do items are never overdue**
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | AI-3 (Done) and AI-7 (Won't Do) with past due times; AI-6 (Blocked) past due |
| Steps | 1. Run the overdue check. |
| Expected result | No notification for AI-3 or AI-7; AI-6 owner Mei is notified (Blocked still counts). |
| Notes | — |

**TC-ACT-022 — Channels follow `02`; degraded delivery**
| Field | Value |
|---|---|
| Traces to | AC-05.3 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Email fake set to failing |
| Steps | 1. Assign an item to Mei. |
| Expected result | The notification is requested through `02` with no channel logic in this module; Mei still receives it in-app; email is retried by `02`. |
| Notes | — |

**TC-ACT-023 — Overdue state clears when due time moves later**
| Field | Value |
|---|---|
| Traces to | AC-05.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | AI-2 overdue |
| Steps | 1. Change AI-2's due time to 11:00 UTC. 2. Run the overdue check at 10:30 UTC. |
| Expected result | AI-2 no longer counts as overdue; no notification. After 11:00 UTC passes, a new overdue notification is sent once. |
| Notes | — |

### FR-ACT-06 — My action items (P0)

**TC-ACT-024 — Lists all items owned by the user across incidents**
| Field | Value |
|---|---|
| Traces to | AC-06.1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Mei owns AI-1, AI-5, AI-6 |
| Steps | 1. Mei opens "My actions". |
| Expected result | Exactly AI-1, AI-5 and AI-6, each with incident key and title, type, status and due time. No items owned by others. |
| Notes | — |

**TC-ACT-025 — Postmortem follow-ups appear for their owners**
| Field | Value |
|---|---|
| Traces to | AC-06.2 |
| Level | E2E |
| Priority | P0 |
| Preconditions | `09` creates "Review SSO session timeout for payments console" for Mei on INC-2026-0038 |
| Steps | 1. Mei opens "My actions". |
| Expected result | The new Follow-up item appears with incident INC-2026-0038 and type Follow-up. |
| Notes | — |

**TC-ACT-026 — Overdue items marked with text, not color alone**
| Field | Value |
|---|---|
| Traces to | AC-06.3, NFR-09 |
| Level | E2E (accessibility) |
| Priority | P0 |
| Preconditions | AI-6 overdue; clock 2026-12-22 |
| Steps | 1. Mei opens "My actions". 2. View in grayscale. |
| Expected result | AI-6 shows "⏰ Overdue" text and glyph; AI-1 and AI-5 do not; meaning clear in grayscale. |
| Notes | — |

**TC-ACT-027 — Due times in the user's zone with the zone**
| Field | Value |
|---|---|
| Traces to | BR-3 |
| Level | E2E |
| Priority | P0 |
| Preconditions | AI-1 due 10:30 UTC; Mei's zone IST; a second user in UTC |
| Steps | 1. Mei views AI-1. 2. The UTC user views AI-1. |
| Expected result | Mei sees "16:00 IST"; the UTC user sees "10:30 UTC"; stored value is 10:30 UTC. Entering "16:30 IST" as a new due time stores 11:00 UTC. |
| Notes | — |

**TC-ACT-028 — Empty state**
| Field | Value |
|---|---|
| Traces to | AC-06.1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | Jordan Lee owns no items |
| Steps | 1. Jordan opens "My actions". |
| Expected result | An empty-state message is shown; no error. |
| Notes | — |

**TC-ACT-029 — Private incident items in My action items**
| Field | Value |
|---|---|
| Traces to | BR-2, AC-06.1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Ravi owns AI-8 on private INC-2026-0040 |
| Steps | 1. Ravi opens "My actions". |
| Expected result | AI-8 is listed for Ravi (a member). It never appears in any other user's lists or reports unless they are permitted. |
| Notes | — |

**TC-ACT-030 — Every role can open My action items**
| Field | Value |
|---|---|
| Traces to | §3 ("My action items": all roles) |
| Level | Integration |
| Priority | P0 |
| Preconditions | Priya, Alex, Jordan |
| Steps | 1. Each calls the my-items API. |
| Expected result | 200 for all; each sees only items they own. |
| Notes | — |

### FR-ACT-07 — External tracker (P2)

**TC-ACT-031 — Export a Follow-up to Jira with back-link**
| Field | Value |
|---|---|
| Traces to | AC-07.1 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Jira fake; AI-4 (Follow-up) |
| Steps | 1. Ravi exports AI-4. 2. Export it again. |
| Expected result | One Jira issue created via `02`'s connector containing a link back to AI-4; the external link is stored on AI-4 and shown; the second export does not create a second issue. |
| Notes | — |

**TC-ACT-032 — Only Follow-up items can be exported**
| Field | Value |
|---|---|
| Traces to | AC-07.1, FR-ACT-07 |
| Level | Integration |
| Priority | P2 |
| Preconditions | AI-1 (Mitigation) |
| Steps | 1. Call export for AI-1. |
| Expected result | Rejected; no Jira call. |
| Notes | — |

**TC-ACT-033 — Viewer cannot export**
| Field | Value |
|---|---|
| Traces to | AC-07.1, §3 |
| Level | Integration |
| Priority | P2 |
| Preconditions | Jordan Lee |
| Steps | 1. Call export for AI-4. |
| Expected result | 403; no Jira call. |
| Notes | — |

**TC-ACT-034 — Open items flagged as the incident nears deletion**
| Field | Value |
|---|---|
| Traces to | AC-07.2 |
| Level | Integration |
| Priority | P2 |
| Preconditions | INC-2026-0031 deletes on 2027-02-22; AI-6 (Blocked) open; AI-7 Won't Do |
| Steps | 1. Clock 2027-02-07: read AI-6's flag. 2. Clock 2027-02-08 (14 days before deletion, `11`'s warning date): read both items. |
| Expected result | 1: no flag. 2: AI-6 shows "Deletes with INC-2026-0031 on 2027-02-22 — move to external tracker to keep it"; AI-7 is not flagged. This module sends no warning itself (sent by `11`). |
| Notes | "Nears" is not defined in this Spec; the case uses `11`'s 14-day warning date (FR-ADM-07). Reported as a Spec gap. |

**TC-ACT-035 — Exported item still deleted with the incident**
| Field | Value |
|---|---|
| Traces to | AC-07.1, BR-2 |
| Level | Integration |
| Priority | P2 |
| Preconditions | AI-6 exported to Jira; purge day reached |
| Steps | 1. Run `11`'s purge for INC-2026-0031. |
| Expected result | AI-6 is deleted from System Tracker; no delete call is made to Jira (the external issue is outside the tool's control). |
| Notes | — |

### FR-ACT-08 — Follow-up report (P1)

**TC-ACT-036 — Grouped by team**
| Field | Value |
|---|---|
| Traces to | AC-08.1, OP-4 |
| Level | Integration |
| Priority | P1 |
| Preconditions | AI-4, AI-5, AI-6 open follow-ups |
| Steps | 1. Open the report grouped by team. |
| Expected result | **Blocked by OP-4** (owner's team vs affected service's team). |
| Notes | Blocked by OP-4. |

**TC-ACT-037 — Only open Follow-up items, grouped by age**
| Field | Value |
|---|---|
| Traces to | AC-08.1, BR-1 |
| Level | Integration |
| Priority | P1 |
| Preconditions | All AI fixtures |
| Steps | 1. Open the report grouped by age. |
| Expected result | Includes AI-4, AI-5, AI-6 (Open/In Progress/Blocked follow-ups) with their age; excludes AI-7 (Won't Do), Done items and all Mitigation items. |
| Notes | The Spec does not define age buckets or the age start point; assert only inclusion and that age is shown. |

**TC-ACT-038 — Only retained and permitted incidents**
| Field | Value |
|---|---|
| Traces to | AC-08.2 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Open follow-up on private INC-2026-0040; INC-2026-0031 purged (clock 2027-02-22) |
| Steps | 1. Mei opens the report. 2. Ravi opens it. |
| Expected result | Neither sees INC-2026-0031 items after purge. Mei does not see the private item; Ravi does. |
| Notes | — |

**TC-ACT-039 — Viewer access to the report**
| Field | Value |
|---|---|
| Traces to | §3, OP-5 |
| Level | Integration |
| Priority | P1 |
| Preconditions | Jordan Lee |
| Steps | 1. Jordan calls the report API. |
| Expected result | Admins and Responders get 200 (asserted). Viewer result **Blocked by OP-5**. |
| Notes | The §3 table shows "✔ (OP-5)"; the OP itself gives no reading, so the Viewer part is blocked. |

### Business rules and interfaces

**TC-ACT-040 — Items deleted with their incident**
| Field | Value |
|---|---|
| Traces to | BR-2, NFR-07 |
| Level | Integration |
| Priority | P0 |
| Preconditions | INC-2026-0031 closed 2026-12-01 with AI-6 and AI-7 |
| Steps | 1. Run purge with clock 2027-02-21. 2. Run purge with clock 2027-02-22. |
| Expected result | 1: items remain. 2: this module's deletion hook removes AI-6 and AI-7; they disappear from My action items and reports. |
| Notes | Day 83 purge per NFR-07. |

**TC-ACT-041 — Open-items interfaces use BR-1**
| Field | Value |
|---|---|
| Traces to | BR-1, §7 (my open items → `10`; open items for an incident → `11`) |
| Level | Integration |
| Priority | P0 |
| Preconditions | All AI fixtures |
| Steps | 1. Query "my open items" for Mei. 2. Query "open items for INC-2026-0031". |
| Expected result | 1 returns AI-1, AI-5, AI-6. 2 returns AI-6 with owner Mei (not AI-7). |
| Notes | — |

**TC-ACT-042 — Incident page lists items with owner and status**
| Field | Value |
|---|---|
| Traces to | US-4 (Spec §9), AC-01.4, AC-04.1 |
| Level | E2E |
| Priority | P0 |
| Preconditions | INC-2026-0042 with AI-1, AI-2, AI-3 |
| Steps | 1. Open INC-2026-0042. |
| Expected result | The action items panel lists AI-1 and AI-2 as open with owner, type, status and due time; AI-3 (Done) is shown as done, not mixed with open items. |
| Notes | — |

**TC-ACT-043 — Accessibility of action item screens**
| Field | Value |
|---|---|
| Traces to | NFR-09 |
| Level | E2E (accessibility) |
| Priority | P0 |
| Preconditions | Incident action panel, My actions, create form loaded |
| Steps | 1. Run an automated WCAG 2.1 AA check. 2. Tab through all controls. |
| Expected result | No AA violations; every status and type has a text label and glyph; visible focus on every control; all form fields labelled; errors described in text. |
| Notes | — |

---

**Totals:** 43 test cases (TC-ACT-001 to TC-ACT-043). Fully blocked: TC-ACT-006 (OP-1), TC-ACT-007 (OP-6), TC-ACT-036 (OP-4). Partly blocked: TC-ACT-008 (OP-3), TC-ACT-039 (OP-5). Provisional reading followed: OP-2.
