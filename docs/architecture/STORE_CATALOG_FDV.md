# FDV for varer i vareregisteret

`internal_store_catalog_items.fdv_url` lagrer katalogvarens overstyring. NULL arver aktiv FDV fra Produktmaster når leverandørens normaliserte navn og det eksakte varenummeret stemmer. Tom streng betyr at lenken er fjernet. Cordel oppdaterer varer ved samme leverandør- og varenøkkel og skriver ikke over feltet.

`get_store_catalog_fdv_links` henter FDV for opptil 50 treff om gangen. RPC-en bruker gjeldende tilgang for Prissøk, internt vareoppslag eller proffoppslag. Proffoppslag avgrenses til aktive leverandøravtaler for gjeldende firma. RPC-en returnerer bare vare-ID og FDV-lenke. `save_store_catalog_fdv_link` krever systemadmin og aktiv katalogvare, validerer HTTPS-lenken og sammenligner med lenken redigeringen startet fra.

Boligpakker kopierer katalogens FDV-lenke til den valgte varelinjen. Denne lenken følger eksisterende lagring og FDV-flyt for boligen. Senere katalogendringer oppdaterer ikke tidligere lagrede prosjektlinjer.

Sandbox har migrasjon `20261130150719` og ett testtreff på Baden Haus varenummer 02606. Produksjon kan gjenbruke de 23 eksisterende Baden Haus-lenkene i Produktmaster etter installasjon. Ved tilbakeføring kan kolonnen og lagrede lenker bli stående.

Vanlige prosjekter henter varer under Produkter. Katalogoppslaget bruker brukerens eksisterende tilgang og kopierer varetekst, varenummer og FDV til prosjektets eksisterende produktfelt, som inngår i rapporten.

Aksepterte generelle tilbud tilbyr Lag komplett FDV. Uttrekket bruker akseptens låste varelinjer og valgte opsjoner. Ved erstatningsvalg utelates varen som ble erstattet. Katalogens eksisterende tilgangsstyrte oppslag gir gjeldende lenker basert på lagret vare-ID. PDF-en inneholder klikkbare kilder og markerer varelinjer der FDV mangler. Produsentfilene åpnes via lenkene.

## Cordel-lenker

Eksport med URL 1–5 legger feltene rett etter Ean-kode. Importen lagrer gyldige HTTPS-adresser med opprinnelig kolonneplassering i `internal_store_catalog_cordel_urls` i samme transaksjon som varebatchen. Full URL-eksport oppdaterer kildelenkene og den gamle priseksporten lar dem stå. RLS og fravær av klientrettigheter beskytter kildetabellen. Bare systemadministrator kan hente lenkene og bare for en aktivert vare.

En kontrollert regel matcher normalisert leverandør, eksakt dokumentadresse i URL 1–5 og varebeskrivelsen mot produsentens dokumenterte produktfamilie. Ved ett dokumenttreff brukes denne FDV-en automatisk ved oppslag etter aktivering. En manuell overstyring, eksplisitt fjerning og FDV fra Produktmaster har forrang. Ny utvidet eksport som fjerner kildelenken, fjerner også den automatiske koblingen.

Den automatiske koblingen bruker bare direkte dokumentlenker på produsentens eget nettsted eller dokumentportal. NOBB, grossister, forhandlere og konkurrenters nettsider brukes som oppslagskilder. Rå Cordel-lenker kan ses av systemadministrator og kan ikke velges direkte som FDV. Ved en eventuell manuell registrering kontrollerer administrator at adressen er fra produsenten og at dokumentet dekker varen. Prissøk og boligpakker leser FDV-lenken fra det eksisterende oppslaget.


## Produsentregler for Fossbad og INR

Regelen for Fossbad FDV 2024 omfatter også underskap, overskap, kommoder, høyskap og servantene Calice, Space Cream, Roma og Amor. INR Baderomsmøbler brukes også for speilskap Stage og høyskap Twin. INR Håndkletørkere brukes for Bow og Line. Hver regel krever dokumentets eksakte HTTPS-adresse på samme Cordel-varelinje.

