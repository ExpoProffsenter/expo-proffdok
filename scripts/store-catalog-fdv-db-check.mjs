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
  await db.exec(await readFile("supabase/migrations/20261130150719_store_catalog_fdv_links.sql", "utf8"));

  await actor("internal");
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
    insert into public.internal_store_catalog_imports values ('${id(12)}','active');
    insert into public.internal_store_catalog_items values ('${id(1)}','baden haus','03052','${id(12)}',true)
      on conflict (supplier_key, supplier_product_number) do update set last_import_id=excluded.last_import_id;
  `);
  await actor("prices");
  assert.deepEqual(await read([id(1)], "prices"), [{ item_id: id(1), fdv_url: fdv }]);
  console.log("Store catalog FDV SQL PASS: master match, permissions, supplier scope, validation, edit conflict, removal and ERP upsert.");
} finally {
  await db.close();
}
