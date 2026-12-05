# AI-handlinger i Expo ProffDok

AI skal kunne hjelpe innloggede brukere i hele appen. ProffDok viser hva AI vil gjøre, hvilket firma og hvilken arbeidsflate det gjelder, og hvilke konsekvenser handlingen har. Brukeren velger **OK, utfør** før handlingen gjennomføres. Appen bruker den eksisterende modulens tillatelser, validering og lagring. OpenAI og Claude skal støtte de samme handlingene.

ProffDok bruker **OK, utfør** til å plassere godkjente forslag i vanlige kladder for HMS-rutiner, KS-sjekklistemaler og generelle HR-samtalemaler. Tekstfeltene som vises i forslaget, kan erstatte tilsvarende felt i kladden. Nye punkter legges til innenfor skjemaets grense. Lagre utkast, Lagre mal og publisering bruker de ordinære knappene. Endringer i kladden eller tilgang underveis krever et ferskt forslag eller en fersk kontroll.

**Bruk KI** gir forslag i redigerbare rutiner, SJA, risikovurdering 5×5 og vernerunder med egne sjekkpunkter. De samme kladdvalgene finnes når de relevante skjemaene åpnes fra prosjektet. AI kan foreslå arbeidstrinn, farer, tiltak og sjekkpunkter. Nye rader legges til, og et tomt startpunkt kan fylles ut. Risikoscore, kontrollsvar, deltakere, frister, beslutninger, signering og fullføring bruker de vanlige feltene og handlingene. En vernerunde basert på en publisert sjekklistemal beholder malens punkter.

Ved generering kommer faggrunnlaget fra det brukeren skriver. Firmaets KS/HMS-tilgang kreves for AI-forslag i de tre nye kladdtypene. Produktet sender spørsmålet og den valgte kladdtypen til AI-funksjonen. Kladdens eksisterende innhold, bilder, person- og prosjektopplysninger fra skjemaet følger ikke med. ProffDok henter ikke medarbeidere, referater, sykefravær eller annen fortrolig HR-informasjon til forespørselen. Bruk av slikt materiale er en egen produktavklaring.

### Sjekkpunkter og samtalemaler

I **Sjekklistesentral → Ny sjekkliste** åpner **Bruk KI → Foreslå sjekkpunkter** forslag til malens tekst og sjekkpunkter. I redigeringen under **HR → Samtalemaler** gir **Bruk KI → Lag forslag til samtalemal** forslag til generelle spørsmål og innledning. **OK, utfør** fyller ut den åpne kladden. Gå gjennom teksten og bruk den vanlige lagringen. Sjekklistemaler publiseres med **Lagre og publiser**. En lagret HR-mal starter ingen samtale.

### Generell oppstarts- og opplæringsmal i HR

**HR → Samtalemaler → Bruk KI → Klargjør oppstartsmal** tar utgangspunkt i første arbeidsuke, oppfølging etter første måned eller opplæring i en ny oppgave. Velg generelle temaer og se over forslagene. **OK, utfør** sjekker gjeldende firma, bruker, KI-tilgang og tillatelse til å administrere samtalemaler. Forslaget åpnes som en ny **Oppfølgingssamtale** i den ordinære malredigeringen. Eksisterende ulagret arbeid må håndteres i malredigeringen før en ny oppstartsmal kan klargjøres. Bruk **Lagre mal** for å lagre når den er gjennomgått. Valg og spørsmål behandles lokalt. Ingen medarbeideropplysninger, svar eller samtalereferater inngår.

**Bruk KI → Lag forslag til avvik** og **Lag forslag til RUH** kan formulere tittel og hendelse fra det brukeren skriver. I en redigerbar, åpen sak kan **Foreslå videre oppfølging** fylle tekstfeltet Videre oppfølging. Ansvar, frist, faktisk utførte tiltak, kontroll og lukking håndteres i den vanlige flyten. Skjemaet sender bare det brukeren skriver i AI-feltet.

I en redigerbar prosjektplan finnes **Foreslå arbeidsoperasjoner** under **Arbeidsoperasjoner → Bruk KI**. Egne fremdriftsplaner i KS/HMS bruker det samme valget i vinduet **Arbeidsoperasjoner**. **OK, utfør** legger til operasjoner som mangler i kladden. De starter uten datoer, tider eller bemanning. Serveren kontrollerer at aktiv bruker kan redigere riktig plan og at lagret revisjon er den samme ved forslag og godkjenning. Plan-ID og revisjon brukes til intern kontroll. AI-leverandøren får spørsmålet fra AI-feltet og formatet for forslaget. Planinnhold, deltakere og eksisterende perioder hentes ikke inn i leverandørforespørselen.

