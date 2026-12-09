---
title: "PRD: MasterPlan"
status: final
created: 2026-10-19
updated: 2026-12-09
---

# PRD: MasterPlan

## 0. Document Purpose

This PRD defines version 1 of MasterPlan for the IBE160 course project (solo; deadlines in §8). It builds on the product brief (`.docs/planning-artifacts/briefs/brief-MasterPlan-2026-09-25/brief.md`) and the teacher's feedback. Four user journeys (UJ-1 to UJ-4) describe the product. The Glossary fixes the vocabulary. Features carry functional requirements (FR-1 to FR-33), each with testable consequences and a priority: **Must** (the core loop the friends test needs) or **Should** (built if time allows, cut in the order given in §8). Technology detail is in `addendum.md`. The visual design and the page behaviour are in the UX design (`.docs/planning-artifacts/ux-designs/ux-MasterPlan-2026-11-10/DESIGN.md` and `EXPERIENCE.md`, 2026-11-10), which wins over the UX notes in `addendum.md`. `[ASSUMPTION: …]` marks points not yet confirmed.

## 1. Vision

MasterPlan is a web app for non-planners who must organize a big private event, such as a wedding or a bachelorette party. Its promise: **every task has someone responsible for it, and nothing is forgotten without someone noticing.** The AI drafts the plan, the organizer assigns each task to a helper, helpers answer from a link without logging in, email reminders keep them on track, and the organizer sees what is stuck early enough to fix it.

Today these events run on group chats and memory, and **nobody follows up**. Helpers forget, and the organizer finds out too late. General task tools assume a planner, but the organizer "doesn't want a project-management tool". MasterPlan gives her a starting plan instead of a blank board, and a way to make others follow through. It has no technical moat. Its edge is a clear focus on one user and one problem.

## 2. Users

- **Organizer:** a private individual in charge of one or more events, on a desktop browser, with a login.
- **Helper:** a friend or family member identified by email, on a phone browser, with no login in v1.
- **Examiner:** runs the app locally in test mode to assess it.

Users outside v1: see Out of scope in §8.

## 3. User Journeys

### UJ-1: Kari sets up both events and sends out the tasks

*Organizer, desktop web.*

Kari is the maid of honor and plans both the wedding and the bachelorette party. She is overwhelmed and needs one place to send out tasks and follow both events.

1. Kari creates an account and logs in on her laptop.
2. She creates two events from the **Wedding** and **Bachelorette party** templates and fills in their fields.
3. The AI makes a plan draft for each event. If the AI fails or returns an invalid plan, the template's default plan is used, and Kari is told.
4. She adds, changes or deletes tasks.
5. She adds up to five helpers per event by email and assigns each task to one helper.
6. She sends each helper's link by email from MasterPlan, or copies it into a chat. (In the delivered version she copies the link: sending it by email, FR-10 email part, is cut with Epic 4 on 2026-12-08, see §8.)
7. **Outcome:** both events are planned, and every task has been sent to a named helper.

### UJ-2: Ola answers his tasks and reports back

*Helper, phone, no login.*

Ola is the best man and helps with both events. Kari sends him his link on Messenger.

1. Ola taps the link, and the page opens with no account. The header reads: *"You have been invited to help with Wedding and Bachelorette party"*, with a short handwritten greeting from Kari under it. (Changed from "Kari has invited you to organize …" in the UX design on 2026-11-10: a neutral header, with Kari named in the greeting.)
2. The page lists all his tasks from both events, grouped by event, and the ones he has not answered stand out. Each shows the task title and its deadline, with **Yes, I'll take it / No** buttons and an optional message. (Changed from the sentence "Kari wants you to … by [date]" in the UX design on 2026-11-10.)
3. Ola answers each task, sometimes with a message. Kari sees it the next time she loads her pages.
4. When he has bought the napkins, he marks the task **Done** on the same page.
5. For accepted tasks he has not finished, he gets a reminder email 14 days after his yes or 3 days before the deadline, whichever comes first. Its link shows only those tasks.
6. He marks each one **Done** or **Can't be done**, with an optional message. Kari sees it the next time she loads her pages.
7. **Outcome:** Kari sees, task by task, what is done and what is in trouble, early enough to reassign. Had Ola not answered within 7 days, his tasks would be flagged for Kari to follow up. He would get no automatic reminder.

### UJ-3: Kari checks progress and fixes what is stuck

