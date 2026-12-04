// Route explicit product requests locally. Catalog matches and section choices
// come from the authorised screens, never from generated product text.
export function assistedProductQuestion(question) {
  const match = question.trim().match(/(?:^|\s)(?:legg(?:e)?\s+(?:inn|til)|finn(?:e)?|søk(?:e)?\s+etter)\s+(.+)$/iu);
  if (!match) return null;
  const description = match[1].trim().replace(/[?!.]+$/u, '');
  const [rawProduct, location] = description.split(/\s+som\s+(?:et\s+)?tilvalg\b/iu);
  const scoped = rawProduct.match(/^(.+?)\s+(?:i|på|for)\s+((?:test\s*)?(?:bolig|leilighet).*)$/iu);
  const product = (scoped?.[1] ?? rawProduct).replace(/^(?:en|et|ei)\s+/iu, '').trim();
  if (product.length < 2 || product.length > 100 || /^(?:varer?|valg|tilvalg|prosjektet|boligen|den|det|dette)$/iu.test(product)) return null;
  const unit = (scoped?.[2] ?? location?.replace(/^\s*(?:i|på|for|til)\s+/iu, '') ?? '').trim().slice(0, 80);
  return { product, unit };
}


export function assistedManualProductQuestion(question) {
  const match = question.trim().match(/^(?:kan du )?(?:legg(?:e)? til )?manuell vare\s*:?[ \t]+(.+)$/iu);
  if (!match) return null;
  const [rawName, ...fields] = match[1].split(';').map(value => value.trim());
  const name = rawName.replace(/[?!.]+$/u, '');
  if (name.length < 2 || name.length > 160) return null;
  const sku = fields.map(field => field.match(/^(?:varenummer|varenr\.?)\s*[:#]?\s*([a-z0-9][a-z0-9._/-]{0,39})$/iu))
    .find(Boolean)?.[1] || '';
  const price = fields.map(field => field.match(/^(?:pris\s*:?\s*)?(\d+(?: \d{3})*(?:[,.]\d{1,2})?)\s*kr\s+(inkl|eks)\.?\s+mva\.?$/iu))
    .find(Boolean);
  const amount = price ? Number(price[1].replace(/ /g, '').replace(',', '.')) : NaN;
  const gross = price?.[2].toLowerCase() === 'eks' ? amount * 1.25 : amount;
  return { product: name, unit: '', manual: { name, sku, price: Number.isFinite(gross) && gross <= 10000000 ? gross.toFixed(2) : '' } };
}