Butikkansatte finner **Hjelp** øverst i boligvelgeren under **Min side → Mine boligprosjekter** og i **Hjelp beboeren med bestilling**. De kan bruke **Spør AI** før de velger bolig hvis de har AI-tilgang i aktivt firma. Innlogging og boligsamarbeid styrer hvem som kan åpne bestillingshjelpen. AI-valget bruker den ansattes aktive firma. Den mottar produktveiledning og spørsmål brukeren skriver. Boligens identitet, varer, priser og beboerdata følger ikke med fra visningen. Supportmodus gir kun kort veiledning.

I **Min side → Mine timer → Ny registrering** viser en aktiv arbeids- eller overtidskategori i antallsmodus **Bruk KI → Lag forslag til timer** for antall timer og merknad. Velg en aktiv utleggskategori for **Bruk KI → Lag forslag til utlegg** med beløp i kroner og merknad. Velg kategori, dato og prosjekt i skjemaet og se over forslaget før **OK, utfør**. Kvittering legges ved med vanlig opplasting. Sjekk beløp og timer før du lagrer. Serveren kontrollerer den innloggedes egen uke, aktiv kategori og lagret revisjon ved forespørsel og utfylling. Fravær og tidsur følger den ordinære flyten.

I **Prissøk → plukkliste → Send bestilling til leverandør** kan du velge **Bruk KI → Lag forslag til leverandørmelding** for å fylle ut meldingsteksten. Samme panel har **Sjekk bestillingskladden**. Gjennomgå forslaget og velg **OK, utfør**. Eksisterende bestillingsrettigheter sjekkes ved forslag og godkjenning. Mottaker, leveringsadresse, varer, priser og antall fylles ut og kontrolleres som før. Forhåndsvisning og utsending krever de ordinære handlingene.

Disse forespørslene bruker det brukeren skriver i AI-feltet. Timelister, kvitteringer, leverandørkontakter og varelinjer sendes ikke til AI-leverandøren fra skjemaet.

### Varetelling og varebestilling

I en lagret **Varetelling** med områder viser **Hjelp → Bruk KI → Se hva som gjenstår i tellingen** pågående og pausede områder. Ubekreftet registrering eller lokal kladd vises som neste steg før eksport. Cordel-veiledningen vises når arbeidsflaten har eksporttilgang og registrerte varelinjer. Fortsett, avslutt eller eksporter med de vanlige knappene.

I **Varebestilling** og i bestilling fra **Prissøk → Plukkliste** viser **Hjelp → Bruk KI → Sjekk bestillingskladden** manglende mottaker, adresse, eventuelt ønsket dato og varelinjer med ugyldig antall. Brukeren retter i ordinært skjema eller plukkliste og går videre til eksisterende forhåndsvisning. Varelinjer, adresser og lageropplysninger i kladdkontrollen behandles lokalt.

I **Varebestilling → Sjekk bestillingskladden → Finn vare til bestillingskladden** søker brukeren i det ordinære vareregisteret, velger ett treff og oppgir antall. Gjennomgangen viser vare, leverandør, varenummer og samlet antall. Ved **OK, utfør** sjekker appen firmatilgang til varebestilling, KI-tilgang og at kladden er fersk. Varen legges i eksisterende lokal bestillingskladd. Forhåndsvisning og sending bruker de vanlige handlingene.

I **Varetelling → Se hva som gjenstår i tellingen** kan områdets teller velge **Klargjør stoppmerknad**. Oppgi hva som er telt og hvor neste teller fortsetter. Ved **OK, utfør** sjekker appen KI-tilgang, telling, område, eier og revisjon mot serveren. Merknaden legges til i det lokale feltet. Bruk de ordinære knappene for pause eller ferdigstilling. Katalogsøk og status bruker appens ordinære tjenester. Vareforslaget og stoppmerknaden behandles lokalt uten modellkall.

## Boligoppsett og pakker

