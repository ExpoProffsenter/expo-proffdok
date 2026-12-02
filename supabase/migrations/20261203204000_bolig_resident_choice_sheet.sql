-- This private preview mode only builds a proposal. Public package editing still uses its existing role checks.
CREATE OR REPLACE FUNCTION bolig_private.package_choices_standard(c uuid, root uuid, unit uuid, action text, expected bigint, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_variable
declare workspace jsonb;state jsonb;choice jsonb;persisted jsonb;components jsonb:='[]';part jsonb;old_part jsonb;sid text;rid uuid;room_name text;proposal jsonb;goods jsonb:='[]';opts jsonb:='[]';g jsonb;o jsonb;a jsonb;allocs jsonb;nr bigint;rev bigint;total bigint:=0;min_rev bigint;identity jsonb;legacy boolean;remove_part boolean;position bigint;old_position bigint;
begin
 if action is null or action not in ('get','preview','save','print_preview') or jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>12000 then raise exception 'Ugyldig pakkevalg.' using errcode='22023';end if;
 workspace:=bolig_private.rooms_workspace(c,root,unit,'list',null,'{}');
 if action<>'get' then
  if (action<>'print_preview' and workspace->'context'->>'role'<>'manager' and not bolig_private.commerce_collaborator(c,root,'edit_choices')) or (workspace->>'root_archived')::boolean then raise exception 'Prosjektleder og aktivt boligprosjekt kreves.' using errcode='42501';end if;
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||root::text,0));
  perform pg_advisory_xact_lock(hashtextextended('bolig-rooms:'||unit::text,0));
 if action<>'print_preview' and bolig_private.commerce_collaborator(c,root,'read') and (exists(select 1 from bolig_private.commercial_documents where root_id=root and unit_id=unit and status in ('published','accepted','handled')) or exists(select 1 from bolig_private.purchase_orders where root_id=root and unit_id=unit and status<>'cancelled')) then raise exception 'Boligen har en avtale eller ordre. Prosjektleder må behandle endringen som et tillegg.' using errcode='PT409';end if;
  workspace:=bolig_private.rooms_workspace(c,root,unit,'list',null,'{}');
 end if;
 state:=bolig_private.catalog_legacy(c,root,'unit',null,jsonb_build_object('unit_id',unit));
 choice:=state->'selection';nr:=coalesce((choice->>'revision')::bigint,0);rev:=(state->>'revision')::bigint;
 legacy:=nr>0 and coalesce(choice->'snapshot'->>'format','')<>'scoped-v1';
 if legacy then
  select coalesce((select allocations from bolig_private.room_content_versions where unit_id=unit and source_choice_revision=nr order by revision desc limit 1),'[]') into allocs;
  components:=jsonb_build_array(((choice->'snapshot')-'identity'-'status'-'base_payer'-'options_payer')||jsonb_build_object('scope_id','common','room_id',null,'room_name','Felles for boligen','allocations',allocs));
 elsif nr>0 then components:=choice->'snapshot'->'components';end if;
 persisted:=components;
 if action<>'get' then
  if expected is distinct from nr or (payload->>'catalog_revision')::bigint is distinct from rev or (payload->>'rooms_revision')::bigint is distinct from (workspace->>'revision')::bigint then raise exception 'Pakker, rom eller boligvalg er endret. Utkastet er beholdt. Hent siste grunnlag og se over valget.' using errcode='PT409';end if;
  sid:=payload->>'scope_id';
  if sid is null or (sid<>'common' and sid !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') or (payload ? 'remove' and jsonb_typeof(payload->'remove')<>'boolean') or (payload ? 'clear_allocations' and jsonb_typeof(payload->'clear_allocations')<>'boolean') then raise exception 'Velg rom eller fellespakke.' using errcode='22023';end if;
  remove_part:=coalesce((payload->>'remove')::boolean,false);
  if sid='common' then rid:=null;room_name:='Felles for boligen';
  else
   rid:=sid::uuid;sid:=rid::text;
   select name into room_name from bolig_private.rooms where id=rid and unit_id=unit and root_id=root and (not archived or remove_part);
   if not found then raise exception 'Velg et aktivt rom i denne boligen.' using errcode='42501';end if;
  end if;
  if sid is null or sid='' then raise exception 'Velg rom eller fellespakke.' using errcode='22023';end if;
  select x into old_part from jsonb_array_elements(components) x where x->>'scope_id'=sid;
  if remove_part then
   if old_part is null then raise exception 'Det finnes ingen pakke å fjerne her.' using errcode='22023';end if;
  else
   part:=bolig_private.package_snapshot(root,(payload->>'package_id')::uuid,payload->'option_ids',rev)||jsonb_build_object('scope_id',sid,'room_id',rid,'room_name',room_name);
   -- Preserve manual shares for unchanged common goods, including their frozen names.
   if sid='common' and old_part is not null and not coalesce((payload->>'clear_allocations')::boolean,false) then
    allocs:='[]';
    for g,position in select value,n-1 from jsonb_array_elements(part->'goods') with ordinality x(value,n) loop
     select n-1 into old_position from jsonb_array_elements(old_part->'goods') with ordinality x(value,n) where bolig_private.same_good(value,g) limit 1;
     if old_position is not null then
      for a in select value from jsonb_array_elements(coalesce(old_part->'allocations','[]')) where (value->>'position')::bigint=old_position loop allocs:=allocs||jsonb_build_array(a||jsonb_build_object('position',position));end loop;
     end if;
    end loop;
    part:=part||jsonb_build_object('allocations',allocs);
   end if;
  end if;
  select coalesce(jsonb_agg(x order by x->>'scope_id'),'[]') into components from (select x from jsonb_array_elements(components) x where x->>'scope_id'<>sid union all select part where not remove_part) q;
  min_rev:=rev;
  for part in select value from jsonb_array_elements(components) order by case when value->>'scope_id'='common' then 0 else 1 end,value->>'scope_id' loop
   total:=total+(part->>'total_cents')::bigint;min_rev:=least(min_rev,(part->>'catalog_revision')::bigint);
   for g,position in select value,n-1 from jsonb_array_elements(part->'goods') with ordinality x(value,n) loop
    select coalesce(jsonb_agg(value order by value->>'room_id'),'[]') into allocs from jsonb_array_elements(coalesce(part->'allocations','[]')) where (value->>'position')::bigint=position;
    goods:=goods||jsonb_build_array(g||jsonb_build_object('key',(part->>'scope_id')||'/'||(g->>'key'),'source_key',g->>'key','scope_id',part->>'scope_id','room_id',part->'room_id','room_name',part->>'room_name','room_allocations',allocs));
   end loop;
   for o in select value from jsonb_array_elements(part->'options') loop opts:=opts||jsonb_build_array(o||jsonb_build_object('source_option_id',o->>'id','id',(part->>'scope_id')||'/'||(o->>'id'),'scope_id',part->>'scope_id','room_name',part->>'room_name'));end loop;
  end loop;
  if jsonb_array_length(goods)<>(select count(distinct x->>'key') from jsonb_array_elements(goods) x) then raise exception 'Varelinjene har like nøkler. Rediger pakken før du fortsetter.' using errcode='22023';end if;
  if jsonb_array_length(goods)>1000 then raise exception 'Inntil 1000 varelinjer samlet per bolig. Del opp grunnlaget før du fortsetter.' using errcode='22023';end if;
  select jsonb_build_object('unit_id',u.id,'number',u.number,'contact_name',u.contact_name,'address',e.address,'block',b.name) into identity from bolig_private.units u join bolig_private.entrances e on e.id=u.entrance_id join bolig_private.blocks b on b.id=e.block_id where u.id=unit;
  proposal:=jsonb_build_object('format','scoped-v1','status','draft','catalog_revision',min_rev,'components',components,'package',jsonb_build_object('id',null,'name',case when jsonb_array_length(components)=0 then 'Ingen pakker valgt' else 'Felles- og rompakker' end,'lines','[]'::jsonb),'options',opts,'goods',goods,'total_cents',total,'identity',identity,'base_payer','sameie','options_payer','beboer');
  if action='save' then
   insert into bolig_private.choice_versions(unit_id,root_id,revision,snapshot,created_by) values(unit,root,nr+1,proposal,auth.uid());
   insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision) values(c,root,auth.uid(),'package_scope',unit,nr+1);
   state:=bolig_private.catalog_legacy(c,root,'unit',null,jsonb_build_object('unit_id',unit));
  end if;
 end if;
 return state||jsonb_build_object('root_archived',workspace->'root_archived','rooms',workspace->'rooms','rooms_revision',workspace->'revision','components',case when action in ('preview','print_preview') then persisted else components end,'legacy',legacy,'proposal',case when action in ('preview','print_preview') then proposal else null end);