*Organizer, desktop web, a few weeks later.*

1. Kari logs in. The first page shows which event needs attention: *Wedding: 2 urgent · Bachelorette party: all on track.*
2. She opens the **Wedding** tab. The title line shows the date, days to go, place and guest count, with the rest of the information one click away. First comes **Needs you now**, with the tasks in Needs a helper and the Urgent ones; then **Progress** with *12 of 30 done*, a count per status and the deadlines this week and next week. (Changed from the information box and collapsible panels in the UX design on 2026-11-10.)
3. In **Needs you now** she sees two tasks that need a helper. One was declined. Ola marked the other **Can't be done** and said why in a message.
4. She reassigns the first task and shares the link. The task disappears from the original helper's page. She does the second task herself and marks it **Done**.
5. She reads the new replies in the **Messages** card.
6. **Outcome:** nothing on the wedding is stuck without Kari knowing. Every open task has a helper or is done, and she can see what is due next.

### UJ-4: John, the examiner, runs MasterPlan in test mode

*Examiner, own computer, no project keys, paid accounts or internet-dependent services.*

1. John follows the README's Docker steps: he builds the image and starts it with the defaults from `.env.example`. The app starts on the first try in test mode, with a local database file and the seed data already loaded (FR-33). The Node Quick Start is the alternative without Docker.
2. He logs in as the test organizer. The first page shows two seeded events with shared helpers: *Bachelorette party: on track · Wedding: urgent, needs attention.* Seeded dates are relative to the seed day, so these statuses always hold.
3. In each event tab he sees tasks in every status and helpers who work on both events.
4. He clicks **View as helper** to open the helper page in a new tab. He also opens a seeded helper link in a private window, answers a task, and sees the overview update. (In the delivered version he opens the seeded helper links from the README: **View as helper** is one of the other FR-26 controls, cut with Epic 4 on 2026-12-08, see §8.)
5. He creates an event. With no AI key, he gets a fixed mock plan and a test-mode notice. He switches on the **simulated AI failure** and sees the template fallback and its notice. (In the delivered version the **simulated AI failure** switch is cut with the other FR-26 controls on 2026-12-08, see §8. The fallback is covered by the automated tests of FR-6.)
6. He clicks **Send due reminders now** and reads the reminder in the **test inbox**.
7. He runs the full automated test suite with one command, with no network, and gets a clear pass/fail summary.
8. **Outcome:** within a few minutes John has seen the whole core loop work. He can check each FR against its tests in the traceability table.

## 4. Glossary

All later sections use these terms exactly.

- **Organizer:** the logged-in user who owns 0..n events and creates and assigns their tasks. Has a name and an email address.
- **Helper:** a person, identified by email and with an optional name, who is assigned tasks. Organizer pages show the name, or the email if there is none. An event has at most five helpers. The same helper (same email) can work on several of one organizer's events.
- **Event:** an occasion the organizer plans, such as a wedding. Created from one template. Has a name, a date, a location, a guest count, general information and 0..n tasks.
- **Template:** a predefined event type (v1: **Wedding**, **Bachelorette party**) with input fields and a default plan.
- **Plan draft:** the list of tasks with deadlines that the AI proposes for an event. If the AI fails, the template's default plan takes its place.
- **Task:** one piece of work in an event, with a title, a deadline, at most one assigned helper, a status and 0..n messages.
- **Date:** event dates and deadlines are calendar dates without a time. Days are counted in Norwegian time (Europe/Oslo). "Due within 3 days" means the deadline is today or one of the next 3 days. "Past its deadline" means the deadline is before today.
- **Helper link:** a unique, unguessable URL, one per helper per organizer, that opens the helper page.
- **Helper page:** the page a helper link opens. It shows the helper all their tasks across the organizer's events, with no login.
- **Answer:** a helper's response to a task: first yes or no, then Done or Can't be done.
- **Message:** optional free text a helper attaches to an answer, visible to the organizer.
- **Task status:** exactly one of:
  - **Unassigned:** no helper. Every task starts here when drafted or added, and returns here when its helper is removed.
  - **Open:** assigned, not yet answered.
  - **Accepted:** the helper said yes.
  - **Declined:** the helper said no.
  - **Done:** finished. Set by the helper or the organizer.
  - **Can't be done:** the helper accepted but reports they cannot finish it.
