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
      '^arm185 .*kjøkkenbatteri( |[.,]|$)'),
    ('dansani 42%', 'https://mediabank.dansani.dk/cdn/xZcntj/m965.pdf',
      '^serv[.]sk [12]sk [0-9][^ ]* cg( |$)'),
    ('svedbergs', 'https://www.svedbergs.no/globalassets/svedbergsimport/documents/104/104076.pdf',
      '^(skoga|langfoss|180) (hjørnedusj|dusjnisje|skjermvegg)( |$)'),
    ('svedbergs', 'https://prosjekt.svedbergs.no/globalassets/svedbergsimport/documents/104/104075.pdf',
      '^((poem|epos) servantskap|stilla (kommode|servantskap)|sarek speilskap)( |$)'),
    ('vikingbad', 'https://info.vikingbad.no/filer/index/Baderomsmobler_FDV_MIE',
      '^servantskap ([^ ]+ )?mie( |$)'),
    ('vikingbad', 'https://media.vikingbad.no/documents/product/no/baderomsmobler/fay/FDV/FDV_Fay_generell.pdf',
      '^servantskap ([^ ]+ )?fay( |$)'),
    ('vikingbad', 'https://info.vikingbad.no/filer/index/Dusjkabinett_VikingBad%20Sofia_FDV',
      '^dusjkabinett sofia (basic|pluss|standard)( |-|$)'),
    ('macro design', 'https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-dusjer-no.pdf',
      '^(spirit (dør|rund dør|rett dør|vik dør|nisje|dusjhjørne)|flow (nisje|dusjhjørne))( |$)'),
    ('macro design', 'https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-mobler-no.pdf',
      '^crown (underskap|høyskap|speilskap)( |$)')
  ) rules(supplier_key, document_url, description_pattern)
  where supplier_key = p_supplier_key
    and pg_catalog.lower(pg_catalog.regexp_replace(btrim(p_description), '[[:space:]]+', ' ', 'g')) ~ description_pattern;
$$;

revoke all on function public.internal_store_catalog_other_manufacturer_fdv(text, text) from public, anon, authenticated;
