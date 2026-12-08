---
title: 'Story 5.1: Build the Porselen design'
type: 'feature'
created: '2026-11-10'
status: 'in-progress'
baseline_commit: '83c383e116b8a986990b4c5da961bfb831b8ca97'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/.docs/implementation-artifacts/epic-5-context.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/DESIGN.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/EXPERIENCE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The app works end to end but looks cold, impersonal and cluttered: every task row is an open form, tasks repeat between panels and the list, and helper links are raw URLs. This story is the course's design part. The app has an internal deadline of 1 December 2026 and is delivered by 15 December 2026 at the latest (changed 2026-11-17, see Spec Change Log).

**Approach:** Build the UX design «Porselen» (`DESIGN.md` for the look, `EXPERIENCE.md` for behavior and copy) across every page, with no new features: the same routes, rules and data. Lock the result with a new architecture rule and an automated test, so the look cannot drift.

**Decisions (proposed 2026-11-10, approved by the user 2026-11-10):**
- **D1 Double submit on «Nytt arrangement».** `GET /events/new` puts a random one-time token in a hidden field. `POST /events` keeps an in-process map from token to the pending `createEvent` promise: a second request with the same token waits for the first and redirects to the same event, so the AI is called once and one event is created. Entries expire after 10 minutes. A request without a token is handled as today. The field is named `createToken` (user, 2026-11-30). Two more cases (user, 2026-11-30): the map is keyed by organizer and token, so a token never sends another organizer to someone else's event; and a form that fails validation, or a create that fails, does not use up the token, so the corrected form, shown again with the same token, creates the event. A malformed token is handled as no token. A small external script (`public/submit-once.js`) disables the button and shows «Lager utkast …». No migration. Limit: the map lives in one process, which is what the app runs as (NFR-5); a restart mid-draft loses only the dedup, not data.
- **D2 Edit box routes stay separate.** The edit box holds sibling forms on the existing routes: title and deadline with «Lagre» (`POST /tasks/:id`), helper select with «Gi oppgaven» (`POST /tasks/:id/assign`), «Marker som ferdig» (`/done`) and «Slett oppgaven» (`/delete`); «Avbryt» is a link back. No combined route, so every status change still goes through `tasks.apply` alone (AD-2), and the existing route tests stay valid.
- **D3 Week groups exclude «Trenger deg nå».** «Denne uka» (today to Sunday) and «Neste uke» (next Monday to Sunday) list tasks that are not Done and are not already in «Trenger deg nå», so no task is shown twice in the top cards.
- **D4 Event card edge cases (deferred finding §4).** A past event shows «Var ‹dato›», no status pill, and stays last (as today). An event today shows «I dag». An event with no tasks shows «Ingen oppgaver ennå» instead of «0 av 0 ferdig» and no bar.
- **D5 Narrow screens (deferred finding §3).** The tab row wraps onto more lines; nothing is hidden or scrolled. At 360 px a task row has two lines: title and pill, then date and «Endre».
- **D6 Helper link without JavaScript.** Each helper row has «Kopier lenke» and a `<details>` «Vis lenken» with the read-only field. `copy.js` copies and announces «Lenken er kopiert» in a `role="status"` line; without clipboard access it opens the details and selects the field.
- **D7 «Gi oppgaven» without a helper** re-renders the event view (422) with «Velg en hjelper.» under that select and focus on it, instead of today's 404. It has its own test.
- **D8 Collapsible cards (user, 2026-11-17).** «Alle oppgaver» and «Hjelpere» are `<details>` cards, closed when the page loads. «Alle oppgaver» is rendered open when `?endre` names a task in this event (D2), when the edit box has a validation error (D7), or when the event has no tasks. «Hjelpere» is open when there are no helpers or the add form has an error. No query parameter or script keeps a card open after other actions; the flash says what happened. Adding a task is its own card «Ny oppgave» under the list, always open, on the existing route. Each card is a `<section>` labelled by its summary text, with no heading inside `<summary>`.
- **D9 Done tasks last and compact (user, 2026-11-17).** In «Alle oppgaver» the «Ferdig» group comes last, sorted by deadline, and is not collapsed on its own. A done row is one line: title, «Ferdig · ‹helper›», «Frist ‹dato›» and a quiet «Endre», so the task can still be edited or deleted, and reopened when Story 4.4 is built. On the helper page done tasks come last in each event as a small card without frame or buttons: title, «Ferdig» and «Frist ‹dato›». The deadline is shown instead of the date the task was done: the app does not store that date, and adding it would need a migration, which this story does not allow.
- **Order and cut rule (user, 2026-11-10).** The spec stays whole, and the work follows a fixed order: (1) tokens, fonts and components; (2) every page uses them; (3) locked with the rule and the test; (4) the restructure of the event view and the helper page, with D3–D7; (5) D1 last. Steps 1–3 are the design deliverable. If time runs short before the internal deadline of 1 December 2026, steps 4–5 move to a new story, with the reason recorded in Spec Change Log, `epics.md` and `docs/ki-logg.md`.