- **Urgent:** an Accepted task that is due within 3 days or past its deadline.
- **Needs a helper:** a task that is Unassigned, Declined or Can't be done, or that is Open and either was assigned 7 or more days ago, is due within 3 days and was assigned before today, or is past its deadline.
- **On track:** an event with no Urgent tasks and no tasks in Needs a helper.
- **Reminder:** a fixed-text email to a helper about one Accepted task, containing a reminder link.
- **Reminder link:** a link that shows the helper only their Accepted tasks.
- **Overview:** the organizer's first page, with one summary per event.
- **Event view:** the organizer's page for one event (one tab per event), with the event details and the summary cards in FR-20.
- **New reply:** an answer, changed answer or message that the organizer has not yet seen. It counts as seen once she opens the full list of replies ("Show all replies") of that event.
- **Mock AI:** a fixed plan used instead of the language model when no AI key is configured.
- **Test mode:** a setting (on in `.env.example`) under which no email leaves the machine and the test inbox and test-mode controls are available. Used by examiners and automated tests.
- **Test inbox:** a page, available only in test mode and only to a logged-in organizer, that lists every email the app would have sent on her behalf.
- **Seed data:** the ready-made test organizer, events, helpers and tasks loaded by the seed command.

## 5. Features

### 5.1 Organizer account

Realizes UJ-1, UJ-3.

#### FR-1: Create account and log in · Must
The organizer can create an account with her name, email address and password, and log in and out.
- A login with a wrong password fails, and the error does not say whether the email exists.
- The overview, event views and editing pages require login.
- Helper pages ("Kari has invited you…") and reminders show her name.

#### FR-2: Organizer data isolation · Must
An organizer can see and change only her own events, tasks and helpers.
- When organizer A requests organizer B's event, by ID or by URL, access is refused.

### 5.2 Events from templates

Realizes UJ-1.

#### FR-3: Create an event from a template · Must
The organizer can create an event from the **Wedding** or **Bachelorette party** template by entering a name (defaulting to the template name), what, where, when (the event date), how many guests, what needs to be done, and other information.
- An event cannot be created without an event date, or with an event date in the past.
- After creation, the event appears on the overview and has its own event view.

#### FR-4: Several events at once · Must
The organizer can have several events active at the same time.
- With two events created, each event has its own tab.

#### FR-29: Edit event fields · Should
The organizer can change any event field after creation.
- The event date cannot be changed to a date in the past.
- Changing the event date does not move task deadlines.

#### FR-32: Delete an event · Should
The organizer can delete an event. Its tasks and messages are deleted with it.
- After deletion, the event's tasks no longer appear on any helper page.

### 5.3 AI-drafted plan

The AI drafts the plan from the template fields, and the organizer edits it freely. This is the only AI step in v1. Realizes UJ-1, UJ-4.

#### FR-5: Draft a plan with AI · Must
The system can produce a plan draft for an event from the template fields: a list of tasks, each with a title and a deadline. Drafted tasks are Unassigned.
- Every drafted task has a title and a deadline on or before the event date.
- Any deadline earlier than today is set to today. This applies to AI plans and template plans alike, and does not make a plan invalid.
- **Delivered scope (changed 2026-12-08, see §8 → Cuts for the delivery):** the AI chain is built and tested: the request without helper data (NFR-3), the mock plan when no key is set (FR-23), validation of every plan, the template fallback (FR-6) and the 30-second limit (NFR-6). The examiner runs the app in test mode without a key, so this is the path that is graded. The connection to a real language model (Story 2.2) is not built: it costs money. It can be added later through the existing provider interface (`PlanProvider` in `src/ai/index.ts`) with one new file, without changing the chain.

#### FR-6: Template fallback · Must
If the AI call fails, times out or returns an invalid plan, the system uses the template's default plan and tells the organizer.
- A plan is invalid if it has no tasks, or a task without a title, without a valid deadline, or with a deadline after the event date.
- When the AI is forced to fail (the test-mode simulated failure or a mocked error), the event is created with the default plan and a visible notice.

#### FR-7: Edit the plan · Must
The organizer can add, change and delete any task, including its title and deadline, at any time.
- Every task in a plan draft can be edited and deleted, and new tasks can be added as Unassigned.
- If a deadline changes, an unsent reminder for that task is rescheduled (FR-17).

### 5.4 Helpers and assignment

Realizes UJ-1, UJ-3.

