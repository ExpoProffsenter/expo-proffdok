-- Set app.yacht_mosaic_root to one reviewed project after BEGIN.
-- ROLLBACK is intentional. Switch to COMMIT only for the approved target and release.
begin;
do $mosaic$
declare
  project bolig_private.roots;
  manager uuid;
  previous_scope public.user_active_company_scope;
  sandbox boolean;
  state jsonb;
  item jsonb;
  sku text;
  new_name text;
  description text;
  payload jsonb;
  remaining_before text;
  remaining_after text;
  skus constant text[] := array['91560','91570','91580','91590','91600'];
begin
  select * into strict project from bolig_private.roots
  where id=nullif(current_setting('app.yacht_mosaic_root',true),'')::uuid and not archived;
  sandbox := project.id='84ba0daa-650e-425f-b074-092b3a987272' and project.title='TEST – Aamodthagen · Granåsvegen 14';
  if not sandbox and (project.id<>'75db29b1-db64-4b88-89f7-348a08da02f8' or project.title<>'Aamodthagen boligsameie') then
    raise exception 'Unexpected project for mosaic update';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:' || project.id::text,0));
  select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into remaining_before
  from bolig_private.options o where o.root_id=project.id and not (
    o.sku=any(skus) and o.name like 'FlisLab Yacht %5 × 5 mosaikk – gulv%' and not o.archived
  );

  manager := bolig_private.dialogue_manager(project.id);
  if manager is null then raise exception 'Missing project manager'; end if;
  if sandbox then
    select * into previous_scope from public.user_active_company_scope where user_id=manager for update;
    insert into public.user_active_company_scope(user_id,company_id,selected_at)
    values(manager,project.company_id,now()) on conflict(user_id) do update set company_id=excluded.company_id;
  end if;
  perform set_config('request.jwt.claim.sub',manager::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',manager,'role','authenticated','aud','authenticated')::text,true);
  set local role authenticated;
  state := public.bolig_catalog(project.company_id,project.id,'state');
  if state#>>'{context,role}'<>'manager' or state->>'root_id'<>project.id::text then
    raise exception 'Wrong project scope';
  end if;

  foreach sku in array skus loop
    select o into strict item from jsonb_array_elements(state->'options') o
    where o->>'sku'=sku and o->>'archived'='false'
      and o->>'name' like 'FlisLab Yacht %5 × 5 mosaikk – gulv%';
    if item->>'unit' is distinct from 'm²'
      or (item->>'quantity')::numeric is distinct from 3::numeric
      or (item#>>'{lines,0,quantity}')::numeric is distinct from 3::numeric
      or jsonb_array_length(item->'lines') is distinct from 1
      or jsonb_array_length(item->'sections') is distinct from 1
      or item#>>'{sections,0,name}' is distinct from 'Expo / Fliser'
      or item->>'replace_key' is distinct from 'grunn-11'
      or (item->>'deduct_base')::boolean is distinct from sandbox
      or (item->>'price_cents')::bigint is distinct from (case when sandbox then 672300 else 224100 end) then
      raise exception 'Expected existing mosaic setup for %',sku;
    end if;
    new_name := regexp_replace(item->>'name',' – gulv( dusjsone)?$',' – gulv dusjsone');
    description := format('FlisLab varenummer %s. Pakken gjelder 1 m² mosaikk i dusjsonen. Tillegget kan kombineres med gulvflis og har ingen grunnpakkefradrag. Mosaikken leveres på ark 30 × 30 cm.',sku);
    payload := jsonb_set(jsonb_set(jsonb_set(item,'{lines,0,quantity}','1'),'{lines,0,name}',to_jsonb(new_name)),
      '{sections,0,description}',to_jsonb(description)) || jsonb_build_object(
        'name',new_name,'quantity',1,'price_cents',224100,'replace_key','','deduct_base',false
      );
    state := public.bolig_catalog(project.company_id,project.id,'option',(state->>'revision')::bigint,payload);
  end loop;
  reset role;
  if sandbox then
    if previous_scope.user_id is null then
      delete from public.user_active_company_scope where user_id=manager;
    else
      update public.user_active_company_scope as a
      set company_id=previous_scope.company_id,selected_at=previous_scope.selected_at where a.user_id=manager;
    end if;
  end if;

  select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into remaining_after
  from bolig_private.options o where o.root_id=project.id and not (
    o.sku=any(skus) and o.name like 'FlisLab Yacht %5 × 5 mosaikk – gulv%' and not o.archived
  );
  if remaining_before is distinct from remaining_after or exists (
    select 1 from unnest(skus) s
    where (select count(*) from bolig_private.options o
      where o.root_id=project.id and o.sku=s and not o.archived
        and o.name like 'FlisLab Yacht %5 × 5 mosaikk – gulv dusjsone'
        and o.replace_key='' and not o.deduct_base and o.price_cents=224100
        and o.quantity=1 and o.lines#>>'{0,quantity}'='1') <> 1
  ) then
    raise exception 'Mosaic update touched the wrong catalog rows';
  end if;
end $mosaic$;
rollback;
