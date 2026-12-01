import { useState } from "react";
import { requestCatalogFdv } from "./storeCatalogFdv.js";

export default function CatalogFdvEditor({ client, item, onSaved }) {
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const value = draft ?? item.fdv_url;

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
    <details className="catalog-fdv-editor">
      <summary>Rediger FDV-lenke</summary>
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
