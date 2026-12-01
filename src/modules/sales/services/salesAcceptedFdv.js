import { catalogFdvAccess, catalogFdvUrl } from "../../storeCatalog/storeCatalogFdv.js";

const PRODUCT_POST = "butikk-varer";
const CATALOG_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const text = (value) => String(value ?? "").trim();
const array = (value) => Array.isArray(value) ? value : [];

function isProduct(item) {
  return item && !item.__companyMeta && !item.__offerTermsMeta && !item.__storeOfferMeta &&
    !["store_text", "free_text"].includes(item.lineType) && item.storeSectionMode !== "group" &&
    (item.mainPostId === PRODUCT_POST || CATALOG_ID.test(text(item.storeCatalogItemId)));
}

export function acceptedFdvBasis(request) {
  if (!request?.acceptedAt || !["Akseptert", "Aktivert"].includes(request.status)) return null;
  const payload = request.acceptedPayload || {};
  const snapshot = payload.version_snapshot || {};
  const lines = Array.isArray(snapshot.lines) ? snapshot.lines : request.acceptedOfferLines;
  if (!Array.isArray(lines) || !lines.length) return null;
  const selections = array(payload.selected_options ?? payload.selectedOptions ?? request.acceptedOptions);
  const replacements = new Set(selections
    .filter((row) => row?.optionType === "alternative")
    .map((row) => text(row.replacementLineId))
    .filter(Boolean));
  const products = [
    ...lines.filter((row) => isProduct(row) && !replacements.has(text(row.id))),
    ...selections.filter(isProduct),
  ];
  return {
    title: text(snapshot.title || request.acceptedOfferTitle || request.title) || "Generelt tilbud",
    reference: text(request.id),
    version: text(snapshot.version_number || request.acceptedOfferVersionNumber || payload.version_number),
    acceptedAt: request.acceptedAt,
    rows: products.map((row) => ({
      name: text(row.description || row.title) || "Vare",
      sku: text(row.supplierProductNumber || row.internalProductNumber),
      quantity: text(row.quantity) || "1",
      unit: text(row.unit) || "stk",
      itemId: CATALOG_ID.test(text(row.storeCatalogItemId)) ? text(row.storeCatalogItemId).toLowerCase() : "",
    })),
  };
}

export async function resolveAcceptedFdv(rows, request, isCurrent = () => true) {
  let remaining = [...new Set(rows.map((row) => row.itemId).filter(Boolean))];
  const links = new Map();
  if (remaining.length) {
    const sources = await catalogFdvAccess(request);
    for (const source of sources) {
      if (!isCurrent()) return null;
      const batches = [];
      for (let start = 0; start < remaining.length; start += 50) {
        batches.push(remaining.slice(start, start + 50));
      }
      const resolved = await Promise.all(batches.map((ids) =>
        request("get_store_catalog_fdv_links", { p_item_ids: ids, p_source: source }),
      ));
      if (!isCurrent()) return null;
      for (const row of resolved.flat()) {
        links.set(row.item_id, catalogFdvUrl(row.fdv_url));
      }
      remaining = remaining.filter((id) => !links.has(id));
      if (!remaining.length) break;
    }
  }
  return rows.map((row) => ({ ...row, url: links.get(row.itemId) || "" }));
}

export function buildAcceptedFdvPdf(JsPDF, basis, rows, companyName) {
  const pdf = new JsPDF({ unit: "mm", format: "a4", compress: true });
  let y = 0;
  const header = () => {
    pdf.setFillColor(15, 51, 57);
    pdf.rect(0, 0, 210, 6, "F");
    y = 19;
  };
  const space = (height) => {
    if (y + height <= 278) return;
    pdf.addPage();
    header();
  };
  const paragraph = (value, size = 10, bold = false, color = [30, 41, 59]) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    for (const line of pdf.splitTextToSize(text(value).replace(/[\x00-\x1f]/g, " "), 174)) {
      space(size / 2 + 1);
      pdf.text(line, 18, y);
      y += size / 2;
    }
    y += 2;
  };
  header();
  if (companyName) paragraph(companyName);
  paragraph("FDV for akseptert tilbud", 21, true);
  paragraph(basis.title, 13, true);
  paragraph([
    basis.version && `Versjon ${basis.version}`,
    `Akseptert ${new Date(basis.acceptedAt).toLocaleDateString("nb-NO", { timeZone: "Europe/Oslo" })}`,
    basis.reference && `Tilbudsreferanse ${basis.reference}`,
  ].filter(Boolean).join(" · "), 9);
  const missing = rows.filter((row) => !row.url).length;
  paragraph(`${rows.length} varelinjer · ${missing} mangler FDV-lenke`, 11, true);
  paragraph("Kontroller at varene er levert som angitt. Produsentdokumentene åpnes med lenkene under.");
  for (const row of rows) {
    space(26);
    paragraph(row.name, 11, true);
    paragraph([row.sku && `Varenr. ${row.sku}`, `${row.quantity} ${row.unit}`].filter(Boolean).join(" · "), 9);
    if (row.url) {
      space(8);
      pdf.setTextColor(0, 105, 115);
      pdf.textWithLink("Åpne produsentens FDV", 18, y, { url: row.url });
      y += 8;
    } else {
      paragraph("FDV-lenke mangler. Avklar før overlevering.", 9, true, [153, 72, 0]);
    }
  }
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setTextColor(71, 85, 105);
    pdf.setFontSize(8);
    pdf.text(`Side ${page} av ${pages}`, 192, 287, { align: "right" });
  }
  return pdf;
}