- [Fossbad FDV 2024](https://fossbad.no/wp-content/uploads/2024/03/Fossbad_FDV_2024.pdf)
- [INR Stage med FDV under Dokumentasjon](https://www.inr.no/sortiment/speil-og-speilskap/speilskap-stage-50)
- [INR FDV for baderomsmøbler og Twin](https://www.inr.no/globalassets/pim/documents/fdv-inr-baderomsmobler-no-157976.pdf)
- [INR FDV for Bow og Line](https://www.inr.no/globalassets/pim/documents/fdv-inr-handkletorkere-no-167810.pdf)

Etter publisering gjelder de nye reglene for den aktive katalogen med URL 1–5. Ny import er bare nødvendig når kildedata endres. Tilbakeføring gjenskaper funksjonsdefinisjonen fra migrasjon `20261201123000` med en ny migrasjon. Tidligere prosjektlinjer beholder FDV-lenken de ble lagret med.

## Linn Bad

Katalogen kobler standard servant- og høgskap i [Ingrid](https://www.linnbad.no/monteringsanvisningar-1/ingrid), [Mari](https://www.linnbad.no/monteringsanvisningar-1/mari), [Emma](https://www.linnbad.no/monteringsanvisningar-1/emma), [Selma](https://www.linnbad.no/monteringsanvisningar-1/selma) og [Silje](https://www.linnbad.no/monteringsanvisningar-1/silje) til seriens offisielle side med FDV-dokumentene. Leverandør, varetype og serie må stemme. Ingrid Smal, Mari Smal og Emma Smal peker til hver sin dokumentasjonsside. Linn Bad-lenken brukes etter eventuell manuell overstyring, Produktmaster og verifisert Cordel-dokument. Reglene trenger ikke en ny vareimport.

Flere produsentsider er lagt til for [Hanna](https://www.linnbad.no/monteringsanvisningar-1/silje-s98ky), [Luna](https://www.linnbad.no/monteringsanvisningar-1/silje-s98ky-g36dw), [Hilde](https://www.linnbad.no/monteringsanvisningar-1/hilde), [Sogn](https://www.linnbad.no/monteringsanvisningar-1/sogn-speilskap), [Vikja](https://www.linnbad.no/monteringsanvisningar-1/vikja-speilskap), [speil](https://www.linnbad.no/monteringsanvisningar-1/speil), [servanter og Corian-topplater](https://www.linnbad.no/monteringsanvisningar-1/mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd-shctr) og [vaskerom](https://www.linnbad.no/monteringsanvisningar-1/mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd). Vaskerom kobles for skap med dokumenterte utførelser Ask, Klassisk kvit eller Lun beige. Automatisk treff krever at møbeltype og katalogbeskrivelse stemmer med produsentens dokumentasjon.

## Supplerende treff for INR og Tapwell

Verifiserte produsentkilder dekker INR Core og Terra, Solid, Grip og Stow, Wave og Flow, Stage og Twin, og nærmere avgrensede ARC-, LINC-, EDGE-, EPIC- og BRIC-varianter. Tapwell ARM185 får produsentens FDV for kjøkkenbatteriet. Regelen krever riktig leverandør, varetype og serie. Katalogen prøver denne koblingen etter manuell overstyring, Produktmaster og verifiserte Cordel-dokumenter.

- [INR vedlikehold for baderomsmøbler](https://www.inr.no/support/vedlikehold-bad/vedlikehold-rengjoring-baderomsmobler/)
- [INR produktoversikt for Wave og Flow](https://www.inr.no/design/baderomsmobler/servanter-og-benkeplater/)
- [Tapwell FDV for ARM185](https://www.tapwell.no/storage/98A060FD5E4BEFDB622BE579A47D54D39C265EEE05384AAA09BF4F3E75750442/9bd690e41d5c4cb783ea3fdbf44b4d41/pdf/media/40beefb11df848998dda13aeeee3f562/P-ARM185_PS_NO.pdf)

## Dansani, Svedbergs, VikingBad og Macro Design

- Dansani Calidris på varelinjer med kodingen `SERV.SK … CG` kobles til [Dansanis vedlikeholdsveiledning for Calidris og Frame](https://mediabank.dansani.dk/cdn/xZcntj/m965.pdf). Kontrollen av den aktive katalogen viser at de aktuelle varelinjene bruker Calidris-varenummer.
- Svedbergs Skoga, Langfoss og 180 kobles for aktuelle dusjer og skjermvegger til [Svedbergs FDV for dusj](https://www.svedbergs.no/globalassets/svedbergsimport/documents/104/104076.pdf). Tilknyttede produktgrupper i Poem, Epos, Stilla og Sarek får [FDV for baderomsmøbler](https://prosjekt.svedbergs.no/globalassets/svedbergsimport/documents/104/104075.pdf).
- VikingBad servantskap i [Mie](https://info.vikingbad.no/filer/index/Baderomsmobler_FDV_MIE) og [Fay](https://media.vikingbad.no/documents/product/no/baderomsmobler/fay/FDV/FDV_Fay_generell.pdf) og [Sofia Basic, Pluss og Standard dusjkabinetter](https://info.vikingbad.no/filer/index/Dusjkabinett_VikingBad%20Sofia_FDV) får hver sin dokumentasjon.
- Macro Design Spirit og Flow kobles for utvalgte dusjtyper til [FDV for dusj](https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-dusjer-no.pdf). Crown underskap, høyskap og speilskap får [FDV for møbler](https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-mobler-no.pdf).

## Duravit

D-Neo, Qatego og Vitrium kobles til Duravits norske produktkort under Manualer. Hver kobling krever leverandørnøkkelen `duravit` og nøyaktig samme fullstendige varenummer som produsenten publiserer på produktkortet. Nuller først i varenummeret beholdes. Produktkortet må tilby en vedlikeholdsinstruksjon. Varianter med motstridende dokumentasjon utelates.

Samme oppslag dekker bekreftede varianter av L-Cube, White Tulip, DuraStyle, XSquare, Sivida, D-Code, Zencha, Viu og Vero Air. Tre Brioso-varianter bruker det amerikanske produktkortet fra Duravit, som oppgir de fullstendige varenumrene og tilbyr samme vedlikeholdsveiledning. For å tilbakeføre utvidelsen, fjern koblingene der leverandør, varenummer og URL tilsvarer verdiene fra migrasjon `20261201190000`.

`internal_store_catalog_exact_fdv` er en privat oppslagstabell med én rad per leverandør og varenummer. Det eksisterende FDV-oppslaget bruker koblingen etter manuell FDV, eksplisitt fjerning, Produktmaster, Cordel og øvrige produsentregler. Klientene bruker det samme tilgangsstyrte oppslaget. For å slå av hele det eksakte oppslaget kan funksjonen fra migrasjon `20261201163000` gjenopprettes i en ny migrasjon. Tidligere lagrede varelinjer beholder sine lenker.

## Flere Duravit-serier og eksakt Tapwell-oppslag

De norske Duravit-kortene med vedlikeholdsinstruksjon gir flere eksakte treff for Happy D.2, Ketho.2, Ketho, Aurena, Wave, DuraSquare, Starck 3, Bento Starck Box, Tulum, Balcoon og ME by Starck.

Tapwell kobles på det eksakte artikkelnummeret eller NRF-nummeret som produsenten oppgir for varianten. Produktkortet må inneholde vedlikeholdstekst og en monterings- eller vedlikeholdsveiledning. Ett varenummer som pekte på ulike varianter ble utelatt. Brukeren får lenken til Tapwells produktkort med dokumentasjonen for modellen. Den etablerte prioriteten for manuell FDV, Produktmaster, Cordel og øvrige produsentregler gjelder fortsatt.

Tilbakeføring av denne utvidelsen fjerner bare koblinger med samme leverandør, varenummer og URL som i migrasjon `20261201203000`.

## TECE, Korsbakken og Flexit

- TECE kobles på eksakte varenumre i produsentens norske FDV-dokumenter. Når flere dokumenter dekker samme varenummer, velges dokumentet som TECE publiserer under produktets bekreftede EAN, forutsatt at dokumentet oppgir det eksakte varenummeret.
- Korsbakken kobles til FDV-filen som er oppført på produsentens produktkort for det eksakte varenummeret. Filen bekreftes som en nedlastbar PDF.
- Flexit kobles på eksakt varenummer når produktets dokumentasjonsfane viser én entydig FDV- eller brukerveiledning for varen. Veiledningen bekreftes som en nedlastbar PDF.

Tilbakeføring fjerner bare rader med samme leverandør, varenummer og URL som i migrasjon `20261201210000`.

## Ytterligere verifiserte varianter

Kontrollen av Duravits norske serieoversikt utvidet dekningen blant annet for Duravit No. 1, Starck 1, Luv, Sustano, Tempano og Starck T. Varenummeret må stå på produktkortet, og vedlikeholdsfilen fra kortets dokumentmeny kontrolleres som PDF.

Flere Korsbakken-varianter har en entydig FDV-PDF på eget produktkort. For TECE ble FDV-filer kontrollert mot både produktets EAN og det eksakte varenummeret i dokumentets vareliste. Ved tilbakeføring fjernes kun radene med samme leverandør, varenummer og URL som i migrasjon `20261201230000`.

## Nye og endrede varer

Katalogimporten teller nye og endrede varer sammenlignet med sist aktiverte katalog. Nye varer omfatter varenøkler som manglet i den aktive katalogen. Endrede varer omfatter forskjeller i priser, rabatt, varetekst, strekkode, gruppe, statusfelter eller Cordel-URL-er. Prisdato alene teller ikke. Ved ordinær priseksport uten URL-felt beholdes lenkene.

Et fingeravtrykk av den aktive varen bevares ved første endring, slik at avbrutt import og duplikater i varefilen ikke flytter sammenligningsgrunnlaget. Systemadministrator får aggregert resultat for en klargjort import. Telleren utføres i databasen og kontakter ingen eksterne kilder.

## Dekningskontroll før katalogimport

Installer de låste QA-avhengighetene med `npm ci --prefix scripts/qa`. Kjør fra repoets rot:

```sh
HR_PGLITE_PATH="$PWD/scripts/qa/node_modules/@electric-sql/pglite/dist/index.js" \
  node scripts/qa/cordel-fdv-coverage.mjs "ny-eksport.txt" "forrige-eksport.txt"
```

Oppgi bare den nye filen for å måle dekning uten historisk sammenligning. Rapporten bruker samme vareparser, vareidentitet og SQL-regler som importen. Den teller automatisk FDV fra Cordel-adresser og produsentkilder, HTTPS-lenker, uavklarte PDF-adresser og varer med gyldig GTIN som kan prøves i NOBB. Ved sammenligning vises nye varer, varer som ikke lenger importeres og endrede eller fjernede kildelenker. Priseksport uten URL-kolonner teller som manglende grunnlag for sammenligning av lenkene.

Rapporten viser kildefilens mulige dekning. Eksisterende manuelle FDV-lenker, lenkers tilgjengelighet og faktiske treff fra NOBB avklares separat. Bare aggregater vises. Kontrollkommandoen leser lokalt og oppdaterer ingen katalog, sender ingen varedata og kjøres ikke automatisk av appen.

NOBB Export API kan slå opp lister med bekreftede GTIN-, NRF- og NOBB-numre. Før første masseoppslag må Ringsides NOBB-tilgang være avklart og tjenestekontoen konfigureres på serversiden. Varenummer uten bekreftet NRF-type behandles som leverandørens varenummer. Test først med en kjent NRF/GTIN-kombinasjon som Pipelife 2207003/9010459117038. Bruk NOBB til å bekrefte dokumenttype og variant og finn en direkte produsentadresse før FDV legges inn.

- [NOBB Export API – versjon 2](https://support.byggtjeneste.no/nea/v1/migration-to-version-2)
- [NOBB Export API – autentisering](https://support.byggtjeneste.no/nea/v1/architecture-and-technical-information)
- [Pipelife Smartline 40 mm – varenummer og FDV](https://katalog.pipelife.no/produkt/smartline-ror-40-1m-ch)
