const skuLabel = String.raw`(?:varenummer|varenr\.?|art\.\s*nr\.?|NRF(?:-nummer)?)`;
const skuCode = String.raw`([a-z0-9](?:[a-z0-9._/-]{0,78}[a-z0-9])?)`;
const exactSku = new RegExp(String.raw`^${skuLabel}\s*[:#]?\s*${skuCode}$`, 'iu');
const trailingSku = new RegExp(String.raw`(?:^|\s)${skuLabel}\s*[:#]?\s*${skuCode}$`, 'iu');

// Route explicit product requests locally. Catalog matches and section choices
// come from the authorised screens, never from generated product text.
export function assistedProductQuestion(question) {
  const match = question.trim().match(/(?:^|\s)(?:legg(?:e)?\s+(?:inn|til)|finn(?:e)?|søk(?:e)?\s+etter)\s+(.+)$/iu);
  const raw = (match?.[1] ?? question).trim().replace(/[?!.]+$/u, '');
  if (!match && !exactSku.test(raw)) return null;
  const description = raw;
  const [rawProduct, location] = description.split(/\s+som\s+(?:et\s+)?tilvalg\b/iu);
  const scoped = rawProduct.match(/^(.+?)\s+(?:i|på|for)\s+((?:test\s*)?(?:bolig|leilighet).*)$/iu);
  const requested = (scoped?.[1] ?? rawProduct).replace(/^(?:en|et|ei)\s+/iu, '').trim();
  const product = requested.match(trailingSku)?.[1] ?? requested;
  if (product.length < 2 || product.length > 100 || /^(?:varer?|valg|tilvalg|prosjektet|boligen|den|det|dette)$/iu.test(product)) return null;
  const unit = (scoped?.[2] ?? location?.replace(/^\s*(?:i|på|for|til)\s+/iu, '') ?? '').trim().slice(0, 80);
  return { product, unit };
}


export function assistedManualProductQuestion(question) {
  const match = question.trim().match(/^(?:kan du )?(?:legg(?:e)? til )?manuell vare\s*:?[ \t]+(.+)$/iu);
  if (!match) return null;
  const [rawName, ...fields] = match[1].split(';').map(value => value.trim());
  const trimmedName = rawName.replace(/[?!.]+$/u, '');
  const inlineSku = trimmedName.match(trailingSku);
  const name = inlineSku
    ? trimmedName.slice(0, inlineSku.index).replace(/\bmed\s*$/iu, '').trim()
    : trimmedName;
  if (name.length < 2 || name.length > 160) return null;
  const sku = fields.map(field => field.match(exactSku)).find(Boolean)?.[1] ?? inlineSku?.[1] ?? '';
  const price = fields.map(field => field.match(/^(?:pris\s*:?\s*)?(\d+(?: \d{3})*(?:[,.]\d{1,2})?)\s*kr\s+(inkl|eks)\.?\s+mva\.?$/iu))
    .find(Boolean);
  const amount = price ? Number(price[1].replace(/ /g, '').replace(',', '.')) : NaN;
  const gross = price?.[2].toLowerCase() === 'eks' ? amount * 1.25 : amount;
  return { product: name, unit: '', manual: { name, sku, price: Number.isFinite(gross) && gross <= 10000000 ? gross.toFixed(2) : '' } };
}