#### FR-8: Add helpers by email · Must
The organizer can add up to five helpers to an event by email address, each with an optional name. A helper already added to another of her events is the same helper.
- Adding a sixth helper to an event is refused.
- Adding the same email to two events gives one helper with tasks in both events.

#### FR-9: Assign a task to a helper · Must
The organizer can assign an Unassigned task to exactly one of the event's helpers. The task becomes Open.

#### FR-10: Share the helper link · Must (copy) / Should (email)
For each helper, the organizer can copy the helper link to paste into a chat (Must), or send it by email from the app (Should).
- Copying puts the full helper link on the clipboard.
- Sending creates one email to the helper's address that contains the helper link.

#### FR-11: Reassign a task · Must
The organizer can reassign a task to another helper. The task becomes Open for the new helper.
- After reassignment, the original helper's link no longer shows the task, and the new helper's link shows it as Open.

#### FR-30: Correct or remove a helper · Should
The organizer can correct a helper's email address or remove a helper from an event.
- Correcting the email creates a new helper link. The old link stops working.
- Removing a helper makes that helper's tasks in the event Unassigned, and they disappear from the helper's page.

### 5.5 Helper page

Realizes UJ-2.

#### FR-12: Link access · Must
Anyone with a helper link can open the helper page without logging in.
- A helper link shows the tasks of that helper and no others.
- A changed, random or malformed link shows no tasks and reveals no data.
- The link token has at least 128 bits of randomness.
- The reminder link follows the same rules.
- Opening a helper link or reminder link never changes any data, because chat apps load links in the background to build previews. Only an explicit choice by the helper changes data.
- The server accepts a change only from the task's current helper, and only if the task's current status allows it. A change sent from a stale page, for example after a reassignment, is refused.

#### FR-13: Answer yes or no · Must
On an Open task, the helper can answer yes (task becomes Accepted) or no (task becomes Declined), with an optional message.
- After an answer, the event view shows the new status and the message, and counts it as a New reply.

#### FR-14: Change the answer · Should
The helper can change Accepted to Declined, or Declined to Accepted.
- After a change, the event view shows the new status and counts it as a New reply.
- Changing to Accepted restarts the 14-day reminder clock from the new yes (FR-17).

#### FR-15: Report Done or Can't be done · Must
On an Accepted task, from the helper page or the reminder link, the helper can choose Done or Can't be done, with an optional message.
- After the report, the event view shows the new status and the message.

#### FR-16: Organizer marks Done · Must
The organizer can mark any task Done herself.

#### FR-31: Undo and reopen · Should
The helper can switch a task between Done and Can't be done. The organizer can reopen any task, for the same helper or another one, and it becomes Open.
- A reopened task follows FR-13 again, including a new reminder clock after the next yes.

### 5.6 Reminders

The system emails helpers about unfinished Accepted tasks. Unanswered tasks get no reminder. They are flagged for the organizer instead. Realizes UJ-2, UJ-4.

#### FR-17: Reminder timing · Must
For each Accepted task, the system sends a reminder at whichever comes first: 14 days after the helper's most recent yes, or 3 days before the deadline.
- A task accepted 20 days before its deadline gets its reminder on day 14 after the yes.
- A task accepted 10 days before its deadline gets its reminder 3 days before the deadline.
- A task accepted after the 3-days-before point gets no reminder. It shows as Urgent on the organizer's page.
- A task that is Done, Can't be done, Declined, Open or Unassigned gets no reminder.
- Each yes triggers at most one reminder for that task. Each reminder is its own email, and tasks are never bundled.
- If a reminder check runs late, it sends every due reminder and never sends the same reminder twice.
- The system checks for due reminders at least once a day. In test mode, **Send due reminders now** runs the check immediately (FR-26). (The daily check is cut for the delivery on 2026-12-09 with Story 3.2, see §8. **Send due reminders now** runs the same check.)

#### FR-18: Reminder content · Must
A reminder uses a fixed, respectful and direct text (NFR-7), such as "Reminder to fix the task given by [organizer name]". It names the one task it covers and contains the reminder link.
- The reminder link shows only the helper's Accepted tasks, each with Done and Can't be done choices.
- The sender is shown as "MasterPlan on behalf of [organizer name]", and replies go to the organizer's email address.

### 5.7 Overview and event view

Realizes UJ-3.