## Boundaries & Constraints

**Always:**
- Follow `DESIGN.md` and `EXPERIENCE.md`; where a mock differs, the spines win (EXPERIENCE → Mock deviations).
- `public/styles.css` starts with `:root` custom properties named after the `DESIGN.md` tokens (`--color-navy`, `--radius-lg`, `--space-4`, …), split into single values, plus `--focus-ring` and the flash tokens. Outside `:root`, colors, font families, radii and spacing use only `var(--…)`.
- Lora, Source Sans 3 and Dancing Script as WOFF2 (latin subset) in `public/fonts/`, with `OFL.txt` per family, loaded with `@font-face` and `font-display: swap`.
- New pure helpers in `src/domain/`: `osloHour(timestamp)` in `dates.ts`, `greeting(hour)` and `weekGroups(tasks, today, exclude)` in a new `domain/overviewText.ts` or next to `status.ts`. Views stay logic-free.
- Every page uses the new layout: login, register, overview, new event, event view, helper page, reminder view, invalid link, test inbox, 404 and error.
- Counted text uses the singular for one.

**Never:**
- No new features, data, migrations or writes; no change to `domain/status.ts` rules or `tasks.apply`.
- No inline JavaScript, inline `style` attributes, or fonts and images from third parties.
- No new place that marks replies seen; only `?panel=messages` does (AD-15).
- No dark mode, emoji, or extra ornament beyond the framed card, ❦ and the header stripe.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected |
|---|---|---|
| Greeting | 09:59 / 10:00 / 16:59 / 17:00 / 04:59 Oslo | «God morgen» / «God dag» / «God dag» / «God kveld» / «God kveld» |
| Greeting across DST | 2026-03-29 00:30Z and 01:30Z | Oslo hour 1 and 3 |
| Week groups | Today Tuesday 10 Nov; tasks due 10, 15, 16, 22, 23 Nov | «Denne uka»: 10, 15; «Neste uke»: 16, 22; 23 in neither |
| Week groups | Today Sunday 15 Nov | «Denne uka»: only 15; «Neste uke»: 16–22 |
| Week groups | A due task already in «Trenger deg nå», or Done | In neither group |
| Event card | Past / today / no tasks | «Var ‹dato›», no pill / «I dag» / «Ingen oppgaver ennå», no bar |
| Double submit | Two POSTs with the same token while drafting | One event, one AI call, both redirect to it |
| Double submit | POST without a token | Creates the event as today |
| Double submit | Ola posts with Kari's token | A new event for Ola, never Kari's |
| Double submit | First POST has an error (422), then the corrected form with the same token | The form keeps the token; the corrected POST creates the event |
| Edit box | `?endre=<id>` of this event / another event / not a number | Box open under that task / full page without a box / full page without a box |
| Assign | «Gi oppgaven» with no helper | 422, «Velg en hjelper.» under the select |
| Messages | `GET /events/:id` with 2 new replies | Preview shown, still «2 nye» after reload; only `?panel=messages` marks them seen |
| Task list card | `/events/:id` / `?endre=<id>` of this event / edit box error / no tasks | Closed / open with the box / open with the error / open with the empty state |
| Helpers card | 2 helpers / 0 helpers / add form error | Closed / open with the form / open with the error |
| Done tasks | Event with done and not-done tasks | «Ferdig» group last; each done row one line with «Frist ‹dato›» and «Endre» |
| Helper page, done | Ola has 1 done and 2 open tasks in one event | The done task last, compact, no buttons |
| Helper banner | 1 / 3 / 0 unanswered | «1 oppgave venter …» / «3 oppgaver venter …» / no banner |

</frozen-after-approval>

## Code Map

