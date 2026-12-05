// Product metadata shared by app controls, the manual and the assistant.
// Keep customer information and internal implementation details out of this module.
export const helpLabels = Object.freeze({
  ask: 'Spør AI',
  use: 'Bruk KI',
  fillProject: 'Fyll ut prosjektkladden',
  attach: 'Legg ved PDF',
  applyOffer: 'Legg i tilbudskladden',
  draftOfferWithLines: 'Lag tilbud med poster',
  applyOfferWithLines: 'OK, utfør – legg i tilbudskladden',
  saveTemplate: 'Lagre som mal',
  integration: 'AI-integrasjon',
  connect: 'Koble til AI',
  assign: 'Hvem kan bruke AI?',
  saveAiAccess: 'Lagre brukertilgang',
  rotateAiKey: 'Bytt API-nøkkel',
  newChecklist: 'Ny sjekkliste',
  publishChecklist: 'Lagre og publiser',
});

const labels = helpLabels;

export const projectActivationHelp = Object.freeze({
  workspaceLabel: 'Aktiver som prosjekt',
  invite: 'Vil du at jeg skal gå gjennom prosjektoppsettet med deg?',
  label: 'Gå gjennom oppsettet',
  question: 'Hva bør jeg sjekke før jeg aktiverer prosjektet?',
  steps: Object.freeze([
    'Kontroller prosjektnavnet. Skriv inn prosjektnummer dersom dere bruker det, og fyll inn hvem som skal være ansvarlig.',
    'Se over intern merknad og Data som skal følge videre. Kundeopplysninger, akseptert tilbud med valgte opsjoner, og befaringsgrunnlaget følger prosjektet. Kontrakt kan legges til i prosjektet senere.',
    'Velg Aktiver som prosjekt når oppsettet er klart. Fortsett deretter med prosjektets deltakere, fremdrift og sjekklister etter behov.',
  ]),
});


export const checklistCopyHelp = Object.freeze({
  workspaceLabel: 'Sjekklistesentral',
  question: 'Hvordan lager jeg en sjekklistemal fra en liste firmaet har?',
  label: 'Se valgene for sjekklistemaler',
  guideLabel: 'Kopier en firmamal',
  steps: Object.freeze([
    'Velg Ny sjekkliste for å begynne med en tom mal. I kladden kan du velge Få forslag med AI for å foreslå kontrollpunkter.',
    'For å kopiere en firmamal, velg Hjelp → Bruk KI → Kopier en firmamal. Velg malen, trykk Se over kopien og deretter OK, utfør. Gå gjennom kopien og velg Lagre utkast.',
    'I Eksisterende sjekklister fra Prosjekt kan du velge Rediger som firmaversjon på vanlige lister. Garantipunkter kan leses i biblioteket.',
    'Når en ansvarlig har publisert malen, åpner du prosjektets Sjekklister → Legg til sjekkliste. Velg eventuelt fag, og bruk Hent sjekkliste og deretter Åpne sjekkliste.',
  ]),
});

export const portalAccessDraftHelp = Object.freeze({
  workspaceLabel: 'Deltakere og tilganger',
  question: 'Hvordan klargjør jeg tilgang for kunde eller underentreprenør?',
  label: 'Gå gjennom tilgangsvalgene',
  guideLabel: 'Klargjør tilgangskladd',
  steps: Object.freeze([
    'I et redigerbart prosjekt, åpne Deltakere og tilganger og velg Hjelp → Bruk KI → Klargjør tilgangskladd.',
    'Velg portal og mottaker, og skriv meldingen. Se over prosjekt, rettigheter og gyldighet før OK, utfør. Bare meldingsfeltet fylles ut.',
    'Bruk den vanlige tilgangsvisningen for å kontrollere mottaker og eventuelt dele. Prosjektinvolverte er en egen kontaktliste.',
  ]),
});

export const projectParticipantDraftHelp = Object.freeze({
  workspaceLabel: 'Prosjektinvolverte',
  question: 'Hvordan klargjør jeg en ny prosjektinvolvert?',
  label: 'Gå gjennom deltakerfeltene',
  guideLabel: 'Klargjør deltakerkladd',
  steps: Object.freeze([
    'I et redigerbart prosjekt, åpne Deltakere og tilganger og velg Hjelp → Bruk KI → Klargjør deltakerkladd.',
    'Velg type deltaker og fyll inn navn, firma, rolle og kontaktopplysninger. Se over prosjekt, mottaker og om personen skal være med på prosjektmail før OK, utfør.',
    'Forslaget legges bare i kontaktlisten. Kontroller feltene og bruk Lagre prosjektinvolverte. Portaltilgang, invitasjon og e-post håndteres separat i de ordinære flytene.',
  ]),
});

