import { checklistCopyHelp, portalAccessDraftHelp, projectDeliveryHelp, projectDocumentCheckHelp, projectFdvHelp, projectHandoverDraftHelp, projectParticipantDraftHelp, projectTaskDraftHelp, prependSharedHelp } from '../../../supabase/functions/_shared/product-help.mjs';
import {boligImportReviewHelp, boligNoticeDraftHelp} from '../../../supabase/functions/_shared/product-help.mjs';
export const HELP_UPDATED_ON='2026-12-05';
export const HELP_UPDATED_LABEL='Sist oppdatert: '+HELP_UPDATED_ON.split('-').reverse().join('.');

// Add context to the existing topics before grouping and access filtering.
// Search can never introduce a topic that the current role cannot already see.
const workflow={
 bolig:[...boligImportReviewHelp.steps,...boligNoticeDraftHelp.steps],

 firma:[
  'AI-integrasjon: Firmaadmin velger OpenAI eller Anthropic (Claude) og åpner lenken til leverandørens API-nøkler. Bruk firmaets konto og sjekk API-faktureringen. ChatGPT- eller Claude-abonnementet og API-forbruket håndteres separat.',
  'Velg Create new secret key hos OpenAI eller Create key hos Claude. Kopier hele den hemmelige nøkkelen når den vises, lim den inn i ProffDok og trykk Koble til AI. OpenAI viser også en Tracking ID i listen. Den hemmelige nøkkelen fra opprettelsen starter med sk-. Velg Bytt API-nøkkel → Oppdater tilkobling for å erstatte en nøkkel.',
  'Kryss av de ansatte under Hvem kan bruke AI?, inkludert deg selv hvis du skal bruke AI. Velg Lagre brukertilgang og prøv et kort spørsmål under Hjelp → Spør AI.'
 ],
 hjelp:[
  'For å bruke Spør AI, velg firmaet du jobber i og trykk Bruk KI ved siden av Hjelp. Du kan også åpne Hjelp → Spør AI. Hvis valget mangler, be firmaadmin kontrollere AI-integrasjon og brukertilgang for det firmaet. Ansatte bruker firmaets tilkobling fra sin egen ProffDok-innlogging.',
  'Fortsett med oppfølgingsspørsmål i samme samtale. Enter sender, og Shift+Enter gir linjeskift. Etter svar tømmes feltet. Velg Ny samtale for å starte med tom historikk.',
  checklistCopyHelp.steps[1],
  projectParticipantDraftHelp.steps[0],
  projectTaskDraftHelp.steps[0],
  portalAccessDraftHelp.steps[0],
  projectFdvHelp.steps[0],
  projectDeliveryHelp.steps[0],
  projectDocumentCheckHelp.steps[0],
  projectHandoverDraftHelp.steps[0],
  'I kladden for en HMS-rutine, KS-sjekkliste eller generell HR-samtalemal kan du velge Få forslag med AI. Beskriv hva du skal lage. Les forslaget og velg OK, utfør for å fylle ut kladden. Se over feltene og bruk den vanlige lagreknappen.',
  'I KS/HMS kan du også åpne Ny SJA, Ny risikovurdering eller Ny vernerunde / kontroll. Velg Få forslag med AI i kladden. Skriv kort hva som skal gjøres, velg Lag forslag, les gjennom og velg OK, utfør. Bruk Lagre utkast når teksten er klar. Risikoscore, kontrollsvar og bekreftelser fyller du ut selv.',
  'I Avvik/RUH kan AI formulere tittel og hendelse ut fra det du skriver i en ny melding. I en åpen sak du kan redigere, kan AI foreslå teksten til Videre oppfølging. Velg Få forslag med AI, Lag forslag og OK, utfør. Kontroller innholdet og lagre via de vanlige knappene.',
  'Åpne en fremdriftsplan i prosjektet eller under KS/HMS. Velg Arbeidsoperasjoner og Få forslag med AI. Beskriv arbeidet, velg Lag forslag, og trykk OK, utfør for å legge til nye operasjoner i kladden. Sett dato og bemanning i planen, og velg Lagre fremdriftsplan.'
 ],

 sjekklister:[
  'I prosjektets Sjekklister viser Arbeid gjenstår, Til sluttkontroll og Fullført hvor langt kontrollene har kommet. Trykk på en boks for å filtrere. Velg Alle under Vis sjekklister for å vise hele oversikten igjen.',
  'Fortsett der du slapp viser påbegynte kontroller som mangler svar eller påkrevd dokumentasjon. Manglende bilde, kommentar eller underfelt vises på kortet. Filteret Mangler påkrevd bilde eller dokumentasjon finner også kontroller som bare mangler kommentar eller underfelt.',
  'Klar til sluttkontroll betyr at svar og påkrevd dokumentasjon er fylt ut, ikke at kontrollen er fullført eller lagret på server. Velg Åpne for sluttkontroll. Gå gjennom svarene, signer utførelseskontrollen og velg Sjekkliste fullført. Prosjekteringskontrollen krever ikke signatur. Fullføring lukker ikke åpne avvik.',
  'Lagre i sjekklistedialogen gjør arbeidet tilgjengelig for kolleger. Lokal kladd finnes bare på denne enheten. Lukk eller Escape går tilbake til oversikten og beholder filteret. Låste prosjekter bruker Vis dokumentasjon; historiske svar får ikke automatisk status Fullført.'
 ],
 start:[...['Tilbake går til prosjektlisten. Prosjektmeny, Bilder, Sjekklister og Status og mangler er samlet under prosjektnavnet. I en lagret prosjektoversikt åpner Vis veiledning rådene for oppsett. Nye prosjekter viser veiledningen direkte. Lagre og fortsett bruker fortsatt vanlig prosjektlagring.','Ferdige og andre skrivebeskyttede prosjekter viser Skrivebeskyttet, uten et anbefalt Neste-steg. Bruk Prosjektmeny for å lese kontroller, bilder, rapport og øvrig dokumentasjon. Verktøy og maler er fortsatt tilgjengelig ved arbeidsinnholdet.'],'Verktøy og maler åpner et panel fra høyre for arbeidsflaten du står i. Escape eller Tilbake til arbeidet lukker panelet. Å åpne eller lukke panelet lagrer ikke arbeidet.'],
 sales:[
  'Ny forespørsel og Nytt tilbud åpner et panel fra høyre. Velg tilbudstype ved Nytt tilbud. Registrer kunden og velg saksbehandler. Hent fra kunderegister, Kontroller opplysningene og Lagre kunde for senere bruk kan åpnes ved behov. Kundelagring krever eget valg og egen Lagre kunde-knapp.',
  'Lagre forespørsel åpner saken, der du kan planlegge befaring. Opprett våtromstilbud eller Opprett tilbud åpner den valgte tilbudsbyggeren. Opprettelsen sender ikke tilbudet. Avbryt rydder skjemaet via den vanlige avbryt-handlingen. Tilbake eller Escape bruker den vanlige tilbakeveien.',
  'I Aktiver som prosjekt velger du Bruk KI → Fyll ut prosjektkladden. Svar på spørsmålene, se over feltene og trykk OK, utfør. Bruk Aktiver som prosjekt når selve oppsettet er klart.',
  'Kundevisning: I en salgssak ligger Kundens tilbud til høyre på PC. På mobil åpner Kundevisning det samme lesefeltet. Utvid kundevisning gir mer plass. Escape eller Tilbake til arbeidet lukker det store panelet og beholder editoren og kladden.',
  'Etiketten viser om du leser lagret kladd, publisert kundetilbud eller et låst akseptert tilbud. Lesefeltet endrer ingen kundevalg og publiserer eller sender ingenting. Lagre endringer før du kontrollerer dem. Prøv kundevisningen igjen henter den lagrede kundeversjonen på nytt ved hentefeil. Er versjonen eller tilgangen endret, gå tilbake til sakslisten og åpne saken på nytt.',
  'Verktøy og maler inne i saken følger samme kunde og tilbud. Rediger kunde, Planlegg befaring og Arbeid med tilbudet vises når handlingene er tilgjengelige i dette steget.'
 ],
 butikktilbud:['Behold riktig avsender: Ringside og Bademiljø kan velge mellom de tilgjengelige logoene. Andre firmaer bruker egen firmalogo. Valgt logo følger tilbudsversjonen til kundevisning og PDF. Bruk av firmamal skal beholde avsenderen du har valgt.', 'Når et akseptert tilbud tilbyr videreføring, velg Lag enkel ordre for et mindre oppdrag eller Aktiver som prosjekt for vanlig prosjektarbeid. Valget åpner et skjema. Gå gjennom opplysningene før du fullfører.','I Generelt tilbud er varenavn, antall, enhet og pris lett tilgjengelig. Åpne Varenummer, NOBB og produktlenke eller Bilde og vedlegg ved behov. Verktøy og maler gir tilgang til de eksisterende firmamalene. Å bruke en mal endrer kladden og sender ikke tilbudet.'],
 rapport:projectDeliveryHelp.steps,
 tilbud:projectDocumentCheckHelp.steps,
 overtagelse:[...projectHandoverDraftHelp.steps,...projectDeliveryHelp.steps],
 garanti:projectDeliveryHelp.steps,
 'project-progress':['Min side → Mine planer samler Fra ProffDok-prosjekter og Andre fremdriftsplaner. Åpne en plan og en arbeidsoperasjon for å se dine registrerte tider. I Kun visning kan du velge mellom planlagte perioder og lese merknadene. Endring, flytting og lagring er forbeholdt dem som kan redigere planen.'],
 'hr-time-registration':['Timeføring er firmaets valg. Firmaadmin åpner HR → Alle HR-funksjoner → Åpne timer og utlegg → Timeoppsett. Velg Aktiver timeregistrering i firmaet og Lagre timeoppsett. Først når firmaet har aktivert funksjonen, vises Mine timer og timekortet på Min side. Vis snarvei til timeføring på mobilforsiden er et eget valg.'],
 prissok:['Bruk Søk varer for oppslag, Plukklister for arbeidslisten og Varetelling når du har tilgang. Åpne varebestilling går til samme bestillingsfunksjon som Varebestilling i menyen. På PC ligger varer og mottaker/levering ved siden av hverandre; på mobil ligger de under hverandre. En bestilling sendes først etter Se over bestillingen og Send bestilling.'],
 prosjektliste:['Søk og statusfilter står samlet i prosjektlisten. Klikk på prosjektnavnet, ledig plass på raden eller Åpne for å gå inn i prosjektet. Bare Vis detaljer utvider opplysningene under raden. Egne knapper og felt på raden beholder sin funksjon.','Inne i prosjektet ligger den samme hovedmenyen øverst som ellers i appen. Prosjektmeny nedenfor samler prosjektets egne funksjoner. Tilbake går til prosjektlisten. Startside og andre hovedområder avslutter prosjektvisningen etter den vanlige kontrollen av ulagret arbeid. Avbryt beholder prosjektet. I systemadmin-support brukes den avgrensede supportreturen.']
};
export function appendWorkspaceHelp(sections){
 return prependSharedHelp(sections.map(item=>workflow[item.key]?{...item,workflow:[...workflow[item.key],...(item.workflow||[])]}:item));
}