| Arbeidsflate | Hjelp og valg | Utfylling og tilgang |
| --- | --- | --- |
| Bygg nytt prosjekt | Spør AI viser et redigerbart oppsett for leilighetsbygg og ber om manglende tall | OK, utfør fyller en tom prosjektkladd etter ny kontroll av KI-tilgang, aktivt firma og kladd. Prosjektleder går videre med Opprett prosjektforside. |
| Oppsett → Bygg og boliger | Finner Legg til bygg, Legg til oppgang og lagreknappene | Skjemaet viser prosjektets bygg. Lagreknappene krever ordinær redigeringstilgang. |
| Importer beboere fra Excel | Forklarer kolonner, boligkoblinger og hovedkontakt | Kontroller importkladden viser kolonnene og kan åpne den ordinære forhåndsvisningen etter OK, utfør. Fil, kontakter og boliger behandles lokalt. |
| Nytt beboervarsel | Klargjør beboermelding viser teksten, prosjektet, boligutvalget og datoene | OK, utfør fyller overskrift og melding. Lagring og publisering følger vanlige valg. |
| Grunnpakker og tilvalgspakker | Forklarer forskjellen på Ny grunnpakke, Nytt tilvalg og Ny tilvalgspakke | I redigering kan KI åpne et søk i brukerens varekatalog. Brukeren velger treff, antall og avsnitt før varen legges i kladden. |
| Pakkevalg for bolig eller rom | Finner Grunnpakke, Forhåndsvis pakkevalg og Lagre pakkevalg | Spør AI kan vise aktive grunnpakker og kompatible tilvalg i samtalen. OK, utfør fyller kladden med ordinær redigeringstilgang. |
| Bestillingshjelp for beboere | Finner katalogtreff og eksisterende eller nytt underavsnitt | Brukeren velger varen eller klargjør en manuell varelinje og kontrollerer pris og antall. OK, utfør publiserer via eksisterende butikktilgang for valgt bolig. |

Veiledningen og ordinær Hjelp bruker de samme produktstegene. I åpent pakkevalg kan du skrive «Vis pakkevalg», velge grunnpakke og tilvalg og trykke OK, utfør. ProffDok bruker den åpne boligen eller rommet og viser beløp fra katalogen. Varelisten, boligen og forslaget behandles lokalt i appen. Ved bekreftelse sjekker ProffDok KI-tilgangen og lar serveren validere bolig, rom, tilgang og pakkegrunnlag. Forhåndsvis pakkevalg og Lagre pakkevalg brukes videre i skjemaet. I en redigerbar grunnpakke eller tilvalgspakke kan du skrive «Finn Oras servantbatteri», velge Tilbake til skjema og gjennomgå de faktiske katalogtreffene. Før OK, utfør viser ProffDok valgt vare, antall og avsnitt. ProffDok kontrollerer KI-tilgang, pakkegrunnlag og varetreff før varen legges i kladden. Du kan søke etter flere varer i samme pakke og bekrefte hver vare. Eksisterende lagring og prising brukes videre. I bestillingshjelpen kan du også skrive «Legg til manuell vare: Knagg i krom; varenummer QA-77; pris 800 kr eks. mva.». Velg riktig bolig og kontroller avsnitt, antall og beboerpris inkl. mva. Manglende varenummer eller pris fylles inn i skjemaet. Bekreftelsen publiserer tilvalget for den valgte boligen. Beboerimporten viser eksakte treff på adresse og bolignummer i forhåndsvisningen. Når flere boliger passer, må brukeren velge selv. I eksisterende prosjekt kan prosjektleder bruke Bruk KI under Legg til bygg for å klargjøre navn på flere bygg. Veiviseren markerer bygg som allerede finnes, og OK, utfør fyller ett navn i den ordinære kladden. Bekreftelse sjekker aktivt firma, bruker, KI-tilgang, prosjekt og gjeldende byggrevisjon. Planlisten behandles lokalt. Hvert bygg lagres med Lagre bygg.

I **Legg til oppgang → Hjelp → Bruk KI → Klargjør oppganger** kan prosjektleder planlegge flere oppganger og fordele dem på lagrede boligbygg. Gjennomgangen viser adresse, etasjer og boliger per etasje. Adresser som finnes, inkludert arkiverte, kan ikke velges i veiviseren. **OK, utfør** sjekker KI-tilgang, firma, bruker, prosjektrevisjon og den ordinære kladden før bygg, adresse og etasjer fylles ut for én oppgang. Listen ligger lokalt per bruker, firma og prosjekt. **Lagre oppgang** bruker den ordinære flyten og oppretter boligene for valgt oppgang.

