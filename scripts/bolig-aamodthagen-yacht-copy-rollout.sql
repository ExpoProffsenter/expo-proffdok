-- Content-only correction. Set app.yacht_target_root inside this transaction.
-- Default: rehearsal. Use COMMIT only for the approved release.
begin;
create function pg_temp.yacht_customer_copy(value jsonb) returns jsonb
language sql immutable set search_path='' as $$
  select replace(
    replace(
      replace(value::text,
        'Prisen inkl. mva. er ført for 1 m² med 10 % rabatt på veiledende flispris. Angi areal og salgspris for hele tilvalget før aktivering. Velg hvilken prosjektflis som erstattes og fyll inn grunnsummen for vegg eller gulv.',
        ''),
      'Veiledende pris inkl. mva. er ført for 1 m². Angi areal og salgspris for hele tilvalget før aktivering. Velg hvilken prosjektflis som erstattes og fyll inn grunnsummen for vegg eller gulv.',
      ''),
    'Pakken gjelder 1 m² mosaikk i dusjsonen. Tillegget kan kombineres med gulvflis og har ingen grunnpakkefradrag. Mosaikken leveres på ark 30 × 30 cm.',
    'Mosaikk til dusjsonen. Kan velges sammen med gulvflis. Leveres på ark 30 × 30 cm.')::jsonb
$$;

do $copy$
declare
  target uuid := nullif(current_setting('app.yacht_target_root',true),'')::uuid;
  changed_options integer;
  changed_portals integer;
  previous_financials text;
  expected_portals text;
  resulting_portals text;
begin
  if target is null or not exists(select 1 from bolig_private.roots r
    where r.id=target and not r.archived and r.title ilike '%aamodthagen%') then
    raise exception 'Incorrect Aamodthagen project';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||target::text,0));

  select md5(jsonb_agg(to_jsonb(o)-'sections' order by o.id)::text) into previous_financials
    from bolig_private.options o where o.root_id=target;
  select md5(jsonb_agg(
    (to_jsonb(p)-'offers'-'published_offers') ||
    jsonb_build_object('offers',pg_temp.yacht_customer_copy(p.offers),
      'published_offers',pg_temp.yacht_customer_copy(p.published_offers))
    order by p.id)::text) into expected_portals
    from bolig_private.resident_portals p where p.root_id=target;

  update bolig_private.options o set sections=pg_temp.yacht_customer_copy(o.sections)
  where o.root_id=target and not o.archived and o.name like 'FlisLab Yacht %'
    and o.sections is distinct from pg_temp.yacht_customer_copy(o.sections);
  get diagnostics changed_options=row_count;
  update bolig_private.resident_portals p
  set offers=pg_temp.yacht_customer_copy(p.offers),
      published_offers=pg_temp.yacht_customer_copy(p.published_offers)
  where p.root_id=target and (
    p.offers is distinct from pg_temp.yacht_customer_copy(p.offers)
    or p.published_offers is distinct from pg_temp.yacht_customer_copy(p.published_offers));
  get diagnostics changed_portals=row_count;

  select md5(jsonb_agg(to_jsonb(p) order by p.id)::text) into resulting_portals
    from bolig_private.resident_portals p where p.root_id=target;
  if previous_financials is distinct from (
    select md5(jsonb_agg(to_jsonb(o)-'sections' order by o.id)::text)
    from bolig_private.options o where o.root_id=target
  ) or resulting_portals is distinct from expected_portals then
    raise exception 'Unexpected change to prices, quantities, links, or portal state';
  end if;
  if exists(
    select 1 from bolig_private.options o where o.root_id=target and not o.archived and o.name like 'FlisLab Yacht %'
    and o.sections::text similar to '%(Angi areal|fyll inn grunnsummen|veiledende flispris|Pakken gjelder 1 m² mosaikk)%'
  ) or exists (
    select 1 from bolig_private.resident_portals p
    cross join lateral jsonb_array_elements(p.offers||p.published_offers) o
    where p.root_id=target and o->>'title' like 'FlisLab Yacht %'
      and o::text similar to '%(Angi areal|fyll inn grunnsummen|veiledende flispris|Pakken gjelder 1 m² mosaikk)%'
  ) then raise exception 'Obsolete Yacht copy remains'; end if;

  perform set_config('app.yacht_copy_counts',jsonb_build_object(
    'catalogue_rows',changed_options,'portal_rows',changed_portals)::text,true);
end $copy$;
select current_setting('app.yacht_copy_counts')::jsonb as changed;
rollback;
