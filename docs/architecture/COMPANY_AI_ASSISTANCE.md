# Firmaets AI-hjelp

## Oppsett og bruk

1. Bruk firmaets konto hos leverandøren og kontroller fakturering og modelltilgang. API-forbruk håndteres separat fra ChatGPT- eller Claude-abonnementet. Hos [OpenAI](https://platform.openai.com/api-keys) velger du firmaets API-prosjekt og **Create new secret key**. I [Claude Console](https://platform.claude.com/keys/api-keys) velger du firmaets arbeidsområde og **Create key**. Kopier hele nøkkelen når leverandøren viser den. OpenAIs **Tracking ID** identifiserer nøkkelen i listen, mens den hemmelige nøkkelen starter med `sk-`.
2. Velg firma i ProffDok og åpne **Firma → AI-integrasjon** som firmaadmin. Velg leverandør, legg inn nøkkelen og velg **Koble til AI**.
3. Kryss av under **Hvem kan bruke AI?** for hver ansatt som skal kunne bruke firmakontoen, og velg **Lagre brukertilgang**. Firmaadmin krysser også av for seg selv ved behov. Ved oppsett eller nøkkelbytte har panelet direkte lenke til leverandørens nøkkelside.
4. Gå til en arbeidsflate, åpne **Hjelp → Spør AI** og beskriv oppgaven. Eksempler er «Hvordan går jeg fra befaring til et tilbud?» og «Hvordan setter jeg opp en sjekkliste?».
5. Bytt nøkkel med **Bytt API-nøkkel → Oppdater tilkobling**. Meldingen om at tilkoblingen er lagret bekrefter lagring. Prøv et spørsmål under **Hjelp → Spør AI** for å bekrefte at leverandøren svarer. **Koble fra** fjerner den lagrede nøkkelen og avslutter tilgangen for firmaet.

AI-hjelp ligger i det felles hjelpepanelet. Veiledningen dekker prosjekter, befaring, tilbud og kontrakt, Boligprosjekter, prosjektplan og fremdrift, KS/HMS, sjekklister, HR, Min side og timeføring, varer og bestillinger, FDV, prosjektfiler, overtagelse, garanti, rapporter og firmaoppsett. Brukeren kan følge stegene mens arbeidsflaten er åpen. Veiledningen bygger på produktbeskrivelsen og skjermområdet. I ordinær tilbudsbygger kan en bruker med AI- og salgstilgang velge **Lag tilbudstekst med AI**, lese forslaget og velge **Legg til i tilbudskladden**. Teksten legges til i innledningen og følger vanlig kladdlagring. Brukeren kontrollerer tilbudet og håndterer eventuell utsending.

I et arbeidspanel, for eksempel **Prosjektmeny**, **Sjekklister**, **Rapport og PDF** eller et redigeringsvindu i Boligprosjekter, åpner du **Hjelp → Spør AI** inne i vinduet. På PC åpner AI til høyre mens skjemaet står synlig. På mobil får AI hele skjermen. Bruk **Skjul AI**, **Tilbake til skjema** eller Escape for å fortsette der du var. Spørsmål, svar og tekst du skriver beholdes så lenge arbeidsvinduet står åpent. Forslag til utfylling vises i samme panel og krever bekreftelse. Etter utfylling gir **Vis i skjema** deg tilbake arbeidsflaten.

## Tilbud med poster fra samtalen

Åpne en redigerbar tilbudskladd i Befaring/Tilbud. Velg **Hjelp → Spør AI → Lag tilbud med poster**. Beskriv arbeidet og svar på eventuelle avklaringsspørsmål, for eksempel om utstyret skal leveres og om elektriker skal inngå. Se over innledning, poster og opsjoner og velg **OK, utfør – legg i tilbudskladden**. Forslaget legges til i den åpne kladden. Kontroller postene mot avtalt leveranse. Oppgi for eksempel «varenummer ABC123, 1 500 kr eks. mva.» dersom KI skal foreslå varenummer og pris på en post. ProffDok bruker bare eksplisitte opplysninger fra det brukeren har skrevet til disse feltene. Tomme felt og eventuelle forbehold kan fylles i tilbudsbyggeren. Samtalen sender fagopplysningene du skriver og opptil fire tidligere turer. Eksisterende tilbudsfelter og kundekort følger ikke med fra skjemaet.

## Malutkast fra Cordel

Fra **Nytt generelt tilbud** eller **Nytt våtromstilbud** velger du **Hjelp → Spør AI → Legg ved PDF** før du registrerer kunden. ProffDok leser PDF-en på enheten og viser teksten til gjennomgang. Fjern kundens personopplysninger, skriv eventuelt hvilke deler som skal med, og velg **Lag forslag til firmamal**. Gå gjennom postene og tilvalgene, gi malen et navn og velg **Lagre som firmamal**. Tilgangen kontrolleres på nytt før malen lagres for aktivt firma og valgt tilbudstype. Når malen brukes, fyller brukeren inn aktuelle priser.

I en åpen, redigerbar tilbudskladd kan du også legge ved en PDF og bruke **Legg i tilbudskladden**, kontrollere poster og priser og velge **Lagre som mal**. PDF-filen blir på enheten. Firmaets AI-leverandør mottar teksten brukeren godkjenner med **Lag forslag til firmamal** eller **Send spørsmål**.

Fra et eksisterende generelt tilbud eller våtromstilbud kan du be Spør AI om en ny kladd basert på tilbudet. Forslaget viser før- og etterbeløp for prosentvis endring av prisede poster uten varenummer og for eksplisitte nye mengder på m²-poster. Appen beregner prisene med gjeldende tilbudslogikk. Forslaget behandles lokalt. **OK, utfør – opprett ny tilbudskladd** kontrollerer tilgang, saksbehandler og valgt grunnlag før den oppretter en ny salgssak. Vedlegg, bilder, publiserte versjoner og kundeaksept blir i opprinnelig sak.

## Hva AI-en vet om appen

[AI-handlinger i Expo ProffDok](COMPANY_AI_WORKFLOWS.md) beskriver bekreftelse, modulrettigheter og arbeidsflytene for utfylling.

Hjelp og Spør AI bruker de samme grunnleggende arbeidsstegene fra `supabase/functions/_shared/product-help.mjs`. Vanlig Hjelp har i tillegg søk, videoer, detaljveiledninger og egne fagkapitler. Noen faktiske knappnavn og tilbudsstatuser er kodeverdier som både appen og veiledningen bruker. Endre disse verdiene og de relevante stegene sammen med arbeidsflyten.

Spør AI viser tidligere spørsmål og svar i den åpne arbeidsøkten. Enter sender spørsmålet. Shift+Enter setter inn linjeskift. Feltet tømmes etter et svar, og beholder teksten ved feil. **Ny samtale** tømmer historikken. Hjelp kan lukkes og åpnes igjen i samme arbeidsflate. Samtalen lagres ikke i databasen eller i nettleserlagring. Ved bytte av firma, bruker eller hjelpekontekst starter en ny samtale.

Ved vanlig spørsmål velger serveren relevante steg ut fra spørsmålet, skjermområdet og tilgangene til brukeren i aktivt firma. Den sender også en kort beskrivelse av hvilke AI-handlinger produktet faktisk støtter i denne sammenhengen. For tilbud opplyser koden om en redigerbar kladd er åpen. Fordi dette er skjermstatus, kontrollerer serveren fortsatt tilgang separat. Produktveiledningen inneholder statisk, kvalitetssikret informasjon, ikke prosjektdata eller kildekoden til appen.

GitHub kjører `node scripts/company-ai-check.mjs` som del av de faste kontrollene. Testen sjekker blant annet vanlige spørsmål fra andre moduler, samsvar med Hjelp, faktiske knappnavn og hvilke opplysninger som holdes innenfor aktivt firma.

De felles arbeidspanelene og de egne arbeidsdialogene gjenbruker samme Spør AI. Appen gir dem aktivt arbeidsområde og innlogget bruker. Vinduets tittel, prosjektdata, bilder og feltverdier hentes ikke inn i forespørselen. Svar og historikk fra popupen holdes i popupen. Statisk veiledning følger aktiv modul. Felles paneler kan angi et fast skjermområde. KS/HMS-verktøy bruker den samme veiledningen og de samme knappnavnene som Daglig arbeid og redigeringsskjermene. Et spørsmål om SJA får riktig inngang fra KS/HMS-verktøy eller fra Avvik/SJA/RUH i prosjektet. Prosjektinngangen krever prosjekt- og KS/HMS-tilgang. I Boligprosjekter har Bygg og boliger, beboerimport, pakkekatalog og pakkevalg for bolig eller rom egne skjermområder. Serveren sjekker tilgang til Boligprosjekter i aktivt firma før disse stegene blir tilgjengelige for modellen. Beboerliste, pakkeinnhold og redigeringsfelter sendes ikke med fra skjemaet. Nye skjermområder skal bruke en fast kode og produkttekst som kan testes mot de faktiske knappene. Den vanlige vedleggsflyten for tilbud ligger under Hjelp i appens toppfelt.

## Data, tilgang og kostnad

- Nettleseren får integrasjonsstatus via en autentisert RPC. Aktivt firma følger eksisterende arbeidsprofil, godkjent kontostatus og faktisk firmamedlemskap. Tilgang sjekkes også i Edge Function. Endring av integrasjonen krever firmaadmin i aktivt firma.
- Privat tabell knytter firma til nøkkel i Supabase Vault. Nettleseren kan ikke lese nøkkelen eller bruke den interne RPC-en. Ved hvert godkjente spørsmål henter serveren bare nøkkelen som tilhører dette firmaet.
- Ved oppfølgingsspørsmål får begge leverandørene opptil fire tidligere spørsmål og svar sammen med dagens spørsmål. PDF-svar kan følge opp samme vedlegg i samme redigerbare tilbudskladd. Tidligere vedleggstekst kopieres ikke inn i samtalehistorikken. Ved eksplisitt bestilling i tilbudsbyggeren bruker serveren fagfeltene i den lagrede befaringen under brukerens egen databasetilgang. Den handlingen sender fagtekst og bestilling, og kontrollerer tilgang og kildeversjon på nytt før innsetting.
- OpenAI Responses bruker `gpt-4.1-mini` med `store: false`. Anthropic Messages bruker `claude-haiku-4-5-20251001`. Forbruket trekkes hos valgt leverandør på firmaets konto. Det finnes ingen felles reservenøkkel, automatiske omsendinger eller leverandørbytte ved feil.
- Dagsgrensen er 100 leverandørforsøk per firma (UTC). Den bevares ved nøkkelbytte og frakobling. Firmaet styrer fakturering og forbruksgrenser hos leverandøren.
- Funksjonen gjelder ordinære, innloggede firmabrukere. Kunde- og beboerlenker, supportøkter og roller uten faktisk firmamedlemskap har ingen AI-tilgang. Den eksisterende, separate AI-funksjonen for gjennomgang av boligkontrakt omfattes ikke av denne integrasjonen.

## Installasjon og kontroll

Miljømål BEGGE. Kjør migrasjonene `20261204125751_company_ai_assistance.sql` `20261204132900_company_ai_admin_lifecycle.sql` og `20261204135832_company_ai_assignment.sql`, og publiser Edge Function `company-ai` i Sandbox før Preview. Edge Function validerer brukertokenet selv via Supabase Auth. Den trenger Supabases innebygde prosjektvariabler, og ingen felles AI-nøkkel.

Kjør `node scripts/company-ai-check.mjs` og `npm run build`. Bruk separat Sandbox-firma for manuell test. Kontroller tom status før oppsett, at ansatte ikke får endre tilkoblingen, tilgjengelig veiledning i ulike moduler, firmabytte og frakobling. Endelig live leverandørtest kjøres med en nøkkel fra testfirmaet og faktureres der. Installer samme migrasjon og funksjon i Production etter TEST OK. Ved tilbakeføring kan frontend rulles tilbake og funksjonen deaktiveres uten å endre ordinære prosjektdata.