## Arbeidsflyter for samlede leveranser

| Arbeidsområde | Foreslåtte handlinger | Kontroll før utføring |
| --- | --- | --- |
| Hjelp og navigasjon | Oppfølgingsspørsmål, finne riktig skjermbilde og forklare neste steg | Brukerskjerm og eksisterende tilganger |
| Befaring, tilbud og firmamaler | Lage firmamal direkte fra PDF, lage tilbud fra befaring, redigere poster og opsjoner | Kontroller kunde eller firmamal, priser og endret kladd. Send og publiser med egne bekreftelser |
| Prosjekt og fremdrift | Opprette oppgaver, foreslå varighet og ansvar, legge inn referat og oppsummere restpunkter | Kontroller prosjekt, personer og datoer |
| KS og sjekklister | Lage firmamaler, foreslå kontrollpunkter og fylle ut avviksutkast | Faglig gjennomgang. Status, registrerte svar og signatur må følge faktisk utført kontroll |
| HMS og håndbok | Utarbeide rutiner, SJA, risikovurdering, vernerunde og RUH-utkast | Ansvarlig vurderer faktiske forhold. Publisering og signering følger arbeidsflyten |
| HR | Generelle samtalemaler, onboarding, opplæringsplaner og generelle personalrutiner | Firmaets HR-tilgang. Avklar fortrolige HR-data særskilt |
| Varer, lager og Cordel | Foreslå varetreff, bestillingskladd og oppfølging av varetelling. Forberede eksport | Bekreft vare, mengde, pris og mottaker. Katalog- og lagerrettigheter gjelder |
| Boligprosjekter og portaler | Klargjøre import, fremdrift, grunnpakke, tilvalg og meldingsutkast | Gjennomgå bygg, boliger, priser, mottakere og konsekvens før import eller utsending |
| Dokumenter, rapporter, FDV, overtakelse og garanti | Finne dokumenter og mangler, foreslå tekst og klargjøre pakker | Identifiser kilder og manglende dokumentasjon. Aksept og signatur gjøres av ansvarlig bruker |
| Min side, time og utlegg | Finne oppgaver og foreslå egne kladder for tid og utlegg | Bekreft bruker, dato, beløp og prosjekt. Godkjenning og overføring følger eksisterende rettigheter |
| Firma- og systemoppsett | Forklare oppsett og klargjøre endringer i firmaprofil og tilgang | Vis mål, felt og virkning. Bruk eksisterende administratorroller og bekreftelser |

Bygg flere sammenhengende handlinger per arbeidsbranch og test dem samlet i samme Sandbox Preview. Verifiser OpenAI og Claude, vanlig brukerflyt, endret firma og tilgang, feil og gjentatte forsøk. Bruk modulenes eksisterende sjekker for lagring, publisering og utsending. Oppdater oversikten med det som faktisk er levert og virksomt.

### Samlet test og publisering

Grupper arbeidsflyter etter rolle og arbeidsoppgave. Bygg og kjør utviklertester med OpenAI- og Claude-format før én samlet Preview. Før én oversikt over tilgjengelig produktveiledning, konkrete felt AI kan fylle ut, rollekrav og hva som er verifisert. Når en modul krever en egen PR av hensyn til grensekontrollen, behold én samlet Preview og én brukerbekreftelse for samme testede kode.

Kommende arbeidsområder samles i naturlige grupper. Boligpakken omfatter bygg og boliger, grunnpakke, tilvalg og bestillingskladd. Dokumentpakken omfatter FDV, rapport, overtakelse og garanti. Varer og lager omfatter katalogtreff, plukkliste og varebestilling. HR omfatter generell onboarding, opplæring og rutiner. Fortrolige HR-opplysninger avklares særskilt.

### Én assistent og flere arbeidsflyter

Spør AI, tilbudstekst og strukturerte kladdforslag bruker samme firmatilgang, leverandør og sidepanel. Arbeidsflytene beskriver hvilke felt som kan fylles, hvilken konto og kladd som gjelder, og hvordan brukeren gir klarsignal. Forslag og samtaler kan skjules mens arbeidet fortsetter.

