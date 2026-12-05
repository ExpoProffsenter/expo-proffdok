import { getOfferQuantity, getOfferTotal, getOfferUnitPrice } from "./salesUtils.js";
import { recalculateAdministrationLines } from "./salesOfferLogicCore.js";
import {
  parseStoreNumber, recalculateStoreOption, storeDiscount, storeGrossTotal,
  storeGrossUnitPrice, storeNumber,
} from "./salesStoreOfferPricing.js";

export function offerCopyRequest(question) {
  return /\b(?:kopier|dupliser|kopi\s+av)\b.*\b(?:tilbud\w*|dette)\b|\b(?:nytt|ny)\s+(?:tilbud\w*|tilbudsversjon)\b.*\b(?:basert\s+på|utgangspunkt\s+i|fra\s+dette|av\s+dette)(?=\s|[.,;!?]|$)|\blag(?:e)?\s+samme\s+tilbud\b/iu.test(question);
}

export function requestedOfferCopyPercent(question) {
  const match = question.match(/(-?\d{1,3}(?:[.,]\d{1,2})?)\s*(?:%|prosent\b)/iu);
  if (!match) return "";
  if (!match[1].startsWith("-") && /\b(?:reduser|trekk fra|nedjuster|senk|rabatt)\b/iu.test(question)) return `-${match[1]}`;
  return match[1];
}

const numberKeys = ["internalProductNumber", "supplierProductNumber", "nobbNumber", "storeCatalogItemId", "storeCatalogGtin"];
const hasProductNumber = line => numberKeys.some(key => String(line[key] ?? "").trim());
const isMetadata = line => line.__storeOfferMeta || line.__companyMeta || line.__offerTermsMeta;
const isSection = line => line.lineType === "store_text" || line.storeSectionMode === "group";
const pricePresent = line => Number.isFinite(parseStoreNumber(line.amount, NaN))
  || Number.isFinite(parseStoreNumber(line.storeUnitPriceInclVat, NaN));
const isArea = line => /^(?:m²|m2|m\^2|kvm|kvadratmeter)$/iu.test(String(line.unit ?? "").trim());
const lineLabel = line => line.description || line.mainPostTitle || "Post uten beskrivelse";

export function copyableAreaLines(lines) {
  return lines.filter(line => line.id && !isMetadata(line) && !isSection(line) && line.lineType !== "administration" && isArea(line));
}

export function previewOfferCopy(form, { percentage, areaQuantities, storeOffer }) {
  const factor = 1 + percentage / 100;
  const before = form.lines.filter(line => !isMetadata(line));
  const areaLines = new Set(copyableAreaLines(before).map(line => line.id));
  const locked = [];
  const missing = [];
  const changed = before.map(line => {
    if (isSection(line)) return line;
    if (line.lineType === "administration" && line.adminMode !== "fixed") return line;
    const next = { ...line };
    if (areaLines.has(line.id) && areaQuantities[line.id] !== undefined) next.quantity = areaQuantities[line.id];
    if (percentage && hasProductNumber(line)) locked.push(lineLabel(line));
    else if (percentage && !pricePresent(line)) missing.push(lineLabel(line));
    else if (percentage) {
      if (storeOffer) {
        const explicitGross = String(line.storeUnitPriceInclVat ?? "").trim() !== "";
        if (explicitGross) {
          next.storeUnitPriceInclVat = storeNumber(storeGrossUnitPrice(line) * factor);
          next.amount = storeNumber(parseStoreNumber(next.storeUnitPriceInclVat) * (1 - storeDiscount(line.storeDiscountPercent) / 100) / 1.25);
        } else {
          next.amount = storeNumber(getOfferUnitPrice(line) * factor);
        }
      } else {
        next.amount = storeNumber(getOfferUnitPrice(line) * factor);
      }
    }
    return next;
  });
  const lines = storeOffer ? changed : recalculateAdministrationLines(changed);
  const options = storeOffer ? form.options.map(option =>
    option.optionType === "alternative" && pricePresent(option) ? recalculateStoreOption(option, lines) : option)
    : form.options;
  const price = line => storeOffer ? storeGrossUnitPrice(line) : getOfferUnitPrice(line);
  const changes = lines.flatMap((line, i) => {
    const from = before[i];
    const fromQuantity = getOfferQuantity(from);
    const toQuantity = getOfferQuantity(line);
    return price(from) !== price(line) || fromQuantity !== toQuantity
      ? [{ label: lineLabel(line), from: price(from), to: price(line), fromQuantity, toQuantity, priced: pricePresent(line) }]
      : [];
  });
  const total = storeOffer
    ? rows => rows.filter(line => !isSection(line)).reduce((sum, line) => sum + storeGrossTotal(line), 0)
    : getOfferTotal;
  return { lines, options, changes, locked, missing, before: total(before), after: total(lines) };
}
