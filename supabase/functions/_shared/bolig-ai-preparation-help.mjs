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
