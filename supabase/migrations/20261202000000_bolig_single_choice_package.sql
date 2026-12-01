-- A project can share one named package of individually priced choices.
-- Keep the existing option IDs, drafts, product details and frozen receipts.
create table bolig_private.choice_packages (
  root_id uuid primary key references bolig_private.roots(id),
  unit_ids uuid[] not null default '{}',
  check (cardinality(unit_ids) <= 500)
);
alter table bolig_private.choice_packages enable row level security;
revoke all on bolig_private.choice_packages from public, anon, authenticated, service_role;

create function bolig_private.catalog_with_choice_package(c uuid, root uuid, action text, expected bigint, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare
  result jsonb;
  units uuid[];
  assigned uuid[];
  rev bigint;
begin
  if action in ('choice_package', 'option') then
    -- Same lock order as the existing catalog writer.
    perform 1 from bolig_private.roots r where r.id=root and r.company_id=c for share;
    if not found then raise exception 'Prosjektet er ikke tilgjengelig.' using errcode='42501'; end if;
    perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||root::text,0));
  end if;

  if action='choice_package' then
    result:=bolig_private.catalog_with_distribution(c,root,'state',null,'{}');
    if result#>>'{context,role}' is distinct from 'manager'
      or exists(select 1 from bolig_private.roots r where r.id=root and r.archived) then
      raise exception 'Prosjektleder og aktivt hovedprosjekt kreves.' using errcode='42501';
    end if;
    if (result->>'revision')::bigint is distinct from expected then
      raise exception 'Tilvalg er endret. Hent siste versjon.' using errcode='PT409';
    end if;
    if jsonb_typeof(payload->'unit_ids') is distinct from 'array'
      or jsonb_array_length(payload->'unit_ids')>500 then
      raise exception 'Velg inntil 500 boliger fra prosjektet.' using errcode='22023';
    end if;
    select coalesce(array_agg(value::uuid order by value),'{}') into units
    from jsonb_array_elements_text(payload->'unit_ids');
    if cardinality(units) <> (
      select count(*) from jsonb_array_elements(result->'distribution_units') u
      where (u->>'id')::uuid=any(units)
    ) then
      raise exception 'Velg hver tilgjengelige bolig én gang.' using errcode='PT409';
    end if;
    if exists(select 1 from bolig_private.catalog_distribution d where d.root_id=root and d.option_id is not null) then
      raise exception 'Prosjektet har egen fordeling på eksisterende tilvalg. Fjern den før tilvalgspakken samles.' using errcode='PT409';
    end if;
    select p.unit_ids into assigned from bolig_private.choice_packages p where p.root_id=root;
    if assigned is distinct from units then
      insert into bolig_private.choice_packages(root_id,unit_ids) values(root,units)
      on conflict (root_id) do update set unit_ids=excluded.unit_ids;
      insert into bolig_private.catalog_states(root_id,revision) values(root,1)
      on conflict (root_id) do update set revision=bolig_private.catalog_states.revision+1 returning revision into rev;
      insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
      values(c,root,auth.uid(),'catalog_choice_package',root,rev);
      result:=jsonb_set(result,'{revision}',to_jsonb(rev));
    end if;
  else
    if action='option' and payload ? 'unit_ids'
      and exists(select 1 from bolig_private.choice_packages p where p.root_id=root) then
      raise exception 'Velg boliger på den felles tilvalgspakken.' using errcode='PT409';
    end if;
    result:=bolig_private.catalog_with_distribution(c,root,action,expected,payload);
  end if;
  select p.unit_ids into assigned from bolig_private.choice_packages p where p.root_id=root;
  if assigned is not null then
    result:=result||jsonb_build_object('choice_package',jsonb_build_object(
      'name','Tilvalg','unit_ids',case when result#>>'{context,role}'='manager' then to_jsonb(assigned) else '[]'::jsonb end
    ));
  end if;
  return result;
