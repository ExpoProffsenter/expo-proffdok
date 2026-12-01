import assert from "node:assert/strict";
import { acceptedFdvBasis, buildAcceptedFdvPdf, resolveAcceptedFdv } from "../src/modules/sales/services/salesAcceptedFdv.js";

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const product = (name, id, extra = {}) => ({
  id: String(id), description: name, mainPostId: "butikk-varer", storeCatalogItemId: uid(id),
  supplierProductNumber: `SKU-${id}`, amount: "987654321", ...extra,
});
const request = {
  id: "QA1",
  status: "Akseptert",
  acceptedAt: "2026-12-01T12:00:00Z",
  offerLines: [product("Unsaved product", 10)],
  acceptedPayload: {
    version_snapshot: {
      title: "Locked offer", version_number: 3,
      lines: [
        product("Original product", 1), product("Accepted product", 2),
        product("Free text", 3, { lineType: "free_text" }),
        { id: "work", mainPostId: "butikk-montering", description: "Work" },
        { id: "manual", mainPostId: "butikk-varer", description: "Manual product" },
      ],
    },
    selected_options: [
      product("Selected alternative", 4, { optionType: "alternative", replacementLineId: "1" }),
      product("Selected option", 5, { quantity: 3 }),
    ],
  },
};
assert.equal(acceptedFdvBasis({ ...request, status: "Tilbud" }), null);
assert.equal(acceptedFdvBasis({ ...request, acceptedPayload: {} }), null, "an editable draft cannot generate FDV");
const basis = acceptedFdvBasis({ ...request, status: "Aktivert" });
assert.equal(basis.version, "3");
assert.deepEqual(basis.rows.map((row) => row.name), [
  "Accepted product", "Manual product", "Selected alternative", "Selected option",
]);
assert.deepEqual(basis.rows.map((row) => row.quantity), ["1", "1", "1", "3"]);

const calls = [];
const good = "https://example.com/fdv.pdf";
const lookup = async (name, args) => {
  if (name.startsWith("current_user_")) return !name.includes("price_search");
  assert.equal(name, "get_store_catalog_fdv_links");
  assert(args.p_item_ids.length <= 50);
  calls.push(args);
  return args.p_source === "internal" ? [
    { item_id: uid(2), fdv_url: good },
    { item_id: uid(4), fdv_url: "" },
  ] : [{ item_id: uid(5), fdv_url: "javascript:alert(1)" }];
};
const rows = await resolveAcceptedFdv(basis.rows, lookup);
assert.deepEqual(calls.map((call) => call.p_item_ids), [[uid(2), uid(4), uid(5)], [uid(5)]]);
assert.deepEqual(rows.map((row) => row.url), [good, "", "", ""]);
assert.equal(await resolveAcceptedFdv(basis.rows, lookup, () => false), null);

const many = Array.from({ length: 56 }, (_, n) => ({ ...rows[0], itemId: uid(n) }));
let batchSizes = [];
await resolveAcceptedFdv(many, async (name, args) => {
  if (name.startsWith("current_user_")) return name.includes("internal_store_catalog");
  batchSizes.push(args.p_item_ids.length);
  return [];
});
assert.deepEqual(batchSizes, [50, 6]);

const { jsPDF } = await import(process.env.KSHMS_JSPDF_NODE_PATH || "./qa/node_modules/jspdf/dist/jspdf.node.min.js");
class UncompressedPdf extends jsPDF {
  constructor(options) {
    super({ ...options, compress: false });
  }
}
const pdf = buildAcceptedFdvPdf(UncompressedPdf, basis, [...rows, ...many], "QA company");
assert(pdf.getNumberOfPages() > 1);
const output = pdf.output();
assert(output.includes("/URI (https://example.com/fdv.pdf)"));
assert(output.includes("Manual product") && output.includes("Selected alternative"));
assert(!output.includes("Unsaved product") && !output.includes("Original product"));
assert(!output.includes("987654321") && !output.includes("javascript:"));
console.log("PASS accepted-offer FDV: locked version, selected options and replacements, access-scoped lookup, missing links and actual PDF.");
