-- Share the same handover date between access expiry and the manager's preview.
create function bolig_private.resident_portal_handover_date(p_root uuid,p_unit uuid) returns date
language sql stable set search_path='' as $$
  select greatest(
    (select max(t.planned_end) from bolig_private.progress_tasks t where t.root_id=p_root
      and t.unit_id=p_unit and not t.archived and bolig_private.portal_handover_title(t.title)),
    (select (s.record->>'date')::date from bolig_private.handover_states s
      where s.root_id=p_root and s.scope_id=p_unit)
  )
$$;

create or replace function bolig_private.resident_portal_minimum_expiry(p_root uuid,p_unit uuid) returns timestamptz
language sql stable set search_path='' as $$
  select greatest(
    bolig_private.choice_deadline_at(u.root_id,u.choice_deadline)+interval '1 day',
    (bolig_private.resident_portal_handover_date(u.root_id,u.id)+8)::timestamp at time zone 'Europe/Oslo'
  ) from bolig_private.units u where u.id=p_unit and u.root_id=p_root
$$;

create function bolig_private.resident_portal_new_expiry(p_root uuid,p_unit uuid,p_previous timestamptz) returns timestamptz
language sql stable set search_path='' as $$
  select greatest(
    statement_timestamp()+case when bolig_private.resident_portal_handover_date(p_root,p_unit) is null
      then interval '90 days' else interval '30 days' end,
    p_previous,bolig_private.resident_portal_minimum_expiry(p_root,p_unit)
  )
$$;

create or replace function bolig_private.resident_portal_publish_expiry() returns trigger
language plpgsql set search_path='' as $$
begin
  if not new.revoked and new.token_hash is not null
    and (new.token_hash is distinct from old.token_hash or old.revoked) then
    new.expires_at:=greatest(new.expires_at,
      bolig_private.resident_portal_new_expiry(new.root_id,new.unit_id,old.expires_at));
  end if;
  return new;
end
$$;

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
    state:=state||jsonb_build_object(
      'new_link_expires_at',bolig_private.resident_portal_new_expiry(
        p_root_id,p_unit_id,(state#>>'{portal,expires_at}')::timestamptz),
      'link_handover_date',bolig_private.resident_portal_handover_date(p_root_id,p_unit_id)
    );
  end if;
  return state;
end
$$;

revoke all on function bolig_private.resident_portal_handover_date(uuid,uuid),
  bolig_private.resident_portal_new_expiry(uuid,uuid,timestamptz)
from public,anon,authenticated,service_role;
