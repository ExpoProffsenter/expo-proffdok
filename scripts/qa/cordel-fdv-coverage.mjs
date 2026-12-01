import {createReadStream} from "node:fs";
import {readFile} from "node:fs/promises";
import {Readable} from "node:stream";
import {streamStoreCatalogFile} from "../../src/modules/storeCatalog/storeCatalogImport.js";

const [currentPath, previousPath, extra] = process.argv.slice(2);
if (!currentPath || extra) {
  console.error('Bruk: node scripts/qa/cordel-fdv-coverage.mjs "ny Cordel-fil.txt" ["forrige Cordel-fil.txt"]');
  process.exit(1);
}

const {PGlite} = await import(process.env.HR_PGLITE_PATH || "@electric-sql/pglite");
const db = new PGlite();
const noUrls = [];
const keyFor = (supplier, sku) => JSON.stringify([supplier, sku]);

function validGtin(gtin) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(gtin) || /^0+$/.test(gtin)) return false;
  let sum = 0;
  for (let offset = 1; offset < gtin.length; offset++) {
    sum += Number(gtin.at(-1 - offset)) * (offset % 2 ? 3 : 1);
  }
  return (10 - sum % 10) % 10 === Number(gtin.at(-1));
}

async function readCatalog(path) {
  const items = new Map();
  const summary = await streamStoreCatalogFile({
    stream: () => Readable.toWeb(createReadStream(path)),
  }, {
    onBatch(rows) {
      for (const row of rows) {
        const supplier = row.supplier_name.toLowerCase().replace(/\s+/g, " ");
        const sku = row.supplier_product_number.toUpperCase();
        items.set(keyFor(supplier, sku), {
          supplier,
          sku: row.supplier_product_number,
          description: row.description,
          gtin: row.gtin || "",
          urls: row.cordel_urls ?? null,
        });
      }
    },
  });
  if (summary.malformedRows) throw new Error(`Cordel-filen har ${summary.malformedRows} strukturfeil.`);
  return {items, summary};
}

async function automaticMatches(items) {
  // Use the exact resolver shipped to Supabase rather than reimplementing its rules.
  const migration = await readFile(new URL(
    "../../supabase/migrations/20261201160000_cordel_additional_manufacturer_fdv.sql",
    import.meta.url,
  ), "utf8");
  await db.exec(migration.slice(0, migration.indexOf("revoke all on function")));
  const manufacturer = await readFile(new URL(
    "../../supabase/migrations/20261201162000_extend_linn_bad_catalog_fdv.sql",
    import.meta.url,
  ), "utf8");
  await db.exec(manufacturer.slice(0, manufacturer.indexOf("revoke all on function")));
  const additional = await readFile(new URL(
    "../../supabase/migrations/20261201164000_catalog_fdv_bathroom_manufacturers.sql",
    import.meta.url,
  ), "utf8");
  await db.exec(additional.slice(0, additional.indexOf("revoke all on function")));
  await db.exec("create role anon; create role authenticated;");
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201170000_catalog_fdv_duravit.sql",
    import.meta.url,
  ), "utf8"));
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201190000_catalog_fdv_duravit_more.sql",
    import.meta.url,
  ), "utf8"));
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201203000_catalog_fdv_duravit_tapwell.sql",
    import.meta.url,
  ), "utf8"));
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201210000_catalog_fdv_tece_korsbakken_flexit.sql",
    import.meta.url,
  ), "utf8"));
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201220000_catalog_fdv_tece_korsbakken_more.sql",
    import.meta.url,
  ), "utf8"));
  await db.exec(await readFile(new URL(
    "../../supabase/migrations/20261201230000_catalog_fdv_more_verified_manufacturer_articles.sql",
    import.meta.url,
  ), "utf8"));
  const matches = new Map();
  const candidates = [...items];
  for (let start = 0; start < candidates.length; start += 1000) {
    const batch = candidates.slice(start, start + 1000).map(([key, item]) => ({
      key, supplier: item.supplier, sku: item.sku, description: item.description, urls: item.urls,
    }));
    const {rows} = await db.query(`
      select key, case
        when public.internal_store_catalog_cordel_fdv(supplier, description, urls) is not null then 'cordel'
        when coalesce(public.internal_store_catalog_manufacturer_fdv(supplier, description),
          public.internal_store_catalog_other_manufacturer_fdv(supplier, description),
          exact.fdv_url) is not null then 'manufacturer'
      end as source
      from jsonb_to_recordset($1::jsonb) as item(key text, supplier text, sku text, description text, urls jsonb)
      left join public.internal_store_catalog_exact_fdv exact
        on exact.supplier_key = item.supplier and exact.supplier_product_number = item.sku
    `, [JSON.stringify(batch)]);
    for (const {key, source} of rows) if (source) matches.set(key, source);
  }
  return matches;
}

