---
title: 'Story 3.3: Ola changes his answer'
type: 'feature'
created: '2026-12-08'
status: 'in-review'
baseline_commit: '116cd613fabddd9a98ee93729c558dbd355cc969'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Once Ola has said yes, he cannot take it back, and once he has said no, he cannot change his mind, so a change of plans stalls silently instead of reaching Kari (FR-14, brief success criterion 3). The helper page also confirms every answer with the same «Takk! Svaret ditt er lagret.», although `EXPERIENCE.md` asks for a confirmation that names the organizer and the task (moved here from Story 5.1).

**Approach:** Allow Accepted → no and Declined → yes in the task state machine, through `tasks.apply` as today. Show the other answer in a disclosure «Ombestemt deg? Endre svaret» on Accepted and Declined helper cards. After an answer, the redirect names the task, and the page shows a confirmation built from the organizer's name, the task title and the task's current status.

## Boundaries & Constraints

**Always:** Every change goes through `taskRules.transition` and `tasks.apply` (AD-2) and writes exactly one `messages` row, shown to Kari as a New reply. A no clears `accepted_at` (field invariant, AD-11); a yes sets `accepted_at = now`, so `reminders.run` treats it as a new yes (AD-7). Only the task's current helper may change it (FR-12, AD-6). The helper page stays token-scoped, GET never writes, and the Porselen rules hold (AD-18: tokens only, no `style` attributes, no inline JavaScript). Buttons at least 48 px, usable at 360 px.

**Never:** No migration or new table. No change for Done, Can't be done, Open or Unassigned tasks (reopening is Story 4.4). No change to the organizer routes, `status.ts` or the reminder rules. No JavaScript for the disclosure: it is a `<details>`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Yes → no | Accepted, Ola posts `no` with or without message | Declined, `accepted_at` null, one message, flash for no | N/A |
| No → yes | Declined and still Ola's, posts `yes` | Accepted, `accepted_at = now`, one message; next `reminders.run` sends a new reminder | N/A |
| Same answer, no message | Accepted + `yes`, or Declined + `no` | Nothing changes, no message (as Story 1.4); flash for the current status | N/A |
| Stale page | Declined task Kari gave to Siri; Ola posts `yes` | Nothing changes | «Oppgaven er endret …» (`role="alert"`) |
| Not allowed | Done or Can't be done; Ola posts `yes` or `no` | Nothing changes | «Oppgaven er endret …» |
| Confirmation | Redirect after any answer that is not refused | `?svar=<taskId>`; the flash text follows the task's status now | Unknown task id or not his task: no flash |
| Kari's pages | After a change, Kari reloads | Declined is in «Trenger deg nå» (Needs a helper); Accepted is not | N/A |

**Decisions (user, 2026-12-08):**
- **Confirmation texts**, one per status of the task after the answer, also after a message-only reply or a repeated tap. ‹arrangør› is the organizer's `organizers.name` from the database (`helperPage` → `organizerName`), never a fixed name:
  - Accepted: «Takk! ‹arrangør› ser at du tar «‹oppgave›».»
  - Declined: «Takk for at du sa fra! ‹arrangør› ser at du ikke kan ta «‹oppgave›».»
  - Done: «Takk! ‹arrangør› ser at «‹oppgave›» er ferdig.»
  - Can't be done: «Takk! ‹arrangør› ser at «‹oppgave›» ikke kan gjøres.»
- **Scope:** the spec is kept as one story (about 1 800 tokens, above the 1 600 guideline): changing an answer and the confirmation share the helper page, the redirect and its tests.

</frozen-after-approval>

## Code Map

- `src/domain/taskRules.ts` -- `HELPER_MOVES` gives accepted `['done','cantDo','no']` and declined `['yes']`; `helperTransition` sets `acceptedAt: null` on no. New `changeAnswerAction(task)` returns `no` for Accepted, `yes` for Declined, else null. `allowedHelperActions` keeps returning only the card's main buttons (accepted `['done','cantDo']`, declined `[]`), so the page and its tests stay as they are.
- `src/services/tasks.ts` -- `apply` and `applyAsHelper` unchanged; reuse.
- `src/services/helpers.ts:184` -- `helperPage` adds `changeAction` next to `actions`.
- `src/routes/helper.ts` -- POST redirects to `paths.helperAnswered(token, taskId)`; GET builds the flash from `svar`, `page.organizerName` and the task in `page`; `NOTICES.lagret` and `?lagret=1` go. `ACTION_LABELS` reused for the disclosure buttons.
- `src/routes/paths.ts:32` -- `helperNotice` keeps `feil` and `lang`; new `helperAnswered`.
- `src/views/helper.ejs` -- the disclosure as its own `<form>` with a textarea `change-message-<id>`, on Accepted and Declined cards; not in the reminder view, which offers only Done and Can't be done (FR-18).
- `public/styles.css` -- no change: the disclosure reuses `.message-box`, `.helper-form` and `.helper-button`.
- Reuse: `reminders.run` and its `(task_id, accepted_at)` claim; `eventSummary` for Kari's counts. Organizer replies keep «Sa ja»/«Sa nei».

