// Document lookup is additive. Catalog results are still usable if the lookup is unavailable.
export async function withCatalogFdv(items, source, request) {
  if (!items.length) return items;
  try {
    const links = await request("get_store_catalog_fdv_links", {
      p_item_ids: items.map((item) => item.id),
      p_source: source,
    });
    const byId = new Map(links.map(({ item_id, fdv_url }) => [item_id, fdv_url]));
    return items.map((item) =>
      byId.has(item.id) ? { ...item, fdv_url: byId.get(item.id) } : item,
    );
  } catch {
    return items;
  }
}

export async function requestCatalogFdv(client, name, args) {
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return data;
}
