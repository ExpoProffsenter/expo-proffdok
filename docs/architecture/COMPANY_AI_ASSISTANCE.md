# Firmaets AI-hjelp

## Oppsett og bruk

1. Opprett en API-nøkkel i firmaets egen OpenAI- eller Anthropic-konto med fakturering og tilgang til modellen nedenfor. Et vanlig ChatGPT- eller Claude-abonnement dekker ikke API-forbruket.
2. Velg firma i ProffDok og åpne **Firma → AI-integrasjon** som firmaadmin. Velg leverandør, legg inn nøkkelen og velg **Koble til AI**.
3. Gå til en arbeidsflate, åpne **Hjelp → Spør AI** og beskriv oppgaven. Eksempler er «Hvordan går jeg fra befaring til et tilbud?» og «Hvordan setter jeg opp en sjekkliste?».
4. Bytt nøkkel ved å lagre en ny. **Koble fra** fjerner den lagrede nøkkelen og avslutter tilgangen for firmaet.

AI-hjelp ligger i det felles hjelpepanelet. Veiledningen dekker prosjekter, befaring, tilbud og kontrakt, Boligprosjekter, prosjektplan og fremdrift, KS/HMS, sjekklister, HR, Min side og timeføring, varer og bestillinger, FDV, prosjektfiler, overtagelse, garanti, rapporter og firmaoppsett. Brukeren kan følge stegene mens arbeidsflaten er åpen. Første versjon gir veiledning fra produktbeskrivelsen og skjermområdet. Prosjektdata, automatisk skjemautfylling, lagring og publisering inngår ikke i denne versjonen.

## Data, tilgang og kostnad

- Nettleseren får integrasjonsstatus via en autentisert RPC. Aktivt firma følger eksisterende arbeidsprofil, godkjent kontostatus og faktisk firmamedlemskap. Tilgang sjekkes også i Edge Function. Endring av integrasjonen krever firmaadmin i aktivt firma.
- Privat tabell knytter firma til nøkkel i Supabase Vault. Nettleseren kan ikke lese nøkkelen eller bruke den interne RPC-en. Ved hvert godkjente spørsmål henter serveren bare nøkkelen som tilhører dette firmaet.
- Leverandøren får veiledningstekst, en godkjent etikett for skjermområdet og det brukeren selv skriver. Ingen ID-er, skjemaer, databaseinnhold eller samtalehistorikk sendes automatisk. Svaret viser ren tekst.
- OpenAI Responses bruker `gpt-4.1-mini` med `store: false`. Anthropic Messages bruker `claude-haiku-4-5-20251001`. Forbruket trekkes hos valgt leverandør på firmaets konto. Det finnes ingen felles reservenøkkel, automatiske omsendinger eller leverandørbytte ved feil.
- Dagsgrensen er 100 leverandørforsøk per firma (UTC). Den bevares ved nøkkelbytte og frakobling. Firmaet styrer fakturering og forbruksgrenser hos leverandøren.
- Funksjonen gjelder ordinære, innloggede firmabrukere. Kunde- og beboerlenker, supportøkter og roller uten faktisk firmamedlemskap har ingen AI-tilgang. Den eksisterende, separate AI-funksjonen for gjennomgang av boligkontrakt omfattes ikke av denne integrasjonen.

## Installasjon og kontroll

Miljømål BEGGE. Kjør migrasjonene `20261204125751_company_ai_assistance.sql` og `20261204132900_company_ai_admin_lifecycle.sql`, og publiser Edge Function `company-ai` i Sandbox før Preview. Edge Function validerer brukertokenet selv via Supabase Auth. Den trenger Supabases innebygde prosjektvariabler, og ingen felles AI-nøkkel.

Kjør `node scripts/company-ai-check.mjs` og `npm run build`. Bruk separat Sandbox-firma for manuell test. Kontroller tom status før oppsett, at ansatte ikke får endre tilkoblingen, tilgjengelig veiledning i ulike moduler, firmabytte og frakobling. Endelig live leverandørtest kjøres med en nøkkel fra testfirmaet og faktureres der. Installer samme migrasjon og funksjon i Production etter TEST OK. Ved tilbakeføring kan frontend rulles tilbake og funksjonen deaktiveres uten å endre ordinære prosjektdata.
