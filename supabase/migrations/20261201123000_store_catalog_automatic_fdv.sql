-- Resolve official product-family FDV only when the exact document occurs on the Cordel row.
-- Existing manual selections (including explicit removal) and Productmaster take precedence.
create or replace function public.internal_store_catalog_cordel_fdv(
  p_supplier_key text, p_description text, p_urls jsonb
)
returns text language sql immutable strict
set search_path = ''
as $$
  select case when count(distinct document_url) = 1 then min(document_url) end
  from (values
    ('foss fabrikker', 'https://fossbad.no/wp-content/uploads/2024/03/Fossbad_FDV_2024.pdf',
      '^(servantsk(ap)?[[:space:]0-9]|speilsk(ap)?[[:space:]0-9]|speil[[:space:]]|benkepl(ate)?[[:space:]0-9]|servant[[:space:]]+(evermite|porselen|corian)([[:space:][:punct:]]|$))'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-dusjlosninger-no-167809.pdf',
      '^((dusjvegg|dusjhjørne)[[:space:]]+(arc|linc|edge|epic|angel|niagara|josephine|monument)|badekarskjerm[[:space:]]+(arc|linc))([[:space:][:punct:]]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-bric-no-153850.pdf',
      '^dusjkabinett[[:space:]]+bric[[:space:]]+[2-5]([[:space:][:punct:]]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-baderomsmobler-no-157976.pdf',
      '^(servantskap|høyskap|benkeplate|servant)[[:space:]]+(air|grand|viskan)([[:space:][:punct:]]|$)')
  ) rules(supplier_key, document_url, description_pattern)
  where supplier_key = p_supplier_key
    and p_urls ? document_url
    and btrim(p_description) ~* description_pattern;
$$;

revoke all on function public.internal_store_catalog_cordel_fdv(text, text, jsonb) from public, anon, authenticated;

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
      public.internal_store_catalog_cordel_fdv(item.supplier_key, item.description, cordel.urls),
      ''
    )
    from public.internal_store_catalog_items item
    join public.internal_store_catalog_imports imp on imp.id = item.last_import_id and imp.status = 'active'
    left join public.internal_store_catalog_cordel_urls cordel on cordel.item_id = item.id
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

