# Gjeldende AI-leveranse – 4. desember 2026

[PR #426](https://github.com/ExpoProffsenter/expo-proffdok/pull/426) leverte ett sidepanel på tvers av Hjelp, butikkhjelp og kladdforslag. Production `495b5cda90d6066e26bd0b95a119175aade6d8e9`. Demo `f4455bfa02e628e1433888447852eba132da1b7e` med grønn preflight. Ringside fikk svar i KS/HMS i produksjon. Enter, tomt oppfølgingsfelt og bevart samtale etter lukking ble verifisert.

**Pågående**. `fase45b-ai-produktveiledning-20261204` retter feil svar om inngangen til SJA. AI får det konkrete KS/HMS-verktøyvinduet og verifiserte steg for SJA, vernerunder, risikovurdering, Avvik/RUH og fremdriftsplan. Miljømål BEGGE. Preview + Sandbox-kode og full CI før ny TEST OK. Produksjon krever frontend og ny `company-ai`-versjon. Ingen migrasjon. Før endringen var `company-ai` v9 i Production og v16 i Sandbox.

**Fortsett i ny chat**. Les dette statuspunktet, [firmaets AI-hjelp](docs/architecture/COMPANY_AI_ASSISTANCE.md) og [oversikten over AI-handlinger](docs/architecture/COMPANY_AI_WORKFLOWS.md). Sjekk arbeidsbranchen, PR-en og faktisk deploy før videre arbeid. Produktkravet er én assistent og ett panel i hele den innloggede appen, også for butikkansatte i boligprosjekter. OpenAI og Claude skal støtte de samme handlingene. Assistenten skal stille oppfølgingsspørsmål og vise hva den fyller ut. Brukeren velger **OK, utfør**. Publisering, lagring og utsending følger modulens ordinære flyt. Generelle HR-maler og rutiner inngår. Fortrolige HR-opplysninger avklares særskilt. Varmepumpetilbudet fra Cordel var et eksempel for PDF-til-firmamal. ABK/FDV-innsamling er et separat spor.

**Neste arbeidspakke**. Start med å verifisere veien fra et spørsmål til riktig knapp og kladd i arbeidsflater som har AI fra før. Deretter utvid kunnskap og handlinger samlet for boligoppsett og pakker, prosjekt og sluttdokumentasjon, varer og lager samt generell HR. For eksempel skal butikkbruker kunne finne aktuelle Oras-varer, velge vare og underavsnitt under Expo, og godkjenne for valgt bolig. Bruk faktiske knapper, statiske arbeidsflatekoder, firmaets gjeldende tilgang og eksisterende handlingskontrakter. Test flere hele brukerreiser i én Preview-runde. Før dekning per arbeidsflate for hjelp, utfylling og rolle. Mock begge leverandører automatisk. Reell Claude-test er fortsatt uverifisert.


---

# Pågående – avvikssentral og Min side 27.11.2026

`fase45b-avvikssentral` legger til registrering og oppfølging fra Min side, prosjektvisning for direkte registrerte avvik og tilsynsoversikt. Miljømål BEGGE. Den additive lesemigrasjonen `20261127114637` er installert i Sandbox. De 11 nye SQL-kontrollene der besto med tilbakerulling av syntetiske saker. Produksjon og permanent demo avventer innlogget Preview-prøve og TEST OK.

Siste produksjonsleveranse er [PR351](https://github.com/ExpoProffsenter/expo-proffdok/pull/351) på main `ad7c66da`, med pakkefordeling for flere boliger og samlet klargjøring.

---

# Gjeldende leveransestatus – 25.11.2026

[PR349](https://github.com/ExpoProffsenter/expo-proffdok/pull/349) gjelder prisfri leveranseoversikt til håndverkeren i boligen, med bilder, bolig/adresse, automatisk én/to kolonner, sidemerking og bevarte merknader. Utskriften ligger i egen del «Til håndverkeren i boligen», utenfor varebestilling. Kundens prisvisning/bestillingsbekreftelse i beboerportalen beholdes. Kenneth har gitt TEST OK25.11.2026. PR349 er fasit for grønn sluttkontroll, publisert Production-SHA, kontrollert main→demo, databaseinstallasjon og tilbakeføring.

Tilbudsdato og flyttbar «Ny fri tekst» er tidligere publisert gjennom PR347/348. Ingen rutine-e-post aktiveres og ingen reelle prøvebestillinger sendes av utskriftsarbeidet. Ny lesende bolig_work_order er eneste produksjonsmigrasjon i PR349 og skal bare installeres hvis funksjon/migrasjon fortsatt mangler. Tilbakeføring av utskriften: revert appendringen; den lesende funksjonen kan stå uten datatap.

## Tidligere leveransestatus – 14.11.2026

[PR338](https://github.com/ExpoProffsenter/expo-proffdok/pull/338) er merget som `2385a144d6628ea2f8db791f295b99766e1e9c5a`. «Rediger prosjektinfo» ligger ved prosjektnavnet og under Oppsett → Bygg og boliger. Skjemaet åpnes i dialog med bevart kladd. Kun prosjektleder på aktivt prosjekt kan redigere. Bolig uten valg viser «Grunnpakke og tilvalg er ikke klargjort» ved tomt pakkeoppsett, ellers «Boligvalg ikke startet». Lagrede valg, endret grunnlag og øvrige statuslag beholdes.

Verifisert: PostgreSQL2035, React, build/critical og hele CI43631861468 PASS på kandidat26996f7a46b06ccae1f24a8f214048d5162b971c. Førstesidens100 kontroller og boligveiledningens276 kontroller inkluderer den nye dialogen ved320/390/1363px, kladd, focus, Escape og tilgang. Første CI fant økt topphøyde; rettet uten svekket test. Migrasjon bolig_catalog_setup_status er installert én gang i begge miljøer. Faktisk produksjons-RPC som Orveis prosjektleder returnerer catalog_empty=true. Ingen pakker, beboerdata eller e-postinnstillinger er endret. Ingen reell test-e-post sendt. Innlogget produksjons-UI er ikke prøvd på nytt; UI er kontrollert med faktiske komponenter i Chromium og publiserte ressurser etterkontrolleres.

[PR337](https://github.com/ExpoProffsenter/expo-proffdok/pull/337): «Publiser nå» og dialog behandles hele døgnet. Dialog samles i to minutter. Datoplanlagte varsler publiseres fra08 på valgt dato. Automatiske fristpåminnelser krever prosjektvis opt-in og starter08–18 Europe/Oslo. Orvei har dem av. Beboer-/partnerlenke- og fremdriftstransport er aktive i produksjon; demo har transport av. Import og lagring av plan sender ikke beboervarsler.

Orvei/Aamodthagen: 29bygg,126boliger,151eiere,1260aktiviteter og126bestillingsfrister ([PR335](https://github.com/ExpoProffsenter/expo-proffdok/pull/335)). Grunnpakke og tilvalg skal fortsatt være tomme. Kenneth har personlig butikktilgang i30dager. Ingen aktive aktivitetstitler inneholder Orvei-plan. Fasadebokser har82prosent dekning ([PR336](https://github.com/ExpoProffsenter/expo-proffdok/pull/336)).

Main → demo synkroniseres kontrollert med bevart overlay og data. Endelige SHA-er, READY-status, faktiske produksjons-/sandboxbindinger og siste preflight føres i PR338, som er releasefasit. Ingen seed/reset eller eksterne prøveutsendinger.

Tilbakeføring av PR338: revert appendringen. Det prisfrie catalog_empty-feltet kan bli stående bakoverkompatibelt. Ingen datatilbakeføring nødvendig. E-postpolicy og aktiveringstidspunkt fra PR337 beholdes. Sikkerhetsrådgiverens eksisterende generelle funn er uendret og er ikke erklært løst.

## Permanent demo

Synkronisert fra main `93e948775ff327534d297e24df8f15e181c57ca6` med bevart demo-overlay og Sandbox-data. Build/critical og kontrollside-regresjon bestått. Faktisk sandbox-preflight og kurssjekker er grønne; transport er fortsatt av. Endelig demo-SHA og READY dokumenteres i PR338.