## Tasks & Acceptance

**Execution:**
- [x] `tests/taskRules.test.ts`, `tests/helperPage.test.ts`, `tests/reminders.test.ts`, `tests/eventView.test.ts` -- write the tests for the matrix and the ACs first, commit them failing.
- [x] `src/domain/taskRules.ts` -- the two moves and `changeAnswerAction`.
- [x] `src/services/helpers.ts`, `src/routes/helper.ts`, `src/routes/paths.ts` -- `changeAction` and the confirmation.
- [x] `src/views/helper.ejs`, `public/styles.css` -- the disclosure.
- [x] `docs/traceability.md`, `docs/ki-logg.md`, `README.md` («Ting å prøve»), `EXPERIENCE.md` if wording changes -- update.

**Acceptance Criteria:**
- Given an Accepted task on Ola's page, when he opens «Ombestemt deg? Endre svaret» and taps «Nei», then the task is Declined with `accepted_at` null and one message row, and Kari sees it as a New reply and in «Trenger deg nå».
- Given a Declined task that is still Ola's, when he taps «Ja, jeg tar den» in the disclosure, then it is Accepted with a new `accepted_at`, and `reminders.run` sends one new reminder for it even though the earlier yes already had one.
- Given the helper page, then Accepted and Declined cards have the disclosure with the other answer and an optional message, Open, Done and Can't be done cards do not, and the buttons keep their 48 px minimum.
- Given any answer that is not refused, then the flash is the decided text for the task's status, with the organizer's name from the database (a test uses an organizer not named Kari) and the task title.
- Given `npm test`, `npm run typecheck` and `npm run lint`, then all are green and no test uses the network.

## Implementation Notes

- **Built directly in the session**, without a subagent, so the failing tests could be committed before the code (as in Stories 3.1 and 5.1).
- **Tests first** (`1682623`): 15 failed before the code. Six older assertions that pinned the old behaviour (two refused moves in `taskRules.test.ts`, `?lagret=1` and «Svaret ditt er lagret» in `helperPage.test.ts`) were changed after the user approved them.
- **Kari's pages** are checked in `helperPage.test.ts` through the organizer's event view, so `eventView.test.ts` needed no change.
- **Fixed clock:** a new yes at the fixed test clock would get the same `accepted_at` as the first, so the reminder test moves the first yes two weeks back; in production the two yes are at different times.
- **Two test corrections** (`d0a5aa7`): «Sette budsjett» is due today, so an Accepted task stays in «Trenger deg nå» as Urgent; the test now gives it a deadline far ahead. The disclosure was first planned for the reminder view too, but the Story 3.1 test and FR-18 say that view offers only Done and Can't be done, so it is left out there; the Code Map is updated.
- **Code:** `taskRules` (`1e5cd9c`); `helperPage`, `paths.helperAnswered`, `noticeOf` and the disclosure in `helper.ejs` (`b96be2d`). No CSS change: the disclosure reuses `.message-box`, `.helper-form` and `.helper-button`.
- **Deviation from the Code Map:** the Code Map says `HELPER_MOVES` gets the two new moves. They live in a separate `ANSWER_CHANGES` map read by `changeAnswerAction` instead, so `allowedHelperActions` keeps returning only the main buttons and `helperTransition` accepts either. Same behaviour; the frozen intent is unchanged.
- **Verified:** `npm test` (26 files, 456 tests), `npm run typecheck` and `npm run lint` are green; 457 tests after the review fixes. Each matrix row is covered by a test in `taskRules.test.ts`, `helperPage.test.ts` or `reminders.test.ts`.

## Spec Change Log

- **2026-12-08, the disclosure is left out of the reminder view (FR-18).** The approved Code Map put «Ombestemt deg? Endre svaret» in the reminder view (`?view=accepted`) too. While building, the Story 3.1 test for that view failed, because FR-18 says the reminder link offers only «Ferdig» and «Kan ikke gjøres» for the Accepted tasks. The Code Map now says the disclosure is not in the reminder view, the view checks `!reminderView`, and the new test asserts the disclosure is absent there and present on the full page (`d0a5aa7`, `b96be2d`). Known-bad state avoided: a «Nei» button on the reminder link, against FR-18, and a changed Story 3.1 test. KEEP: the Story 3.1 test stays unchanged; the full helper page keeps the disclosure. The frozen intent is unchanged: it does not name the reminder view.

