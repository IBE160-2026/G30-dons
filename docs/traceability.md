# Sporbarhet

Dokumentet har to deler: først kobles hver story i Epic 1, 2 og 3 til akseptansekriteriene, koden og testene, deretter kobles hvert krav (FR/NFR) til testene. Alle automatiske tester kjøres med `npm test`. Det som ikke kan testes automatisk uten nettleser eller Docker, er merket **manuell**, med fremgangsmåte.

## Story → akseptansekriterier → kode → tester (Epic 1)

Akseptansekriteriene er forkortet fra `.docs/planning-artifacts/epics.md`. Kodefiler står relativt til `src/` med mindre annet er oppgitt, og testfiler ligger i `tests/`.

**Dekning:** ✅ automatisk testet · ⚠️ delvis automatisk, resten manuelt · ❌ **mangler automatisk test**

| Story | Akseptansekriterium | Kode | Tester | Dekning |
|---|---|---|---|---|
| 1.1 | Fersk klon: `npm install`, kopier `.env.example`, `npm run dev`; migrasjoner kjøres automatisk og `GET /health` gir 200. Stack, mappestruktur, `.gitignore` og `.node-version` følger arkitekturen | `server.ts`, `app.ts`, `db/client.ts`, `db/migrate.ts`, `db/migrations/0000_organizers.sql` | `app.test.ts`, `db.test.ts` | ⚠️ `/health` og migrasjoner testes via `createApp`. **Manuell:** selve `npm run dev`, stack-versjoner og mappestruktur (følg Quick Start i `README.md`). |
| 1.1 | Registrering lagrer e-post med små bokstaver og saltet scrypt-hash, og logger inn (FR1) | `services/auth.ts`, `routes/organizer/auth.ts`, `views/register.ejs` | `auth.test.ts` | ✅ |
| 1.1 | Samme norske feil for feil passord og ukjent e-post; utlogging tømmer økten (FR1) | `services/auth.ts`, `routes/organizer/auth.ts`, `views/login.ejs` | `auth.test.ts` | ✅ |
| 1.1 | Arrangørsider sender til innlogging når man ikke er logget inn (FR1, NFR2) | `routes/middleware.ts` | `auth.test.ts` | ✅ |
| 1.1 | A får 404 for B sine id-er, og ingen av B sine data vises (FR2) | `routes/middleware.ts`, `views/404.ejs` | `events.test.ts`, `helpers.test.ts`, `helperPage.test.ts`, `summaries.test.ts` | ✅ Story 1.1 hadde ingen ressurser med id ennå, så kriteriet testes med ressursene fra 1.2–1.5. |
| 1.1 | `npm test` bruker eksplisitt testmiljø, fersk SQLite-fil og fast klokke; `config.ts` validerer alle innstillinger (FR27, FR23, AD-10) | `config.ts`, `clock.ts` | `config.test.ts`, `dates.test.ts`; oppsett i `helpers.ts` og `globalSetup.ts` | ✅ |
| 1.1 | Øktcookien er `httpOnly` og `sameSite=lax`, og helmet er på (AD-16) | `app.ts` | `app.test.ts` | ✅ |
| 1.2 | Arrangement fra Bryllup- eller Utdrikningslag-malen; oppgavene lages fra `defaultPlan` som Unassigned; malene valideres med zod ved oppstart (FR3, FR6, AD-8) | `services/events.ts`, `ai/mock.ts` (`templatePlan`, flyttet fra `services/plans.ts` i Story 2.1), `domain/plan.ts`, `templates/index.ts`, `templates/wedding.json`, `templates/bachelorette.json`, `routes/organizer/events.ts`, `views/event-new.ejs` | `events.test.ts`, `plan.test.ts` | ✅ |
| 1.2 | En malfrist før i dag settes til i dag (FR5, AD-8) | `domain/plan.ts` | `plan.test.ts`, `events.test.ts` | ✅ |
| 1.2 | A får 404 for B sine arrangementer og oppgaver, og ingenting endres (FR2) | `routes/organizer/events.ts`, `services/events.ts`, `services/tasks.ts` | `events.test.ts` | ✅ |
| 1.2 | Uten dato eller med dato i fortiden: ikke opprettet, norsk feil med HTTP 422 (FR3) | `services/events.ts`, `domain/errors.ts`, `routes/organizer/events.ts` | `events.test.ts` | ✅ |
| 1.2 | Hvert arrangement har sin egen fane (FR4) | `views/partials/event-tabs.ejs` | `events.test.ts` | ✅ |
| 1.2 | Legge til, gi nytt navn, endre frist og slette oppgaver; nye er Unassigned; sletting sletter relaterte rader med `PRAGMA foreign_keys=ON` (FR7, AD-2, AD-12) | `services/tasks.ts`, `routes/organizer/events.ts`, `views/event.ejs`, `db/client.ts`, `db/migrations/0001_events_and_tasks.sql` | `events.test.ts`, `app.test.ts` | ✅ |
| 1.3 | Legge til hjelper: e-post trimmes og får små bokstaver, 24-byte base64url-token; samme e-post på et annet arrangement gjenbruker hjelper og token; sjette hjelper avvises (FR8, AD-5) | `services/helpers.ts`, `routes/organizer/events.ts`, `views/event.ejs`, `db/migrations/0002_helpers.sql` | `helpers.test.ts` | ✅ 24 byte i base64url er 32 tegn, som testen sjekker. |
| 1.3 | Tildeling gjør oppgaven Open med `assigned_at = now`; en hjelper som ikke er knyttet til arrangementet, avvises (FR9, AD-2) | `domain/taskRules.ts`, `services/tasks.ts` | `helpers.test.ts`, `taskRules.test.ts` | ✅ |
| 1.3 | **Kopier lenke** kopierer hele hjelperlenken via `public/copy.js`, uten inline-script, med et skrivebeskyttet felt som reserve (FR10, AD-16) | `public/copy.js` (utenfor `src/`), `routes/paths.ts`, `views/event.ejs` | `helpers.test.ts`, `db.test.ts` (`absoluteUrl`) | ⚠️ Knappen, scriptet og feltet testes. **Manuell:** klikk «Kopier lenke» i en nettleser, lim inn, og sjekk at hele lenken kom med. **Testet manuelt 2026-10-28** etter endringen av `copy.js` i `261b8d6`: lenken kopieres riktig. |
| 1.3 | Ny tildeling gjør oppgaven Open for B med ny `assigned_at`, `accepted_at` tømmes, og A sin oppgaveliste viser den ikke lenger (FR11, AD-2) | `domain/taskRules.ts`, `services/tasks.ts`, `services/helpers.ts` | `helpers.test.ts`, `taskRules.test.ts` | ✅ |
| 1.3 | Hjelpere vises med navn, eller e-post når navn mangler | `views/event.ejs` | `helpers.test.ts` | ✅ |
| 1.3 | A får 404 når A legger til, tildeler til eller kopierer lenken til B sine hjelpere (FR2) | `routes/organizer/events.ts`, `services/helpers.ts` | `helpers.test.ts` | ✅ |
| 1.4 | Gyldig lenke viser overskrift og alle hjelperens oppgaver unntatt Unassigned, gruppert per arrangement og sortert etter frist, på 360 px uten sidelengs rulling; svaret har `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer` og generiske Open Graph-tagger (FR12, NFR1, NFR9, AD-6) | `routes/helper.ts`, `views/helper.ejs`, `views/partials/helper-top.ejs`, `services/helpers.ts`, `public/styles.css` (utenfor `src/`) | `helperPage.test.ts` | ⚠️ Innhold, sortering og hoder testes. 360 px testes bare indirekte (ingen faste bredder over 360 px i stilarket). **Manuell:** åpne en hjelperlenke i mobilvisning med 360 px bredde. |
| 1.4 | Endret, tilfeldig eller feilformet token gir en generisk «lenken er ikke gyldig»-side uten data (FR12) | `routes/helper.ts`, `views/helper-invalid.ejs` | `helperPage.test.ts` | ✅ |
| 1.4 | En GET mot hjelpersiden endrer aldri data (FR12, AD-6) | `routes/helper.ts` | `helperPage.test.ts` | ✅ |
| 1.4 | **Ja** eller **Nei** på en Open oppgave gir Accepted (`accepted_at = now`) eller Declined og nøyaktig én `messages`-rad; samme svar uten melding endrer ingenting (FR13, AD-2) | `domain/taskRules.ts`, `services/tasks.ts`, `db/migrations/0003_messages.sql` | `helperPage.test.ts`, `taskRules.test.ts` | ✅ |
| 1.4 | **Ferdig** eller **Kan ikke gjøres** på en Accepted oppgave gir Done eller Can't be done og én melding (FR15) | `domain/taskRules.ts`, `services/tasks.ts` | `helperPage.test.ts`, `taskRules.test.ts` | ✅ |
| 1.4 | En POST for en oppgave som ikke er (lenger) hjelperens, avvises og endrer ingenting; en oppgave som er tildelt en annen, vises ikke lenger (FR11, FR12, AD-6) | `routes/helper.ts`, `domain/taskRules.ts`, `services/tasks.ts` | `helperPage.test.ts`, `taskRules.test.ts` | ✅ |
| 1.4 | Arrangøren markerer en oppgave Done uten at det skrives en melding (FR16) | `routes/organizer/events.ts`, `domain/taskRules.ts`, `services/tasks.ts` | `helperPage.test.ts`, `taskRules.test.ts` | ✅ |
| 1.4 | Endret tittel eller frist på en Accepted oppgave beholder statusen og setter `changed_since_answer`; hjelpersiden viser «Endret etter at du svarte» til neste svar (FR7, AD-13) | `services/tasks.ts`, `domain/taskRules.ts`, `views/helper.ejs` | `helperPage.test.ts`, `taskRules.test.ts` | ✅ |
| 1.5 | `domain/status.ts` utleder Urgent, Needs a helper, On track og tidligere arrangementer etter AD-3/FR21; all datoregning via `domain/dates.ts` med grensetester (dag 6/7, 3/4 dager igjen, i dag/i går) (AD-4) | `domain/status.ts`, `domain/dates.ts` | `status.test.ts`, `dates.test.ts` | ✅ |
| 1.5 | Første side viser én oppsummering per arrangement: **I rute**, eller antall som haster og trenger hjelper (FR19) | `services/summaries.ts`, `routes/organizer/overview.ts`, `routes/organizer/summaryText.ts`, `views/overview.ejs` | `summaries.test.ts`, `seed.test.ts` | ✅ |
| 1.5 | Arrangementsvisningen viser infoboks, Done («N av M ferdig»), To do, Timeline og Messages (FR20) | `services/summaries.ts`, `routes/organizer/events.ts`, `routes/organizer/summaryText.ts`, `views/event.ejs` | `summaries.test.ts`, `seed.test.ts` | ✅ |
| 1.5 | Meldingspanelet (`?panel=messages`) lister svarene, og bare radene som vises, får `seen_at = now` (AD-15) | `services/messages.ts`, `routes/organizer/events.ts`, `views/event.ejs` | `summaries.test.ts` | ✅ |
| 1.5 | Etter at en hjelper har svart, viser en ny lasting den nye tilstanden, uten sanntids-push (FR22) | `services/summaries.ts` | `summaries.test.ts` | ✅ |
| 1.6 | `npm run seed` med `TEST_MODE=true` og `file:`-database nullstiller fila og bygger testdata via tjenestene: testarrangør, Bryllup og Utdrikningslag med felles hjelpere, oppgaver i alle statuser; Utdrikningslaget er I rute og Bryllupet har oppgaver som haster; faste token (FR25, AD-11) | Ingen i `src/`: `seed/seed.ts`, `seed/fixture.ts`, `seed/run.ts`, `seed/command.ts` (bruker `services/*`) | `seed.test.ts` | ✅ |
| 1.6 | Seed nekter med `TEST_MODE=false` eller en database som ikke er `file:`, med en tydelig melding (AD-11) | `seed/command.ts`, `db/client.ts` | `seed.test.ts` | ✅ |
| 1.6 | Én test sjekker tallene mot `EXPECTED_COUNTS`, og én sjekker hver seedet oppgave med `assertFieldInvariant` (AD-11) | `seed/fixture.ts`, `domain/taskRules.ts` | `seed.test.ts` | ✅ |
| 1.6 | Docker: `docker build` og `docker run --env-file .env.example` starter i testmodus med seed ved første start; data overlever omstart av samme container; ingen `.env` eller hemmeligheter i imaget (FR33, FR25, AD-17) | Ingen i `src/`: `Dockerfile`, `.dockerignore`, `seed/docker-start.ts` | `seed.test.ts` (`startupSeedDecision`) | ❌ **Mangler automatisk test** for bygging og kjøring av imaget; bare beslutningen om seed ved oppstart er testet. **Manuell:** se FR-33 under. Resultatet av den manuelle kjøringen står i `.docs/implementation-artifacts/spec-1-6-seed-data-docker-and-examiner-guide.md`. |
| 1.6 | Repoet har README med Docker-steg og Quick Start, `docs/fixtures.md`, `docs/traceability.md`, `docs/cost-and-mock-plan.md`, `.env.example`, `Dockerfile` og `.dockerignore` (FR28, FR33) | Ingen i `src/` (dokumentasjon og konfig) | `seed.test.ts` (`docs/fixtures.md`), `config.test.ts` (standardinnstillinger) | ⚠️ Bare tallene i `docs/fixtures.md` og standardinnstillingene testes. **Manuell:** les `README.md` og `.env.example`. |