I **Prosjektbeskrivelse** kan brukeren åpne **Bygg prosjektbeskrivelsen** fra toppfeltets **Bruk KI** eller **Hjelp → Spør AI**. Klikk valget eller skriv det nøyaktige navnet i samtalen. Den samme lokale veiviseren åpnes med tillatelsene og kladden til den aktive arbeidsflaten. Valget trekkes tilbake når arbeidsflaten lukkes.

I et redigerbart boligprosjekts **Oppsett → Bygg og boliger** viser felles **Spør AI** valget **Klargjør flere bygg**. Når et boligbygg er lagret, vises også **Klargjør oppganger**. Etter OK, utfør åpnes det utfylte, ordinære skjemaet. Bruk skjemaets vanlige lagringsknapp.

I en åpen, redigerbar **Fremdriftsplan** og i **Rapport og PDF** åpner **Bruk KI** den felles samtalen inne i arbeidsvinduet. Velg **Klargjør oppgavekladd** eller **Se valgte dokumenter**, eller skriv valgets navn. Panelet følger den åpne planen eller det aktuelle rapportvalget og lukkes når arbeidsvinduet lukkes eller tilgangen bortfaller.

I et redigerbart prosjekts **Produkter** finner du **Se FDV-mangler** i felles **Bruk KI**. **Rapport og PDF**, **Overtagelse** og **Garanti** viser også **Se punkter før overlevering**. Valgene følger aktiv arbeidsflate, bruker og firma. Innholdet vises lokalt fra de eksisterende prosjektoversiktene.

For full dekning gjenstår å kunne starte flere av disse arbeidsflytene direkte fra samtalen, vise hvilke felt som oppdateres i hvert skjema og utvide handlingene til boligimport og pakker, varer og lager, FDV, overtakelse, garanti og generell HR-opplæring. Arbeidspopupene skal følge samme åpne- og lukkemønster.

I dialogene **Importer beboere** og **Pakkevalg** åpner **Bruk KI** den felles samtalen i arbeidsvinduet. Valgene **Kontroller importkladden** og **Vis pakkevalg** bruker åpne, lokale kladder. **Varebestilling** og aktiv **Varetelling** viser også sine eksisterende kontroller fra felles **Bruk KI**. De ordinære kontrollene for tilgang, bekreftelse og lagring gjelder.

### Dokumentmottak og produktkilder

I Boligprosjekter kan en navngitt kontraktsadministrator med firmaets KI-tilgang velge **Foreslå dokumentplassering** etter filvalg i **Kontrakter → Last opp dokument**. ProffDok bruker filnavnet og overskrifter fra de to første sidene til å foreslå hovedkontrakt, vedlegg eller tillegg i det åpne prosjektet. Lesing og OCR skjer lokalt. Forslaget viser kilde og mål. Usikre treff og typiske tegninger får ingen foreslått kontraktstype. ProffDok sammenligner filens innhold med gjeldende versjoner i prosjektet. Samme tittel vises som mulig ny versjon. **OK, utfør** kontrollerer ordinær kontraktstilgang og KI-tilgang på nytt og fyller ut kladden. Opplasting bruker vanlig **Last opp og lagre**. Filen behandles av det private kontraktsområdet.

Videre leveranser:

- Felles opplastingspunkt for flere filer med eget mål og egen status per fil. Vis prosjekt, bygg, bolig og mottakere, og la usikre filer stå uavklart. Private kontrakter og dokumenter som kan deles med beboere må gå via hver sin tilgangskontroll.
- Tegningsregister med tegningsnummer og revisjon. Oppdag samme fil på tvers av filnavn, foreslå ny versjon ved samme dokumentnummer, og kontroller aktuell versjon før den erstattes. Vis hvilke filer som ble lagret ved delvis feil, og la brukeren prøve resten igjen uten å duplisere de lagrede.
- Kontrakter og referater kan gi utkast til ansvar, frister og oppgaver med sidehenvisninger. ProffDok må vise hvem som får se utdraget, logge hvem som godkjente det og la brukeren avklare usikre datoer. Dokumenttekst er en kilde til opplysninger, mens handlinger styres av brukerens bekreftelse og tilgang.
- Produktbilder i varekatalogen bør ha lenke til kilden, opplysninger om bruksrett og treff på eksakt varenummer og variant. Gjennomgå særskilt farge og størrelse før kobling. Produktbilder kan gjenbrukes fra katalogen i butikkhjelp, tilbud og pakker.
- Kopier av sjekklister og maler får ny kladd, egen historikk og redigerbare endringer. Signaturer, utførte kontroller, godkjenninger og varsler følger originalen.