export const projectDescriptionHelp = Object.freeze({
  workspaceLabel: 'Prosjektbeskrivelse',
  question: 'Hvordan skriver jeg prosjektbeskrivelsen?',
  label: 'Gå gjennom beskrivelsesvalgene',
  guideLabel: 'Bygg prosjektbeskrivelsen',
  steps: Object.freeze([
    'I et lagret, redigerbart prosjekt, åpne Prosjektbeskrivelse → Hjelp → Bruk KI → Bygg prosjektbeskrivelsen.',
    'Velg eventuelt en standardtekst. Beskriv leveransen og det kunde og UE trenger å vite før oppstart.',
    'Velg Se over beskrivelsen og OK, utfør for å legge teksten nederst i den vanlige beskrivelseskladden. Kunde og UE kan lese prosjektbeskrivelsen gjennom sine prosjektlenker. Bruk vanlig prosjektlagring videre.',
  ]),
});

export const projectTaskDraftHelp = Object.freeze({
  workspaceLabel: 'Arbeidsoperasjoner',
  question: 'Hvordan klargjør jeg oppgaver til fremdriftsplanen?',
  label: 'Gå gjennom oppgavevalgene',
  guideLabel: 'Klargjør oppgavekladd',
  steps: Object.freeze([
    'Åpne Fremdrift → Åpne fremdriftsplan → Arbeidsoperasjoner. Velg Hjelp → Bruk KI → Klargjør oppgavekladd.',
    'Skriv hva som skal gjøres. Velg eventuelt fag, deltaker og Legg til periode. Velg Legg til oppgave hvis du har flere. Velg Se over oppgaven eller Se over oppgavene, og kontroller hver oppgave før OK, utfør.',
    'Én oppgave åpnes i Rediger arbeidsoperasjon. Flere oppgaver legges samlet i planoversikten, der Angre fjerner dem i ett steg. Bruk Lagre fremdriftsplan når planen er klar.',
  ]),
});

export const projectFdvHelp = Object.freeze({
  workspaceLabel: 'Produkter og FDV',
  question: 'Hvordan finner jeg hvilke produkter som mangler FDV?',
  label: 'Vis hva jeg gjør med FDV',
  guideLabel: 'Se FDV-mangler',
  matches: /(?:fdv|datablad).*(?:mangl|status)|(?:mangl|status).*(?:fdv|datablad)/i,
  steps: Object.freeze([
    'Åpne prosjektets Produkter → Hjelp → Bruk KI → Se FDV-mangler. Oversikten viser valgte produkter uten FDV- eller databladlenke.',
    'Åpne kategorien fra oversikten. Velg Tilbake til skjema og fyll inn riktig produsentlenke på produktet.',
    'Åpne Rapport for å kontrollere hva som blir med i leveransen.',
  ]),
});

export const projectDeliveryHelp = Object.freeze({
  workspaceLabel: 'Før overlevering',
  question: 'Hva står igjen før jeg kan overlevere prosjektet?',
  label: 'Vis neste steg før overlevering',
  guideLabel: 'Se punkter før overlevering',
  steps: Object.freeze([
    'Åpne Før overlevering i Rapport og PDF, Overtagelse eller Garanti. Velg Hjelp → Bruk KI → Se punkter før overlevering.',
    'Åpne et punkt for å finne riktig skjema. På garantiprosjekter kan du gå direkte til garantigrunnlaget eller Avtalegrunnlag.',
    'Se over rapport og dokumenter. Bruk de vanlige skjemaene for signering, ferdigstilling og garanti.',
  ]),
});

export const reportSelectionHelp = Object.freeze({
  question: 'Hvilke kontroller og KS/HMS-dokumenter er valgt i rapporten?',
  label: 'Gjennomgå dokumentvalget',
  guideLabel: 'Se valgte dokumenter',
  steps: Object.freeze([
    'Åpne Rapport og PDF. Velg Hjelp → Bruk KI → Se valgte dokumenter ved dokumentvalget.',
    'Se hvilke grupper som er valgt. Gå gjennom åpne hendelser, dokumenter under arbeid og SJA som mangler signatur før rapporten deles.',
    'Bruk Tilbake til skjema. Åpne Velg KS/HMS til rapport eller Velg prosjektkontroller til rapport hvis valget skal endres.',
  ]),
});

