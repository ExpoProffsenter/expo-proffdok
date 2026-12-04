// This guide contains product instructions only. It contains no tenant records.
export const workspaceLabels = Object.freeze({
  prosjekt: 'Startside / Prosjektoversikt',
  prosjektliste: 'Prosjektliste',
  sales: 'Befaring/Tilbud',
  pris: 'Prissøk',
  prissok: 'Prissøk',
  price_search: 'Prissøk',
  pro_catalog: 'Varesøk',
  catalog_order: 'Varebestilling',
  innlogging: 'Min side',
  firma: 'Firmaprofil',
  firmaadmin: 'Firmaadmin',
  standalone_checklists: 'Sjekklister',
  bolig: 'Boligprosjekter',
  kshms: 'KS/HMS',
  hr: 'HR',
  hjelp: 'Hjelp',
  support: 'Support',
  admin: 'Systemadmin',
  prosjektinfo: 'Prosjektbeskrivelse',
  tilbud: 'Tilbud/kontrakt',
  prosjektering: 'Prosjektering',
  fremdrift: 'Fremdrift',
  produkter: 'Produkter',
  overflater: 'Overflater og innredning',
  bilder: 'Bilder',
  tilgang: 'Tilgang',
  installasjoner: 'Fag/utstyr',
  sjekklister: 'Sjekklister',
  avvik: 'Avvik',
  chat: 'Prosjektchat',
  internt: 'Interne notater',
  overtagelse: 'Overtagelse',
  garanti: 'Garanti',
  rapport: 'Rapport',
  fdv: 'FDV',
  stocktake: 'Varetelling',
});

export const productGuide = `
Startside og Prosjektliste: Finn og åpne prosjekt. Nytt prosjekt starter et eget prosjektutkast. Inne i prosjektet finnes separate faner for prosjektbeskrivelse, tilbud/kontrakt, prosjektering, fremdrift, produkter, overflater, bilder, tilgang, fag/utstyr, sjekklister, avvik, interne notater, overtagelse, garanti og rapport. Bruk skjemaets lagrehandling når arbeidet er kontrollert.
Befaring/Tilbud: Finn eksisterende sak eller opprett en ny. Befaring samler notater, bilder og skisser. Tilbud samler omfang, varelinjer og valgfrie opsjoner. Forhåndsvis som kunde før utsending. Akseptert tilbud brukes som grunnlag for videre arbeid. Der funksjonen er tilgjengelig kan komplett FDV genereres fra akseptert tilbud.
Prissøk, Varesøk og Varebestilling: Søk på varenummer eller produktnavn, velg produkt og kontroller enhet og antall. Varebestilling har en egen arbeidsflate. Pris, sortiment og dokumenter styres av firmatilgang. FDV er produktdokumentasjon, mens plukkliste og bestilling brukes i vareflyten.
Boligprosjekter: Velg riktig hovedprosjekt, bygg og bolig. Bruk Oppsett for prosjektstruktur og tilganger, Grunnpakke og tilvalg for katalogen, Fremdrift for aktiviteter og frister. Tilvalg merket skjult vises ikke for beboer. Gjenopprett gjør et skjult tilvalg tilgjengelig i katalogen. Kontroller deretter boligens publiserte valggrunnlag. Se som beboer er en kontrollvisning. Bestillingshjelp brukes når en autorisert medarbeider hjelper den valgte boligen. Papirvalg kan tas ut som valgark.
Fremdrift: Legg inn aktiviteter, ansvarlige og datoer. Kontroller hvilken plan og periode som vises. Varselet er en egen handling der det er tilgjengelig.
Sjekklister, KS/HMS og avvik: Velg riktig prosjekt eller jobb, mal og ansvarlig. Fyll ut punkter og registrer avvik med ansvar og frist. Ferdigstilling og signatur følger sjekklistens arbeidsflyt. Bruk riktig tilgang til SJA, RUH, rutiner og kvalitet.
Min side: Samler egne oppgaver, planer og tilgjengelige arbeidsflater. Timeføring og butikkbistand er tilgjengelig der arbeidsprofilen gir adgang. HR-oppfølging følger brukerens egen rolle.
HR: Bruk HR-området for medarbeidere og oppfølging der rollen gir tilgang. Egen oppfølging finnes under Min side. Personalsaker og helseopplysninger skal håndteres i appens ordinære HR-flater.
Filer, dokumenter og rapport: Velg riktig prosjekt og arbeidsfase. Bruk Bilder til bildedokumentasjon. Rapporter og FDV hentes gjennom appens egne handlinger. Overtagelse og garanti har egne skjemaer og vilkår.
Firmaprofil og Firmaadmin: Kontroller aktivt firma. Firmaadministrasjon håndterer ansatte, invitasjoner, roller, modultilganger og AI-integrasjon. Bare firmaadmin kan koble AI-kontoen. Kostnaden til AI-leverandøren bæres av firmaets egen API-konto.
Hjelp og Support: Hjelp har veiledning og videoer. Support brukes når problemet krever undersøkelse av en konkret sak. Oppgi hvilken arbeidsflate og handling det gjelder, uten å dele hemmeligheter.
Varetelling: Åpne riktig telling, velg område, registrer antall og kontroller summer før eksport eller sluttføring.
`;