### Synlig inngang og veiledning i arbeidsflaten

**Bruk KI** i hovedfeltet åpner den samme samtalen som **Hjelp → Spør AI**. Arbeidsflater kan tilby en egen knapp med et konkret neste steg. Første arbeidsflate med en slik knapp er **Aktiver som prosjekt** fra en akseptert salgssak. **Gå gjennom oppsettet** viser prosjektfeltene, hva som følger med fra tilbudet og hva brukeren gjør etter opprettelse. Sjekken bruker den delte produktveiledningen lokalt. Samtalen følger den aktive salgssaken i aktiveringen. Valg av KI-inngang eller veiledning sender ingen kunde- eller skjemadata og oppretter ingen prosjekter.

Nye KI-innganger skal peke på brukerens faktiske arbeidsflate, steg, rolle og de handlingene som finnes der. Legg knappnavn, vilkår og veiledningssteg i felles produktveiledning når Hjelp og KI bruker dem. Vurder om funksjonen trenger veiledning, et forslag til kladd, eller en utførbar handling med eksplisitt bekreftelse. Verifiser ny flyt og det opprinnelige skjemaet på mobil, ved firmabytte og i eventuell supportvisning. Support beholder ordinære grenser for innsyn og handlinger.

I **Aktiver som prosjekt** starter **Fyll ut prosjektkladden** en veiledet samtale med ett spørsmål om gangen. Den tar utgangspunkt i feltene som allerede er fylt fra tilbudet. Brukeren kan gå tilbake, kontrollere opplysningene og trykke **OK, utfør**. Appen sjekker aktivt arbeidsfirma, KI-tilgang og at kladden fortsatt er den samme. Bare endrede felt legges i kladden. Spørsmål og svar i veiviseren behandles lokalt. Opprettelse følger den vanlige aktiveringsknappen.

### Sjekklistemaler i prosjektoppstart

Åpne **KS/HMS → Verktøy og maler → Sjekklistesentral** under Forvaltning. Sjekklistesentralen gir et lokalt valg **Bruk KI → Kopier en firmamal**. En bruker med KI-tilgang og rett til å administrere firmaets sjekklister velger fra firmaets maler som ikke er arkivert. **Se over kopien** viser kilden, faget og antall punkter. Etter **OK, utfør** sjekker ProffDok aktiv KI-tilgang, firma, bruker, redigeringstilgang og at kildens revisjon og innhold fortsatt samsvarer. Eksisterende lokalt utkast beholdes til brukeren eventuelt bekrefter byttet. Kopien får ny mal-ID og nye punkt-ID-er. Felt, krav og referanser til de samme publiserte underskjemautgavene følger med. Kopien åpnes i vanlige **Bygg sjekkliste** og bruker **Lagre utkast** og **Lagre og publiser** som før. Valg og malinnhold behandles i appen. Ingen sjekkliste sendes til en modell.

I **Eksisterende sjekklister fra Prosjekt** er **Rediger som firmaversjon** den ordinære veien for vanlige prosjekt- og standardlister. Svar, signaturer, bilder og historikk hører til utført kontroll. Garantipunkter forblir låst. Etter publisering henter prosjektbrukere malen fra **Sjekklister → Legg til sjekkliste → Hent sjekkliste**.

### Tilgangsforslag for kunde og UE

**Deltakere og tilganger → Hjelp → Bruk KI → Klargjør tilgangskladd** bruker den åpne prosjektvisningens eksisterende portalroller og gyldighet. Velg kunde eller UE, velg en tilgjengelig registrert mottaker eller skriv inn e-post, og skriv meldingen. Før **OK, utfør** viser ProffDok prosjekt, mottaker, rolle, rettigheter og gyldighet. Ved bekreftelse kontrolleres KI-tilgang, firma, bruker og gjeldende kladdgrunnlag. Bare **Melding i e-post med tilgangslink** fylles ut. Valg og meldingskladd behandles lokalt. Tilgangskoder, deling og utsending bruker de ordinære handlingene i prosjektet. Support, låste prosjekter og visning uten redigeringsrett får ingen kladdinngang. Enkel ordre viser UE-valget.

### Prosjektinvolverte

