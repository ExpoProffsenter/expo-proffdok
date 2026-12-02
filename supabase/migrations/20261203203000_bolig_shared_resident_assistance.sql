-- Beboerhjelp extends the existing dwelling workflow to the customer's readers.
-- All authorized assistants can use the published sections for this dwelling.
create function bolig_private.assisted_choice_sections(p bolig_private.resident_portals)
returns jsonb language sql stable set search_path='' as $$
  with offers as materialized (select value as offer from jsonb_array_elements(p.published_offers)),
  baseline as materialized (
    select g->>'key' as key from offers
    cross join lateral jsonb_array_elements(offer#>'{snapshot,goods}') g
    where offer->>'id'=p.combine_base_id::text
  ), sections as (
    select distinct coalesce(nullif(trim(g->>'section_name'),''),'Øvrige tilvalg') as section
    from offers
    cross join lateral jsonb_array_elements(offer#>'{snapshot,goods}') g
    where offer->>'id'<>p.combine_base_id::text and not (offer ? 'included_choice_key')
      and not exists (select from baseline where key=g->>'key')
  )
  select case when p.combine_base_id is null then '[]'::jsonb
    else coalesce((select jsonb_agg(section order by section) from sections), '["Øvrige tilvalg"]'::jsonb)
  end
$$;
revoke all on function bolig_private.assisted_choice_sections(bolig_private.resident_portals) from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  anchor:=$a$if not (coalesce((ctx->>'enabled')::boolean,false) and ctx->>'role'='manager')$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing resident assistance access gate';end if;
  body:=replace(body,anchor,$a$if not (coalesce((ctx->>'enabled')::boolean,false)
   and ctx->>'role' in ('manager','reader') and not (ctx ? 'collaboration_root'))$a$);
  anchor:=$a$bolig_private.assisted_choice_sections(portal,ctx->>'role'='manager')$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assistance sections response';end if;
  execute replace(body,anchor,$a$bolig_private.assisted_choice_sections(portal)$a$);

  body:=pg_get_functiondef('bolig_private.add_shop_unit_choice(bolig_private.resident_portals,uuid,uuid,jsonb)'::regprocedure);
  anchor:=$a$bolig_private.assisted_choice_sections(portal,
    bolig_private.commerce_read_context(company,portal.root_id)->>'role'='manager')$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assistance sections validation';end if;
  execute replace(body,anchor,$a$bolig_private.assisted_choice_sections(portal)$a$);
end $migration$;

drop function bolig_private.assisted_choice_sections(bolig_private.resident_portals,boolean);