export const projectDocumentCheckHelp = Object.freeze({
  question: 'Hvordan sjekker jeg om avtalevedlegget allerede finnes?',
  label: 'Kontroller avtalevedlegg',
  guideLabel: 'Sjekk filnavnet før opplasting',
  steps: Object.freeze([
    'Åpne Avtalegrunnlag → Vedlegg / avtaledokumenter → Hjelp → Bruk KI → Sjekk filnavnet før opplasting.',
    'Skriv filnavnet med filendelse. Kontrollen viser om navnet finnes og om et vedlegg kan være en annen versjon, for eksempel rev1 eller v2. Sjekk dato og innhold selv.',
    'Vedlegg vises i kundelinken. Kontroller hvem som kan se dokumentet og bruk Last opp tilbud / kontrakt fra skjemaet.',
  ]),
});

export const projectHandoverDraftHelp = Object.freeze({
  question: 'Hvordan klargjør jeg merknader fra sluttbefaringen?',
  label: 'Klargjør merknader fra sluttbefaringen',
  guideLabel: 'Klargjør merknadskladd',
  steps: Object.freeze([
    'Åpne Overtagelse og velg Hjelp ved merknadsfeltet → Bruk KI → Klargjør merknadskladd før signering.',
    'Beskriv hva dere så på sluttbefaringen og hvem som følger opp eventuelle restpunkter. Velg Se over merknadskladden.',
    'OK, utfør legger teksten nederst i Kommentar / merknader fra sluttbefaring. Se over teksten og velg Lagre utkast i skjemaet.',
  ]),
});

export const kshmsToolsHelp = Object.freeze({
  workspace: 'kshms_tools',
  label: 'KS/HMS-verktøy',
  sja: 'SJA',
  sjaOverview: 'Sikker jobb-analyse',
  newSja: 'Ny SJA',
  rounds: 'Vernerunder/kontroller',
  newRound: 'Ny vernerunde / kontroll',
  risk: 'Risikovurdering',
  newRisk: 'Ny risikovurdering',
  deviations: 'Avvik/RUH',
  newDeviation: 'Registrer avvik',
  newRuh: 'Registrer RUH',
  progress: 'Fremdriftsplaner',
  newPlan: 'Ny fremdriftsplan',
});

const ks = kshmsToolsHelp;
const ksAreas = ['kshms', ks.workspace];

export const projectKshmsLabels = Object.freeze({
  openSja: 'Åpne SJA',
  createSja: 'Opprett SJA',
  createRuh: 'Registrer RUH',
  createRound: 'Opprett vernerunde',
  createRisk: 'Opprett risikovurdering 5×5',
});
const projectKs = projectKshmsLabels;


export const offerHelpStates = Object.freeze({
  import: Object.freeze(['Forespørsel', 'Befaring', 'Tilbud']),
  inspection: Object.freeze(['Befaring', 'Tilbud']),
});

export const orderReviewHelp = Object.freeze({
  question:'Hva må jeg kontrollere før jeg forhåndsviser varebestillingen?',
  label:'Kontroller varebestillingen',
  guideLabel:'Sjekk bestillingskladden',
  steps:Object.freeze([
    'I den åpne bestillingskladden velger du Hjelp → Bruk KI → Sjekk bestillingskladden.',
    'Se hvilke felt eller vareantall du bør rette. Rett antall i Varebestilling eller i plukklisten der varene ble valgt.',
    'I Varebestilling kan du velge Finn vare til bestillingskladden, velge et katalogtreff og bekrefte antallet før varen legges i kladden.',
    'Bruk den ordinære forhåndsvisningen for å kontrollere varer og mottaker. Sending krever eget valg.',
  ]),
});

export const stocktakeReviewHelp = Object.freeze({
  question:'Hvilke områder gjenstår i varetellingen?',
  label:'Se status i varetellingen',
  guideLabel:'Se hva som gjenstår i tellingen',
  steps:Object.freeze([
    'Åpne en lagret varetelling med områder. Velg Hjelp → Bruk KI → Se hva som gjenstår i tellingen.',
    'Se hvilke områder som pågår eller er pauset. Fortsett i Hyller og områder etter å ha kontrollert stoppmerknaden.',
    'På eget område under telling kan du klargjøre en stoppmerknad. Se over teksten og velg OK, utfør for å fylle merknadsfeltet. Pause og ferdigstilling gjøres i området.',
    'Bruk kontrollfilen og sjekk lageret og importvalget i Cordel før du eventuelt importerer.',
  ]),
});

