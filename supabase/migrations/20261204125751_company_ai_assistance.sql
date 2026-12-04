-- Firm-owned API keys stay in Vault. None of the credential operations are callable by app users.
create schema company_ai_private;
revoke all on schema company_ai_private from public, anon, authenticated;

create table company_ai_private.integrations (
  company_id uuid primary key references public.sales_company_scopes(id),
  provider text check (provider in ('openai', 'anthropic')),
  secret_id uuid references vault.secrets(id),
  request_date date not null default (now() at time zone 'UTC')::date,
  requests int not null default 0 check (requests between 0 and 100),
  updated_by uuid not null references auth.users(id),
  check ((provider is null) = (secret_id is null))
);
alter table company_ai_private.integrations enable row level security;
revoke all on company_ai_private.integrations from public, anon, authenticated;

create function public.company_ai_context()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('user_id', m.user_id, 'company_id', m.company_id,
    'can_manage', m.workspace_role = 'firmaadmin', 'provider', i.provider)
  from public.sales_company_memberships m
  left join company_ai_private.integrations i on i.company_id = m.company_id
  where m.user_id = auth.uid() and m.company_id = public.current_active_company_scope_id()
$$;
revoke all on function public.company_ai_context() from public, anon, service_role;
grant execute on function public.company_ai_context() to authenticated;

create function public.company_ai_server(
  p_action text, p_company uuid, p_user uuid, p_provider text default null, p_key text default null
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  config company_ai_private.integrations%rowtype;
  today date := (now() at time zone 'UTC')::date;
  role_name text;
  api_key text;
begin
  select m.workspace_role into role_name
  from public.sales_company_memberships m
  join public.profiles p on p.id = m.user_id
  where m.company_id=p_company and m.user_id=p_user and p.approved and not coalesce(p.deactivated,false);
  if role_name is null or (p_action in ('save','disconnect') and role_name <> 'firmaadmin') then
    raise exception 'AI-tilgangen er endret.' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('company-ai:' || p_company::text,0));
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
revoke all on function public.company_ai_server(text,uuid,uuid,text,text) from public, anon, authenticated;
grant execute on function public.company_ai_server(text,uuid,uuid,text,text) to service_role;