function compareCatalogs(current, previous) {
  const diff = {newItems: 0, noLongerImported: 0, changedUrlItems: 0, removedUrlItems: 0, noUrlColumns: 0};
  for (const [key, item] of current) {
    const prior = previous.get(key);
    if (!prior) {
      diff.newItems++;
      continue;
    }
    if (!item.urls || !prior.urls) {
      diff.noUrlColumns++;
      continue;
    }
    if (item.urls.some((url, index) => url !== prior.urls[index])) {
      diff.changedUrlItems++;
      if (!item.urls.some(Boolean) && prior.urls.some(Boolean)) diff.removedUrlItems++;
    }
  }
  for (const key of previous.keys()) if (!current.has(key)) diff.noLongerImported++;
  return diff;
}

try {
  const current = await readCatalog(currentPath);
  const withLinks = [...current.items].filter(([,item]) => item.urls?.some(Boolean));
  const matches = await automaticMatches(current.items);
  const addresses = new Set();
  const unresolvedAddresses = new Set();
  const lookupGtins = new Set();
  const suppliers = new Map();
  let candidatesForNobb = 0;
  let unresolvedPdfUrlItems = 0;
  for (const [key, {supplier, gtin, urls}] of current.items) {
    if (!suppliers.has(supplier)) suppliers.set(supplier, {supplier, items: 0, automatic: 0, withHttps: 0});
    const counts = suppliers.get(supplier);
    counts.items++;
    const links = (urls || noUrls).filter(Boolean);
    if (links.length) counts.withHttps++;
    for (const url of links) addresses.add(url);
    if (matches.has(key)) {
      counts.automatic++;
      continue;
    }
    for (const url of links) unresolvedAddresses.add(url);
    if (links.some(url => /\.pdf(?:[?#]|$)/i.test(url))) unresolvedPdfUrlItems++;
    if (validGtin(gtin)) {
      candidatesForNobb++;
      // Identical GTINs can be written with different leading-zero padding in Cordel.
      lookupGtins.add(gtin.padStart(14, "0"));
    }
  }
  const report = {
    inputLines: current.summary.totalRows,
    eligibleLines: current.summary.acceptedRows,
    uniqueItems: current.items.size,
    itemsWithHttps: withLinks.length,
    uniqueHttpsAddresses: addresses.size,
    unresolvedHttpsAddresses: unresolvedAddresses.size,
    automaticCordelMatches: [...matches.values()].filter((source) => source === "cordel").length,
    automaticManufacturerMatches: [...matches.values()].filter((source) => source === "manufacturer").length,
    automaticFdvMatches: matches.size,
    unresolvedPdfUrlItems,
    candidatesForNobb,
    lookupGtins: lookupGtins.size,
    unresolvedWithoutValidGtin: current.items.size - matches.size - candidatesForNobb,
    suppliers: [...suppliers.values()].sort((a, b) => b.withHttps - a.withHttps || a.supplier.localeCompare(b.supplier)),
  };
  if (previousPath) {
    report.sincePreviousExport = compareCatalogs(current.items, (await readCatalog(previousPath)).items);
  }
  console.log(JSON.stringify(report, null, 2));
} finally {
  await db.close();
}