export const stocktakeIntro = [
  'Velg Varetelling i Prissøk for å åpne tellingen direkte. Velg hylle før søk eller skanning. Opprett én telling for lageret. Firmaets tellere kan åpne samme telling på sine enheter.',
  'Skann strekkoden, eller søk på varenummer eller navn. Velg riktig leverandør. Uten treff kan du legge inn varenummer, leverandør og beskrivelse manuelt.',
];

export const assistedOrderHelp = Object.freeze({
  workspace: 'bolig_assistance',
  label: 'Bestillingshjelp for beboere',
  entry: 'Fra Min side → Mine boligprosjekter: Åpne prosjektet. Bruk «Finn bolig» eller «Bytt bolig». Velg boligen, og trykk «Hjelp beboeren med bestilling».',
  steps: Object.freeze([
    'Kontroller bolignummeret. Åpne «Se grunnpakken» og gå gjennom publiserte tilvalg med beboeren.',
    'Hvis boligen er åpen og du har tilgang til å publisere butikktilvalg, velg «Legg til vare for denne boligen». Bruk «Finn vare i din katalog» eller fyll ut varefeltene manuelt. Velg et eksisterende avsnitt eller «Nytt underavsnitt», kontroller pris og antall, og publiser bare for valgt bolig.',
    'Velg «Lagre valg til senere» hvis beboeren vil fortsette en annen gang.',
    'Velg «Se over valget» når beboeren er klar. Kontroller varer og pris sammen. Fyll inn navn, la beboeren bekrefte samtykke og velg «Bekreft på vegne av beboeren».',
    'Kontakt prosjektleder hvis boligen er låst eller fristen er utløpt.',
  ]),
});

export const boligHelpLabels = Object.freeze({
  setup: 'Oppsett',
  structure: 'Bygg og boliger',
  addBuilding: 'Legg til bygg',
  saveBuilding: 'Lagre bygg',
  addEntrance: 'Legg til oppgang',
  saveEntrance: 'Lagre oppgang',
  importResidents: 'Importer beboere fra Excel',
  previewResidents: 'Forhåndsvis boligkoblinger',
  catalog: 'Grunnpakker og tilvalgspakker',
  newBasePackage: 'Ny grunnpakke',
  newOption: 'Nytt tilvalg',
  newOptionPackage: 'Ny tilvalgspakke',
  saveBasePackage: 'Lagre grunnpakke',
  basePackage: 'Grunnpakke',
  previewChoice: 'Forhåndsvis pakkevalg',
  saveChoice: 'Lagre pakkevalg',
});

const bh = boligHelpLabels;
export const boligHelpTopics = [
  { key: 'bolig-structure', title: bh.structure, area: ['bolig_structure'], access: 'bolig',
    terms: ['bygg og boliger', 'nytt bygg', 'oppgang', 'etasje', 'prosjektstruktur'],
    steps: [`Åpne boligprosjektet og velg ${bh.setup} → ${bh.structure}. Med redigeringstilgang kan du velge ${bh.addBuilding}, skrive inn navnet og velge ${bh.saveBuilding}.`,
      `For en blokk, velg ${bh.addEntrance}. Velg blokk, oppgi adresse og kontroller antall boliger per etasje før ${bh.saveEntrance}. Kontroller bolignumrene før du importerer kontakter.`] },
  { key: 'bolig-residents', title: 'Importer beboere', area: ['bolig_residents'], access: 'bolig',
    terms: ['importer beboere', 'beboerliste', 'hovedkontakt', 'boligkobling', 'flere eiere'],
    steps: [`I ${bh.setup} → ${bh.structure}, velg ${bh.importResidents} når byggene og boligene finnes. Velg beboerlisten og kontroller kolonnene i skjemaet.`,
      `Velg ${bh.previewResidents}. Kontroller riktig bolig og velg hovedkontakt ved flere eiere. Les hva som erstattes før du bekrefter og lagrer. Importen fyller kontaktopplysninger for eksisterende boliger. Den sender ingen invitasjoner.`] },
  { key: 'bolig-catalog', title: bh.catalog, area: ['bolig_catalog'], access: 'bolig',
    terms: ['ny grunnpakke', 'ny tilvalgspakke', 'nytt tilvalg', 'lage grunnpakke', 'lage tilvalgspakke', 'pakkeinnhold'],
    steps: [`I ${bh.catalog} velger du ${bh.newBasePackage} hvis du kan redigere. Gi pakken et navn, legg inn varer fra katalogen eller manuelt, og velg ${bh.saveBasePackage}.`,
      `Alternativene i prosjektet avgjør om knappen heter ${bh.newOption} eller ${bh.newOptionPackage}. Kontroller vare, antall og pris i skjemaet. Bruk bolig, rom eller fordelingsflyten til å klargjøre hvilke boliger som får valgene.`] },
  { key: 'bolig-package-choice', title: 'Pakkevalg for bolig eller rom', area: ['bolig_package_choice'], access: 'bolig',
    terms: ['pakkevalg', 'fellespakke', 'rompakke', 'velg grunnpakke', 'forhåndsvis pakkevalg'],
    steps: [`I pakkevalget, velg en aktiv pakke i ${bh.basePackage} og huk av tilvalgspakkene som passer. Skjemaet viser prosjektets tilgjengelige pakker og sperrer uforenlige valg.`,
      `Velg ${bh.previewChoice}, kontroller samlet innhold og pris, og velg ${bh.saveChoice} når valget er klart. Kontroller deretter boligvalgets publiserte grunnlag i den ordinære flyten.`] },
];