- `public/styles.css` (608 lines) -- rewrite from tokens; keep the `/* helper page` … `/* end helper page */` markers that `tests/helperPage.test.ts:131` reads.
- `src/views/*.ejs`, `src/views/partials/{top,helper-top,event-tabs,bottom}.ejs` -- every page; `event.ejs` (196 lines) is the main restructure (today: info box, panels, a form per task).
- `src/routes/organizer/events.ts` -- `renderEvent` builds `panels`; add the top cards, week groups, `?endre` and the assign error (D7); `POST /events` gets the token (D1). `STATUS_LABELS` and `ACTION_LABELS` stay.
- `src/routes/organizer/overview.ts`, `summaryText.ts` -- overview cards, greeting, «om N dager», D4 texts; reuse `overviewStatusText`, `newRepliesText`.
- `src/routes/helper.ts` -- header text (line ~100), banner count, grouping; keep the AD-6 headers and the `view=accepted` filter.
- `src/domain/dates.ts` -- add `osloHour`; reuse `osloDate`, `addDays`, `formatDateNb`.
- `src/domain/status.ts` -- read only: `needsHelper`, `urgent`, `eventSummary` (`past`, `daysToEvent`).
- `public/copy.js` -- D6; keep it a classic script with `'use strict'`.
- `.docs/planning-artifacts/architecture/architecture-MasterPlan-2026-10-24/ARCHITECTURE-SPINE.md` -- add AD-18 «Visual tokens».
- Tests that check old texts: `helperPage.test.ts` (lines 114, 124, 187, 201), `seed.test.ts:237`, `summaries.test.ts` (panel classes and «Vis svar», lines 227–410), `helpers.test.ts:187–241` (copy row), `events.test.ts:184` (tab class).

## Tasks & Acceptance

**Execution** (fixed order; each step starts with its tests, and each step is committed before the next starts):

*Steps 1–3: the design deliverable.*
- [x] **1. Tokens, fonts and components.** `public/fonts/*` (WOFF2 and `OFL.txt`), `public/styles.css` -- `:root` tokens, `@font-face`, and the shared components from `DESIGN.md` (header, tabs, buttons, inputs, pills, flash, cards, framed card, empty state, plain page).
- [x] **2. Every page uses them.** `src/views/partials/*`, `login.ejs`, `register.ejs`, `overview.ejs`, `event-new.ejs`, `event.ejs`, `helper.ejs`, `helper-invalid.ejs`, `test-inbox.ejs`, `404.ejs`, `error.ejs` -- the new classes and layout on the current content and structure; remove the old CSS. Update the tests in the Code Map whose markup changes.
- [x] **3. Locked with rule and test.** `tests/designTokens.test.ts` (AC 1), AD-18 in `ARCHITECTURE-SPINE.md`, and the keyboard test and 360 px check for the restyled pages recorded in `docs/traceability.md`.

*Steps 4–5: moved to a new story if time runs short before 1 December 2026.*
- [x] **4. Restructure and D3–D7.** `src/domain/dates.ts`, new `src/domain/overviewText.ts` (`osloHour`, `greeting`, `weekGroups`), `src/routes/organizer/overview.ts`, `summaryText.ts`, `events.ts`, `src/routes/helper.ts`, `overview.ejs`, `event.ejs`, `helper.ejs`, `public/copy.js` -- greeting, framed event cards with D4, «Trenger deg nå», Fremdrift with week groups (D3), helper rows (D6), Meldinger preview, read-only rows with `?endre` (D2, D5), the assign error (D7), the collapsible cards and the «Ny oppgave» card (D8), done tasks last and compact (D9), the helper page and reminder view. Tests: `tests/overviewText.test.ts`, `tests/eventView.test.ts` (with the D7 test), and the updates in the Code Map.
- [x] **5. D1 last.** `src/routes/organizer/events.ts`, `event-new.ejs`, `public/submit-once.js` -- the one-time token and the waiting state. Test: `tests/createOnce.test.ts`.

*After the steps:* README screenshots and «Ting å prøve», `docs/traceability.md`, `sprint-status.yaml`.

