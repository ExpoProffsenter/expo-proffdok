-- Portal access and the resident's deadline are separate.
create function bolig_private.portal_handover_title(p_title text) returns boolean
language sql immutable set search_path='' as $$
  select coalesce(p_title ~* '^[[:space:]]*(planlagt[[:space:]]+)?overta[kg]else([[:space:][:punct:]]|$)', false)
$$;

create function bolig_private.resident_portal_minimum_expiry(p_root uuid,p_unit uuid) returns timestamptz
language sql stable set search_path='' as $$
  select greatest(
    bolig_private.choice_deadline_at(u.root_id,u.choice_deadline)+interval '1 day',
    ((select max(t.planned_end) from bolig_private.progress_tasks t where t.root_id=u.root_id
      and t.unit_id=u.id and not t.archived and bolig_private.portal_handover_title(t.title))+8)::timestamp at time zone 'Europe/Oslo',
    ((select (s.record->>'date')::date from bolig_private.handover_states s
      where s.root_id=u.root_id and s.scope_id=u.id)+8)::timestamp at time zone 'Europe/Oslo'
  ) from bolig_private.units u where u.id=p_unit and u.root_id=p_root
$$;

create function bolig_private.resident_portal_publish_expiry() returns trigger
language plpgsql set search_path='' as $$
begin
  if not new.revoked and new.token_hash is not null
    and (new.token_hash is distinct from old.token_hash or old.revoked) then
    new.expires_at:=greatest(new.expires_at,old.expires_at,
      bolig_private.resident_portal_minimum_expiry(new.root_id,new.unit_id));
  end if;
  return new;
end
$$;
create trigger bolig_resident_portal_publish_expiry
before update of token_hash on bolig_private.resident_portals
for each row execute function bolig_private.resident_portal_publish_expiry();

create function bolig_private.extend_live_resident_portal(p_root uuid,p_unit uuid) returns void
language sql set search_path='' as $$
  update bolig_private.resident_portals p
  set expires_at=bolig_private.resident_portal_minimum_expiry(p_root,p_unit)
  where p.root_id=p_root and p.unit_id=p_unit and p.token_hash is not null
    and not p.revoked and p.expires_at>statement_timestamp()
    and p.expires_at<bolig_private.resident_portal_minimum_expiry(p_root,p_unit)
$$;

create function bolig_private.refresh_resident_portal_expiry() returns trigger
language plpgsql set search_path='' as $$
begin
  case tg_table_name
    when 'progress_tasks' then
      if not new.archived and bolig_private.portal_handover_title(new.title) then
        perform bolig_private.extend_live_resident_portal(new.root_id,new.unit_id);
      end if;
    when 'handover_states' then
      if new.record is not null then
        perform bolig_private.extend_live_resident_portal(new.root_id,new.scope_id);
      end if;
    when 'units' then
      perform bolig_private.extend_live_resident_portal(new.root_id,new.id);
  end case;
  return new;
end
$$;
create trigger bolig_resident_portal_progress_expiry
after insert or update of planned_end,title,archived,unit_id on bolig_private.progress_tasks
for each row execute function bolig_private.refresh_resident_portal_expiry();
create trigger bolig_resident_portal_handover_expiry
after insert or update of record on bolig_private.handover_states
for each row execute function bolig_private.refresh_resident_portal_expiry();
create trigger bolig_resident_portal_deadline_expiry
after update of choice_deadline on bolig_private.units
for each row when (old.choice_deadline is distinct from new.choice_deadline)
execute function bolig_private.refresh_resident_portal_expiry();

-- Existing live links only. Keep the link hash, expiry of revoked/expired links and all mail settings.
update bolig_private.resident_portals p
set expires_at=bolig_private.resident_portal_minimum_expiry(p.root_id,p.unit_id)
where p.token_hash is not null and not p.revoked and p.expires_at>statement_timestamp()
  and p.expires_at<bolig_private.resident_portal_minimum_expiry(p.root_id,p.unit_id);

create or replace function public.bolig_resident_portal(
  p_company_id uuid,p_root_id uuid,p_unit_id uuid,p_action text default 'get',p_payload jsonb default '{}'
)
returns jsonb language plpgsql security definer set search_path='' as $$
declare state jsonb;
begin
  if p_action='choice_sheet' then
    return bolig_private.resident_choice_sheet(p_company_id,p_root_id,p_unit_id);
  end if;
  state:=bolig_private.resident_portal(p_company_id,p_root_id,p_unit_id,p_action,p_payload);
  if p_action='get' then
    state:=state||jsonb_build_object('new_link_expires_at',
      greatest(statement_timestamp()+interval '30 days',(state#>>'{portal,expires_at}')::timestamptz,
        bolig_private.resident_portal_minimum_expiry(p_root_id,p_unit_id)));
  end if;
  return state;
end
$$;

-- Preserve the existing validated support identity and normal role checks. Reject all support writes before dispatch.
do $migration$
declare source text; block text; revised text;
begin
  source:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  block:=$old$ if employee is null or nullif(current_setting('app.support.session_id',true),'') is not null then
  raise exception 'Logg inn med din egen brukerkonto for å hjelpe en beboer.' using errcode='42501';
 end if;$old$;
  revised:=replace(source,block,$new$ if employee is null then
  raise exception 'Logg inn med din egen brukerkonto for å hjelpe en beboer.' using errcode='42501';
 end if;
 if nullif(current_setting('app.support.session_id',true),'') is not null then
  if p_action is distinct from 'get' then
   raise exception 'Bestillingshjelpen er skrivebeskyttet i supportmodus.' using errcode='42501';
  end if;
  if not exists(select 1 from app_support_private.request_session() s where s.company_id=p_company_id) then
   raise exception 'Supportøkten gjelder et annet firma.' using errcode='42501';
  end if;
 end if;$new$);
  if revised=source then raise exception 'Bolig: fant ikke gjeldende supportsperre'; end if;
  source:=revised;
  revised:=replace(source,$old$return jsonb_build_object('user_id',employee,$old$,$new$return jsonb_build_object('read_only',nullif(current_setting('app.support.session_id',true),'') is not null,'user_id',employee,$new$);
  if revised=source then raise exception 'Bolig: fant ikke svar fra bestillingshjelpen'; end if;
  execute revised;
end
$migration$;

revoke all on function bolig_private.portal_handover_title(text),
  bolig_private.resident_portal_minimum_expiry(uuid,uuid),
  bolig_private.resident_portal_publish_expiry(),
  bolig_private.extend_live_resident_portal(uuid,uuid),
  bolig_private.refresh_resident_portal_expiry()
from public,anon,authenticated,service_role;
