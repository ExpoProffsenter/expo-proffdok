-- A staff confirmation and a resident confirmation share the same locked write path.
-- The two entry points independently authorize either a resident link or an employee account.
create function bolig_private.confirm_resident_order(p bolig_private.resident_portals, payload jsonb, staff_id uuid, staff_name text)
returns jsonb language plpgsql set search_path='' as $$
#variable_conflict use_variable
declare state jsonb;prior bolig_private.resident_receipts%rowtype;
 old_doc bolig_private.commercial_documents%rowtype;doc bolig_private.commercial_documents%rowtype;
 offer jsonb;cv bigint;rid uuid;fp bytea;actor text;name text;deadline timestamptz;manager uuid;c uuid;identity jsonb;v int;
begin
 state:=bolig_private.portal_state(p);
 if state->'direct_confirmation' is distinct from 'true'::jsonb then raise exception 'Bestillingsbekreftelse er ikke aktivert for prosjektet.' using errcode='42501';end if;
 if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>6000 then raise exception 'Ugyldig bekreftelse.' using errcode='22023';end if;
 rid:=(payload->>'request_id')::uuid;name:=trim(payload->>'name');actor:=case when staff_id is null then encode(p.token_hash,'hex') else 'assist/'||staff_id::text end;
 if rid is null then raise exception 'Forsøksreferanse mangler.' using errcode='22023';end if;
 fp:=sha256(convert_to(jsonb_build_array('confirm',payload)::text,'UTF8'));
 select * into prior from bolig_private.resident_receipts where portal_id=p.id and resident_receipts.actor=actor and request_id=rid;
 if found then
  if prior.fingerprint<>fp then raise exception 'Referansen tilhører en annen bekreftelse.' using errcode='PT409';end if;
  return bolig_private.portal_state(p);
 end if;
 if payload->'confirmed' is distinct from 'true'::jsonb or jsonb_typeof(payload->'name') is distinct from 'string'
 or length(name) not between 2 and 120 or length(coalesce(payload->>'body',''))>2000 then
 raise exception 'Oppgi fullt navn og bekreft at varer og pris er kontrollert.' using errcode='22023';end if;
 if (payload->>'menu_version')::bigint is distinct from p.menu_version
 or (payload->>'changes_revision')::bigint is distinct from p.changes_revision then
 raise exception 'Valggrunnlaget er endret. Hent siste status og kontroller på nytt.' using errcode='PT409';end if;
 select * into old_doc from bolig_private.commercial_documents where root_id=p.root_id and unit_id=p.unit_id
 and kind='choice' and token_hash is not null and status in ('accepted','handled') order by accepted_at desc,created_at desc,id desc limit 1;
 if old_doc.id is not null and not coalesce(p.changes_until>clock_timestamp(),false) then
 raise exception 'Bestillingen er bekreftet og låst. Kontakt prosjektleder for å åpne for endringer.' using errcode='PT409';end if;
 select coalesce(p.changes_until,bolig_private.choice_deadline_at(p.root_id,u.choice_deadline)) into deadline
 from bolig_private.units u where u.id=p.unit_id;
 if deadline is not null and clock_timestamp()>=deadline then raise exception 'Bestillingsfristen er utløpt.' using errcode='PT409';end if;
 select coalesce(max(revision),0) into cv from bolig_private.choice_versions where root_id=p.root_id and unit_id=p.unit_id;
 if cv is distinct from coalesce(p.changes_basis,p.source_revision) then
 raise exception 'Boligens grunnlag er endret. Prosjektleder må klargjøre valgene på nytt.' using errcode='PT409';end if;
 if p.combine_base_id is not null then offer:=bolig_private.portal_combine(p.published_offers,p.combine_base_id,payload->'offer_ids');
 else
  if payload ? 'offer_ids' then raise exception 'Velg ett publisert pakkealternativ.' using errcode='22023';end if;
  select o into offer from jsonb_array_elements(p.published_offers) o where o->>'id'=payload->>'offer_id';
 end if;
 if offer is null then raise exception 'Velg en publisert pakke.' using errcode='22023';end if;
 -- Only an active, explicitly assigned project leader receives the internal receipt.
 manager:=bolig_private.dialogue_manager(p.root_id);
 select r.company_id into c from bolig_private.roots r where r.id=p.root_id;
 if manager is null or not bolig_private.dialogue_manager_active(c,manager) then
 raise exception 'Prosjektet mangler en aktiv prosjektleder for bestillingsbekreftelsen. Kontakt prosjektleder.' using errcode='PT409';end if;
 if (select count(*) from bolig_private.commercial_documents where root_id=p.root_id and unit_id=p.unit_id)>=200 then raise exception 'Boligen har nådd grensen på 200 avtaleutgaver.' using errcode='22023';end if;
 identity:=state->'identity';
 if staff_id is not null and (payload->'resident_consented' is distinct from 'true'::jsonb or length(coalesce(staff_name,'')) not between 2 and 120) then
  raise exception 'Beboeren må bekrefte samtykke, og den ansattes navn må oppgis.' using errcode='22023';
 end if;

 select 1+count(*) into v from bolig_private.commercial_documents x where x.root_id=p.root_id and x.unit_id=p.unit_id and x.snapshot->>'source'='resident';
 -- Preserve old accepted rows, timestamps and decisions. Current selection is a new immutable version.
 insert into bolig_private.commercial_documents(root_id,unit_id,group_id,version,kind,status,snapshot,created_by,approved_at,accepted_at,accepted_name,decision_request_id,token_hash,expires_at)
 values(p.root_id,p.unit_id,gen_random_uuid(),v,'choice','accepted',jsonb_build_object(
 'source','resident','identity',identity,'goods',bolig_private.portal_goods(offer->'snapshot'->'goods'),
 'before_goods',coalesce(old_doc.snapshot->'goods','[]'::jsonb),'reason',coalesce(payload->>'body',''),
 'choice_revision',cv+1,'total_cents',offer->'snapshot'->'total_cents','delta_cents',
 (offer->'snapshot'->>'total_cents')::bigint-coalesce((old_doc.snapshot->>'total_cents')::bigint,0),
 'base_included',true,'price_details',bolig_private.portal_offer(offer)->'price_details',
 'selected_offer_ids',case when p.combine_base_id is null then jsonb_build_array(offer->'id') else payload->'offer_ids' end,
 'previous_document_id',old_doc.id,'requires_supplier_followup',exists(select 1 from bolig_private.purchase_orders where root_id=p.root_id and unit_id=p.unit_id and status<>'cancelled'))
 || case when staff_id is null then '{}'::jsonb else jsonb_build_object('assisted_confirmation',jsonb_build_object('staff_name',staff_name,'resident_consented',true)) end,
 coalesce(staff_id,manager),clock_timestamp(),clock_timestamp(),name,rid,sha256(convert_to(gen_random_uuid()::text||gen_random_uuid()::text,'UTF8')),p.expires_at) returning * into doc; insert into bolig_private.choice_versions(root_id,unit_id,revision,snapshot,created_by)
 values(p.root_id,p.unit_id,cv+1,offer->'snapshot',coalesce(staff_id,manager));
 update bolig_private.commercial_documents set status='superseded',revision=revision+1 where root_id=p.root_id and unit_id=p.unit_id
 and kind='choice' and status in ('draft','approved','published');
 update bolig_private.resident_events set status='reviewed',review_note='Beboeren har bekreftet en bestilling. Det tidligere innsendte ønsket beholdes i historikken.'
 where portal_id=p.id and contact_basis=p.contact_basis and kind='request' and status='pending';
 insert into bolig_private.confirmation_deliveries(document_id,portal_id,kind,recipient,contact_basis)
 select doc.id,p.id,'resident',u.contact_email,p.contact_basis from bolig_private.units u where u.id=p.unit_id;
 insert into bolig_private.confirmation_deliveries(document_id,portal_id,kind,recipient,manager_id,contact_basis)
 select doc.id,p.id,'manager',pr.email,manager,p.contact_basis from public.profiles pr where pr.id=manager;
 update bolig_private.resident_portals set changes_until=null,changes_basis=null,changes_revision=changes_revision+1,revision=revision+1 where id=p.id returning * into p;
 insert into bolig_private.resident_receipts values(p.id,actor,rid,fp,jsonb_build_object('document_id',doc.id));
 insert into bolig_private.audit(company_id,root_id,actor_id,action,entity_id,revision)
 values(c,p.root_id,coalesce(staff_id,manager),case when staff_id is null then 'resident_confirm' else 'resident_assisted_confirm' end,doc.id,doc.revision);
 return bolig_private.portal_state(p);