**Acceptance Criteria** (each names the test that proves it):
1. Given `DESIGN.md` and `public/styles.css`, then every color token exists in `:root` with the same value, no color literal appears outside `:root`, and no view has a `style` attribute. *Test:* `designTokens.test.ts`.
2. Given the matrix rows for greeting and week groups, then `greeting(osloHour(t))` and `weekGroups` return them. *Test:* `overviewText.test.ts`.
3. Given the seed data, then the overview shows the greeting and framed cards, and the D4 texts hold for past, today and empty events. *Test:* `summaries.test.ts`.
4. Given the event view, then «Trenger deg nå», Fremdrift with week groups, helper rows with «Kopier lenke» and no visible URL, the Meldinger preview, and read-only task rows are shown; `?endre` opens the «Alle oppgaver» card and one box with «Marker som ferdig» for any task not Done; «Alle oppgaver» and «Hjelpere» open and close as in D8, «Ny oppgave» is its own card, and done rows follow D9; the preview marks nothing seen. *Test:* `eventView.test.ts`, `summaries.test.ts`.
5. Given «Gi oppgaven» posted with no helper chosen, then the response is 422, «Velg en hjelper.» is shown under that task's select, and the task is unchanged (D7). *Test:* `eventView.test.ts`.
6. Given two concurrent `POST /events` with one token, then one event is created and both redirect to it; a token from another organizer, or one whose form failed validation, does not join the requests. *Test:* `createOnce.test.ts`.
7. Given Ola's link, then the neutral header, greeting, banner with singular, grouping, «Svar ønskes», «Ja, jeg tar den» and the stale-answer message are shown, and done tasks come last and compact (D9); the helper styles keep no width above 360 px and buttons at least 48 px. *Test:* `helperPage.test.ts`.
8. Given `npm test`, `npm run typecheck` and `npm run lint`, then all are green and no test uses the network.

## Definition of Done

From `CLAUDE.md`. The story is done when:

1. Acceptance criteria 1–8 are met (or, if steps 4–5 were moved, 1, 7 and 8 for the restyled pages, and the move is recorded), and `docs/traceability.md` maps each to its code and tests.
2. The tests were written first, and `npm test` and `npm run typecheck` are green.
3. Input is validated (`?endre`, the create token, the assign helper), errors give understandable Norwegian messages, and no secret is added.
4. **Keyboard test, done manually and recorded with date in `docs/traceability.md`:** on the overview, event view (with an open edit box), new event, helper page and test inbox, every control is reachable with Tab in reading order, focus is always visible, `<details>` open with Enter/Space, and every action works without a mouse.
5. **360 px check, done manually and recorded with date in `docs/traceability.md`:** the same pages at 360 px wide have no sideways scrolling, tabs wrap, task rows follow D5, and buttons are easy to tap.
6. Every page uses the new stylesheet; AD-18 is in `ARCHITECTURE-SPINE.md`; no dead CSS, views or leftovers from the old layout.
7. README (with new screenshots) and planning docs are updated; changes from this spec are in Spec Change Log; `sprint-status.yaml` is `done` after merge.
8. Work on `story/5-1-build-the-porselen-design` in small commits, merged through a pull request that says how it was tested and which faults were found in AI-generated code; each corrected, rejected or clarified AI suggestion is in `docs/ki-logg.md`; `npm run lint` passes before each commit.

## Implementation Notes

**Step 1 (2026-11-10).**
- **Test first:** `tests/fonts.test.ts` checks that the four `@font-face` rules (Lora 400, Source Sans 3 400 and 600, Dancing Script 500) point to files served from `/fonts/` as `font/woff2`, that each family has its `OFL.txt`, and that the stylesheet loads nothing from another origin. Three of its four tests failed before the fonts existed.
- **Fonts:** latin-subset WOFF2 files and the OFL licence from the npm packages `@fontsource/lora` 5.3.0, `@fontsource/source-sans-3` 5.3.1 and `@fontsource/dancing-script` 5.3.0, copied into `public/fonts/<family>/`. No npm dependency was added. Lora has only weight 400, because `DESIGN.md` says Lora is never bold.
- **Stylesheet:** `public/styles.css` now starts with `@font-face`, the `:root` tokens named after `DESIGN.md` (`--color-*`, `--font-*`, `--type-*`, `--radius-*`, `--space-*`, and single-value component tokens such as `--focus-ring-*`, `--flash-*` and `--card-frame-inset`), the base styles and the shared components (header with stripe, tabs that wrap, cards, `card-framed` with ❧, `card-action`, buttons, inputs, pills, progress bar, flash, label caps, empty state, plain page). Ornaments use `content: '❧' / ''`, so screen readers skip them.
- **Bridge to step 2:** the page rules from before the redesign are kept below the components. The old variable names (`--bg`, `--accent`, …) are temporary aliases for the new tokens, so every page already uses the Porselen colors and fonts without broken layout. Step 2 replaces those rules and removes the aliases.
- **Verified:** `npm test` (21 files, 344 tests), `npm run typecheck` and `npm run lint` are green.

