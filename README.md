# G30 — Singleton: MasterPlan

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

MasterPlan hjelper én arrangør med å planlegge store private arrangementer (bryllup, utdrikningslag) sammen med hjelpere. Arrangøren lager planen fra en mal, legger til hjelpere og deler en lenke med hver av dem i en chat. Hjelperne svarer på mobilen uten å logge inn, og arrangøren ser hva som er ferdig, hva som haster og hva som trenger en hjelper.

Repoet inneholder applikasjonen og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

| Oversikten (Kari) | Hjelpersiden på mobil (Ola) |
|---|---|
| ![Oversikten med hilsen og ett kort per arrangement](docs/skjermbilder/oversikt.png) | ![Hjelpersiden på 360 px med banner, «Svar ønskes» og store knapper](docs/skjermbilder/hjelperside-mobil.png) |

![Arrangementssiden for Bryllupet med «Trenger deg nå», Hjelpere og Meldinger](docs/skjermbilder/arrangement.png)

Skjermbildene er tatt med testdataene etter UX-designet «Porselen» (Story 5.1).

## Medlemmer

- Fride Dons

## Kjør med Docker (for sensor)

Krever Docker. Appen kjører i testmodus med standardinnstillingene fra `.env.example`: ingen e-post forlater maskinen (den havner i testinnboksen i appen), ingen nøkler trengs, og databasen er en SQLite-fil inne i containeren. Første gang containeren starter, legges testdata inn.

1. **Bygg** (fra mappen med `Dockerfile`):

   ```bash
   docker build -t masterplan .
   ```

2. **Kjør:**

   ```bash
   docker run --rm --env-file .env.example -p 3000:3000 masterplan
   ```

   Loggen viser testinnloggingen og hjelperlenkene, og til slutt `MasterPlan kjører på http://localhost:3000 (testmodus: på)`.

3. **Åpne** <http://localhost:3000>. <http://localhost:3000/health> svarer `ok`.

4. **Logg inn** med `kari@example.no` / `hemmelig123`. Oversikten viser Bryllupet med oppgaver som haster, og Utdrikningslaget som «I rute».

5. **Påminnelser:** klikk **Testinnboks** øverst til høyre, og deretter **Send påminnelser nå**. Testinnboksen viser 12 påminnelser, uten nøkler eller nett. Påminnelsene sendes bare når du klikker knappen. En automatisk daglig sjekk er ikke bygget, fordi den hører til publiseringen (Story 3.2), som er kuttet.

6. **Stopp og nullstill:** trykk `Ctrl+C` i terminalen (eller `docker stop <container>`). Med `--rm` slettes containeren og dataene, så neste `docker run` starter med nye testdata.

Vil du beholde dataene mellom omstarter, gi containeren et navn og dropp `--rm`:

```bash
docker run --name masterplan --env-file .env.example -p 3000:3000 masterplan
docker stop masterplan      # stopper, dataene beholdes
docker start masterplan     # starter igjen uten ny seed
docker rm -f masterplan     # sletter containeren og dataene
```

Bruker du en annen port på maskinen, for eksempel `-p 8080:3000`, må du også sende med `-e APP_BASE_URL=http://localhost:8080`, ellers peker hjelperlenkene som skrives ut og vises i appen, til port 3000.

Ingen innstillinger eller hemmeligheter er bygget inn i bildet. Alt kommer fra miljøet ved `docker run` (`--env-file` eller `-e`).

## Kom i gang uten Docker (Node)

Krever Node.js 22.12 eller nyere.

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Appen kjører på <http://localhost:3000>. Databasen lagres i `data/local.db`, og migreringer kjøres automatisk.

`npm run seed` sletter databasefilen og legger inn testdataene på nytt. Den nekter å kjøre hvis ikke `TEST_MODE=true` og `DATABASE_URL` er en `file:`-sti. Stopp alltid appen (`npm run dev`) før du kjører den, uansett operativsystem. På Windows er filen låst mens appen kjører. På Linux og macOS blir filen slettet, men appen fortsetter å bruke den slettede filen og viser ikke de nye testdataene.

