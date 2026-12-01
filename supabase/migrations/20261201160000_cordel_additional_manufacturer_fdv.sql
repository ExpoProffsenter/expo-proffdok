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
      '^((servantsk(ap)?|speilsk(ap)?|benkepl(ate)?|undersk(ap)?|oversk(ap)?|kommode|hskap|høyskap)[[:space:]0-9]|speil[[:space:]]|servant[[:space:]]+(evermite|porselen|corian|calice|space[[:space:]]+cream|roma|amor)([[:space:][:punct:]]|$))'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-dusjlosninger-no-167809.pdf',
      '^((dusjvegg|dusjhjørne)[[:space:]]+(arc|linc|edge|epic|angel|niagara|josephine|monument)|badekarskjerm[[:space:]]+(arc|linc))([[:space:][:punct:]]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-bric-no-153850.pdf',
      '^dusjkabinett[[:space:]]+bric[[:space:]]+[2-5]([[:space:][:punct:]]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-baderomsmobler-no-157976.pdf',
      '^((servantskap|høyskap|benkeplate|servant)[[:space:]]+(air|grand|viskan)|speilskap[[:space:]]+stage|høyskap[[:space:]]+twin)([[:space:][:punct:]]|$)'),
    ('inr norge', 'https://www.inr.no/globalassets/pim/documents/fdv-inr-handkletorkere-no-167810.pdf',
      '^håndkletørker[[:space:]]+(bow|line)([[:space:][:punct:]]|$)')
  ) rules(supplier_key, document_url, description_pattern)
  where supplier_key = p_supplier_key
    and p_urls ? document_url
    and btrim(p_description) ~* description_pattern;
$$;

revoke all on function public.internal_store_catalog_cordel_fdv(text, text, jsonb) from public, anon, authenticated;