#### FR-19: Overview across events · Must
The overview shows one summary per event: On track, or the number of Urgent tasks and of tasks in Needs a helper.
- Given the seed data, the overview shows the Bachelorette party as On track and the Wedding as having Urgent tasks.

#### FR-20: Event view summaries · Must
The event view shows the event name, date, days until the event, place and guest count, with the other event fields one click away, plus these summaries:
- **Needs you now:** the tasks in Needs a helper, then the Urgent tasks, each with its action. Hidden when there are none.
- **Progress:** "N of M done", the number of tasks per status, and the tasks due in the rest of this week and in next week (Monday to Sunday).
- **Messages:** the number of New replies and a preview of the newest; the full list on request.

The layout replaced the Done / To do / Timeline / Messages panels on 2026-11-10 (UX design, Story 5.1). "Next deadline" is now covered by the week groups.

Consequence: given the seed data, each summary shows the counts in the fixture table (FR-25).

#### FR-21: Status rules · Must
The system derives task states exactly as defined in the Glossary.
- Urgent, Needs a helper and On track are recalculated against the current date every time a page is shown.
- An Open task counts as Needs a helper when it was assigned 7 or more days ago (counted from the time of assignment), or when it is due within 3 days or past its deadline and was assigned before today. (Changed on 2026-12-04 after the manual test of Story 5.1: a task Kari has just given to a new helper stayed in Needs you now and never reached Progress. The new helper now has until the next day to answer.) An Open task past its deadline needs a helper at once, however recently it was assigned. (Changed on 2026-12-08 after the code review of Story 5.1: given today, it was in neither Needs you now nor the week groups.)
- An Unassigned task always counts as Needs a helper, so an event with Unassigned tasks is never On track.
- Events whose date has passed are left out of Urgent and Needs a helper.

#### FR-22: Live updates · Must
After any answer, report or edit, the overview and the event view show the new state the next time they load.
- Pages are correct on every load. Real-time push is not required.

## 6. Test Mode

Test mode lets the examiner and the automated tests run MasterPlan locally without the project's keys, paid accounts or any outside service. Realizes UJ-4.

#### FR-23: Run without keys · Must
- When no language-model key is configured, the app uses the mock AI for plan drafts and says so. This is independent of test mode.
- When test mode is on, no email leaves the machine. Every email goes to the test inbox.
- A setting in `.env` switches test mode on. It is on in `.env.example`.

#### FR-24: Test inbox · Must
In test mode, a logged-in organizer can open a test inbox that lists every email the app would have sent on her behalf, with recipient, subject, body, links and time.
- The test inbox cannot be reached when test mode is off, or without logging in.
- An organizer never sees another organizer's emails.

#### FR-25: Seed data · Must
One seed command loads a test organizer (login in the README) and two events, a Wedding and a Bachelorette party, that share helpers. Between them, the tasks cover every Task status, plus Urgent and Needs a helper.
- All seeded dates are relative to the day the seed runs.
- A fixture table in the docs lists, for each seeded event, the expected number of tasks in each Task status and the expected counts for Urgent, Needs a helper and Done.
- Straight after seeding, the Bachelorette party is On track and the Wedding has Urgent tasks.
- The README lists the seeded helper links.

#### FR-26: Test-mode controls · Must (Send due reminders now) / Should (the rest)
In test mode, the logged-in organizer also gets:
- **View as helper:** opens a helper's page in a new tab.
- **Seeded helper links:** listed, so they can be opened in a private window.
- **Send due reminders now:** runs the reminder check (FR-17) immediately.
- **Simulate AI failure:** a toggle that forces the template fallback (FR-6).

Consequence: none of these controls appear when test mode is off.

#### FR-27: Automated tests · Must
One command (`npm test`, documented in the README) runs the full automated test suite.
- The tests run in test mode with mock AI and no email sending.
- They need no API keys, paid accounts or internet connection.
- They use their own database and never change the seed data.
- They use a fixed date, so the date rules give the same result on any day.
- They end with a clear pass/fail summary.

#### FR-28: Setup and documentation · Must
- `.env.example` lists every setting with a safe default, including the base URL used in helper and reminder links.
- API keys and email credentials are never committed, and `.env` is listed in `.gitignore`.
- The README contains a Quick Start, the test login, a "Things to try" list that walks through the core loop, and "Known limitations" (for example, the mock AI ignores the event description).
- A traceability table in the docs maps every FR to its automated tests.
- The docs include a short cost-and-mock plan for the language model and email, written in the architecture step.

