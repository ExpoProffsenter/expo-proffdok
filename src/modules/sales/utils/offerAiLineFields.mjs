export function offerAiLineFields(details, general) {
  if (!details) return {};
  const fields = {};
  if (details.sku) {
    fields[general ? "supplierProductNumber" : "internalProductNumber"] = details.sku;
  }
  const price = details.price;
  if (price) {
    const net = price.includesVat ? price.amount / 1.25 : price.amount;
    fields.amount = String(Number(net.toFixed(2)));
    if (general) {
      const gross = price.includesVat ? price.amount : price.amount * 1.25;
      fields.storeUnitPriceInclVat = String(Number(gross.toFixed(2)));
    }
  }
  return fields;
}
