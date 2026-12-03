import { agreementMoney } from "./boligCommerceCore.js";
import { choicePlacement, expoSubsectionGroups, orderInstallationChoices, sortChoiceSections } from "./boligExpoSections.js";
import { portalManagerRpc } from "./boligPortalClient.js";
import { residentNoticeProfile } from "./boligResidentNoticePdf.mjs";
import { loadCompanyLogo } from "../report/kshmsExecutionReport.mjs";

const clean = value => String(value ?? "").normalize("NFC").replace(/[–—]/g, "-").replace(/[\x00-\x1f]/g, " ");
const formatDeadline = deadline => deadline
  ? new Intl.DateTimeFormat("nb-NO", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Oslo" }).format(new Date(deadline))
  : "Ikke satt";

export function buildResidentChoiceSheet(JsPDF, { sheet, profile, logo }) {
  const doc = new JsPDF({ unit: "mm", format: "a4", compress: true });
  const left = 16;
  const right = 194;
  const accent = [8, 72, 117];
  const base = sheet.offers.find(offer => offer.id === sheet.combine_base_id);
  const included = new Map();
  const sections = new Map();
  const baseline = new Set((base?.goods || []).map(good => good.key));
  for (const offer of sheet.offers) {
    if (offer === base) continue;
    if (base && offer.included_choice_key) {
      const choices = included.get(offer.included_choice_key) || [];
      choices.push(offer);
      included.set(offer.included_choice_key, choices);
      continue;
    }
    const goods = offer.goods.filter(good => !baseline.has(good.key));
    const placement = choicePlacement(goods.map(good => good.section_name || ""), true);
    const cards = sections.get(placement.section) || [];
    cards.push({ offer, goods, ...placement });
    sections.set(placement.section, cards);
  }

  let y;
  let section = "";
  function page() {
    doc.setFillColor(...accent);
    doc.rect(0, 0, 210, 3, "F");
    doc.setTextColor(...accent);
    doc.setFont("helvetica", "bold").setFontSize(10);
    const company = clean(profile.companyName || "Expo ProffDok");
    if (logo) {
      const { width, height } = doc.getImageProperties(logo);
      const scale = Math.min(47 / width, 14 / height);
      doc.addImage(logo, left, 8, width * scale, height * scale);
    } else {
      doc.text(doc.splitTextToSize(company, right - left), left, 16);
    }
    doc.setFont("helvetica", "normal").setFontSize(9);
    doc.text(doc.splitTextToSize(clean(`Bolig ${sheet.number}`), 90), right, 15, { align: "right" });
    y = 29;
  }
  function heading(value) {
    doc.setFont("helvetica", "bold").setFontSize(11);
    const lines = doc.splitTextToSize(clean(value), 172);
    const height = lines.length * 5 + 3;
    doc.setFillColor(...accent).rect(left, y, right - left, height, "F");
    doc.setTextColor(255, 255, 255).text(lines, left + 3, y + 5);
    y += height + 1;
  }
  function ensure(height, repeat = true) {
    if (y + height <= 278) return;
    doc.addPage();
    page();
    if (repeat && section) heading(section);
  }
  function group(value) {
    y += 4;
    doc.setFont("helvetica", "bold").setFontSize(11);
    ensure(doc.splitTextToSize(clean(value), 172).length * 5 + 19, false);
    section = value;
    heading(section);
  }
  function row(value, { price = "", check = false, detail = "" } = {}) {
    doc.setFont("helvetica", "normal").setFontSize(10);
    const lines = doc.splitTextToSize(clean(value), price ? 124 : 165);
    doc.setFontSize(8);
    const notes = detail ? doc.splitTextToSize(clean(detail), 165) : [];
    const height = lines.length * 4.4 + notes.length * 3.7 + 4;
    ensure(height);
    doc.setDrawColor(194, 211, 223);
    if (check) doc.rect(left + 1, y + 1.3, 3.1, 3.1);
    doc.line(left, y + height, right, y + height);
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(20, 43, 57);
    doc.text(lines, left + 7, y + 4, { lineHeightFactor: 1.24 });
    if (price) {
      doc.setFont("helvetica", "bold");
      doc.text(clean(price), right - 2, y + 4, { align: "right" });
    }
    if (notes.length) {
      doc.setFont("helvetica", "normal").setFontSize(8);
      doc.text(notes, left + 7, y + 4 + lines.length * 4.4);
    }
    y += height;
  }
  function goodsDetail(good) {
    return [good.sku ? `varenr. ${good.sku}` : "", `${good.quantity} ${good.unit || ""}`.trim()]
      .filter(Boolean).join(" · ");
  }
  function option({ offer, goods }) {
    const single = goods.length === 1 && goods[0].name === offer.title;
    row(offer.title, {
      price: agreementMoney(offer.total_cents), check: true,
      detail: single ? goodsDetail(goods[0]) : "",
    });
    if (!single) for (const good of goods) row(good.name || offer.title, { detail: goodsDetail(good) });
  }

  page();
  doc.setFont("helvetica", "bold").setFontSize(22).setTextColor(...accent);
  doc.text("Grunnpakke og tilvalg", left, y + 6);
  y += 13;
  row(sheet.project, { detail: [sheet.address, `Bestillingsfrist: ${formatDeadline(sheet.deadline)}`].filter(Boolean).join(" · ") });
  row("Kryss av ønskede valg. Prosjektleder kan hjelpe deg å kontrollere og registrere dem.", {
    detail: "Tilvalgsprisene er inkl. mva. Valgarket er til gjennomgang.",
  });
  if (base) {
    const fixed = base.goods.filter(good => !included.has(good.key));
    if (fixed.length) {
      group("Grunnpakke - øvrige varer og arbeidsposter");
      for (const good of fixed) row(good.name, { detail: goodsDetail(good) });
    }
    for (const good of base.goods) {
      const choices = included.get(good.key);
      if (!choices) continue;
      group(good.name);
      row("Velg ett inkludert alternativ for denne grunnvaren.");
      for (const choice of choices) row(choice.title, { check: true });
    }
  }
  for (const [name, cards] of sortChoiceSections(sections, sheet.choice_section_order || [])) {
    if (name === "Expo") {
      const { direct, groups } = expoSubsectionGroups(cards, card => card.subsection);
      if (direct.length) {
        group("Tilvalg - Expo");
        orderInstallationChoices(direct, card => card.offer.title).forEach(option);
      }
      for (const { name: subsection, entries } of groups) {
        group(`Tilvalg - Expo / ${subsection}`);
        orderInstallationChoices(entries, card => card.offer.title).forEach(option);
      }
    } else {
      group(base ? `Tilvalg - ${name || "Øvrige valg"}` : "Pakkeløsninger");
      const entries = base ? orderInstallationChoices(cards, card => card.offer.title) : cards;
      entries.forEach(option);
    }
  }
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i).setFont("helvetica", "normal").setFontSize(8).setTextColor(...accent);
    doc.text("Valgark for gjennomgang", left, 287);
    doc.text(`Side ${i} av ${pages}`, right, 287, { align: "right" });
  }
  return doc;
}

export async function downloadResidentChoiceSheet({ context, root, unit, isCurrent }) {
  const [profile, engine] = await Promise.all([residentNoticeProfile(context), import("https://esm.sh/jspdf@2.5.1")]);
  if (!isCurrent()) return;
  const logo = profile.logoUrl ? await loadCompanyLogo(profile.logoUrl) : null;
  if (!isCurrent()) return;
  if (profile.logoUrl && !logo) throw Error("Firmalogoen kunne ikke lastes. Prøv igjen.");
  const { sheet } = await portalManagerRpc(context, root.id, unit.id, "choice_sheet");
  if (!isCurrent()) return;
  const doc = buildResidentChoiceSheet(engine.jsPDF || engine.default?.jsPDF, { sheet, profile, logo });
  doc.save(clean(`Grunnpakke og tilvalg - bolig ${sheet.number}`).replace(/[\\/:*?"<>|]/g, "-").slice(0, 100) + ".pdf");
}
