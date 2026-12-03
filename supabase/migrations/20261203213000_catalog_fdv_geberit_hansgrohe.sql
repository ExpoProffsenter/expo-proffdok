-- Verified against the active catalog by manufacturer article number or Norwegian NRF number.
-- Preserve existing exact links and the existing FDV precedence.
insert into public.internal_store_catalog_exact_fdv (supplier_key, supplier_product_number, fdv_url)
select document.supplier_key, article.number, document.fdv_url
from (values
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_100000',
     '6165866'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_1012875',
     '1387227 1387228 146.240.11.1 146.240.SI.1'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_1217552',
     '6166186 6166187'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_170102',
     '1387216 1387217 146.210.21.1'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_170112',
     '1387218 1387219 146.200.21.1'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_202578',
     '1387229 1387230 1387231 1387232'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_2752990',
     '6166514 6166516'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_3205931',
     '6166244'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_515697',
     '1387233'),
    ('geberit direkte', 'https://catalog.geberit.no/no-NO/product/PRO_942494',
     '1387220 1387221 1387222 146.220.21.1'),
    ('grossister', 'https://assets.hansgrohe.com/mam/celum/celum_assets/16__hrgh1364_pdf.pdf',
     '4244212 4244213'),
    ('grossister', 'https://catalog.geberit.no/no-NO/product/PRO_3790003',
     '1387946'),
    ('grossister', 'https://catalog.geberit.no/no-NO/product/PRO_3933419',
     '1387948'),
    ('grossister', 'https://catalog.geberit.no/no-NO/product/PRO_3933424',
     '1387957'),
    ('grossister', 'https://catalog.geberit.no/no-NO/product/PRO_3933426',
     '1387953'),
    ('grossister', 'https://www.hansgrohe.no/articledetail-talis-e-1-greps-servantarmatur-110-uten-bunnventil-71712000',
     '4242166'),
    ('hansgrohe as', 'https://www.hansgrohe.no/articledetail-raindance-select-s-handdusj-120-3jet-powderrain-26014670',
     '26014670')
) as document(supplier_key, fdv_url, article_numbers)
cross join lateral unnest(string_to_array(document.article_numbers, ' ')) as article(number)
on conflict (supplier_key, supplier_product_number) do nothing;
