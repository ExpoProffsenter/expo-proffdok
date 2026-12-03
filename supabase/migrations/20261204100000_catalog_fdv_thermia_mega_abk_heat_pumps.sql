-- Manufacturer manuals matched to explicit catalogue article numbers.
insert into public.internal_store_catalog_exact_fdv (supplier_key, supplier_product_number, fdv_url)
select document.supplier_key, article.number, document.fdv_url
from (values
    -- Thermia Mega Eco, marketed as Mega E
    ('thermia', 'https://tcmadmin.thermia.se/docroot/dokumentbank/Mega_Mega_E_UG_BWME01UG0507_X023132_se.pdf',
     array['205850', '205914', '205915', '205916', '205917', '207037', '207038']),
    -- Toshiba RAS-2M18G3AVG-E
    ('abk', 'https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106310-installasjonsmanual-toshiba-multi-2m18g3-og-3m18g3-utedel.pdf',
     array['106310']),
    -- Toshiba RAS-3M26G3AVG-E and RAS-4M27G3AVG-E
    ('abk', 'https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106315-installasjonsmanual-toshiba-multi-3m26g3-4m27g3-og-5m34g3-utedel.pdf',
     array['106315', '106316']),
    -- NIBE S735C
    ('abk', 'https://assetstore.nibe.se/hcms/v2.3/entity/document/892606/storage/ODkyNjA2LzAvbWFzdGVy',
     array['528037', '534391'])
) as document(supplier_key, fdv_url, article_numbers)
cross join lateral unnest(document.article_numbers) as article(number)
on conflict (supplier_key, supplier_product_number) do nothing;
