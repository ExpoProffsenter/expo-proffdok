import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const { PGlite } = await import(process.env.HR_PGLITE_PATH || "@electric-sql/pglite");
const db = new PGlite();
const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const fdv = "https://example.com/catalog-fdv.pdf";
const inherited = "https://example.com/master-fdv.pdf";
const actor = (mode) => db.exec(`
  reset role;
  select set_config('qa.mode', '${mode}', false);
  set role authenticated;
`);
const read = async (ids, source = "internal") =>
  (await db.query("select * from public.get_store_catalog_fdv_links($1, $2) order by item_id", [ids, source])).rows;
const save = async (item, url, expected) =>
  (await db.query("select public.save_store_catalog_fdv_link($1, $2, $3) as url", [item, url, expected])).rows[0].url;
const rejects = (fn, code) => assert.rejects(fn, (error) => error.code === code);

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql as
      $$ select case when current_setting('qa.mode', true) <> 'anon' then '${id(50)}'::uuid end $$;
    create function public.current_user_has_internal_store_catalog_access() returns boolean language sql as
      $$ select current_setting('qa.mode', true) in ('internal', 'admin') $$;
    create function public.current_user_has_internal_store_price_search_access() returns boolean language sql as
      $$ select current_setting('qa.mode', true) = 'prices' $$;
    create function public.current_user_has_pro_store_catalog_access() returns boolean language sql as
      $$ select current_setting('qa.mode', true) in ('pro', 'other-firm') $$;
    create function public.current_user_can_manage_internal_store_catalog() returns boolean language sql as
      $$ select current_setting('qa.mode', true) = 'admin' $$;
    create function public.current_sales_company_id() returns uuid language sql as
      $$ select case when current_setting('qa.mode', true) = 'pro' then '${id(51)}'::uuid else '${id(52)}'::uuid end $$;
    create function public.internal_store_catalog_normalize_supplier(text) returns text language sql as
      $$ select lower(regexp_replace(trim($1), '[[:space:]]+', ' ', 'g')) $$;
    create table public.internal_store_catalog_imports(id uuid primary key, status text);
    create table public.internal_store_catalog_items(
      id uuid primary key, supplier_key text, supplier_product_number text,
      last_import_id uuid, is_active boolean, unique (supplier_key, supplier_product_number)
    );
    create table public.product_document_master(product_no text primary key, supplier text, active boolean, fdv_url text);
    create table public.store_catalog_company_supplier_access(company_id uuid, supplier_key text, is_active boolean);
    insert into public.internal_store_catalog_imports values ('${id(10)}','active'), ('${id(11)}','archived');
    insert into public.internal_store_catalog_items values
      ('${id(1)}','baden haus','03052','${id(10)}',true),
      ('${id(2)}','other','03052','${id(10)}',true),
      ('${id(3)}','baden haus','3052','${id(10)}',true),
      ('${id(4)}','baden haus','02606','${id(10)}',false),
      ('${id(5)}','baden haus','02600','${id(11)}',true);
    insert into public.product_document_master values
      ('03052','BADEN  HAUS',true,'${inherited}'),
      ('02606','Baden Haus',true,'${inherited}'),
      ('02600','Baden Haus',true,'${inherited}');
    insert into public.store_catalog_company_supplier_access values
      ('${id(51)}','baden haus',true), ('${id(51)}','other',false), ('${id(52)}','baden haus',false);
  `);

  const foundation = await readFile("supabase/migrations/20260908105500_fase39b1_internal_store_catalog.sql", "utf8");
  const itemDefinition = foundation.slice(
    foundation.indexOf("create table if not exists public.internal_store_catalog_items ("),
    foundation.indexOf("create index", foundation.indexOf("create table if not exists public.internal_store_catalog_items (")),
  ).split(";")[0];
  await db.exec(`
    alter table public.internal_store_catalog_items rename to fdv_fixture_items;
    ${itemDefinition};
    create function public.internal_store_catalog_normalize_sku(text) returns text language sql as $$ select upper(trim($1)) $$;
    create function public.internal_store_catalog_normalize_gtin(text) returns text language sql as $$ select regexp_replace($1, '[^0-9]', '', 'g') $$;
    insert into public.internal_store_catalog_items (
      id, supplier_name, supplier_key, supplier_product_number, supplier_product_number_key,
      last_import_id, is_active, purchase_net_ex_vat, customer_price_ex_vat, customer_price_incl_vat
    ) select id, supplier_key, supplier_key, supplier_product_number, supplier_product_number,
      last_import_id, is_active, 100, 200, 250 from public.fdv_fixture_items;
    drop table public.fdv_fixture_items;
  `);
  await db.exec(await readFile("supabase/migrations/20261130150719_store_catalog_fdv_links.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201105000_store_catalog_cordel_urls.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201123000_store_catalog_automatic_fdv.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201160000_cordel_additional_manufacturer_fdv.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201161000_linn_bad_catalog_fdv.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201162000_extend_linn_bad_catalog_fdv.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201163000_catalog_fdv_inr_tapwell.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201164000_catalog_fdv_bathroom_manufacturers.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201170000_catalog_fdv_duravit.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201190000_catalog_fdv_duravit_more.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201203000_catalog_fdv_duravit_tapwell.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201210000_catalog_fdv_tece_korsbakken_flexit.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201220000_catalog_fdv_tece_korsbakken_more.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261201230000_catalog_fdv_more_verified_manufacturer_articles.sql", "utf8"));
  const geberitHansgrohe = await readFile("supabase/migrations/20261203213000_catalog_fdv_geberit_hansgrohe.sql", "utf8");
  await db.exec(geberitHansgrohe);
  await db.exec(geberitHansgrohe);
  await db.exec(await readFile("supabase/migrations/20261203220000_catalog_fdv_oras_hoiax.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203223000_catalog_fdv_fibo_oso.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203224500_catalog_fdv_dansani_scandtap.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203230000_catalog_fdv_complete_furniture.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203231500_catalog_fdv_kermi_panel_radiators.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203233000_catalog_fdv_varmesystemer_stelrad.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203234500_catalog_fdv_heating_and_water_systems.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203235500_catalog_fdv_expansion_vessels_and_radiators.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261203235900_catalog_fdv_thermia_nordic.sql", "utf8"));
  await db.exec(await readFile("supabase/migrations/20261204100000_catalog_fdv_thermia_mega_abk_heat_pumps.sql", "utf8"));
  const abkMigration = await readFile("supabase/migrations/20261204101500_catalog_fdv_abk_heat_pump_manuals.sql", "utf8");
  await db.exec(abkMigration);
  await db.exec(abkMigration);
  const abkManuals = [
    { description: "Toshiba Digital Inverter RAV-GM1401ATJP-E1", numbers: ["106359"], url: "https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106359-installasjonsmanual-toshiba-rav-gm1401atjp-e1.pdf" },
    { description: "Toshiba ESTIA HWT-1101XWHT9W-E / HWT-1101HRW-E", numbers: ["320065"], url: "https://www.toshibavarmepumper.no/globalassets/inriver/resources/r320041-installasjonsmanual-toshiba-estia-innedel.pdf" },
    { description: "NIBE F372 3x230 V / 3x400 V", numbers: ["520001","520002"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/890853/storage/ODkwODUzLzAvbWFzdGVyLy8vNDk5NjM1Nzgw" },
    { description: "NIBE F110", numbers: ["520009"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/879774/storage/ODc5Nzc0LzAvbWFzdGVyLy8vNDk4NDk1MzA3" },
    { description: "NIBE SMO 20", numbers: ["520255"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/849973/storage/ODQ5OTczLzAvbWFzdGVy" },
    { description: "NIBE SMO 40", numbers: ["520256"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/877123/storage/ODc3MTIzLzAvbWFzdGVy" },
    { description: "NIBE F1145-17", numbers: ["521215"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/36090/storage/MDM2MDkwLzAvbWFzdGVy" },
    { description: "NIBE VVM 225 R EM", numbers: ["523179","523960","523962"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/849364/storage/ODQ5MzY0LzAvbWFzdGVyLy8vNDk2OTIxMDQ4" },
    { description: "NIBE F1345-40 / F1345-60 uten kuldebærerpumpe", numbers: ["523243","523244"], url: "https://installer.nibe.eu/download/18.7a0d4d117d0b32b7fde07/1637152118008/F1345%20Installer%20Manual.pdf" },
    { description: "NIBE HBS 05-12 / HBS 05-16", numbers: ["523258","523259"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/38612/storage/MDM4NjEyLzAvbWFzdGVy" },
    { description: "NIBE SMO S40", numbers: ["523996"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/849021/storage/ODQ5MDIxLzAvbWFzdGVyLy8vNDk2ODc1NTA5" },
    { description: "NIBE VVM S320 R EM, inkludert 3x400 V NL", numbers: ["523998","523999","524100"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/121229/storage/MTIxMjI5LzAvbWFzdGVyLy8vNDk2ODY1NTE2" },
    { description: "NIBE MT-WH21-026-F", numbers: ["524444"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/28157/storage/MDI4MTU3LzAvbWFzdGVy" },
    { description: "NIBE F1355-43", numbers: ["526128"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/26957/storage/MDI2OTU3LzAvbWFzdGVy" },
    { description: "NIBE S735-4 / S735-7", numbers: ["534382","534385","534388","534389"], url: "https://assetstore.nibe.se/hcms/v2.3/entity/document/893123/storage/ODkzMTIzLzAvbWFzdGVyLy8vNTAxMDE5NTYx" },
    { description: "alpha innotec PWZSV 122H3S / 162H3S", numbers: ["610006","610007"], url: "https://www.alphainnotec.no/globalassets/inriver/resources/r610007-brukermanual-alpha-innotec-pwzsv-h1-h3--serie.pdf" },
    { description: "alpha innotec SWCV 92H3", numbers: ["610012"], url: "https://www.alphainnotec.no/globalassets/inriver/resources/r610013-brukermanual-alpha-innotec-swcv-h3.pdf" },
  ];
  const cordel = async (item) => (await db.query(
    "select public.get_store_catalog_cordel_urls($1) as urls", [item],
  )).rows[0].urls;

  await actor("internal");
  await rejects(() => cordel(id(1)), "42501");
  await rejects(() => db.query("select urls from public.internal_store_catalog_cordel_urls"), "42501");
  await rejects(() => db.query("select fdv_url from public.internal_store_catalog_exact_fdv"), "42501");
  assert.deepEqual(await read([1, 2, 3, 4, 5].map(id)), [
    { item_id: id(1), fdv_url: inherited },
    { item_id: id(2), fdv_url: "" },
    { item_id: id(3), fdv_url: "" },
  ]);
  await rejects(() => save(id(1), fdv, inherited), "42501");
  await rejects(() => read([id(1)], "prices"), "42501");
  await rejects(() => read(Array(51).fill(id(1))), "22023");
  await rejects(() => db.query("select fdv_url from public.internal_store_catalog_items"), "42501");

  await actor("prices");
  assert.deepEqual(await read([id(1)], "prices"), [{ item_id: id(1), fdv_url: inherited }]);
  await rejects(() => read([id(1)]), "42501");
  await actor("pro");
  assert.deepEqual(await read([id(1), id(2)], "pro"), [{ item_id: id(1), fdv_url: inherited }]);
  await rejects(() => read([id(1)]), "42501");
  await actor("other-firm");
  assert.deepEqual(await read([id(1)], "pro"), []);
  await actor("anon");
  await rejects(() => read([id(1)]), "42501");
  await db.exec("reset role; set role anon");
  await rejects(() => read([id(1)]), "42501");

  await actor("admin");
  await rejects(() => save(id(4), fdv, ""), "P0002");
  for (const invalid of ["javascript:alert(1)", "https://a.example@b.example", "http://example.com", "https://example.com/a b"]) {
    await rejects(() => save(id(1), invalid, inherited), "22023");
  }
  assert.equal(await save(id(1), fdv, inherited), fdv);
  assert.equal(await save(id(1), fdv, inherited), fdv, "retry is idempotent");
  await rejects(() => save(id(1), "", inherited), "PT409");
  assert.equal(await save(id(1), "", fdv), "");
  assert.equal((await read([id(1)]))[0].fdv_url, "", "explicit removal does not restore old master link");
  assert.equal(await save(id(1), fdv, ""), fdv);
  await db.exec(`
    reset role;
    update public.internal_store_catalog_imports set status='archived' where id='${id(10)}';
    insert into public.internal_store_catalog_imports values ('${id(12)}','loading');
  `);
  await actor("admin");
  const batchItem = {
    supplier_name: "Baden Haus", supplier_product_number: "03052",
    purchase_net_ex_vat: 100, customer_price_ex_vat: 200, customer_price_incl_vat: 250,
  };
  const batch = (items) => db.query("select public.import_internal_store_catalog_batch($1, $2)", [
    id(12), JSON.stringify(items),
  ]);
  await batch([
    { ...batchItem, source_line_no: 2, cordel_urls: ["https://example.com/older.pdf"] },
    { ...batchItem, source_line_no: 3, cordel_urls: [
      "javascript:alert(1)", "http://example.com/unsafe", inherited, "https://user@example.com/file", fdv,
      "https://example.com/extra.pdf",
    ] },
  ]);
  const fossDoc = "https://fossbad.no/wp-content/uploads/2024/03/Fossbad_FDV_2024.pdf";
  const inrDoc = "https://www.inr.no/globalassets/pim/documents/fdv-inr-dusjlosninger-no-167809.pdf";
  const inrFurniture = "https://www.inr.no/globalassets/pim/documents/fdv-inr-baderomsmobler-no-157976.pdf";
  const inrWarmers = "https://www.inr.no/globalassets/pim/documents/fdv-inr-handkletorkere-no-167810.pdf";
  const additionalFixtures = [
    ["Foss Fabrikker", "qa-foss-cabinet", "UNDERSK 60", fossDoc, fossDoc],
    ["Foss Fabrikker", "qa-foss-basin", "SERVANT CALICE HVIT", fossDoc, fossDoc],
    ["Foss Fabrikker", "qa-foss-silestone", "SERVANT SILESTONE", fossDoc, ""],
    ["INR Norge", "qa-inr-stage", "SPEILSKAP STAGE 50", inrFurniture, inrFurniture],
    ["INR Norge", "qa-inr-twin", "HØYSKAP TWIN", inrFurniture, inrFurniture],
    ["INR Norge", "qa-inr-level", "BENKEPLATE LEVEL", inrFurniture, ""],
    ["INR Norge", "qa-inr-bow", "HÅNDKLETØRKER BOW", inrWarmers, inrWarmers],
    ["INR Norge", "qa-inr-line", "HÅNDKLETØRKER LINE", inrWarmers, inrWarmers],
    ["INR Norge", "qa-inr-hook", "KNAGG LINE", inrWarmers, ""],
    ["INR Norge", "qa-inr-core", "SERVANTSKAP CORE AVANT 100, C.G", null, "https://www.inr.no/support/vedlikehold-bad/vedlikehold-rengjoring-baderomsmobler/"],
    ["INR Norge", "qa-inr-wave", "BENKEPLATE WAVE 100, CH/M.B", null, "https://www.inr.no/globalassets/pim/documents/vedlikeholdsrad-for-benkeplater-no-160824.pdf"],
    ["INR Norge", "qa-inr-arc", "DUSJVEGG ARC 3 ORIGINAL", null, inrDoc],
    ["INR Norge", "qa-inr-bric", "DUSJKABINETT BRIC 3, 90X90", null, "https://www.inr.no/globalassets/pim/documents/fdv-bric-no-153850.pdf"],
    ["INR Norge", "qa-inr-spare", "GLASS TIL DUSJVEGG ARC 3", null, ""],
    ["Tapwell", "qa-tapwell-arm185", "ARM185 BLACK CHROME-KJØKKENBATTERI M. UTTREKK", null, "https://www.tapwell.no/storage/98A060FD5E4BEFDB622BE579A47D54D39C265EEE05384AAA09BF4F3E75750442/9bd690e41d5c4cb783ea3fdbf44b4d41/pdf/media/40beefb11df848998dda13aeeee3f562/P-ARM185_PS_NO.pdf"],
    ["Tapwell", "qa-tapwell-spare", "KERAMISK INNSATS TIL ARM185 KJØKKENBATTERI", null, ""],
    ["Dansani 42%", "qa-dansani-calidris", "SERV.SK 1SK 20X100X50 CG HVIT-20X100X50CM", null, "https://mediabank.dansani.dk/cdn/xZcntj/m965.pdf"],
    ["Dansani 42%", "qa-dansani-other", "SERV.SK 1SK 20X100X50 LUNA HVIT", null, ""],
    ["Svedbergs", "qa-svedbergs-skoga", "SKOGA DUSJNISJE 100 ENKEL", null, "https://www.svedbergs.no/globalassets/svedbergsimport/documents/104/104076.pdf"],
    ["Svedbergs", "qa-svedbergs-epos", "EPOS SERVANTSKAP 100X45H 2S", null, "https://prosjekt.svedbergs.no/globalassets/svedbergsimport/documents/104/104075.pdf"],
    ["Svedbergs", "qa-svedbergs-spare", "HJUL TIL SKOGA DUSJNISJE", null, ""],
    ["VikingBad", "qa-vikingbad-mie", "SERVANTSKAP FGREP MIE 100-SKANDINAVISK EIK", null, "https://info.vikingbad.no/filer/index/Baderomsmobler_FDV_MIE"],
    ["VikingBad", "qa-vikingbad-fay", "SERVANTSKAP SLETT FAY 100-HVIT MATT", null, "https://media.vikingbad.no/documents/product/no/baderomsmobler/fay/FDV/FDV_Fay_generell.pdf"],
    ["VikingBad", "qa-vikingbad-sofia", "DUSJKABINETT SOFIA BASIC-100X100X210CM HVIT/HVIT", null, "https://info.vikingbad.no/filer/index/Dusjkabinett_VikingBad%20Sofia_FDV"],
    ["VikingBad", "qa-vikingbad-unknown", "DUSJKABINETT SOFIA UKJENT", null, ""],
    ["Macro Design", "qa-macro-flow", "Flow Nisje 2D 100-105 Hvit Ice", null, "https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-dusjer-no.pdf"],
    ["Macro Design", "qa-macro-crown", "Crown Underskap 100x45 Frame Hvit", null, "https://www.macrodesign.no/globalassets/macro-design/om-oss/garantier/fdv-mobler-no.pdf"],
    ["Macro Design", "qa-macro-spare", "Spirit Påbyggingsprofil 3cm Hvit Normal", null, ""],
    ["Linn Bad", "qa-linn-ingrid", "HØGSKAP INGRID KVIT 40", null, "https://www.linnbad.no/monteringsanvisningar-1/ingrid"],
    ["Linn Bad", "qa-linn-smal", "SERVANTSKAP  INGRID SMAL KVIT 60", fossDoc, "https://www.linnbad.no/monteringsanvisningar-1/ingrid-smal"],
    ["Linn Bad", "qa-linn-mari-smal", "HØGSKAP MARI SMAL 60 2D", null, "https://www.linnbad.no/monteringsanvisningar-1/mari-h7jxe"],
    ["Linn Bad", "qa-linn-emma-smal", "SERVANTSKAP EMMA SMAL EK 60", null, "https://www.linnbad.no/monteringsanvisningar-1/emma-smal"],
    ["Linn Bad", "qa-linn-hanna", "SERVANTSKAP HANNA EIK 60 2SK", null, "https://www.linnbad.no/monteringsanvisningar-1/silje-s98ky"],
    ["Linn Bad", "qa-linn-vikja", "SPEILSKAP VIKJA KVIT 60", null, "https://www.linnbad.no/monteringsanvisningar-1/vikja-speilskap"],
    ["Linn Bad", "qa-linn-vange", "SPEIL VANGE KM 100", null, "https://www.linnbad.no/monteringsanvisningar-1/speil"],
    ["Linn Bad", "qa-linn-washroom", "SKAP OVER VASK/TØRK ASK 40", null, "https://www.linnbad.no/monteringsanvisningar-1/mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd"],
    ["Linn Bad", "qa-linn-cor", "TOPPLATE CORIAN 60", null, "https://www.linnbad.no/monteringsanvisningar-1/mari-9ss29-w5egz-8s7he-ed3rh-tf54d-jgwj6-7jgfw-6rywd-shctr"],
    ["Linn Bad", "qa-linn-unknown-smal", "SERVANTSKAP SELMA SMAL KVIT 60", null, ""],
    ["Linn Bad", "qa-linn-unknown-washroom", "UNDERSKAP GRÅ 40CM", null, ""],
    ["Linn Bad", "qa-linn-implied-vikja", "SPEIL VIKJA KVIT 60", null, ""],
    ["Linn Bad", "qa-linn-grep", "GREP MARI KROM 100", fossDoc, ""],
    ["Annen leverandør", "qa-linn-wrong-supplier", "HØGSKAP INGRID KVIT 40", null, ""],
  ];
  await batch(additionalFixtures.map(([supplier_name, supplier_product_number, description, url]) => ({
    ...batchItem, supplier_name, supplier_product_number, description, cordel_urls: [url],
  })));
  await batch([
    { ...batchItem, supplier_name: "Foss Fabrikker", supplier_product_number: "qa-foss", description: "SERVANTSK 60", cordel_urls: [null, fossDoc] },
    { ...batchItem, supplier_name: "Foss Fabrikker", supplier_product_number: "qa-foss-wrong", description: "FINÉRT VEGGFESTE", cordel_urls: [fossDoc] },
    { ...batchItem, supplier_name: "INR Norge", supplier_product_number: "qa-inr", description: "DUSJHJØRNE LINC 13", cordel_urls: [inrDoc] },
    { ...batchItem, supplier_name: "INR Norge", supplier_product_number: "qa-inr-wrong", description: "HØYSKAP GRAND", cordel_urls: [inrDoc] },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "qa-other", description: "SERVANTSK 60", cordel_urls: [fossDoc] },
    { ...batchItem, supplier_name: "Foss Fabrikker", supplier_product_number: "qa-forged", description: "SERVANTSK 60", cordel_urls: [fossDoc + "?other=1"] },
  ]);
  await batch([batchItem]);
  await batch([
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "0738450041", description: "D-Neo servant" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "738450041", description: "D-Neo servant" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "0738450041", description: "D-Neo servant" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "BR410200707", description: "Brioso servantskap" },
    { ...batchItem, supplier_name: "Tapwell", supplier_product_number: "9423589", description: "ARM180 kjøkkenbatteri" },
    { ...batchItem, supplier_name: "TECE", supplier_product_number: "6102831", description: "TECE betjeningsplate" },
    { ...batchItem, supplier_name: "Korsbakken", supplier_product_number: "340102060", description: "Eris servantskap" },
    { ...batchItem, supplier_name: "Flexit", supplier_product_number: "800110", description: "Nordic S2 ventilasjonsaggregat" },
    { ...batchItem, supplier_name: "Korsbakken", supplier_product_number: "2387088", description: "Klikkventil" },
    { ...batchItem, supplier_name: "TECE", supplier_product_number: "1399606", description: "TECElogo Push-fit" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "0030341000", description: "Vero tilbehør" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "720269620000000", description: "Sustano dusjkar" },
    { ...batchItem, supplier_name: "Korsbakken", supplier_product_number: "00661", description: "Classic bolleservant" },
    { ...batchItem, supplier_name: "TECE", supplier_product_number: "5115701", description: "UNIPEX rør-i-rør" },
    { ...batchItem, supplier_name: "Geberit Direkte", supplier_product_number: "1387220", description: "AquaClean Sela dusjtoalett" },
    { ...batchItem, supplier_name: "Grossister", supplier_product_number: "1387946", description: "Geberit Duofix Omega" },
    { ...batchItem, supplier_name: "Grossister", supplier_product_number: "4244212", description: "Hansgrohe Ecostat 1001 CL" },
    { ...batchItem, supplier_name: "Hansgrohe AS", supplier_product_number: "26014670", description: "Hansgrohe Raindance Select S 120" },
    { ...batchItem, supplier_name: "Høiax", supplier_product_number: "8025212", description: "Titanium Extreme ECO 200 Cl" },
    { ...batchItem, supplier_name: "Oras Direkte", supplier_product_number: "1365165", description: "Oras Aurelia dusjkran i krom" },
    { ...batchItem, supplier_name: "Oras Direkte", supplier_product_number: "1365168", description: "Oras Aurelia dusjpakke i børstet stål" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "0089M00", description: "BADEROMSP 0089M00 ABERDEEN" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "102283-E", description: "SKJØTEPROFIL TODELT ALU 2400" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "0145KM00", description: "KJØKKENPL 0145KM00S SOFT CEMENT" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "130057", description: "BENKEPL HELTRE EIK GR-OLJET 30-PF" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "400550", description: "GLASSPLATE HERDET KLART 700MM" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "890085", description: "BRANNPANEL 0085 S" },
    { ...batchItem, supplier_name: "Grossister", supplier_product_number: "8004022", description: "CHARGE R2.2 WIFI STRØMSTYRING 16A OSO" },
    { ...batchItem, supplier_name: "OSO Energy", supplier_product_number: "8004022", description: "CHARGE R2.2 - 16A/1X230V, WIFI HVI" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "890085", description: "BRANNPANEL 0085 S" },
    { ...batchItem, supplier_name: "Fibo", supplier_product_number: "400594", description: "VOKSSTIFTE FIBO CLICK WAX" },
    { ...batchItem, supplier_name: "Dansani 42%", supplier_product_number: "C01-C099", description: "SERV.SK 1D 58X50X35" },
    { ...batchItem, supplier_name: "Dansani 42%", supplier_product_number: "S510-103", description: "SP.SKAP AMBI 2D" },
    { ...batchItem, supplier_name: "Scandtap AB", supplier_product_number: "10000", description: "SERVANTBATTERI Vector Black" },
    { ...batchItem, supplier_name: "Scandtap AB", supplier_product_number: "46001", description: "SERVANT Solid R1" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "BR1320L0707", description: "Brioso semi-tall cabinet individual" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "XV1305LB107", description: "XViu semi-tall cabinet glass door" },
    { ...batchItem, supplier_name: "INR Norge", supplier_product_number: "372611H", description: "HØYSKAP CARVE 30/30" },
    { ...batchItem, supplier_name: "Svedbergs", supplier_product_number: "26160350", description: "INTRO HØYSKAP 160X40" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "BR1320L0707", description: "Brioso semi-tall cabinet" },
    { ...batchItem, supplier_name: "Duravit", supplier_product_number: "XV971500000", description: "XViu metallben reservedel" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "10000", description: "SERVANTBATTERI Vector Black" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "4244212", description: "Annet produkt" },
    { ...batchItem, supplier_name: "ABK", supplier_product_number: "5240304", description: "RADIATOR LINE K 10-305X1005" },
    { ...batchItem, supplier_name: "Varmesystemer", supplier_product_number: "300211800c", description: "RADIATOR 300-21-1800" },
    { ...batchItem, supplier_name: "grad", supplier_product_number: "5310304", description: "RADIATOR GRAD VKM8 10X300X1000 RAL9016 HØYRE" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "5310304", description: "RADIATOR PROFIL V (H) 10-300X400" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "5601164", description: "RADIATOR VERTEO PROFIL 10-1600X400" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "600055", description: "KONVEKTOR KKN TYPE 10, HXDXL 100X100X1000MM" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "5112105", description: "KONVEKTOR C212 MED TOPPRIST, L:1000" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "4401173", description: "MAGNA3 SIRKULASJONSPUMPE 25-40, 1~ 230 V, 180 MM" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "4410562", description: "105 LITER EKSPANSJONSKAR, GULVSTÅENDE" },
    { ...batchItem, supplier_name: "grossister", supplier_product_number: "8402603", description: "12 PNEUMATEX AQUAPRESSO EKS.KAR AD10BAR" },
    { ...batchItem, supplier_name: "grossister", supplier_product_number: "8402226", description: "AIRFIX A 25/4 10 BAR TRYKKEKSPANSJONSKAR FOR FORBRUKSVANN" },
    { ...batchItem, supplier_name: "høiax", supplier_product_number: "8377716", description: "Ekspansjonskar varmeanlegg 12L" },
    { ...batchItem, supplier_name: "thermia", supplier_product_number: "205850", description: "MEGA ECO XL 400V" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "106310", description: "TOSHIBA MULTISPLITT 2M18G3 UTEDEL" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "106315", description: "TOSHIBA MULTISPLITT 3M26G3 UTEDEL" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "528037", description: "NIBE S735C-7 AVTREKKSVARMEPUMPE" },
    ...abkManuals.flatMap(({ description, numbers }) => numbers.map(supplier_product_number => ({
      ...batchItem, supplier_name: "ABK", supplier_product_number, description,
    }))),
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "520001", description: "NIBE F372" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "106310", description: "MULTISPLITT 2M18G3 UTEDEL" },
    { ...batchItem, supplier_name: "thermia", supplier_product_number: "202770", description: "ATLAS 12 230V" },
    { ...batchItem, supplier_name: "thermia", supplier_product_number: "203645", description: "CALIBRA ECO 8 400V" },
    { ...batchItem, supplier_name: "thermia", supplier_product_number: "208302", description: "CALIBRA RXT 7" },
    { ...batchItem, supplier_name: "thermia", supplier_product_number: "207847", description: "ITEC XTR S 230-1" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "203645", description: "CALIBRA ECO 8 400V" },
    { ...batchItem, supplier_name: "abk", supplier_product_number: "526131", description: "S1155-25 EM INVERTER, 3~ 400 V, VÆSKE-VANN VARMEPUMPE" },
    { ...batchItem, supplier_name: "grossister", supplier_product_number: "8522023", description: "1 STAD 25 INNREG.VENT. U/AVT. NORDIC" },
    { ...batchItem, supplier_name: "grossister", supplier_product_number: "5111513", description: "12 SANIPEX RØR I RØR KVEIL A 50M" },
    { ...batchItem, supplier_name: "grossister", supplier_product_number: "9042328", description: "MAGNA3 25-100 180 SIRK.PUMPE" },
    { ...batchItem, supplier_name: "armaturjonsson direk", supplier_product_number: "8562386", description: "SPIROTRAP MB3 1" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "5111513", description: "12 SANIPEX RØR I RØR KVEIL A 50M" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "300211800c", description: "RADIATOR 300-21-1800" },
    { ...batchItem, supplier_name: "ABK", supplier_product_number: "5410304", description: "RADIATOR PLAN V (H) 10-305X1005" },
    { ...batchItem, supplier_name: "ABK", supplier_product_number: "5503304", description: "RADIATOR PROFIL VMULTI 12-300X1000" },
    { ...batchItem, supplier_name: "ABK", supplier_product_number: "5452304", description: "RADIATOR PLAN K HYGIENE 20-305X1105" },
    { ...batchItem, supplier_name: "Annen leverandør", supplier_product_number: "5240304", description: "RADIATOR LINE K 10-305X1005" },
  ]);
  assert.equal(await cordel(id(1)), null, "URL-feltene vises først etter aktivering");
  await db.exec(`reset role; update public.internal_store_catalog_imports set status='active' where id='${id(12)}';`);
  await actor("admin");
  assert.deepEqual(await cordel(id(1)), [null, null, inherited, null, fdv]);
  await db.exec("reset role");
  const autoItems = (await db.query("select id, supplier_product_number from public.internal_store_catalog_items where supplier_product_number like 'qa-%'")).rows;
  const bySku = Object.fromEntries(autoItems.map((item) => [item.supplier_product_number, item.id]));
  const exactRows = (await db.query(`
    select id, supplier_key, supplier_product_number from public.internal_store_catalog_items
    where supplier_product_number in ('0738450041', '738450041', 'BR410200707', '9423589', '6102831', '340102060', '800110', '2387088', '1399606', '0030341000', '720269620000000', '00661', '5115701', '1387220', '1387946', '4244212', '26014670', '8025212', '1365165', '1365168', '0089M00', '102283-E', '0145KM00', '130057', '400550', '890085', '8004022', '400594', 'C01-C099', 'S510-103', '10000', '46001', 'BR1320L0707', 'XV1305LB107', '372611H', '26160350', 'XV971500000', '5240304', '5410304', '5503304', '5452304', '300211800c', '202770', '526131', '8522023', '5111513', '9042328', '8562386', '5310304', '5601164', '600055', '5112105', '4401173', '4410562', '8402603', '8402226', '8377716', '203645', '208302', '207847', '205850', '106310', '106315', '528037')
  `)).rows;
  const abkNumbers = abkManuals.flatMap(({ numbers }) => numbers);
  const abkRows = (await db.query(`
    select id, supplier_key, supplier_product_number from public.internal_store_catalog_items
    where supplier_product_number = any($1::text[])
  `, [abkNumbers])).rows;
  assert.equal(abkRows.length, abkNumbers.length + 1);
  await actor("prices");
  const abkLinks = await read(abkRows.map(({ id }) => id), "prices");
  const abkExpected = new Map(abkManuals.flatMap(({ url, numbers }) => numbers.map(number => [number, url])));
  const abkActual = new Map(abkLinks.map(({ item_id, fdv_url }) => [item_id, fdv_url]));
  for (const { id, supplier_key, supplier_product_number } of abkRows) {
    assert.equal(abkActual.get(id), supplier_key === "abk" ? abkExpected.get(supplier_product_number) : "",
      `ABK FDV: ${supplier_key} ${supplier_product_number}`);
  }
  const duravitDoc = "https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6434563&nser=0998&ncat=washbasins";
  await actor("prices");
  const exactIds = exactRows.map(item => item.id);
  const exactLinks = new Map();
  for (let offset = 0; offset < exactIds.length; offset += 50) {
    const links = await read(exactIds.slice(offset, offset + 50), "prices");
    for (const link of links) exactLinks.set(link.item_id, link.fdv_url);
  }
  assert.equal(exactRows.length, 76);
  const kermiDoc = "https://www.kermi.com/en/de/guide/knowledge/faqs/";
  const stelradDoc = "https://www.stelrad.eu/wp-content/uploads/STR-MAINTENANCE-CLEANING.pdf";
  const exactDocuments = {
    "grad:5310304": "https://www.korado.com/faq",
    "abk:5310304": "https://www.kermi.com/en/de/guide/knowledge/faqs/",
    "abk:5601164": "https://www.kermi.com/en/de/guide/knowledge/faqs/",
    "abk:600055": "https://www.kermi.com/en/de/guide/knowledge/faqs/",
    "abk:5112105": "https://www.kermi.com/en/de/guide/knowledge/faqs/",
    "abk:4401173": "https://api.grundfos.com/literature/Grundfosliterature-6910409.pdf",
    "abk:4410562": "https://ns1.zilmet.com/en/upload/5-Documents/zilmet-expansion-vessels---instructions-for-the-user-rev08.pdf#page=2",
    "grossister:8402603": "https://assets.imi-hydronic.com/Documents/Catalogues/Norway/PDF_low/Aquapresso_NO_low.pdf",
    "grossister:8402226": "https://flamco.aalberts-hfc.com/media/files/manuals/Man_Airfix_A_D_2025-06.pdf#page=33",
    "høiax:8377716": "https://webservice.hoiax.no/WebService/Attachments/Article/pdf/5730-8377716-17-18_EkspansjonskarV_Produktark.pdf",
    "thermia:205850": "https://tcmadmin.thermia.se/docroot/dokumentbank/Mega_Mega_E_UG_BWME01UG0507_X023132_se.pdf",
    "abk:106310": "https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106310-installasjonsmanual-toshiba-multi-2m18g3-og-3m18g3-utedel.pdf",
    "abk:106315": "https://www.toshibavarmepumper.no/globalassets/inriver/resources/r106315-installasjonsmanual-toshiba-multi-3m26g3-4m27g3-og-5m34g3-utedel.pdf",
    "abk:528037": "https://assetstore.nibe.se/hcms/v2.3/entity/document/892606/storage/ODkyNjA2LzAvbWFzdGVy",
    "thermia:202770": "https://tcmadmin.thermia.se/docroot/dokumentbank/BWCA01UG0330_X027626no.pdf",
    "thermia:203645": "https://tcmadmin.thermia.se/docroot/dokumentbank/BWCA01UG0330_X027626no.pdf",
    "thermia:208302": "https://tcmadmin.thermia.se/docroot/dokumentbank/Calibra%20RXT%20UG%20NO_BWCRXT01UG0130.pdf",
    "thermia:207847": "https://tcmadmin.thermia.se/docroot/dokumentbank/iTec_XT_XTR_UG_AWIXT01UG0230_NO_X032067no.pdf",
    "abk:526131": "https://assetstore.nibe.se/hcms/v2.3/entity/document/121154/storage/MTIxMTU0LzAvbWFzdGVy",
    "grossister:8522023": "https://assets.imi-hydronic.com/Documents/Catalogues/Norway/PDF_low/STAD_PN25_NO_low.pdf",
    "grossister:5111513": "https://www.gfps.com/content/dam/gfps/se/manuals/gfps-se-manual-sanipex-classic.pdf",
    "grossister:9042328": "https://api.grundfos.com/literature/Grundfosliterature-6910409.pdf",
    "armaturjonsson direk:8562386": "https://www.spirotech.com/-/odsassets/resource/13423?culture=en&r=F&v=2025-03-21t08-22-48-79",
    "varmesystemer:300211800c": stelradDoc,
    "abk:5240304": kermiDoc,
    "abk:5410304": kermiDoc,
    "abk:5503304": kermiDoc,
    "duravit:0738450041": duravitDoc,
    "duravit:BR410200707": "https://pro.duravit.us/pro/html/default/402880943a1b6e1b013a1bd282eb0051.us-en.html?product=5383456&nser=0942&ncat=furniture",
    "tapwell:9423589": "https://www.tapwell.no/produkter/kjokken/kjokkenbatteri/arm/arm180-kitchen-mixer",
    "tece:6102831": "https://shop.tece.no/ProductDocuments/4027255130470/NO/Forvaltning%2C%20drift%20og%20vedlikehold.pdf",
    "korsbakken:340102060": "https://www.korsbakken.no/api/documents/13766",
    "flexit:800110": "https://flexitwebsiteprodstorage.blob.core.windows.net/product-documents/11969",
    "korsbakken:2387088": "https://www.korsbakken.no/api/documents/23344",
    "tece:1399606": "https://shop.tece.no/ProductDocuments/4027255055186/NO/Forvaltning%2C%20drift%20og%20vedlikehold.pdf",
    "duravit:0030341000": "https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=105158&nser=0205&ncat=accessories",
    "duravit:720269620000000": "https://pro.duravit.no/pro/html/default/402880943a1b6e1b013a1bd282eb0051.no-no.html?product=6904939&nser=1120&ncat=showers",
    "korsbakken:00661": "https://www.korsbakken.no/api/documents/22974",
    "tece:5115701": "https://shop.tece.no/ProductDocuments/8027830195531/NO/Forvaltning%2C%20drift%20og%20vedlikehold.pdf",
    "høiax:8025212": "https://webservice.hoiax.no/WebService/Attachments/Article/pdf/5781-TD_Titanium_Extreme_ECO_2026.pdf",
    "oras direkte:1365165": "https://www.oras.com/datasheet/4760/no/fdv",
    "oras direkte:1365168": "https://shop.oras.com/en/products/4769-80",
    "fibo:0089M00": "https://fibo.no/content/uploads/2023/06/FDV-Fibo-Wall-System-NO.pdf",
    "fibo:102283-E": "https://fibo.no/content/uploads/2023/06/FDV-Fibo-Wall-System-NO.pdf",
    "fibo:0145KM00": "https://fibo.no/content/uploads/2023/06/FDV-Fibo-Wall-System-NO.pdf",
    "fibo:130057": "https://fibo.no/content/uploads/2023/08/FDV-Fibo-Worktops-NO-0823.pdf",
    "fibo:400550": "https://fibo.no/content/uploads/2023/08/FDV-Fibo-Herdet-Glassplate-NO-0823.pdf",
    "fibo:890085": "https://fibo.no/content/uploads/2025/04/FDV-Fibo-Fire-Rated-Panel-NO-0425-LQ.pdf",
    "grossister:8004022": "https://osoenergy.no/wp-content/uploads/2025/03/11002369-02-Manual-OSO-Charge-R2.2-NO.pdf",
    "oso energy:8004022": "https://osoenergy.no/wp-content/uploads/2025/03/11002369-02-Manual-OSO-Charge-R2.2-NO.pdf",
    "dansani 42%:C01-C099": "https://mediabank.dansani.dk/cdn/xZcnth/m502.pdf#page=6",
    "dansani 42%:S510-103": "https://mediabank.dansani.dk/cdn/xZcnth/m502.pdf#page=6",
    "scandtap ab:10000": "https://scandtap.com/wp-content/uploads/2021/11/FDV-10000-Primy-2021.pdf",
    "scandtap ab:46001": "https://scandtap.com/wp-content/uploads/2023/09/FDV-40000-Scandtap-2023.pdf",
    "duravit:BR1320L0707": "https://www.duravit.se/dimg/6553987.pdf#page=30",
    "duravit:XV1305LB107": "https://www.duravit.se/dimg/6553987.pdf#page=30",
    "inr norge:372611H": "https://www.inr.no/support/vedlikehold-bad/vedlikehold-rengjoring-baderomsmobler/",
    "svedbergs:26160350": "https://prosjekt.svedbergs.no/globalassets/svedbergsimport/documents/104/104075.pdf#page=3",
    "geberit direkte:1387220": "https://catalog.geberit.no/no-NO/product/PRO_942494",
    "grossister:1387946": "https://catalog.geberit.no/no-NO/product/PRO_3790003",
    "grossister:4244212": "https://assets.hansgrohe.com/mam/celum/celum_assets/16__hrgh1364_pdf.pdf",
    "hansgrohe as:26014670": "https://www.hansgrohe.no/articledetail-raindance-select-s-handdusj-120-3jet-powderrain-26014670",
  };
  for (const item of exactRows) {
    const key = `${item.supplier_key}:${item.supplier_product_number}`;
    assert.equal(exactLinks.get(item.id), exactDocuments[key] ?? "");
  }
  const duravitId = exactRows.find(item => item.supplier_key === "duravit" && item.supplier_product_number === "0738450041").id;
  const autoLinks = Object.fromEntries((await read(Object.values(bySku), "prices")).map((link) => [link.item_id, link.fdv_url]));
  assert.deepEqual(Object.fromEntries(Object.entries(bySku).map(([sku, itemId]) => [sku, autoLinks[itemId]])), {
    "qa-foss": fossDoc, "qa-foss-wrong": "", "qa-inr": inrDoc, "qa-inr-wrong": "", "qa-other": "", "qa-forged": "",
    ...Object.fromEntries(additionalFixtures.map(([, sku, , , expected]) => [sku, expected])),
  });
  await actor("admin");
  assert.equal(await save(duravitId, "", duravitDoc), "");
  await save(bySku["qa-foss"], "", fossDoc);
  await save(bySku["qa-inr"], fdv, inrDoc);
  await actor("prices");
  const manualWins = Object.fromEntries((await read([bySku["qa-foss"], bySku["qa-inr"]], "prices")).map((link) => [link.item_id, link.fdv_url]));
  assert.equal(manualWins[bySku["qa-foss"]], "");
  assert.equal(manualWins[bySku["qa-inr"]], fdv);
  assert.deepEqual(await read([duravitId], "prices"), [{ item_id: duravitId, fdv_url: "" }]);
  assert.deepEqual(await read([id(1)], "prices"), [{ item_id: id(1), fdv_url: fdv }]);
  await rejects(() => cordel(id(1)), "42501");
  await db.exec(`reset role; update public.internal_store_catalog_imports set status='loading' where id='${id(12)}';`);
  await actor("admin");
  await batch([{ ...batchItem, cordel_urls: [] }]);
  await db.exec(`reset role; update public.internal_store_catalog_imports set status='active' where id='${id(12)}';`);
  await actor("admin");
  assert.deepEqual(await cordel(id(1)), [null, null, null, null, null]);
  assert.deepEqual(await read([id(1)]), [{ item_id: id(1), fdv_url: fdv }]);
  await db.exec(`
    reset role;
    alter table public.internal_store_catalog_imports add column activated_at timestamptz;
    insert into public.internal_store_catalog_imports (id,status) values ('${id(13)}','loading'), ('${id(14)}','loading');
  `);
  await db.exec(await readFile("supabase/migrations/20261201143000_store_catalog_import_change_summary.sql", "utf8"));
  const stagedBatch = (importId, items) => db.query("select public.import_internal_store_catalog_batch($1, $2)", [
    importId, JSON.stringify(items),
  ]);
  const changes = async (importId) => (await db.query(
    "select public.get_internal_store_catalog_import_changes($1) as changes", [importId],
  )).rows[0].changes;
  const start = {
    ...batchItem, purchase_net_ex_vat: 100, price_date: "2026-12-01", cordel_urls: [null, null, null, null, null],
  };
  await actor("admin");
  await stagedBatch(id(13), [{...start, purchase_net_ex_vat: 110}]);
  assert.equal(await changes(id(13)), null, "loading import does not publish partial stats");
  await db.exec(`reset role; update public.internal_store_catalog_imports set status='failed' where id='${id(13)}';`);
  await actor("admin");
  await stagedBatch(id(14), [
    {...start, purchase_net_ex_vat: 110},
    {...start, supplier_product_number: "NEW"},
    {...start, supplier_name: "Foss Fabrikker", supplier_product_number: "qa-foss", description: "SERVANTSK 60", cordel_urls: []},
    {...start, supplier_name: "INR Norge", supplier_product_number: "qa-inr", description: "DUSJHJØRNE LINC 13", purchase_net_ex_vat: 105, cordel_urls: undefined},
  ]);
  await stagedBatch(id(14), [{...start, price_date: "2026-12-02"}, {...start, supplier_product_number: "NEW"}]);
  await db.exec(`reset role; update public.internal_store_catalog_imports set status='ready' where id='${id(14)}';`);
  await actor("admin");
  assert.deepEqual(await changes(id(14)), {new_rows: 1, changed_rows: 2}, "counts are based on the activated version, not last attempted write");
  await actor("internal");
  await rejects(() => changes(id(14)), "42501");
  await db.exec(`
    reset role;
    insert into public.internal_store_catalog_imports (id,status) values ('${id(15)}','loading');
  `);
  const stelradId = exactRows.find(item => item.supplier_key === "varmesystemer").id;
  await actor("admin");
  await stagedBatch(id(15), [{
    ...start, supplier_name: "Varmesystemer", supplier_product_number: "300211800c",
    description: "RADIATOR 300-21-1800", purchase_net_ex_vat: 125,
  }]);
  await db.exec(`
    reset role;
    update public.internal_store_catalog_imports set status='active' where id='${id(15)}';
  `);
  const result = (await db.query(`
    select id, purchase_net_ex_vat::int as price
    from public.internal_store_catalog_items where last_import_id = '${id(15)}'
  `)).rows;
  assert.deepEqual(result, [{ id: stelradId, price: 125 }]);
  await actor("prices");
  assert.deepEqual(await read([stelradId], "prices"), [{ item_id: stelradId, fdv_url: stelradDoc }]);

  console.log("Store catalog FDV SQL PASS: master match, permissions, supplier scope, validation, edit conflict, removal, Cordel URL slots and ERP reimport.");
} finally {
  await db.close();
}