**Oppsummert:** Alle seks stories har automatiske tester. Ett akseptansekriterium mangler automatisk test (Docker-imaget i 1.6), og fire er bare delvis automatisert (oppstart med `npm run dev` i 1.1, utklippstavlen i 1.3, 360 px i 1.4 og README-innholdet i 1.6).

## Story → akseptansekriterier → kode → tester (Epic 2)

Kriteriene er forkortet fra `.docs/implementation-artifacts/spec-2-1-ai-plan-draft-with-mock-and-fallback.md`. I Story 2.1 finnes ingen ekte AI-leverandør (den kommer i Story 2.2), så appen bruker alltid mock-planen. AI- og fallback-veien testes med en falsk leverandør, uten nett.

| Story | Akseptansekriterium | Kode | Tester | Dekning |
|---|---|---|---|---|
| 2.1 | Skjemaet for nytt arrangement sier over knappen at beskrivelsen sendes til en AI-tjeneste, og at navn og e-post til hjelperne aldri sendes (NFR3, AD-8) | `views/event-new.ejs` | `events.test.ts` | ✅ |
| 2.1 | Uten leverandør (ingen nøkkel) gir `draftPlan` malens mock-plan med `source: 'mock'` og testplan-varselet, og arrangementssiden viser varselet én gang (FR23, AD-8) | `ai/index.ts`, `ai/mock.ts`, `services/events.ts`, `routes/organizer/events.ts`, `public/styles.css` (utenfor `src/`) | `draftPlan.test.ts`, `events.test.ts` | ✅ |
| 2.1 | Feil form, 0 eller 41 oppgaver, tittel på 121 tegn eller frist etter arrangementet gir malens plan med `source: 'fallback'`; en gyldig plan med frist før i dag får frist i dag (FR5, FR6, AD-8) | `ai/schema.ts`, `ai/index.ts`, `domain/plan.ts` | `draftPlan.test.ts`, `plan.test.ts` | ✅ |
| 2.1 | Leverandøren kaster, svarer ikke på 30 s, eller `forceFailure` i testmodus gir fallback med norsk varsel, og arrangementet opprettes likevel; med `TEST_MODE=false` ignoreres `forceFailure` (FR6, NFR6) | `ai/index.ts`, `services/events.ts` | `draftPlan.test.ts` | ✅ Tidsavbruddet testes med falske timere. |
| 2.1 | Leverandøren kjøres før noen arrangementsrad finnes, og alle oppgaver er Unassigned uten hjelper (AD-8, AD-2) | `services/events.ts`, `services/tasks.ts` | `draftPlan.test.ts` | ✅ |
| 2.1 | Leverandøren får bare `templateKey`, `eventDate` og `description`, og beskrivelsen har verken arrangementsnavn eller hjelperdata (NFR3) | `ai/index.ts`, `services/events.ts` (`describeEvent`) | `draftPlan.test.ts` | ✅ |
| 2.1 | Ingen test åpner en nettverksforbindelse; `npm test`, `npm run typecheck` og `npm run lint` er grønne (FR27) | `ai/index.ts` (leverandøren er en parameter) | alle | ✅ |

