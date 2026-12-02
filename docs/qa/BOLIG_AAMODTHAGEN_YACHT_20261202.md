# Yacht-flis i Aamodthagen

Prosjektleder og Expo skal kunne endre ferdig pristillegg på én bolig ved utvidet bad. Åpne «Hjelp beboeren med bestilling» på den publiserte boligen og velg «Endre Yacht-pris for denne boligen». Vegg og gulv kan justeres uavhengig. Godkjent bestilling beholder avtalt pris. Prosjektleder kan åpne bestillingen på nytt når beboeren skal gjøre en ny bekreftelse.

## Standardpris inkl. mva.

15 m² vegg med 2 250 kr i grunnfratrekk og 3 m² gulv med 435 kr i grunnfratrekk. Fratrekkene gjelder én gang per flate. Tabellen bygger på de eksisterende Yacht-prisene i prosjektkatalogen, som har 10 % flisrabatt. Pristillegget for hver variant rundes opp til nærmeste hele krone.

| Format | Pris per m² | Vegg | Gulv |
| --- | ---: | ---: | ---: |
| 60 × 60 | 719,10 kr | 8 537 kr | 1 723 kr |
| 30 × 30 | 764,10 kr | 9 212 kr | 1 858 kr |
| 5 × 5 mosaikk | 2 241,00 kr | 31 365 kr | 6 288 kr |

## Utrulling

De 15 eksisterende Yacht-varene ble samlet under Expo / Fliser i Aamodthagens produksjonskatalog. Etter lagring ble det kontrollert at alle andre tilvalg var identiske. Katalogens opprinnelige priser og grunnfratrekk ble beholdt.

Kjør de to versjonerte databasemigreringene for pakkegrensen og boligprisen i riktig miljø før de nye tilvalgene settes inn. Ny katalog har 15 varianter for hver flate. Kjør `scripts/bolig-aamodthagen-yacht-surface-rollout.sql` først med rollback og verifisert verdi for `app.yacht_target_root` innenfor transaksjonen. Bruk commit først ved godkjent utrulling. Demoens grunnpakke må ha de samme to fratrekkene. Hvis de eksisterende Yacht-prisene er veiledende i Demo, settes `app.yacht_source_list_prices` til `true` innenfor transaksjonen. Det kontrollerer den veiledende satsen og ruller ut de samme rabatterte prisene som i produksjon. Bruk et syntetisk prosjekt til bestillingsprøver. Identifiser aktive beboermenyer før utrulling, og kontroller eventuell ny publisering med prosjektleder. Låste bestillinger beholdes.

Kontroller begge flater med samme varenummer, øvrige grunnpakkevarer, og eksisterende Expo-underavsnitt. Kontroller at boligprisen blir synlig på samme lenke og beholdes ved senere klargjøring. Ved tilbakeføring beholdes allerede bekreftede bestillinger. Før katalogendringen lagres en kopi av de 15 opprinnelige varelinjene og den lagrede plasseringen. Ved behov kan de gjeninnsettes ved de opprinnelige ID-ene, og de 15 nye gulvlinjene arkiveres gjennom den vanlige katalogfunksjonen.

## Mosaikk som eget valg i dusjsonen

Gjeldende oppsett for 5 × 5 mosaikk til dusjsonen er 1 m² for 2 241 kr inkl. mva. uten grunnpakkefradrag. Beboeren kan kombinere mosaikken med 3 m² vanlig Yacht-gulvflis. Det opprinnelige 30 × 30-tillegget er 1 858 kr inkl. mva., så de to utgjør 4 099 kr for et standardbad. Tabellen ovenfor beskriver den tidligere utrullingen av hele flater.

Kontroller målprosjekt og ta vare på ID og førverdier for de fem aktuelle varenummerne. Bruk `scripts/bolig-aamodthagen-yacht-mosaic-rollout.sql` med verifisert `app.yacht_mosaic_root` innenfor transaksjonen. Kjør først med rollback og gjennomfør commit etter godkjent utrulling. Produksjon og testprosjekt har ulike utgangspriser for de tidligere 3 m². Gjeldende pris i produksjon bevares. Skriptet endrer mengden og fjerner grunnvarereferansen i ordinær katalogfunksjon. Publisering av pakker for en bolig og sending av en eventuell ny lenke er egne steg. Før en eksisterende lenke erstattes, må den aktuelle boligen velges og ny klargjøring bekreftes av prosjektleder.

Sandbox-prøven klargjorde én syntetisk bolig og kontrollerte faktisk publisert kombinasjon med 3 m² gulv og 1 m² mosaikk. To tilvalg for hele gulvet ble fortsatt avvist. Testtransaksjonen ble rullet tilbake.
