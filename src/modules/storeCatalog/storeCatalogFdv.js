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

const FDV_ACCESS = {
  prices: "current_user_has_internal_store_price_search_access",
  internal: "current_user_has_internal_store_catalog_access",
  pro: "current_user_has_pro_store_catalog_access",
};

export async function catalogFdvAccess(request, sources = ["internal", "pro", "prices"]) {
  const access = await Promise.allSettled(sources.map((source) => request(FDV_ACCESS[source], {})));
  return sources.filter((_, index) => access[index].status === "fulfilled" && access[index].value === true);
}

export function catalogFdvUrl(value) {
  if (typeof value !== "string" || !/^https:\/\/[^\s\\]+$/i.test(value)) return "";
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}
