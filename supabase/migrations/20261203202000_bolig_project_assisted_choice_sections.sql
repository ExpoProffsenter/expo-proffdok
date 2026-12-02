-- Store collaboration stays within Expo. The project's managers may use the
-- other sections already published for that dwelling.
create function bolig_private.assisted_choice_sections(p bolig_private.resident_portals, all_sections boolean)
returns jsonb language sql stable set search_path='' as $$
  with offers as materialized (select value as offer from jsonb_array_elements(p.published_offers)),
  baseline as materialized (
    select g->>'key' as key from offers
    cross join lateral jsonb_array_elements(offer#>'{snapshot,goods}') g
    where offer->>'id'=p.combine_base_id::text
  )
  select case when p.combine_base_id is null then '[]'::jsonb
  else (select jsonb_agg(section order by section<>'Expo',section) from (
    select 'Expo'::text as section
    union
    select coalesce(nullif(trim(g->>'section_name'),''),'Øvrige tilvalg')
    from offers
    cross join lateral jsonb_array_elements(offer#>'{snapshot,goods}') g
    where offer->>'id'<>p.combine_base_id::text and not (offer ? 'included_choice_key')
      and not exists (select from baseline where key=g->>'key')
      and (all_sections or g->>'section_name' like 'Expo / %')
  ) sections) end
$$;
revoke all on function bolig_private.assisted_choice_sections(bolig_private.resident_portals,boolean) from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.add_shop_unit_choice(bolig_private.resident_portals,uuid,uuid,jsonb)'::regprocedure);
  anchor:=$a$  if section<>'Expo' and (
    section not like 'Expo / %' or not exists(
      select 1 from jsonb_array_elements(state->'offers') o cross join lateral jsonb_array_elements(o->'goods') g
      where o->>'id'<>portal.combine_base_id::text and g->>'section_name'=section
    )
  ) then raise exception 'Velg et publisert avsnitt under Expo.' using errcode='22023';end if;
$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assisted section guard';end if;
  execute replace(body,anchor,$a$  if not (bolig_private.assisted_choice_sections(portal,
    bolig_private.commerce_read_context(company,portal.root_id)->>'role'='manager') ? section)
  then raise exception 'Velg et publisert tilvalgsavsnitt du har tilgang til.' using errcode='22023';end if;
$a$);

  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  anchor:=$a$'shop_choice_enabled',portal.combine_base_id is not null$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assisted section response anchor';end if;
  execute replace(body,anchor,anchor||$a$,'shop_choice_sections',
    bolig_private.assisted_choice_sections(portal,ctx->>'role'='manager')$a$);
end $migration$;
