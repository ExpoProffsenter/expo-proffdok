# Handoff – FDV i vareregisteret

## Bekreftet produksjonsgrunnlag

- Expo ProffDok bruker `main` i produksjon og `demo` i Sandbox. PR #359 er publisert på `62fc2706b534cae9e27ed7d786461f3b1f2818c0` med 5 373 automatiske treff i aktiv produksjonskatalog.
- FDV vises i vareregister og Prissøk. Vareoppslaget i vanlige prosjekter og boligpakker kopierer med FDV. Aksepterte generelle tilbud kan generere en PDF med klikkbare lenker og en oversikt over manglende dokumentasjon.
- Bruk direkte produsentkilder med bekreftet varetype, serie eller eksakt varenummer. Manuell FDV, eksplisitt fjerning, Produktmaster og verifisert Cordel-dokument har forrang. Se [FDV-arkitekturen](../architecture/STORE_CATALOG_FDV.md).

## Samlet kandidat til neste produksjonssetting

- Fast Preview og arbeidsbranch gjenbrukes. Bruk `fase45b-catalog-fdv-more-linn-bad` og [Sandbox Preview](https://expo-proffdok-git-fase45b-catalog-fdv-more-linn-bad-ringside.vercel.app). PR-en for kandidaten inneholder eksakt commit, CI, godkjenning og publiseringsstatus.
- Migrasjon `20261201164000_catalog_fdv_bathroom_manufacturers.sql` legger til 4 008 treff. Fordeling er Dansani 350, Svedbergs 2 010, VikingBad 750 og Macro Design 898. Hele kildefilen og lesekontrollen for aktiv katalog ga samme økning, fra 5 373 til 9 381 automatiske treff.
- Kandidaten avventer ett eksplisitt TEST OK og grønn sluttkontroll før produksjonssetting. Ved publisering installeres migrasjonen én gang. Tell deretter aktive treff, verifiser publisert main og synkroniser demo med bevart overlay og oppdatert kontrollside. Tilbakeføring bruker definisjonen av `internal_store_catalog_other_manufacturer_fdv` fra migrasjon `20261201163000` i en ny migrasjon.
- Tilgang og negative treff er dekket i `scripts/store-catalog-fdv-db-check.mjs`. Dekk hvert produsenteksempel gjennom Prissøks Sandbox-oppslag før godkjenning. Kjør nettlesertester og rapporter funn selv. Kenneth gir én godkjenning per samlet pakke.
- Avklar branchstatus med GitHub og slett bare ferdig mergede arbeidsbrancher som er tatt ut av bruk. Behold `main`, `demo` og branchen med fast Preview. Git-terminalen i denne økten mangler GitHub-legitimasjon for sletting.

## Videre dokumentarbeid

Start med Duravit. Aktiv katalog har rundt 51 370 Duravit-varer, med store grupper i Qatego, D-Neo og Vitrium. Produsentens fagportal viser vedlikeholdsveiledninger på de enkelte produktkortene. Før en samlet regel opprettes må samme dokument eller offisielle produktsøk bekreftes ved eksakte varenumre for representative varianter. Behandle katalogens generiske, mulige reservedelsnavn som uavklarte til identiteten er bekreftet.

Mål nye og overlappende treff med `scripts/qa/cordel-fdv-coverage.mjs` og en lesekontroll av aktiv katalog. Samle flere verifiserte produsenter før ny Preview- og godkjenningsrunde. Fortsett i samme Preview når det er praktisk.
