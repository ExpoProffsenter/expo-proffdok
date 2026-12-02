alter table bolig_private.choice_packages
  add column section_order text[] not null default '{}',
  add column section_order_revision bigint not null default 0;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.catalog_with_choice_package(uuid,uuid,text,bigint,jsonb)'::regprocedure);
  anchor:=$a$action in ('choice_package', 'option')$a$;
  if position(anchor in body)=0 then raise exception 'Missing choice package lock';end if;
  body:=replace(body,anchor,$a$action in ('choice_package', 'option', 'section_order')$a$);

  anchor:=$a$  if action='choice_package' then$a$;
  if position(anchor in body)=0 then raise exception 'Missing choice package action';end if;
  body:=replace(body,anchor,$a$  if action='section_order' then
    result:=bolig_private.catalog_with_distribution(c,root,'state',null,'{}');
    if result#>>'{context,role}' is distinct from 'manager'
      or exists(select 1 from bolig_private.roots r where r.id=root and r.archived) then
      raise exception 'Prosjektleder og aktivt hovedprosjekt kreves.' using errcode='42501';
    end if;
    if (result->>'revision')::bigint is distinct from expected then
      raise exception 'Tilvalgene er endret. Hent siste versjon.' using errcode='PT409';
    end if;
    if jsonb_typeof(payload->'order') is distinct from 'array' or jsonb_array_length(payload->'order')>150
      or jsonb_typeof(payload->'order_revision') is distinct from 'number'
      or (payload->>'order_revision') !~ '^[0-9]{1,18}$' then
      raise exception 'Ugyldig avsnittsrekkefølge.' using errcode='22023';
    end if;
    if exists(select 1 from jsonb_array_elements(payload->'order') item
       where jsonb_typeof(item)<>'string' or length(item#>>'{}') not between 1 and 120
         or (item#>>'{}')<>btrim(item#>>'{}'))
       or (select count(distinct x) from jsonb_array_elements_text(payload->'order') x)<>jsonb_array_length(payload->'order') then
      raise exception 'Gi hvert avsnitt én plass i rekkefølgen.' using errcode='22023';
    end if;
    update bolig_private.choice_packages p set
      section_order=array(select jsonb_array_elements_text(payload->'order')),
      section_order_revision=p.section_order_revision + 1
    where p.root_id=root and p.section_order_revision=(payload->>'order_revision')::bigint
    returning p.section_order_revision into rev;
    if not found then raise exception 'Rekkefølgen er endret. Hent siste versjon.' using errcode='PT409';end if;
    insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
    values(c,root,auth.uid(),'catalog_section_order',root,rev);
  elsif action='choice_package' then$a$);

  anchor:=$a$  return result;$a$;
  if position(anchor in body)=0 then raise exception 'Missing choice package response';end if;
  execute replace(body,anchor,$a$  if assigned is not null and result#>>'{context,role}'='manager' then
    result:=result||(select jsonb_build_object('choice_section_order',p.section_order,
      'choice_section_order_revision',p.section_order_revision) from bolig_private.choice_packages p where p.root_id=root);
  end if;
$a$||anchor);

  body:=pg_get_functiondef('bolig_private.portal_state(bolig_private.resident_portals)'::regprocedure);
  anchor:=$a$'direct_confirmation',bolig_private.direct_confirmation_enabled(p.root_id)$a$;
  if position(anchor in body)=0 then raise exception 'Missing portal metadata anchor';end if;
  execute replace(body,anchor,$a$'choice_section_order',coalesce((
     select to_jsonb(cp.section_order) from bolig_private.choice_packages cp
     where cp.root_id=p.root_id and p.catalog_distribution and p.unit_id=any(cp.unit_ids)
   ),'[]'::jsonb),$a$||anchor);
end
$migration$;
notify pgrst,'reload schema';