## Story → akseptansekriterier → kode → tester (Epic 3)

Kriteriene er forkortet fra `.docs/implementation-artifacts/spec-3-1-reminders-and-the-test-inbox.md` og `spec-3-3-ola-changes-his-answer.md`. Tidsregelen testes med simulert tid: ja-et gis ved den faste testklokka, og sjekken kjøres ved bestemte senere tidspunkter. Gmail og cron-ruten med `CRON_SECRET` hører til Story 3.2.

| Story | Akseptansekriterium | Kode | Tester | Dekning |
|---|---|---|---|---|
| 3.1 | En påminnelse forfaller ved det som kommer først av 14 dager etter ja og 3 dager før fristen; ingen når ja-et kom etter 3-dagerspunktet; bare Akseptert; regnet fra Oslo-datoen (FR17, AD-4, AD-7) | `domain/reminderDue.ts` | `reminderDue.test.ts`, `reminders.test.ts` | ✅ |
| 3.1 | Hver påminnelse registreres i `reminders_sent` (unik per oppgave og ja) før sending; ingen doble ved ny eller sen kjøring; nytt ja gir ny påminnelse; feil ved sending sletter registreringen og prøves igjen; med `disabled` og testmodus av sendes og registreres ingenting (FR17, AD-7, D4) | `services/reminders.ts`, `db/schema.ts`, `db/migrations/0004_reminders_and_outbox.sql` | `reminders.test.ts` | ✅ |
| 3.1 | Fast norsk tekst fra D1 med én oppgave, dato i `nb-NO` og påminnelseslenken; «Hei,» uten navn (FR18, NFR7, AD-9) | `mail/texts.ts`, `routes/paths.ts` | `mailTexts.test.ts` | ✅ Teksten sjekkes mot hele den forventede teksten, ikke et lagret snapshot (se Spec Change Log i spec 3.1). |
| 3.1 | I testmodus lagres e-posten i `outbox_emails` med mottaker, «MasterPlan på vegne av ‹arrangør›», Reply-To, emne, tekst, lenke og tid; testinnboksen viser bare egne e-poster, nyeste først, med tomtilstand; krever innlogging og gir 404 med testmodus av (FR24, AD-9) | `mail/index.ts`, `mail/outbox.ts`, `routes/testMode.ts`, `views/test-inbox.ejs`, `views/partials/top.ejs`, `app.ts` | `reminders.test.ts`, `testInbox.test.ts` | ✅ |
| 3.1 | **Send påminnelser nå** kjører sjekken og viser en melding som teller bare egne påminnelser, med entall for én; knappen, lenken og ruten finnes bare i testmodus (FR26, D2, D3) | `routes/testMode.ts`, `views/test-inbox.ejs` | `testInbox.test.ts` | ✅ |
| 3.1 | Påminnelseslenken `?view=accepted` viser bare oppgavene hjelperen har sagt ja til, med Ferdig og Kan ikke gjøres, skriver aldri, og har tomtilstand og lenke til hele siden; svar går til hele siden (FR15, FR18, FR12, D6) | `routes/helper.ts`, `views/helper.ejs`, `public/styles.css` (utenfor `src/`) | `helperPage.test.ts` | ⚠️ Innholdet testes. **Manuell:** åpne en påminnelseslenke og testinnboksen i mobilvisning med 360 px bredde. **Testet manuelt 2026-11-10:** ingen sidelengs rulling, og knappene er lette å trykke på. |
| 3.1 | Rett etter seed sender sjekken 12 påminnelser (2 i Bryllupet, 10 i Utdrikningslaget), og en ny sjekk sender 0 (FR25, FR17) | `seed/fixture.ts` (`EXPECTED_REMINDERS_DUE`), `docs/fixtures.md` | `seedReminders.test.ts` | ✅ |
| 3.1 | I Docker-containeren med `--env-file .env.example`: logg inn som Kari, klikk **Send påminnelser nå**, og 12 påminnelser vises i testinnboksen uten nøkler eller nett (FR33, FR24, AD-17) | Ingen ny kode; testinnboksen følger med `TEST_MODE=true` | **manuell** | ✅ **Testet manuelt 2026-11-10** etter merge av PR #7 (før det kjørte ikke Docker Desktop): 12 påminnelser i testinnboksen, ingen nye ved nytt klikk, og påminnelseslenken med **Ferdig** virker. Ingen avvik. Fremgangsmåte: steg 1–5 i «Kjør med Docker» i `README.md`. |
| 3.1 | Ingen test åpner en nettverksforbindelse; `npm test`, `npm run typecheck` og `npm run lint` er grønne (FR27) | `services/reminders.ts` (`send` er en parameter) | alle | ✅ |
| 3.3 | Godtatt + **Nei** gir Avslått, tømmer `accepted_at` og skriver én melding; Kari ser et nytt svar og oppgaven i «Trenger deg nå» (FR14, AD-2, AD-11) | `domain/taskRules.ts` | `taskRules.test.ts`, `helperPage.test.ts` | ✅ |
| 3.3 | Avslått + **Ja** gir Godtatt med ny `accepted_at`, og `reminders.run` sender en ny påminnelse for det nye ja-et (FR14, FR17, AD-7) | `domain/taskRules.ts` | `taskRules.test.ts`, `helperPage.test.ts`, `reminders.test.ts` | ✅ |
| 3.3 | Samme svar igjen uten melding endrer ingenting; en utdatert side (oppgaven gitt til en annen), Ferdig og Kan ikke gjøres avvises med «Oppgaven er endret …» (FR12, AD-6) | `domain/taskRules.ts`, `routes/helper.ts` | `taskRules.test.ts`, `helperPage.test.ts` | ✅ |
| 3.3 | Godtatte og avslåtte kort har «Ombestemt deg? Endre svaret» med det andre svaret og valgfri melding; åpne, ferdige og kan ikke gjøres-kort og påminnelsesvisningen har den ikke (FR14, FR18, NFR1) | `services/helpers.ts` (`changeAction`), `views/helper.ejs` | `helperPage.test.ts` | ✅ Innholdet testes automatisk. **Testet manuelt 2026-12-08** etter `npm run seed`: endre svar som Ola, takketeksten («Takk! Kari ser at du tar «Lage bordkort».»), 360 px og tastatur er ok. Kari ser svaret som «Ny» i Meldinger, som planlagt. Ingen avvik. |
| 3.3 | Takketeksten etter et svar bruker arrangørens navn fra databasen, oppgavens tittel og statusen nå; ukjent eller andres oppgave i `?svar=` gir ingen melding, og GET skriver aldri | `routes/helper.ts` (`noticeOf`, `ANSWERED_TEXTS`), `routes/paths.ts` (`helperAnswered`) | `helperPage.test.ts` | ✅ Testet med en arrangør som heter Mona. |

