-- Store the final resident surcharge for one Yacht surface in one dwelling.
create table bolig_private.yacht_unit_prices (
  unit_id uuid not null references bolig_private.units(id),
  option_id uuid not null references bolig_private.options(id),
  net_cents bigint not null check (net_cents between 0 and 1000000000),
  updated_at timestamptz not null default clock_timestamp(),
  updated_by uuid not null references auth.users(id),
  primary key (unit_id, option_id)
);
alter table bolig_private.yacht_unit_prices enable row level security;
revoke all on bolig_private.yacht_unit_prices from public,anon,authenticated,service_role;

create function bolig_private.yacht_price_allowed(o jsonb) returns boolean
language sql immutable set search_path='' as $$
  select coalesce(o->>'name' like 'FlisLab Yacht %' and o->>'replace_key' in ('grunn-10','grunn-11')
    and o->'deduct_base'='true'::jsonb and o#>>'{sections,0,name}'='Expo / Fliser',false)
$$;
revoke all on function bolig_private.yacht_price_allowed(jsonb) from public,anon,authenticated,service_role;

create function bolig_private.yacht_price_snapshot(base jsonb, snapshot jsonb, net bigint) returns jsonb
language plpgsql immutable set search_path='' as $$
declare part jsonb; option_row jsonb; parts jsonb;
begin
  select value into strict part from jsonb_array_elements(snapshot->'components') where value->>'scope_id'='common';
  option_row:=part#>'{options,0}';
  if jsonb_array_length(part->'options') is distinct from 1 or not bolig_private.yacht_price_allowed(option_row) then
    raise exception 'Velg et Yacht-tilvalg for vegg eller gulv.' using errcode='22023';
  end if;
  option_row:=option_row||jsonb_build_object('net_cents',net,'price_cents',net+(option_row->>'deduction_cents')::bigint);
  select jsonb_agg(case when value->>'scope_id'='common' then jsonb_set(value,'{options,0}',option_row)
                      else value end order by n)
  into parts from jsonb_array_elements(snapshot->'components') with ordinality x(value,n);
  return bolig_private.portal_frozen_selection(base,jsonb_build_array(snapshot||jsonb_build_object('components',parts)));
end$$;
revoke all on function bolig_private.yacht_price_snapshot(jsonb,jsonb,bigint) from public,anon,authenticated,service_role;

-- Called with the same project lock and authorization as assisted ordering.
create function bolig_private.set_yacht_unit_price(
  portal bolig_private.resident_portals, company uuid, employee uuid, payload jsonb
) returns bolig_private.resident_portals
language plpgsql set search_path='' as $$
declare state jsonb; offer jsonb; base jsonb; menu jsonb; option_row jsonb; option_id uuid; net bigint;
begin
  if jsonb_typeof(payload->'net_cents') is distinct from 'number'
     or coalesce(payload->>'net_cents','') !~ '^[0-9]{1,10}$'
     or (payload->>'net_cents')::bigint>1000000000 then
    raise exception 'Skriv inn et gyldig pristillegg inkl. mva.' using errcode='22023';
  end if;
  net:=(payload->>'net_cents')::bigint;
  state:=bolig_private.portal_state(portal);
  if (state->>'choice_locked')::boolean or (state->>'choices_closed')::boolean then
    raise exception 'Prosjektleder må åpne bestillingen før prisen kan endres.' using errcode='PT409';
  end if;
  if (payload->>'menu_version')::bigint is distinct from portal.menu_version
    or (payload->>'changes_revision')::bigint is distinct from portal.changes_revision then
    raise exception 'Valgmulighetene er endret. Hent siste status før du endrer prisen.' using errcode='PT409';
  end if;
  select value into offer from jsonb_array_elements(portal.published_offers) where value->>'id'=payload->>'offer_id';
  select value->'snapshot' into base from jsonb_array_elements(portal.published_offers) where value->>'id'=portal.combine_base_id::text;
  option_row:=offer#>'{snapshot,options,0}';
  if base is null or not bolig_private.yacht_price_allowed(option_row) then
    raise exception 'Velg et publisert Yacht-tilvalg for denne boligen.' using errcode='22023';
  end if;
  option_id:=(option_row->>'source_option_id')::uuid;
  if not exists(select 1 from bolig_private.options o where o.id=option_id and o.root_id=portal.root_id and not o.archived
    and bolig_private.yacht_price_allowed(to_jsonb(o))) then
    raise exception 'Tilvalget er endret i katalogen. Hent siste status før du endrer prisen.' using errcode='PT409';
  end if;
  if (option_row->>'net_cents')::bigint=net then return portal; end if;
  offer:=jsonb_set(offer,'{snapshot}',bolig_private.yacht_price_snapshot(base,offer->'snapshot',net));
  select jsonb_agg(case when value->'id'=offer->'id' then offer else value end order by n) into menu
  from jsonb_array_elements(portal.published_offers) with ordinality x(value,n);
  insert into bolig_private.yacht_unit_prices as yp(unit_id,option_id,net_cents,updated_by)
  values(portal.unit_id,option_id,net,employee)
  on conflict on constraint yacht_unit_prices_pkey do update
    set net_cents=excluded.net_cents,updated_at=clock_timestamp(),updated_by=excluded.updated_by;
  update bolig_private.resident_portals p set published_offers=menu,menu_version=p.menu_version+1,revision=p.revision+1
  where p.id=portal.id returning * into portal;
  insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
  values(company,portal.root_id,employee,'portal_yacht_price',portal.id,portal.revision);
  return portal;
end$$;
revoke all on function bolig_private.set_yacht_unit_price(bolig_private.resident_portals,uuid,uuid,jsonb) from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  anchor:=$a$p_action not in ('get','confirm')$a$;
  if position(anchor in body)=0 then raise exception 'Missing assisted order actions'; end if;
  body:=replace(body,anchor,$a$p_action not in ('get','confirm','yacht_price')$a$);
  anchor:=$a$ state:=case when p_action='confirm'$a$;
  if position(anchor in body)=0 then raise exception 'Missing authorized assisted order action'; end if;
  execute replace(body,anchor,$a$ if p_action='yacht_price' then
   portal:=bolig_private.set_yacht_unit_price(portal,p_company_id,employee,p_payload);
 end if;
$a$||anchor);

  body:=pg_get_functiondef('bolig_private.distributed_portal_menu(uuid,uuid,uuid,uuid,bigint)'::regprocedure);
  anchor:='  option_count integer;';
  if position(anchor in body)=0 then raise exception 'Missing distributed menu declarations'; end if;
  body:=replace(body,anchor,anchor||E'\n  yacht_net bigint;');
  anchor:=$a$      alternative:=bolig_private.portal_frozen_selection(base,jsonb_build_array(base||jsonb_build_object('components',candidate_parts)));$a$;
  if position(anchor in body)=0 then raise exception 'Missing distributed menu alternative'; end if;
  execute replace(body,anchor,anchor||$a$
      if bolig_private.yacht_price_allowed(alternative#>'{options,0}') then
        select yp.net_cents into yacht_net from bolig_private.yacht_unit_prices yp
        where yp.unit_id=unit and yp.option_id=option_row.id;
        if yacht_net is not null then
          alternative:=bolig_private.yacht_price_snapshot(base,alternative,yacht_net);
        end if;
      end if;$a$);
end
$migration$;
