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