### Miljøvariabler

Alle innstillinger står i [.env.example](.env.example) med trygge standardverdier, og de valideres ved oppstart i `src/config.ts`. Med `TEST_MODE=true` trengs ingen hemmeligheter.

| Variabel | Hva den gjør | Standard i `.env.example` | Krav når `TEST_MODE=false` |
|---|---|---|---|
| `TEST_MODE` | Testmodus: ingen e-post forlater maskinen (den havner i testinnboksen), testinnboksen og **Send påminnelser nå** er tilgjengelige, og `npm run seed` er tillatt. Mangler den, er testmodus av. | `true` | Settes til `false` ved publisering. |
| `PORT` | Porten serveren lytter på. | `3000` | — |
| `DATABASE_URL` | Databasen. En `file:`-sti er lokal SQLite, en `libsql://`-URL er Turso. | `file:./data/local.db` | Påkrevd. |
| `DATABASE_AUTH_TOKEN` | Tilgangsnøkkel til databasen. | tom | Påkrevd når `DATABASE_URL` ikke er en `file:`-sti. |
| `SESSION_SECRET` | Signerer øktcookien. | `local-dev-secret-change-me` | Påkrevd, minst 32 tilfeldige tegn, og ikke standardverdien. |
| `APP_BASE_URL` | Adressen som brukes i hjelperlenkene og påminnelseslenkene. Tom betyr `http://localhost:PORT` i testmodus. | tom | Påkrevd, `http(s)`-URL. |
| `MAIL_TRANSPORT` | Hvordan e-post sendes. Bare `disabled` støttes foreløpig. | `disabled` | Påkrevd. |

## Testinnlogging

| E-post | Passord |
|---|---|
| `kari@example.no` | `hemmelig123` |

Du kan også registrere en ny arrangør på <http://localhost:3000/registrer>.

## Hjelperlenker fra testdataene

Åpne dem i et privat vindu (eller en annen nettleser), så ser du siden slik hjelperen ser den. Ingen innlogging trengs.

| Hjelper | Arrangementer | Lenke |
|---|---|---|
| Ola | Bryllup, utdrikningslag | <http://localhost:3000/h/ola-testlenke-masterplan-seed-01> |
| Kim | Bryllup, utdrikningslag | <http://localhost:3000/h/kim-testlenke-masterplan-seed-02> |
| Siri | Bryllup, utdrikningslag | <http://localhost:3000/h/siri-testlenke-masterplan-seed03> |
| `per@example.no` (uten navn) | Bryllup | <http://localhost:3000/h/per-testlenke-masterplan-seed-04> |

Lenkene er de samme etter hver seed. Hva testdataene inneholder, og hvilke tall appen skal vise, står i [docs/fixtures.md](docs/fixtures.md).

## Ting å prøve

Tallene under stemmer på dagen testdataene lages, og før du har endret noe. En ny `docker run --rm` eller `npm run seed` gir dem igjen.

