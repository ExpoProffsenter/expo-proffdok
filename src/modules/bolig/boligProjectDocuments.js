import { getAppSupabaseClient } from "../access/appSupabaseClientRegistry.js";

export const MAX_PROJECT_PDF_BYTES = 10 * 1024 * 1024;

export async function projectDocumentRpc(context, rootId, action, fields = {}) {
  const client = getAppSupabaseClient();
  if (!client) throw Error("Innloggingen er ikke klar.");
  const request = client.rpc("bolig_project_resident_documents", {
    p_company_id: context.company_id,
    p_root_id: rootId,
    p_action: action,
    ...fields,
  });
  const { data, error } = await (typeof request.retry === "function" ? request.retry(false) : request);
  if (error) throw Error(error.code === "PGRST202" ? "Fellesdokumenter er ikke aktivert her ennå." : error.message);
  if (action !== "download" && data?.root_id !== rootId) throw Error("Prosjektet er endret.");
  return data;
}

export function readProjectPdf(file) {
  if (!file?.name.toLowerCase().endsWith(".pdf") || file.size > MAX_PROJECT_PDF_BYTES) {
    return Promise.reject(Error("Velg en PDF på inntil 10 MB."));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error("Filen kunne ikke leses."));
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1]);
    reader.readAsDataURL(file);
  });
}

export async function residentProjectPdf(token, id) {
  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/bolig_resident_project_document`,
    {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_token: token, p_document_id: id }),
    },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.id !== id) throw Error("Dokumentet kunne ikke lastes ned. Oppdater portalen og prøv igjen.");
  return result;
}

export function saveProjectPdf(document) {
  const contents = Uint8Array.from(atob(document.pdf), (character) => character.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([contents], { type: "application/pdf" }));
  const link = window.document.createElement("a");
  link.href = url;
  const filename = document.title.replace(/[\\/\r\n]/g, "-");
  link.download = filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf`;
  window.document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
