create table bolig_private.resident_project_documents (
  id uuid primary key,
  root_id uuid not null references bolig_private.roots(id),
  title text not null check (length(title) between 2 and 160),
  file_bytes bytea,
  published_at timestamptz not null default statement_timestamp(),
  removed_at timestamptz,
  check ((removed_at is null) = (file_bytes is not null))
);
create index resident_project_documents_active
  on bolig_private.resident_project_documents(root_id, published_at, id) where removed_at is null;
alter table bolig_private.resident_project_documents enable row level security;
revoke all on bolig_private.resident_project_documents from public, anon, authenticated, service_role;

create function bolig_private.resident_project_document_list(project_id uuid) returns jsonb
language sql stable set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'title',d.title,'published_at',d.published_at)
    order by d.published_at desc,d.id),'[]'::jsonb)
  from bolig_private.resident_project_documents d where d.root_id=project_id and d.removed_at is null
$$;
revoke all on function bolig_private.resident_project_document_list(uuid) from public, anon, authenticated, service_role;

create function bolig_private.resident_project_document_file(project_id uuid, document_id uuid) returns jsonb
language plpgsql stable set search_path='' as $$
declare result jsonb;
begin
  select jsonb_build_object('id',d.id,'title',d.title,'pdf',encode(d.file_bytes,'base64'))
  into result from bolig_private.resident_project_documents d
  where d.root_id=project_id and d.id=document_id and d.removed_at is null;
  if result is null then raise exception 'Dokumentet er ikke lenger tilgjengelig.' using errcode='42501';end if;
  return result;
end$$;
revoke all on function bolig_private.resident_project_document_file(uuid,uuid) from public, anon, authenticated, service_role;

