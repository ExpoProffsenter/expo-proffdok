-- Manufacturer documentation for verified heating, distribution and potable-water catalogue products.
insert into public.internal_store_catalog_exact_fdv (supplier_key, supplier_product_number, fdv_url)
select document.supplier_key, article.number, document.fdv_url
from (values
    -- Thermia Atlas and Calibra
    ('thermia', 'https://www.thermia.pl/storage/Attachment_File/1-2000/375-file-atlas-calibra-ug-en-bwcc01ug0402-x027626en.pdf', array[
      '086L6026', '086L6027', '086L6187', '086L6188', '086L6195', '086L6196', '086L6199', '202770',
      '202771', '202772', '202773', '202774', '202775', '203645', '203646', '203648',
      '203649', '203650', '203651', '203653', '203654', '204010', '204013'
    ]),
    -- Thermia Mega 2020
    ('thermia', 'https://www.thermia.no/media/69424/brukerveiledning_mega_200121.pdf', array[
      '203229', '203230', '203231', '203232', '203237', '203238'
    ]),
    -- Thermia documented models
    ('thermia', 'https://www.thermia.no/kontakt-support/thermia-dokumentasjon/', array[
      '202184', '202186', '207847', '207848', '207849', '207850', '207851', '207852',
      '208302', '208303', '208305', '208306', '208308', '208309'
    ]),
    -- NIBE S1155
    ('abk', 'https://assetstore.nibe.se/hcms/v2.3/entity/document/121154/storage/MTIxMTU0LzAvbWFzdGVy', array[
      '523954', '526131', '8416334'
    ]),
    -- NIBE S1255
    ('abk', 'https://assetstore.nibe.se/hcms/v2.3/entity/document/121154/storage/MTIxMTU0LzAvbWFzdGVy', array[
      '523959', '526170', '8416336'
    ]),
    -- NIBE S1156
    ('abk', 'https://installer.nibe.eu/download/18.63a538118cfe56782c3454/1707469367835/S1156%20Installer%20Manual.pdf', array[
      '522005', '522006', '523421', '523423', '523425', '523427', '523429'
    ]),
    -- NIBE S1256
    ('abk', 'https://installer.nibe.eu/download/18.63a538118cfe56782c3453/1707469367233/S1256%2520Installer%2520Manual.pdf', array[
      '523441', '523443', '523445', '523447', '523449', '523512'
    ]),
    -- NIBE S2125
    ('abk', 'https://assetstore.nibe.se/hcms/v2.3/entity/document/920795/storage/OTIwNzk1LzAvbWFzdGVyLy8vNTAzNDM3NzM4', array[
      '520013', '520014', '521270', '521271', '521272', '521273'
    ]),
    -- NIBE F2120
    ('abk', 'https://www.nibe.eu/assets/documents/19471/331385-3.pdf', array[
      '523290', '523292', '8416513', '8416514'
    ]),
    -- NIBE F2050
    ('abk', 'https://installer.nibe.eu/download/18.63a538118cfe56782c3457/1707469679334/F2050%20Installer%20Manual.pdf', array[
      '520003', '520004', '521274', '521275'
    ]),
    -- NIBE F2040
    ('abk', 'https://installer.nibe.eu/download/18.69d23679185eaf109d92e20/1676544181832/F2040-IHB-231846-8.pdf', array[
      '520253', '521113', '8416427', '8417168'
    ]),
    -- NIBE F1155
    ('abk', 'https://www.nibe.eu/assets/documents/19613/331342-4.pdf', array[
      '523101', '523118', '8416323', '8417019'
    ]),
    -- NIBE F470
    ('abk', 'https://www.nibe.eu/assets/documents/23226/231451-3.pdf', array[
      '520202', '523635', '8417016', '8417017'
    ]),
    -- IMI STAD PN25
    ('grossister', 'https://assets.imi-hydronic.com/Documents/Catalogues/Norway/PDF_low/STAD_PN25_NO_low.pdf', array[
      '8522019', '8522021', '8522022', '8522023', '8522024', '8522025', '8522026'
    ]),
    -- IMI STAF and STAF-SG
    ('grossister', 'https://assets.imi-hydronic.com/Documents/Catalogues/English_International/PDF_low/STAF_STAF-SG_EN_MAIN.pdf', array[
      '8521948', '8521951', '8521953', '8522035', '8522036', '8522037', '8522038', '8522039'
    ]),
    -- IMI Zeparo Cyclone
    ('grossister', 'https://assets.imi-hydronic.com/Documents/Catalogues/English_International/PDF_low/Zeparo_Cyclone_EN_low.pdf', array[
      '8551803', '8551804', '8551805', '8551806'
    ]),
    -- IMI Zeparo Cyclone Max
    ('grossister', 'https://cdn.tessa.imihy.eimed-project.de/624801/Zeparo_Cyclone_Max_EN_low.pdf', array[
      '1381622', '1381627', '1381629', '1381631'
    ]),
    -- GF JRG Sanipex Classic
    ('grossister', 'https://www.gfps.com/content/dam/gfps/se/manuals/gfps-se-manual-sanipex-classic.pdf', array[
      '5111513', '5111515', '5111516', '5111518', '5111631', '5111633', '5111636', '5111637',
      '5111753', '5111755', '5111756', '5111763', '5111765', '5111766', '5111773', '5111775',
      '5111776', '5111778', '5111785', '5111786', '5111795', '5112903', '5112904', '5112943',
      '5112962', '5112963', '5112985', '5112986'
    ]),
    -- Grundfos MAGNA3
    ('grossister', 'https://api.grundfos.com/literature/Grundfosliterature-6910409.pdf', array[
      '9042325', '9042326', '9042327', '9042328', '9042329', '9042332', '9042334', '9042355',
      '9042657', '9042659', '9042662', '9042663', '9042664', '9042673', '9042675', '9042687',
      '9042691', '9042692', '9042754', '9042758', '9042787'
    ]),
    -- Grundfos MAGNA3
    ('høiax', 'https://api.grundfos.com/literature/Grundfosliterature-6910409.pdf', array[
      '9042328'
    ]),
    -- Grundfos ALPHA2
    ('grossister', 'https://api.grundfos.com/literature/Grundfosliterature-6154105.pdf', array[
      '9043148', '9043152', '9043153'
    ]),
    -- Grundfos ALPHA2 GO
    ('grossister', 'https://api.grundfos.com/literature/Grundfosliterature-6911002.pdf', array[
      '1392410', '1392423', '1392424', '1392425', '1392426', '1392427', '1392428', '1392937',
      '1392938', '1392939', '1392942', '1392944', '1392946'
    ]),
    -- Grundfos SQE
    ('grossister', 'https://api.grundfos.com/literature/Grundfosliterature-3542670.pdf', array[
      '9041349', '9041351', '9041352'
    ]),
    -- Spirotech SpiroTrap MB3
    ('armaturjonsson direk', 'https://www.spirotech.com/-/odsassets/resource/13423?culture=en&r=F&v=2025-03-21t08-22-48-79', array[
      '8562385', '8562386'
    ]),
    -- Spirotech SpiroVent RV2
    ('armaturjonsson direk', 'https://www.spirotech.com/products/spirovent/spirovent-rv2--brass--uni-108/', array[
      '8562037', '8562038', '8562039', '8562041', '8562042'
    ]),
    -- IMI STAP/STAD
    ('grossister', 'https://assets.imi-hydronic.com/Documents/Catalogues/Norway/PDF_low/STAP_DN15-50_NO_MAIN.pdf', array[
      '8522436', '8522437', '8522439', '8522441', '8522442'
    ])
) as document(supplier_key, fdv_url, article_numbers)
cross join lateral unnest(document.article_numbers) as article(number)
on conflict (supplier_key, supplier_product_number) do nothing;