**Step 2 (2026-11-10).**
- **Test first:** `tests/stylesheet.test.ts` checks that every class a view uses (including classes built from data, such as `status-<status>`) is styled, that the old aliases are gone, and that every `var(--…)` is defined. It failed before the step: the aliases were there, and `event.ejs` used `.helpers`, `.tasks`, `.panels`, `.reply-head` and `.reply-body` with no rule.
- **Kept class names where tests pin the markup.** The tests check exact markup such as `class="badge">Ny<`, `panel panel-todo`, `status status-open` and `helper-status status-…`, and most of that markup is replaced in step 4. So in step 2 the existing class names are restyled with tokens and the component look (the status words, `.attention` and `.badge` are pills; the `<progress>` element is dark beige on the line track), and component classes are used where markup is not pinned: framed cards on the overview, the event details and the panels; `button-danger` for «Slett» and `button-secondary` for «Marker som ferdig» and «Tildel»; `label-caps` for the group labels; `plain-page` for 404, error and the invalid link. No existing test had to change.
- **Test hooks:** `panel-done`, `panel-todo`, `panel-timeline` and `panel-messages` style nothing and only mark panels for `summaries.test.ts`. They are listed as temporary hooks in `stylesheet.test.ts` and go with the panels in step 4. The unused `.helpers` and `.tasks` classes were removed from the markup.
- **Old CSS removed:** every page rule from before the redesign is rewritten with tokens; the aliases are gone; no color literal is left outside `:root`.
- **Verified:** `npm test` (22 files, 348 tests), `npm run typecheck` and `npm run lint` are green.

**Step 3 (2026-11-10).**
- **Test first:** `tests/designTokens.test.ts` (AC 1) checks that every `DESIGN.md` color exists as `--color-<name>` in `:root` with the same value, that no color literal is used outside `:root`, that font families, radii and spacing outside `:root` and `@font-face` use only `var(--…)`, `0` or `auto`, and that no view has a `style` attribute. It failed on six spacing literals, which now use tokens (`--space-card-gap` for the card padding, `--space-1` for the pill padding and reply margins, `calc` with `--border-width` in `.visually-hidden`).
- **Mutation check:** with `--color-navy` changed by one digit, the token test failed; with a hard-coded color added to `.muted`, the literal test failed. The file was restored afterwards.
- **Rule:** AD-18 «Visual tokens lock the look» is added to `ARCHITECTURE-SPINE.md`, with a row in the Capability → Architecture Map.
- **Manual checks:** the keyboard test and the 360 px check are listed in `docs/traceability.md` as not run yet; they are done by the user. Step 3 is ticked when they are recorded.
- **Verified:** `npm test` (23 files, 352 tests), `npm run typecheck` and `npm run lint` are green.

**Step 4 (2026-11-17).**
- **Test first:** `tests/overviewText.test.ts` (AC 2) and `tests/eventView.test.ts` (AC 4, AC 5, with a D7 test for the edit box and one for the «Trenger deg nå» row), plus the AC 7 changes in `helperPage.test.ts`, were committed failing in `06ecc7f`. The older tests that checked the removed markup were changed after the user approved the list (`6b953ea`).
- **Domain:** `osloHour`, `formatDayNb` and `isoWeekday` in `dates.ts`; `greeting`, `overviewSentence`, `weekGroups` and `byDay` in the new `domain/overviewText.ts`.
- **Overview:** the greeting with the organizer's name, one sentence, and one framed card per event as one link (D4). `overviewStatusText` no longer has a past branch, because a past event has no pill.
- **Event view:** `renderEvent` builds the rows for «Trenger deg nå», Fremdrift, Hjelpere, Meldinger and «Alle oppgaver». The panels, `todoText` and their CSS are gone. `STATUS_LABELS` now holds the words from the status vocabulary. `?endre` is parsed with the same id rule as the routes; another event's task or a bad value opens no box. D7 checks the task first, so another event's task is still a 404; `fra=trenger` puts the error on the «Trenger deg nå» row when the task is there, otherwise in the edit box. The helper's message on a declined or can't-do row and the Meldinger preview come from `services/messages.recentReplies`, which only reads (AD-15). The «Kopier lenke» button is always shown; «Vis lenken» is the fallback without JavaScript.
- **Helper page:** the texts and order from AC 7; the banner counts Open tasks on the full page only. `<progress>` is styled as an element, because the tests lock `<progress value=…>`.
- **Deviation:** the confirmation after a helper answers is still «Takk! Svaret ditt er lagret.», not «Takk! Kari ser at du tar «‹oppgave›».» (EXPERIENCE.md → State Patterns). It needs the task in the redirect query and changes the notice routes that AC 7 does not name. It is listed as a possible item in Story 3.3 in `epics.md` (user, 2026-11-17), because 3.3 changes the same answer flow.
- **Verified:** `npm test` (25 files, 414 tests), `npm run typecheck` and `npm run lint` are green. Two more older tests had to follow the new cards, with the user's approval (`087715e`): `helpers.test.ts` read «Hjelpere (5 av 5)» as one text, and a `summaries.test.ts` test read the reply order across the whole page, while «Trenger deg nå» now shows the helper's message higher up.
- **Reviewed by the user (2026-11-17):** after a fresh `npm run seed`, the user looked through the event view and the helper page in the running app and found them correct. This is a visual review of step 4, not the keyboard test or the 360 px check in Definition of Done 4–5, which are still done after step 5.