export const hrOnboardingHelp = Object.freeze({
  label:'Klargjør oppstarts- eller opplæringsmal',
  question:'Hvordan lager jeg en generell oppstarts- eller opplæringsmal?',
  guideLabel:'Klargjør oppstartsmal',
  steps:Object.freeze([
    'Med tilgang til å administrere samtalemaler åpner du HR → Samtalemaler → Hjelp → Bruk KI → Klargjør oppstartsmal.',
    'Velg første uke, oppfølging etter første måned eller opplæring i en ny arbeidsoppgave. Velg de generelle temaene dere vil ta opp.',
    'Se over spørsmålene og velg OK, utfør for å opprette en ny oppfølgingsmal som kladd. Kontroller den og velg Lagre mal når den er klar.',
  ]),
});

export const sharedHelpTopics = [
  ...boligHelpTopics,
  { key: 'start', title: 'Startside og prosjekt', area: ['prosjekt', 'prosjektliste'], access: 'all',
    terms: ['startside', 'prosjektliste', 'åpne prosjekt', 'mine planer'],
    steps: ['Åpne et prosjekt fra prosjektlisten. I et åpent prosjekt samler Prosjektmeny fanene under Oppstart, Gjennomføring og Overlevering og garanti.', 'På Min side → Mine planer finner du både Fra ProffDok-prosjekter og Andre fremdriftsplaner. Åpne en plan for å se dine oppgaver.'] },
  { key: 'sales', title: 'Befaring og tilbud', area: ['sales', 'tilbud'], access: 'sales',
    terms: ['befaring', 'tilbud', 'cordel', 'varmepumpe', 'tilbudsmal', 'opsjon', 'pris'],
    steps: ['Velg Ny forespørsel eller Nytt tilbud i Befaring/Tilbud. Nytt tilbud lar deg velge blant tilbudstypene du har tilgang til.', 'En befaring knytter notater, bilder og badskisse til salgssaken. Lagre befaringsnotat før du bruker det som grunnlag for et tilbud.', `I en redigerbar tilbudskladd velger du Hjelp → ${labels.ask} → ${labels.draftOfferWithLines}. Beskriv arbeidet, svar på spørsmål og gjennomgå poster og opsjoner før ${labels.applyOfferWithLines}. Fyll inn og kontroller prisene i tilbudsbyggeren.`, `For å lage en mal fra en PDF åpner du en redigerbar tilbudskladd og velger Hjelp → ${labels.ask}. Velg ${labels.attach}, se gjennom teksten og skriv hva AI-en skal hjelpe med. Velg ${labels.applyOffer} når forslaget er klart. Kontroller poster og priser og velg ${labels.saveTemplate}.`, 'Forhåndsvis tilbudet som kunde og sjekk priser, tilvalg og vedlegg før du sender.', `Når en akseptert salgssak tilbyr Aktiver som prosjekt, kan du åpne ${labels.use} → ${projectActivationHelp.label} i oppsettet.`, `Velg ${labels.fillProject} for å svare på ett spørsmål om gangen. Se over prosjektkladden, velg OK, utfør, og aktiver prosjektet med den vanlige knappen.`, ...projectActivationHelp.steps] },
  { key: 'info', title: 'Prosjektbeskrivelse', area: ['prosjektinfo'], access: 'projects',
    terms: ['prosjektbeskrivelse', 'prosjektinformasjon', 'standardtekst', 'avgrensning', 'leveransebeskrivelse'],
    steps: projectDescriptionHelp.steps },
  { key: 'sjekklister', title: 'Sjekklister i prosjekt', area: ['sjekklister', 'avvik'], access: 'projects',
    terms: ['sjekkliste', 'trykkprøv', 'sluttkontroll', 'kontrollpunkt', 'utfylling'],
    steps: [checklistCopyHelp.steps[3], 'Åpne prosjektets Sjekklister. Velg Fortsett utfylling for en liste du har begynt på.', 'Velg Åpne for sluttkontroll når svar og dokumentasjon er fylt ut. Kontroller svarene og velg Sjekkliste fullført. Utførelseskontrollen skal signeres. Prosjekteringskontrollen krever ikke signatur.'] },
  { key: 'project-progress', title: 'Prosjektets fremdrift', area: ['fremdrift', 'prosjektering'], access: 'projects',
    terms: ['fremdrift', 'arbeidsoperasjon', 'planlegg', 'bemanning', 'frist'],
    steps: ['Åpne prosjektets Fremdrift. Legg inn arbeidsoperasjoner og kontroller dato og ansvarlig. Velg Lagre fremdriftsplan når planen er klar.', ...projectTaskDraftHelp.steps, 'På Min side → Mine planer kan brukeren åpne planen og se egne oppgaver.'] },
  { key: 'kshms-sja', title: 'Sikker jobbanalyse i KS/HMS', area: ksAreas, access: 'kshms',
    terms: ['sja', 'sikker jobbanalyse', 'sikker jobb-analyse', 'jobbanalyse', 'jobb-analyse'],
    steps: [`I KS/HMS-verktøy, lukk AI-panelet og velg ${ks.sja} under Daglig arbeid. Velg så ${ks.newSja}. Fra hovedsiden i KS/HMS kan du også velge Daglig arbeid → ${ks.sjaOverview} → ${ks.newSja}.`, 'Velg et aktivt prosjekt eller bruk Manuelt / eksternt oppdrag. Beskriv jobben, farene og tiltakene sammen med arbeidslaget. Lagre som utkast hvis dere skal fortsette senere.', 'I en redigerbar SJA kan Få forslag med AI foreslå arbeidstrinn, farer og tiltak. Se gjennom forslaget, velg OK, utfør for å fylle kladden og lagre med Lagre utkast.'] },
  { key: 'kshms-rounds', title: 'Vernerunde og kontroll i KS/HMS', area: ksAreas, access: 'kshms',
    terms: ['vernerunde', 'vernerund', 'vernerunder', 'vernerunde / kontroll'],
    steps: [`I KS/HMS → Verktøy og maler, velg ${ks.rounds} → ${ks.newRound}. Velg egne punkter eller en publisert sjekklistemal. Lagre underveis og dokumenter kontroll og oppfølging før fullføring.`] },
  { key: 'kshms-risk', title: 'Risikovurdering i KS/HMS', area: ksAreas, access: 'kshms',
    terms: ['risikovurder', 'risikovurdering', '5×5', '5x5'],
    steps: [`I KS/HMS → Verktøy og maler, velg ${ks.risk} → ${ks.newRisk}. Prosjekt kan velges i skjemaet. Vurder risiko før og etter tiltak, og dokumenter oppfølging og beslutning.`] },
  { key: 'kshms-deviations', title: 'Avvik og RUH i KS/HMS', area: ksAreas, access: 'kshms',
    terms: ['ruh', 'uønsket hendelse', 'registrere avvik', 'melde avvik', 'avvikssentral', 'nestenulykk'],
    steps: [`I KS/HMS → Verktøy og maler, velg ${ks.deviations}. Velg deretter ${ks.newRuh} for en uønsket hendelse eller ${ks.newDeviation} for et avvik. Beskriv hendelsen og det som faktisk ble gjort. Velg ansvarlig og frist før lagring.`] },
  { key: 'kshms-progress', title: 'Selvstendig fremdriftsplan i KS/HMS', area: ksAreas, access: 'kshms',
    terms: ['fremdriftsplan', 'selvstendig plan', 'eksternt oppdrag', 'arbeidsoperasjon'],
    steps: [`For en selvstendig plan, åpne KS/HMS → Verktøy og maler → ${ks.progress} → ${ks.newPlan} hvis du kan opprette planer. Skriv navn og velg Opprett plan. Legg til arbeidsoperasjoner når planbyggeren er åpen.`] },
  { key: 'kshms-project-documents', title: 'SJA, RUH og kontroller fra et prosjekt', area: ['avvik'], access: 'kshmsProject',
    terms: ['sja', 'sikker jobbanalyse', 'sikker jobb-analyse', 'opprett sja', 'vernerunde', 'risikovurdering', 'ruh', 'prosjektets ks/hms', 'avvik/sja/ruh', 'fra prosjektet', 'fra prosjektmeny'],
    steps: [`Når du vil starte direkte fra et lagret prosjekt, åpne Prosjektmeny → Avvik/SJA/RUH. Velg ${projectKs.openSja} og deretter ${projectKs.createSja}. For eksisterende analyser åpner du samme gruppe. I de øvrige gruppene finner du ${projectKs.createRuh}, ${projectKs.createRound} og ${projectKs.createRisk}. Oppretting krever at prosjektet kan redigeres.`] },
  { key: 'kshms-checklist-subforms', title: 'Firmaets Sjekklistemaler', area: ['kshms', 'standalone_checklists'], access: 'kshmsManager',
    terms: ['sjekklistemal', 'sjekklistesentral', 'lage sjekkliste', 'ny sjekkliste', 'sjekkliste for', 'trykkprøv'],
    steps: [`Fra Startsiden, åpne KS/HMS → Verktøy og maler → Sjekklistesentral under Forvaltning. Dette valget krever tilgang til å forvalte KS/HMS. Velg ${labels.newChecklist}, gi listen navn, velg fag og legg til sjekkpunkter. Hjelp ligger i Sjekklistesentral. Velg Lagre utkast for å jobbe videre senere.`, `Velg ${labels.publishChecklist} når listen er klar. Prosjektbrukere kan deretter hente den under Sjekklister. Prosjekter beholder utgaven de allerede har hentet.`, ...checklistCopyHelp.steps.slice(0, 3)] },
  { key: 'hr-onboarding', title: 'Oppstart og generell opplæring', area: ['hr_templates'], access: 'hrTemplateAdmin',
    terms: ['oppstartsmal','opplæringsmal','første arbeidsuke','onboarding'], steps: hrOnboardingHelp.steps },
  { key: 'hr-time-registration' , title: 'HR, Min side og timeføring', area: ['hr', 'innlogging'], access: 'hr',
    terms: ['hr', 'time', 'utlegg', 'lønnsfil', 'timeføring', 'medarbeider'],
    steps: ['For å føre tid, åpne Min side → Mine timer. Velg Ny registrering, dato, kategori og eventuelt prosjekt. Firmaet må ha aktivert timeføring.', 'Firmaadmin åpner HR → Timer og utlegg → Timeoppsett for å styre oppsettet. Velg Lagre timeoppsett etter en endring.'] },
  { key: 'bolig', title: 'Boligprosjekter', area: ['bolig'], access: 'bolig',
    terms: ['bolig', 'beboer', 'tilvalg', 'grunnpakke', 'valgark', 'hovedprosjekt'],
    steps: ['Velg hovedprosjektet før du åpner bygg og bolig. Bruk Oppsett til prosjektstrukturen. Åpne Grunnpakke og tilvalg for å kontrollere det boligen skal få velge fra.', 'Et skjult tilvalg vises ikke for beboeren. Velg Gjenopprett for å gjøre det tilgjengelig i katalogen igjen. Kontroller deretter boligens publiserte valggrunnlag. Bruk Se som beboer for å kontrollere visningen.'] },
  { key: 'prissok', title: 'Prissøk og varer', area: ['pris', 'prissok', 'price_search'], access: 'price',
    terms: ['prissøk', 'varenummer', 'plukkliste', 'varebestilling'],
    steps: ['I Prissøk kan du bruke Søk varer til oppslag og Plukklister til arbeidslisten. Åpne varebestilling går til den samme bestillingsfunksjonen som Varebestilling i menyen.', 'Kontroller varene og mottakeren. En bestilling sendes først etter Se over bestillingen og Send bestilling.', ...orderReviewHelp.steps] },
  { key: 'stocktake', title: 'Varetelling', area: ['stocktake'], access: 'stocktake',
    terms: ['varetell', 'skanne', 'strekkode', 'telle lager', 'hylle'],
    steps: [...stocktakeIntro, ...stocktakeReviewHelp.steps] },
  { key:'order-review', title:'Kontroll av varebestilling', area:['catalog_order','prissok'], access:'all',
    terms:['varebestilling','bestillingskladd','leverandør','vareantall'], steps:orderReviewHelp.steps },
  { key: 'produkter', title: 'Prosjektprodukter og FDV', area: ['produkter', 'fdv', 'rapport'], access: 'projects',
    terms: ['fdv', 'produkt', 'dokumentasjon', 'datablad', 'rapport'],
    steps: ['Åpne prosjektets Produkter. Registrer produktet og kontroller dokumentasjonen før du lager rapport.', ...projectFdvHelp.steps] },
  { key: 'report-selection', title: 'Dokumentvalg i rapporten', area: ['rapport'], access: 'projects',
    terms: ['valgte dokumenter', 'dokumentvalg', 'prosjektrapport', 'rapport', 'sja', 'ruh', 'prosjektkontroller'], steps: reportSelectionHelp.steps },
  { key: 'project-delivery', title: 'Avtalevedlegg og overlevering', area: ['tilbud', 'rapport', 'overtagelse', 'garanti'], access: 'projects',
    terms: ['avtalevedlegg', 'filnavn', 'sluttbefaring', 'overtagelse', 'garanti', 'overlevering'],
    steps: [...projectDocumentCheckHelp.steps, ...projectHandoverDraftHelp.steps, ...projectDeliveryHelp.steps] },
  { key: 'tilgang', title: 'Prosjektdeltakere og tilganger', area: ['tilgang'], access: 'projects',
    terms: ['deltaker', 'kontrollør', 'kundeportal', 'underentreprenør', 'kontaktliste'],
    steps: [...projectParticipantDraftHelp.steps, ...portalAccessDraftHelp.steps, 'Bruk Lagre prosjektinvolverte når kontaktlisten er oppdatert.'] },
  { key: 'firma', title: 'Firma og AI-tilgang', area: ['firmaadmin'], access: 'admin',
    terms: ['firmaadmin', 'brukertilgang', 'api-nøkkel', 'ai-integrasjon', 'ai-konto'],
    steps: [`Velg riktig firma. Åpne Firma → ${labels.integration}, velg leverandør og åpne lenken til leverandørens nøkkelside. Opprett en nøkkel på firmaets konto, lim den inn i ProffDok og velg ${labels.connect}. Ved nøkkelbytte velger du ${labels.rotateAiKey}.`, `Velg brukerne under ${labels.assign} og velg ${labels.saveAiAccess}. Bruken går på firmaets leverandørkonto.`] },
  { key: 'hjelp', title: 'Hjelp og Support', area: ['hjelp', 'support'], access: 'all',
    terms: ['hjelp', 'veiledning', 'support', 'video'],
    steps: [`Åpne Hjelp for å søke i veiledningen eller finne videoer. Velg ${labels.use} ved siden av Hjelp for å få en forklaring på oppgaven du jobber med. Du kan også åpne ${labels.ask} fra Hjelp.`, 'Åpne Support hvis det trengs hjelp med en konkret sak eller en feilmelding. Oppgi hva du gjorde og hvilket område det gjaldt.'] },
];

