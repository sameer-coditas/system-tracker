# Product Principles

| Status | Last updated | Source |
|---|---|---|
| Draft | 2026-12-22 | `requirement.md` §2, §5–§10, §15 |

These principles settle trade-offs when the requirements are silent. Each one links to the requirements it comes from. They do not override `requirement.md`.

## 1. Speed over completeness at declaration

Declaring must never wait on paperwork. Only **title and severity** are mandatory; everything else can be filled in later. The declarer sets the initial severity so paging starts right away, without waiting for an Admin.
*From:* FR-INC-01, US-1, §15 clarification 2, NFR-02, NFR-08.

**In practice:** no required fields beyond the two, no approval gates before paging, ≤ 3 clicks for core actions.

## 2. One record, append-only

The timeline is the source of truth. Nothing is deleted from it. Mistakes are corrected by a later entry, or hidden by an Admin with an audit record. Every change says who and when.
*From:* FR-DOC-01, FR-DOC-04, FR-INC-04, NFR-06.

**In practice:** any feature that changes incident state writes a timeline entry. "Edit in place without a trace" is not an option.

## 3. The server is the authority

Permissions, lifecycle transitions, severity rules and private-incident visibility are enforced on the server. The UI hides what you can't do, but the API rejects it regardless.
*From:* FR-INC-05, FR-INC-11, FR-ADM-02, NFR-05, US-1a.

**In practice:** a forbidden action returns 403 from the API even when the button is hidden. Tests cover the API path, not only the UI.

## 4. Severity is governed

Severity drives paging, cadence and postmortem rules, so after declaration only an Admin changes it. Anyone working the incident can **request** a change with a reason.
*From:* FR-INC-11, FR-INC-12, §7, §15 decision 6.

## 5. Stakeholders get the summary, not the noise

Stakeholders see impact, status, latest stakeholder update and next update time, without the engineering discussion. Internal and stakeholder updates are separate audiences.
*From:* FR-COM-02, FR-COM-08, US-2.

## 6. Live by default

An open incident is a shared screen. Changes appear for everyone within 2 seconds without a refresh, including 200 viewers on one SEV1.
*From:* NFR-03, NFR-04.

## 7. Keep working when things around us fail

System Tracker is used when other things are broken. It is hosted apart from what it tracks. If Slack or email fails, the incident page still works, shows a banner, and notifications queue and retry.
*From:* NFR-01, NFR-10, NFR-11.

## 8. Blameless and learning-oriented

Postmortems use a blameless template, are pre-filled from the record, and their follow-ups are tracked to closure.
*From:* FR-PM-01 … FR-PM-08, Goal 5.

## 9. Keep data only as long as necessary

Incident data is permanently deleted 90 days after closure (shorter if an Admin configures it, never longer). We tell people before it goes, and we say plainly that exports and Slack messages are outside our control.
*From:* FR-ADM-06/07/08, NFR-07, FR-DOC-07, §15 decision 4. Day 83 vs 90: see PD-4.

## 10. Accessible and usable on a phone at 3 a.m.

WCAG 2.1 AA. Severity and status are never shown by colour alone. Core flows work on a 360 px mobile browser.
*From:* NFR-08, NFR-09.

## 11. Build only what is specified

We do not add features beyond `requirement.md` and the module `Spec.md` files. Gaps are recorded as open points (PD-*, KI-*, OP-*) and decided by the product owner. Engineers do not settle them silently.
*From:* `requirement.md` §16–§17, module Plan "Rules for Claude while implementing".