**Deltakere og tilganger → Prosjektinvolverte → Hjelp → Bruk KI → Klargjør deltakerkladd** viser de faktiske kontaktfeltene og spør hvilken type deltaker som skal registreres. Før **OK, utfør** viser ProffDok prosjekt, navn, firma, rolle, kontaktopplysninger og om personen er valgt for senere prosjektmail. Ved bekreftelse kontrolleres KI-tilgang, firma, bruker, prosjekt, skriveadgang og at kontaktlisten fortsatt er den samme. Personen legges bare i den åpne kontaktkladden. Brukeren må kontrollere feltene og velge **Lagre prosjektinvolverte**. Handlingen oppretter ingen portaltilgang og sender ingen invitasjon eller e-post. Support, portalvisning, låst prosjekt og manglende KI-tilgang får ingen kladdinngang.

### Prosjektbeskrivelse

**Prosjektbeskrivelse → Hjelp → Bruk KI → Bygg prosjektbeskrivelsen** gir de samme standardtekstene som prosjektets skjema. Svar på hva som skal leveres og hva kunde og UE trenger å vite. **Se over beskrivelsen** viser teksten og hvem som kan få lese den. **OK, utfør** kontrollerer firma, bruker, KI-tilgang og gjeldende tekst før forslaget legges nederst i den åpne kladden. Vanlig prosjektlagring brukes videre. Standardtekst og svar behandles lokalt.

### Oppgavekladd i prosjektets fremdriftsplan

**Fremdrift → Åpne fremdriftsplan → Arbeidsoperasjoner → Hjelp → Bruk KI → Klargjør oppgavekladd** tar navn, fag, én valgfri deltaker og valgfrie perioder per oppgave. **Legg til oppgave** lar brukeren klargjøre flere oppgaver i samme veiviser. Gjennomgangen viser hver oppgave med fag, deltaker og arbeidsøkter. **OK, utfør** kontrollerer KI-tilgang, skriveadgang, planrevisjon, alle deltakere og aktivt kladdgrunnlag før alle oppgavene legges i én lokal planendring. Én oppgave åpnes i **Rediger arbeidsoperasjon**. Flere vises i planoversikten og kan angres i ett steg. Ved fanebytte med åpen KI-veiviser er planbyggeren skjult mens tilgang leses på nytt. Samme prosjekt og samme plan gjenåpner gjennomgangen. Endret firma eller mistet tilgang stenger den. Planbyggerens kalender- og lagringsregler gjelder. Feltene behandles lokalt uten modellkall.

I **Klargjør oppgavekladd → Hent oppgaver fra referat** kan brukeren velge en PDF på opptil 8 MB eller lime inn et utdrag. En linje som starter med **Oppgave:**, **Tiltak:** eller **Aksjon:** blir et valgbart forslag. En frist skrevet etter **; frist:** vises ordrett med kildelinjen både ved valg og gjennomgang. Valgte oppgaver legges til i den eksisterende veiviseren. **OK, utfør** sjekker tilgang og legger oppgavene i planens kladd. Brukeren velger selv deltaker og arbeidsøkter. PDF-en og utdraget behandles lokalt. PDF-forslag viser filnavn og sidetall, og forslag fra innlimt tekst viser linjenummer. Kilden følger gjennomgangen. Planen lagrer oppgavefeltene fra den ordinære veiviseren.

### FDV-mangler i prosjektets produktliste

**Produkter → Hjelp → Bruk KI → Se FDV-mangler** viser valgte standardprodukter og navngitte manuelle produkter som mangler lenke. Kontrollen bruker de eksisterende lenkefeltene. Den verifiserer ikke innholdet eller at lenken virker. **Åpne** på en kategori utvider den ordinære produktlisten. Brukeren går tilbake til skjemaet, kontrollerer produsentlenken og fyller den inn selv. Produktnavn, lenker og status behandles lokalt i veiviseren. Ingen modellkall, endring i produktmaster eller automatisk lagring inngår.

### Oppfølgingspunkter før overlevering

I **Rapport**, **Overtagelse** og **Garanti** har **Før overlevering** inngangen **Hjelp → Bruk KI → Se punkter før overlevering**. Veiviseren viser prosjektoversiktens eksisterende oppfølgingspunkter og viser garantigrunnlagets mangler der garanti gjelder. Opplysninger behandles lokalt. Snarveiene åpner ordinær arbeidsflate. Kontroll av rapportvalget, dokumenter, kontrakt, signaturer og utstedelse følger de vanlige skjemaene og tilgangene.

