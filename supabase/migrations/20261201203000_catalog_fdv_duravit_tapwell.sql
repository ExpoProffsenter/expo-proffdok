-- Exact article numbers from Duravit product cards and Tapwell's Norwegian variant listings.
-- Existing exact-document links are retained.
insert into public.internal_store_catalog_exact_fdv (supplier_key, supplier_product_number, fdv_url)
select card.supplier_key, article.number, card.fdv_url
from (values
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141843&nser=0211&ncat=washbasins',
     '2316600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141848&nser=0211&ncat=washbasins',
     '2316650000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141853&nser=0211&ncat=washbasins',
     '0710500000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141890&nser=0211&ncat=washbasins',
     '0858280000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141897&nser=0211&ncat=washbasins',
     '0709500000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141901&nser=0211&ncat=washbasins',
     '0858320000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1141904&nser=0211&ncat=washbasins',
     '0858270000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1198298&nser=0211&ncat=washbasins',
     '2314600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1198302&nser=0211&ncat=washbasins',
     '2315600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1198304&nser=0211&ncat=bidets',
     '2258150000 2258151300'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199033&nser=0211&ncat=washbasins',
     '2318100000 2318100027'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199036&nser=0211&ncat=washbasins',
     '2318800000 2318800027'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199039&nser=0211&ncat=washbasins',
     '2318650000 2318650027'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199042&nser=0211&ncat=toilets',
     '2221090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199048&nser=0211&ncat=toilets',
     '2159090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1199052&nser=0211&ncat=toilets',
     '2134090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=123422&nser=2100&ncat=washbasins',
     '0313480000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1602807&nser=0995&ncat=furniture',
     'KT1257L0707 KT1257L1616 KT1257L1818 KT1257L2121 KT1257L2222 KT1257L3030 KT1257L4343 KT1257L4949 ' ||
     'KT1257L7575 KT1257L7979 KT1257L9191 KT1257R0707 KT1257R1616 KT1257R1818 KT1257R2121 KT1257R2222 ' ||
     'KT1257R3030 KT1257R4343 KT1257R4949 KT1257R7575 KT1257R7979 KT1257R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1602809&nser=0995&ncat=furniture',
     'KT1255L0707 KT1255L1616 KT1255L1818 KT1255L2121 KT1255L2222 KT1255L3030 KT1255L4343 KT1255L4949 ' ||
     'KT1255L7575 KT1255L7979 KT1255L9191 KT1255R0707 KT1255R1616 KT1255R1818 KT1255R2121 KT1255R2222 ' ||
     'KT1255R3030 KT1255R4343 KT1255R4949 KT1255R7575 KT1255R7979 KT1255R9191'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1614872&nser=0211&ncat=toilets',
     '0934000005 0934000085'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1615494&nser=0211&ncat=toilets',
     '0934100005 0934100085'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1615519&nser=0211&ncat=accessories',
     '0030761000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1615520&nser=0211&ncat=accessories',
     '0030771000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1615521&nser=0211&ncat=accessories',
     '0030781000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1615528&nser=0211&ncat=toilets',
     '0064590000 0064591300'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1673871&nser=0211&ncat=washbasins',
     '0457480000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1673876&nser=0211&ncat=toilets',
     '0064610000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1673878&nser=0211&ncat=toilets',
     '0064690099'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1673880&nser=0211&ncat=washbasins',
     '0711500008 0711500009'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1932079&nser=0211&ncat=accessories',
     '0030791000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1932091&nser=0211&ncat=washbasins',
     '2318120000 2318120024 2318120026 2318120027'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=1932105&nser=0211&ncat=toilets',
     '2222090000 2222092000 222209AD00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2192114&nser=2100&ncat=toilets',
     '2527090000 2527092000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2350431&nser=2105&ncat=toilets',
     '0938000005 0938000085'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2350434&nser=2105&ncat=toilets',
     '0938100005 0938100085'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2358870&nser=2105&ncat=toilets',
     '0020010000 0020013200'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2358884&nser=2105&ncat=toilets',
     '0020090000 0020093200'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=2358891&nser=2105&ncat=toilets',
     '0020190000 0020193200'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167993&nser=0211&ncat=bathtubs',
     '700308000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167994&nser=0211&ncat=bathtubs',
     '700309000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167995&nser=0211&ncat=bathtubs',
     '700310000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167996&nser=0211&ncat=bathtubs',
     '700311000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167997&nser=0211&ncat=bathtubs',
     '700312000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167998&nser=0211&ncat=bathtubs',
     '700313000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3167999&nser=0211&ncat=bathtubs',
     '700314000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3168001&nser=0211&ncat=bathtubs',
     '700316000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3168003&nser=0211&ncat=bathtubs',
     '700317000000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3168004&nser=0211&ncat=bathtubs',
     '700318000000000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3409799&nser=0211&ncat=washbasins',
     '2318600000 2318600027'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3634645&nser=2100&ncat=toilets',
     '42250900A1'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3634651&nser=2100&ncat=toilets',
     '42000900A1'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3887537&nser=2105&ncat=toilets',
     '453009AAA1'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990911&nser=0995&ncat=furniture',
     'KT6417L0707 KT6417L1616 KT6417L1818 KT6417L2121 KT6417L2222 KT6417L3030 KT6417L4343 KT6417L4949 ' ||
     'KT6417L7575 KT6417L7979 KT6417L9191 KT6417R0707 KT6417R1616 KT6417R1818 KT6417R2121 KT6417R2222 ' ||
     'KT6417R3030 KT6417R4343 KT6417R4949 KT6417R7575 KT6417R7979 KT6417R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990912&nser=0995&ncat=furniture',
     'KT641800707 KT641801616 KT641801818 KT641802121 KT641802222 KT641803030 KT641804343 KT641804949 ' ||
     'KT641807575 KT641807979 KT641809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990913&nser=0995&ncat=furniture',
     'KT641900707 KT641901616 KT641901818 KT641902121 KT641902222 KT641903030 KT641904343 KT641904949 ' ||
     'KT641907575 KT641907979 KT641909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990914&nser=0995&ncat=furniture',
     'KT642000707 KT642001616 KT642001818 KT642002121 KT642002222 KT642003030 KT642004343 KT642004949 ' ||
     'KT642007575 KT642007979 KT642009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990915&nser=0995&ncat=furniture',
     'KT642100707 KT642101616 KT642101818 KT642102121 KT642102222 KT642103030 KT642104343 KT642104949 ' ||
     'KT642107575 KT642107979 KT642109191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990916&nser=0995&ncat=furniture',
     'KT642800707 KT642801616 KT642801818 KT642802121 KT642802222 KT642803030 KT642804343 KT642804949 ' ||
     'KT642807575 KT642807979 KT642809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990917&nser=0995&ncat=furniture',
     'KT642900707 KT642901616 KT642901818 KT642902121 KT642902222 KT642903030 KT642904343 KT642904949 ' ||
     'KT642907575 KT642907979 KT642909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990918&nser=0995&ncat=furniture',
     'KT643000707 KT643001616 KT643001818 KT643002121 KT643002222 KT643003030 KT643004343 KT643004949 ' ||
     'KT643007575 KT643007979 KT643009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990919&nser=0995&ncat=furniture',
     'KT643100707 KT643101616 KT643101818 KT643102121 KT643102222 KT643103030 KT643104343 KT643104949 ' ||
     'KT643107575 KT643107979 KT643109191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990920&nser=0995&ncat=furniture',
     'KT643200707 KT643201616 KT643201818 KT643202121 KT643202222 KT643203030 KT643204343 KT643204949 ' ||
     'KT643207575 KT643207979 KT643209191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=3990921&nser=0995&ncat=furniture',
     'KT643300707 KT643301616 KT643301818 KT643302121 KT643302222 KT643303030 KT643304343 KT643304949 ' ||
     'KT643307575 KT643307979 KT643309191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4073666&nser=0995&ncat=furniture',
     'KT642200707 KT642201616 KT642201818 KT642202121 KT642202222 KT642203030 KT642204343 KT642204949 ' ||
     'KT642207575 KT642207979 KT642209191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4073676&nser=0995&ncat=furniture',
     'KT642300707 KT642301616 KT642301818 KT642302121 KT642302222 KT642303030 KT642304343 KT642304949 ' ||
     'KT642307575 KT642307979 KT642309191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4073689&nser=0995&ncat=furniture',
     'KT645200707 KT645201616 KT645201818 KT645202121 KT645202222 KT645203030 KT645204343 KT645204949 ' ||
     'KT645207575 KT645207979 KT645209191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4073696&nser=0995&ncat=furniture',
     'KT645300707 KT645301616 KT645301818 KT645302121 KT645302222 KT645303030 KT645304343 KT645304949 ' ||
     'KT645307575 KT645307979 KT645309191'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=411815&nser=2100&ncat=washbasins',
     '0751400000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146740&nser=0151&ncat=washbasins',
     '2353600041 2353600070 2353600071 2353600079'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146763&nser=0151&ncat=accessories',
     '0031091000 0031094600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146768&nser=0151&ncat=accessories',
     '0031021000 0031024600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146780&nser=0151&ncat=accessories',
     '0031031000 0031034600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146783&nser=0151&ncat=accessories',
     '0031041000 0031044600'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146805&nser=0151&ncat=washbasins',
     '2353100041 2353100043 2353100070 2353100071 2353100072 2353100079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146808&nser=0151&ncat=washbasins',
     '2354600041 2354600070'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146812&nser=0151&ncat=washbasins',
     '2355600000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146819&nser=0151&ncat=accessories',
     '0031011000 0031014600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146822&nser=0151&ncat=accessories',
     '0031101000 0031104600'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=4146833&nser=0151&ncat=washbasins',
     '0732450041 0732450070 0732450071 0732450079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=486258&nser=2100&ncat=washbasins',
     '0304100000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=486264&nser=2100&ncat=washbasins',
     '0304700000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=486270&nser=2100&ncat=washbasins',
     '0304800000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510732&nser=0995&ncat=furniture',
     'KT666300707 KT666301616 KT666301818 KT666302121 KT666302222 KT666303030 KT666304343 KT666304949 ' ||
     'KT666307575 KT666307979 KT666309191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510737&nser=0995&ncat=furniture',
     'KT666400707 KT666401616 KT666401818 KT666402121 KT666402222 KT666403030 KT666404343 KT666404949 ' ||
     'KT666407575 KT666407979 KT666409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510744&nser=0995&ncat=furniture',
     'KT666500707 KT666501616 KT666501818 KT666502121 KT666502222 KT666503030 KT666504343 KT666504949 ' ||
     'KT666507575 KT666507979 KT666509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510753&nser=0995&ncat=furniture',
     'KT664300707 KT664301616 KT664301818 KT664302121 KT664302222 KT664303030 KT664304343 KT664304949 ' ||
     'KT664307575 KT664307979 KT664309191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510755&nser=0995&ncat=furniture',
     'KT664400707 KT664401616 KT664401818 KT664402121 KT664402222 KT664403030 KT664404343 KT664404949 ' ||
     'KT664407575 KT664407979 KT664409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510757&nser=0995&ncat=furniture',
     'KT664500707 KT664501616 KT664501818 KT664502121 KT664502222 KT664503030 KT664504343 KT664504949 ' ||
     'KT664507575 KT664507979 KT664509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510762&nser=0995&ncat=furniture',
     'KT666700707 KT666701616 KT666701818 KT666702121 KT666702222 KT666703030 KT666704343 KT666704949 ' ||
     'KT666707575 KT666707979 KT666709191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510764&nser=0995&ncat=furniture',
     'KT666800707 KT666801616 KT666801818 KT666802121 KT666802222 KT666803030 KT666804343 KT666804949 ' ||
     'KT666807575 KT666807979 KT666809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510766&nser=0995&ncat=furniture',
     'KT664700707 KT664701616 KT664701818 KT664702121 KT664702222 KT664703030 KT664704343 KT664704949 ' ||
     'KT664707575 KT664707979 KT664709191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510768&nser=0995&ncat=furniture',
     'KT664800707 KT664801616 KT664801818 KT664802121 KT664802222 KT664803030 KT664804343 KT664804949 ' ||
     'KT664807575 KT664807979 KT664809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510770&nser=0995&ncat=furniture',
     'KT669400707 KT669401616 KT669401818 KT669402121 KT669402222 KT669403030 KT669404343 KT669404949 ' ||
     'KT669407575 KT669407979 KT669409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510786&nser=0995&ncat=furniture',
     'KT679400707 KT679401616 KT679401818 KT679402121 KT679402222 KT679403030 KT679404343 KT679404949 ' ||
     'KT679407575 KT679407979 KT679409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510788&nser=0995&ncat=furniture',
     'KT679500707 KT679501616 KT679501818 KT679502121 KT679502222 KT679503030 KT679504343 KT679504949 ' ||
     'KT679507575 KT679507979 KT679509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510791&nser=0995&ncat=furniture',
     'KT669500707 KT669501616 KT669501818 KT669502121 KT669502222 KT669503030 KT669504343 KT669504949 ' ||
     'KT669507575 KT669507979 KT669509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510794&nser=0995&ncat=furniture',
     'KT669600707 KT669601616 KT669601818 KT669602121 KT669602222 KT669603030 KT669604343 KT669604949 ' ||
     'KT669607575 KT669607979 KT669609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510796&nser=0995&ncat=furniture',
     'KT679600707 KT679601616 KT679601818 KT679602121 KT679602222 KT679603030 KT679604343 KT679604949 ' ||
     'KT679607575 KT679607979 KT679609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510799&nser=0995&ncat=furniture',
     'KT6697B0707 KT6697B1616 KT6697B1818 KT6697B2121 KT6697B2222 KT6697B3030 KT6697B4343 KT6697B4949 ' ||
     'KT6697B7575 KT6697B7979 KT6697B9191 KT6697L0707 KT6697L1616 KT6697L1818 KT6697L2121 KT6697L2222 ' ||
     'KT6697L3030 KT6697L4343 KT6697L4949 KT6697L7575 KT6697L7979 KT6697L9191 KT6697R0707 KT6697R1616 ' ||
     'KT6697R1818 KT6697R2121 KT6697R2222 KT6697R3030 KT6697R4343 KT6697R4949 KT6697R7575 KT6697R7979 ' ||
     'KT6697R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=510801&nser=0995&ncat=furniture',
     'KT6797B0707 KT6797B1616 KT6797B1818 KT6797B2121 KT6797B2222 KT6797B3030 KT6797B4343 KT6797B4949 ' ||
     'KT6797B7575 KT6797B7979 KT6797B9191 KT6797L0707 KT6797L1616 KT6797L1818 KT6797L2121 KT6797L2222 ' ||
     'KT6797L3030 KT6797L4343 KT6797L4949 KT6797L7575 KT6797L7979 KT6797L9191 KT6797R0707 KT6797R1616 ' ||
     'KT6797R1818 KT6797R2121 KT6797R2222 KT6797R3030 KT6797R4343 KT6797R4949 KT6797R7575 KT6797R7979 ' ||
     'KT6797R9191'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5244529&nser=0151&ncat=washbasins',
     '2353800041 2353800070 2353800071 2353800079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5244778&nser=0151&ncat=washbasins',
     '2356600041 2356600070 2356600071 2356600079'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5292054&nser=0151&ncat=accessories',
     '0031111000 0031114600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5292056&nser=0151&ncat=accessories',
     '0031121000 0031124600'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5295707&nser=2105&ncat=urinals',
     '0024090000 0024093200'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529572&nser=0995&ncat=furniture',
     'KT665400707 KT665401616 KT665401818 KT665402121 KT665402222 KT665403030 KT665404343 KT665404949 ' ||
     'KT665407575 KT665407979 KT665409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529574&nser=0995&ncat=furniture',
     'KT675400707 KT675401616 KT675401818 KT675402121 KT675402222 KT675403030 KT675404343 KT675404949 ' ||
     'KT675407575 KT675407979 KT675409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529576&nser=0995&ncat=furniture',
     'KT665500707 KT665501616 KT665501818 KT665502121 KT665502222 KT665503030 KT665504343 KT665504949 ' ||
     'KT665507575 KT665507979 KT665509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529578&nser=0995&ncat=furniture',
     'KT675500707 KT675501616 KT675501818 KT675502121 KT675502222 KT675503030 KT675504343 KT675504949 ' ||
     'KT675507575 KT675507979 KT675509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529580&nser=0995&ncat=furniture',
     'KT665600707 KT665601616 KT665601818 KT665602121 KT665602222 KT665603030 KT665604343 KT665604949 ' ||
     'KT665607575 KT665607979 KT665609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529588&nser=0995&ncat=furniture',
     'KT675600707 KT675601616 KT675601818 KT675602121 KT675602222 KT675603030 KT675604343 KT675604949 ' ||
     'KT675607575 KT675607979 KT675609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529592&nser=0995&ncat=furniture',
     'KT6657B0707 KT6657B1616 KT6657B1818 KT6657B2121 KT6657B2222 KT6657B3030 KT6657B4343 KT6657B4949 ' ||
     'KT6657B7575 KT6657B7979 KT6657B9191 KT6657L0707 KT6657L1616 KT6657L1818 KT6657L2121 KT6657L2222 ' ||
     'KT6657L3030 KT6657L4343 KT6657L4949 KT6657L7575 KT6657L7979 KT6657L9191 KT6657R0707 KT6657R1616 ' ||
     'KT6657R1818 KT6657R2121 KT6657R2222 KT6657R3030 KT6657R4343 KT6657R4949 KT6657R7575 KT6657R7979 ' ||
     'KT6657R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=529626&nser=0995&ncat=furniture',
     'KT6757B0707 KT6757B1616 KT6757B1818 KT6757B2121 KT6757B2222 KT6757B3030 KT6757B4343 KT6757B4949 ' ||
     'KT6757B7575 KT6757B7979 KT6757B9191 KT6757L0707 KT6757L1616 KT6757L1818 KT6757L2121 KT6757L2222 ' ||
     'KT6757L3030 KT6757L4343 KT6757L4949 KT6757L7575 KT6757L7979 KT6757L9191 KT6757R0707 KT6757R1616 ' ||
     'KT6757R1818 KT6757R2121 KT6757R2222 KT6757R3030 KT6757R4343 KT6757R4949 KT6757R7575 KT6757R7979 ' ||
     'KT6757R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=530095&nser=0995&ncat=furniture',
     'KT253700707 KT253701616 KT253701818 KT253702121 KT253702222 KT253703030 KT253704343 KT253704949 ' ||
     'KT253707575 KT253707979 KT253709191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=530098&nser=0995&ncat=furniture',
     'KT1265L0707 KT1265L1616 KT1265L1818 KT1265L2121 KT1265L2222 KT1265L3030 KT1265L4343 KT1265L4949 ' ||
     'KT1265L7575 KT1265L7979 KT1265L9191 KT1265R0707 KT1265R1616 KT1265R1818 KT1265R2121 KT1265R2222 ' ||
     'KT1265R3030 KT1265R4343 KT1265R4949 KT1265R7575 KT1265R7979 KT1265R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=530100&nser=0995&ncat=furniture',
     'KT1267L0707 KT1267L1616 KT1267L1818 KT1267L2121 KT1267L2222 KT1267L3030 KT1267L4343 KT1267L4949 ' ||
     'KT1267L7575 KT1267L7979 KT1267L9191 KT1267R0707 KT1267R1616 KT1267R1818 KT1267R2121 KT1267R2222 ' ||
     'KT1267R3030 KT1267R4343 KT1267R4949 KT1267R7575 KT1267R7979 KT1267R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=530102&nser=0995&ncat=furniture',
     'KT1266L0707 KT1266L1616 KT1266L1818 KT1266L2121 KT1266L2222 KT1266L3030 KT1266L4343 KT1266L4949 ' ||
     'KT1266L7575 KT1266L7979 KT1266L9191 KT1266R0707 KT1266R1616 KT1266R1818 KT1266R2121 KT1266R2222 ' ||
     'KT1266R3030 KT1266R4343 KT1266R4949 KT1266R7575 KT1266R7979 KT1266R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=530105&nser=0995&ncat=furniture',
     'KT2530L0707 KT2530L1616 KT2530L1818 KT2530L2121 KT2530L2222 KT2530L3030 KT2530L4343 KT2530L4949 ' ||
     'KT2530L7575 KT2530L7979 KT2530L9191 KT2530R0707 KT2530R1616 KT2530R1818 KT2530R2121 KT2530R2222 ' ||
     'KT2530R3030 KT2530R4343 KT2530R4949 KT2530R7575 KT2530R7979 KT2530R9191'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5404331&nser=0151&ncat=accessories',
     '0031131000 0031134600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5404335&nser=0151&ncat=accessories',
     '0031141000 0031144600'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=541861&nser=0010&ncat=washbasins',
     '238760AA00 238760AB00 238760AC00 238760AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=541862&nser=0010&ncat=washbasins',
     '238880AA00 238880AB00 238880AC00 238880AF00'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=542577&nser=0010&ncat=toilets',
     '0027290000 0027290800 0027291500 0027293200'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=542579&nser=0010&ncat=toilets',
     '259809AA00 259809AB00 259809AC00 259809AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=542587&nser=0010&ncat=washbasins',
     '238780AA00 238780AB00 238780AC00 238780AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=542618&nser=0010&ncat=bidets',
     '272115AA00 272115AB00 272115AC00 272115AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=543160&nser=0010&ncat=washbasins',
     '039635AA79 039635AB79 039635AC79 039635AF79'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=543161&nser=0010&ncat=washbasins',
     '238980AA00 238980AB00 238980AC00 238980AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=543188&nser=0010&ncat=washbasins',
     '239110AA00 239110AB00 239110AC00 239110AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=543201&nser=0010&ncat=washbasins',
     '239010AA00 239010AB00 239010AC00 239010AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=551527&nser=2100&ncat=toilets',
     '2225090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5632369&nser=0151&ncat=washbasins',
     '2353500041 2353500070 2353500071 2353500079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5632465&nser=0151&ncat=washbasins',
     '2348800041 2348800070 2348800071 2348800079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5632472&nser=0151&ncat=washbasins',
     '2349800041 2349800070 2349800071 2349800079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5632486&nser=0151&ncat=washbasins',
     '2353120041 2353120070 2353120071 2353120079'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=564440&nser=0010&ncat=washbasins',
     '239580AA00 239580AB00 239580AC00 239580AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=564446&nser=0010&ncat=washbasins',
     '099380AA00 099380AB00 099380AC00 099380AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=564452&nser=0010&ncat=washbasins',
     '239480AA00 239480AB00 239480AC00 239480AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=564465&nser=0010&ncat=washbasins',
     '099480AA00 099480AB00 099480AC00 099480AF00'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=564701&nser=2100&ncat=bidets',
     '2280150000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5702698&nser=0211&ncat=furniture',
     'HP494002222 HP4940022220010 HP494003636 HP4940036360010 HP494003939 HP4940039390010 HP494006060 ' ||
     'HP4940060600010 HP494006969 HP4940069690010 HP494007171 HP4940071710010 HP494007575 HP4940075750010 ' ||
     'HP494008080 HP4940080800010 HP494008383 HP4940083830010 HP494008484 HP4940084840010 HP494009292 ' ||
     'HP4940092920010 HP494009898 HP4940098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703527&nser=0211&ncat=furniture',
     'HP496002222 HP4960022220010 HP496003636 HP4960036360010 HP496003939 HP4960039390010 HP496006060 ' ||
     'HP4960060600010 HP496006969 HP4960069690010 HP496007171 HP4960071710010 HP496007575 HP4960075750010 ' ||
     'HP496008080 HP4960080800010 HP496008383 HP4960083830010 HP496008484 HP4960084840010 HP496009292 ' ||
     'HP4960092920010 HP496009898 HP4960098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703729&nser=0211&ncat=furniture',
     'HP494102222 HP4941022220010 HP494103636 HP4941036360010 HP494103939 HP4941039390010 HP494106060 ' ||
     'HP4941060600010 HP494106969 HP4941069690010 HP494107171 HP4941071710010 HP494107575 HP4941075750010 ' ||
     'HP494108080 HP4941080800010 HP494108383 HP4941083830010 HP494108484 HP4941084840010 HP494109292 ' ||
     'HP4941092920010 HP494109898 HP4941098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703731&nser=0211&ncat=furniture',
     'HP496102222 HP4961022220010 HP496103636 HP4961036360010 HP496103939 HP4961039390010 HP496106060 ' ||
     'HP4961060600010 HP496106969 HP4961069690010 HP496107171 HP4961071710010 HP496107575 HP4961075750010 ' ||
     'HP496108080 HP4961080800010 HP496108383 HP4961083830010 HP496108484 HP4961084840010 HP496109292 ' ||
     'HP4961092920010 HP496109898 HP4961098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703732&nser=0211&ncat=furniture',
     'HP497102222 HP4971022220010 HP497103636 HP4971036360010 HP497103939 HP4971039390010 HP497106060 ' ||
     'HP4971060600010 HP497106969 HP4971069690010 HP497107171 HP4971071710010 HP497107575 HP4971075750010 ' ||
     'HP497108080 HP4971080800010 HP497108383 HP4971083830010 HP497108484 HP4971084840010 HP497109292 ' ||
     'HP4971092920010 HP497109898 HP4971098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703738&nser=0211&ncat=furniture',
     'HP4942L2222 HP4942L22220010 HP4942L3636 HP4942L36360010 HP4942L3939 HP4942L39390010 HP4942L6060 ' ||
     'HP4942L60600010 HP4942L6969 HP4942L69690010 HP4942L7171 HP4942L71710010 HP4942L7575 HP4942L75750010 ' ||
     'HP4942L8080 HP4942L80800010 HP4942L8383 HP4942L83830010 HP4942L8484 HP4942L84840010 HP4942L9292 ' ||
     'HP4942L92920010 HP4942L9898 HP4942L98980010 HP4942M2222 HP4942M22220010 HP4942M3636 HP4942M36360010 ' ||
     'HP4942M3939 HP4942M39390010 HP4942M6060 HP4942M60600010 HP4942M6969 HP4942M69690010 HP4942M7171 ' ||
     'HP4942M71710010 HP4942M7575 HP4942M75750010 HP4942M8080 HP4942M80800010 HP4942M8383 HP4942M83830010 ' ||
     'HP4942M8484 HP4942M84840010 HP4942M9292 HP4942M92920010 HP4942M9898 HP4942M98980010 HP4942R2222 ' ||
     'HP4942R22220010 HP4942R3636 HP4942R36360010 HP4942R3939 HP4942R39390010 HP4942R6060 HP4942R60600010 ' ||
     'HP4942R6969 HP4942R69690010 HP4942R7171 HP4942R71710010 HP4942R7575 HP4942R75750010 HP4942R8080 ' ||
     'HP4942R80800010 HP4942R8383 HP4942R83830010 HP4942R8484 HP4942R84840010 HP4942R9292 HP4942R92920010 ' ||
     'HP4942R9898 HP4942R98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703740&nser=0211&ncat=furniture',
     'HP4943B2222 HP4943B22220010 HP4943B3636 HP4943B36360010 HP4943B3939 HP4943B39390010 HP4943B6060 ' ||
     'HP4943B60600010 HP4943B6969 HP4943B69690010 HP4943B7171 HP4943B71710010 HP4943B7575 HP4943B75750010 ' ||
     'HP4943B8080 HP4943B80800010 HP4943B8383 HP4943B83830010 HP4943B8484 HP4943B84840010 HP4943B9292 ' ||
     'HP4943B92920010 HP4943B9898 HP4943B98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703745&nser=0211&ncat=furniture',
     'HP496202222 HP4962022220010 HP496203636 HP4962036360010 HP496203939 HP4962039390010 HP496206060 ' ||
     'HP4962060600010 HP496206969 HP4962069690010 HP496207171 HP4962071710010 HP496207575 HP4962075750010 ' ||
     'HP496208080 HP4962080800010 HP496208383 HP4962083830010 HP496208484 HP4962084840010 HP496209292 ' ||
     'HP4962092920010 HP496209898 HP4962098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703746&nser=0211&ncat=furniture',
     'HP497202222 HP4972022220010 HP497203636 HP4972036360010 HP497203939 HP4972039390010 HP497206060 ' ||
     'HP4972060600010 HP497206969 HP4972069690010 HP497207171 HP4972071710010 HP497207575 HP4972075750010 ' ||
     'HP497208080 HP4972080800010 HP497208383 HP4972083830010 HP497208484 HP4972084840010 HP497209292 ' ||
     'HP4972092920010 HP497209898 HP4972098980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703748&nser=0211&ncat=furniture',
     'HP4944L2222 HP4944L22220010 HP4944L3636 HP4944L36360010 HP4944L3939 HP4944L39390010 HP4944L6060 ' ||
     'HP4944L60600010 HP4944L6969 HP4944L69690010 HP4944L7171 HP4944L71710010 HP4944L7575 HP4944L75750010 ' ||
     'HP4944L8080 HP4944L80800010 HP4944L8383 HP4944L83830010 HP4944L8484 HP4944L84840010 HP4944L9292 ' ||
     'HP4944L92920010 HP4944L9898 HP4944L98980010 HP4944R2222 HP4944R22220010 HP4944R3636 HP4944R36360010 ' ||
     'HP4944R3939 HP4944R39390010 HP4944R6060 HP4944R60600010 HP4944R6969 HP4944R69690010 HP4944R7171 ' ||
     'HP4944R71710010 HP4944R7575 HP4944R75750010 HP4944R8080 HP4944R80800010 HP4944R8383 HP4944R83830010 ' ||
     'HP4944R8484 HP4944R84840010 HP4944R9292 HP4944R92920010 HP4944R9898 HP4944R98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703751&nser=0211&ncat=furniture',
     'HP4946B2222 HP4946B22220010 HP4946B3636 HP4946B36360010 HP4946B3939 HP4946B39390010 HP4946B6060 ' ||
     'HP4946B60600010 HP4946B6969 HP4946B69690010 HP4946B7171 HP4946B71710010 HP4946B7575 HP4946B75750010 ' ||
     'HP4946B8080 HP4946B80800010 HP4946B8383 HP4946B83830010 HP4946B8484 HP4946B84840010 HP4946B9292 ' ||
     'HP4946B92920010 HP4946B9898 HP4946B98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703753&nser=0211&ncat=furniture',
     'HP4963L2222 HP4963L22220010 HP4963L3636 HP4963L36360010 HP4963L3939 HP4963L39390010 HP4963L6060 ' ||
     'HP4963L60600010 HP4963L6969 HP4963L69690010 HP4963L7171 HP4963L71710010 HP4963L7575 HP4963L75750010 ' ||
     'HP4963L8080 HP4963L80800010 HP4963L8383 HP4963L83830010 HP4963L8484 HP4963L84840010 HP4963L9292 ' ||
     'HP4963L92920010 HP4963L9898 HP4963L98980010 HP4963R2222 HP4963R22220010 HP4963R3636 HP4963R36360010 ' ||
     'HP4963R3939 HP4963R39390010 HP4963R6060 HP4963R60600010 HP4963R6969 HP4963R69690010 HP4963R7171 ' ||
     'HP4963R71710010 HP4963R7575 HP4963R75750010 HP4963R8080 HP4963R80800010 HP4963R8383 HP4963R83830010 ' ||
     'HP4963R8484 HP4963R84840010 HP4963R9292 HP4963R92920010 HP4963R9898 HP4963R98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703754&nser=0211&ncat=furniture',
     'HP4973L2222 HP4973L22220010 HP4973L3636 HP4973L36360010 HP4973L3939 HP4973L39390010 HP4973L6060 ' ||
     'HP4973L60600010 HP4973L6969 HP4973L69690010 HP4973L7171 HP4973L71710010 HP4973L7575 HP4973L75750010 ' ||
     'HP4973L8080 HP4973L80800010 HP4973L8383 HP4973L83830010 HP4973L8484 HP4973L84840010 HP4973L9292 ' ||
     'HP4973L92920010 HP4973L9898 HP4973L98980010 HP4973R2222 HP4973R22220010 HP4973R3636 HP4973R36360010 ' ||
     'HP4973R3939 HP4973R39390010 HP4973R6060 HP4973R60600010 HP4973R6969 HP4973R69690010 HP4973R7171 ' ||
     'HP4973R71710010 HP4973R7575 HP4973R75750010 HP4973R8080 HP4973R80800010 HP4973R8383 HP4973R83830010 ' ||
     'HP4973R8484 HP4973R84840010 HP4973R9292 HP4973R92920010 HP4973R9898 HP4973R98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703755&nser=0211&ncat=furniture',
     'HP4964B2222 HP4964B22220010 HP4964B3636 HP4964B36360010 HP4964B3939 HP4964B39390010 HP4964B6060 ' ||
     'HP4964B60600010 HP4964B6969 HP4964B69690010 HP4964B7171 HP4964B71710010 HP4964B7575 HP4964B75750010 ' ||
     'HP4964B8080 HP4964B80800010 HP4964B8383 HP4964B83830010 HP4964B8484 HP4964B84840010 HP4964B9292 ' ||
     'HP4964B92920010 HP4964B9898 HP4964B98980010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5703756&nser=0211&ncat=furniture',
     'HP4974B2222 HP4974B22220010 HP4974B3636 HP4974B36360010 HP4974B3939 HP4974B39390010 HP4974B6060 ' ||
     'HP4974B60600010 HP4974B6969 HP4974B69690010 HP4974B7171 HP4974B71710010 HP4974B7575 HP4974B75750010 ' ||
     'HP4974B8080 HP4974B80800010 HP4974B8383 HP4974B83830010 HP4974B8484 HP4974B84840010 HP4974B9292 ' ||
     'HP4974B92920010 HP4974B9898 HP4974B98980010'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5711991&nser=0211&ncat=washbasins',
     '2359400000 2359401300 2359406100'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5712000&nser=0211&ncat=washbasins',
     '2359600000 2359601300 2359606100'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5712004&nser=0211&ncat=washbasins',
     '2360500000 2360500060 2360501300 2360501360 2360506100 2360506160'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5712011&nser=0211&ncat=washbasins',
     '2360600000 2360600060 2360601300 2360601360 2360606100 2360606160'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714328&nser=0211&ncat=furniture',
     'HP031B02222 HP031B03636 HP031B03939 HP031B06060 HP031B06969 HP031B07171 HP031B07575 HP031B08080 ' ||
     'HP031B08383 HP031B08484 HP031B09292 HP031B09898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714329&nser=0211&ncat=furniture',
     'HP031E02222 HP031E03636 HP031E03939 HP031E06060 HP031E06969 HP031E07171 HP031E07575 HP031E08080 ' ||
     'HP031E08383 HP031E08484 HP031E09292 HP031E09898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714330&nser=0211&ncat=furniture',
     'HP031KL2222 HP031KL3636 HP031KL3939 HP031KL6060 HP031KL6969 HP031KL7171 HP031KL7575 HP031KL8080 ' ||
     'HP031KL8383 HP031KL8484 HP031KL9292 HP031KL9898 HP031KM2222 HP031KM3636 HP031KM3939 HP031KM6060 ' ||
     'HP031KM6969 HP031KM7171 HP031KM7575 HP031KM8080 HP031KM8383 HP031KM8484 HP031KM9292 HP031KM9898 ' ||
     'HP031KR2222 HP031KR3636 HP031KR3939 HP031KR6060 HP031KR6969 HP031KR7171 HP031KR7575 HP031KR8080 ' ||
     'HP031KR8383 HP031KR8484 HP031KR9292 HP031KR9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714331&nser=0211&ncat=furniture',
     'HP032KB2222 HP032KB3636 HP032KB3939 HP032KB6060 HP032KB6969 HP032KB7171 HP032KB7575 HP032KB8080 ' ||
     'HP032KB8383 HP032KB8484 HP032KB9292 HP032KB9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714332&nser=0211&ncat=furniture',
     'HP031HL2222 HP031HL3636 HP031HL3939 HP031HL6060 HP031HL6969 HP031HL7171 HP031HL7575 HP031HL8080 ' ||
     'HP031HL8383 HP031HL8484 HP031HL9292 HP031HL9898 HP031HR2222 HP031HR3636 HP031HR3939 HP031HR6060 ' ||
     'HP031HR6969 HP031HR7171 HP031HR7575 HP031HR8080 HP031HR8383 HP031HR8484 HP031HR9292 HP031HR9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714333&nser=0211&ncat=furniture',
     'HP032HB2222 HP032HB3636 HP032HB3939 HP032HB6060 HP032HB6969 HP032HB7171 HP032HB7575 HP032HB8080 ' ||
     'HP032HB8383 HP032HB8484 HP032HB9292 HP032HB9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714335&nser=0211&ncat=furniture',
     'HP7480G00000100 HP7480S00000100'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714336&nser=0211&ncat=furniture',
     'HP7481G00000100 HP7481S00000100'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714994&nser=0151&ncat=accessories',
     '0031151000 0031154600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714995&nser=0151&ncat=accessories',
     '0031161000 0031164600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714996&nser=0151&ncat=accessories',
     '0031171000 0031174600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5714997&nser=0151&ncat=accessories',
     '0031181000 0031184600'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5719344&nser=0211&ncat=furniture',
     'HP7485G00000000 HP7485S00000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5719347&nser=0211&ncat=furniture',
     'HP7486G00000000 HP7486S00000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5719348&nser=0211&ncat=furniture',
     'HP7487G00000000 HP7487S00000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5719353&nser=0211&ncat=furniture',
     'HP1260L2222 HP1260L3636 HP1260L3939 HP1260L6060 HP1260L6969 HP1260L7171 HP1260L7575 HP1260L8080 ' ||
     'HP1260L8383 HP1260L8484 HP1260L9292 HP1260L9898 HP1260R2222 HP1260R3636 HP1260R3939 HP1260R6060 ' ||
     'HP1260R6969 HP1260R7171 HP1260R7575 HP1260R8080 HP1260R8383 HP1260R8484 HP1260R9292 HP1260R9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5719355&nser=0211&ncat=furniture',
     'HP1261L2222 HP1261L3636 HP1261L3939 HP1261L6060 HP1261L6969 HP1261L7171 HP1261L7575 HP1261L8080 ' ||
     'HP1261L8383 HP1261L8484 HP1261L9292 HP1261L9898 HP1261R2222 HP1261R3636 HP1261R3939 HP1261R6060 ' ||
     'HP1261R6969 HP1261R7171 HP1261R7575 HP1261R8080 HP1261R8383 HP1261R8484 HP1261R9292 HP1261R9898'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5730373&nser=2100&ncat=toilets',
     '45270900A1'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=5730374&nser=2105&ncat=toilets',
     '452909AAA1'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=573410&nser=2100&ncat=toilets',
     '2226090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=613327&nser=2100&ncat=washbasins',
     '0305490000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264306&nser=0211&ncat=furniture',
     'HP4345E2222 HP4345E3636 HP4345E3939 HP4345E6060 HP4345E6969 HP4345E7171 HP4345E7575 HP4345E8080 ' ||
     'HP4345E8383 HP4345E8484 HP4345E9292 HP4345E9898 HP4345N2222 HP4345N3636 HP4345N3939 HP4345N6060 ' ||
     'HP4345N6969 HP4345N7171 HP4345N7575 HP4345N8080 HP4345N8383 HP4345N8484 HP4345N9292 HP4345N9898 ' ||
     'HP4345O2222 HP4345O3636 HP4345O3939 HP4345O6060 HP4345O6969 HP4345O7171 HP4345O7575 HP4345O8080 ' ||
     'HP4345O8383 HP4345O8484 HP4345O9292 HP4345O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264310&nser=0211&ncat=furniture',
     'HP4635E2222 HP4635E3636 HP4635E3939 HP4635E6060 HP4635E6969 HP4635E7171 HP4635E7575 HP4635E8080 ' ||
     'HP4635E8383 HP4635E8484 HP4635E9292 HP4635E9898 HP4635N2222 HP4635N3636 HP4635N3939 HP4635N6060 ' ||
     'HP4635N6969 HP4635N7171 HP4635N7575 HP4635N8080 HP4635N8383 HP4635N8484 HP4635N9292 HP4635N9898 ' ||
     'HP4635O2222 HP4635O3636 HP4635O3939 HP4635O6060 HP4635O6969 HP4635O7171 HP4635O7575 HP4635O8080 ' ||
     'HP4635O8383 HP4635O8484 HP4635O9292 HP4635O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264311&nser=0211&ncat=furniture',
     'HP4347E2222 HP4347E3636 HP4347E3939 HP4347E6060 HP4347E6969 HP4347E7171 HP4347E7575 HP4347E8080 ' ||
     'HP4347E8383 HP4347E8484 HP4347E9292 HP4347E9898 HP4347N2222 HP4347N3636 HP4347N3939 HP4347N6060 ' ||
     'HP4347N6969 HP4347N7171 HP4347N7575 HP4347N8080 HP4347N8383 HP4347N8484 HP4347N9292 HP4347N9898 ' ||
     'HP4347O2222 HP4347O3636 HP4347O3939 HP4347O6060 HP4347O6969 HP4347O7171 HP4347O7575 HP4347O8080 ' ||
     'HP4347O8383 HP4347O8484 HP4347O9292 HP4347O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264312&nser=0211&ncat=furniture',
     'HP4348E2222 HP4348E3636 HP4348E3939 HP4348E6060 HP4348E6969 HP4348E7171 HP4348E7575 HP4348E8080 ' ||
     'HP4348E8383 HP4348E8484 HP4348E9292 HP4348E9898 HP4348N2222 HP4348N3636 HP4348N3939 HP4348N6060 ' ||
     'HP4348N6969 HP4348N7171 HP4348N7575 HP4348N8080 HP4348N8383 HP4348N8484 HP4348N9292 HP4348N9898 ' ||
     'HP4348O2222 HP4348O3636 HP4348O3939 HP4348O6060 HP4348O6969 HP4348O7171 HP4348O7575 HP4348O8080 ' ||
     'HP4348O8383 HP4348O8484 HP4348O9292 HP4348O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264313&nser=0211&ncat=furniture',
     'HP4835E2222 HP4835E3636 HP4835E3939 HP4835E6060 HP4835E6969 HP4835E7171 HP4835E7575 HP4835E8080 ' ||
     'HP4835E8383 HP4835E8484 HP4835E9292 HP4835E9898 HP4835N2222 HP4835N3636 HP4835N3939 HP4835N6060 ' ||
     'HP4835N6969 HP4835N7171 HP4835N7575 HP4835N8080 HP4835N8383 HP4835N8484 HP4835N9292 HP4835N9898 ' ||
     'HP4835O2222 HP4835O3636 HP4835O3939 HP4835O6060 HP4835O6969 HP4835O7171 HP4835O7575 HP4835O8080 ' ||
     'HP4835O8383 HP4835O8484 HP4835O9292 HP4835O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264314&nser=0211&ncat=furniture',
     'HP4735E2222 HP4735E3636 HP4735E3939 HP4735E6060 HP4735E6969 HP4735E7171 HP4735E7575 HP4735E8080 ' ||
     'HP4735E8383 HP4735E8484 HP4735E9292 HP4735E9898 HP4735N2222 HP4735N3636 HP4735N3939 HP4735N6060 ' ||
     'HP4735N6969 HP4735N7171 HP4735N7575 HP4735N8080 HP4735N8383 HP4735N8484 HP4735N9292 HP4735N9898 ' ||
     'HP4735O2222 HP4735O3636 HP4735O3939 HP4735O6060 HP4735O6969 HP4735O7171 HP4735O7575 HP4735O8080 ' ||
     'HP4735O8383 HP4735O8484 HP4735O9292 HP4735O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264315&nser=0211&ncat=furniture',
     'HP4837E2222 HP4837E3636 HP4837E3939 HP4837E6060 HP4837E6969 HP4837E7171 HP4837E7575 HP4837E8080 ' ||
     'HP4837E8383 HP4837E8484 HP4837E9292 HP4837E9898 HP4837N2222 HP4837N3636 HP4837N3939 HP4837N6060 ' ||
     'HP4837N6969 HP4837N7171 HP4837N7575 HP4837N8080 HP4837N8383 HP4837N8484 HP4837N9292 HP4837N9898 ' ||
     'HP4837O2222 HP4837O3636 HP4837O3939 HP4837O6060 HP4837O6969 HP4837O7171 HP4837O7575 HP4837O8080 ' ||
     'HP4837O8383 HP4837O8484 HP4837O9292 HP4837O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264316&nser=0211&ncat=furniture',
     'HP4838E2222 HP4838E3636 HP4838E3939 HP4838E6060 HP4838E6969 HP4838E7171 HP4838E7575 HP4838E8080 ' ||
     'HP4838E8383 HP4838E8484 HP4838E9292 HP4838E9898 HP4838N2222 HP4838N3636 HP4838N3939 HP4838N6060 ' ||
     'HP4838N6969 HP4838N7171 HP4838N7575 HP4838N8080 HP4838N8383 HP4838N8484 HP4838N9292 HP4838N9898 ' ||
     'HP4838O2222 HP4838O3636 HP4838O3939 HP4838O6060 HP4838O6969 HP4838O7171 HP4838O7575 HP4838O8080 ' ||
     'HP4838O8383 HP4838O8484 HP4838O9292 HP4838O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264317&nser=0211&ncat=furniture',
     'HP4840E2222 HP4840E3636 HP4840E3939 HP4840E6060 HP4840E6969 HP4840E7171 HP4840E7575 HP4840E8080 ' ||
     'HP4840E8383 HP4840E8484 HP4840E9292 HP4840E9898 HP4840N2222 HP4840N3636 HP4840N3939 HP4840N6060 ' ||
     'HP4840N6969 HP4840N7171 HP4840N7575 HP4840N8080 HP4840N8383 HP4840N8484 HP4840N9292 HP4840N9898 ' ||
     'HP4840O2222 HP4840O3636 HP4840O3939 HP4840O6060 HP4840O6969 HP4840O7171 HP4840O7575 HP4840O8080 ' ||
     'HP4840O8383 HP4840O8484 HP4840O9292 HP4840O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264318&nser=0211&ncat=furniture',
     'HP4740E2222 HP4740E3636 HP4740E3939 HP4740E6060 HP4740E6969 HP4740E7171 HP4740E7575 HP4740E8080 ' ||
     'HP4740E8383 HP4740E8484 HP4740E9292 HP4740E9898 HP4740N2222 HP4740N3636 HP4740N3939 HP4740N6060 ' ||
     'HP4740N6969 HP4740N7171 HP4740N7575 HP4740N8080 HP4740N8383 HP4740N8484 HP4740N9292 HP4740N9898 ' ||
     'HP4740O2222 HP4740O3636 HP4740O3939 HP4740O6060 HP4740O6969 HP4740O7171 HP4740O7575 HP4740O8080 ' ||
     'HP4740O8383 HP4740O8484 HP4740O9292 HP4740O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264319&nser=0211&ncat=furniture',
     'HP4842E2222 HP4842E3636 HP4842E3939 HP4842E6060 HP4842E6969 HP4842E7171 HP4842E7575 HP4842E8080 ' ||
     'HP4842E8383 HP4842E8484 HP4842E9292 HP4842E9898 HP4842N2222 HP4842N3636 HP4842N3939 HP4842N6060 ' ||
     'HP4842N6969 HP4842N7171 HP4842N7575 HP4842N8080 HP4842N8383 HP4842N8484 HP4842N9292 HP4842N9898 ' ||
     'HP4842O2222 HP4842O3636 HP4842O3939 HP4842O6060 HP4842O6969 HP4842O7171 HP4842O7575 HP4842O8080 ' ||
     'HP4842O8383 HP4842O8484 HP4842O9292 HP4842O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264320&nser=0211&ncat=furniture',
     'HP4843E2222 HP4843E3636 HP4843E3939 HP4843E6060 HP4843E6969 HP4843E7171 HP4843E7575 HP4843E8080 ' ||
     'HP4843E8383 HP4843E8484 HP4843E9292 HP4843E9898 HP4843N2222 HP4843N3636 HP4843N3939 HP4843N6060 ' ||
     'HP4843N6969 HP4843N7171 HP4843N7575 HP4843N8080 HP4843N8383 HP4843N8484 HP4843N9292 HP4843N9898 ' ||
     'HP4843O2222 HP4843O3636 HP4843O3939 HP4843O6060 HP4843O6969 HP4843O7171 HP4843O7575 HP4843O8080 ' ||
     'HP4843O8383 HP4843O8484 HP4843O9292 HP4843O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264360&nser=0211&ncat=furniture',
     'HP4637E2222 HP4637E3636 HP4637E3939 HP4637E6060 HP4637E6969 HP4637E7171 HP4637E7575 HP4637E8080 ' ||
     'HP4637E8383 HP4637E8484 HP4637E9292 HP4637E9898 HP4637N2222 HP4637N3636 HP4637N3939 HP4637N6060 ' ||
     'HP4637N6969 HP4637N7171 HP4637N7575 HP4637N8080 HP4637N8383 HP4637N8484 HP4637N9292 HP4637N9898 ' ||
     'HP4637O2222 HP4637O3636 HP4637O3939 HP4637O6060 HP4637O6969 HP4637O7171 HP4637O7575 HP4637O8080 ' ||
     'HP4637O8383 HP4637O8484 HP4637O9292 HP4637O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264361&nser=0211&ncat=furniture',
     'HP4638E2222 HP4638E3636 HP4638E3939 HP4638E6060 HP4638E6969 HP4638E7171 HP4638E7575 HP4638E8080 ' ||
     'HP4638E8383 HP4638E8484 HP4638E9292 HP4638E9898 HP4638N2222 HP4638N3636 HP4638N3939 HP4638N6060 ' ||
     'HP4638N6969 HP4638N7171 HP4638N7575 HP4638N8080 HP4638N8383 HP4638N8484 HP4638N9292 HP4638N9898 ' ||
     'HP4638O2222 HP4638O3636 HP4638O3939 HP4638O6060 HP4638O6969 HP4638O7171 HP4638O7575 HP4638O8080 ' ||
     'HP4638O8383 HP4638O8484 HP4638O9292 HP4638O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264362&nser=0211&ncat=furniture',
     'HP4737E2222 HP4737E3636 HP4737E3939 HP4737E6060 HP4737E6969 HP4737E7171 HP4737E7575 HP4737E8080 ' ||
     'HP4737E8383 HP4737E8484 HP4737E9292 HP4737E9898 HP4737N2222 HP4737N3636 HP4737N3939 HP4737N6060 ' ||
     'HP4737N6969 HP4737N7171 HP4737N7575 HP4737N8080 HP4737N8383 HP4737N8484 HP4737N9292 HP4737N9898 ' ||
     'HP4737O2222 HP4737O3636 HP4737O3939 HP4737O6060 HP4737O6969 HP4737O7171 HP4737O7575 HP4737O8080 ' ||
     'HP4737O8383 HP4737O8484 HP4737O9292 HP4737O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264363&nser=0211&ncat=furniture',
     'HP4738E2222 HP4738E3636 HP4738E3939 HP4738E6060 HP4738E6969 HP4738E7171 HP4738E7575 HP4738E8080 ' ||
     'HP4738E8383 HP4738E8484 HP4738E9292 HP4738E9898 HP4738N2222 HP4738N3636 HP4738N3939 HP4738N6060 ' ||
     'HP4738N6969 HP4738N7171 HP4738N7575 HP4738N8080 HP4738N8383 HP4738N8484 HP4738N9292 HP4738N9898 ' ||
     'HP4738O2222 HP4738O3636 HP4738O3939 HP4738O6060 HP4738O6969 HP4738O7171 HP4738O7575 HP4738O8080 ' ||
     'HP4738O8383 HP4738O8484 HP4738O9292 HP4738O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264364&nser=0211&ncat=furniture',
     'HP4742E2222 HP4742E3636 HP4742E3939 HP4742E6060 HP4742E6969 HP4742E7171 HP4742E7575 HP4742E8080 ' ||
     'HP4742E8383 HP4742E8484 HP4742E9292 HP4742E9898 HP4742N2222 HP4742N3636 HP4742N3939 HP4742N6060 ' ||
     'HP4742N6969 HP4742N7171 HP4742N7575 HP4742N8080 HP4742N8383 HP4742N8484 HP4742N9292 HP4742N9898 ' ||
     'HP4742O2222 HP4742O3636 HP4742O3939 HP4742O6060 HP4742O6969 HP4742O7171 HP4742O7575 HP4742O8080 ' ||
     'HP4742O8383 HP4742O8484 HP4742O9292 HP4742O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6264365&nser=0211&ncat=furniture',
     'HP4743E2222 HP4743E3636 HP4743E3939 HP4743E6060 HP4743E6969 HP4743E7171 HP4743E7575 HP4743E8080 ' ||
     'HP4743E8383 HP4743E8484 HP4743E9292 HP4743E9898 HP4743N2222 HP4743N3636 HP4743N3939 HP4743N6060 ' ||
     'HP4743N6969 HP4743N7171 HP4743N7575 HP4743N8080 HP4743N8383 HP4743N8484 HP4743N9292 HP4743N9898 ' ||
     'HP4743O2222 HP4743O3636 HP4743O3939 HP4743O6060 HP4743O6969 HP4743O7171 HP4743O7575 HP4743O8080 ' ||
     'HP4743O8383 HP4743O8484 HP4743O9292 HP4743O9898'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631009&nser=0995&ncat=furniture',
     'KT6629L0707 KT6629L1616 KT6629L1818 KT6629L2121 KT6629L2222 KT6629L3030 KT6629L4343 KT6629L4949 ' ||
     'KT6629L7575 KT6629L7979 KT6629L9191 KT6629R0707 KT6629R1616 KT6629R1818 KT6629R2121 KT6629R2222 ' ||
     'KT6629R3030 KT6629R4343 KT6629R4949 KT6629R7575 KT6629R7979 KT6629R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631043&nser=0995&ncat=furniture',
     'KT6630L0707 KT6630L1616 KT6630L1818 KT6630L2121 KT6630L2222 KT6630L3030 KT6630L4343 KT6630L4949 ' ||
     'KT6630L7575 KT6630L7979 KT6630L9191 KT6630R0707 KT6630R1616 KT6630R1818 KT6630R2121 KT6630R2222 ' ||
     'KT6630R3030 KT6630R4343 KT6630R4949 KT6630R7575 KT6630R7979 KT6630R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631063&nser=0995&ncat=furniture',
     'KT668500707 KT668501616 KT668501818 KT668502121 KT668502222 KT668503030 KT668504343 KT668504949 ' ||
     'KT668507575 KT668507979 KT668509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631069&nser=0995&ncat=furniture',
     'KT668600707 KT668601616 KT668601818 KT668602121 KT668602222 KT668603030 KT668604343 KT668604949 ' ||
     'KT668607575 KT668607979 KT668609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631071&nser=0995&ncat=furniture',
     'KT668700707 KT668701616 KT668701818 KT668702121 KT668702222 KT668703030 KT668704343 KT668704949 ' ||
     'KT668707575 KT668707979 KT668709191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631076&nser=0995&ncat=furniture',
     'KT668800707 KT668801616 KT668801818 KT668802121 KT668802222 KT668803030 KT668804343 KT668804949 ' ||
     'KT668807575 KT668807979 KT668809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631107&nser=0995&ncat=furniture',
     'KT668900707 KT668901616 KT668901818 KT668902121 KT668902222 KT668903030 KT668904343 KT668904949 ' ||
     'KT668907575 KT668907979 KT668909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631139&nser=0995&ncat=furniture',
     'KT663500707 KT663501616 KT663501818 KT663502121 KT663502222 KT663503030 KT663504343 KT663504949 ' ||
     'KT663507575 KT663507979 KT663509191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631141&nser=0995&ncat=furniture',
     'KT663600707 KT663601616 KT663601818 KT663602121 KT663602222 KT663603030 KT663604343 KT663604949 ' ||
     'KT663607575 KT663607979 KT663609191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631143&nser=0995&ncat=furniture',
     'KT663700707 KT663701616 KT663701818 KT663702121 KT663702222 KT663703030 KT663704343 KT663704949 ' ||
     'KT663707575 KT663707979 KT663709191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631145&nser=0995&ncat=furniture',
     'KT663800707 KT663801616 KT663801818 KT663802121 KT663802222 KT663803030 KT663804343 KT663804949 ' ||
     'KT663807575 KT663807979 KT663809191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631147&nser=0995&ncat=furniture',
     'KT663900707 KT663901616 KT663901818 KT663902121 KT663902222 KT663903030 KT663904343 KT663904949 ' ||
     'KT663907575 KT663907979 KT663909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631149&nser=0995&ncat=furniture',
     'KT669000707 KT669001616 KT669001818 KT669002121 KT669002222 KT669003030 KT669004343 KT669004949 ' ||
     'KT669007575 KT669007979 KT669009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631154&nser=0995&ncat=furniture',
     'KT669100707 KT669101616 KT669101818 KT669102121 KT669102222 KT669103030 KT669104343 KT669104949 ' ||
     'KT669107575 KT669107979 KT669109191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631156&nser=0995&ncat=furniture',
     'KT669200707 KT669201616 KT669201818 KT669202121 KT669202222 KT669203030 KT669204343 KT669204949 ' ||
     'KT669207575 KT669207979 KT669209191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631158&nser=0995&ncat=furniture',
     'KT664000707 KT664001616 KT664001818 KT664002121 KT664002222 KT664003030 KT664004343 KT664004949 ' ||
     'KT664007575 KT664007979 KT664009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631160&nser=0995&ncat=furniture',
     'KT664100707 KT664101616 KT664101818 KT664102121 KT664102222 KT664103030 KT664104343 KT664104949 ' ||
     'KT664107575 KT664107979 KT664109191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=631162&nser=0995&ncat=furniture',
     'KT664200707 KT664201616 KT664201818 KT664202121 KT664202222 KT664203030 KT664204343 KT664204949 ' ||
     'KT664207575 KT664207979 KT664209191'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6432179&nser=2105&ncat=toilets',
     '0020110000 0020113200'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6477163&nser=0995&ncat=furniture',
     'KT640400707 KT640401616 KT640401818 KT640402121 KT640402222 KT640403030 KT640404343 KT640404949 ' ||
     'KT640407575 KT640407979 KT640409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6477164&nser=0995&ncat=furniture',
     'KT644400707 KT644400909 KT644401616 KT644401818 KT644402121 KT644402222 KT644403030 KT644404343 ' ||
     'KT644404949 KT644407575 KT644407979 KT644409191'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6477252&nser=0151&ncat=washbasins',
     '2356500041 2356500070 2356500071 2356500079'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6480721&nser=0151&ncat=accessories',
     '0031321000 0031324600'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6480724&nser=0151&ncat=accessories',
     '0031331000 0031334600'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654375&nser=0010&ncat=bathtubs',
     '700552000000000 700552460000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654377&nser=0010&ncat=bathtubs',
     '700551000000000 700551460000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654378&nser=0010&ncat=bathtubs',
     '700550000000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654387&nser=0010&ncat=bathtubs',
     '700549000000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654388&nser=0010&ncat=bathtubs',
     '700548000000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654389&nser=0010&ncat=bathtubs',
     '700547000000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654390&nser=0010&ncat=bathtubs',
     '700546000000000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=654391&nser=0010&ncat=bathtubs',
     '700545000000000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6551858&nser=2105&ncat=toilets',
     '457909AAA1'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=657480&nser=2100&ncat=toilets',
     '2227090000 2227092000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=666515&nser=2100&ncat=washbasins',
     '0305430000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699713&nser=0211&ncat=furniture',
     'HP4639E22220000 HP4639E36360000 HP4639E39390000 HP4639E60600000 HP4639E69690000 HP4639E71710000 ' ||
     'HP4639E75750000 HP4639E80800000 HP4639E83830000 HP4639E84840000 HP4639E92920000 HP4639E98980000 ' ||
     'HP4639N22220000 HP4639N36360000 HP4639N39390000 HP4639N60600000 HP4639N69690000 HP4639N71710000 ' ||
     'HP4639N75750000 HP4639N80800000 HP4639N83830000 HP4639N84840000 HP4639N92920000 HP4639N98980000 ' ||
     'HP4639O22220000 HP4639O36360000 HP4639O39390000 HP4639O60600000 HP4639O69690000 HP4639O71710000 ' ||
     'HP4639O75750000 HP4639O80800000 HP4639O83830000 HP4639O84840000 HP4639O92920000 HP4639O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699715&nser=0211&ncat=furniture',
     'HP4349E22220000 HP4349E36360000 HP4349E39390000 HP4349E60600000 HP4349E69690000 HP4349E71710000 ' ||
     'HP4349E75750000 HP4349E80800000 HP4349E83830000 HP4349E84840000 HP4349E92920000 HP4349E98980000 ' ||
     'HP4349N22220000 HP4349N36360000 HP4349N39390000 HP4349N60600000 HP4349N69690000 HP4349N71710000 ' ||
     'HP4349N75750000 HP4349N80800000 HP4349N83830000 HP4349N84840000 HP4349N92920000 HP4349N98980000 ' ||
     'HP4349O22220000 HP4349O36360000 HP4349O39390000 HP4349O60600000 HP4349O69690000 HP4349O71710000 ' ||
     'HP4349O75750000 HP4349O80800000 HP4349O83830000 HP4349O84840000 HP4349O92920000 HP4349O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699716&nser=0211&ncat=furniture',
     'HP4739E22220000 HP4739E36360000 HP4739E39390000 HP4739E60600000 HP4739E69690000 HP4739E71710000 ' ||
     'HP4739E75750000 HP4739E80800000 HP4739E83830000 HP4739E84840000 HP4739E92920000 HP4739E98980000 ' ||
     'HP4739N22220000 HP4739N36360000 HP4739N39390000 HP4739N60600000 HP4739N69690000 HP4739N71710000 ' ||
     'HP4739N75750000 HP4739N80800000 HP4739N83830000 HP4739N84840000 HP4739N92920000 HP4739N98980000 ' ||
     'HP4739O22220000 HP4739O36360000 HP4739O39390000 HP4739O60600000 HP4739O69690000 HP4739O71710000 ' ||
     'HP4739O75750000 HP4739O80800000 HP4739O83830000 HP4739O84840000 HP4739O92920000 HP4739O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699717&nser=0211&ncat=furniture',
     'HP4744E22220000 HP4744E36360000 HP4744E39390000 HP4744E60600000 HP4744E69690000 HP4744E71710000 ' ||
     'HP4744E75750000 HP4744E80800000 HP4744E83830000 HP4744E84840000 HP4744E92920000 HP4744E98980000 ' ||
     'HP4744N22220000 HP4744N36360000 HP4744N39390000 HP4744N60600000 HP4744N69690000 HP4744N71710000 ' ||
     'HP4744N75750000 HP4744N80800000 HP4744N83830000 HP4744N84840000 HP4744N92920000 HP4744N98980000 ' ||
     'HP4744O22220000 HP4744O36360000 HP4744O39390000 HP4744O60600000 HP4744O69690000 HP4744O71710000 ' ||
     'HP4744O75750000 HP4744O80800000 HP4744O83830000 HP4744O84840000 HP4744O92920000 HP4744O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699718&nser=0211&ncat=furniture',
     'HP4839E22220000 HP4839E36360000 HP4839E39390000 HP4839E60600000 HP4839E69690000 HP4839E71710000 ' ||
     'HP4839E75750000 HP4839E80800000 HP4839E83830000 HP4839E84840000 HP4839E92920000 HP4839E98980000 ' ||
     'HP4839N22220000 HP4839N36360000 HP4839N39390000 HP4839N60600000 HP4839N69690000 HP4839N71710000 ' ||
     'HP4839N75750000 HP4839N80800000 HP4839N83830000 HP4839N84840000 HP4839N92920000 HP4839N98980000 ' ||
     'HP4839O22220000 HP4839O36360000 HP4839O39390000 HP4839O60600000 HP4839O69690000 HP4839O71710000 ' ||
     'HP4839O75750000 HP4839O80800000 HP4839O83830000 HP4839O84840000 HP4839O92920000 HP4839O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6699719&nser=0211&ncat=furniture',
     'HP4844E22220000 HP4844E36360000 HP4844E39390000 HP4844E60600000 HP4844E69690000 HP4844E71710000 ' ||
     'HP4844E75750000 HP4844E80800000 HP4844E83830000 HP4844E84840000 HP4844E92920000 HP4844E98980000 ' ||
     'HP4844N22220000 HP4844N36360000 HP4844N39390000 HP4844N60600000 HP4844N69690000 HP4844N71710000 ' ||
     'HP4844N75750000 HP4844N80800000 HP4844N83830000 HP4844N84840000 HP4844N92920000 HP4844N98980000 ' ||
     'HP4844O22220000 HP4844O36360000 HP4844O39390000 HP4844O60600000 HP4844O69690000 HP4844O71710000 ' ||
     'HP4844O75750000 HP4844O80800000 HP4844O83830000 HP4844O84840000 HP4844O92920000 HP4844O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715200&nser=0211&ncat=furniture',
     'HP4640O22220000 HP4640O36360000 HP4640O39390000 HP4640O60600000 HP4640O69690000 HP4640O71710000 ' ||
     'HP4640O75750000 HP4640O80800000 HP4640O83830000 HP4640O84840000 HP4640O92920000 HP4640O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715210&nser=0211&ncat=furniture',
     'HP4759O22220000 HP4759O36360000 HP4759O39390000 HP4759O60600000 HP4759O69690000 HP4759O71710000 ' ||
     'HP4759O75750000 HP4759O80800000 HP4759O83830000 HP4759O84840000 HP4759O92920000 HP4759O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715235&nser=0211&ncat=furniture',
     'HP4764O22220000 HP4764O36360000 HP4764O39390000 HP4764O60600000 HP4764O69690000 HP4764O71710000 ' ||
     'HP4764O75750000 HP4764O80800000 HP4764O83830000 HP4764O84840000 HP4764O92920000 HP4764O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715243&nser=0211&ncat=furniture',
     'HP4379O22220000 HP4379O36360000 HP4379O39390000 HP4379O60600000 HP4379O69690000 HP4379O71710000 ' ||
     'HP4379O75750000 HP4379O80800000 HP4379O83830000 HP4379O84840000 HP4379O92920000 HP4379O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715252&nser=0211&ncat=furniture',
     'HP4849O22220000 HP4849O36360000 HP4849O39390000 HP4849O60600000 HP4849O69690000 HP4849O71710000 ' ||
     'HP4849O75750000 HP4849O80800000 HP4849O83830000 HP4849O84840000 HP4849O92920000 HP4849O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715258&nser=0211&ncat=furniture',
     'HP4854O22220000 HP4854O36360000 HP4854O39390000 HP4854O60600000 HP4854O69690000 HP4854O71710000 ' ||
     'HP4854O75750000 HP4854O80800000 HP4854O83830000 HP4854O84840000 HP4854O92920000 HP4854O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715286&nser=0211&ncat=furniture',
     'HP4633N22220000 HP4633N36360000 HP4633N39390000 HP4633N60600000 HP4633N69690000 HP4633N71710000 ' ||
     'HP4633N75750000 HP4633N80800000 HP4633N83830000 HP4633N84840000 HP4633N92920000 HP4633N98980000 ' ||
     'HP4633O22220000 HP4633O36360000 HP4633O39390000 HP4633O60600000 HP4633O69690000 HP4633O71710000 ' ||
     'HP4633O75750000 HP4633O80800000 HP4633O83830000 HP4633O84840000 HP4633O92920000 HP4633O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715396&nser=0211&ncat=furniture',
     'HP4634N22220000 HP4634N36360000 HP4634N39390000 HP4634N60600000 HP4634N69690000 HP4634N71710000 ' ||
     'HP4634N75750000 HP4634N80800000 HP4634N83830000 HP4634N84840000 HP4634N92920000 HP4634N98980000 ' ||
     'HP4634O22220000 HP4634O36360000 HP4634O39390000 HP4634O60600000 HP4634O69690000 HP4634O71710000 ' ||
     'HP4634O75750000 HP4634O80800000 HP4634O83830000 HP4634O84840000 HP4634O92920000 HP4634O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715405&nser=0211&ncat=furniture',
     'HP4340N22220000 HP4340N36360000 HP4340N39390000 HP4340N60600000 HP4340N69690000 HP4340N71710000 ' ||
     'HP4340N75750000 HP4340N80800000 HP4340N83830000 HP4340N84840000 HP4340N92920000 HP4340N98980000 ' ||
     'HP4340O22220000 HP4340O36360000 HP4340O39390000 HP4340O60600000 HP4340O69690000 HP4340O71710000 ' ||
     'HP4340O75750000 HP4340O80800000 HP4340O83830000 HP4340O84840000 HP4340O92920000 HP4340O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715414&nser=0211&ncat=furniture',
     'HP4344N22220000 HP4344N36360000 HP4344N39390000 HP4344N60600000 HP4344N69690000 HP4344N71710000 ' ||
     'HP4344N75750000 HP4344N80800000 HP4344N83830000 HP4344N84840000 HP4344N92920000 HP4344N98980000 ' ||
     'HP4344O22220000 HP4344O36360000 HP4344O39390000 HP4344O60600000 HP4344O69690000 HP4344O71710000 ' ||
     'HP4344O75750000 HP4344O80800000 HP4344O83830000 HP4344O84840000 HP4344O92920000 HP4344O98980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715490&nser=0211&ncat=furniture',
     'HP4385022220000 HP4385036360000 HP4385039390000 HP4385060600000 HP4385069690000 HP4385071710000 ' ||
     'HP4385075750000 HP4385080800000 HP4385083830000 HP4385084840000 HP4385092920000 HP4385098980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715492&nser=0211&ncat=furniture',
     'HP4384022220000 HP4384036360000 HP4384039390000 HP4384060600000 HP4384069690000 HP4384071710000 ' ||
     'HP4384075750000 HP4384080800000 HP4384083830000 HP4384084840000 HP4384092920000 HP4384098980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715568&nser=0211&ncat=furniture',
     'HP4386022220000 HP4386036360000 HP4386039390000 HP4386060600000 HP4386069690000 HP4386071710000 ' ||
     'HP4386075750000 HP4386080800000 HP4386083830000 HP4386084840000 HP4386092920000 HP4386098980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715588&nser=0211&ncat=furniture',
     'HP4387022220000 HP4387036360000 HP4387039390000 HP4387060600000 HP4387069690000 HP4387071710000 ' ||
     'HP4387075750000 HP4387080800000 HP4387083830000 HP4387084840000 HP4387092920000 HP4387098980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715601&nser=0211&ncat=furniture',
     'HP4388022220000 HP4388036360000 HP4388039390000 HP4388060600000 HP4388069690000 HP4388071710000 ' ||
     'HP4388075750000 HP4388080800000 HP4388083830000 HP4388084840000 HP4388092920000 HP4388098980000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6715615&nser=0211&ncat=furniture',
     'HP4389022220000 HP4389036360000 HP4389039390000 HP4389060600000 HP4389069690000 HP4389071710000 ' ||
     'HP4389075750000 HP4389080800000 HP4389083830000 HP4389084840000 HP4389092920000 HP4389098980000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6781457&nser=0144&ncat=washbasins',
     '2379652000 2379653000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6781459&nser=0144&ncat=washbasins',
     '2381552071 2381553071'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6781461&nser=0144&ncat=washbasins',
     '2381652071 2381653071'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6781462&nser=0144&ncat=washbasins',
     '2381102071 2381103071'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6842035&nser=0144&ncat=washbasins',
     '2380462041 2380462071 2380463041 2380463071'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6842036&nser=0144&ncat=washbasins',
     '2660113272'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6842037&nser=0144&ncat=washbasins',
     '2660133272'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6866926&nser=0949&ncat=furniture',
     'K25080007070000 K25080016160000 K25080018180000 K25080021210000 K25080022220000 K25080030300000 ' ||
     'K25080043430000 K25080049490000 K25080055550000 K25080075750000 K25080079790000 K25080080800000 ' ||
     'K25080083830000 K25080084840000 K25080091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867389&nser=0949&ncat=furniture',
     'K25280007070000 K25280016160000 K25280018180000 K25280021210000 K25280022220000 K25280030300000 ' ||
     'K25280043430000 K25280049490000 K25280055550000 K25280075750000 K25280079790000 K25280080800000 ' ||
     'K25280083830000 K25280084840000 K25280091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867391&nser=0949&ncat=furniture',
     'K25082007070000 K25082016160000 K25082018180000 K25082021210000 K25082022220000 K25082030300000 ' ||
     'K25082043430000 K25082049490000 K25082055550000 K25082075750000 K25082079790000 K25082080800000 ' ||
     'K25082083830000 K25082084840000 K25082091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867392&nser=0949&ncat=furniture',
     'K25083007070000 K25083016160000 K25083018180000 K25083021210000 K25083022220000 K25083030300000 ' ||
     'K25083043430000 K25083049490000 K25083055550000 K25083075750000 K25083079790000 K25083080800000 ' ||
     'K25083083830000 K25083084840000 K25083091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867393&nser=0949&ncat=furniture',
     'K25084007070000 K25084016160000 K25084018180000 K25084021210000 K25084022220000 K25084030300000 ' ||
     'K25084043430000 K25084049490000 K25084055550000 K25084075750000 K25084079790000 K25084080800000 ' ||
     'K25084083830000 K25084084840000 K25084091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867394&nser=0949&ncat=furniture',
     'K25281007070000 K25281016160000 K25281018180000 K25281021210000 K25281022220000 K25281030300000 ' ||
     'K25281043430000 K25281049490000 K25281055550000 K25281075750000 K25281079790000 K25281080800000 ' ||
     'K25281083830000 K25281084840000 K25281091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867395&nser=0949&ncat=furniture',
     'K25282007070000 K25282016160000 K25282018180000 K25282021210000 K25282022220000 K25282030300000 ' ||
     'K25282043430000 K25282049490000 K25282055550000 K25282075750000 K25282079790000 K25282080800000 ' ||
     'K25282083830000 K25282084840000 K25282091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867396&nser=0949&ncat=furniture',
     'K25283007070000 K25283016160000 K25283018180000 K25283021210000 K25283022220000 K25283030300000 ' ||
     'K25283043430000 K25283049490000 K25283055550000 K25283075750000 K25283079790000 K25283080800000 ' ||
     'K25283083830000 K25283084840000 K25283091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867397&nser=0949&ncat=furniture',
     'K25284007070000 K25284016160000 K25284018180000 K25284021210000 K25284022220000 K25284030300000 ' ||
     'K25284043430000 K25284049490000 K25284055550000 K25284075750000 K25284079790000 K25284080800000 ' ||
     'K25284083830000 K25284084840000 K25284091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867398&nser=0949&ncat=furniture',
     'K25285007070000 K25285016160000 K25285018180000 K25285021210000 K25285022220000 K25285030300000 ' ||
     'K25285043430000 K25285049490000 K25285055550000 K25285075750000 K25285079790000 K25285080800000 ' ||
     'K25285083830000 K25285084840000 K25285091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867399&nser=0949&ncat=furniture',
     'K25286007070000 K25286016160000 K25286018180000 K25286021210000 K25286022220000 K25286030300000 ' ||
     'K25286043430000 K25286049490000 K25286055550000 K25286075750000 K25286079790000 K25286080800000 ' ||
     'K25286083830000 K25286084840000 K25286091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867400&nser=0949&ncat=furniture',
     'K25055007070000 K25055016160000 K25055018180000 K25055021210000 K25055022220000 K25055030300000 ' ||
     'K25055043430000 K25055049490000 K25055055550000 K25055075750000 K25055079790000 K25055080800000 ' ||
     'K25055083830000 K25055084840000 K25055091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867401&nser=0949&ncat=furniture',
     'K25056007070000 K25056016160000 K25056018180000 K25056021210000 K25056022220000 K25056030300000 ' ||
     'K25056043430000 K25056049490000 K25056055550000 K25056075750000 K25056079790000 K25056080800000 ' ||
     'K25056083830000 K25056084840000 K25056091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867404&nser=0949&ncat=furniture',
     'K25255007070000 K25255016160000 K25255018180000 K25255021210000 K25255022220000 K25255030300000 ' ||
     'K25255043430000 K25255049490000 K25255055550000 K25255075750000 K25255079790000 K25255080800000 ' ||
     'K25255083830000 K25255084840000 K25255091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867405&nser=0949&ncat=furniture',
     'K25256007070000 K25256016160000 K25256018180000 K25256021210000 K25256022220000 K25256030300000 ' ||
     'K25256043430000 K25256049490000 K25256055550000 K25256075750000 K25256079790000 K25256080800000 ' ||
     'K25256083830000 K25256084840000 K25256091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867406&nser=0949&ncat=furniture',
     'K25060L07070000 K25060L16160000 K25060L18180000 K25060L21210000 K25060L22220000 K25060L30300000 ' ||
     'K25060L43430000 K25060L49490000 K25060L55550000 K25060L75750000 K25060L79790000 K25060L80800000 ' ||
     'K25060L83830000 K25060L84840000 K25060L91910000 K25060R07070000 K25060R16160000 K25060R18180000 ' ||
     'K25060R21210000 K25060R22220000 K25060R30300000 K25060R43430000 K25060R49490000 K25060R55550000 ' ||
     'K25060R75750000 K25060R79790000 K25060R80800000 K25060R83830000 K25060R84840000 K25060R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867407&nser=0949&ncat=furniture',
     'K25061007070000 K25061016160000 K25061018180000 K25061021210000 K25061022220000 K25061030300000 ' ||
     'K25061043430000 K25061049490000 K25061055550000 K25061075750000 K25061079790000 K25061080800000 ' ||
     'K25061083830000 K25061084840000 K25061091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867409&nser=0949&ncat=furniture',
     'K25062007070000 K25062016160000 K25062018180000 K25062021210000 K25062022220000 K25062030300000 ' ||
     'K25062043430000 K25062049490000 K25062055550000 K25062075750000 K25062079790000 K25062080800000 ' ||
     'K25062083830000 K25062084840000 K25062091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867410&nser=0949&ncat=furniture',
     'K25063007070000 K25063016160000 K25063018180000 K25063021210000 K25063022220000 K25063030300000 ' ||
     'K25063043430000 K25063049490000 K25063055550000 K25063075750000 K25063079790000 K25063080800000 ' ||
     'K25063083830000 K25063084840000 K25063091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867411&nser=0949&ncat=furniture',
     'K25064007070000 K25064016160000 K25064018180000 K25064021210000 K25064022220000 K25064030300000 ' ||
     'K25064043430000 K25064049490000 K25064055550000 K25064075750000 K25064079790000 K25064080800000 ' ||
     'K25064083830000 K25064084840000 K25064091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867412&nser=0949&ncat=furniture',
     'K25065007070000 K25065016160000 K25065018180000 K25065021210000 K25065022220000 K25065030300000 ' ||
     'K25065043430000 K25065049490000 K25065055550000 K25065075750000 K25065079790000 K25065080800000 ' ||
     'K25065083830000 K25065084840000 K25065091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867413&nser=0949&ncat=furniture',
     'K25066007070000 K25066016160000 K25066018180000 K25066021210000 K25066022220000 K25066030300000 ' ||
     'K25066043430000 K25066049490000 K25066055550000 K25066075750000 K25066079790000 K25066080800000 ' ||
     'K25066083830000 K25066084840000 K25066091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867414&nser=0949&ncat=furniture',
     'K25261007070000 K25261016160000 K25261018180000 K25261021210000 K25261022220000 K25261030300000 ' ||
     'K25261043430000 K25261049490000 K25261055550000 K25261075750000 K25261079790000 K25261080800000 ' ||
     'K25261083830000 K25261084840000 K25261091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867415&nser=0949&ncat=furniture',
     'K25262007070000 K25262016160000 K25262018180000 K25262021210000 K25262022220000 K25262030300000 ' ||
     'K25262043430000 K25262049490000 K25262055550000 K25262075750000 K25262079790000 K25262080800000 ' ||
     'K25262083830000 K25262084840000 K25262091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867416&nser=0949&ncat=furniture',
     'K25263007070000 K25263016160000 K25263018180000 K25263021210000 K25263022220000 K25263030300000 ' ||
     'K25263043430000 K25263049490000 K25263055550000 K25263075750000 K25263079790000 K25263080800000 ' ||
     'K25263083830000 K25263084840000 K25263091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867417&nser=0949&ncat=furniture',
     'K25264007070000 K25264016160000 K25264018180000 K25264021210000 K25264022220000 K25264030300000 ' ||
     'K25264043430000 K25264049490000 K25264055550000 K25264075750000 K25264079790000 K25264080800000 ' ||
     'K25264083830000 K25264084840000 K25264091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867418&nser=0949&ncat=furniture',
     'K25265007070000 K25265016160000 K25265018180000 K25265021210000 K25265022220000 K25265030300000 ' ||
     'K25265043430000 K25265049490000 K25265055550000 K25265075750000 K25265079790000 K25265080800000 ' ||
     'K25265083830000 K25265084840000 K25265091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867419&nser=0949&ncat=furniture',
     'K25266007070000 K25266016160000 K25266018180000 K25266021210000 K25266022220000 K25266030300000 ' ||
     'K25266043430000 K25266049490000 K25266055550000 K25266075750000 K25266079790000 K25266080800000 ' ||
     'K25266083830000 K25266084840000 K25266091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867420&nser=0949&ncat=furniture',
     'K25267007070000 K25267016160000 K25267018180000 K25267021210000 K25267022220000 K25267030300000 ' ||
     'K25267043430000 K25267049490000 K25267055550000 K25267075750000 K25267079790000 K25267080800000 ' ||
     'K25267083830000 K25267084840000 K25267091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867421&nser=0949&ncat=furniture',
     'K25268007070000 K25268016160000 K25268018180000 K25268021210000 K25268022220000 K25268030300000 ' ||
     'K25268043430000 K25268049490000 K25268055550000 K25268075750000 K25268079790000 K25268080800000 ' ||
     'K25268083830000 K25268084840000 K25268091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867676&nser=0949&ncat=furniture',
     'K25070L07070000 K25070L16160000 K25070L18180000 K25070L21210000 K25070L22220000 K25070L30300000 ' ||
     'K25070L43430000 K25070L49490000 K25070L55550000 K25070L75750000 K25070L79790000 K25070L80800000 ' ||
     'K25070L83830000 K25070L84840000 K25070L91910000 K25070R07070000 K25070R16160000 K25070R18180000 ' ||
     'K25070R21210000 K25070R22220000 K25070R30300000 K25070R43430000 K25070R49490000 K25070R55550000 ' ||
     'K25070R75750000 K25070R79790000 K25070R80800000 K25070R83830000 K25070R84840000 K25070R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867677&nser=0949&ncat=furniture',
     'K25071L07070000 K25071L16160000 K25071L18180000 K25071L21210000 K25071L22220000 K25071L30300000 ' ||
     'K25071L43430000 K25071L49490000 K25071L55550000 K25071L75750000 K25071L79790000 K25071L80800000 ' ||
     'K25071L83830000 K25071L84840000 K25071L91910000 K25071R07070000 K25071R16160000 K25071R18180000 ' ||
     'K25071R21210000 K25071R22220000 K25071R30300000 K25071R43430000 K25071R49490000 K25071R55550000 ' ||
     'K25071R75750000 K25071R79790000 K25071R80800000 K25071R83830000 K25071R84840000 K25071R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867679&nser=0949&ncat=furniture',
     'K25072L07070000 K25072L16160000 K25072L18180000 K25072L21210000 K25072L22220000 K25072L30300000 ' ||
     'K25072L43430000 K25072L49490000 K25072L55550000 K25072L75750000 K25072L79790000 K25072L80800000 ' ||
     'K25072L83830000 K25072L84840000 K25072L91910000 K25072R07070000 K25072R16160000 K25072R18180000 ' ||
     'K25072R21210000 K25072R22220000 K25072R30300000 K25072R43430000 K25072R49490000 K25072R55550000 ' ||
     'K25072R75750000 K25072R79790000 K25072R80800000 K25072R83830000 K25072R84840000 K25072R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867680&nser=0949&ncat=furniture',
     'K25073007070000 K25073016160000 K25073018180000 K25073021210000 K25073022220000 K25073030300000 ' ||
     'K25073043430000 K25073049490000 K25073055550000 K25073075750000 K25073079790000 K25073080800000 ' ||
     'K25073083830000 K25073084840000 K25073091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867681&nser=0949&ncat=furniture',
     'K25273007070000 K25273016160000 K25273018180000 K25273021210000 K25273022220000 K25273030300000 ' ||
     'K25273043430000 K25273049490000 K25273055550000 K25273075750000 K25273079790000 K25273080800000 ' ||
     'K25273083830000 K25273084840000 K25273091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867737&nser=0949&ncat=furniture',
     'K25074007070000 K25074016160000 K25074018180000 K25074021210000 K25074022220000 K25074030300000 ' ||
     'K25074043430000 K25074049490000 K25074055550000 K25074075750000 K25074079790000 K25074080800000 ' ||
     'K25074083830000 K25074084840000 K25074091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867738&nser=0949&ncat=furniture',
     'K25075007070000 K25075016160000 K25075018180000 K25075021210000 K25075022220000 K25075030300000 ' ||
     'K25075043430000 K25075049490000 K25075055550000 K25075075750000 K25075079790000 K25075080800000 ' ||
     'K25075083830000 K25075084840000 K25075091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867739&nser=0949&ncat=furniture',
     'K25076007070000 K25076016160000 K25076018180000 K25076021210000 K25076022220000 K25076030300000 ' ||
     'K25076043430000 K25076049490000 K25076055550000 K25076075750000 K25076079790000 K25076080800000 ' ||
     'K25076083830000 K25076084840000 K25076091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867740&nser=0949&ncat=furniture',
     'K25077007070000 K25077016160000 K25077018180000 K25077021210000 K25077022220000 K25077030300000 ' ||
     'K25077043430000 K25077049490000 K25077055550000 K25077075750000 K25077079790000 K25077080800000 ' ||
     'K25077083830000 K25077084840000 K25077091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867741&nser=0949&ncat=furniture',
     'K25078007070000 K25078016160000 K25078018180000 K25078021210000 K25078022220000 K25078030300000 ' ||
     'K25078043430000 K25078049490000 K25078055550000 K25078075750000 K25078079790000 K25078080800000 ' ||
     'K25078083830000 K25078084840000 K25078091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867742&nser=0949&ncat=furniture',
     'K25079007070000 K25079016160000 K25079018180000 K25079021210000 K25079022220000 K25079030300000 ' ||
     'K25079043430000 K25079049490000 K25079055550000 K25079075750000 K25079079790000 K25079080800000 ' ||
     'K25079083830000 K25079084840000 K25079091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867748&nser=0949&ncat=furniture',
     'K25274007070000 K25274016160000 K25274018180000 K25274021210000 K25274022220000 K25274030300000 ' ||
     'K25274043430000 K25274049490000 K25274055550000 K25274075750000 K25274079790000 K25274080800000 ' ||
     'K25274083830000 K25274084840000 K25274091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867752&nser=0949&ncat=furniture',
     'K25275007070000 K25275016160000 K25275018180000 K25275021210000 K25275022220000 K25275030300000 ' ||
     'K25275043430000 K25275049490000 K25275055550000 K25275075750000 K25275079790000 K25275080800000 ' ||
     'K25275083830000 K25275084840000 K25275091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867753&nser=0949&ncat=furniture',
     'K25276007070000 K25276016160000 K25276018180000 K25276021210000 K25276022220000 K25276030300000 ' ||
     'K25276043430000 K25276049490000 K25276055550000 K25276075750000 K25276079790000 K25276080800000 ' ||
     'K25276083830000 K25276084840000 K25276091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867754&nser=0949&ncat=furniture',
     'K25277007070000 K25277016160000 K25277018180000 K25277021210000 K25277022220000 K25277030300000 ' ||
     'K25277043430000 K25277049490000 K25277055550000 K25277075750000 K25277079790000 K25277080800000 ' ||
     'K25277083830000 K25277084840000 K25277091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867755&nser=0949&ncat=furniture',
     'K25278007070000 K25278016160000 K25278018180000 K25278021210000 K25278022220000 K25278030300000 ' ||
     'K25278043430000 K25278049490000 K25278055550000 K25278075750000 K25278079790000 K25278080800000 ' ||
     'K25278083830000 K25278084840000 K25278091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867756&nser=0949&ncat=furniture',
     'K25279007070000 K25279016160000 K25279018180000 K25279021210000 K25279022220000 K25279030300000 ' ||
     'K25279043430000 K25279049490000 K25279055550000 K25279075750000 K25279079790000 K25279080800000 ' ||
     'K25279083830000 K25279084840000 K25279091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867758&nser=0949&ncat=furniture',
     'K24885007070000 K24885016160000 K24885018180000 K24885021210000 K24885022220000 K24885030300000 ' ||
     'K24885043430000 K24885049490000 K24885055550000 K24885075750000 K24885079790000 K24885080800000 ' ||
     'K24885083830000 K24885084840000 K24885091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867759&nser=0949&ncat=furniture',
     'K24886007070000 K24886016160000 K24886018180000 K24886021210000 K24886022220000 K24886030300000 ' ||
     'K24886043430000 K24886049490000 K24886055550000 K24886075750000 K24886079790000 K24886080800000 ' ||
     'K24886083830000 K24886084840000 K24886091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867760&nser=0949&ncat=furniture',
     'K24887007070000 K24887016160000 K24887018180000 K24887021210000 K24887022220000 K24887030300000 ' ||
     'K24887043430000 K24887049490000 K24887055550000 K24887075750000 K24887079790000 K24887080800000 ' ||
     'K24887083830000 K24887084840000 K24887091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867763&nser=0949&ncat=furniture',
     'K24888B07070000 K24888B16160000 K24888B18180000 K24888B21210000 K24888B22220000 K24888B30300000 ' ||
     'K24888B43430000 K24888B49490000 K24888B55550000 K24888B75750000 K24888B79790000 K24888B80800000 ' ||
     'K24888B83830000 K24888B84840000 K24888B91910000 K24888L07070000 K24888L16160000 K24888L18180000 ' ||
     'K24888L21210000 K24888L22220000 K24888L30300000 K24888L43430000 K24888L49490000 K24888L55550000 ' ||
     'K24888L75750000 K24888L79790000 K24888L80800000 K24888L83830000 K24888L84840000 K24888L91910000 ' ||
     'K24888R07070000 K24888R16160000 K24888R18180000 K24888R21210000 K24888R22220000 K24888R30300000 ' ||
     'K24888R43430000 K24888R49490000 K24888R55550000 K24888R75750000 K24888R79790000 K24888R80800000 ' ||
     'K24888R83830000 K24888R84840000 K24888R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867768&nser=0949&ncat=furniture',
     'K24889B07070000 K24889B16160000 K24889B18180000 K24889B21210000 K24889B22220000 K24889B30300000 ' ||
     'K24889B43430000 K24889B49490000 K24889B55550000 K24889B75750000 K24889B79790000 K24889B80800000 ' ||
     'K24889B83830000 K24889B84840000 K24889B91910000 K24889L07070000 K24889L16160000 K24889L18180000 ' ||
     'K24889L21210000 K24889L22220000 K24889L30300000 K24889L43430000 K24889L49490000 K24889L55550000 ' ||
     'K24889L75750000 K24889L79790000 K24889L80800000 K24889L83830000 K24889L84840000 K24889L91910000 ' ||
     'K24889R07070000 K24889R16160000 K24889R18180000 K24889R21210000 K24889R22220000 K24889R30300000 ' ||
     'K24889R43430000 K24889R49490000 K24889R55550000 K24889R75750000 K24889R79790000 K24889R80800000 ' ||
     'K24889R83830000 K24889R84840000 K24889R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867770&nser=0949&ncat=furniture',
     'K24895007070000 K24895016160000 K24895018180000 K24895021210000 K24895022220000 K24895030300000 ' ||
     'K24895043430000 K24895049490000 K24895055550000 K24895075750000 K24895079790000 K24895080800000 ' ||
     'K24895083830000 K24895084840000 K24895091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867771&nser=0949&ncat=furniture',
     'K24896007070000 K24896016160000 K24896018180000 K24896021210000 K24896022220000 K24896030300000 ' ||
     'K24896043430000 K24896049490000 K24896055550000 K24896075750000 K24896079790000 K24896080800000 ' ||
     'K24896083830000 K24896084840000 K24896091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867772&nser=0949&ncat=furniture',
     'K24897007070000 K24897016160000 K24897018180000 K24897021210000 K24897022220000 K24897030300000 ' ||
     'K24897043430000 K24897049490000 K24897055550000 K24897075750000 K24897079790000 K24897080800000 ' ||
     'K24897083830000 K24897084840000 K24897091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867779&nser=0949&ncat=furniture',
     'K24899B07070000 K24899B16160000 K24899B18180000 K24899B21210000 K24899B22220000 K24899B30300000 ' ||
     'K24899B43430000 K24899B49490000 K24899B55550000 K24899B75750000 K24899B79790000 K24899B80800000 ' ||
     'K24899B83830000 K24899B84840000 K24899B91910000 K24899L07070000 K24899L16160000 K24899L18180000 ' ||
     'K24899L21210000 K24899L22220000 K24899L30300000 K24899L43430000 K24899L49490000 K24899L55550000 ' ||
     'K24899L75750000 K24899L79790000 K24899L80800000 K24899L83830000 K24899L84840000 K24899L91910000 ' ||
     'K24899R07070000 K24899R16160000 K24899R18180000 K24899R21210000 K24899R22220000 K24899R30300000 ' ||
     'K24899R43430000 K24899R49490000 K24899R55550000 K24899R75750000 K24899R79790000 K24899R80800000 ' ||
     'K24899R83830000 K24899R84840000 K24899R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867783&nser=0949&ncat=furniture',
     'K21319L07070000 K21319L16160000 K21319L18180000 K21319L21210000 K21319L22220000 K21319L30300000 ' ||
     'K21319L43430000 K21319L49490000 K21319L55550000 K21319L75750000 K21319L79790000 K21319L80800000 ' ||
     'K21319L83830000 K21319L84840000 K21319L91910000 K21319R07070000 K21319R16160000 K21319R18180000 ' ||
     'K21319R21210000 K21319R22220000 K21319R30300000 K21319R43430000 K21319R49490000 K21319R55550000 ' ||
     'K21319R75750000 K21319R79790000 K21319R80800000 K21319R83830000 K21319R84840000 K21319R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867785&nser=0949&ncat=furniture',
     'K21329L07070000 K21329L16160000 K21329L18180000 K21329L21210000 K21329L22220000 K21329L30300000 ' ||
     'K21329L43430000 K21329L49490000 K21329L55550000 K21329L75750000 K21329L79790000 K21329L80800000 ' ||
     'K21329L83830000 K21329L84840000 K21329L91910000 K21329R07070000 K21329R16160000 K21329R18180000 ' ||
     'K21329R21210000 K21329R22220000 K21329R30300000 K21329R43430000 K21329R49490000 K21329R55550000 ' ||
     'K21329R75750000 K21329R79790000 K21329R80800000 K21329R83830000 K21329R84840000 K21329R91910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867787&nser=0949&ncat=furniture',
     'K21208007070000 K21208016160000 K21208018180000 K21208021210000 K21208022220000 K21208030300000 ' ||
     'K21208043430000 K21208049490000 K21208055550000 K21208075750000 K21208079790000 K21208080800000 ' ||
     'K21208083830000 K21208084840000 K21208091910000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867799&nser=0949&ncat=furniture',
     'K27070000000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867800&nser=0949&ncat=furniture',
     'K27071000000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867801&nser=0949&ncat=furniture',
     'K27072000000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867810&nser=0949&ncat=furniture',
     'K27073000000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867811&nser=0949&ncat=furniture',
     'K27074000000000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867813&nser=0949&ncat=furniture',
     'K27135L00000000 K27135L00000010 K27135R00000000 K27135R00000010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867822&nser=0949&ncat=furniture',
     'K27136000000000 K27136000000010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867831&nser=0949&ncat=furniture',
     'K27137000000000 K27137000000010'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6867832&nser=0949&ncat=furniture',
     'K27138000000000 K27138000000010'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876511&nser=0144&ncat=toilets',
     '2593099000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876512&nser=0144&ncat=toilets',
     '2592099000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876518&nser=0144&ncat=bidets',
     '2276152000 2276153000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876531&nser=0144&ncat=bidets',
     '2299152000 2299153000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876544&nser=0144&ncat=bidets',
     '2299102000 2299103000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6876997&nser=0144&ncat=toilets',
     '0946002005 0946002085'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877000&nser=0144&ncat=toilets',
     '0946102005 0946102085'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877058&nser=0144&ncat=toilets',
     'D4600100'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877060&nser=0144&ncat=toilets',
     'D4600300'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877062&nser=0144&ncat=toilets',
     'D4600400'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877064&nser=0144&ncat=toilets',
     'D4600500'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6877066&nser=0144&ncat=toilets',
     'D4600600'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6881085&nser=0144&ncat=toilets',
     '0026590000 0026593200'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6881120&nser=0144&ncat=toilets',
     '0022490000 0022493200'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6902483&nser=0144&ncat=bathtubs',
     '700517000000000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920824&nser=1860&ncat=faucets',
     'TU2400001010 TU2400001046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920912&nser=1860&ncat=faucets',
     'TU4230000010 TU4230000046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920920&nser=1860&ncat=faucets',
     'TU4210010010 TU4210010046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920926&nser=1860&ncat=faucets',
     'TU4210012010 TU4210012046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920931&nser=1860&ncat=faucets',
     'TU5210012010 TU5210012046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920934&nser=1860&ncat=faucets',
     'TU5210018010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920944&nser=1860&ncat=faucets',
     'TU5230000010 TU5230000046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920948&nser=1860&ncat=faucets',
     'TU5240010010 TU5240010046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6920959&nser=1860&ncat=faucets',
     'TU5250000010 TU5250000046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921182&nser=1860&ncat=faucets',
     'TU1011001010 TU1011001046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921186&nser=1860&ncat=faucets',
     'TU1021001010 TU1021001046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921189&nser=1860&ncat=faucets',
     'TU1011002010 TU1011002046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921195&nser=1860&ncat=faucets',
     'TU1021002010 TU1021002046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921200&nser=1860&ncat=faucets',
     'TU1020002010 TU1020002046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921202&nser=1860&ncat=faucets',
     'TU1020001010 TU1020001046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921205&nser=1860&ncat=faucets',
     'TU1010001010 TU1010001046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921218&nser=1860&ncat=faucets',
     'TU1010002010 TU1010002046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921262&nser=1860&ncat=faucets',
     'TU1040002010 TU1040002046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6921269&nser=1860&ncat=faucets',
     'TU1070004010 TU1070004046'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6984857&nser=0144&ncat=toilets',
     'D4600200'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7020789&nser=1823&ncat=faucets',
     'WA4230000004 WA4230000010 WA4230000034 WA4230000046 WA4230000070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021512&nser=1823&ncat=faucets',
     'WA4280007010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021521&nser=1823&ncat=faucets',
     'WA5220000004 WA5220000010 WA5220000034 WA5220000046 WA5220000070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021524&nser=1823&ncat=faucets',
     'WA5230000004 WA5230000010 WA5230000034 WA5230000046 WA5230000070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021527&nser=1823&ncat=faucets',
     'WA5240010004 WA5240010010 WA5240010034 WA5240010046 WA5240010070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021530&nser=1823&ncat=faucets',
     'WA4210007004 WA4210007010 WA4210007034 WA4210007046 WA4210007070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021533&nser=1823&ncat=faucets',
     'WA1010001004 WA1010001010 WA1010001034 WA1010001046 WA1010001070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021536&nser=1823&ncat=faucets',
     'WA1010002004 WA1010002010 WA1010002034 WA1010002046 WA1010002070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021541&nser=1823&ncat=faucets',
     'WA1020001004 WA1020001010 WA1020001034 WA1020001046 WA1020001070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021544&nser=1823&ncat=faucets',
     'WA1020002004 WA1020002010 WA1020002034 WA1020002046 WA1020002070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021549&nser=1823&ncat=faucets',
     'WA1040002004 WA1040002010 WA1040002034 WA1040002046 WA1040002070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021552&nser=1823&ncat=faucets',
     'WA1060005004 WA1060005010 WA1060005034 WA1060005046 WA1060005070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021555&nser=1823&ncat=faucets',
     'WA1070004004 WA1070004010 WA1070004034 WA1070004046 WA1070004070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7021558&nser=1823&ncat=faucets',
     'WA1080002004 WA1080002010 WA1080002034 WA1080002046 WA1080002070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7023431&nser=1823&ncat=faucets',
     'WA4210008004 WA4210008010 WA4210008034 WA4210008046 WA4210008070'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7100311&nser=0144&ncat=toilets',
     '45930920A1 459309ACA1'),
    -- Duravit_CI_3103579.pdf, Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7109734&nser=0144&ncat=toilets',
     '45920920A1 459209ACA1'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141805&nser=1823&ncat=faucets',
     'WA1011001010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141806&nser=1823&ncat=faucets',
     'WA1011002010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141807&nser=1823&ncat=faucets',
     'WA1012001010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141808&nser=1823&ncat=faucets',
     'WA1012002010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141809&nser=1823&ncat=faucets',
     'WA1021001010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141810&nser=1823&ncat=faucets',
     'WA1021002010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141811&nser=1823&ncat=faucets',
     'WA1022001010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141812&nser=1823&ncat=faucets',
     'WA1022002010'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7141814&nser=1823&ncat=faucets',
     'WA2400001004 WA2400001010 WA2400001034 WA2400001046 WA2400001070'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7147950&nser=2105&ncat=toilets',
     '2584092000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7217143&nser=1823&ncat=faucets',
     'WA5250000004 WA5250000010 WA5250000034 WA5250000046 WA5250000070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7217144&nser=1823&ncat=faucets',
     'WA5210012010 WA5210012046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7217145&nser=1823&ncat=faucets',
     'WA5260000004 WA5260000010 WA5260000034 WA5260000046 WA5260000070'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7218600&nser=1823&ncat=faucets',
     'WA4210010010 WA4210010046'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=7218601&nser=1823&ncat=faucets',
     'WA4210012010 WA4210012046'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=725177&nser=0995&ncat=furniture',
     'KT667000707 KT667001616 KT667001818 KT667002121 KT667002222 KT667003030 KT667004343 KT667004949 ' ||
     'KT667007575 KT667007979 KT667009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=725179&nser=0995&ncat=furniture',
     'KT666900707 KT666901616 KT666901818 KT666902121 KT666902222 KT666903030 KT666904343 KT666904949 ' ||
     'KT666907575 KT666907979 KT666909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=725196&nser=0995&ncat=furniture',
     'KT665000707 KT665001616 KT665001818 KT665002121 KT665002222 KT665003030 KT665004343 KT665004949 ' ||
     'KT665007575 KT665007979 KT665009191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=725200&nser=0995&ncat=furniture',
     'KT664900707 KT664901616 KT664901818 KT664902121 KT664902222 KT664903030 KT664904343 KT664904949 ' ||
     'KT664907575 KT664907979 KT664909191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=734146&nser=0995&ncat=furniture',
     'KT668400707 KT668401616 KT668401818 KT668402121 KT668402222 KT668403030 KT668404343 KT668404949 ' ||
     'KT668407575 KT668407979 KT668409191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=734148&nser=0995&ncat=furniture',
     'KT662400707 KT662401616 KT662401818 KT662402121 KT662402222 KT662403030 KT662404343 KT662404949 ' ||
     'KT662407575 KT662407979 KT662409191'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=766888&nser=2105&ncat=toilets',
     '2517092000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=768593&nser=0995&ncat=furniture',
     'KT6658L0707 KT6658L1818 KT6658L2121 KT6658L2222 KT6658L4343 KT6658L4949 KT6658L7575 KT6658L7979 ' ||
     'KT6658L9191 KT6658R0707 KT6658R1818 KT6658R2121 KT6658R2222 KT6658R4343 KT6658R4949 KT6658R7575 ' ||
     'KT6658R7979 KT6658R9191'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=770142&nser=0010&ncat=furniture',
     'AU4569066800000 AU4569066830000 AU4569066840000 AU4569067800000 AU4569067830000 AU4569067840000 ' ||
     'AU4569068800000 AU4569068830000 AU4569068840000 AU4569080800000 AU4569083830000 AU4569084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=770143&nser=0010&ncat=furniture',
     'AU4590036360000 AU4590058580000 AU4590060600000 AU4590066360000 AU4590066580000 AU4590066600000 ' ||
     'AU4590066850000 AU4590066H10000 AU4590066H30000 AU4590067360000 AU4590067580000 AU4590067600000 ' ||
     'AU4590067850000 AU4590067H10000 AU4590067H30000 AU4590068360000 AU4590068580000 AU4590068600000 ' ||
     'AU4590068850000 AU4590068H10000 AU4590068H30000 AU4590085850000 AU45900H1H10000 AU45900H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=770144&nser=0010&ncat=furniture',
     'AU7086000000100'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=770145&nser=0010&ncat=furniture',
     'AU7085000000100'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=777644&nser=0010&ncat=furniture',
     'AU4562066800000 AU4562066830000 AU4562066840000 AU4562067800000 AU4562067830000 AU4562067840000 ' ||
     'AU4562068800000 AU4562068830000 AU4562068840000 AU4562080800000 AU4562083830000 AU4562084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=777645&nser=0010&ncat=furniture',
     'AU4560066800000 AU4560066830000 AU4560066840000 AU4560067800000 AU4560067830000 AU4560067840000 ' ||
     'AU4560068800000 AU4560068830000 AU4560068840000 AU4560080800000 AU4560083830000 AU4560084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=777647&nser=0010&ncat=furniture',
     'AU4580070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779599&nser=0010&ncat=furniture',
     'AU4581070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779600&nser=0010&ncat=furniture',
     'AU4583070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779601&nser=0010&ncat=furniture',
     'AU4582070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779635&nser=0010&ncat=furniture',
     'AU4563066800000 AU4563066830000 AU4563066840000 AU4563067800000 AU4563067830000 AU4563067840000 ' ||
     'AU4563068800000 AU4563068830000 AU4563068840000 AU4563080800000 AU4563083830000 AU4563084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779636&nser=0010&ncat=furniture',
     'AU4561066800000 AU4561066830000 AU4561066840000 AU4561067800000 AU4561067830000 AU4561067840000 ' ||
     'AU4561068800000 AU4561068830000 AU4561068840000 AU4561080800000 AU4561083830000 AU4561084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779637&nser=0010&ncat=furniture',
     'AU4568066800000 AU4568066830000 AU4568066840000 AU4568067800000 AU4568067830000 AU4568067840000 ' ||
     'AU4568068800000 AU4568068830000 AU4568068840000 AU4568080800000 AU4568083830000 AU4568084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779638&nser=0010&ncat=furniture',
     'AU4566066800000 AU4566066830000 AU4566066840000 AU4566067800000 AU4566067830000 AU4566067840000 ' ||
     'AU4566068800000 AU4566068830000 AU4566068840000 AU4566080800000 AU4566083830000 AU4566084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779639&nser=0010&ncat=furniture',
     'AU4567066800000 AU4567066830000 AU4567066840000 AU4567067800000 AU4567067830000 AU4567067840000 ' ||
     'AU4567068800000 AU4567068830000 AU4567068840000 AU4567080800000 AU4567083830000 AU4567084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779640&nser=0010&ncat=furniture',
     'AU4564066800000 AU4564066830000 AU4564066840000 AU4564067800000 AU4564067830000 AU4564067840000 ' ||
     'AU4564068800000 AU4564068830000 AU4564068840000 AU4564080800000 AU4564083830000 AU4564084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=779641&nser=0010&ncat=furniture',
     'AU4565066800000 AU4565066830000 AU4565066840000 AU4565067800000 AU4565067830000 AU4565067840000 ' ||
     'AU4565068800000 AU4565068830000 AU4565068840000 AU4565080800000 AU4565083830000 AU4565084840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783782&nser=0010&ncat=furniture',
     'AU4588070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783783&nser=0010&ncat=furniture',
     'AU4585070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783784&nser=0010&ncat=furniture',
     'AU4584070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783785&nser=0010&ncat=furniture',
     'AU4587070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783786&nser=0010&ncat=furniture',
     'AU4586070700000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783790&nser=0010&ncat=furniture',
     'AU4573036360000 AU4573058580000 AU4573060600000 AU4573066360000 AU4573066580000 AU4573066600000 ' ||
     'AU4573066850000 AU4573066H10000 AU4573066H30000 AU4573067360000 AU4573067580000 AU4573067600000 ' ||
     'AU4573067850000 AU4573067H10000 AU4573067H30000 AU4573068360000 AU4573068580000 AU4573068600000 ' ||
     'AU4573068850000 AU4573068H10000 AU4573068H30000 AU4573085850000 AU45730H1H10000 AU45730H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783791&nser=0010&ncat=furniture',
     'AU4574036360000 AU4574058580000 AU4574060600000 AU4574066360000 AU4574066580000 AU4574066600000 ' ||
     'AU4574066850000 AU4574066H10000 AU4574066H30000 AU4574067360000 AU4574067580000 AU4574067600000 ' ||
     'AU4574067850000 AU4574067H10000 AU4574067H30000 AU4574068360000 AU4574068580000 AU4574068600000 ' ||
     'AU4574068850000 AU4574068H10000 AU4574068H30000 AU4574085850000 AU45740H1H10000 AU45740H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783792&nser=0010&ncat=furniture',
     'AU4571036360000 AU4571058580000 AU4571060600000 AU4571066360000 AU4571066580000 AU4571066600000 ' ||
     'AU4571066850000 AU4571066H10000 AU4571066H30000 AU4571067360000 AU4571067580000 AU4571067600000 ' ||
     'AU4571067850000 AU4571067H10000 AU4571067H30000 AU4571068360000 AU4571068580000 AU4571068600000 ' ||
     'AU4571068850000 AU4571068H10000 AU4571068H30000 AU4571085850000 AU45710H1H10000 AU45710H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783793&nser=0010&ncat=furniture',
     'AU4572036360000 AU4572058580000 AU4572060600000 AU4572066360000 AU4572066580000 AU4572066600000 ' ||
     'AU4572066850000 AU4572066H10000 AU4572066H30000 AU4572067360000 AU4572067580000 AU4572067600000 ' ||
     'AU4572067850000 AU4572067H10000 AU4572067H30000 AU4572068360000 AU4572068580000 AU4572068600000 ' ||
     'AU4572068850000 AU4572068H10000 AU4572068H30000 AU4572085850000 AU45720H1H10000 AU45720H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783795&nser=0010&ncat=furniture',
     'AU4570036360000 AU4570058580000 AU4570060600000 AU4570066360000 AU4570066580000 AU4570066600000 ' ||
     'AU4570066850000 AU4570066H10000 AU4570066H30000 AU4570067360000 AU4570067580000 AU4570067600000 ' ||
     'AU4570067850000 AU4570067H10000 AU4570067H30000 AU4570068360000 AU4570068580000 AU4570068600000 ' ||
     'AU4570068850000 AU4570068H10000 AU4570068H30000 AU4570085850000 AU45700H1H10000 AU45700H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783796&nser=0010&ncat=furniture',
     'AU4579036360000 AU4579058580000 AU4579060600000 AU4579066360000 AU4579066580000 AU4579066600000 ' ||
     'AU4579066850000 AU4579066H10000 AU4579066H30000 AU4579067360000 AU4579067580000 AU4579067600000 ' ||
     'AU4579067850000 AU4579067H10000 AU4579067H30000 AU4579068360000 AU4579068580000 AU4579068600000 ' ||
     'AU4579068850000 AU4579068H10000 AU4579068H30000 AU4579085850000 AU45790H1H10000 AU45790H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783797&nser=0010&ncat=furniture',
     'AU4577036360000 AU4577058580000 AU4577060600000 AU4577066360000 AU4577066580000 AU4577066600000 ' ||
     'AU4577066850000 AU4577066H10000 AU4577066H30000 AU4577067360000 AU4577067580000 AU4577067600000 ' ||
     'AU4577067850000 AU4577067H10000 AU4577067H30000 AU4577068360000 AU4577068580000 AU4577068600000 ' ||
     'AU4577068850000 AU4577068H10000 AU4577068H30000 AU4577085850000 AU45770H1H10000 AU45770H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783798&nser=0010&ncat=furniture',
     'AU4578036360000 AU4578058580000 AU4578060600000 AU4578066360000 AU4578066580000 AU4578066600000 ' ||
     'AU4578066850000 AU4578066H10000 AU4578066H30000 AU4578067360000 AU4578067580000 AU4578067600000 ' ||
     'AU4578067850000 AU4578067H10000 AU4578067H30000 AU4578068360000 AU4578068580000 AU4578068600000 ' ||
     'AU4578068850000 AU4578068H10000 AU4578068H30000 AU4578085850000 AU45780H1H10000 AU45780H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783799&nser=0010&ncat=furniture',
     'AU4575036360000 AU4575058580000 AU4575060600000 AU4575066360000 AU4575066580000 AU4575066600000 ' ||
     'AU4575066850000 AU4575066H10000 AU4575066H30000 AU4575067360000 AU4575067580000 AU4575067600000 ' ||
     'AU4575067850000 AU4575067H10000 AU4575067H30000 AU4575068360000 AU4575068580000 AU4575068600000 ' ||
     'AU4575068850000 AU4575068H10000 AU4575068H30000 AU4575085850000 AU45750H1H10000 AU45750H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783800&nser=0010&ncat=furniture',
     'AU4576036360000 AU4576058580000 AU4576060600000 AU4576066360000 AU4576066580000 AU4576066600000 ' ||
     'AU4576066850000 AU4576066H10000 AU4576066H30000 AU4576067360000 AU4576067580000 AU4576067600000 ' ||
     'AU4576067850000 AU4576067H10000 AU4576067H30000 AU4576068360000 AU4576068580000 AU4576068600000 ' ||
     'AU4576068850000 AU4576068H10000 AU4576068H30000 AU4576085850000 AU45760H1H10000 AU45760H3H30000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=783803&nser=0010&ncat=furniture',
     'AU4589070700000'),
    -- Duravit_CI_3100187.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=809005&nser=1823&ncat=faucets',
     'WA5210018010'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93550&nser=2100&ncat=bidets',
     '2230100000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93594&nser=2100&ncat=toilets',
     '0067790000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93596&nser=2100&ncat=toilets',
     '0067710000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93598&nser=2100&ncat=toilets',
     '0063810000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93600&nser=2100&ncat=toilets',
     '0062410000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93602&nser=2100&ncat=toilets',
     '0062610000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93604&nser=2100&ncat=toilets',
     '0063890000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93613&nser=2100&ncat=bidets',
     '2230150000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93620&nser=2100&ncat=washbasins',
     '0302490000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93626&nser=2100&ncat=washbasins',
     '0302560000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93650&nser=2100&ncat=washbasins',
     '0865150000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93700&nser=2100&ncat=urinals',
     '0821350000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93719&nser=2100&ncat=urinals',
     '0827250000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93730&nser=2100&ncat=urinals',
     '8500000000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93734&nser=2100&ncat=washbasins',
     '0750450000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93739&nser=2100&ncat=washbasins',
     '0751500000 0751500008 0751500009'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93742&nser=2100&ncat=washbasins',
     '0752440000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93746&nser=2100&ncat=toilets',
     '2200090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93752&nser=2100&ncat=toilets',
     '2202090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93755&nser=2100&ncat=toilets',
     '2203090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93758&nser=2100&ncat=toilets',
     '2215090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93761&nser=2100&ncat=toilets',
     '2206090000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93773&nser=2100&ncat=washbasins',
     '0300600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93776&nser=2100&ncat=washbasins',
     '0300550000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93779&nser=2100&ncat=washbasins',
     '0300650000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93806&nser=2100&ncat=washbasins',
     '0309700000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93815&nser=2100&ncat=washbasins',
     '0312600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93828&nser=2100&ncat=washbasins',
     '0309600000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=93831&nser=2100&ncat=washbasins',
     '0300500000'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=991020547&nser=2105&ncat=toilets',
     '490709AAA1 490709ACA1'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=991022812&nser=2105&ncat=toilets',
     '0021990000 0021993200'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99401780&nser=0144&ncat=toilets',
     '2015092000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818186&nser=0010&ncat=whirltubs',
     '760550BA0AS0000 760550BA0CE1000 760550BA0CP1000 760550BA0JS1000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818187&nser=0010&ncat=whirltubs',
     '760551BB0AS0000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818196&nser=0010&ncat=whirltubs',
     '760549BA0AS0000 760549BA0CE1000 760549BA0CP1000 760549BA0JS1000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818197&nser=0010&ncat=whirltubs',
     '760547BA0AS0000 760547BA0CE1000 760547BA0CP1000 760547BA0JS1000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818198&nser=0010&ncat=whirltubs',
     '760548BA0AS0000 760548BA0CE1000 760548BA0CP1000 760548BA0JS1000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818199&nser=0010&ncat=whirltubs',
     '760545BA0AS0000 760545BA0CE1000 760545BA0CP1000 760545BA0JS1000'),
    -- Duravit_CI_3917746.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99818200&nser=0010&ncat=whirltubs',
     '760546BA0AS0000 760546BA0CE1000 760546BA0CP1000 760546BA0JS1000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99850689&nser=0010&ncat=furniture',
     'AU1344L66800000 AU1344L66830000 AU1344L66840000 AU1344L67800000 AU1344L67830000 AU1344L67840000 ' ||
     'AU1344L68800000 AU1344L68830000 AU1344L68840000 AU1344L80800000 AU1344L83830000 AU1344L84840000 ' ||
     'AU1344R66800000 AU1344R66830000 AU1344R66840000 AU1344R67800000 AU1344R67830000 AU1344R67840000 ' ||
     'AU1344R68800000 AU1344R68830000 AU1344R68840000 AU1344R80800000 AU1344R83830000 AU1344R84840000'),
    -- Duravit_CI_3841529.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99850690&nser=0010&ncat=furniture',
     'AU1343L66800000 AU1343L66830000 AU1343L66840000 AU1343L67800000 AU1343L67830000 AU1343L67840000 ' ||
     'AU1343L68800000 AU1343L68830000 AU1343L68840000 AU1343L80800000 AU1343L83830000 AU1343L84840000 ' ||
     'AU1343R66800000 AU1343R66830000 AU1343R66840000 AU1343R67800000 AU1343R67830000 AU1343R67840000 ' ||
     'AU1343R68800000 AU1343R68830000 AU1343R68840000 AU1343R80800000 AU1343R83830000 AU1343R84840000'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99854866&nser=2101&ncat=washbasins',
     '240945AA79 240945AC79 240945AM79'),
    -- Duravit_CI_3103579.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99858055&nser=2101&ncat=washbasins',
     '241055AA79 241055AC79 241055AM79'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99863649&nser=2101&ncat=toilets',
     '0027690000 0027693200 002769CB00'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99863650&nser=2101&ncat=toilets',
     '0027790000 0027793200 002779CB00'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99895202&nser=2101&ncat=toilets',
     '0027610000 0027613200 002761CB00'),
    -- Duravit_CI_3915064.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99895203&nser=2101&ncat=toilets',
     '0027710000 0027713200 002771CB00'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99914355&nser=2101&ncat=bathtubs',
     '700679000000000 700679030000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99914356&nser=2101&ncat=bathtubs',
     '700677000000000 700677030000000'),
    -- Duravit_CI_3915071.pdf
    ('duravit', 'https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=99914357&nser=2101&ncat=bathtubs',
     '700678000000000 700678030000000'),
    -- P-ARM022-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/arm022-150-bath-mixer',
     '9426626 9426627 9426628 9426629 9426630 9426631 9426632 9426633 9426634'),
    -- P-ARM026-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/arm026-150-bath-mixer',
     '1631674 1631675 1631676 1631677 1631678 1631680 1631681 1631682 9426644 9426645 9426646 9426647 9426648 ' ||
     '9426650 9426651 9426652'),
    -- P-ARM168-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/arm168-150-shower-mixer',
     '1631665 1631666 1631667 1631668 1631669 1631671 1631672 1631673 9424768 9424769 9424770 9424771 9424772 ' ||
     '9424774 9424776 9424778'),
    -- P-BI047
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/bi047-deck-mounted-bath-mixer',
     '1577345 4230707 4230738 4230756 4230757 4230758 4230759 4230939 4230941 9419855 9420856 9421168 9422106 ' ||
     '9422107 9422109 9422110 9422111 9426052'),
    -- P-BI048
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/bi048-deck-mounted-bath-mixer',
     '1577346 4230708 4230942 4230943 4230944 4230945 4230946 4230947 4230948 9419856 9421912 9421913 9422412 ' ||
     '9422413 9422414 9422415 9422612 9426053'),
    -- P-EVM022-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/evm022-150-bath-mixer',
     '1620063 1620064 4229742 4229771 4230673 4230702 4230703 4230767 4230985 9418722 9418873 9419446 9419448 ' ||
     '9420269 9421724 9422321 9423063 9426157'),
    -- P-EVM026-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/evm026-150-bath-mixer',
     '4229743 4230674 4230679 4230696 4230697 4230711 4230744 4230986 4230987 9418675 9418730 9418888 9419331 ' ||
     '9419332 9420360 9421389 9423065 9425935'),
    -- P-FBLV023-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/fblv023-150-bath-mixer',
     '4229917 4230236 8111556 8111562'),
    -- P-FBLV040
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/fblv040-deck-mounted-bath-mixer',
     '1620057 4230226 8111862 9420436'),
    -- P-LEC022-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/badekarbatteri/lec022-150-bath-mixer',
     '4230053 8111552'),
    -- P-ARM100
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm100-shower-set',
     '1577347 1577348 1577349 1577350 1577351 1577353 1577354 1577355 9427922 9427923 9427924 9427925 9427926 ' ||
     '9427927 9427928 9427929 9427930'),
    -- P-ARM200
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm200-shower-set',
     '1578115 1578116 1578117 1578118 1578119 1578121 1578122 1581613 9427931 9427932 9427933 9427934 9427935 ' ||
     '9427936 9427937 9427938 9427939'),
    -- P-ARM300-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm300-150-shower-column',
     '1577371 1577372 1577373 1577374 1577376 1577377 1577378 1607043 9426703 9426704 9426705 9426706 9426707 ' ||
     '9426708 9426709 9426710 9426711'),
    -- P-ARM5200-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm5200-150-shower-column',
     '1577328 1577329 1577330 1577331 1577332 1577334 1577335 1577336 9426663 9426664 9426665 9426666 9426667 ' ||
     '9426668 9426669 9426670 9426671'),
    -- P-ARM5300-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm5300-150-shower-column',
     '1620039 1620040 1620041 1620042 1620043 1620044 1620045 1620046 1620047 9426683 9426684 9426685 9426686 ' ||
     '9426687 9426688 9426689 9426690 9426691'),
    -- P-ARM7200-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm7200-150-shower-column',
     '1492026 1492027 1492028 1492029 1492030 1492031 1492032 1492079 9423029 9423030 9423031 9423032 9423033 ' ||
     '9423034 9423035 9423036 9426150'),
    -- P-ARM7300-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/arm7300-150-shower-column',
     '1614873 1614874 1614875 1614876 1614877 1614878 1614879 1614880 1614881 9423037 9423038 9423039 9423040 ' ||
     '9423041 9423042 9423043 9423044 9426151'),
    -- P-EVM168-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/evm168-150-shower-mixer',
     '1492130 1574581 4229941 4230678 4230693 4230694 4230695 4230725 4230766 9418426 9418506 9419325 9419326 ' ||
     '9419328 9420901 9422477 9423066 9426155'),
    -- P-FBLV168-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/fblv168-150-shower-mixer',
     '1620017 4229995 8235419 9418724'),
    -- P-LES268-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/les268-150-shower-mixer',
     '9421785'),
    -- P-LES8300-150_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/les8300-150-ed2-shower-column',
     '9420712'),
    -- P-TVM100
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm100-shower-set',
     '1614849 1614850 1614851 1614852 1614853 1614855 1614856 1614857 9427940 9427941 9427942 9427943 9427944 ' ||
     '9427945 9427946 9427947 9427948'),
    -- P-TVM200
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm200-shower-set',
     '1577356 1577357 1577358 1577359 1577360 1577362 1577363 1577364 9427949 9427950 9427951 9427952 9427953 ' ||
     '9427954 9427955 9427956 9427957'),
    -- P-TVM2200-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm2200-150-shower-column',
     '1492131 4229749 4230412 4230685 4230698 4230699 4230701 4231059 4231061 9418733 9418734 9418882 9419343 ' ||
     '9419345 9421296 9423053 9424573 9426149'),
    -- P-TVM300-150_-6cm
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm300-150-6cm-shower-column',
     '1577327 1581607 1581608 4230535 4230588 4230609 4230724 4230768 9424203 9424204 9424205 9424206 9424207 ' ||
     '9424208 9424212 9424213'),
    -- P-TVM300-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm300-150-shower-column',
     '1577326 9426161'),
    -- P-TVM7200-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/tvm7200-150-shower-column',
     '4230399 4230403 4230587 4230608 4230667 4230671 4230745 4231058 4231062 9418669 9418679 9418738 9418946 ' ||
     '9419051 9421390 9423054 9423056 9424570'),
    -- P-XCOL000-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/xcol000-150-shower-column',
     '1614898 4230589 8101064 8191057'),
    -- P-XCOL022-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/xcol022-150-shower-column',
     '1614899 4229751 9418074 9418781'),
    -- P-XCOL168-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/xcol168-150-shower-mixer',
     '1581606 4229752 9418752 9418866'),
    -- P-XCOL7200-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/xcol7200-150-shower-column',
     '1631683 1631684 9427425 9427427'),
    -- P-XCOL7269-150
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/xcol7269-150-shower-column',
     '4229753 4229754 9418737 9418750'),
    -- P-ZSAL070
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/zsal070-shower-set',
     '4229757 4230566 8191067 9418725'),
    -- P-ZSAL105
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/zsal105-shower-set',
     '4230544 8197756'),
    -- P-ZSAL118
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/zsal118-shower-set',
     '4230546 8191061'),
    -- P-ZSAL176
    ('tapwell', 'https://www.tapwell.no/produkter/bad/dusj/zsal176-shower-set',
     '4230547 8191062'),
    -- P-ARM003
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm003-washbasin-mixer',
     '1492069 1492070 1492072 1492073 1492074 1492075 1492076 1492077 9428819 9428820 9428821 9428822 9428823 ' ||
     '9428824 9428825 9428826'),
    -- P-ARM071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm071-washbasin-mixer',
     '4230719 4230732 4230733 4230734 4230735 4230736 4230737 4230931 4230932 9423490 9423543 9423544 9423545 ' ||
     '9423547 9423548 9423549 9424408 9424409'),
    -- P-ARM071M
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm071m-washbasin-mixer',
     '1492033 1492034 1492035 1492036 1492037 1492056 1492057 1492058 1492059 9426599 9426600 9426601 9426602 ' ||
     '9426603 9426604 9426605 9426606 9426607'),
    -- P-ARM078
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm078-washbasin-mixer',
     '1492038 1492039 1492040 1492041 1492042 1492044 1492045 1492046 9424415 9424416 9424417 9424418 9424419 ' ||
     '9424420 9424421 9424422 9425847'),
    -- P-ARM081
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm081-washbasin-mixer',
     '4230721 4230753 4230754 4230755 4230934 4230935 4230936 4230937 4230938 9423491 9423649 9423650 9423651 ' ||
     '9423657 9423658 9424310 9424411 9424412'),
    -- P-ARM081M
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm081m-washbasin-mixer',
     '1492060 1492061 1492062 1492063 1492064 1492065 1492066 1492067 1492068 9426608 9426609 9426610 9426611 ' ||
     '9426612 9426613 9426614 9426615 9426616'),
    -- P-ARM878
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/arm/arm878-washbasin-mixer',
     '1492049 1492050 1492051 1492052 1492053 1492054 9424425 9424426 9424427 9424428 9424429 9424430 9424431 ' ||
     '9426093'),
    -- P-BI069
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/bi/bi069-bidet-mixer',
     '1614828 1614829 1614830 1614831 1614833 1614834 4230218 9423475 9423476 9424201 9424458 9424459 9424656 ' ||
     '9424936'),
    -- P-BI071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/bi/bi071-washbasin-mixer',
     '4229702 4230058 4230603 4230618 4230714 4230741 4230949 4230951 9423483 9423553 9424444 9426046'),
    -- P-CA071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/ca/ca071-washbasin-mixer',
     '1492142 4229738 4230752 4230971 4230972 4230973 4230974 4230975 4230976 9423648 9424433 9424436 9424437 ' ||
     '9424438 9424439 9424440 9426049'),
    -- P-FA071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/classic/fa071-washbasin-mixer',
     '4230746 9423647'),
    -- P-FBLV075
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/classic/fblv075-washbasin-mixer',
     '4229914 4230229'),
    -- P-FME071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/classic/fme071-washbasin-mixer',
     '4229747'),
    -- P-VLV065
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/classic/vlv065-washbasin-mixer',
     '4229987 4230616'),
    -- P-VLV077
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/classic/vlv077-washbasin-mixer',
     '4229992 4230684 9423461'),
    -- P-EF071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/ef/ef071-washbasin-mixer',
     '4229905'),
    -- P-EVM003
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm003-washbasin-mixer',
     '1575804 1575805 1575806 1575807 1575808 1575809 1575810 1575811 1575812 9428809 9428810 9428811 9428812 ' ||
     '9428813 9428814 9428815 9428816 9428817'),
    -- P-EVM071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm071-washbasin-mixer',
     '1575813 4229908 4230082 4230607 4230627 4230631 4230709 4230833 4230989 9424178 9424179 9424353 9424354'),
    -- P-EVM072
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm072-washbasin-mixer',
     '1575814 1575815 1575816 1575817 1575818 1575819 1575820 1575821 1575822 9424358 9424359 9424360 9424361 ' ||
     '9424362 9424363 9424364 9424365 9426079'),
    -- P-EVM073
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm073-washbasin-mixer',
     '1614791 1614792 1614793 1614794 1614795 1614797 1614798 1614799 9428798 9428799 9428800 9428801 9428802 ' ||
     '9428803 9428804 9428805'),
    -- P-EVM074
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm074-washbasin-mixer',
     '1631656 1631657 1631658 1631659 1631660 1631661 1631662 1631663 1631664 9429818 9429819 9429820 9429821 ' ||
     '9429822 9429823 9429824 9429825 9429833'),
    -- P-EVM078
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm078-washbasin-mixer',
     '1614868 1614869 1614870 1614871 1614872 4230177 9423477 9423479 9423480 9423481 9424673 9428449 9428829'),
    -- P-EVM082
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evm082-washbasin-mixer',
     '1492133 1492134 1492135 1492136 1492137 1492138 1492139 1492140 1492141 9424367 9424368 9424369 9424370 ' ||
     '9424371 9424372 9424373 9424374 9426082'),
    -- P-EVO071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evo071-washbasin-mixer',
     '4230083'),
    -- P-EVO078
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/evo/evo078-washbasin-mixer',
     '1492132 4229911 4229912 4230089 4230604 4230634 4230636 4230715 4230739 4230991 9423485 9423552 9424356 ' ||
     '9426043'),
    -- P-LES071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/lea/les071-washbasin-mixer',
     '4230101'),
    -- P-LES081
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/lea/les081-washbasin-mixer',
     '4230103'),
    -- P-LIN071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/lin/lin071-washbasin-mixer',
     '4230729 4231001 9423540 9424390'),
    -- P-LIN081
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/lin/lin081-washbasin-mixer',
     '4230731 4231002 9423541 9424391'),
    -- P-RIN071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/rin/rin071-washbasin-mixer',
     '4229902 4230208'),
    -- P-RIN081
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/rin/rin081-washbasin-mixer',
     '4229904 4230672 9423458'),
    -- P-SK071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/sk/sk071-washbasin-mixer',
     '1575803 4230111 9428808'),
    -- P-SY071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/sy/sy071-washbasin-mixer',
     '4230193 4230209'),
    -- P-VIC071
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/vic/vic071-washbasin-mixer',
     '1575823 4230722 4231004 4231005 4231006 4231007 4231008 4231009 4231011 4231012 9423494 9424392 9424393 ' ||
     '9424394 9424396 9424397 9424398 9424399 9424534 9426085'),
    -- P-VIC081
    ('tapwell', 'https://www.tapwell.no/produkter/bad/servantbatteri1/vic/vic081-washbasin-mixer',
     '1575824 4230723 4231013 4231014 4231015 4231016 4231017 4231018 4231019 4231021 9423495 9424400 9424401 ' ||
     '9424402 9424403 9424404 9424405 9424406 9424407 9426088'),
    -- P-ARM036
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/badekarbatteri/arm036-bath-mixer',
     '1577414 1577415 1577416 1577417 1577418 1577420 1577421 1577422 9426764 9426765 9426766 9426767 9426768 ' ||
     '9426769 9426770 9426771 9426772'),
    -- P-BOX026
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/badekarbatteri/box026-bath-mixer',
     '1575712 4229712 4230221 4230676 4230692 4230712 4230958 4230959 4230961 8236430 9418479 9419305 9420430 ' ||
     '9420445 9420800 9421022 9421279 9425852'),
    -- P-T_BOX_2.0_Small
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/badekarbatteri/t-box-2-0-small-t-box',
     '4230395 9422118'),
    -- P-ARM7268_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/arm7268-ed2-built-in',
     '1577387 1577388 1577389 1577390 1577392 1577393 1607045 1631685 9426728 9426729 9426730 9426731 9426732 ' ||
     '9426734 9426735 9426736'),
    -- P-ARM7368_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/arm7368-ed2-built-in',
     '1614835 1614836 1614837 1614838 1614839 1614841 1614842 1614843 9426737 9426738 9426739 9426740 9426741 ' ||
     '9426743 9426744 9426745'),
    -- P-Anslutningsrör_T_BOX
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box-anslutningsror1',
     '4230533 8553584'),
    -- P-BOX011-364
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box011-364-built-in',
     '1614913 1614914 1614916 1614917 4229709 4230178 8553374 9418353 9420494 9420762 9422220 9425885 9426430'),
    -- P-BOX0268_ED2_Classic
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box0268-ed2-classic-built-in',
     '1577394 1577395 9421800 9421840'),
    -- P-BOX7268_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box7268-ed2-built-in',
     '1577337 1577338 1577339 1577340 1577341 1577342 1577343 4230394 9421668 9421794 9421815 9421816 9421817 ' ||
     '9421818 9421819 9424540'),
    -- P-BOX7268_ROUND_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box7268-round-ed2-built-in',
     '1631686 1631687 1631688 1631689 1631690 1631692 1631693 1631694 9428850 9428851 9428852 9428853 9428854 ' ||
     '9428856 9428857 9428858'),
    -- P-BOX7368_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box7368-ed2-outside',
     '1577379 1577380 1577381 1577382 1577383 1577384 1577385 1577386 1607053 9421669 9421860 9421861 9421862 ' ||
     '9421863 9421864 9421889 9422816 9426162'),
    -- P-BOX8268_SQUARE_ED2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box8268-square-ed2-built-in',
     '9421799 9421838'),
    -- P-BOX8368_SQUARE_Ed2
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/box8368-square-ed2-built-in',
     '9422038 9422040'),
    -- P-T_BOX_2.0_268
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/t-box-2-0-268-t-box',
     '1577423 9420579'),
    -- P-T_BOX_2.0_368
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/dusj/t-box-2-0-368-t-box',
     '1577424 9420577'),
    -- P-ARM004
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/arm004-washbasin-mixer',
     '1620029 1620030 1620031 1620032 1620033 1620035 1620036 1620037 9428840 9428841 9428842 9428843 9428844 ' ||
     '9428845 9428846 9428847 9428848'),
    -- P-ARM006
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/arm006-washbasin-mixer',
     '1577396 1577397 1577398 1577399 1577400 1577402 1577403 1577404 9426746 9426747 9426748 9426749 9426750 ' ||
     '9426751 9426752 9426753 9426754'),
    -- P-ARM008
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/arm008-washbasin-mixer',
     '9426756 9426757 9426758 9426759 9426760 9426761 9426763'),
    -- P-BOX006_RETTANGOLO
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box006-rettangolo-washbasin-mixer',
     '4229704 9418447'),
    -- P-BOX006_Round
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box006-round-washbasin-mixer',
     '1631695 1631696 1631697 1631698 1631699 1631700 1631701 1631702 1631703 9428895 9428896 9428897 9428898 ' ||
     '9428899 9428900 9428901 9428902 9428903'),
    -- P-BOX006_SQUARE
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box006-square-washbasin-mixer',
     '4229705 9418449'),
    -- P-BOX006
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box006-washbasin-mixer',
     '1574907 4229703 4230155 4230675 4230683 4230686 4230689 4230742 4230953 8553371 9418109 9418332 9418621 ' ||
     '9418950 9419132 9421280 9422573 9425938'),
    -- P-BOX008_RETTANGOLO
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box008-rettangolo-washbasin-mixer',
     '4229707 9418486'),
    -- P-BOX008_Round
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box008-round-washbasin-mixer',
     '1631704 1631705 1631706 1631707 1631708 1631709 1631710 1631711 1631712 9428904 9428905 9428906 9428907 ' ||
     '9428908 9428909 9428910 9428911 9428912'),
    -- P-BOX008
    ('tapwell', 'https://www.tapwell.no/produkter/innbygging/servantbatteri1/box008-washbasin-mixer',
     '1575709 4229706 4230156 4230677 4230681 4230691 4230743 4230955 4230956 8553370 9418108 9418330 9418604 ' ||
     '9419302 9420322 9421346 9422572 9424541'),
    -- P-ARM180
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm180-kitchen-mixer',
     '1575050 4230853 4230854 4230855 4230856 4230857 4230858 4230859 4231071 4231072 4231073 9423589 9423590 ' ||
     '9423591 9423592 9423593 9423594 9423595 9424258 9424259 9424260 9424261'),
    -- P-ARM184
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm184-kitchen-mixer',
     '4230798 4230805 4230812 4230815 4230818 4230821 4230835 4231074 4231075 4231076 9423470 9423504 9423510 ' ||
     '9423518 9423525 9423529 9423533 9424262 9424263 9424347'),
    -- P-ARM185
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm185-kitchen-mixer',
     '4230787 4230881 4230882 4230883 4230884 4230885 4230886 4231078 4231079 4231081 9423492 9423618 9423619 ' ||
     '9423620 9423621 9423622 9423623 9424281 9424282 9424283'),
    -- P-ARM375
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm375-kitchen-mixer',
     '1575062 1575063 1575064 1575065 1575066 1575067 1575068 1575069 1575071 9426353 9426354 9426356 9426357 ' ||
     '9426358 9426360 9426362 9426363 9426364'),
    -- P-ARM375_Mono
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm375-mono-kitchen-mixer',
     '1611022 1611023 1611024 1611025 1611026 9429837 9429838 9429839 9429840 9429841'),
    -- P-ARM380
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm380-kitchen-mixer',
     '1614858 1614859 1614860 1614861 1614862 1614864 1614865 1614866 1614867 9426276 9426278 9426280 9426282 ' ||
     '9426284 9426286 9426288 9426290 9426292 9426296'),
    -- P-ARM384
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm384-kitchen-mixer',
     '1614900 1614901 1614902 1614903 1614904 1614905 1614906 1614907 1614909 9426265 9426266 9426267 9426268 ' ||
     '9426269 9426270 9426272 9426273 9426590'),
    -- P-ARM385
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm385-kitchen-mixer',
     '1575052 1575053 1575054 1575055 1575056 1575057 1575058 1575059 1575060 1575061 9426339 9426340 9426341 ' ||
     '9426344 9426345 9426346 9426347 9426348 9426349 9426350'),
    -- P-ARM385_Mono
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm385-mono-kitchen-mixer',
     '1611017 1611018 1611019 1611020 1611021 9429797 9429798 9429799 9429800 9429801'),
    -- P-ARM577
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm577-kitchen-mixer',
     '1614803 1614804 1614805 1614806 1614807 1614808 1614809 1614810 1614811 1614812 9426387 9426388 9426390 ' ||
     '9426391 9426392 9426393 9426394 9426395 9426396 9426397'),
    -- P-ARM580
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm580-kitchen-mixer',
     '1614882 1614883 1614884 1614885 1614886 1614887 1614888 1614889 1614890 1614891 9426315 9426318 9426319 ' ||
     '9426321 9426323 9426327 9426329 9426331 9426333 9426335'),
    -- P-ARM584
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm584-kitchen-mixer',
     '1614813 1614814 1614815 1614816 1614817 1614819 1614820 1614821 1614822 9426298 9426299 9426300 9426301 ' ||
     '9426302 9426304 9426305 9426306 9426307'),
    -- P-ARM587
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm587-kitchen-mixer',
     '1614925 1614926 1614927 1614928 1614929 1614930 1614931 1614932 1614933 1614934 9424523 9426377 9426378 ' ||
     '9426380 9426381 9426382 9426383 9426384 9426385 9426386'),
    -- P-ARM885
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm885-kitchen-mixer',
     '1575051 4230788 4230808 4230813 4230823 4230847 4230848 4230908 4231082 4231083 9423493 9423511 9423515 ' ||
     '9423519 9423535 9423572 9423573 9424285 9424286 9424287'),
    -- P-ARM887
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm887-kitchen-mixer',
     '4230803 4230809 4230824 4230849 4230851 4230852 4230909 4231084 4231085 4231086 9423508 9423512 9423516 ' ||
     '9423536 9423578 9423579 9423582 9424265 9424266 9424267'),
    -- P-ARM887_Mono
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm887-mono-kitchen-mixer',
     '1611027 1611028 1611029 1611030 1611031 9429792 9429793 9429794 9429795 9429796'),
    -- P-ARM980
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm980-kitchen-mixer',
     '1575073 4230789 4230867 4230868 4230869 4230871 4230872 4230873 4231088 4231089 9423496 9423604 9423605 ' ||
     '9423606 9423607 9423608 9423609 9424273 9424274 9424275'),
    -- P-ARM984
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm984-kitchen-mixer',
     '1575072 4230393 4230791 4230807 4230811 4230822 4230843 4230845 4231091 4231092 9423497 9423514 9423517 ' ||
     '9423526 9423534 9423567 9423569 9424277 9424278 9424279'),
    -- P-ARM985
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm985-kitchen-mixer',
     '4230894 4230895 4230896 4230897 4230898 4230899 4230901 4231094 4231095 4231096 9423632 9423633 9423634 ' ||
     '9423636 9423637 9423638 9423639 9424269 9424270 9424271'),
    -- P-ARM985_Mono
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm985-mono-kitchen-mixer',
     '1611032 1611033 1611034 1611035 1611036 9429842 9429843 9429844 9429845 9429846'),
    -- P-FBLV180
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/classic/fblv180-kitchen-mixer',
     '4230337 4231104 9423455'),
    -- P-FME181
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/classic/fme181-kitchen-mixer',
     '4230294 4230392'),
    -- P-FME184
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/classic/fme184-kitchen-mixer',
     '1575074 4230782 9423474 9424309'),
    -- P-EVM179
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evm179-kitchen-mixer',
     '4230372 4230373'),
    -- P-EVO018
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo018-kitchen-mixer',
     '9429811 9429812 9429813 9429814 9429815 9429816 9429817'),
    -- P-EVO098
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo098-kitchen-mixer',
     '9429803 9429804 9429805 9429806 9429807 9429808 9429809'),
    -- P-EVO176
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo176-kitchen-mixer',
     '4230282 4230367 9423588'),
    -- P-EVO180
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo180-kitchen-mixer',
     '4229744 4230272 4230357 4230358 4230599 4230648 4230651 4230993 4230994 4230995 9423482 9423555 9424238 ' ||
     '9424239'),
    -- P-EVO184
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo184-kitchen-mixer',
     '1575046 1575047 4230275 4230359 4230361 4230362 4230601 4230613 4230655 4230786 9423488 9423556 9424241 ' ||
     '9424242'),
    -- P-EVO185
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo185-kitchen-mixer',
     '4230278 4230363 4230364 4230365 4230602 4230614 4230659 4230825 4230997 4230998 9420881 9423551 9423557 ' ||
     '9424250 9424251'),
    -- P-EVO186
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo186-kitchen-mixer',
     '4230285 4230368 9423554'),
    -- P-EVO980
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo980-kitchen-mixer',
     '4230311 4230369 4230771 4230772 4230773 4230774 4230775 4230793 4231098 4231099 9423462 9423463 9423464 ' ||
     '9423466 9423467 9423499 9423559 9424244 9424245'),
    -- P-EVO984
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/evo/evo984-kitchen-mixer',
     '1581604 4230312 4230371 4230776 4230777 4230778 4230779 4230781 4230785 4231102 9423459 9423468 9423469 ' ||
     '9423472 9423473 9423487 9423558 9424247 9424248'),
    -- P-RIN184
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin184-kitchen-mixer',
     '4230662 4230792 9423498'),
    -- P-RIN285
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin285-kitchen-mixer',
     '1575049 4230784 9423486 9424314'),
    -- P-RIN885
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin885-kitchen-mixer',
     '4230376 4231105 9424254'),
    -- P-RIN886
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin886-kitchen-mixer',
     '4229769 4231003 9424255'),
    -- P-RIN887
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin887-kitchen-mixer',
     '1575048 4230377 9424256'),
    -- P-RIN984
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/rin/rin984-kitchen-mixer',
     '4230783 4231106 9423484 9424257'),
    -- P-SK_New_180
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/sk/sk-new-180-kitchen-mixer',
     '1620021 9423450'),
    -- P-SK_New_184
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/sk/sk-new-184-kitchen-mixer',
     '1620058 9423452'),
    -- P-SK_New_980
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/sk/sk-new-980-kitchen-mixer',
     '1620038 9423451'),
    -- P-SK_New_984
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/sk/sk-new-984-kitchen-mixer',
     '9423453'),
    -- P-Diskho_2040
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-2040-kitchen-sink',
     '1577675 1577676 1577677 1577678 1577679 9421697 9421698 9421699 9429196 9429197'),
    -- P-Diskho_3040
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-3040-kitchen-sink',
     '1577681 1577682 1577683 1607002 1607073 9422636 9422637 9422640 9422641 9427916'),
    -- P-Diskho_5040
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-5040-kitchen-sink',
     '1577685 1607003 6176117 6176118 6176121 9420298 9420299 9420301 9422642 9422643 9427823'),
    -- P-Diskho_5540_3mm
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-5540-3mm-kitchen-sink',
     '1607241 1607242 9428629 9428630'),
    -- P-Diskho_5540
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-5540-kitchen-sink',
     '1577687 1577688 9422646 9422647 9422651'),
    -- P-Diskho_7040
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-7040-kitchen-sink',
     '6176122 6176125 9420302 9420305'),
    -- P-Diskho_8040
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-8040-kitchen-sink',
     '1577690 1577691 1577692 1577693 1607243 1630768 9422652 9422653 9422655 9422656 9422657 9427824'),
    -- P-Diskho_8140
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-8140-kitchen-sink',
     '1577694 1577695 1577696 1631733 9422658 9422659 9422660 9422662'),
    -- P-Diskho_Level_6060
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-6060-kitchen-sink',
     '9427225 9427228 9427229'),
    -- P-Diskho_Level_6061
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-6061-kitchen-sink',
     '9429978 9429979 9429980'),
    -- P-Diskho_Level_60635
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-60635-kitchen-sink',
     '9429981 9429982 9429983'),
    -- P-Diskho_Level_8060
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-8060-kitchen-sink',
     '9429987 9429988 9429989'),
    -- P-Diskho_Level_8061
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-8061-kitchen-sink',
     '9429990 9429991 9429992'),
    -- P-Diskho_Level_80635
    ('tapwell', 'https://www.tapwell.no/produkter/kjokken/kjokkenkum/diskho-level-80635-kitchen-sink',
     '9429984 9429985 9429986')
) card(supplier_key, fdv_url, article_numbers)
cross join lateral pg_catalog.string_to_table(card.article_numbers, ' ') article(number)
on conflict (supplier_key, supplier_product_number) do nothing;
