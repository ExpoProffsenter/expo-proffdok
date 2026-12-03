-- Replace verified Thermia catalogue links with Norwegian manufacturer manuals.
update public.internal_store_catalog_exact_fdv as item
set fdv_url = document.new_url
from (values
    -- Atlas, Calibra and Calibra Eco
    ('https://www.thermia.pl/storage/Attachment_File/1-2000/375-file-atlas-calibra-ug-en-bwcc01ug0402-x027626en.pdf',
     'https://tcmadmin.thermia.se/docroot/dokumentbank/BWCA01UG0330_X027626no.pdf',
     array['086L6026', '086L6027', '086L6187', '086L6188', '086L6195', '086L6196', '086L6199', '202770', '202771', '202772', '202773', '202774', '202775', '203645', '203646', '203648', '203649', '203650', '203651', '203653', '203654', '204010', '204013']),
    -- Calibra RXT
    ('https://www.thermia.no/kontakt-support/thermia-dokumentasjon/',
     'https://tcmadmin.thermia.se/docroot/dokumentbank/Calibra%20RXT%20UG%20NO_BWCRXT01UG0130.pdf',
     array['208302', '208303', '208305', '208306', '208308', '208309']),
    -- iTec XTR
    ('https://www.thermia.no/kontakt-support/thermia-dokumentasjon/',
     'https://tcmadmin.thermia.se/docroot/dokumentbank/iTec_XT_XTR_UG_AWIXT01UG0230_NO_X032067no.pdf',
     array['207847', '207848', '207849', '207850', '207851', '207852'])
) as document(old_url, new_url, article_numbers)
where item.supplier_key = 'thermia'
  and item.supplier_product_number = any(document.article_numbers)
  and item.fdv_url = document.old_url;