**Step 5 (2026-11-30).**
- **Test first:** `tests/createOnce.test.ts` (AC 6) was committed failing in `2fa7b89` (9 of 11; the two that passed check that a request without a token, or with a malformed one, works as before). `draftPlan` is replaced by the real mock plan behind a 100 ms wait, so two requests overlap while drafting and the AI calls can be counted without the network.
- **Code:** the new `src/routes/organizer/createOnce.ts` holds the token (18 random bytes as base64url), the check of its form and the map from organizer and token to the pending `createEvent` (`f7f0cc9`). The map is made once per router, so each app in the tests has its own. The expiry uses the app's `Clock` (AD-4); old entries are removed on the next create. `POST /events` keeps a valid token when the form is shown again with an error. `public/submit-once.js` is a classic script like `copy.js`: on submit it disables the button, shows «Lager utkast …» and stops a second submit; `pageshow` restores the button when the browser brings the page back from its cache.
- **Test corrected:** the test required `'use strict'` on the first line, but `copy.js` has a comment first and the directive inside the function. The test now accepts that pattern (`c2ba7f8`).
- **Mutation check:** with the lookup of a pending create switched off, the overlap test and the repeat test failed. The file was restored afterwards.
- **Not tested:** that an entry expires after 10 minutes. It is listed as an open item in `.logs/fdhimolde/issues.md` (user, 2026-11-30). Tested after the code review on 2026-12-08 (`d691f45`).
- **Verified:** `npm test` (26 files, 431 tests), `npm run typecheck` and `npm run lint` are green.

## Spec Change Log

