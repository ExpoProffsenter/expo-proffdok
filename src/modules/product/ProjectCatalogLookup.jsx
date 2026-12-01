import { useEffect, useRef, useState } from "react";
import { getAppSupabaseClient } from "../access/appSupabaseClientRegistry.js";
import { WORK_PROFILE_EVENT } from "../access/workProfileClient.js";
import { MANAGED_ACCESS_EVENT, MODULE_ACCESS_EVENT } from "../access/moduleAccessClient.js";
import { catalogFdvAccess, catalogFdvUrl, requestCatalogFdv, withCatalogFdv } from "../storeCatalog/storeCatalogFdv.js";

const SEARCH = {
  prices: "search_internal_store_catalog_prices",
  internal: "search_internal_store_catalog",
  pro: "search_pro_store_catalog",
};

export default function ProjectCatalogLookup({ onUse }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const revision = useRef(0);
  const term = query.trim();

  useEffect(() => {
    const invalidate = () => {
      ++revision.current;
      setResult(null);
      setQuery("");
      setOpen(false);
    };
    const events = [WORK_PROFILE_EVENT, MANAGED_ACCESS_EVENT, MODULE_ACCESS_EVENT];
    events.forEach((event) => window.addEventListener(event, invalidate));
    return () => {
      ++revision.current;
      events.forEach((event) => window.removeEventListener(event, invalidate));
    };
  }, []);

  useEffect(() => {
    if (!open || term.length < 2) return;
    const current = ++revision.current;
    const timer = setTimeout(async () => {
      const client = getAppSupabaseClient();
      const request = requestCatalogFdv.bind(null, client);
      try {
        const [source] = await catalogFdvAccess(request, ["prices", "internal", "pro"]);
        if (current !== revision.current) return;
        if (!source) throw Error("Vareoppslag krever tilgang til vareregisteret.");
        const items = await request(SEARCH[source], { p_query: term, p_limit: 12 });
        const rows = await withCatalogFdv(items || [], source, request);
        if (current === revision.current) setResult({ term, rows });
      } catch (error) {
        if (current === revision.current) setResult({ term, error: error.message });
      }
    }, 250);
    return () => {
      ++revision.current;
      clearTimeout(timer);
    };
  }, [open, term]);

  const current = result?.term === term ? result : null;
  return (
    <div>
      <button type="button" className="secondary" aria-expanded={open} onClick={() => {
        setOpen(!open);
        setQuery("");
        setResult(null);
      }}>Hent vare fra vareregisteret</button>
      {open && (
        <div>
          <label> Søk vare
            <input type="search" value={query} placeholder="Varenavn, varenummer eller EAN"
              onChange={(event) => {
                const value = event.target.value;
                if (value.trim() !== term) {
                  ++revision.current;
                  setResult(null);
                }
                setQuery(value);
              }} />
          </label>
          {term.length >= 2 && !current && <p className="note" role="status">Søker i vareregisteret …</p>}
          {current?.error && <p className="note" role="status">{current.error}</p>}
          {current?.rows?.length === 0 && <p className="note" role="status">Ingen treff.</p>}
          {current?.rows?.map((item) => (
            <div className="item" key={item.id}>
              <strong>{item.description}</strong>
              <p className="note">{item.supplier_name} · {item.supplier_product_number}{catalogFdvUrl(item.fdv_url) ? " · FDV tilgjengelig" : ""}</p>
              <button type="button" className="secondary" onClick={() => {
                onUse(item);
                setQuery("");
                setResult(null);
                setOpen(false);
              }}>Legg til i prosjektet<span className="sr-only"> {item.description} {item.supplier_product_number}</span></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