end$function$;

CREATE OR REPLACE FUNCTION bolig_private.package_choices(c uuid, root uuid, unit uuid, action text, expected bigint, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare state jsonb;
begin
 if action='print_preview' then raise exception 'Ugyldig pakkevalg.' using errcode='22023';end if;
 state:=bolig_private.package_choices_standard(c,root,unit,'get',null,'{}');
 if action in ('preview','save') then
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||root::text,0));
  state:=bolig_private.package_choices_standard(c,root,unit,'get',null,'{}');
  if exists(select 1 from jsonb_array_elements(state->'components') p where p->>'scope_id'=payload->>'scope_id' and p ? 'customization') then
   raise exception 'Denne pakken er tilpasset bare denne boligen. Bruk Tilpass denne leiligheten, eller gjenopprett det opprinnelige pakkevalget der før du velger en annen pakke.' using errcode='PT409';
  end if;
 end if;
 return bolig_private.package_choices_standard(c,root,unit,action,expected,payload);
end$function$;

-- Publication and paper output use the same package, deductions and per-home prices.
CREATE OR REPLACE FUNCTION bolig_private.build_distributed_portal_menu(c uuid, root uuid, unit uuid, choice_revision bigint, print_only boolean, require_package boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
#variable_conflict use_variable
declare
  base_id uuid;
  base_offer_id uuid;
  base_name text;
  option_count integer;
  yacht_net bigint;
  shared boolean;
  option_row record;
  state jsonb;
  base jsonb;
  alternative jsonb;
  common_part jsonb;
  candidate_parts jsonb;
  menu jsonb;
  number text;
begin
  select d.package_id into base_id from bolig_private.catalog_distribution d
  where d.root_id=root and d.unit_id=unit and d.package_id is not null;
  select exists(select 1 from bolig_private.choice_packages p where p.root_id=root and unit=any(p.unit_ids)) into shared;
  if shared then
    select count(*) into option_count from bolig_private.options o where o.root_id=root and not o.archived;
  else
  select count(*) into option_count from bolig_private.catalog_distribution d
  where d.root_id=root and d.unit_id=unit and d.option_id is not null;
  end if;
  if base_id is null and option_count=0
    and not require_package then
    return null;
  end if;

  select u.number into number from bolig_private.units u where u.id=unit and u.root_id=root;
  if base_id is null then
    raise exception 'Velg hvilken grunnpakke som gjelder for bolig % før du klargjør lenken.', number using errcode='22023';
  end if;
  if shared and option_count>150 then raise exception 'Tilvalgspakken kan inneholde inntil 150 publiserte tilvalg.' using errcode='22023'; end if;
  if not shared and option_count>12 then
    raise exception 'Bolig % kan få inntil 12 kombinerbare tilvalgspakker.', number using errcode='22023';
  end if;

  state:=bolig_private.package_choices(c,root,unit,'get',null,'{}');
  if print_only then
    if exists(select 1 from jsonb_array_elements(state->'components') p
      where p->>'scope_id'='common' and p ? 'customization') then
      raise exception 'Hent utskriften fra boligens publiserte valgmuligheter når grunnpakken er tilpasset.' using errcode='PT409';
    end if;
    base:=bolig_private.package_choices_standard(c,root,unit,'print_preview',choice_revision,jsonb_build_object(
      'scope_id','common','package_id',base_id,'option_ids','[]'::jsonb,
      'rooms_revision',state->'rooms_revision','catalog_revision',state->'revision'
    ))->'proposal';
  else
    base:=bolig_private.package_choices(c,root,unit,'preview',choice_revision,jsonb_build_object(
      'scope_id','common','package_id',base_id,'option_ids','[]'::jsonb,
      'rooms_revision',state->'rooms_revision','catalog_revision',state->'revision'
    ))->'proposal';
  end if;
  select value into strict common_part from jsonb_array_elements(base->'components') where value->>'scope_id'='common';
  base_name:=common_part#>>'{package,name}';
  base_offer_id:=gen_random_uuid();
  menu:=jsonb_build_array(jsonb_build_object(
    'id',base_offer_id,'title',base_name,'source_revision',choice_revision,'snapshot',base,'shared_package',shared
  ));
  if shared then menu:=menu||bolig_private.included_package_offers(base,common_part,choice_revision); end if;
  for option_row in
    select o.id,o.name from bolig_private.options o
    where o.root_id=root and not o.archived and (shared or exists(
      select 1 from bolig_private.catalog_distribution d where d.option_id=o.id and d.root_id=root and d.unit_id=unit
    )) order by o.name,o.id
  loop
    begin
      alternative:=common_part||bolig_private.package_snapshot(root,base_id,jsonb_build_array(option_row.id),(state->>'revision')::bigint);
      select jsonb_agg(case when value->>'scope_id'='common' then alternative else value end order by n)
      into candidate_parts from jsonb_array_elements(base->'components') with ordinality x(value,n);
      alternative:=bolig_private.portal_frozen_selection(base,jsonb_build_array(base||jsonb_build_object('components',candidate_parts)));
      if bolig_private.yacht_price_allowed(alternative#>'{options,0}') then
        select yp.net_cents into yacht_net from bolig_private.yacht_unit_prices yp
        where yp.unit_id=unit and yp.option_id=option_row.id;
        if yacht_net is not null then
          alternative:=bolig_private.yacht_price_snapshot(base,alternative,yacht_net);
        end if;
      end if;
    exception when invalid_parameter_value then
      raise exception 'Bolig %: Tilvalgspakken «%» passer ikke til boliggrunnlaget. %', number,option_row.name,sqlerrm
        using errcode='22023';
    end;
    menu:=menu||jsonb_build_array(jsonb_build_object(
      'id',gen_random_uuid(),'title',option_row.name,'source_revision',choice_revision,'snapshot',alternative
    ));
  end loop;
  return jsonb_build_object('combine_base_id',base_offer_id,'offers',menu);
end$function$;

create or replace function bolig_private.distributed_portal_menu(c uuid, root uuid, unit uuid, portal uuid, choice_revision bigint)
returns uuid language plpgsql set search_path='' as $$
#variable_conflict use_variable
declare menu jsonb;
begin
  if exists (
    select 1 from bolig_private.commercial_documents x
    where x.root_id=root and x.unit_id=unit and x.kind='choice'
      and x.status in ('accepted','handled') and x.token_hash is not null
  ) then
    return null;
  end if;
  menu:=bolig_private.build_distributed_portal_menu(c,root,unit,choice_revision,false,
    coalesce((select p.catalog_distribution from bolig_private.resident_portals p where p.id=portal),false));
  if menu is null then return null; end if;
  update bolig_private.resident_portals set offers=menu->'offers',catalog_distribution=true where id=portal;
  return (menu->>'combine_base_id')::uuid;
end
$$;

create or replace function bolig_private.resident_choice_sheet(c uuid, root uuid, unit uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare
  ctx jsonb;
  u bolig_private.units%rowtype;
  r bolig_private.roots%rowtype;
  p bolig_private.resident_portals%rowtype;
  state jsonb;
  menu jsonb;
  revision bigint;
  location text;
  deadline timestamptz;
begin
  ctx:=bolig_private.context(c);
  if (ctx->>'enabled')::boolean is not true or ctx->>'role' not in ('manager','reader')
    or nullif(current_setting('app.support.session_id',true),'') is not null then
    raise exception 'Boligtilgang i aktivt firma kreves.' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||root::text,0));
  select * into r from bolig_private.roots x where x.id=root and x.company_id=c and not x.archived;
  select x.* into u from bolig_private.units x
    join bolig_private.entrances e on e.id=x.entrance_id and e.root_id=root and not e.archived
    join bolig_private.blocks b on b.id=e.block_id and b.root_id=root and not b.archived
    where x.id=unit and x.root_id=root and not x.archived;
  if r.id is null or u.id is null then
    raise exception 'Velg en aktiv bolig i dette prosjektet.' using errcode='42501';
  end if;
  select e.address into location from bolig_private.entrances e where e.id=u.entrance_id;
  select * into p from bolig_private.resident_portals x where x.root_id=root and x.unit_id=unit;
  deadline:=bolig_private.choice_deadline_at(root,u.choice_deadline);
  if p.id is not null and coalesce(bolig_private.shop_portal_live(p),false)
    and jsonb_array_length(p.published_offers)>0 then
    state:=bolig_private.portal_state(p);
    if p.changes_until>clock_timestamp() then deadline:=p.changes_until; end if;
  else
    select coalesce(max(x.revision),0) into revision from bolig_private.choice_versions x
      where x.root_id=root and x.unit_id=unit;
    menu:=bolig_private.build_distributed_portal_menu(c,root,unit,revision,true,false);
    if menu is null then
      menu:=jsonb_build_object('combine_base_id',p.combine_base_id,'offers',coalesce(p.offers,'[]'::jsonb));
    end if;
    state:=jsonb_build_object('combine_base_id',menu->'combine_base_id','offers',(
      select coalesce(jsonb_agg(bolig_private.portal_offer(value) order by n),'[]'::jsonb)
      from jsonb_array_elements(menu->'offers') with ordinality as rows(value,n)
    ),'choice_section_order',coalesce((
      select to_jsonb(cp.section_order) from bolig_private.choice_packages cp
      where cp.root_id=root and unit=any(cp.unit_ids)
    ),'[]'::jsonb));
  end if;
  if coalesce(jsonb_array_length(state->'offers'),0)=0 then
    raise exception 'Boligen mangler grunnpakke og valgmuligheter. Klargjør pakkegrunnlaget først.' using errcode='22023';
  end if;
  return jsonb_build_object('context',ctx,'root_id',root,'unit_id',unit,
    'sheet',jsonb_build_object('project',r.title,'number',u.number,'address',location,
      'deadline',deadline,'combine_base_id',state->'combine_base_id','offers',state->'offers',
      'choice_section_order',state->'choice_section_order'));
end
$$;
revoke all on function bolig_private.resident_choice_sheet(uuid,uuid,uuid) from public,anon,authenticated,service_role;
revoke all on function bolig_private.build_distributed_portal_menu(uuid,uuid,uuid,bigint,boolean,boolean) from public,anon,authenticated,service_role;

create or replace function public.bolig_resident_portal(
  p_company_id uuid,p_root_id uuid,p_unit_id uuid,p_action text default 'get',p_payload jsonb default '{}'
)
returns jsonb language sql security definer set search_path='' as $$
  select case when p_action='choice_sheet'
    then bolig_private.resident_choice_sheet(p_company_id,p_root_id,p_unit_id)
    else bolig_private.resident_portal(p_company_id,p_root_id,p_unit_id,p_action,p_payload) end
$$;