### Dokumentvalg i rapporten

**Rapport og PDF → Hjelp ved dokumentvalget → Bruk KI → Se valgte dokumenter** viser kategorier og antall fra gjeldende forhåndsvisning. Den viser også om valgt SJA mangler signatur, eller om rapporten inneholder åpen RUH, vernerunde eller risikovurdering under arbeid. Veiviseren bruker de ordinære rapportvalgene lokalt og åpner ingen nye kilder. Utvalg og eksport bruker eksisterende bekreftelser.

### Avtalevedlegg, merknadskladd og rapportdialog

I redigerbart **Avtalegrunnlag** og **Overtagelse** starter du henholdsvis **Sjekk filnavnet før opplasting** og **Klargjør merknadskladd** fra felles **Bruk KI**. Det er de samme veiviserne som i den lokale hjelpen. Ved bytte av arbeidsflate, prosjekt eller firma forsvinner valget. Sjekken av filnavnet leser bare vedleggslisten lokalt. Merknadskladden krever ordinær redigeringstilgang og eksplisitt **OK, utfør**.

**Avtalegrunnlag → Vedlegg / avtaledokumenter → Hjelp → Bruk KI → Sjekk filnavnet før opplasting** sammenligner oppgitt filnavn med vedlegg i prosjektet. Normaliserte filnavn og eksplisitte revisjonsmerker i samme filtype gir en liste over mulige andre versjoner. Brukeren vurderer dokumentinnhold, dato, versjon og om filen kan vises i kundelinken. Skrivebeskyttede visninger får ordinært innsyn. Opplasting og merking av signert kontrakt har egne knapper.

**Overtagelse → Hjelp ved merknadsfeltet → Bruk KI → Klargjør merknadskladd** spør hva som ble observert, og hva som gjenstår med ansvar for oppfølging. Før **OK, utfør** vises prosjekt, tilleggstekst og at merknaden kan følge kunderapporten. Ved bekreftelse sjekker appen firma, bruker, KI-tilgang og aktuell overtagelseskladd. Endring av prosjekt, kladd eller tilgang krever ny gjennomgang. Bare **Kommentar / merknader fra sluttbefaring** fylles ut. Teksten legges til eksisterende merknader. Inngangen vises før signering i redigerbart prosjekt. Lagring, signatur, avslutning og utsending følger ordinær flyt.

**Rapport og PDF** viser **Før overlevering** inne i rapportdialogen. Snarveiene lukker rapporten og åpner den ordinære prosjektfanen. Garantiprosjekter har en snarvei til **Avtalegrunnlag** for å kontrollere kontrakten. Filnavn, svar og prosjektstatus i disse stegene behandles lokalt i appen.

### Klargjøring før beboerimport og beboervarsel

**Importer beboere fra Excel → Hjelp → Bruk KI → Kontroller importkladden** viser kolonnene og markerer manglende eller doble valg. Etter **OK, utfør** kontrollerer appen aktiv KI-tilgang, arbeidsfirma, prosjekt og at importgrunnlaget fortsatt er det samme. Den ordinære **Forhåndsvis boligkoblinger** åpner en lokal kladd med boliggrupper og behov for hovedkontakt. Import krever ordinær bekreftelse i skjemaet.

**Nytt beboervarsel → Hjelp → Bruk KI → Klargjør beboermelding** spør om hendelsen, klokkeslett og hva beboerne må gjøre. Gjennomgangen viser prosjekt, valgt boligutvalg og datoer. Teksten legges til gjeldende melding. **OK, utfør** sjekker gjeldende firma, bruker, rolle, KI-tilgang og kladd før bare overskrift og melding fylles. Appen bruker den eksisterende lokale kladden. Mottaker, dato, kontaktperson, lagring og publisering bruker de vanlige kontrollene.

Hjelp i Boligprosjekter og de lokale KI-svarene bruker den samme produktveiledningen. Regneark, boligkoblinger, kontaktdata, varseltekst og mottakere i disse veiviserne behandles lokalt i nettleseren. Rollen som prosjektleder og prosjektets status styrer tilgang til de ordinære arbeidsflatene. En pågående lagring eller et ferdig publisert varsel sperrer ny KI-utfylling.