1. Logg inn som Kari. Oversikten hilser deg med navn og viser ett kort per arrangement: Bryllupet med «2 haster · 4 trenger hjelper», «2 nye svar» og «15 av 23 ferdig», og Utdrikningslaget med «I rute», «1 nytt svar» og «6 av 16 ferdig».
2. Åpne Bryllupet ved å klikke på kortet i oversikten. «Trenger deg nå» viser de seks oppgavene som trenger deg: fire som trenger hjelper og to som haster. Til høyre står kortene **Hjelpere** og **Meldinger**, og under står **Fremdrift** med fristene gruppert per uke og **Alle oppgaver**. **Hjelpere** og **Alle oppgaver** er lukket fra start; klikk på overskriften for å åpne dem. Du kommer tilbake til oversikten ved å klikke på logoen **MasterPlan** øverst til venstre.
3. Klikk **Vis alle svar** under Meldinger. Svarene listes, de nye er merket «Ny», og når du går tilbake med **Skjul svar**, er antallet nye svar 0. Forhåndsvisningen i kortet merker ingenting som lest.
4. Åpne Olas lenke i et privat vindu. Klikk på **Hjelpere** i Bryllupet og deretter **Kopier lenke** ved Ola, eller bruk lenken fra [tabellen over](#hjelperlenker-fra-testdataene) eller loggen ved oppstart. Banneret sier «1 oppgave venter på svaret ditt», og «Lage bordkort» er merket «Svar ønskes». Klikk **Ja, jeg tar den**, gjerne med en melding. Takken sier «Takk! Kari ser at du tar «Lage bordkort».».
5. Last Bryllupet på nytt hos Kari. «Lage bordkort» er ikke lenger i «Trenger deg nå», og svaret er et nytt svar i Meldinger. Har Ola ombestemt seg? Gå tilbake til Olas vindu, åpne **Ombestemt deg? Endre svaret** på kortet og klikk **Nei**: takken sier «Takk for at du sa fra! …», og hos Kari er oppgaven tilbake i «Trenger deg nå». Med **Ja, jeg tar den** i samme boks tar han den igjen.
6. Åpne Siris lenke, som du finner på samme sted som Olas (steg 4). «Bestille kake» viser «Endret etter at du svarte», fordi Kari har flyttet fristen. Klikk **Ferdig**.
7. I «Trenger deg nå» hos Kari: velg en hjelper for «Hente antrekk» og klikk **Gi oppgaven**. Siden blir stående ved kortet. Klikker du **Gi oppgaven** uten å velge hjelper, får du «Velg en hjelper.» under valget.
8. Gi «Kjøpe pynt» (avslått av Kim) til Ola på samme måte. Kims side (lenken finner du som i steg 4) viser den ikke lenger.
9. Åpne kortet **Hjelpere** til høyre i Bryllupet, og klikk **Kopier lenke** ved en hjelper. Lenken kopieres uten å vises på siden; **Vis lenken** viser den hvis kopieringen ikke virker.
10. Åpne kortet **Alle oppgaver** nederst i Bryllupet og klikk **Endre** på en oppgave. I redigeringsboksen kan du endre navn og frist (**Lagre**), **Marker som ferdig** eller **Slett oppgaven**. Legg til en oppgave i kortet **Ny oppgave** rett under. Ferdige oppgaver står sist og kompakt.
11. Klikk på logoen **MasterPlan** øverst til venstre for å komme til oversikten, og deretter **Nytt arrangement**. Opprett et arrangement fra malen Bryllup eller Utdrikningslag. Knappen viser «Lager utkast …» mens planen lages, og et dobbeltklikk gir bare ett arrangement. Det nye arrangementet får sin egen fane. Klikk på **MasterPlan** igjen for å komme tilbake til oversikten.
12. Legg til én hjelper til i Bryllupet (det har fire): åpne kortet **Hjelpere** til høyre, og klikk **+ Legg til hjelper** nederst i kortet. Kortet lukkes når hjelperen er lagt til. Åpne det igjen, og se at skjemaet er borte, fordi et arrangement kan ha maks fem.
13. Åpne **Testinnboks** øverst til høyre og klikk **Send påminnelser nå**. Gjør steg 13–15 først, eller etter en ny seed: steg 6 gjør «Bestille kake» ferdig, og da blir det én påminnelse mindre. Med nye testdata sier meldingen «12 påminnelser er sendt.»: 2 for Bryllupet og 10 for Utdrikningslaget (se [docs/fixtures.md](docs/fixtures.md)). Hver påminnelse gjelder én oppgave og har en lenke.
14. Klikk **Send påminnelser nå** igjen. Meldingen sier «Ingen påminnelser har forfalt.», fordi hvert ja gir høyst én påminnelse.
15. Finn påminnelsen til Ola om «Planlegge bordplassering» i **Testinnboks**, og åpne lenken i den. Siden «Oppgaver du har sagt ja til» viser bare oppgavene han har sagt ja til. Klikk **Ferdig**. Du kommer til hele hjelpersiden, og oppgaven står som Ferdig.
16. Prøv sidene i nettleserens mobilvisning (360 px) og bare med tastaturet: ingen sidelengs rulling, og alle knapper og kort kan brukes med Tab, Enter og mellomrom.

## Kjente begrensninger

Disse delene er kuttet for leveringen 2026-12-08. Begrunnelsen står i [PRD §8 → Cuts for the delivery](.docs/planning-artifacts/prds/prd-MasterPlan-2026-10-19/prd.md).

- **Ingen ekte AI (Story 2.2 er kuttet).** Ekte AI koster penger, og sensor kjører appen i testmodus uten nøkkel. AI-kjeden er bygget og testet (Story 2.1): forespørselen uten hjelperdata, testplanen fra malen når ingen nøkkel er satt, validering av hver plan, malens plan som reserve og grensen på 30 sekunder. Appen sier fra etter at arrangementet er opprettet. Testplanen er malens faste plan, så den bruker ikke det du skriver i beskrivelsen av arrangementet. En ekte leverandør kan kobles på senere gjennom `PlanProvider` i `src/ai/index.ts`, med én ny fil. Kostnadstaket (NFR-4) hører til Story 2.2 og er kuttet med den.
- **Ingen publisering og ingen ekte e-post (Story 1.7 og 3.2 er kuttet).** Leveransen er koden og `Dockerfile`. I testmodus havner påminnelsene i testinnboksen. Med `TEST_MODE=false` og `MAIL_TRANSPORT=disabled` sendes ingen påminnelser, og de blir heller ikke registrert som sendt. Gmail og den automatiske daglige sjekken (`POST /internal/reminders/run` med `CRON_SECRET`) er ikke bygget.
- **Vennetesten er ikke gjennomført.** Den krever en publisert app eller ekte hjelpere på samme nett. Produktmålene i briefen er derfor ikke målt.
- Påminnelsene sjekkes bare når noen klikker **Send påminnelser nå**. En sjekk sender alle påminnelser som har forfalt, også for frister som har gått ut, så den første sjekken etter en lang pause kan sende mange på én gang (se `.docs/implementation-artifacts/deferred-work.md`).
- **Epic 4 er kuttet:** hjelperlenker deles bare ved å kopiere dem (e-post med lenken, Story 4.1). Det finnes ingen knapp for «Simuler AI-feil» eller andre testkontroller enn **Send påminnelser nå** (Story 4.2). Hjelpere kan ikke rettes eller fjernes (Story 4.3). Arrangøren kan ikke angre eller åpne en ferdig oppgave på nytt (Story 4.4). Arrangementer kan ikke endres eller slettes (Story 4.5).
- Sidene oppdateres ikke av seg selv. Last siden på nytt for å se nye svar.
- Ingen CSRF-tokens eller begrensning på innloggingsforsøk (lav risiko i et kursprosjekt med `sameSite: 'lax'`-informasjonskapsler).

## Tester

```bash
npm test            # alle automatiske tester, uten nett, nøkler eller Docker
npm run typecheck   # typesjekk
npm run lint        # lint og formatering med Biome
npm run lint:fix    # retter formatering og importrekkefølge automatisk
```

Testene bruker sin egen database per test og en fast dato, så de gir samme resultat hver dag, og de endrer aldri testdataene i `data/`.

## Mappestruktur

```text
src/                  applikasjonen
  routes/             HTTP-ruter (arrangør og hjelper) og paths.ts for alle URL-er
  services/           brukstilfeller; det eneste laget som skriver til databasen
  domain/             rene regler: oppgavestatus, statusregler, datoer og feilmeldinger
  ai/                 draftPlan: AI-utkast til plan, mock-plan og fallback til malens plan
  mail/               e-posttekstene, sending og testinnboksen (outbox)
  db/                 databasetilkobling, skjema og migreringer
  templates/          malene for bryllup og utdrikningslag
  views/              EJS-sider
public/               stilark og skript for nettleseren (copy.js, submit-once.js)
  fonts/              skriftene Lora, Source Sans 3 og Dancing Script som WOFF2, med OFL-lisens
seed/                 testdataene og kommandoene som legger dem inn
tests/                automatiske tester (Vitest)
docs/                 dokumentasjon for sensor og brukere av repoet
  skjermbilder/       skjermbildene i README
.docs/                BMAD-planlegging og implementasjonsartefakter
.logs/                sesjonslogger fra KI-øktene, per bruker
_bmad/, .claude/      BMAD-rammeverket og skills for Claude Code
```

Avhengighetene går én vei, `routes → services → domain`, som beskrevet i arkitekturen.

**`docs/` og `.docs/`:** `docs/` inneholder dokumentasjonen som skal leses for å bruke og vurdere repoet: testdata, sporbarhet, KI-logg og gap-analyse. `.docs/` inneholder arbeidsdokumentene fra BMAD-prosessen, altså planleggingen (brief, PRD, arkitektur, epics) og implementasjonen (én spec per story, sprint-status og utsatt arbeid). Mappen heter `.docs/` fordi BMAD er satt opp til å skrive dit.

## Dokumentasjon

**For sensor og brukere (`docs/`):**

- [docs/fixtures.md](docs/fixtures.md): testdataene og de forventede tallene.
- [docs/traceability.md](docs/traceability.md): hvilke akseptansekriterier, filer og tester som hører til hver story, og hvilke tester som dekker hvert krav.
- [docs/ki-logg.md](docs/ki-logg.md): KI-forslag som ble rettet, avvist eller presisert, med lenke til commiten.
- [docs/gap-analyse-2026-10-28.md](docs/gap-analyse-2026-10-28.md): gjennomgang av repoet mot sensorveiledningen, med tiltak.
- [docs/cost-and-mock-plan.md](docs/cost-and-mock-plan.md): kostnads- og mock-plan for språkmodell og e-post.
- [docs/sensorveiledning.md](docs/sensorveiledning.md): vurderingskriteriene prosjektet styres etter.
- [CLAUDE.md](CLAUDE.md): instruksene KI-assistenten følger, med kvalitetskrav, arbeidsflyt og Definition of Done.

**Planlegging (`.docs/planning-artifacts/`):**

- [Product brief](.docs/planning-artifacts/briefs/brief-MasterPlan-2026-09-25/brief.md), med [tilbakemelding fra faglærer](.docs/planning-artifacts/briefs/brief-MasterPlan-2026-09-25/tilbakemelding-product-brief.md)
- [PRD](.docs/planning-artifacts/prds/prd-MasterPlan-2026-10-19/prd.md)
- [Arkitektur](.docs/planning-artifacts/architecture/architecture-MasterPlan-2026-10-24/ARCHITECTURE-SPINE.md), med [forklaring](.docs/planning-artifacts/architecture/architecture-MasterPlan-2026-10-24/architecture-explained.md)
- [Epics og stories](.docs/planning-artifacts/epics.md)
- **Brainstorming og research** før brief-en (september 2026): research om eksisterende verktøy, AI-trender og klager fra brukere står i [addendumet til brief-en](.docs/planning-artifacts/briefs/brief-MasterPlan-2026-09-25/addendum.md) under «Competitive landscape», med kilder. Idémyldringen og valgene som ble tatt (målgruppe, AI-alternativer, tone og kuttede idéer) står i [beslutningsloggen fra brief-økten](.docs/planning-artifacts/briefs/brief-MasterPlan-2026-09-25/.memlog.md). PRD-, arkitektur- og UX-mappene har tilsvarende `.memlog.md`.

**Implementasjon (`.docs/implementation-artifacts/`):**

- [Sprint-status](.docs/implementation-artifacts/sprint-status.yaml)
- Én spec per story, for eksempel [story 1.1](.docs/implementation-artifacts/spec-1-1-project-setup-and-organizer-login.md)
- [Utsatt arbeid](.docs/implementation-artifacts/deferred-work.md)