- **2026-11-17, new deadlines (user).** The design deadline of 12 November 2026 and the app deadline of 14 November 2026 are gone. The app has an internal deadline of 1 December 2026 and is delivered by 15 December 2026 at the latest (assumed; the examiner has given no date); the reflection task is due 15 December 2026. The design part no longer has its own deadline. Changed in Intent, the order and cut rule, and the step headings under Tasks & Acceptance; the scope and the order of the steps are unchanged. See `docs/ki-logg.md` (Nye frister).
- **2026-11-17, changes after testing (user).** After trying steps 1–3, the user asked for collapsible «Alle oppgaver» and «Hjelpere» cards, a separate «Ny oppgave» card, and done tasks last and compact on the event view and the helper page. Added as D8 and D9 in step 4, with matrix rows and AC 4 and 7 extended. The user chose to show the deadline on done tasks instead of the date they were done, so no migration is needed and Boundaries are unchanged; done rows keep «Endre» (user). FR-16 is unchanged: «Marker som ferdig» stays in the edit box and on the «Trenger deg nå» rows. The keyboard test and the 360 px check are done after steps 4–5, when the pages are final (user). `EXPERIENCE.md` and `DESIGN.md` are updated first.
- **2026-11-17, step 4 before building (user).** «Neste frist» is no longer shown: PRD FR-20 was changed on 2026-11-10 so that the week groups in Fremdrift cover the next deadline, and `epics.md` FR20 now says the same. `summary.nextDeadline` stays in `domain/status.ts`, which this story does not change. «Ombestemt deg? Endre svaret» on the helper card is not a deviation: it belongs to Story 3.3 (FR-14), because the helper cannot change an answer before then, and the design is recorded in `EXPERIENCE.md` → Helper task card and in Story 3.3 in `epics.md`. D7 works from both places that have a helper select: the edit box, and the «Trenger deg nå» row through a hidden field `fra=trenger`; each has its own test in `eventView.test.ts`. Existing tests that checked the old markup were changed after the user approved the list (`6b953ea`).
- **2026-11-30, two more D1 cases (user).** While writing `createOnce.test.ts`, the AI added two cases the spec did not name: a token only joins requests from the organizer it was given to, and a form with an error does not use up its token. The user accepted both and the field name `createToken`. Added to D1, the matrix and AC 6. The user chose not to test the 10-minute expiry now; it is an open item in `issues.md`.
- **2026-12-04, fixes after the manual test (user).** The manual test and the keyboard test on 2026-12-02 found five issues. (1) A task with a close deadline that Kari had just given to a new helper stayed in «Trenger deg nå» and never reached Fremdrift, because FR-21 counted it at once. The user chose to give the new helper until the next Oslo day; FR-21, AD-3 and `epics.md` are changed (`3d33fa3`). (2) Urgent rows had only «Marker som ferdig». The user chose to give them the same helper select as the other rows, which changes the D4 row in `EXPERIENCE.md` and one assertion in `eventView.test.ts` (`5a7a0ea`). (3) «Marker som ferdig» jumped to the top of the page. Both task buttons now send a hidden `fra` field and return to `#trenger-deg` (the main column) or `#tasks-card`; the AI added «Gi oppgaven» because it jumped the same way (`5a7a0ea`). (4) The event cards on the overview hid the focus ring, because the `.card-framed` frame is an outline too (`3cd06dc`). (5) Per shown by email is not a bug: Story 1.6 seeds him with no name on purpose, and the user chose to keep it.
- **2026-12-04, manual tests recorded (user).** The keyboard test (DoD 4) and the 360 px check (DoD 5) were run on 2026-12-02 and are recorded with date in `docs/traceability.md`: one keyboard finding, fixed in `3cd06dc`; 360 px passed. On 2026-12-04 the user checked in the browser that the focus ring shows on the event cards and that the page stays in place after «Marker som ferdig» and «Gi oppgaven». Step 3 is checked off. README has new screenshots in `docs/skjermbilder/` and a «Ting å prøve» list rewritten for the new layout.

- **2026-12-08, fixes after the code review (user).** The review found that the one-day rule from 2026-12-04 hid an overdue task given today, so FR-21, AD-3 and `epics.md` now say that a past deadline needs a helper at once (`4c591dd`). «Lagre» and «Slett oppgaven» in the edit box now return to «Alle oppgaver» like the other two buttons (`7ca966a`). `submit-once.js` gives the form a new token when the page comes back from the back/forward cache (`dfd335a`). AD-18 and `DESIGN.md` now cover max widths (`1937fc9`). See Review Triage Log.

## Review Triage Log

