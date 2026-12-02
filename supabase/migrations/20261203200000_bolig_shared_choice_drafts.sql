-- Store selections only. A saved selection cannot create a confirmation or dispatch mail.
alter table bolig_private.resident_portals add column shared_choice_draft jsonb;

create function bolig_private.resident_choice_draft(p bolig_private.resident_portals)
returns jsonb language sql stable set search_path='' as $$
  select case when p.shared_choice_draft->'changes_revision'=to_jsonb(p.changes_revision)
    and p.shared_choice_draft->>'contact_basis'=p.contact_basis
    and exists(select 1 from bolig_private.units u where u.id=p.unit_id
      and p.contact_basis=md5(jsonb_build_array(u.contact_name,u.contact_email)::text))
    then jsonb_build_object(
      'revision',p.shared_choice_draft->'revision',
      'menu_changed',p.shared_choice_draft->'menu_version' is distinct from to_jsonb(p.menu_version),
      'offer_ids',(select coalesce(jsonb_agg(id order by n),'[]')
        from jsonb_array_elements(p.shared_choice_draft->'offer_ids') with ordinality ids(id,n)
        where exists(select 1 from jsonb_array_elements(p.published_offers) offer where offer->'id'=id)))
    end
$$;
revoke all on function bolig_private.resident_choice_draft(bolig_private.resident_portals) from public,anon,authenticated,service_role;

create function bolig_private.save_resident_choice_draft(p bolig_private.resident_portals, payload jsonb)
returns bolig_private.resident_portals language plpgsql set search_path='' as $$
declare state jsonb; before_draft jsonb; next_draft jsonb; revision uuid; ids jsonb;
begin
  state:=bolig_private.portal_state(p);
  if p.combine_base_id is null or state->'direct_confirmation' is distinct from 'true'::jsonb
     or coalesce((state->>'choice_locked')::boolean,true) or coalesce((state->>'choices_closed')::boolean,true) then
    raise exception 'Valgene kan bare lagres når bestillingen er åpen.' using errcode='PT409';
  end if;
  ids:=payload->'offer_ids';
  revision:=(payload->>'request_id')::uuid;
  if revision is null or octet_length(payload::text)>7000 or jsonb_typeof(ids) is distinct from 'array' then
    raise exception 'Ugyldige valg.' using errcode='22023';
  end if;
  if jsonb_array_length(ids)>150 or jsonb_array_length(ids)<>(select count(distinct id) from jsonb_array_elements(ids) id)
     or exists(select 1 from jsonb_array_elements(ids) id where id=to_jsonb(p.combine_base_id)
       or not exists(select 1 from jsonb_array_elements(p.published_offers) o where o->'id'=id)) then
    raise exception 'Kontroller at valgene fortsatt er tilgjengelige.' using errcode='22023';
  end if;
  if (payload->>'menu_version')::bigint is distinct from p.menu_version
     or (payload->>'changes_revision')::bigint is distinct from p.changes_revision then
    raise exception 'Valgmenyen er endret. Hent siste status og kontroller valgene.' using errcode='PT409';
  end if;
  next_draft:=jsonb_build_object('revision',revision,'offer_ids',ids,'menu_version',p.menu_version,
    'changes_revision',p.changes_revision,'contact_basis',p.contact_basis);
  before_draft:=bolig_private.resident_choice_draft(p);
  if before_draft->>'revision'=revision::text then
    if p.shared_choice_draft=next_draft then return p; end if;
    raise exception 'Lagringen er allerede registrert med andre valg.' using errcode='PT409';
  end if;
  if before_draft->>'revision' is distinct from payload->>'draft_revision' then
    raise exception 'Valgene er lagret fra en annen enhet. Hent lagrede valg før du fortsetter.' using errcode='PT409';
  end if;
  update bolig_private.resident_portals set shared_choice_draft=next_draft where id=p.id returning * into p;
  return p;
end$$;
revoke all on function bolig_private.save_resident_choice_draft(bolig_private.resident_portals,jsonb) from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.portal_state(bolig_private.resident_portals)'::regprocedure);
  anchor:=$a$'direct_confirmation',bolig_private.direct_confirmation_enabled(p.root_id)$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing resident state anchor'; end if;
  execute replace(body,anchor,$a$'choice_draft_enabled',p.combine_base_id is not null and bolig_private.direct_confirmation_enabled(p.root_id),
   'choice_draft',bolig_private.resident_choice_draft(p),$a$||anchor);

  body:=pg_get_functiondef('bolig_resident_private.portal(text,text,jsonb)'::regprocedure);
  anchor:=$a$if action is distinct from 'confirm' then return bolig_resident_private.portal_before_direct_confirmation(token,action,payload);end if;$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing resident authorization anchor'; end if;
  body:=replace(body,anchor,$a$if action not in ('confirm','save_choice_draft') or action is null then return bolig_resident_private.portal_before_direct_confirmation(token,action,payload);end if;$a$);
  anchor:=$a$return bolig_private.confirm_resident_order(p,payload,null,null);$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing resident order anchor'; end if;
  execute replace(body,anchor,$a$if action='save_choice_draft' then
   return bolig_private.portal_state(bolig_private.save_resident_choice_draft(p,payload));
 end if;
 $a$||anchor);

  body:=pg_get_functiondef('public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb)'::regprocedure);
  anchor:=$a$p_action not in ('get','confirm','yacht_price','add_shop_choice')$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assisted action gate'; end if;
  body:=replace(body,anchor,$a$p_action not in ('get','confirm','yacht_price','add_shop_choice','save_choice_draft')$a$);
  anchor:=$a$state:=case when p_action='confirm'$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing assisted authorization anchor'; end if;
  execute replace(body,anchor,$a$if p_action='save_choice_draft' then
   portal:=bolig_private.save_resident_choice_draft(portal,p_payload);
 end if;
 $a$||anchor);

  body:=pg_get_functiondef('bolig_private.confirm_resident_order(bolig_private.resident_portals,jsonb,uuid,text)'::regprocedure);
  anchor:=$a$if payload->'confirmed' is distinct from 'true'::jsonb$a$;
  if strpos(body,anchor)=0 then raise exception 'Missing confirmation replay boundary'; end if;
  execute replace(body,anchor,$a$if payload ? 'draft_revision' and (bolig_private.resident_choice_draft(p)->>'revision') is distinct from payload->>'draft_revision' then
   raise exception 'En annen enhet har lagret nye valg. Hent siste status før du bekrefter.' using errcode='PT409';
 end if;
 $a$||anchor);
end $migration$;
