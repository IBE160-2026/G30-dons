# Deferred Work

The two Story 1.1 items that belong to Story 1.7 (foreign keys on Turso, HTTPS with `TEST_MODE=false`) moved to Story 1.7 in `.docs/planning-artifacts/epics.md` on 2026-10-28.

- source_spec: `.docs/implementation-artifacts/spec-1-1-project-setup-and-organizer-login.md`
  summary: Add a process-level smoke test that starts `src/server.ts` and checks that migrations ran and `/health` answers.
  evidence: Removing `runMigrations` from `server.ts` breaks no test today, because the test helper migrates on its own. Verified manually with `npm start` in Story 1.1.

- source_spec: `.docs/implementation-artifacts/spec-1-2-create-events-from-templates-and-edit-the-plan.md`
  summary: Add a failure-path test proving that `createEvent` leaves no event row when inserting its tasks fails.
  evidence: Replacing `db.transaction` in `src/services/events.ts` with sequential inserts breaks no test today. Forcing a mid-transaction failure needs a seam (for example an injectable `createPlanTasks`); add it with Epic 2's `draftPlan` path.

- source_spec: `.docs/implementation-artifacts/spec-1-3-add-helpers-assign-tasks-and-copy-links.md`
  summary: Check that two simultaneous add-helper requests (double-click, or a fifth and sixth at once) cannot give a 500 from a UNIQUE/PK constraint or link a sixth helper.
  evidence: `addHelperToEvent` selects, counts, then inserts inside `db.transaction`; whether that transaction holds a write lock (`BEGIN IMMEDIATE`) under drizzle + libsql was not verified. Settle with a test firing parallel posts; if it fails, pass `{ behavior: 'immediate' }` and map constraint errors to `helper_already_on_event`. Unverified; would be medium if true.

- source_spec: `.docs/implementation-artifacts/spec-1-3-add-helpers-assign-tasks-and-copy-links.md`
  summary: Run the manual browser check of **Kopier lenke** (clipboard write, "Kopiert!" label, select-field fallback) before Story 1.3 is accepted, or add a DOM test environment.
  evidence: The automated tests only check that `copy.js` is served and contains the expected strings; the repo has no jsdom/happy-dom or browser runner.
  status: Clipboard write checked manually in a browser on 2026-10-28, after the `copy.js` change in `261b8d6`: the link is copied correctly (recorded in `docs/traceability.md`). The "Kopiert!" label and the select-field fallback were not part of that check.
  update 2026-12-08: Story 5.1 replaced the «Kopiert!» label with the «Lenken er kopiert» line in `role="status"` (D6) and added `public/submit-once.js` (D1). Both are still checked only as source text; see the Story 5.1 code review entry below.
  status 2026-12-08: closed. Story 5.1 replaced the label with «Lenken er kopiert», the keyboard test on 2026-12-02 used the copy button, and the DOM-test entry from the Story 5.1 code review below covers the rest.

- source_spec: `.docs/implementation-artifacts/spec-2-1-ai-plan-draft-with-mock-and-fallback.md`
  summary: Store the plan source (`ai`, `mock` or `fallback`) on the event if a later story needs it, for example to show it after the flash is gone or to count fallbacks.
  evidence: Decision D5 (approved 2026-10-28) shows the source only in the flash after the event is created; no `plan_source` column and no migration in Story 2.1. Once the flash is read, the app cannot tell which plan an event got.

- source_spec: `.docs/implementation-artifacts/spec-3-1-reminders-and-the-test-inbox.md`
  summary: Decide how to avoid a burst of old reminders when real email is switched on late (Story 3.2), for example by skipping reminders whose deadline has passed or that fell due more than a few days before the first real run.
  evidence: Decisions D4 and D5 (approved 2026-11-07) together mean that with `MAIL_TRANSPORT=disabled` no reminder is claimed, and a late run sends every due reminder, also for passed deadlines. If the app runs for weeks with email disabled and Gmail is then enabled, the first run can send many old reminders at once, some about deadlines that have already passed. In test mode the same applies to the first click on **Send påminnelser nå** (12 for the seed data, which is expected). Settle it in Story 3.2 before the friends test.
  status 2026-12-08: Story 3.2 is cut for the delivery (PRD §8), so this is not needed now. Kept for a later deployment.

