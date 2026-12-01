import { useState } from "react";
import { requestCatalogFdv } from "./storeCatalogFdv.js";

export default function CatalogFdvEditor({ client, item, onSaved }) {
  const [draft, setDraft] = useState(null);
  const [cordelUrls, setCordelUrls] = useState(null);
  const [cordelError, setCordelError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const value = draft ?? item.fdv_url;

  async function loadCordelUrls(event) {
    if (!event.currentTarget.open || cordelUrls) return;
    setCordelError(false);
    try {
      const urls = await requestCatalogFdv(client, "get_store_catalog_cordel_urls", { p_item_id: item.id });
      setCordelUrls(urls || []);
    } catch {
      setCordelError(true);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (busy || value.trim() === item.fdv_url) return;
    setBusy(true);
    setFeedback(null);
    try {
      const url = await requestCatalogFdv(client, "save_store_catalog_fdv_link", {
        p_item_id: item.id,
        p_fdv_url: value,
        p_expected_url: item.fdv_url,
      });
      onSaved(item.id, url);
      setDraft(null);
      setFeedback({ message: url ? "FDV-lenken er lagret." : "FDV-lenken er fjernet." });
    } catch (error) {
      setFeedback({ error: true, message: error?.message || "Kunne ikke lagre FDV-lenken." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="catalog-fdv-editor" onToggle={loadCordelUrls}>
      <summary>Rediger FDV-lenke</summary>
      {cordelError ? <p role="status">Kunne ikke hente Cordel-lenkene.</p> : null}
      {cordelUrls?.some(Boolean) ? (
        <div>
          <p>Kontroller at Cordel-lenken åpner riktig FDV for varen før du bruker den.</p>
          <ul>
            {cordelUrls.map((url, index) => url ? (
              <li key={index}>
                <a href={url} target="_blank" rel="noreferrer">Åpne URL {index + 1} fra Cordel</a>
                {" · "}
                <button type="button" className="catalog-secondary" disabled={busy} onClick={() => {
                  setDraft(url);
                  setFeedback(null);
                }}>Velg URL {index + 1} som FDV</button>
              </li>
            ) : null)}
          </ul>
        </div>
      ) : null}
      <form onSubmit={save}>
        <label>
          FDV-lenke
          <input
            type="url"
            placeholder="https://…/fdv.pdf"
            maxLength={2000}
            value={value}
            disabled={busy}
            onChange={(event) => { setDraft(event.target.value); setFeedback(null); }}
          />
        </label>
        <button type="submit" className="catalog-primary" disabled={busy || value.trim() === item.fdv_url}>
          {busy ? "Lagrer …" : "Lagre FDV"}
        </button>
        {feedback ? <p role={feedback.error ? "alert" : "status"}>{feedback.message}</p> : null}
      </form>
    </details>
  );
}
