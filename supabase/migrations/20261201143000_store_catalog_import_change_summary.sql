-- Keep the original active values for rows overwritten by a failed/restarted import.
-- Only a fingerprint is kept. Price dates and FDV edited outside Cordel are excluded.
alter table public.internal_store_catalog_items
  add column if not exists cordel_baseline_import_id uuid,
  add column if not exists cordel_baseline_hash text,
  add column if not exists cordel_change_kind smallint;

create or replace function public.internal_store_catalog_cordel_hash(
  p_supplier text, p_sku text, p_description text, p_gtin text, p_group text,
  p_list numeric, p_discount numeric, p_net numeric, p_markup numeric, p_margin numeric,
  p_sale_ex numeric, p_sale_incl numeric, p_flag1 boolean, p_flag2 boolean, p_flag4 boolean, p_urls jsonb
)
returns text language sql stable
set search_path = ''
as $$
  select md5(jsonb_build_array(
    p_supplier, p_sku, p_description, nullif(p_gtin, ''), p_group,
    round(p_list,2), round(p_discount,4), round(p_net,2), round(p_markup,4), round(p_margin,4),
    round(p_sale_ex,2), round(p_sale_incl,2), p_flag1, p_flag2, p_flag4,
    coalesce(p_urls,'[null,null,null,null,null]'::jsonb)
  )::text);
$$;

revoke all on function public.internal_store_catalog_cordel_hash(text,text,text,text,text,numeric,numeric,numeric,numeric,numeric,numeric,numeric,boolean,boolean,boolean,jsonb)
  from public, anon, authenticated;

