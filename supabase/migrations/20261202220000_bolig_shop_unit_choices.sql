-- Staff-added goods belong to one published dwelling menu. Accepted snapshots stay frozen.
alter table bolig_private.resident_portals
  add column shop_unit_choices jsonb not null default '[]'::jsonb;

create function bolig_private.build_shop_unit_offers() returns trigger
language plpgsql set search_path='' as $$
declare base jsonb; candidate jsonb; parts jsonb; item jsonb;
begin
  if new.shop_unit_choices='[]'::jsonb then return new; end if;
  select o into base from jsonb_array_elements(new.published_offers) o where o->>'id'=new.combine_base_id::text;
  if base is null then return new; end if;
  select coalesce(jsonb_agg(o order by n),'[]') into new.published_offers
  from jsonb_array_elements(new.published_offers) with ordinality x(o,n)
  where not coalesce(o->'shop_unit_choice'='true'::jsonb,false);

  for item in select value from jsonb_array_elements(new.shop_unit_choices) loop
    select jsonb_agg(case when p->>'scope_id'='common' then p||jsonb_build_object('options',jsonb_build_array(item)) else p end order by n)
    into parts from jsonb_array_elements(base#>'{snapshot,components}') with ordinality x(p,n);
    if not exists(select 1 from jsonb_array_elements(parts) p where p->>'scope_id'='common') then
      raise exception 'Individuelle butikkvarer krever en publisert felles grunnpakke.' using errcode='PT409';
    end if;
    candidate:=bolig_private.portal_frozen_selection(base->'snapshot',jsonb_build_array(base->'snapshot'||jsonb_build_object('components',parts)));
    new.published_offers:=new.published_offers||jsonb_build_array(jsonb_build_object(
      'id',item->'id','title',item->'name','source_revision',base->'source_revision','snapshot',candidate,'shop_unit_choice',true));
  end loop;
  return new;
end$$;
revoke all on function bolig_private.build_shop_unit_offers() from public,anon,authenticated,service_role;

create trigger bolig_shop_unit_offers before update of published_offers,shop_unit_choices
on bolig_private.resident_portals for each row execute function bolig_private.build_shop_unit_offers();

-- Only the existing assisted-order endpoint calls this after checking project permissions, unit and portal.
create function bolig_private.add_shop_unit_choice(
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
     or length(unit_name) not between 1 and 20 or length(section)>200 or length(photo)>2000
     or (photo<>'' and photo !~ '^https://[^[:space:]@]+$')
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
revoke all on function bolig_private.add_shop_unit_choice(bolig_private.resident_portals,uuid,uuid,jsonb) from public,anon,authenticated,service_role;

do $migration$
declare body text; allowed text:=$a$p_action not in ('get','confirm','yacht_price')$a$;
  action_anchor text:=$a$ state:=case when p_action='confirm'$a$;
begin
  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  if position(allowed in body)=0 or position(action_anchor in body)=0 then
    raise exception 'Missing assisted-order actions or authorization';
  end if;
  body:=replace(body,allowed,$a$p_action not in ('get','confirm','yacht_price','add_shop_choice')$a$);
  if position($a$'employee_name',employee_name$a$ in body)=0 then
    raise exception 'Missing assisted-order capability response';
  end if;
  body:=replace(body,$a$'employee_name',employee_name,$a$,$a$'employee_name',employee_name,'shop_choice_enabled',portal.combine_base_id is not null,$a$);
  execute replace(body,action_anchor,$a$ if p_action='add_shop_choice' then
   portal:=bolig_private.add_shop_unit_choice(portal,p_company_id,employee,p_payload);
 end if;
$a$||action_anchor);
end$migration$;