Review 1 (2026-12-08), four layers: blind hunter (BH), edge-case hunter (ECH), verification gap (VG) and acceptance auditor (AA). The diff is `origin/main...19758ee` for `src`, `public` (without fonts), `tests`, `.docs`, `docs` (without screenshots) and README, 5 479 lines; `.logs` was left out. 47 findings: 15 kept, 32 rejected (rows 16–22 group the rejected ones by cause). The findings were shown to the user before any fix, and the user chose the fix for #1, #2 and #4. Tests were written first; each fix is its own commit.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|---|---|---|---|---|
| 1 | ECH, BH | An Open task past its deadline that Kari gives away today is in neither «Trenger deg nå» nor the week groups until tomorrow | medium | `needsHelper` gave a task given today one day (`3d33fa3`), and `weekGroups` drops `deadline < today`. A test in `status.test.ts` asserted the hidden case. | decision → fixed: a past deadline needs a helper at once (user), `4c591dd` |
| 2 | ECH | After «Tilbake», «Nytt arrangement» comes back from the back/forward cache with the same token, so a second event sent within 10 minutes joins the first | medium | `submit-once.js` re-enabled the button on `pageshow` but kept the hidden `createToken`; `createOnce` returns the first result for the same key. | decision → fixed: a new token in the browser on `pageshow` (user), `dfd335a` |
| 3 | AA, BH | Planning docs disagree with the code: `sprint-status.yaml` (date and «Steg 1–3»), the traceability intro and no AC 8 row, the old deadlines in `epic-5-context.md`, «AD-18 (to add)» in Design Notes, and `public/` in the README tree | low | Each checked in the file. | patch → fixed |
| 4 | BH | «Lagre» and «Slett oppgaven» in the edit box still jump to the top; `5a7a0ea` fixed only the other two buttons | medium | `events.ts`: both routes redirected to `paths.event`. | decision → fixed: all four buttons send `fra=oppgaver` (user), `7ca966a` |
| 5 | VG | No test has two replies on a task in «Trenger deg nå», so a reversed order in `recentReplies` would ship green | medium | `eventView.test.ts` inserted one message per task. | patch → test added, `47da023` |
| 6 | BH | This Review Triage Log was empty | low | The PR must show which faults were found in AI-generated code (DoD 8). | patch → this table and `docs/ki-logg.md` |
| 7 | BH | Fields with an error have no `aria-invalid="true"` | low | `errorAttrs` in `event.ejs` set only `aria-describedby` and `autofocus`. | patch → `46d7daf` |
| 8 | BH | The 2026-12-04 rows in `ki-logg.md` say «Brukeren …», the earlier ones «Jeg …» | low | The rows read as written by the AI. | patch → rewritten in first person |
| 9 | VG | The `copy.js` entry in `deferred-work.md` still describes the «Kopiert!» label | low | D6 replaced it with «Lenken er kopiert». | patch → entry updated |
| 10 | AA | `.form-card` and `.helper-page` have literal `max-width` (560px, 640px), and the AD-18 test does not check `max-width` | low | `styles.css:467` and `:889`. | patch → tokens `form-max` and `helper-max`, `1937fc9` |
| 11 | VG, AA, BH | The 10-minute expiry of a create token is not tested | low | Deferred on 2026-11-30 because it «needs fake time with supertest», but `createOnce` takes a `Clock`. | patch → `d691f45` |
| 12 | VG | `copy.js` and `submit-once.js` are tested only as source text | medium | No DOM test environment in the repo. | defer → `deferred-work.md` |
| 13 | BH | Singular/plural text is written in four places | low | `countText`, `waitingText`, `days`, `numberWord`. | defer → `deferred-work.md` |
| 14 | BH | «Marker som ferdig» and «Endre» in `.button-quiet` may be small tap targets at 360 px | maybe-false | `min-height: auto; padding: 0`. Not measured. | defer → the user checks it at 360 px |
| 15 | AA | Boundaries say «no change to `domain/status.ts` rules», but it was changed in `3d33fa3` and `4c591dd` | low | Both changes are in the Spec Change Log; the Boundaries section is frozen. | defer → `deferred-work.md` |
| 16 | ECH, BH | After a button in the edit box, `#tasks-card` lands on a closed card | false | D8: no parameter keeps a card open after other actions; the flash says what happened. The fix would edit the spec. | reject |
| 17 | ECH | The edit box preselects the wrong helper when the task's helper is no longer on the event | false | No route removes a helper from an event. | reject |
| 18 | AA | Login, register and the test inbox keep their old markup | false | Step 2 allows keeping class names where tests pin the markup; the pages are restyled through tokens. | reject |
| 19 | AA | `STATUS_LABELS` words changed; the helper's thank-you text is not the one in `EXPERIENCE.md` | false | Both explained in the Step 4 notes (status vocabulary; thank-you text moved to Story 3.3). | reject |
| 20 | BH, ECH | `recentReplies` reads every message of the event on each load | low | Messages per event are few (tens); the fix adds a second query. | reject |
| 21 | ECH | Rare inputs: unbounded token map within 10 minutes, a submit stopped by the user leaves the button disabled, an emoji first in a name, a `helperId` of spaces gives 404, a stale «Lenken er kopiert» after a later clipboard failure, negative waiting days with a skewed clock | low | Each needs an unusual action or a crafted request, and the fix adds guards. | reject |
| 22 | BH | `var` mixed with arrow functions in the browser scripts | low | Biome passes; the scripts are classic scripts on purpose. | reject |

## Design Notes

AD-18 was added to `ARCHITECTURE-SPINE.md` in step 3. The rule there is the one in force: it also covers `--font-*`, `--type-*` and `--radius-*`, names `stylesheet.test.ts` and `fonts.test.ts`, and since the code review on 2026-12-08 includes max widths.

## Verification

**Commands:**
- `npm test` -- all tests pass, none uses the network
- `npm run typecheck` -- no errors
- `npm run lint` -- no errors

**Manual checks:** the keyboard test and the 360 px check in Definition of Done 4–5, recorded in `docs/traceability.md`.