create function public.bolig_project_resident_documents(
  p_company_id uuid,p_root_id uuid,p_action text,p_document_id uuid default null,
  p_title text default null,p_pdf text default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx jsonb; title text; bytes bytea; existing bolig_private.resident_project_documents%rowtype;
begin
  ctx:=bolig_private.context(p_company_id);
  if ctx->>'role' is distinct from 'manager' or ctx->'enabled' is distinct from 'true'::jsonb then
    raise exception 'Prosjektledertilgang kreves.' using errcode='42501';
  end if;
  perform 1 from bolig_private.roots r where r.id=p_root_id and r.company_id=p_company_id and not r.archived for share;
  if not found then raise exception 'Prosjektet er ikke tilgjengelig.' using errcode='42501';end if;
  if p_action='download' then return bolig_private.resident_project_document_file(p_root_id,p_document_id);
  elsif p_action='publish' then
    title:=btrim(p_title);
    if p_document_id is null or coalesce(length(title),0) not between 2 and 160 or
       coalesce(length(p_pdf),0) not between 8 and 6990508 then
      raise exception 'Oppgi dokumentnavn og velg en PDF på inntil 5 MB.' using errcode='22023';
    end if;
    begin
      bytes:=decode(p_pdf,'base64');
    exception when invalid_parameter_value then
      raise exception 'PDF-filen kunne ikke leses.' using errcode='22023';
    end;
    if octet_length(bytes)>5242880 or substring(bytes from 1 for 5)<>decode('255044462d','hex') then
      raise exception 'Velg en gyldig PDF på inntil 5 MB.' using errcode='22023';
    end if;
    insert into bolig_private.resident_project_documents(id,root_id,title,file_bytes)
    values(p_document_id,p_root_id,title,bytes) on conflict (id) do nothing;
    if found then
      insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
      values(p_company_id,p_root_id,auth.uid(),'resident_project_document_publish',p_document_id,1);
    else
      select * into existing from bolig_private.resident_project_documents d where d.id=p_document_id and d.root_id=p_root_id;
      if not found or existing.title<>title or existing.file_bytes is distinct from bytes or existing.removed_at is not null then
        raise exception 'Dokumentet er endret. Last inn listen på nytt.' using errcode='PT409';
      end if;
    end if;
  elsif p_action='remove' then
    update bolig_private.resident_project_documents d set removed_at=statement_timestamp(),file_bytes=null
    where d.id=p_document_id and d.root_id=p_root_id and d.removed_at is null;
    if found then
      insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
      values(p_company_id,p_root_id,auth.uid(),'resident_project_document_remove',p_document_id,2);
    elsif not exists(select 1 from bolig_private.resident_project_documents d where d.id=p_document_id and d.root_id=p_root_id) then
      raise exception 'Dokumentet er ikke tilgjengelig i dette prosjektet.' using errcode='42501';
    end if;
  elsif p_action is distinct from 'list' then
    raise exception 'Ugyldig dokumenthandling.' using errcode='22023';
  end if;
  return jsonb_build_object('root_id',p_root_id,'documents',bolig_private.resident_project_document_list(p_root_id));
end$$;
revoke all on function public.bolig_project_resident_documents(uuid,uuid,text,uuid,text,text) from public, anon, authenticated, service_role;
grant execute on function public.bolig_project_resident_documents(uuid,uuid,text,uuid,text,text) to authenticated;

create function public.bolig_resident_project_document(p_token text,p_document_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare state jsonb; project_id uuid;
begin
  state:=public.bolig_portal(p_token,'get','{}');
  select p.root_id into strict project_id from bolig_private.resident_portals p where p.id=(state->>'id')::uuid;
  return bolig_private.resident_project_document_file(project_id,p_document_id);
end$$;
revoke all on function public.bolig_resident_project_document(text,uuid) from public, anon, authenticated, service_role;
grant execute on function public.bolig_resident_project_document(text,uuid) to anon,authenticated;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.portal_state(bolig_private.resident_portals)'::regprocedure);
  anchor:=$a$'direct_confirmation',bolig_private.direct_confirmation_enabled(p.root_id)$a$;
  if position(anchor in body)=0 then raise exception 'Missing portal metadata anchor';end if;
  execute replace(body,anchor,$a$'project_documents',bolig_private.resident_project_document_list(p.root_id),$a$||anchor);

  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  anchor:=$a$state-'agreements'-'documents'$a$;
  if position(anchor in body)=0 then raise exception 'Missing assisted portal document filter';end if;
  execute replace(body,anchor,anchor||$a$-'project_documents'$a$);

  body:=pg_get_functiondef('bolig_private.catalog_legacy(uuid,uuid,text,bigint,jsonb)'::regprocedure);
  anchor:=$a$ elsif action='archive' then$a$;
  if position(anchor in body)=0 then raise exception 'Missing catalog deletion anchor';end if;
  body:=replace(body,anchor,$a$ elsif action='delete_option' then
  v_id:=(payload->>'id')::uuid;
  if not exists(select 1 from bolig_private.options o where o.id=v_id and o.root_id=root) then
    raise exception 'Tilvalget finnes ikke i dette prosjektet.' using errcode='42501';
  end if;
  delete from bolig_private.yacht_unit_prices yp where yp.option_id=v_id;
  delete from bolig_private.catalog_distribution d where d.root_id=root and d.option_id=v_id;
  delete from bolig_private.options o where o.id=v_id and o.root_id=root;
$a$||anchor);
  anchor:=$a$if action in ('package','option','archive') then$a$;
  if position(anchor in body)=0 then raise exception 'Missing catalog revision anchor';end if;
  body:=replace(body,anchor,$a$if action in ('package','option','archive','delete_option') then$a$);
  anchor:=$a$v_id:=nullif(payload->>'id','')::uuid;v_lines:=payload->'lines';$a$;
  if position(anchor in body)=0 then raise exception 'Missing catalog package lines anchor';end if;
  body:=replace(body,anchor,anchor||$a$
  if v_id is not null and jsonb_typeof(v_lines)='array' and exists(
    select 1 from bolig_private.packages p cross join lateral jsonb_array_elements(p.lines) old_line
    join bolig_private.options o on o.root_id=root and not o.archived and o.replace_key=old_line->>'key'
    where p.id=v_id and p.root_id=root and not exists(
      select 1 from jsonb_array_elements(v_lines) new_line where new_line->>'key'=old_line->>'key'
    )
  ) then
    raise exception 'En vare du vil slette erstattes av et aktivt tilvalg. Endre eller slett tilvalget først.' using errcode='22023';
  end if;$a$);
  execute body;

  body:=pg_get_functiondef('bolig_private.catalog_with_distribution(uuid,uuid,text,bigint,jsonb)'::regprocedure);
  anchor:=$a$action not in ('state','package','option','archive')$a$;
  if position(anchor in body)=0 then raise exception 'Missing catalog distribution response anchor';end if;
  execute replace(body,anchor,$a$action not in ('state','package','option','archive','delete_option')$a$);
end
$migration$;
notify pgrst,'reload schema';
