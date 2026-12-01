-- Use manufacturer documentation where the exact product family is independently verified.
-- Existing Cordel, Productmaster and manually selected links take precedence.
create or replace function public.internal_store_catalog_other_manufacturer_fdv(
  p_supplier_key text, p_description text
)
returns text language sql immutable strict
set search_path = ''
as $$
  select case when count(distinct document_url) = 1 then min(document_url) end
  from (values
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-dusjlosninger-no-167809.pdf',
      '^((dusjvegg|dusjhjørne) (arc|linc|edge|epic)|badekarskjerm (arc|linc))( |[,-]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-bric-no-153850.pdf',
      '^dusjkabinett bric [2-5]( |[,-]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-baderomsmobler-no-157976.pdf',
      '^(speilskap stage|høyskap twin)( |[,-]|$)'),
    ('inr norge', 'https://www.inr.no/support/vedlikehold-bad/vedlikehold-rengjoring-baderomsmobler/',
      '^(servantskap (core|terra)|høyskap (solid|grip)|veggskap stow)( |[,-]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/vedlikeholdsrad-for-benkeplater-no-160824.pdf',
      '^benkeplate (wave|flow)( |[,-]|$)'),
    ('tapwell', 'https://www.tapwell.no/storage/98A060FD5E4BEFDB622BE579A47D54D39C265EEE05384AAA09BF4F3E75750442/9bd690e41d5c4cb783ea3fdbf44b4d41/pdf/media/40beefb11df848998dda13aeeee3f562/P-ARM185_PS_NO.pdf',
      '^arm185 .*kjøkkenbatteri( |[.,]|$)')
  ) rules(supplier_key, document_url, description_pattern)
  where supplier_key = p_supplier_key
    and pg_catalog.lower(pg_catalog.regexp_replace(btrim(p_description), '[[:space:]]+', ' ', 'g')) ~ description_pattern;
$$;

revoke all on function public.internal_store_catalog_other_manufacturer_fdv(text, text) from public, anon, authenticated;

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
      public.internal_store_catalog_manufacturer_fdv(item.supplier_key, item.description),
      public.internal_store_catalog_other_manufacturer_fdv(item.supplier_key, item.description),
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
