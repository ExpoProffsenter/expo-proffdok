-- Set app.yacht_target_root inside this transaction to the checked Aamodthagen root.
-- The last statement intentionally rolls back. Use COMMIT only for the approved release.
begin;
do $yacht$
declare
 r bolig_private.roots; actor_id uuid; state jsonb; item jsonb; wanted jsonb; payload jsonb; credit_status jsonb;
 surface text; area integer; key_name text; before_other text; after_other text;
 rows jsonb:=$data$[["91601",76410,"FlisLab Yacht Anthracite 30 × 30"],["91600",224100,"FlisLab Yacht Anthracite 5 × 5 mosaikk"],["91603",71910,"FlisLab Yacht Anthracite 60 × 60"],["91581",76410,"FlisLab Yacht Ash 30 × 30"],["91580",224100,"FlisLab Yacht Ash 5 × 5 mosaikk"],["91583",71910,"FlisLab Yacht Ash 60 × 60"],["91591",76410,"FlisLab Yacht Gray 30 × 30"],["91590",224100,"FlisLab Yacht Gray 5 × 5 mosaikk"],["91593",71910,"FlisLab Yacht Gray 60 × 60"],["91561",76410,"FlisLab Yacht Ivory 30 × 30"],["91560",224100,"FlisLab Yacht Ivory 5 × 5 mosaikk"],["91563",71910,"FlisLab Yacht Ivory 60 × 60"],["91571",76410,"FlisLab Yacht Sand 30 × 30"],["91570",224100,"FlisLab Yacht Sand 5 × 5 mosaikk"],["91573",71910,"FlisLab Yacht Sand 60 × 60"]]$data$::jsonb;
begin
 select * into strict r from bolig_private.roots where id=nullif(current_setting('app.yacht_target_root',true),'')::uuid and not archived;
 perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||r.id::text,0));
 select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into before_other from bolig_private.options o where o.root_id=r.id and o.name not like 'FlisLab Yacht %';
 select jsonb_object_agg(l->>'key',l->'credit_cents') into credit_status from bolig_private.packages p cross join lateral jsonb_array_elements(p.lines) l where p.root_id=r.id and not p.archived and l->>'key' in ('grunn-10','grunn-11');
 if credit_status is distinct from '{"grunn-10":225000,"grunn-11":43500}'::jsonb then raise exception 'Wrong base credits'; end if;
 if (select count(*) from bolig_private.options o where o.root_id=r.id and not o.archived and o.name like 'FlisLab Yacht %') <> 15 then raise exception 'Wrong number of existing Yacht options';end if;
 actor_id:=bolig_private.dialogue_manager(r.id);
 perform set_config('request.jwt.claim.sub',actor_id::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',actor_id,'role','authenticated','aud','authenticated')::text,true);
 execute 'set local role authenticated';
 state:=public.bolig_catalog(r.company_id,r.id,'state');
 if state#>>'{context,role}' is distinct from 'manager' or state->>'root_id' is distinct from r.id::text then raise exception 'Wrong project scope';end if;
 for wanted in select value from jsonb_array_elements(rows) loop
  select o into strict item from jsonb_array_elements(state->'options') o where o->>'sku'=wanted->>0 and o->>'archived'='false' and o->>'name'=wanted->>2;
  if (item->>'price_cents')::bigint is distinct from (case when current_setting('app.yacht_source_list_prices',true)='true' then ((wanted->>1)::bigint * 10) / 9 else (wanted->>1)::bigint end) or item->>'unit'<>'m²' or (item->>'quantity')::numeric<>1 or jsonb_array_length(item->'sections')<>1 or jsonb_array_length(item->'lines')<>1 or coalesce(item->>'replace_key','')<>'' or item->'deduct_base' is distinct from 'false'::jsonb then raise exception 'Yacht source changed: %',wanted->>0;end if;
  foreach surface in array array['vegg','gulv'] loop
   area:=case surface when 'vegg' then 15 else 3 end;
   key_name:=case surface when 'vegg' then 'grunn-10' else 'grunn-11' end;
   payload:=jsonb_set(jsonb_set(jsonb_set(item,'{sections,0,name}','"Expo / Fliser"'),'{lines,0,quantity}',to_jsonb(area)),'{lines,0,name}',to_jsonb((item#>>'{lines,0,name}')||' – '||surface))||jsonb_build_object(
    'name',(item->>'name')||' – '||surface,'quantity',area,'price_cents',((area*(wanted->>1)::bigint+99)/100)*100,'replace_key',key_name,'deduct_base',true);
   if surface='gulv' then payload:=payload-'id';end if;
   state:=public.bolig_catalog(r.company_id,r.id,'option',(state->>'revision')::bigint,payload);
  end loop;
 end loop;
 execute 'reset role';
 select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into after_other from bolig_private.options o where o.root_id=r.id and o.name not like 'FlisLab Yacht %';
 if after_other is distinct from before_other or exists(
  select 1 from jsonb_array_elements(rows) a cross join (values ('vegg','grunn-10',15),('gulv','grunn-11',3)) targets(name,base_key,area_m2)
  where (select count(*) from bolig_private.options o where o.root_id=r.id and not o.archived and o.sku=a->>0 and o.name=(a->>2)||' – '||targets.name and o.replace_key=targets.base_key and o.deduct_base and o.price_cents=((targets.area_m2*(a->>1)::bigint+99)/100)*100 and o.quantity=targets.area_m2 and o.sections#>>'{0,name}'='Expo / Fliser') <> 1
 ) then raise exception 'Yacht variant verification failed';end if;
end $yacht$;
select count(*) as yacht_variants, count(*) filter (where o.replace_key='grunn-10') as wall, count(*) filter (where o.replace_key='grunn-11') as floor from bolig_private.options o where o.root_id=nullif(current_setting('app.yacht_target_root',true),'')::uuid and not o.archived and o.name like 'FlisLab Yacht %';
rollback;