## Story → akseptansekriterier → kode → tester (Epic 5)

Kriteriene er forkortet fra `.docs/implementation-artifacts/spec-5-1-build-the-porselen-design.md`. Steg 1–3 er designleveransen. Den hadde frist 12. november, men fra 2026-11-17 har den ingen egen frist: appen har intern frist 1. desember og leveres senest 15. desember. Alle fem stegene er bygget. De siste radene kommer fra den manuelle testen 2.–4. desember og kodegjennomgangen 8. desember.

| Story | Akseptansekriterium | Kode | Tester | Dekning |
|---|---|---|---|---|
| 5.1 | Lora, Source Sans 3 og Dancing Script ligger selv i appen som WOFF2 med OFL-lisens, og stilarket henter ingenting fra andre domener (AD-16, AD-17, AD-18) | `public/fonts/`, `public/styles.css` (`@font-face`) | `fonts.test.ts` | ✅ |
| 5.1 | Alle sider bruker Porselen-stilarket: hver klasse i views er stylet, de gamle aliasene og sidereglene er borte, og hver `var(--…)` er definert | `public/styles.css`, `src/views/*.ejs` | `stylesheet.test.ts` | ✅ |
| 5.1 | AC 1: hver farge i `DESIGN.md` finnes i `:root` med samme verdi, ingen fargeverdier utenfor `:root`, skrift, hjørneavrunding og avstander bare fra tokenene, og ingen `style`-attributter i views (AD-18) | `public/styles.css`, AD-18 i `ARCHITECTURE-SPINE.md` | `designTokens.test.ts` | ✅ Testen er prøvd med mutasjoner: en endret tokenverdi og en fast farge utenfor `:root` fikk den til å feile. |
| 5.1 | AC 2: hilsen etter Oslo-tid (også ved sommertid), oversiktssetningen, og ukegruppene «Denne uka» og «Neste uke» uten ferdige oppgaver og oppgaver i «Trenger deg nå» (D3) | `src/domain/overviewText.ts`, `src/domain/dates.ts` (`osloHour`, `formatDayNb`, `isoWeekday`) | `overviewText.test.ts`, `dates.test.ts` | ✅ |
| 5.1 | AC 3: oversikten har hilsen og ett rammet kort per arrangement som er én lenke; «Var ‹dato›» uten pille, «I dag» og «Ingen oppgaver ennå» uten linje (D4) | `src/routes/organizer/overview.ts`, `src/views/overview.ejs` | `summaries.test.ts` | ✅ |
| 5.1 | AC 4: «Trenger deg nå», Fremdrift med ukegrupper, Hjelpere med «Kopier lenke» og lenken bare bak «Vis lenken» (D6), forhåndsvisning i Meldinger som ikke merker noe sett, leserader med én redigeringsboks via `?endre` (D2), sammenleggbare kort og eget «Ny oppgave»-kort (D8), og ferdige rader sist og kompakt (D9) | `src/routes/organizer/events.ts`, `src/views/event.ejs`, `src/services/messages.ts` (`recentReplies`), `public/copy.js` | `eventView.test.ts`, `summaries.test.ts`, `helpers.test.ts` | ✅ |
| 5.1 | AC 5: «Gi oppgaven» uten hjelper gir 422 og «Velg en hjelper.» under valget med fokus, fra redigeringsboksen og fra «Trenger deg nå», og oppgaven er uendret (D7) | `src/routes/organizer/events.ts`, `src/views/event.ejs` | `eventView.test.ts` | ✅ |
| 5.1 | AC 6: to samtidige innsendinger av «Nytt arrangement» med samme token gir ett arrangement og ett KI-kall, og begge sendes dit; tokenet gjelder bare for arrangøren som fikk det, et skjema med feil bruker det ikke opp, og uten gyldig token virker ruten som før. Knappen viser «Lager utkast …» (D1) | `src/routes/organizer/createOnce.ts`, `src/routes/organizer/events.ts`, `src/views/event-new.ejs`, `public/submit-once.js` | `createOnce.test.ts` | ✅ Prøvd med mutasjon: uten oppslaget i listen feilet testene for samtidig og gjentatt innsending. Utløpet etter 10 minutter er testet med en klokke som flyttes (kodegjennomgangen 8. desember). |
| 5.1 | AC 7: hjelpersiden har nøytral overskrift, hilsen, banner med entall, «Svar ønskes», «Ja, jeg tar den», meldingen om utdatert svar, ferdige oppgaver sist og kompakt (D9), og knapper på minst 48 px | `src/routes/helper.ts`, `src/views/helper.ejs`, `public/styles.css` | `helperPage.test.ts`, `seed.test.ts` | ✅ |
| 5.1 | Feil fra manuell test 2. desember: en åpen oppgave med kort frist som er gitt i dag, trenger ikke hjelper før i morgen (FR-21, AD-3) | `src/domain/status.ts` | `status.test.ts`, `eventView.test.ts` | ✅ |
| 5.1 | Feil fra manuell test 2. desember: radene med «Haster» i «Trenger deg nå» har hjelpervelger, og «Marker som ferdig» og «Gi oppgaven» sender tilbake til kortet de sto i | `src/views/event.ejs`, `src/routes/organizer/events.ts`, `src/routes/paths.ts` | `eventView.test.ts` | ✅ |
| 5.1 | Funn fra tastaturtesten 2. desember: fokusringen synes på arrangementskortene i oversikten | `public/styles.css` | `stylesheet.test.ts` | ✅ |
| 5.1 | Funn 14 fra kodegjennomgangen: «Marker som ferdig» og «Endre» (`.button-quiet`) er lette å treffe ved 360 px | `public/styles.css` | **manuell** | ✅ **Testet manuelt 2026-12-08:** knappene er lette å treffe. Ingen endring trengs. |
| 5.1 | AC 8: `npm test`, `npm run typecheck` og `npm run lint` er grønne, og ingen test bruker nettet | Hele storyen; KI-klienten er mocket | alle | ✅ 438 tester grønne 8. desember |
| 5.1 | Kodegjennomgang 8. desember: en åpen oppgave med passert frist trenger hjelper med en gang, også når den er gitt i dag (FR-21, AD-3) | `src/domain/status.ts` | `status.test.ts` | ✅ |
| 5.1 | Kodegjennomgang 8. desember: etter «Tilbake» får «Nytt arrangement» en ny engangskode, så et nytt arrangement ikke kobles til det forrige (D1) | `public/submit-once.js` | `createOnce.test.ts` (kjører skriptet i `node:vm`) | ✅ |
| 5.1 | Kodegjennomgang 8. desember: alle fire knappene i redigeringsboksen går tilbake til «Alle oppgaver», felt med feil har `aria-invalid`, og raden i «Trenger deg nå» viser meldingen fra det nyeste svaret | `src/views/event.ejs`, `src/routes/organizer/events.ts`, `src/services/messages.ts` | `eventView.test.ts` | ✅ |
| 5.1 | Kodegjennomgang 8. desember: også `max-width` hentes fra tokens (`form-max`, `helper-max`) (AD-18) | `public/styles.css`, `DESIGN.md` | `designTokens.test.ts` | ✅ |
| 5.1 | Tastaturtest (DoD 4): på oversikten, arrangementssiden, «Nytt arrangement», hjelpersiden og testinnboksen nås alle kontroller med Tab i leserekkefølge, fokus synes alltid, `<details>` åpnes med Enter/mellomrom, og alt kan gjøres uten mus | alle views | **manuell** | ✅ **Testet manuelt 2026-12-02:** ett funn, at fokusringen var for svak på arrangementskortene i oversikten. Rettet i `3cd06dc` og sjekket på nytt i nettleseren 2026-12-04 sammen med at siden blir stående etter «Marker som ferdig» og «Gi oppgaven» (`5a7a0ea`). Fremgangsmåte: logg inn som Kari og gå gjennom sidene med bare tastaturet; åpne en hjelperlenke og svar på en oppgave med tastaturet. |
| 5.1 | 360 px-sjekk (DoD 5): de samme sidene ved 360 px bredde har ingen sidelengs rulling, fanene brytes over flere linjer, og knappene er lette å trykke på | `public/styles.css` | **manuell** (`helperPage.test.ts` sjekker indirekte at hjelperstilene ikke har faste bredder over 360 px) | ✅ **Testet manuelt 2026-12-02:** bestått på alle sidene, ingen funn. Skjermbildene i README ble tatt 2026-12-04, og hjelpersiden har ingen sidelengs rulling ved 360 px. Fremgangsmåte: nettleserens mobilvisning med 360 px bredde. |

