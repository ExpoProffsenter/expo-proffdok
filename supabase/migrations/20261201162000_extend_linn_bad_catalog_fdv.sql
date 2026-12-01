-- Each rule targets an official Linn Bad page that lists FDV for the exact family.
create or replace function public.internal_store_catalog_manufacturer_fdv(
  p_supplier_key text, p_description text
)
returns text language sql immutable strict
set search_path = ''
as $$
  select case when count(distinct document_path) = 1
    then 'https://www.linnbad.no/monteringsanvisningar-1/' || min(document_path)
  end
  from (values
    ('ingrid', '^(servantskap|høgskap|høyskap) ingrid(?= |$)(?! smal( |$))'),
    ('mari', '^(servantskap|høgskap|høyskap) mari(?= |$)(?! smal( |$))'),
    ('emma', '^(servantskap|høgskap|høyskap) emma(?= |$)(?! smal( |$))'),
    ('selma', '^(servantskap|høgskap|høyskap) selma(?= |$)(?! smal( |$))'),
    ('silje', '^(servantskap|høgskap|høyskap) silje(?= |$)(?! smal( |$))'),
    ('ingrid-smal', '^(servantskap|høgskap|høyskap) ingrid smal( |$)'),
    ('mari-h7jxe', '^(servantskap|høgskap|høyskap) mari smal( |$)'),
    ('emma-smal', '^(servantskap|høgskap|høyskap) emma smal( |$)'),
    ('silje-s98ky', '^(servantskap|høgskap|høyskap) hanna(?= |$)(?! smal( |$))'),
    ('silje-s98ky-g36dw', '^(servantskap|høgskap|høyskap) luna(?= |$)(?! smal( |$))'),
    ('hilde', '^((servantskap|høgskap|høyskap) hilde( |$)|speil hilde (sidelys|kantlys)( |$)|speil hilde rund ø?(80|100)( |$)|speilskap hilde (med |m/ ?)?overlys( |$))'),
    ('vikja-speilskap', '^speilskap vikja( |$)'),
    ('sogn-speilskap', '^speilskap sogn( |$)'),
    ('speil', '^speil (finden|hopra|fyli|tistel|framfjord|fosse|vange|steim|vik|øyri)( |$)'),
    ('mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd-shctr',
      '^(servant (heine|ask|freya|tor|balder|brage|toke|vale|nore|eiliv|eir)|topplate corian)( |$)'),
    ('mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd',
      '^((under|over|høg|høy)skap|skap over vask/tørk) (ask|klassisk kvit|lun beige)( |$)')
  ) rules(document_path, description_pattern)
  where p_supplier_key = 'linn bad'
    and pg_catalog.lower(pg_catalog.regexp_replace(btrim(p_description), '[[:space:]]+', ' ', 'g')) ~ description_pattern;
$$;

revoke all on function public.internal_store_catalog_manufacturer_fdv(text, text) from public, anon, authenticated;
