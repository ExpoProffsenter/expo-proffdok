-- Set app.hansgrohe_target_root after BEGIN. Review the result before committing.
-- ROLLBACK is intentional. Switch to COMMIT for an approved catalog update only.
begin;
do $hansgrohe$
declare
  project bolig_private.roots;
  manager uuid;
  sandbox boolean;
  previous_scope public.user_active_company_scope;
  state jsonb;
  product jsonb;
  payload jsonb;
  before_options text;
  after_options text;
  before_audience jsonb;
  products constant jsonb := $products$[
    {
      "sku": "4244212",
      "name": "Hansgrohe Ecostat 1001 CL dusjtermostat – krom",
      "price_cents": 319000,
      "product_url": "https://www.hansgrohe.no/articledetail-ecostat-1001-cl-dusjtermostat-uten-rosetter-og-kupplinger-13213000",
      "image_url": "https://assets.hansgrohe.com/mam/celum/celum_assets/154__hpa01896_tif.png?format=HBW2",
      "fdv_url": "https://mestergruppen.azureedge.net/mestergruppenproducts/500000012/nobb-897025ba-f173-433d-8370-dc1556524662.pdf",
      "description": "Hansgrohe artikkel 13213000. Dusjtermostat uten rosetter og kuplinger."
    },
    {
      "sku": "4245153",
      "name": "Hansgrohe Croma Select E Vario dusjsett 65 cm – hvit/krom",
      "price_cents": 209000,
      "product_url": "https://www.hansgrohe.com/articledetail-croma-select-e-shower-set-110-vario-with-shower-bar-65-cm-26582400",
      "image_url": "https://assets.hansgrohe.com/mam/celum/celum_assets/154__hpa01525_TIF.png?format=HBW2",
      "fdv_url": "https://mestergruppen.azureedge.net/mestergruppenproducts/500028097/nobb-e120ae92-c0e8-4a14-83c5-9ad284fdd44f.pdf",
      "description": "Hansgrohe artikkel 26582400. Hånddusj, dusjstang, glider og dusjslange."
    }
  ]$products$::jsonb;
begin
  select * into strict project from bolig_private.roots
  where id=nullif(current_setting('app.hansgrohe_target_root',true),'')::uuid and not archived for share;
  sandbox := project.id='84ba0daa-650e-425f-b074-092b3a987272' and project.title='TEST – Aamodthagen · Granåsvegen 14';
  if not sandbox and (project.id<>'75db29b1-db64-4b88-89f7-348a08da02f8' or project.title<>'Aamodthagen boligsameie') then
    raise exception 'Unexpected project for the Hansgrohe options';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bolig-catalog:'||project.id::text,0));
  select to_jsonb(c) into strict before_audience from bolig_private.choice_packages c where c.root_id=project.id;
  select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into before_options
  from bolig_private.options o where o.root_id=project.id and o.sku not in ('4244212','4245153');
  if exists(select 1 from bolig_private.options o where o.root_id=project.id and o.sku in ('4244212','4245153')) then
    raise exception 'Hansgrohe article already exists. Review the current catalog.';
  end if;

  manager := bolig_private.dialogue_manager(project.id);
  if manager is null then raise exception 'Missing project manager'; end if;
  if sandbox then
    select * into previous_scope from public.user_active_company_scope where user_id=manager for update;
    insert into public.user_active_company_scope(user_id,company_id,selected_at)
    values(manager,project.company_id,now()) on conflict(user_id) do update set company_id=excluded.company_id;
  end if;
  perform set_config('request.jwt.claim.sub',manager::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',manager,'role','authenticated','aud','authenticated')::text,true);
  set local role authenticated;
  state := public.bolig_catalog(project.company_id,project.id,'state');
  if state#>>'{context,role}' is distinct from 'manager' or state->>'root_id' is distinct from project.id::text then
    raise exception 'Wrong project scope';
  end if;
  for product in select value from jsonb_array_elements(products) loop
    payload := product - 'description' || jsonb_build_object(
      'quantity',1,'unit','stk','replace_key','','deduct_base',false,
      'sections',jsonb_build_array(jsonb_build_object('id','expo-dusj','name','Expo / Dusj','description',product->>'description')),
      'lines',jsonb_build_array(jsonb_build_object('key','hansgrohe-'||(product->>'sku'),'section_id','expo-dusj',
          'sku',product->>'sku','name',product->>'name','quantity',1,'unit','stk',
          'image_url',product->>'image_url','fdv_url',product->>'fdv_url','product_url',product->>'product_url'))
    );
    state := public.bolig_catalog(project.company_id,project.id,'option',(state->>'revision')::bigint,payload);
  end loop;
  reset role;
  if sandbox then
    if previous_scope.user_id is null then
      delete from public.user_active_company_scope where user_id=manager;
    else
      update public.user_active_company_scope as a
      set company_id=previous_scope.company_id,selected_at=previous_scope.selected_at where a.user_id=manager;
    end if;
  end if;

  select md5(jsonb_agg(to_jsonb(o) order by o.id)::text) into after_options
  from bolig_private.options o where o.root_id=project.id and o.sku not in ('4244212','4245153');
  if after_options is distinct from before_options
    or (select to_jsonb(c) from bolig_private.choice_packages c where c.root_id=project.id) is distinct from before_audience
    or exists (
      select 1 from jsonb_array_elements(products) p
      where (select count(*) from bolig_private.options o where o.root_id=project.id
        and o.sku=p->>'sku' and not o.archived and o.quantity=1
        and o.price_cents=(p->>'price_cents')::bigint and o.replace_key='' and not o.deduct_base
        and o.sections#>>'{0,name}'='Expo / Dusj'
        and o.lines#>>'{0,product_url}'=p->>'product_url'
        and o.lines#>>'{0,image_url}'=p->>'image_url' and o.lines#>>'{0,fdv_url}'=p->>'fdv_url') <> 1
    ) then
    raise exception 'Failed to verify the two new options and existing catalog';
  end if;
end $hansgrohe$;
rollback;