#### FR-33: Docker delivery · Must
The delivery is the source code plus a `Dockerfile`. The examiner can build and run the app with Docker, in test mode, using the defaults from `.env.example`.
- The container starts in test mode with a local SQLite database file inside the container, loads the seed data on first start, and offers the in-app test inbox (FR-24, FR-25).
- No secrets are built into the image. All settings come from the environment at `docker run`, for example `--env-file .env.example`, so API keys can later be supplied the same way (for example `--env-file .env`) without changing the image. How keys are handed over is not decided yet (§10).
- The README explains the Docker steps: build, run, open the app, log in with the test account, and stop or reset the container.

## 7. Non-Functional Requirements

- **NFR-1 Mobile helper page:** the helper page and the reminder link work on phone screens from 360 px wide, with no sideways scrolling and easy-to-tap buttons.
- **NFR-2 Security:** helper links follow FR-12. Passwords are stored only as salted hashes. Organizer pages require login (FR-1, FR-2).
- **NFR-3 Privacy:** the app stores only what the core loop needs: organizer account, event fields, helper emails, tasks and messages. Only the template fields are sent to the AI, never helper emails.
- **NFR-4 Near-zero running costs:** hosting, database and email use free services at course-project volume. The only paid service is the AI plan draft, capped by prepaid credit and a spend limit of at most $5. Everything works without any of them in test mode, and the API is never called for helpers or by the examiner. (The cap belongs to Story 2.2 and is cut with it on 2026-12-08: the delivered app calls no paid service, see §8.)
- **NFR-5 Simplicity:** one web app with one database. Reminders use the simplest scheduler that meets FR-17.
- **NFR-6 AI response time:** if the plan draft takes too long, the template fallback is used (FR-6). [ASSUMPTION: the limit is 30 seconds.]
- **NFR-7 Respect:** reminders are respectful and direct, the way a good manager speaks to a team member. They never manipulate or guilt-trip, and use no humor, which could read as passive-aggressive. The organizer can edit or override every plan draft (FR-7).
- **NFR-8 Deployable for the friends test (optional):** the app can be deployed to a free hosting service, so helpers can open links on their phones. With test mode off, it sends real email through a free email service. The architecture step chooses the services. Hosting is not a course requirement (the delivery is the code and a Dockerfile, FR-33), so deployment is the first thing cut if it causes problems (§8). (Cut on 2026-12-08, see §8.)
- **NFR-9 Language:** the user interface and all emails are in Norwegian. English UI text in this PRD shows the meaning, not the final wording.

## 8. Scope

**Deadlines:** The reflection assignment is due 15 December 2026. The examiner has not given a delivery date for the application, so it is assumed to be 15 December 2026 at the latest. The internal deadline for the application is 1 December 2026. Changed 2026-11-17: these replace the earlier deadlines (design part 12 November, application 14 November 2026), so the design part no longer has a deadline of its own (see `docs/ki-logg.md`).

**Must (the core loop for the friends test):** FR-1 to FR-9, FR-10 (copy link), FR-11 to FR-13, FR-15 to FR-25, FR-26 (Send due reminders now), FR-27, FR-28, FR-33. With these, Kari can plan an event with the AI, assign tasks and paste links into a chat. Helpers get fixed-text email reminders. Kari sees answers, Done, Can't be done and Needs a helper on her event view. The examiner can run everything without keys from the Docker container, including reminders through the test inbox. The AI plan draft and the reminder are must-work items 3 and 6 in the brief. The reminder is built in full. The AI plan draft is built as the AI chain with the mock, validation and template fallback; only the connection to a real language model (Story 2.2) is cut for the delivery (changed 2026-12-08, see Cuts for the delivery below; it said «never cut» before).

**Should, built in this order if time allows:**
1. Change the answer (FR-14), right after the reminders. Moved up from 5th place on 2026-11-06, because the brief's success criterion 3 asks for it (see `docs/ki-logg.md`).
2. Send the helper link by email (FR-10, email part).
3. The other test-mode controls (FR-26).
4. Correct or remove a helper (FR-30).
5. Undo and reopen (FR-31).
6. Edit event fields (FR-29).
7. Delete an event (FR-32).