The next three items come from the review of the UX design «Porselen» (2026-11-10). They belong to the design story that builds `DESIGN.md` and `EXPERIENCE.md`. Status 2026-11-10: all three are acceptance criteria in Story 5.1 in `epics.md`.

- source_spec: `.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/review-rubric.md` (§2, medium)
  summary: Split the component tokens in `DESIGN.md` into single values (for example `border-width`, `border-color`), and add tokens for the focus ring and the flash, when the tokens become CSS variables in `public/styles.css`.
  evidence: Values like `1px solid {colors.navy}`, `height: 6px (overview), 10px (event view)` and `extends` cannot be flattened by a token resolver. They only matter once code reads the tokens, which happens in the design story.
  status 2026-12-08: resolved in Story 5.1, step 1: `:root` has single values such as `--border-width`, `--focus-ring-*` and `--flash-*` (AD-18).

- source_spec: `.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/review-rubric.md` (§3, medium)
  summary: Decide how the tab row behaves with many events at 360 px (wrap or scroll), and the anatomy of a task row on a phone. Write it in the UX section of the design story's spec.
  evidence: `EXPERIENCE.md` → Responsive only says that task rows drop the helper column at 360 px, and nothing about tabs. Both are easier to settle against the real layout than on paper.
  status 2026-12-08: resolved in Story 5.1, D5: the tab row wraps and a task row has two lines at 360 px; the 360 px check passed on 2026-12-02.

- source_spec: `.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/review-rubric.md` (§4, low)
  summary: Specify the event card on Oversikt for an event whose date has passed, an event today and an event with no tasks («0 av 0 ferdig»).
  evidence: FR-21 leaves past events out of Urgent and Needs a helper, but the card text («om N dager», the progress bar) is not defined for these cases. The wording depends on the current rules in `src/services/summaries.ts` and should be decided and tested in the design story.
  status 2026-12-08: resolved in Story 5.1, D4: «Var ‹dato›» with no pill, «I dag», and «Ingen oppgaver ennå» with no bar, tested in `summaries.test.ts`.

## Deferred from: code review of spec-5-1-build-the-porselen-design (2026-12-08)

- source_spec: `.docs/implementation-artifacts/spec-5-1-build-the-porselen-design.md`
  summary: Run `public/copy.js` and `public/submit-once.js` in a DOM test environment (jsdom or happy-dom): «Lenken er kopiert» is announced after a copy, a clipboard failure opens «Vis lenken» and selects the field, and a second submit is stopped.
  evidence: The tests only check the source text and that the files are served. Inverting the `aria-busy` check or calling `fallback` on success keeps every test green. Only the `pageshow` path of `submit-once.js` is run, with stubs in `node:vm` (`dfd335a`). The manual keyboard test in `docs/traceability.md` covers the rest. The server-side token is the real guard against duplicate events.

- source_spec: `.docs/implementation-artifacts/spec-5-1-build-the-porselen-design.md`
  summary: Gather the singular/plural text into one domain helper with one test.
  evidence: «Singular for one» is written four ways: `countText` in `src/routes/organizer/events.ts`, `waitingText` in `src/routes/helper.ts`, `days` in `src/routes/organizer/summaryText.ts`, and `numberWord` with its ternaries in `src/domain/overviewText.ts`. They agree today and each is tested, but a new rule would have to be changed in four places.

- source_spec: `.docs/implementation-artifacts/spec-5-1-build-the-porselen-design.md`
  summary: Note in spec 5.1 that the Boundaries line «no change to `domain/status.ts` rules» was renegotiated.
  evidence: `status.ts` was changed on 2026-12-04 (`3d33fa3`) and 2026-12-08 (`4c591dd`), with the user's approval, and both are in the Spec Change Log. The Boundaries section is frozen («do not modify unless human renegotiates»), so it still says «Never», and the Code Map calls `status.ts` read only. Settle when the spec is set to done.

## Deferred from: the Docker test before delivery (2026-12-08)

- source_spec: `.docs/implementation-artifacts/spec-5-1-build-the-porselen-design.md`
  summary: Show «Lenken er kopiert» next to the «Kopier lenke» button that was pressed, not only on the shared status line under the helper list.
  evidence: In the Docker test on 2026-12-08 the user did not notice the message at first: it sits on one `role="status"` line under the whole list (`#copy-status` in `src/views/event.ejs`), and with four helpers that is well below the button. It is there when you look for it, and the copying works, so the user chose to keep it as it is for the delivery (D6 in spec 5.1).
