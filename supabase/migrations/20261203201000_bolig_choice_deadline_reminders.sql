-- Opt-in per project. The existing confirmation worker transports the reminder.
alter table bolig_private.roots add column choice_deadline_reminders boolean not null default false;
create table bolig_private.choice_deadline_deliveries (
  id uuid primary key default gen_random_uuid(),
  portal_id uuid not null references bolig_private.resident_portals(id),
  deadline timestamptz not null,
  contact_basis text not null,
  status text not null default 'pending' check(status in ('pending','sending','sent')),
  available_at timestamptz not null default now(),
  attempt uuid,
  reserved_at timestamptz,
  unique(portal_id,deadline)
);
alter table bolig_private.choice_deadline_deliveries enable row level security;
revoke all on bolig_private.choice_deadline_deliveries from public,anon,authenticated,service_role;

create view bolig_private.due_choice_deadline_reminders as
select p.id as portal_id, p.contact_basis, deadline.at, lower(trim(u.contact_email)) as recipient,
  u.contact_name, u.number, r.title, c.display_name as company
from bolig_private.roots r
join bolig_private.firms f on f.company_id=r.company_id and f.enabled
join public.sales_company_scopes c on c.id=r.company_id
join bolig_private.resident_portals p on p.root_id=r.id
join bolig_private.units u on u.id=p.unit_id and u.root_id=r.id
join bolig_private.entrances e on e.id=u.entrance_id
join bolig_private.blocks b on b.id=e.block_id
join bolig_private.confirmation_mail_settings cfg on cfg.singleton and cfg.enabled and cfg.enabled_since is not null
cross join lateral (select bolig_private.choice_deadline_at(r.id,u.choice_deadline) as at) deadline
where r.choice_deadline_reminders and not r.archived and not u.archived and not e.archived and not b.archived
  and (cfg.test_root is null or cfg.test_root=r.id)
  and not p.revoked and p.token_hash is not null and p.expires_at>now() and p.combine_base_id is not null
  and bolig_private.direct_confirmation_enabled(r.id)
  and p.contact_basis=md5(jsonb_build_array(u.contact_name,u.contact_email)::text)
  and length(trim(u.contact_email))<=254 and trim(u.contact_email)~'^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$'
  and now()>=((deadline.at at time zone 'Europe/Oslo')-interval '2 days') at time zone 'Europe/Oslo'
  and now()<((deadline.at at time zone 'Europe/Oslo')-interval '1 day') at time zone 'Europe/Oslo'
  and not exists(select 1 from bolig_private.commercial_documents d where d.unit_id=u.id
    and d.root_id=r.id and d.kind='choice' and d.status in ('accepted','handled'));
revoke all on bolig_private.due_choice_deadline_reminders from public,anon,authenticated,service_role;

create function bolig_private.reserve_choice_deadline_reminder() returns jsonb
language plpgsql set search_path='' as $$
declare j bolig_private.choice_deadline_deliveries%rowtype; due record;
begin
  insert into bolig_private.choice_deadline_deliveries(portal_id,deadline,contact_basis)
  select x.portal_id,x.at,x.contact_basis from bolig_private.due_choice_deadline_reminders x
  where not exists(select 1 from bolig_private.choice_deadline_deliveries y where y.portal_id=x.portal_id and y.deadline=x.at)
  order by x.at,x.portal_id limit 40 on conflict(portal_id,deadline) do nothing;

  select d.* into j from bolig_private.choice_deadline_deliveries d
  join bolig_private.due_choice_deadline_reminders x on x.portal_id=d.portal_id and x.at=d.deadline and x.contact_basis=d.contact_basis
  where (d.status='pending' and d.available_at<=now()) or (d.status='sending' and d.reserved_at<now()-interval '5 minutes')
  order by d.deadline,d.id for update of d skip locked limit 1;
  if j.id is null then return null; end if;
  select x.* into due from bolig_private.due_choice_deadline_reminders x
    where x.portal_id=j.portal_id and x.at=j.deadline and x.contact_basis=j.contact_basis;
  if not found then return null; end if;
  update bolig_private.choice_deadline_deliveries d set status='sending',attempt=gen_random_uuid(),reserved_at=now()
    where d.id=j.id returning * into j;
  return jsonb_build_object('id',j.id,'attempt',j.attempt,'kind','choice_deadline',
    'to',coalesce((select test_recipient from bolig_private.confirmation_mail_settings where singleton),due.recipient),
    'name',due.contact_name,'unit',due.number,'project',due.title,'company',due.company,'deadline',j.deadline);
end$$;
revoke all on function bolig_private.reserve_choice_deadline_reminder() from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('public.bolig_confirmation_worker_reserve()'::regprocedure);
  anchor:=$a$ end loop;
 return null;$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing worker reservation boundary'; end if;
  execute replace(body,anchor,$a$ end loop;
 return bolig_private.reserve_choice_deadline_reminder();$a$);

  body:=pg_get_functiondef('public.bolig_confirmation_worker_validate(uuid,uuid)'::regprocedure);
  anchor:=$a$from bolig_private.confirmation_deliveries d where id=p_id),false)$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing worker validation boundary'; end if;
  execute replace(body,anchor,anchor||$a$
   or exists(select 1 from bolig_private.choice_deadline_deliveries d
     join bolig_private.due_choice_deadline_reminders x on x.portal_id=d.portal_id and x.at=d.deadline and x.contact_basis=d.contact_basis
     where d.id=p_id and d.attempt=p_attempt and d.status='sending' and d.reserved_at>now()-interval '5 minutes')$a$);

  body:=pg_get_functiondef('public.bolig_confirmation_worker_finish(uuid,uuid,boolean)'::regprocedure);
  anchor:=$a$return found;$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing worker completion boundary'; end if;
  execute replace(body,anchor,$a$if found then return true; end if;
 update bolig_private.choice_deadline_deliveries d set status=case when p_sent then 'sent' else 'pending' end,
   available_at=now()+interval '5 minutes'
 where d.id=p_id and d.status='sending' and d.attempt=p_attempt;
 return found;$a$);

  body:=pg_get_functiondef('bolig_private.invoke_confirmation_worker()'::regprocedure);
  anchor:=$a$not exists(select 1 from bolig_private.confirmation_deliveries where status in ('pending','sending'))$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing worker schedule boundary'; end if;
  execute replace(body,anchor,$a$(not exists(select 1 from bolig_private.confirmation_deliveries where status in ('pending','sending'))
    and not exists(select 1 from bolig_private.due_choice_deadline_reminders x
      where not exists(select 1 from bolig_private.choice_deadline_deliveries d
        where d.portal_id=x.portal_id and d.deadline=x.at and (d.status='sent' or d.contact_basis<>x.contact_basis
          or (d.status='pending' and d.available_at>now())
          or (d.status='sending' and d.reserved_at>=now()-interval '5 minutes')))))$a$);
end $migration$;
