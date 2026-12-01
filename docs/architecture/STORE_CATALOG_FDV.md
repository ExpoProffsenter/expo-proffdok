# FDV for varer i vareregisteret

`internal_store_catalog_items.fdv_url` lagrer katalogvarens overstyring. NULL arver aktiv FDV fra Produktmaster når leverandørens normaliserte navn og det eksakte varenummeret stemmer. Tom streng betyr at lenken er fjernet. Cordel oppdaterer varer ved samme leverandør- og varenøkkel og skriver ikke over feltet.

`get_store_catalog_fdv_links` henter FDV for opptil 50 treff om gangen. RPC-en bruker gjeldende tilgang for Prissøk, internt vareoppslag eller proffoppslag. Proffoppslag avgrenses til aktive leverandøravtaler for gjeldende firma. RPC-en returnerer bare vare-ID og FDV-lenke. `save_store_catalog_fdv_link` krever systemadmin og aktiv katalogvare, validerer HTTPS-lenken og sammenligner med lenken redigeringen startet fra.

Boligpakker kopierer katalogens FDV-lenke til den valgte varelinjen. Denne lenken følger eksisterende lagring og FDV-flyt for boligen. Senere katalogendringer oppdaterer ikke tidligere lagrede prosjektlinjer.

Sandbox har migrasjon `20261130150719` og ett testtreff på Baden Haus varenummer 02606. Produksjon kan gjenbruke de 23 eksisterende Baden Haus-lenkene i Produktmaster etter installasjon. Ved tilbakeføring kan kolonnen og lagrede lenker bli stående.

## Cordel-lenker

Eksport med URL 1–5 legger feltene rett etter Ean-kode. Importen lagrer gyldige HTTPS-adresser med opprinnelig kolonneplassering i `internal_store_catalog_cordel_urls` i samme transaksjon som varebatchen. Full URL-eksport oppdaterer kildelenkene og den gamle priseksporten lar dem stå. RLS og fravær av klientrettigheter beskytter kildetabellen. Bare systemadministrator kan hente lenkene og bare for en aktivert vare.

En kontrollert regel matcher normalisert leverandør, eksakt dokumentadresse i URL 1–5 og varebeskrivelsen mot produsentens dokumenterte produktfamilie. Ved ett dokumenttreff brukes denne FDV-en automatisk ved oppslag etter aktivering. En manuell overstyring, eksplisitt fjerning og FDV fra Produktmaster har forrang. Ny utvidet eksport som fjerner kildelenken, fjerner også den automatiske koblingen.

Kildelenkene kan inneholde bilder, produktsider eller feil dokument. Systemadministrator kan ved behov åpne lenken under **Rediger FDV-lenke**, sjekker at den dekker riktig vare og bruker **Velg URL … som FDV** og **Lagre FDV**. Godkjenningen bruker eksisterende FDV-felt og tilgangskontroll. Prissøk og boligpakker leser den lagrede FDV-lenken som før.
