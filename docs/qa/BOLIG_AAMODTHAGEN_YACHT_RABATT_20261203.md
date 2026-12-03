# Rabatt i vareteksten for Yacht på Aamodthagen

3. desember 2026 · Kenneth autoriserte oppdateringen gjennom Preview til produksjon.

- Preview brukte eksisterende økt på `fase45b-yacht-mengde` og det kontrollerte Sandbox-prosjektet på Granåsvegen 14. 30 katalogvalg og de 30 tilhørende publiserte titlene ble oppdatert. Endringen ble synlig i Valgmuligheter. Gulv og vegg for Anthracite 30 × 30 viste fortsatt 1 858 og 9 212 kr. «Se som beboer» viste fortsatt låst bestillingsutgave 1 med pristillegg på 4 099 kr.
- Produksjon brukte eksisterende `main` `7f53abd9dcf612aae83687ca66480fc76af52eef`. 25 katalogvalg og 25 publiserte titler i den eksisterende testboligens meny er merket. Etterkontroll i innlogget butikkvisning via Min side → Aamodthagen → Test leil → Expo → Fliser fant alle 25 merkede valg. Gulv og vegg for Anthracite 30 × 30 viste 1 858 og 9 212 kr. Mosaikk for dusjsone viste 2 241 kr. Prisjusteringen åpnet og ble avbrutt uten lagring.
- Den transaksjonelle kontrollen verifiserte at hver katalog- og portalrad tilsvarte forventet tilstand etter navneendringen. Beløp, mengder, fradrag, varelinjer, valg-ID-er, menystatus og beboerlenker ble bevart. Bestillingsbekreftelser og utsendinger ble ikke endret.
- Dette er vedlikehold av kataloginnhold. Den separate appvisningen fra den første utgaven av PR #394 skal ikke publiseres. Sandbox og produksjon er oppdatert i sine egne databaser. Ingen deploy eller `main` → `demo`-synk trengs for teksten.

## Utført SQL og tilbakeføring

Kjør alltid først med `rollback`, mot riktig prosjekt og miljø, og avstem antallet. For tilbakeføring, sett i tillegg `set local app.yacht_revert_copy = 'true';` rett etter `begin;`. Prøvekjør med tilbakerulling og bruk deretter `commit` kun for miljøet der teksten skal fjernes.

```sql
-- Text-only maintenance. Set app.yacht_target_root after BEGIN.
-- Default to rehearsal. Use COMMIT only in the verified environment.
-- To undo this change, set app.yacht_revert_copy = 'true' after BEGIN.
begin;

create function pg_temp.yacht_rename_menu(menu jsonb, names jsonb, suffix text) returns jsonb
language sql immutable set search_path='' as $$
  select coalesce(jsonb_agg(
    case when (value->>'title') in (name, name || suffix)
      and (value#>>'{snapshot,options,0,name}') = (value->>'title')
      and jsonb_array_length(value#>'{snapshot,options}') = 1
    then jsonb_set(jsonb_set(value, '{title}', to_jsonb(new_name)),
                   '{snapshot,options,0,name}', to_jsonb(new_name))
    else value end order by position), '[]'::jsonb)
  from jsonb_array_elements(menu) with ordinality m(value, position)
  cross join lateral (
    select names#>>array[value#>>'{snapshot,options,0,source_option_id}', 'old'] as name,
           names#>>array[value#>>'{snapshot,options,0,source_option_id}', 'new'] as new_name
  ) target
$$;

do $copy$
declare
  target uuid := nullif(current_setting('app.yacht_target_root', true), '')::uuid;
  undo boolean := current_setting('app.yacht_revert_copy', true) is not distinct from 'true';
  suffix constant text := ' (inkl. 10 % rabatt)';
  project_title text;
  expected_count integer;
  item_count integer;
  changed_options integer;
  changed_portals integer;
  names jsonb;
  expected_catalog jsonb;
  expected_portals jsonb;
begin
  select title into strict project_title from bolig_private.roots where id=target and not archived;
  expected_count := case
    when target='75db29b1-db64-4b88-89f7-348a08da02f8' and project_title='Aamodthagen boligsameie' then 25
    when target='84ba0daa-650e-425f-b074-092b3a987272' and project_title='TEST – Aamodthagen · Granåsvegen 14' then 30
  end;
  if expected_count is null then raise exception 'Unexpected project for Yacht text'; end if;
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:' || target::text, 0));
  perform 1 from bolig_private.resident_portals where root_id=target order by id for update;

  select count(*), jsonb_object_agg(id, jsonb_build_object(
    'old', original_name, 'new', original_name || case when undo then '' else suffix end))
  into item_count, names
  from (
    select o.id, case when right(o.name,length(suffix))=suffix
      then left(o.name,-length(suffix)) else o.name end as original_name
    from bolig_private.options o
    join (values
      ('91601',76410),('91581',76410),('91591',76410),('91561',76410),('91571',76410),
      ('91603',71910),('91583',71910),('91593',71910),('91563',71910),('91573',71910),
      ('91600',224100),('91580',224100),('91590',224100),('91560',224100),('91570',224100)
    ) discount(sku, rate_cents) on discount.sku=o.sku
    where o.root_id=target and not o.archived and o.name like 'FlisLab Yacht %'
      and o.sections#>>'{0,name}'='Expo / Fliser' and o.unit='m²'
      and o.price_cents=ceil((o.quantity * discount.rate_cents)/100)*100
  ) verified;
  if item_count<>expected_count then raise exception 'Expected % verified options, found %',expected_count,item_count; end if;

  select jsonb_agg(case when names ? o.id::text
    then jsonb_set(to_jsonb(o),'{name}',names#>array[o.id::text,'new']) else to_jsonb(o) end order by o.id)
  into expected_catalog from bolig_private.options o where o.root_id=target;
  select jsonb_agg(to_jsonb(p) || jsonb_build_object(
    'offers',pg_temp.yacht_rename_menu(p.offers,names,suffix),
    'published_offers',pg_temp.yacht_rename_menu(p.published_offers,names,suffix)) order by p.id)
  into expected_portals from bolig_private.resident_portals p where p.root_id=target;

  update bolig_private.options o set name=names#>>array[o.id::text,'new']
  where o.root_id=target and names ? o.id::text and o.name is distinct from names#>>array[o.id::text,'new'];
  get diagnostics changed_options=row_count;
  with menus as materialized (
    select id, pg_temp.yacht_rename_menu(offers,names,suffix) as draft,
      pg_temp.yacht_rename_menu(published_offers,names,suffix) as published
    from bolig_private.resident_portals where root_id=target
  )
  update bolig_private.resident_portals p set offers=m.draft, published_offers=m.published
  from menus m where p.id=m.id and (p.offers is distinct from m.draft or p.published_offers is distinct from m.published);
  get diagnostics changed_portals=row_count;

  if expected_catalog is distinct from (select jsonb_agg(to_jsonb(o) order by o.id)
    from bolig_private.options o where o.root_id=target)
    or expected_portals is distinct from (select jsonb_agg(to_jsonb(p) order by p.id)
    from bolig_private.resident_portals p where p.root_id=target) then
    raise exception 'Unexpected changes outside the planned product copy';
  end if;
  perform set_config('app.yacht_copy_counts',jsonb_build_object(
    'catalog',changed_options,'menus',changed_portals)::text,true);
end $copy$;

select current_setting('app.yacht_copy_counts')::jsonb as changed;
rollback;
```
