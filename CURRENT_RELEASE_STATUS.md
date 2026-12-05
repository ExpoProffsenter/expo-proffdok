# Gjeldende KI-leveranse – 5. desember 2026

[PR #470](https://github.com/ExpoProffsenter/expo-proffdok/pull/470) er i produksjon på `e75c0b7`. **Bruk KI** åpner forslag til timer, utlegg og arbeidsoperasjoner. Fast Demo Sandbox kjører `37c27ea` og bestod preflight med produksjonsbaseline `e75c0b7`. PR-en inneholder verifisering og tilbakeføring.

Neste pakke ligger på `fase45b-ki-kshms-kladd-20261205` med miljømål BEGGE. Den samler forslag til SJA, avvik/RUH, vernerunder, risikovurdering og rutiner under **Bruk KI**. Claude-formatet testes med simulerte svar. Demo Sandbox har ingen Anthropic-tilkobling. Appkode følger Preview, CI og egen TEST OK.

---

# Tidligere AI-leveranse – 4. desember 2026

[PR #427](https://github.com/ExpoProffsenter/expo-proffdok/pull/427) er publisert. Production kjører main `794b4e8e9b11d17053e0e9e2a6d2f115f8fda974` med Edge `company-ai` v10. Demo Sandbox kjører `4fcffcf63e25f0dd531ec3e669093aa090a37935` med Edge v17 ved start av neste pakke. Vercel bekreftet READY på begge faste adresser, og de publiserte Edge-versjonene hadde samme bunthash.

**Produksjonskontroll av Expo-tilgang.** OpenAI var konfigurert. KI ble tildelt aktive, godkjente medlemmer i Bademiljø Expo (13 av 13) og Expo Proffsenter (11 av 11). Ringside stod på 1 av 22. Kenneths innloggede økt ga ekte OpenAI-svar i Aamodthagen i begge Expo-firmaene. Før boligvalg ba assistenten om å velge bolig. I Bademiljø Expo ble Oras 4200311 valgt fra faktiske katalogtreff for testboligen. Kladden viste én enhet, beboerpris 2 695 kr og valg mellom eksisterende og nytt Expo-underavsnitt. Kladden ble avbrutt før publisering. I Expo Proffsenter viste Tilbake til skjema boligvelgeren igjen. Innlogging som ordinær butikkmedarbeider og live Claude er fortsatt egne verifikasjonspunkter.

**Neste pakke, miljømål BEGGE.** Arbeidsbranch `fase45b-ai-boligoppsett-pakker-20261204`. Det felles KI-panelet bruker egne skjermområder for bygg og boliger, beboerimport, pakkekatalog og pakkevalg. Se [arbeidsflater og dekning](docs/architecture/COMPANY_AI_WORKFLOWS.md#boligoppsett-og-pakker). Følger vanlig Preview, CI og ny TEST OK. Krever frontend og oppdatert `company-ai`, uten migrasjon. Tilbakeføring er revert av frontend og gjenpublisering av Edge-kilden fra `794b4e8e` i berørt miljø.

Neste funksjonssteg er bekreftet kladdutfylling fra samtalen for boligoppsett og pakker med fersk tilgang og faktiske valg, deretter prosjekt/sluttdokumentasjon, varer/lager og generell HR. Cordel-PDF er et testeksempel. ABK-manualene følges opp i FDV-sporet.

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
