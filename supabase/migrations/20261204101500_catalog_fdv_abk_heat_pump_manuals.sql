-- Manufacturer manuals matched to explicit ABK catalogue article numbers.
insert into public.internal_store_catalog_exact_fdv (supplier_key, supplier_product_number, fdv_url)
select 'abk', article.number, document.fdv_url
from (values
    -- Toshiba Digital Inverter RAV-GM1401ATJP-E1 (EN)
    ('https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106359-installasjonsmanual-toshiba-rav-gm1401atjp-e1.pdf',
     array['106359']),
    -- Toshiba ESTIA HWT-1101XWHT9W-E / HWT-1101HRW-E (EN)
    ('https://www.toshibavarmepumper.no/globalassets/inriver/resources/r320041-installasjonsmanual-toshiba-estia-innedel.pdf',
     array['320065']),
    -- NIBE F372 3x230 V / 3x400 V (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/890853/storage/ODkwODUzLzAvbWFzdGVyLy8vNDk5NjM1Nzgw',
     array['520001', '520002']),
    -- NIBE F110 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/879774/storage/ODc5Nzc0LzAvbWFzdGVyLy8vNDk4NDk1MzA3',
     array['520009']),
    -- NIBE SMO 20 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/849973/storage/ODQ5OTczLzAvbWFzdGVy',
     array['520255']),
    -- NIBE SMO 40 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/877123/storage/ODc3MTIzLzAvbWFzdGVy',
     array['520256']),
    -- NIBE F1145-17 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/36090/storage/MDM2MDkwLzAvbWFzdGVy',
     array['521215']),
    -- NIBE VVM 225 R EM (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/849364/storage/ODQ5MzY0LzAvbWFzdGVyLy8vNDk2OTIxMDQ4',
     array['523179', '523960', '523962']),
    -- NIBE F1345-40 / F1345-60 uten kuldebærerpumpe (EN)
    ('https://installer.nibe.eu/download/18.7a0d4d117d0b32b7fde07/1637152118008/F1345%20Installer%20Manual.pdf',
     array['523243', '523244']),
    -- NIBE HBS 05-12 / HBS 05-16 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/38612/storage/MDM4NjEyLzAvbWFzdGVy',
     array['523258', '523259']),
    -- NIBE SMO S40 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/849021/storage/ODQ5MDIxLzAvbWFzdGVyLy8vNDk2ODc1NTA5',
     array['523996']),
    -- NIBE VVM S320 R EM, inkludert 3x400 V NL (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/121229/storage/MTIxMjI5LzAvbWFzdGVyLy8vNDk2ODY1NTE2',
     array['523998', '523999', '524100']),
    -- NIBE MT-WH21-026-F (EN)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/28157/storage/MDI4MTU3LzAvbWFzdGVy',
     array['524444']),
    -- NIBE F1355-43 (EN)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/26957/storage/MDI2OTU3LzAvbWFzdGVy',
     array['526128']),
    -- NIBE S735-4 / S735-7 (NO)
    ('https://assetstore.nibe.se/hcms/v2.3/entity/document/893123/storage/ODkzMTIzLzAvbWFzdGVyLy8vNTAxMDE5NTYx',
     array['534382', '534385', '534388', '534389']),
    -- alpha innotec PWZSV 122H3S / 162H3S (NO)
    ('https://www.alphainnotec.no/globalassets/inriver/resources/r610007-brukermanual-alpha-innotec-pwzsv-h1-h3--serie.pdf',
     array['610006', '610007']),
    -- alpha innotec SWCV 92H3 (NO)
    ('https://www.alphainnotec.no/globalassets/inriver/resources/r610013-brukermanual-alpha-innotec-swcv-h3.pdf',
     array['610012'])
) as document(fdv_url, article_numbers)
cross join lateral unnest(document.article_numbers) as article(number)
on conflict (supplier_key, supplier_product_number) do nothing;