create or replace function public.import_internal_store_catalog_batch(
  p_import_id uuid,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_status text;
  v_active_import_id uuid;
  v_input_count integer := 0;
  v_upserted_count integer := 0;
begin
  if auth.uid() is null or not coalesce(public.current_user_can_manage_internal_store_catalog(), false) then
    raise exception 'Du har ikke tilgang til å oppdatere internt vareregister.'
      using errcode = '42501';
  end if;

  select status into v_status
  from public.internal_store_catalog_imports
  where id = p_import_id
  for update;

  if v_status is null then
    raise exception 'Importen finnes ikke.' using errcode = 'P0002';
  end if;
  if v_status <> 'loading' then
    raise exception 'Importen er ikke åpen for flere varer.' using errcode = '55000';
  end if;

  if jsonb_typeof(coalesce(p_items,'[]'::jsonb)) <> 'array' then
    raise exception 'Varebatch må være en JSON-liste.' using errcode = '22023';
  end if;

  v_input_count := jsonb_array_length(coalesce(p_items,'[]'::jsonb));
  if v_input_count > 2500 then
    raise exception 'Maks 2500 varer per importbatch.' using errcode = '22023';
  end if;

  select id into v_active_import_id from public.internal_store_catalog_imports
  where status = 'active' order by activated_at desc nulls last, id desc limit 1;

  with raw_incoming as (
    select
      trim(x.supplier_name) as supplier_name,
      public.internal_store_catalog_normalize_supplier(x.supplier_name) as supplier_key,
      trim(x.supplier_product_number) as supplier_product_number,
      public.internal_store_catalog_normalize_sku(x.supplier_product_number) as supplier_product_number_key,
      x.supplier_list_price_ex_vat,
      x.purchase_discount_percent,
      x.purchase_net_ex_vat,
      x.markup_percent,
      x.gross_margin_percent,
      x.customer_price_ex_vat,
      x.customer_price_incl_vat,
      nullif(trim(coalesce(x.product_group,'')),'') as product_group,
      x.price_date,
      coalesce(x.source_flag_1,false) as source_flag_1,
      coalesce(x.source_flag_2,false) as source_flag_2,
      coalesce(x.source_flag_3,false) as source_flag_3,
      coalesce(x.source_flag_4,false) as source_flag_4,
      trim(coalesce(x.description,'')) as description,
      public.internal_store_catalog_normalize_gtin(x.gtin) as gtin,
      public.internal_store_catalog_clean_cordel_urls(x.cordel_urls) as cordel_urls,
      x.source_line_no
    from jsonb_to_recordset(coalesce(p_items,'[]'::jsonb)) as x(
      supplier_name text,
      supplier_product_number text,
      supplier_list_price_ex_vat numeric,
      purchase_discount_percent numeric,
      purchase_net_ex_vat numeric,
      markup_percent numeric,
      gross_margin_percent numeric,
      customer_price_ex_vat numeric,
      customer_price_incl_vat numeric,
      product_group text,
      price_date date,
      source_flag_1 boolean,
      source_flag_2 boolean,
      source_flag_3 boolean,
      source_flag_4 boolean,
      description text,
      gtin text,
      cordel_urls jsonb,
      source_line_no bigint
    )
    where nullif(trim(coalesce(x.supplier_name,'')),'') is not null
      and nullif(trim(coalesce(x.supplier_product_number,'')),'') is not null
      and coalesce(x.purchase_net_ex_vat,0) > 0
      and coalesce(x.customer_price_ex_vat,0) > 0
      and coalesce(x.customer_price_incl_vat,0) > 0
  ),
  incoming as (
    select distinct on (supplier_key, supplier_product_number_key) *
    from raw_incoming
    order by supplier_key, supplier_product_number_key, source_line_no desc nulls last
  ),
  compared as (
    select i.*, b.baseline_hash,
      case
        when b.baseline_hash is null then 1
        when b.baseline_hash = public.internal_store_catalog_cordel_hash(
          i.supplier_name, i.supplier_product_number, i.description, i.gtin, i.product_group,
          i.supplier_list_price_ex_vat, i.purchase_discount_percent, i.purchase_net_ex_vat,
          i.markup_percent, i.gross_margin_percent, i.customer_price_ex_vat, i.customer_price_incl_vat,
          i.source_flag_1, i.source_flag_2, i.source_flag_4, coalesce(i.cordel_urls, urls.urls)
        ) then 0
        else 2
      end as change_kind
    from incoming i
    left join public.internal_store_catalog_items previous using (supplier_key, supplier_product_number_key)
    left join public.internal_store_catalog_cordel_urls urls on urls.item_id = previous.id
    cross join lateral (
      select case
        when previous.last_import_id = v_active_import_id and previous.is_active
          then public.internal_store_catalog_cordel_hash(
            previous.supplier_name, previous.supplier_product_number, previous.description, previous.gtin, previous.product_group,
            previous.supplier_list_price_ex_vat, previous.purchase_discount_percent, previous.purchase_net_ex_vat,
            previous.markup_percent, previous.gross_margin_percent, previous.customer_price_ex_vat, previous.customer_price_incl_vat,
            previous.source_flag_1, previous.source_flag_2, previous.source_flag_4, urls.urls
          )
        when previous.cordel_baseline_import_id = v_active_import_id then previous.cordel_baseline_hash
      end as baseline_hash
    ) b
  ),
  upserted as (
    insert into public.internal_store_catalog_items (
      supplier_name,
      supplier_key,
      supplier_product_number,
      supplier_product_number_key,
      supplier_list_price_ex_vat,
      purchase_discount_percent,
      purchase_net_ex_vat,
      markup_percent,
      gross_margin_percent,
      customer_price_ex_vat,
      customer_price_incl_vat,
      product_group,
      price_date,
      source_flag_1,
      source_flag_2,
      source_flag_3,
      source_flag_4,
      description,
      gtin,
      is_active,
      last_import_id,
      cordel_baseline_import_id,
      cordel_baseline_hash,
      cordel_change_kind
    )
    select
      supplier_name,
      supplier_key,
      supplier_product_number,
      supplier_product_number_key,
      supplier_list_price_ex_vat,
      purchase_discount_percent,
      purchase_net_ex_vat,
      markup_percent,
      gross_margin_percent,
      customer_price_ex_vat,
      customer_price_incl_vat,
      product_group,
      price_date,
      source_flag_1,
      source_flag_2,
      source_flag_3,
      source_flag_4,
      description,
      gtin,
      true,
      p_import_id,
      v_active_import_id,
      baseline_hash,
      change_kind
    from compared
    on conflict (supplier_key, supplier_product_number_key)
    do update set
      supplier_name = excluded.supplier_name,
      supplier_product_number = excluded.supplier_product_number,
      supplier_list_price_ex_vat = excluded.supplier_list_price_ex_vat,
      purchase_discount_percent = excluded.purchase_discount_percent,
      purchase_net_ex_vat = excluded.purchase_net_ex_vat,
      markup_percent = excluded.markup_percent,
      gross_margin_percent = excluded.gross_margin_percent,
      customer_price_ex_vat = excluded.customer_price_ex_vat,
      customer_price_incl_vat = excluded.customer_price_incl_vat,
      product_group = excluded.product_group,
      price_date = excluded.price_date,
      source_flag_1 = excluded.source_flag_1,
      source_flag_2 = excluded.source_flag_2,
      source_flag_3 = excluded.source_flag_3,
      source_flag_4 = excluded.source_flag_4,
      description = excluded.description,
      gtin = excluded.gtin,
      is_active = true,
      last_import_id = excluded.last_import_id,
      cordel_baseline_import_id = excluded.cordel_baseline_import_id,
      cordel_baseline_hash = excluded.cordel_baseline_hash,
      cordel_change_kind = excluded.cordel_change_kind
    returning id, supplier_key, supplier_product_number_key
  ),
  cordel as (
    insert into public.internal_store_catalog_cordel_urls (item_id, urls)
    select u.id, i.cordel_urls
    from upserted u join incoming i using (supplier_key, supplier_product_number_key)
    where i.cordel_urls is not null
      and (i.cordel_urls <> '[null,null,null,null,null]'::jsonb or exists (
        select 1 from public.internal_store_catalog_cordel_urls previous where previous.item_id = u.id
      ))
    on conflict (item_id) do update set urls = excluded.urls
    where internal_store_catalog_cordel_urls.urls is distinct from excluded.urls
  )
  select count(*) into v_upserted_count from upserted;

  return jsonb_build_object(
    'input_count', v_input_count,
    'upserted_count', v_upserted_count
  );
end;
$$;

revoke all on function public.import_internal_store_catalog_batch(uuid, jsonb) from public, anon;
grant execute on function public.import_internal_store_catalog_batch(uuid, jsonb) to authenticated;

create or replace function public.get_internal_store_catalog_import_changes(p_import_id uuid)
returns jsonb language plpgsql stable security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not coalesce(public.current_user_can_manage_internal_store_catalog(), false) then
    raise exception 'Kun systemadministrator kan se endringene i Cordel-importen.' using errcode = '42501';
  end if;
  return (
    select case when count(i.id) > 0 and count(i.id) = count(i.cordel_change_kind)
      then jsonb_build_object(
        'new_rows', count(*) filter (where i.cordel_change_kind = 1),
        'changed_rows', count(*) filter (where i.cordel_change_kind = 2)
      ) end
    from public.internal_store_catalog_items i
    join public.internal_store_catalog_imports imp on imp.id = i.last_import_id
    where imp.id = p_import_id and imp.status in ('ready', 'active')
  );
end;
$$;

revoke all on function public.get_internal_store_catalog_import_changes(uuid) from public, anon;
grant execute on function public.get_internal_store_catalog_import_changes(uuid) to authenticated;
