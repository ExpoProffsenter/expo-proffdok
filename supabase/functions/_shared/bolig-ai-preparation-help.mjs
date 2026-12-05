export const boligImportReviewHelp = Object.freeze({
  label:'Gå gjennom beboerlisten',
  question:'Hvordan kontrollerer jeg kolonner og boligkoblinger før import?',
  guideLabel:'Kontroller importkladden',
  matches: /(?:import|beboerlist).*(?:kolonn|kladd|boligkobling)|(?:kolonn|boligkobling).*(?:import|beboerlist)/iu,
  steps:Object.freeze([
    'Åpne Importer beboere fra Excel → Hjelp → Bruk KI → Kontroller importkladden etter at du har valgt regnearket.',
    'Kontroller adresse, bolignummer og navn. Rett eventuelle doble eller manglende kolonnevalg i skjemaet.',
    'Velg Se over valg for forhåndsvisning og OK, utfør for å åpne forhåndsvisningen lokalt. Kontroller boligkobling og hovedkontakt før ordinær lagring.',
    'Når flere boliger har samme adresse og bolignummer, vises de først under Koble til bolig. Kontroller bygget og velg selv. Ved manglende treff kan du sammenligne med øvrige boliger i prosjektet.',
  ]),
});

export const boligNoticeDraftHelp = Object.freeze({
  label:'Klargjør tekst til beboerne',
  question:'Hvordan klargjør jeg teksten i et beboervarsel?',
  guideLabel:'Klargjør beboermelding',
  matches: /(?:beboervarsel|beboermelding).*(?:tekst|kladd|klargjør)|(?:tekst|kladd|klargjør).*(?:beboervarsel|beboermelding)/iu,
  steps:Object.freeze([
    'Velg mottakere i Nytt beboervarsel. Åpne Hjelp → Bruk KI → Klargjør beboermelding.',
    'Skriv hva som skjer, tidspunkt og hva beboerne må gjøre. Velg Se over beboermeldingen og kontroller både tekst og boligutvalg.',
    'OK, utfør fyller overskrift og melding i kladden. Gå tilbake og bruk ordinær lagring når teksten er klar.',
  ]),
});

export const boligBuildingDraftHelp = Object.freeze({
  label:'Planlegg bygg i samme prosjekt',
  question:'Hvordan klargjør jeg navn på flere bygg?',
  guideLabel:'Klargjør flere bygg',
  steps:Object.freeze([
    'Åpne Oppsett → Bygg og boliger → Legg til bygg. Velg Hjelp → Bruk KI → Klargjør flere bygg.',
    'Skriv ett byggnavn per linje. Velg Se over byggene. Kontroller hvilke bygg som finnes i prosjektet, og velg ett nytt navn til kladden.',
    'Velg OK, utfør for å fylle Byggnavn. Velg Tilbake til skjema og Lagre bygg. Åpne bygglisten igjen for å velge neste navn.',
  ]),
});

export const boligEntranceDraftHelp = Object.freeze({
  label:'Planlegg oppganger på tvers av bygg',
  question:'Hvordan klargjør jeg oppganger, etasjer og boliger for flere bygg?',
  guideLabel:'Klargjør oppganger',
  steps:Object.freeze([
    'Lagre byggene først. Åpne Oppsett → Bygg og boliger → Legg til oppgang. Velg Hjelp → Bruk KI → Klargjør oppganger.',
    'Velg bygg og skriv adresse og boliger per etasje for hver oppgang. For eksempel betyr 3,3,2 tre etasjer og åtte boliger.',
    'Velg Se over oppgangene. Kontroller bygg, adresser og antall, og velg én oppgang. OK, utfør fyller skjemaet.',
    'Velg Tilbake til skjema og Lagre oppgang. Åpne oppgangslisten igjen for å klargjøre neste adresse. Adresser som finnes eller er arkivert markeres i listen.',
  ]),
});
