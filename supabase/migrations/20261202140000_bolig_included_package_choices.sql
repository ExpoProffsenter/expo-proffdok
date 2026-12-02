-- A configurable choice belongs to a single standard line and carries no price.
-- Freeze its variants with the resident menu so existing choice IDs, retries and
-- fulfillment can use the same machinery as other replacements.
create function bolig_private.included_line_choices(choices jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare item jsonb; label text; result jsonb:='[]';
begin
 if choices is null then return result; end if;
 if jsonb_typeof(choices) is distinct from 'array' or jsonb_array_length(choices)>20 then
  raise exception 'Bruk inntil 20 inkluderte alternativer på en varelinje.' using errcode='22023';
 end if;
 for item in select value from jsonb_array_elements(choices) loop
  label:=btrim(item#>>'{}');
  if jsonb_typeof(item) is distinct from 'string' or length(label) not between 1 and 160 or result ? label then
   raise exception 'Gi hvert grunnpakkealternativ et unikt navn på inntil 160 tegn.' using errcode='22023';
  end if;
  result:=result||jsonb_build_array(label);
 end loop;
 return result;
end$$;
revoke all on function bolig_private.included_line_choices(jsonb) from public,anon,authenticated,service_role;

create function bolig_private.included_package_offers(base jsonb, common_part jsonb, cv bigint) returns jsonb
language plpgsql volatile set search_path='' as $$
declare line jsonb; label text; oid uuid; option_line jsonb; candidate jsonb; parts jsonb; result jsonb:='[]';
begin
 for line in select value from jsonb_array_elements(common_part#>'{package,lines}') loop
  for label in select value from jsonb_array_elements_text(coalesce(line->'included_choices','[]')) loop
   if jsonb_array_length(result)>=30 then
    raise exception 'En grunnpakke kan ha inntil 30 inkluderte alternativer totalt.' using errcode='22023';
   end if;
   oid:=gen_random_uuid();
   option_line:=(line-'credit_cents'-'included_choices')||jsonb_build_object(
    'key','legacy','name',label,'sku','','image_url','','product_url','','fdv_url','');
   select jsonb_agg(case when part->>'scope_id'='common' then part||jsonb_build_object(
    'options',jsonb_build_array(jsonb_build_object('id',oid,'name',label,'replace_key',line->>'key',
      'price_cents',0,'deduction_cents',0,'net_cents',0,'included_choice',true,'lines',jsonb_build_array(option_line))))
    else part end order by n) into parts
   from jsonb_array_elements(base->'components') with ordinality x(part,n);
   candidate:=bolig_private.portal_frozen_selection(base,jsonb_build_array(base||jsonb_build_object('components',parts)));
   result:=result||jsonb_build_array(jsonb_build_object(
    'id',oid,'title',label,'source_revision',cv,'snapshot',candidate,'included_choice_key','common/'||(line->>'key')));
  end loop;
 end loop;
 return result;
end$$;
revoke all on function bolig_private.included_package_offers(jsonb,jsonb,bigint) from public,anon,authenticated,service_role;

create function bolig_private.portal_order_combination(offers jsonb, base_id uuid, ids jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare selected jsonb;
begin
 selected:=bolig_private.portal_combine(offers,base_id,ids);
 if exists (
  select 1 from jsonb_array_elements(offers) o
  where o ? 'included_choice_key' and not exists (
   select 1 from jsonb_array_elements(selected#>'{snapshot,options}') chosen
   where (chosen->>'scope_id')||'/'||(chosen->>'replace_key')=o->>'included_choice_key'
  )
 ) then
  raise exception 'Velg et alternativ for hver valgbare vare i grunnpakken.' using errcode='22023';
 end if;
 return selected;
end$$;
revoke all on function bolig_private.portal_order_combination(jsonb,uuid,jsonb) from public,anon,authenticated,service_role;

do $migration$
declare body text; anchor text; routine regprocedure;
begin
 body:=pg_get_functiondef('bolig_private.catalog_content(jsonb,boolean)'::regprocedure);
 anchor:=$a$'section_id',sid,'section_name',coalesce(section_name,'')))$a$;
 if position(anchor in body)=0 then raise exception 'Missing catalog line normalization';end if;
 body:=replace(body,anchor,$a$'section_id',sid,'section_name',coalesce(section_name,''))||
  case when base and l ? 'included_choices' then jsonb_build_object('included_choices',bolig_private.included_line_choices(l->'included_choices')) else '{}'::jsonb end)$a$);
 execute body;

 body:=pg_get_functiondef('bolig_private.catalog_legacy(uuid,uuid,text,bigint,jsonb)'::regprocedure);
 -- Keep the shape of existing lines that have no included choices.
 anchor:=$a$'section_name',coalesce(x->>'section_name',''))$a$;
 if position(anchor in body)=0 then raise exception 'Missing package line output';end if;
 body:=replace(body,anchor,anchor||$a$||case when x ? 'included_choices' then jsonb_build_object('included_choices',bolig_private.included_line_choices(x->'included_choices')) else '{}'::jsonb end$a$);
 execute body;

 body:=pg_get_functiondef('bolig_private.distributed_portal_menu(uuid,uuid,uuid,uuid,bigint)'::regprocedure);
 anchor:='  for option_row in';
 if position(anchor in body)=0 then raise exception 'Missing distributed menu loop';end if;
 body:=replace(body,anchor,$a$  if shared then menu:=menu||bolig_private.included_package_offers(base,common_part,choice_revision); end if;
$a$||anchor);
 execute body;

 body:=pg_get_functiondef('bolig_private.portal_offer(jsonb)'::regprocedure);
 anchor:=$a$'replace_key',v->>'replace_key'))$a$;
 if position(anchor in body)=0 then raise exception 'Missing public replacement metadata';end if;
 body:=replace(body,anchor,$a$'replace_key',v->>'replace_key')||
  case when v->'included_choice'='true'::jsonb then '{"included_choice":true}'::jsonb else '{}'::jsonb end)$a$);
 anchor:=$a$from jsonb_array_elements(coalesce(o->'snapshot'->'options','[]')) v))$a$;
 if position(anchor in body)=0 then raise exception 'Missing public offer metadata';end if;
 body:=replace(body,anchor,anchor||$a$||case when o ? 'included_choice_key' then jsonb_build_object('included_choice_key',o->'included_choice_key') else '{}'::jsonb end$a$);
 execute body;

 body:=pg_get_functiondef('bolig_private.portal_combine(jsonb,uuid,jsonb)'::regprocedure);
 anchor:=$a$then 120 else 12 end$a$;
 if position(anchor in body)=0 then raise exception 'Missing shared package selection limit';end if;
 body:=replace(body,anchor,$a$then 120+(select count(distinct entry->>'included_choice_key') from jsonb_array_elements(offers) entry where entry ? 'included_choice_key') else 12 end$a$);
 anchor:=$a$names:=array_append(names,o->>'title');$a$;
 if position(anchor in body)=0 then raise exception 'Missing combination title';end if;
 body:=replace(body,anchor,$a$if not (o ? 'included_choice_key') then names:=array_append(names,o->>'title'); end if;$a$);
 execute body;

 foreach routine in array array[
  'bolig_private.confirm_resident_order(bolig_private.resident_portals,jsonb,uuid,text)'::regprocedure,
  'bolig_resident_private.portal_before_direct_confirmation(text,text,jsonb)'::regprocedure
 ] loop
  body:=pg_get_functiondef(routine);
  anchor:=$a$bolig_private.portal_combine(p.published_offers,p.combine_base_id,payload->'offer_ids')$a$;
  if position(anchor in body)=0 then raise exception 'Missing resident order combination in %', routine;end if;
  execute replace(body,anchor,replace(anchor,'portal_combine','portal_order_combination'));
 end loop;
end
$migration$;
