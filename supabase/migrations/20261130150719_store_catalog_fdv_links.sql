-- ERP upserts leave this column intact. NULL inherits Productmaster, '' clears an inherited link.
alter table public.internal_store_catalog_items add column if not exists fdv_url text;

create or replace function public.get_store_catalog_fdv_links(p_item_ids uuid[], p_source text)
returns table (item_id uuid, fdv_url text)
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_allowed boolean;
  v_sales_company uuid;
begin
  v_allowed := case p_source
    when 'internal' then public.current_user_has_internal_store_catalog_access()
    when 'prices' then public.current_user_has_internal_store_price_search_access()
    when 'pro' then public.current_user_has_pro_store_catalog_access()
    else false
  end;
  if auth.uid() is null or not coalesce(v_allowed, false) then
    raise exception 'Du har ikke tilgang til FDV fra dette vareregisteret.' using errcode = '42501';
  end if;
  if cardinality(p_item_ids) > 50 then
    raise exception 'Hent FDV for høyst 50 varer om gangen.' using errcode = '22023';
  end if;

  if p_source = 'pro' then
    v_sales_company := public.current_sales_company_id();
  end if;
  return query
    select item.id, coalesce(
      item.fdv_url,
      case when master.fdv_url ~* '^https?://[^[:space:][:cntrl:]]+$' then master.fdv_url end,
      ''
    )
    from public.internal_store_catalog_items item
    join public.internal_store_catalog_imports imp on imp.id = item.last_import_id and imp.status = 'active'
    left join public.product_document_master master
      on master.product_no = item.supplier_product_number and master.active
      and public.internal_store_catalog_normalize_supplier(master.supplier) = item.supplier_key
    where item.id = any(p_item_ids) and item.is_active
      and (p_source <> 'pro' or exists (
        select 1 from public.store_catalog_company_supplier_access supplier
        where supplier.company_id = v_sales_company and supplier.supplier_key = item.supplier_key
          and supplier.is_active
      ));
end;
$$;

create or replace function public.save_store_catalog_fdv_link(p_item_id uuid, p_fdv_url text, p_expected_url text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_url text := btrim(coalesce(p_fdv_url, ''));
  v_current text;
begin
  if auth.uid() is null or not coalesce(public.current_user_can_manage_internal_store_catalog(), false) then
    raise exception 'Kun systemadministrator kan endre FDV-lenker i vareregisteret.' using errcode = '42501';
  end if;
  if length(v_url) > 2000 or (v_url <> '' and (
    v_url !~* '^https://[a-z0-9.-]+(:[0-9]{1,5})?([/?#][^[:space:][:cntrl:]]*)?$'
    or strpos(v_url, chr(92)) > 0
  )) then
    raise exception 'Bruk en gyldig FDV-lenke som starter med https://.' using errcode = '22023';
  end if;

  -- Serialize edits for this item. A stale editor cannot overwrite another edit.
  perform 1 from public.internal_store_catalog_items item
    join public.internal_store_catalog_imports imp on imp.id = item.last_import_id and imp.status = 'active'
    where item.id = p_item_id and item.is_active for update of item;
  if not found then
    raise exception 'Varen er ikke lenger aktiv. Søk den opp på nytt.' using errcode = 'P0002';
  end if;

  select links.fdv_url into v_current
    from public.get_store_catalog_fdv_links(array[p_item_id], 'internal') links;
  if not found then
    raise exception 'Vareregisteret er endret. Søk opp varen på nytt.' using errcode = 'PT409';
  end if;
  if v_current = v_url then return v_url; end if;
  if v_current is distinct from p_expected_url then
    raise exception 'FDV-lenken er endret. Søk opp varen på nytt før du lagrer.' using errcode = 'PT409';
  end if;

  update public.internal_store_catalog_items set fdv_url = v_url
    where id = p_item_id;
  return v_url;
end;
$$;

revoke all on function public.get_store_catalog_fdv_links(uuid[], text) from public, anon;
revoke all on function public.save_store_catalog_fdv_link(uuid, text, text) from public, anon;
grant execute on function public.get_store_catalog_fdv_links(uuid[], text) to authenticated;
grant execute on function public.save_store_catalog_fdv_link(uuid, text, text) to authenticated;
