# Faktaliste til refleksjonsrapporten

## 2026-12-14 kl. 22:16 — FDHimolde

### Oppgave
Lage en faktaliste til refleksjonsrapporten, uten rapporttekst, og lagre den utenfor repoet: tidslinje, tall, KI-feil fra ki-loggen gruppert etter type, kuttene i PRD §8 og hvor promptene er lagret.

### Plan
- Hente datoer fra git og GitHub, og regne tidene fra GitHub om til norsk tid.
- Telle funnene i «Review Triage Log» i alle spec-filene og kjøre testene på nytt.
- Gå gjennom alle radene i `docs/ki-logg.md` og sjekke hvor promptene ligger.

### Resultat
- Faktalisten er lagret utenfor repoet. Ingen andre filer i repoet er endret enn denne loggen og `issues.md`.
- Tall: 10 av 18 stories bygget, 17 PR-er, 236 funn i kodegjennomgangene (88 rettet, 10 utsatt, 138 avvist) og 69 KI-feil fra ki-loggen i seks grupper.
- `npm test` gir 457 av 457 tester i 26 filer, og `npm run typecheck` er grønn.

### Åpne punkter
- Tilbakemeldingen på PRD fra 2026-11-12 har ingen synlig oppfølging i repoet. FR-1 har fortsatt den gamle teksten «Kari has invited you…».
- De ordrette promptene ligger bare lokalt, ikke i repoet. Avgjør om de skal leveres eller legges ved.
