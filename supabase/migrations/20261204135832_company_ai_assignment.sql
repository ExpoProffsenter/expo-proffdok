create table company_ai_private.user_access (
  company_id uuid not null,
  user_id uuid not null,
  primary key (company_id, user_id),
  foreign key (company_id, user_id) references public.sales_company_memberships(company_id, user_id) on delete cascade
);
alter table company_ai_private.user_access enable row level security;
revoke all on company_ai_private.user_access from public, anon, authenticated;

create or replace function public.company_ai_context()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'user_id', m.user_id,
    'company_id', m.company_id,
    'can_manage', m.workspace_role = 'firmaadmin',
    'provider', case when m.workspace_role = 'firmaadmin' or a.user_id is not null then i.provider end,
    'can_use', i.provider is not null and a.user_id is not null,
    'can_draft_offer', i.provider is not null and a.user_id is not null and public.current_user_has_module_access('sales'),
    'assigned_user_ids', case when m.workspace_role = 'firmaadmin' then (
      select coalesce(jsonb_agg(g.user_id order by g.user_id), '[]'::jsonb)
      from company_ai_private.user_access g where g.company_id = m.company_id
    ) end
  )
  from public.sales_company_memberships m
  join public.profiles p on p.id = m.user_id and p.approved and not coalesce(p.deactivated, false)
  left join company_ai_private.integrations i on i.company_id = m.company_id
  left join company_ai_private.user_access a on a.company_id = m.company_id and a.user_id = m.user_id
  where m.user_id = auth.uid() and m.company_id = public.current_active_company_scope_id()
$$;

create function public.company_ai_set_user_access(p_company uuid, p_user uuid, p_enabled boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('company-ai:' || p_company::text, 0));
  if p_company is null or p_user is null or p_enabled is null
     or p_company is distinct from public.current_active_company_scope_id()
     or not exists (
       select 1 from public.sales_company_memberships m
       join public.profiles p on p.id = m.user_id and p.approved and not coalesce(p.deactivated, false)
       where m.company_id = p_company and m.user_id = auth.uid() and m.workspace_role = 'firmaadmin'
     )
     or not exists (
       select 1 from public.sales_company_memberships m
       join public.profiles p on p.id = m.user_id
       where m.company_id = p_company and m.user_id = p_user
         and (not p_enabled or (p.approved and not coalesce(p.deactivated, false)))
     ) then
    raise exception 'AI-tilgangen kan ikke endres for denne brukeren.' using errcode = '42501';
  end if;
  if p_enabled then
    insert into company_ai_private.user_access(company_id, user_id)
    values (p_company, p_user) on conflict do nothing;
  else
    delete from company_ai_private.user_access where company_id = p_company and user_id = p_user;
  end if;
  return p_enabled;
end $$;
revoke all on function public.company_ai_set_user_access(uuid,uuid,boolean) from public, anon, service_role;
grant execute on function public.company_ai_set_user_access(uuid,uuid,boolean) to authenticated;

create or replace function public.company_ai_server(
  p_action text, p_company uuid, p_user uuid, p_provider text default null, p_key text default null
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  config company_ai_private.integrations%rowtype;
  today date := (now() at time zone 'UTC')::date;
  role_name text;
  api_key text;
begin
  perform pg_advisory_xact_lock(hashtextextended('company-ai:' || p_company::text,0));
  select m.workspace_role into role_name
  from public.sales_company_memberships m
  join public.profiles p on p.id = m.user_id
  where m.company_id=p_company and m.user_id=p_user and p.approved and not coalesce(p.deactivated,false);
  if role_name is null or (p_action in ('save','disconnect') and role_name <> 'firmaadmin') then
    raise exception 'AI-tilgangen er endret.' using errcode='42501';
  end if;
  select * into config from company_ai_private.integrations where company_id=p_company for update;
  if p_action='save' then
    if p_provider is null or p_provider not in ('openai','anthropic') or p_key is null
       or length(p_key) not between 16 and 300 or p_key ~ '[[:space:][:cntrl:]]' then
      raise exception 'Velg leverandør og oppgi en gyldig API-nøkkel.' using errcode='22023';
    end if;
    if config.secret_id is null then
      insert into company_ai_private.integrations(company_id,provider,secret_id,updated_by)
      values(p_company,p_provider,vault.create_secret(p_key),p_user)
      on conflict (company_id) do update set provider=excluded.provider, secret_id=excluded.secret_id, updated_by=p_user;
    else
      perform vault.update_secret(config.secret_id,p_key);
      update company_ai_private.integrations set provider=p_provider,updated_by=p_user where company_id=p_company;
    end if;
    return jsonb_build_object('provider',p_provider);
  elsif p_action='disconnect' then
    if config.secret_id is not null then
      update company_ai_private.integrations set provider=null,secret_id=null,updated_by=p_user where company_id=p_company;
      delete from vault.secrets where id=config.secret_id;
    end if;
    return jsonb_build_object('provider',null);
  elsif p_action='reserve' then
    if not exists (select 1 from company_ai_private.user_access a where a.company_id=p_company and a.user_id=p_user) then
      raise exception 'Firmaadmin må gi brukeren AI-tilgang.' using errcode='42501';
    end if;
    if config.secret_id is null then
      return jsonb_build_object('state','disabled');
    end if;
    if config.request_date=today and config.requests>=100 then
      return jsonb_build_object('state','limit');
    end if;
    select decrypted_secret into api_key from vault.decrypted_secrets where id=config.secret_id;
    if api_key is null then
      return jsonb_build_object('state','disabled');
    end if;
    update company_ai_private.integrations
       set request_date=today, requests=case when config.request_date=today then config.requests+1 else 1 end
     where company_id=p_company;
    return jsonb_build_object('state','ready','provider',config.provider,'key',api_key);
  end if;
  raise exception 'Ukjent AI-handling.' using errcode='22023';
end $$;