export function prependSharedHelp(sections) {
  return sections.map(section => {
    const topic = sharedHelpTopics.find(item => item.key === section.key);
    return topic ? { ...section, workflow: [...topic.steps, ...(section.workflow || [])] } : section;
  });
}

// This describes what the shipped app can execute, separate from general product guidance.
export function describeAiActions({ offerAccess, hasOpenOffer }) {
  if (!offerAccess) return [];
  return [{
    name: labels.draftOfferWithLines,
    current: hasOpenOffer ? 'Brukeren har en redigerbar tilbudskladd åpen.' : 'En redigerbar tilbudskladd må åpnes først.',
    effect: `Spør om manglende opplysninger. ${labels.applyOfferWithLines} legger de godkjente postene og opsjonene i kladden. Priser og utsending håndteres i tilbudsbyggeren.`,
  }, {
    name: 'Forslag fra en lagret befaring',
    requires: {
      salgstilgang: true,
      saksstatus: offerHelpStates.inspection,
      kilde: 'Lagre befaringsnotat i samme sak før forslag kan lages.',
    },
    effect: 'Kan foreslå en innledning fra fagnotatene. Brukeren velger om teksten skal inn i kladden.',
  }, {
    name: 'Forslag fra en PDF',
    current: hasOpenOffer ? 'Brukeren har en redigerbar tilbudskladd åpen.' : 'En redigerbar tilbudskladd må åpnes først.',
    requires: {
      redigerbarSaksstatus: offerHelpStates.import,
      kilde: `Brukeren gjennomgår dokumentteksten i ${labels.ask} før den sendes.`,
    },
    effect: `${labels.applyOffer} legger foreslåtte poster og tilvalg til i kladden. Brukeren kontrollerer postene og velger ${labels.saveTemplate} for å lagre en firmamal.`,
  }];
}
