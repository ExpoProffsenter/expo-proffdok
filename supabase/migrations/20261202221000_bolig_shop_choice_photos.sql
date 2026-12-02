-- Keep uploaded shop thumbnails with the dwelling's published and accepted snapshots.
create function bolig_private.is_shop_choice_photo(photo text) returns boolean
language sql immutable set search_path='' as $$
 select length(photo)<=120000 and photo ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]*={0,2}$'
$$;
revoke all on function bolig_private.is_shop_choice_photo(text) from public,anon,authenticated,service_role;

create or replace function bolig_private.portal_goods(goods jsonb) returns jsonb
language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg(bolig_private.commercial_goods(jsonb_build_array(g))->0 ||
   jsonb_build_object('image_url',case when g->>'image_url' ~ '^https://'
     or (g->>'key' ~ '^common/[0-9a-f-]{36}/vare$' and bolig_private.is_shop_choice_photo(g->>'image_url'))
     then g->>'image_url' else '' end) order by n),'[]')
 from jsonb_array_elements(goods) with ordinality x(g,n)
$$;

create or replace function bolig_private.add_shop_unit_choice(
  portal bolig_private.resident_portals, company uuid, employee uuid, payload jsonb
) returns bolig_private.resident_portals
language plpgsql set search_path='' as $$
declare state jsonb; choice_id uuid; name text; section text; sku text; unit_name text; photo text;
  qty numeric; per_unit bigint; installation bigint; total bigint; item jsonb; lines jsonb; prior jsonb;
begin
  choice_id:=(payload->>'request_id')::uuid;
  name:=trim(coalesce(payload->>'name',''));
  section:=coalesce(payload->>'section_name','');
  sku:=trim(coalesce(payload->>'sku',''));
  unit_name:=trim(coalesce(payload->>'unit',''));
  photo:=trim(coalesce(payload->>'image_url',''));
  if choice_id is null or length(name) not between 2 and 160 or length(sku)>160
     or length(unit_name) not between 1 and 20 or length(section)>200
     or (photo<>'' and not (
       (length(photo)<=2000 and photo ~ '^https://[^[:space:]@]+$')
       or bolig_private.is_shop_choice_photo(photo)
     ))
     or jsonb_typeof(payload->'quantity') is distinct from 'number'
     or coalesce(payload->>'quantity','') !~ '^[0-9]{1,5}(\.[0-9]{1,3})?$'
     or jsonb_typeof(payload->'price_cents') is distinct from 'number'
     or coalesce(payload->>'price_cents','') !~ '^[0-9]{1,9}$'
     or jsonb_typeof(payload->'installation_cents') is distinct from 'number'
     or coalesce(payload->>'installation_cents','') !~ '^[0-9]{1,9}$' then
    raise exception 'Kontroller vare, antall og pris inkl. mva.' using errcode='22023';
  end if;
  qty:=(payload->>'quantity')::numeric;
  per_unit:=(payload->>'price_cents')::bigint;
  installation:=(payload->>'installation_cents')::bigint;
  total:=round(qty*per_unit)+installation;
  if qty<=0 or qty>10000 or per_unit>100000000 or installation>100000000 or total>1000000000 then
    raise exception 'Antall eller pris er utenfor tillatt område.' using errcode='22023';
  end if;
  lines:=jsonb_build_array(jsonb_build_object('key','vare','name',name,'sku',sku,'quantity',qty,
    'unit',unit_name,'section_name',section,'image_url',photo));
  if installation>0 then
    lines:=lines||jsonb_build_array(jsonb_build_object('key','montering','name','Montering av '||name,
      'sku','','quantity',1,'unit','jobb','section_name',section));
  end if;
  item:=jsonb_build_object('id',choice_id,'name',name,'lines',lines,'replace_key','','deduct_base',false,
    'price_cents',total,'deduction_cents',0,'net_cents',total,
    'pricing',jsonb_build_array(per_unit,installation));
  select x into prior from jsonb_array_elements(portal.shop_unit_choices) x where x->>'id'=choice_id::text;
  if prior is not null then
    if prior is distinct from item then raise exception 'Samme referanse er allerede brukt til en annen vare.' using errcode='PT409';end if;
    return portal;
  end if;

  state:=bolig_private.portal_state(portal);
  if portal.combine_base_id is null or coalesce((state->>'choice_locked')::boolean,true)
     or coalesce((state->>'choices_closed')::boolean,true) then
    raise exception 'Boligen må ha en åpen meny der beboeren kan kombinere flere tilvalg.' using errcode='PT409';
  end if;
  if (payload->>'menu_version')::bigint is distinct from portal.menu_version
    or (payload->>'changes_revision')::bigint is distinct from portal.changes_revision then
    raise exception 'Tilvalgene er oppdatert. Kontroller den nyeste valgmenyen og prøv igjen.' using errcode='PT409';
  end if;
  if section<>'Expo' and (
    section not like 'Expo / %' or not exists(
      select 1 from jsonb_array_elements(state->'offers') o cross join lateral jsonb_array_elements(o->'goods') g
      where o->>'id'<>portal.combine_base_id::text and g->>'section_name'=section
    )
  ) then raise exception 'Velg et publisert avsnitt under Expo.' using errcode='22023';end if;
  if jsonb_array_length(portal.shop_unit_choices)>=100 then
    raise exception 'Boligen har nådd grensen på 100 egne butikkvarer.' using errcode='22023';
  end if;
  update bolig_private.resident_portals p set shop_unit_choices=p.shop_unit_choices||jsonb_build_array(item),
    menu_version=p.menu_version+1,revision=p.revision+1 where p.id=portal.id returning * into portal;
  insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
  values(company,portal.root_id,employee,'portal_shop_unit_choice',portal.id,portal.revision);
  return portal;
end$$;