## Krav → tester

### Bygget så langt

| Krav | Hva | Testfiler | Merknad |
|---|---|---|---|
| FR-1 | Opprette konto, logge inn og ut | `tests/auth.test.ts` | Samme feilmelding for feil passord og ukjent e-post; innlogging kreves. |
| FR-2 | Hver arrangør ser bare sine egne data | `tests/events.test.ts`, `tests/helpers.test.ts`, `tests/helperPage.test.ts`, `tests/summaries.test.ts` | Andres id-er gir 404 og endrer ingenting. |
| FR-3 | Opprette arrangement fra mal | `tests/events.test.ts`, `tests/plan.test.ts` | Dato i fortiden avvises. |
| FR-4 | Flere arrangementer samtidig, én fane hver | `tests/events.test.ts` | |
| FR-5 | Plan med frister (AI-utkast, mock eller mal) | `tests/plan.test.ts`, `tests/draftPlan.test.ts`, `tests/events.test.ts` | Hver plan går gjennom `domain/plan.ts`; frister før i dag settes til i dag. AI-veien testes med en falsk leverandør; den ekte leverandøren kommer i Story 2.2. |
| FR-6 | Malens standardplan som fallback | `tests/plan.test.ts`, `tests/draftPlan.test.ts`, `tests/events.test.ts` | Malene valideres ved oppstart. Feil, tidsavbrudd, ugyldig plan og tvunget feil gir malens plan med varsel. |
| FR-7 | Redigere planen | `tests/events.test.ts`, `tests/helperPage.test.ts` | Legge til, endre, slette; endring av akseptert oppgave merkes (AD-13). |
| FR-8 | Legge til hjelpere på e-post | `tests/helpers.test.ts` | Maks fem; samme e-post gir samme hjelper og lenke. |
| FR-9 | Tildele oppgave | `tests/helpers.test.ts`, `tests/taskRules.test.ts` | |
| FR-10 | Kopiere hjelperlenken | `tests/helpers.test.ts` + **manuell** | Testen sjekker knappen, `copy.js` og den skrivebeskyttede lenken. **Manuell:** klikk «Kopier lenke» i en nettleser, lim inn, og sjekk at hele lenken kom med. **Testet manuelt 2026-10-28** etter endringen av `copy.js` i `261b8d6`: lenken kopieres riktig. E-post kommer i Epic 3. |
| FR-11 | Tildele på nytt | `tests/helpers.test.ts`, `tests/helperPage.test.ts`, `tests/taskRules.test.ts` | Den gamle hjelperens side viser ikke lenger oppgaven. |
| FR-12 | Tilgang med lenke | `tests/helperPage.test.ts`, `tests/helpers.test.ts`, `tests/seed.test.ts` | GET endrer aldri data, heller ikke påminnelsesvisningen; ugyldige lenker viser ingenting; 24 tilfeldige byte. |
| FR-13 | Svare ja eller nei | `tests/helperPage.test.ts`, `tests/taskRules.test.ts`, `tests/summaries.test.ts` | Svaret vises som nytt svar i arrangementet. |
| FR-14 | Endre svar | `tests/taskRules.test.ts`, `tests/helperPage.test.ts`, `tests/reminders.test.ts` + **manuell** | Ja til nei og nei til ja; et nytt ja gir en ny påminnelse, og Kari ser svaret som «Ny». Takketeksten navngir arrangøren og oppgaven. Boksen «Ombestemt deg?» er **testet manuelt 2026-12-08** ved 360 px og med tastatur. |
| FR-15 | Ferdig eller Kan ikke gjøres | `tests/helperPage.test.ts`, `tests/taskRules.test.ts` | Også fra påminnelseslenken. |
| FR-17 | Når påminnelsen sendes | `tests/reminderDue.test.ts`, `tests/reminders.test.ts`, `tests/seedReminders.test.ts` | 14 dager etter ja eller 3 dager før fristen; høyst én per ja; sen sjekk tar igjen det den gikk glipp av. Simulert tid. |
| FR-18 | Innholdet i påminnelsen | `tests/mailTexts.test.ts`, `tests/reminders.test.ts`, `tests/helperPage.test.ts` | Fast tekst, én oppgave per e-post, og påminnelseslenken viser bare aksepterte oppgaver. |
| FR-16 | Arrangøren markerer ferdig | `tests/helperPage.test.ts`, `tests/taskRules.test.ts` | |
| FR-19 | Oversikt over alle arrangementer | `tests/summaries.test.ts`, `tests/seed.test.ts` | Med testdata: Utdrikningslaget «I rute», Bryllupet «haster». |
| FR-20 | Oppsummeringer i arrangementet | `tests/summaries.test.ts`, `tests/seed.test.ts` | Med testdata gir hver oppsummering tallene i `docs/fixtures.md`. |
| FR-21 | Statusregler | `tests/status.test.ts`, `tests/dates.test.ts` | Oslo-dato, 7-dagers- og 3-dagersreglene, tidligere arrangementer. |
| FR-22 | Oppdatert ved neste lasting | `tests/summaries.test.ts` | |
| FR-23 | Kjøre uten nøkler (mock-AI, ingen e-post) | `tests/draftPlan.test.ts`, `tests/events.test.ts`, `tests/reminders.test.ts` | Uten leverandør brukes mock-planen med testplan-varselet. I testmodus havner all e-post i testinnboksen. |
| FR-24 | Testinnboks | `tests/testInbox.test.ts`, `tests/reminders.test.ts` | Bare egne e-poster, nyeste først; krever innlogging; finnes ikke med testmodus av. |
| FR-25 | Testdata | `tests/seed.test.ts`, `tests/seedReminders.test.ts` | Tall som `EXPECTED_COUNTS`, to ulike seed-dager, gyldige rader, ny seed gir samme lenker, avvisning uten testmodus eller med `libsql://`. 12 påminnelser rett etter seed. |
| FR-26 | Send påminnelser nå | `tests/testInbox.test.ts` | De andre testkontrollene kommer i Story 4.2. |
| FR-27 | Automatiske tester | alle `tests/*.test.ts`, særlig `tests/config.test.ts` og `tests/seed.test.ts` | Hjelpemodulen `tests/helpers.ts` gir hver test egen database, eksplisitt testmiljø og fast dato (1. november 2026). Ingen nett eller nøkler. |
| FR-28 | Oppsett og dokumentasjon | `tests/config.test.ts`, `tests/seed.test.ts` + **manuell** | Testene sjekker standardinnstillingene og at `docs/fixtures.md` har de riktige tallene. **Manuell:** les `README.md` og `.env.example`. |
| FR-33 | Levering med Docker | **manuell** | `docker build -t masterplan .` og `docker run --rm --env-file .env.example -p 3000:3000 masterplan`, deretter `/health`, testinnlogging og oversikten. `npm test` bruker ikke Docker. Resultatet av den manuelle kjøringen står under «Implementation Notes» i `.docs/implementation-artifacts/spec-1-6-seed-data-docker-and-examiner-guide.md`. Testinnboksen i containeren (Story 3.1, AC 8) er **testet manuelt 2026-11-10**: 12 påminnelser, ingen avvik. |
| NFR-1 | Hjelpersiden på mobil fra 360 px | `tests/helperPage.test.ts` (indirekte) + **manuell** | Den automatiske testen er bare en indirekte sjekk: den ser etter at stilarket ikke har faste bredder over 360 px. Selve kravet sjekkes manuelt. **Manuell:** åpne en hjelperlenke i nettleserens mobilvisning med 360 px bredde, og sjekk at siden ikke kan rulles sidelengs og at knappene er lette å trykke på. Gjør det samme med en påminnelseslenke og testinnboksen (Story 3.1, **testet manuelt 2026-11-10**: bestått). |
| NFR-2 | Sikkerhet | `tests/auth.test.ts`, `tests/app.test.ts`, `tests/helperPage.test.ts` | Saltede scrypt-hasher, helmet, sikre informasjonskapsler, hjelperhoder. |
| NFR-3 | Personvern mot AI-tjenesten | `tests/draftPlan.test.ts`, `tests/events.test.ts` | Leverandøren får bare `templateKey`, `eventDate` og en beskrivelse uten arrangementsnavn og hjelperdata; skjemaet opplyser om det. |
| NFR-6 | Tidsgrense for AI-utkastet | `tests/draftPlan.test.ts` | 30 s med falske timere; forespørselen avbrytes og malens plan brukes. |
| NFR-7 | Respektfulle påminnelser | `tests/mailTexts.test.ts` | Fast tekst uten utropstegn eller humor. |

### Kuttet for leveringen (2026-12-08)

Begrunnelsen står i PRD §8 → Cuts for the delivery.

| Krav | Story | Merknad |
|---|---|---|
| FR-5 (ekte AI-utkast fra Anthropic), NFR-4 (kostnadstak) | Story 2.2 | AI-kjeden med mock, validering og fallback er bygget og testet (Story 2.1, se FR-5 og FR-6 over). |
| Publisering og ekte e-post gjennom Gmail, den daglige sjekken med cron og `CRON_SECRET` (NFR-8) | Story 1.7, 3.2 | Påminnelsene er bygget og testet i testmodus (Story 3.1). |
| FR-10 (e-post med hjelperlenken), FR-26 (de andre testkontrollene), FR-30, FR-31, FR-29, FR-32 | Epic 4 | Should; kuttlista er brukt fullt ut. |
| Vennetesten (produktmålene SM-1 til SM-5) | – | Ikke gjennomført. |