**Cut list.** If time runs out, cut from the bottom of the Should list: FR-32, then FR-29, FR-31, FR-30, the other FR-26 controls, FR-10 email, and FR-14 last.

**Hosting (NFR-8).** Hosting is not required for the delivery. Deployment for the friends test stays planned, but if it causes problems it is cut first, before any FR. Without it, the friends test can run on a laptop on the same network, or is dropped and reported as such.

**Cuts for the delivery (decided 2026-12-08).** These are left out of the delivered version, with the reason for each:
- **Real AI plan draft (Story 2.2) and NFR-4.** The owner does not want to spend money on the API. The examiner runs the app in test mode without a key (FR-23), where the mock plan, validation and template fallback are built and tested (Story 2.1). A real provider can be connected later through `PlanProvider` in `src/ai/index.ts`. The $5 cap (NFR-4) only matters with a key, so it is cut with the story.
- **Deployment (Story 1.7, NFR-8) and real email through Gmail (Story 3.2).** Hosting is not a course requirement; the delivery is the code and the Dockerfile (FR-33). Real email is only needed on a deployed app, so it goes with the deployment, as planned on 2026-11-07. In test mode every email lands in the test inbox.
- **The daily reminder check in FR-17 (added 2026-12-09).** The automatic daily run (the cron route `POST /internal/reminders/run` with `CRON_SECRET`) belongs to Story 3.2: it is only needed when the app is deployed and sends real email, so it is cut with it. In test mode, **Send due reminders now** (FR-26) runs the same check (`reminders.run`), so the timing rules, catch-up and no-duplicate rules of FR-17 are built and tested.
- **All of Epic 4 (Should): FR-10 email, the other FR-26 controls, FR-30, FR-31, FR-29, FR-32.** The time went to the UX design (Story 5.1) and to FR-14 (Story 3.3), which the cut list kept to the last. The cut list is applied in full.
- **The friends test (§9, SM-1 to SM-5).** It needs a deployed app or real helpers on a shared network, and no time was left for it. It is reported as not run in the reflection report.

**Stage 2, in priority order:** evaluations with an AI summary; a minimum anonymized experience bank; helper login; calendar export (.ics); guest list with idea suggestions and comments; AI-written reminders, clearly marked as written by AI.

**Out of scope:** native mobile app, professional planners, everyday task management, budget, cost-splitting and RSVP, voting and visual boards, SMS reminders, two-way chat integration, any paid service other than the capped AI API (NFR-4).

## 9. Success Metrics

**Functional.** Every Must FR, and every Should FR that is built, has at least one automated test in the traceability table, and `npm test` passes. This covers the brief's eight functional criteria.

**Product.** Before the deadline, 2–3 friends act as helpers in a realistic test event on the deployed app (NFR-8, optional; see §8 if hosting is cut). Test tasks get short deadlines, so the 3-day rules apply during the test. (Not run: cut on 2026-12-08, see §8.)
- **SM-1:** no task is silently forgotten. Every task ends Done, Declined or Can't be done, and the organizer sees each of these.
- **SM-2:** at least 80% of tasks get a yes or no within 3 days.
- **SM-3:** at least 80% of Accepted tasks are Done by their deadline.
- **SM-4:** the organizer only adjusts the AI plan draft. She does not rewrite it.
- **SM-5:** helpers find the reminders helpful, not annoying.

**Counter-metrics** (warning signs):
- **CM-1:** the organizer deletes or rewrites more than half of the drafted tasks, so the AI is not saving her work.
- **CM-2:** a task first shows as Needs a helper within 3 days of its deadline, too late to reassign.
- **CM-3:** a helper asks to stop getting reminders.

**Course.** Grading is 70% code and functionality, 30% reflection report. The planning trail (brief, PRD, architecture), regular commits and reviews document how AI was used and how quality was ensured. The friends test is reported against SM-1 to SM-5.

## 10. Open Questions

1. **Services (resolved in the architecture step):** see `.docs/planning-artifacts/architecture/architecture-MasterPlan-2026-10-24/`.
2. **Story count:** the teacher warned that the number of stories could grow. The epics-and-stories step handles this.
3. **AI time limit:** NFR-6 assumes 30 seconds. The architecture step confirms it once the language model is chosen.
4. **How API keys reach the examiner:** the teacher will say later how API keys are provided. Until then, settings stay in environment variables (`.env` or `docker run --env-file`), so any method works without code changes (FR-33).
