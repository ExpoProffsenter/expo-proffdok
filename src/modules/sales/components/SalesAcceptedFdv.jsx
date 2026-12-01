import { useEffect, useRef, useState } from "react";
import { createDefaultSalesSupabaseClient } from "../services/salesSupabase.js";
import { WORK_PROFILE_EVENT } from "../../access/workProfileClient.js";
import { MANAGED_ACCESS_EVENT, MODULE_ACCESS_EVENT } from "../../access/moduleAccessClient.js";
import { requestCatalogFdv } from "../../storeCatalog/storeCatalogFdv.js";
import { acceptedFdvBasis, buildAcceptedFdvPdf, resolveAcceptedFdv } from "../services/salesAcceptedFdv.js";

export default function SalesAcceptedFdv({ request, companyName }) {
  const basis = acceptedFdvBasis(request);
  const revision = useRef(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const invalidate = () => {
      ++revision.current;
      setBusy(false);
      setMessage("");
    };
    const events = [WORK_PROFILE_EVENT, MANAGED_ACCESS_EVENT, MODULE_ACCESS_EVENT];
    events.forEach((event) => window.addEventListener(event, invalidate));
    return () => {
      ++revision.current;
      events.forEach((event) => window.removeEventListener(event, invalidate));
    };
  }, [request.id, request.acceptedAt, request.acceptedOfferVersionId]);

  async function download() {
    if (busy || !basis?.rows.length) return;
    const current = ++revision.current;
    const isCurrent = () => revision.current === current;
    setBusy(true);
    setMessage("");
    try {
      const client = createDefaultSalesSupabaseClient();
      const lookup = requestCatalogFdv.bind(null, client);
      const rows = await resolveAcceptedFdv(basis.rows, lookup, isCurrent);
      if (!isCurrent() || !rows) return;
      const { jsPDF } = await import("https://esm.sh/jspdf@2.5.1");
      if (!isCurrent()) return;
      buildAcceptedFdvPdf(jsPDF, basis, rows, companyName).save("FDV-akseptert-tilbud.pdf");
      const missing = rows.filter((row) => !row.url).length;
      setMessage(missing ? `PDF lastet ned. ${missing} av ${rows.length} varelinjer mangler FDV-lenke.` : `PDF lastet ned med FDV for alle ${rows.length} varelinjer.`);
    } catch {
      if (isCurrent()) setMessage("Kunne ikke lage FDV. Prøv igjen.");
    } finally {
      if (isCurrent()) setBusy(false);
    }
  }

  if (!basis?.rows.length) return null;
  return (
    <aside className="sales-continuation-actions">
      <strong>FDV for leveransen</strong>
      <p className="note">Lag en PDF med produsentlenker for varene i det aksepterte tilbudet. PDF-en viser hvilke varer som mangler FDV.</p>
      <button type="button" className="sales-secondary-button" onClick={download} disabled={busy}>
        {busy ? "Lager FDV …" : "Lag komplett FDV"}
      </button>
      {message && <p className="note" role="status">{message}</p>}
    </aside>
  );
}