end$$;
revoke all on function bolig_private.confirm_resident_order(bolig_private.resident_portals,jsonb,uuid,text) from public,anon,authenticated,service_role;

create or replace function bolig_resident_private.portal(token text,action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare state jsonb;p bolig_private.resident_portals%rowtype;
begin
 state:=bolig_resident_private.portal_before_direct_confirmation(token,'get','{}');
 if action='request' and state->'direct_confirmation'='true'::jsonb then
  raise exception 'Se gjennom varer og pris og bruk Bekreft bestilling.' using errcode='PT409';
 end if;
 if action is distinct from 'confirm' then return bolig_resident_private.portal_before_direct_confirmation(token,action,payload);end if;
 select * into strict p from bolig_private.resident_portals where id=(state->>'id')::uuid for update;
 return bolig_private.confirm_resident_order(p,payload,null,null);
end$$;

create function public.bolig_assisted_resident_order(p_company_id uuid,p_root_id uuid,p_unit_id uuid,
 p_action text default 'get',p_payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare ctx jsonb;portal bolig_private.resident_portals%rowtype;state jsonb;employee uuid:=auth.uid();employee_name text;
begin
 if employee is null or nullif(current_setting('app.support.session_id',true),'') is not null then
  raise exception 'Logg inn med din egen brukerkonto for å hjelpe en beboer.' using errcode='42501';
 end if;
 if p_action is null or p_action not in ('get','confirm') then raise exception 'Ugyldig handling.' using errcode='22023';end if;
 ctx:=bolig_private.commerce_read_context(p_company_id,p_root_id);
 if not (coalesce((ctx->>'enabled')::boolean,false) and ctx->>'role'='manager')
 and not bolig_private.commerce_collaborator(p_company_id,p_root_id,'publish_shop') then
  raise exception 'Du har ikke tilgang til å hjelpe beboere på dette prosjektet.' using errcode='42501';
 end if;
 perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||p_root_id::text,0));
 if not exists(select 1 from bolig_private.roots r where r.id=p_root_id and r.company_id=p_company_id and not r.archived)
 then raise exception 'Prosjektet er ikke tilgjengelig.' using errcode='42501';end if;
 select * into portal from bolig_private.resident_portals where root_id=p_root_id and unit_id=p_unit_id for update;
 if portal.id is null or portal.token_hash is null or not coalesce(bolig_private.shop_portal_live(portal),false)
 or not bolig_private.direct_confirmation_enabled(p_root_id) then
  raise exception 'Beboerportalen med bestilling må være aktivert for denne boligen.' using errcode='42501';
 end if;
 select left(coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'),''),nullif(trim(u.raw_user_meta_data->>'name'),'')),120)
 into employee_name from auth.users u where u.id=employee;
 state:=case when p_action='confirm' then bolig_private.confirm_resident_order(portal,p_payload,employee,
   coalesce(employee_name,trim(p_payload->>'staff_name'))) else bolig_private.portal_state(portal) end;
 return jsonb_build_object('user_id',employee,'company_id',p_company_id,'root_id',p_root_id,'unit_id',p_unit_id,'employee_name',employee_name,
  'portal',state-'agreements'-'documents'-'events'-'confirmation_mail'||jsonb_build_object('agreements','[]'::jsonb,'documents','[]'::jsonb,'events','[]'::jsonb));
end$$;
revoke all on function public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.bolig_assisted_resident_order(uuid,uuid,uuid,text,jsonb) to authenticated;

notify pgrst,'reload schema';
