---
title: 'Story 3.3: Ola changes his answer'
type: 'feature'
created: '2026-12-08'
status: 'in-progress'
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
- [ ] `tests/taskRules.test.ts`, `tests/helperPage.test.ts`, `tests/reminders.test.ts`, `tests/eventView.test.ts` -- write the tests for the matrix and the ACs first, commit them failing.
- [ ] `src/domain/taskRules.ts` -- the two moves and `changeAnswerAction`.
- [ ] `src/services/helpers.ts`, `src/routes/helper.ts`, `src/routes/paths.ts` -- `changeAction` and the confirmation.
- [ ] `src/views/helper.ejs`, `public/styles.css` -- the disclosure.
- [ ] `docs/traceability.md`, `docs/ki-logg.md`, `README.md` («Ting å prøve»), `EXPERIENCE.md` if wording changes -- update.

**Acceptance Criteria:**
- Given an Accepted task on Ola's page, when he opens «Ombestemt deg? Endre svaret» and taps «Nei», then the task is Declined with `accepted_at` null and one message row, and Kari sees it as a New reply and in «Trenger deg nå».
- Given a Declined task that is still Ola's, when he taps «Ja, jeg tar den» in the disclosure, then it is Accepted with a new `accepted_at`, and `reminders.run` sends one new reminder for it even though the earlier yes already had one.
- Given the helper page, then Accepted and Declined cards have the disclosure with the other answer and an optional message, Open, Done and Can't be done cards do not, and the buttons keep their 48 px minimum.
- Given any answer that is not refused, then the flash is the decided text for the task's status, with the organizer's name from the database (a test uses an organizer not named Kari) and the task title.
- Given `npm test`, `npm run typecheck` and `npm run lint`, then all are green and no test uses the network.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

The flash reads the task's status after the redirect instead of carrying the action in the URL, so a reload shows the truth and a forged `?svar=` can only name one of Ola's own tasks. The disclosure is a separate form so the main buttons and the change button never share a textarea.

## Verification

**Commands:**
- `npm test` -- all green, no network
- `npm run typecheck` -- no errors
- `npm run lint` -- no errors

**Manual checks:** after `npm run seed`, change an answer on Ola's link at 360 px with the keyboard, and see Kari's event view follow.