## Review Triage Log

Review 1 (2026-12-08), three layers: blind hunter (BH), edge-case hunter (ECH), verification gap (VG), on the diff from `116cd61`. VG found no verification gap. No intent_gap or bad_spec, so no loopback.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|---|---|---|---|---|
| 1 | BH, ECH | In the no → yes test, the check that the task left «Trenger deg nå» only ran when the card existed | low | `if (needsStart > -1)`: a missing card would skip the check. | patch: the test asserts the card is there without the task |
| 2 | BH | «Kari sees it as a New reply» was not tested: only the message text was checked | medium | `toContain('Ble syk')` matches anywhere; the «Ny» badge and the yes after a no were not checked. | patch: both tests check the reply with «Ny», the action and the body |
| 3 | BH | No test for a stale page on an Accepted task that Kari gave to someone else, then «Nei» | low | The rule refuses it (`helperId` check), but only the Declined case was tested. | patch: new test |
| 4 | ECH | `cardOf` in the test returns most of the page when the card has no `</li>` | low | `slice(start, -1)`. | patch: the helper asserts the end |
| 5 | BH | FR-14 in the requirement table had no caveat, while the 360 px and keyboard check is still open | low | The story row is ⚠️. | patch: FR-14 row marked **manuell** |
| 6 | BH | README step 5 does not say to go back to Ola's window | low | The step starts in Kari's view. | patch |
| 7 | BH, VG | The spec says about 1 800 tokens, `ki-logg.md` said 1 900 | low | Both describe the same decision. | patch: `ki-logg.md` says 1 800 |
| 8 | BH | In `epics.md` the confirmation was an italic note, not an acceptance criterion | low | The note sat between two `**And**` lines. | patch: now an `**And**` criterion |
| 9 | BH | The Code Map says `HELPER_MOVES` gets the moves; the code uses `ANSWER_CHANGES` | low | Same behaviour. The fix would edit this spec. | reject; recorded in Implementation Notes |
| 10 | BH | Sprint status says in-progress while the spec says in-review | false | Step 5 sets the sprint status to `review`; the project sets `done` after merge (as in 3.1 and 5.1). | reject |
| 11 | BH | Kari's edits to a Declined task get no «Endret etter at du svarte» marker | low | AD-13 flags only Accepted tasks; Ola sees the current title and deadline before he says yes, and his yes clears the flag. The fix adds a branch to `updateTask`. | reject |
| 12 | BH | The disclosure's label differs from the main message box, and two `message-box` disclosures look alike | low | The summaries differ («Legg ved en melding (valgfritt)» and «Ombestemt deg? Endre svaret»). | reject |
| 13 | BH, ECH | The confirmation follows the status at GET time: no flash if Kari moves the task between POST and GET, or «er ferdig» on a reload after Kari marked it Done | low | Needs Kari to act in the moment between Ola's POST and the redirect, or a reload of an old URL; decided in Design Notes. | reject |
| 14 | BH | `ANSWERED_TEXTS` lives in the route and the test repeats the four texts | low | The texts are the decided wording; the test is meant to pin them. | reject |
| 15 | BH | The nested ternary for `acceptedAt` could be «no always clears it» | low | Would change the exact result for Open + no in an older test. | reject |
| 16 | ECH | A double tap on the change form with a message writes the message twice | low | Same as the main form since Story 1.4 (a repeat with a message is message-only); the fix adds a script. | reject |
| 17 | ECH | yes, no, yes in the same millisecond reuses `accepted_at` | false | Three separate POSTs cannot share `clock.now()` in practice; only the fixed test clock does, and the test handles it. | reject |
| 18 | ECH | `review-rubric.md` still lists `?lagret=1` | false | The rubric is a dated review of the code on 2026-11-10; it describes that state. | reject |

## Design Notes

The flash reads the task's status after the redirect instead of carrying the action in the URL, so a reload shows the truth and a forged `?svar=` can only name one of Ola's own tasks. The disclosure is a separate form so the main buttons and the change button never share a textarea.

## Verification

**Commands:**
- `npm test` -- all green, no network
- `npm run typecheck` -- no errors
- `npm run lint` -- no errors

**Manual checks:** after `npm run seed`, change an answer on Ola's link at 360 px with the keyboard, and see Kari's event view follow.