end$$;
revoke all on function bolig_private.catalog_with_choice_package(uuid,uuid,text,bigint,jsonb) from public,anon,authenticated,service_role;
grant execute on function bolig_private.catalog_with_choice_package(uuid,uuid,text,bigint,jsonb) to authenticated;
revoke execute on function bolig_private.catalog_with_distribution(uuid,uuid,text,bigint,jsonb) from authenticated;
create or replace function public.bolig_catalog(
  p_company_id uuid,p_root_id uuid,p_action text default 'state',p_revision bigint default null,p_payload jsonb default '{}'
) returns jsonb language sql security invoker set search_path='' as $$
  select bolig_private.catalog_with_choice_package(p_company_id,p_root_id,p_action,p_revision,p_payload)
$$;

-- Resolve the shared audience when a frozen portal version is published.
-- A group may contain up to 120 offers, with the existing goods safety limit.
do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.distributed_portal_menu(uuid,uuid,uuid,uuid,bigint)'::regprocedure);
  anchor:='  option_count integer;';
  if position(anchor in body)=0 then raise exception 'Missing distributed options declaration'; end if;
  body:=replace(body,anchor,anchor||E'\n  shared boolean;');
  anchor:='  select count(*) into option_count from bolig_private.catalog_distribution d';
  if position(anchor in body)=0 then raise exception 'Missing distributed options count'; end if;
  body:=replace(body,anchor,$patch$  select exists(select 1 from bolig_private.choice_packages p where p.root_id=root and unit=any(p.unit_ids)) into shared;
  if shared then
    select count(*) into option_count from bolig_private.options o where o.root_id=root and not o.archived;
  else
$patch$||anchor);
  anchor:='  if base_id is null and option_count=0';
  body:=replace(body,anchor,'  end if;'||E'\n'||anchor);
  body:=replace(body,'  if option_count>12 then','  if shared and option_count>120 then raise exception ''Tilvalgspakken kan inneholde inntil 120 publiserte tilvalg.'' using errcode=''22023''; end if;'||E'\n  if not shared and option_count>12 then');
  anchor:=$anchor$    select o.id,o.name from bolig_private.catalog_distribution d
    join bolig_private.options o on o.id=d.option_id
    where d.root_id=root and d.unit_id=unit order by o.name,o.id$anchor$;
  if position(anchor in body)=0 then raise exception 'Missing distributed options selection'; end if;
  body:=replace(body,anchor,$patch$    select o.id,o.name from bolig_private.options o
    where o.root_id=root and not o.archived and (shared or exists(
      select 1 from bolig_private.catalog_distribution d where d.option_id=o.id and d.root_id=root and d.unit_id=unit
    )) order by o.name,o.id$patch$);
  body:=replace(body,'''id'',base_offer_id,''title'',base_name,''source_revision'',choice_revision,''snapshot'',base',
    '''id'',base_offer_id,''title'',base_name,''source_revision'',choice_revision,''snapshot'',base,''shared_package'',shared');
  execute body;

  body:=pg_get_functiondef('bolig_private.portal_combine(jsonb,uuid,jsonb)'::regprocedure);
  anchor:='jsonb_array_length(ids)>12';
  if position(anchor in body)=0 then raise exception 'Missing combination limit'; end if;
  body:=replace(body,anchor,'jsonb_array_length(ids)>(case when base->''shared_package''=''true''::jsonb then 120 else 12 end)');
  execute body;

  body:=pg_get_functiondef('bolig_private.resident_batch_rows(uuid)'::regprocedure);
  anchor:='select count(*) as total from bolig_private.catalog_distribution d where d.root_id=root and d.unit_id=u.id';
  if position(anchor in body)=0 then raise exception 'Missing batch distribution count'; end if;
  body:=replace(body,anchor,$patch$select count(*) + case when exists(
    select 1 from bolig_private.choice_packages p where p.root_id=root and u.id=any(p.unit_ids)
  ) then (select count(*) from bolig_private.options o where o.root_id=root and not o.archived) else 0 end as total
  from bolig_private.catalog_distribution d where d.root_id=root and d.unit_id=u.id$patch$);
  execute body;
end$migration$;
notify pgrst,'reload schema';
