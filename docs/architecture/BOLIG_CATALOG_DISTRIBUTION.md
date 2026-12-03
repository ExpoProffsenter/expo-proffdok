# Pakker for flere boliger

Katalogen lagrer «Gjelder for» sammen med vareinnholdet. Hele prosjektet kan velges på én gang. Utvalg via bygg eller stamme er en snarvei til en eksplisitt liste over bolig-ID-er. En senere endring i bygg, stamme eller boligregistrering legger ikke automatisk nye boliger til listen. Hver bolig kan ha én tildelt felles grunnpakke. Rompakker og manuell klargjøring kan fortsatt brukes i eksisterende boligflyt.

Boliglisten lagres i en privat tabell med RLS. Den leveres bare til prosjektleder gjennom katalogen. Den inkluderes ikke i beboerdata. Katalogens revisjonskontroll og lås beskytter både pakkedata og tilordning, og serveren avviser boliger utenfor prosjektet og to grunnpakker for samme bolig. En skjult pakke fjernes fra boliglisten.

Eksisterende klargjøring av beboerlenker fryser en ny pakkevisning for hver valgt bolig med tildelte pakker. Den gjenbruker eksisterende beregning av varelinjer, fratrekk, kombinerbare tilvalg og kvitteringer. Valglisten for utsending bruker katalogrevisjonen i kontrollen av boliggrunnlaget. Hvis pakker redigeres etter gjennomgangen, må prosjektleder se over utvalget på nytt. Klargjøring gir ingen ordre eller e-post. Allerede publiserte visninger beholdes frem til ny klargjøring. Ved bekreftet bestilling må eventuelle endringer følges opp i boligens beboerportal. Boliger uten massetildeling beholder eksisterende arbeidsflyt.

Installer migrasjonen før appversjonen. Den oppretter ingen tildelinger og endrer ingen eksisterende lenker. Tilbakeføring av frontend lar eksisterende data og fryste bekreftelser stå. Ved behov for å slå av automatisk pakkevisning skal de to berørte databasefunksjonene og kataloginnpakningen tilbakeføres kontrollert med data og bekreftelser bevart.

## Pris per bolig for Yacht-flis

Yacht-variantene har hver sin grunnvare for vegg og gulv. En prosjektleder eller en butikkansatt med aktiv bistandstilgang kan justere Yacht-pristillegget i en åpen, publisert boligmeny. Serveren kontrollerer bolig, tilvalg, menyutgave, frist og bestillingslås. Den lagrer pristillegget per bolig og katalogtilvalg, oppdaterer den publiserte menyen og øker menyutgaven. En fornyet beboerlenke henter det samme pristillegget. Det private prisregisteret er utilgjengelig for direkte klientoppslag. En delt pakke kan publisere inntil 150 felles tilvalg og inntil 30 inkluderte alternativer.


## Felles dokumenter og sletting i pakkeoppsettet

Felles PDF-er lagres én gang per prosjekt i en privat tabell. Portalen får bare dokumentets ID, tittel og publiseringstidspunkt. Nedlasting via den offentlige RPC-en krever en gyldig portallenke og et dokument i samme prosjekt. Prosjektlederrettighet i aktivt firma kreves for opplasting og fjerning. Fjerning sperrer nye nedlastinger, sletter filinnholdet og loggføres.

Sletting av et tilvalg går gjennom katalogens ordinære tilgangs-, låse- og revisjonskontroll. Eventuelle katalogfordelinger og prisspesifikke Yacht-overstyringer for tilvalget fjernes i samme transaksjon. Publiserte og bekreftede versjoner beholder sine lagrede varelinjer. Grunnpakker kan ikke miste en varelinje som aktive tilvalg fortsatt erstatter.

Prosjektets avsnittsrekkefølge lagres med egen revisjon på den felles tilvalgspakken. Portalen leser rekkefølgen som visningsmetadata. Endringen oppretter ingen ny meny- eller bestillingsutgave.

## Lesende valgark for boligen

`bolig_resident_portal` støtter lesingen `choice_sheet` for prosjektleder og interne lesere i prosjektfirmaet. Den avviser supportøkter og boliger utenfor aktivt prosjekt. En aktiv publisert meny bruker de fryste tilbudene, med boligspesifikke tillegg. Uten aktiv meny gjenbruker utskriften den samme beregningen som klargjøring av en distribuert meny, inkludert grunnpakkefradrag, inkluderte alternativer og pris per bolig. Den private forhåndsvisningen har ingen skrivegren. Utskriftsdata inneholder ingen kontaktopplysninger, meldinger eller lenke. Profil og logo hentes via eksisterende firmaprofiltjeneste. Ved tilbakeføring kan klienten rulles tilbake uten endringer i eksisterende portaler eller bestillinger.

## Gyldighet og innsyn i bestillingshjelpen

Portalens serverlagrede utløp tar hensyn til boligens bestillingsfrist, planlagte overtakelsesaktivitet og dato for faktisk overtakelse i boligens overtakelsesvurdering. Planaktiviteter med navn «Overtakelse» eller «Overtagelse» (også med «Planlagt» foran) identifiseres som milepæl. Frist for portaltilgang regnes med norsk kalender og dekker sju hele dager etter overtakelsen. Både enkeltpublisering og samlet publisering bruker 90 dager for nye og fornyede lenker uten overtakelsesdato. Forhåndsvisningen bruker samme beregning. Utløp kan forlenges for aktive lenker uten å endre lenkens token. Tilbakekalte og utløpte lenker reaktiveres ikke automatisk. Bekreftelse og kladd bruker bestillingsfrist som før.

Bestillingshjelp validerer eksisterende supportøkt og krever samsvar med prosjektfirmaet. Gjeldende selskap, prosjekt, bolig og rettigheter sjekkes på samme måte som i egne økter. Support tillater bare serverhandlingen get og returnerer read_only. Ingen støttehandling kan lagre kladd, endre priser, publisere varer eller bekrefte en bestilling.
