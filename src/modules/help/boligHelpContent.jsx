import React from "react";
import { boligHelpTopics } from "../../../supabase/functions/_shared/product-help.mjs";
import { boligBuildingDraftHelp, boligEntranceDraftHelp, boligImportReviewHelp, boligNoticeDraftHelp } from "../../../supabase/functions/_shared/bolig-ai-preparation-help.mjs";
import { BOLIG_HELP_TOPICS as ORIGINAL_TOPICS } from "./boligHelpOriginalContent.jsx";
export { BOLIG_HELP_GROUPS } from "./boligHelpOriginalContent.jsx";

// Preserve the verified original topics and add current workflow guidance.
const workflowHelpTitles = {
  'bolig-structure': 'Legg til bygg og oppganger',
  'bolig-residents': 'Koble beboerlisten til boligene',
  'bolig-catalog': 'Opprett grunnpakker og tilvalg',
  'bolig-package-choice': 'Velg pakke for bolig eller rom',
};

export const BOLIG_HELP_TOPICS = [
  ...ORIGINAL_TOPICS,
  {id:"contracts-document-intake",group:"contracts",title:"Foreslå plassering av en kontraktsfil",body:(
    <><p>Åpne «Kontrakter» i riktig boligprosjekt og velg «Last opp dokument». Velg PDF, JPG eller PNG. Med KI-tilgang i firmaet og rett til å laste opp i prosjektet kan du trykke «Foreslå dokumentplassering».</p>
    <p>Kontroller prosjekt og dokumenttype. «OK, utfør» fyller kladden. Velg «Last opp og lagre» når du er klar. Hvis dokumentet allerede finnes og du har en revidert fil, velg «Dokument» og riktig original for å lagre en ny versjon. Filen leses lokalt på enheten.</p></>
  )},
  ...boligHelpTopics.map(({ key, steps }) => ({
    id: key,
    group: ['bolig-catalog', 'bolig-package-choice'].includes(key) ? 'packages' : 'structure',
    title: workflowHelpTitles[key],
    body: <>{steps.map(step => <p key={step}>{step}</p>)}
      {key === "bolig-structure" && <>
      <p>I et redigerbart boligprosjekt kan du åpne Bruk KI øverst i Oppsett → Bygg og boliger og velge Klargjør flere bygg eller Klargjør oppganger. Når du har gjennomgått valget og trykket OK, utfør, åpnes det utfylte skjemaet. Velg Tilbake til skjema og lagre på vanlig måte.</p>
      {boligBuildingDraftHelp.steps.map(step => <p key={step}>{step}</p>)}
      {boligEntranceDraftHelp.steps.map(step => <p key={step}>{step}</p>)}
      <p>Åpne «Bygg nytt prosjekt» og velg Hjelp → Spør KI i den tomme veiviseren. Skriv for eksempel «Lag boligprosjekt. Prosjektnavn: Solgløtt; 2 bygg, 2 oppganger per bygg, 3 etasjer per oppgang og 2 boliger per etasje».</p>
    <p>Fyll inn det som mangler og kontroller antall boliger før «OK, utfør». Gå tilbake til skjemaet. Juster navn, adresser og oppganger der, og velg «Opprett prosjektforside» når du har kontrollert oppsettet.</p>
      </>}
      {key === "bolig-residents" && <>{boligImportReviewHelp.steps.map(step => <p key={step}>{step}</p>)}
        <p>Se etter gruppen «Treff på adresse og bolignummer» under «Koble til bolig». Valget viser bygg, adresse og bolignummer.</p>
      </>}
      {key === "bolig-catalog" && <p>I grunnpakke eller tilvalgspakke åpner du Hjelp → Spør KI og skriver for eksempel «Finn Oras servantbatteri». Gå tilbake til skjemaet, velg katalogtreff, kontroller antall og avsnitt og trykk «OK, utfør».</p>}
      {key === "bolig-package-choice" && <p>Åpne Bruk KI i pakkevalget og velg Vis pakkevalg. Velg grunnpakke og tilvalg, og trykk «OK, utfør». Gå tilbake til skjemaet for å forhåndsvise og lagre kladden.</p>}
    </>,
  })),
  {id:"bolig-notice-draft",group:"people",title:"Klargjør beboervarsel med KI",body:<>
    {boligNoticeDraftHelp.steps.map(step => <p key={step}>{step}</p>)}
  </>},
  {id:"structure-release-toolbar",group:"structure",title:"Byggvalg og verktøylinje",body:(
    <p>Velg et bygg for å sette byggnavn og adresser i fokus over fasaden. Boligknappene beholder lesbar størrelse. Byggvalg, søk, boligfilter og Fasade/Boligliste er samlet i verktøylinjen. På bred skjerm bruker verktøyene midten og boligstatistikken høyre side. På smal skjerm deles de i lesbare grupper. Før du velger en bolig, bruker fasaden hele bredden. De tre stegene i boligleveransen kan åpnes under oversikten. Små prosjekter har også direkte byggknapper.</p>
  )},
  {id:"people-release-own-tasks",group:"people",title:"Egne boligoppgaver på Min side",body:(
    <p>På Min side vises de første fire boligoppgavene. Velg «Vis flere boligoppgaver» eller «Hent flere boligoppgaver» for resten. Trykk på overskriften for å folde listen sammen eller åpne den igjen. «Åpne oppgave» går til den vanlige arbeidsflaten.</p>
  )},
  {id:"progress-release-registration",group:"progress",title:"Registrer inn og ut på prosjektet",body:(
    <p>«Registrert på prosjektet» gjelder tilstedeværelse på byggeplassen. Velg «Registrer inn» når du kommer og «Registrer ut» når du går. Ansatte bruker Min side. UE bruker sin personlige lenke. Dette er tilstedeværelse, og er adskilt fra innlogging i appen og timeføring.</p>
  )},
  {id:"quality-release-status-choices",group:"quality",title:"Svar på kontrollpunkter i Bolig og UE-portalen",body:(
    <><p>Velg «OK», «Ikke aktuelt» eller «Avvik» ved punktet. Valgt OK og Ikke aktuelt får en grønn hake. Avvik får en oransje hake. Noen punkter tillater ikke Ikke aktuelt. Trykk på valgt svar igjen for å tømme det.</p>
    <p>Et avvik trenger fortsatt de vanlige opplysningene og eventuell dokumentasjon. «Lukket avvik» vises når det lagrede avviket kan følges opp. Bruk «Lagre kontroll» i Bolig eller «Lagre sjekkliste» i UE-portalen. Et valg alene lagrer eller fullfører ikke kontrollen.</p></>
  )},

  {id:"commerce-resident-choice-sections",group:"packages",title:"Avsnitt under Mine valg",body:(
    <><p>Prosjektleder kan velge «Samle i én tilvalgspakke» i pakkeoppsettet og fordele hele pakken til boliger i samme operasjon. Bruk «Legg til tilvalg i» i riktig avsnitt for å registrere varer og priser. Klargjør beboerportalen etter at grunnpakke og tilvalgspakke er fordelt.</p>
    <p>Ta tak i håndtaket ved avsnittsnavnet og dra avsnittet dit det skal stå. Rekkefølgen lagres når du slipper. Beboerne ser den samme rekkefølgen neste gang de åpner eller oppdaterer portalen.</p>
    <p>Slett et feil tilvalg fra varekortet i «Tilvalgspakke». I en grunnpakke åpner du «Rediger grunnpakke», velger «Slett vare» og lagrer. For aktive beboermenyer klargjør du valgene på nytt. Bekreftede bestillinger beholder den godkjente utgaven.</p>
    <p>For varer som ligger under Expo, åpner du «Rediger tilvalg» og velger en gruppe i «Underavsnitt i Expo». Bruk «Opprett nytt underavsnitt» for en ny gruppe eller «Direkte under Expo» for en vare uten gruppe. Klargjør valgmulighetene på nytt for å dele endringen med beboeren.</p>
    <p>For et utvidet bad i Aamodthagen kan prosjektleder eller en butikkansatt med tilgang åpne «Hjelp beboeren med bestilling» og velge «Endre Yacht-pris for denne boligen». Velg riktig vegg- eller gulvvariant og skriv inn ferdig pristillegg inkl. mva. Prisen oppdateres bare for den boligen. Prosjektleder åpner bestillingen hvis den er låst.</p>
    <p>«Hjelp beboeren med bestilling» åpner de samme varekortene og prisene som beboeren ser, på en hel side. Åpne «Flis» under grunnpakken for å se valg av inkluderte fliser. Ønsker kunden en ny vare, velg «Legg til vare for denne boligen», velg et avsnitt i Expo og kontroller prisen inkl. mva. Du kan skrive «Finn varenummer 4200311» til Spør KI for å søke på nummeret. Du kan også be om en manuell varelinje med varenummer og pris. Den nye varen vises sammen med de øvrige avkrysningsvalgene for boligen etter publisering. Gå gjennom valgene sammen, og la beboeren bekrefte samtykket før bestillingen registreres.</p>
    <p>For valg som er inkludert, åpner du varelinjen i grunnpakken. Under «Inkluderte alternativer for beboeren» skriver du ett alternativ per linje. Lagre pakken og klargjør portalen. Beboeren velger under «Grunnpakke», og valget følger bestillingen. Hvis et tilvalg erstatter grunnvaren, holder det å velge tilvalget.</p>
    <p>Under «Tilvalg» forklarer portalen hvordan beboeren velger, kontrollerer pris og går videre. Grunnpakkens varelinjer, inkluderte valg og tilvalgsavsnitt starter lukket. Trykk på avsnittet for å se valgene. Avkrysningene beholdes når avsnittet lukkes. Beboeren får også beskjed om å ta med beboerlenken til møtet og at det er mulig å få hjelp. «Se varer» viser varelinjer og tilgjengelige bilder. Et aktivt butikkforslag for boligen åpnes via «Se butikkforslaget». Beboeren tar stilling til forslaget under Avtaler.</p></>
  )},

  {id:"resident-project-documents",group:"packages",title:"Del felles dokumenter med beboerne",body:(
    <><p>Åpne «Oppsett», velg «Bygg og boliger» og trykk «Felles dokumenter til beboere». Velg én eller flere PDF-er på inntil 10 MB per fil. Juster dokumentnavnene ved behov og trykk «Publiser til alle boliger». Beboerne finner filene under «Dokumenter» på den vanlige lenken sin. Publisering av dokumentene sender ingen varsler.</p>
    <p>Hvis du la inn feil fil, bruk «Fjern fra portalen». Da kan beboerne ikke lenger laste den ned fra portalen. Legg inn riktig fil på samme sted.</p></>
  )},
];
