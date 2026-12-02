import React, { useRef, useState } from "react";
import Dialog from "./BoligEditorDialog.jsx";
import { projectDocumentRpc, readProjectPdf, saveProjectPdf } from "./boligProjectDocuments.js";

export default function BoligProjectDocuments({ context, root }) {
  const [open, setOpen] = useState(false);
  const [documents, setDocuments] = useState(null);
  const [queue, setQueue] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const operation = useRef(false);

  async function run(callback) {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await callback();
    } catch (err) {
      setError(err.message);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  function load() {
    return run(async () => {
      const result = await projectDocumentRpc(context, root.id, "list");
      setDocuments(result.documents);
    });
  }
  function publish(event) {
    event.preventDefault();
    return run(async () => {
      let published = 0;
      for (const entry of queue) {
        let attempted = entry.attempted;
        try {
          const pdf = await readProjectPdf(entry.file);
          attempted = true;
          const result = await projectDocumentRpc(context, root.id, "publish", {
            p_document_id: entry.id, p_title: entry.title.trim(), p_pdf: pdf,
          });
          setDocuments(result.documents);
          setQueue(current => current.filter(item => item.id !== entry.id));
          published++;
        } catch (err) {
          setQueue(current => current.map(item => item.id === entry.id ? { ...item, attempted, error: err.message } : item));
        }
      }
      if (published === 1) setNotice("Ett dokument er publisert til alle boliger.");
      if (published > 1) setNotice(`${published} dokumenter er publisert til alle boliger.`);
    });
  }
  function remove(document) {
    if (!window.confirm(`Fjerne «${document.title}» fra alle beboerportaler? Du kan laste opp filen på nytt ved behov.`)) return;
    return run(async () => {
      const result = await projectDocumentRpc(context, root.id, "remove", { p_document_id: document.id });
      setDocuments(result.documents);
      setNotice("Dokumentet er fjernet fra beboerportalene.");
    });
  }

  return <>
    <button type="button" onClick={() => { setOpen(true); load(); }}>Felles dokumenter til beboere</button>
    {open && <Dialog title="Felles dokumenter til beboere" busy={busy} onClose={() => setOpen(false)}>
      <p>En publisert PDF vises under «Dokumenter» for alle boliger i dette prosjektet, også for boliger som får lenke senere.</p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {busy && <p role="status">Arbeider med dokumentene …</p>}
      {documents === null ? <button type="button" disabled={busy} onClick={load}>Hent dokumenter</button> : <>
        <form onSubmit={publish}>
          <fieldset disabled={busy}>
            <label>PDF-er (inntil 10 MB per fil)
              <input type="file" accept="application/pdf,.pdf" multiple onChange={(event) => {
                const additions = Array.from(event.target.files, file => ({
                  file, id: crypto.randomUUID(), title: file.name.replace(/\.pdf$/i, "").slice(0, 160),
                }));
                setQueue(current => [...current, ...additions]);
                event.target.value = "";
              }}/>
            </label>
            {queue.length > 0 && <ul aria-label="Valgte PDF-er">
              {queue.map(entry => <li key={entry.id}>
                <label>Dokumentnavn for {entry.file.name}
                  <input required minLength={2} maxLength={160} value={entry.title} readOnly={entry.attempted} onChange={(event) => {
                    const title = event.target.value;
                    setQueue(current => current.map(item => item.id === entry.id ? { ...item, title } : item));
                  }}/>
                </label>
                <button type="button" aria-label={`Ta ${entry.file.name} ut av opplastingen`} onClick={() => {
                  setQueue(current => current.filter(item => item.id !== entry.id));
                }}>Ta ut</button>
                {entry.error && <p role="alert">{entry.error}</p>}
              </li>)}
            </ul>}
            <button type="submit" disabled={!queue.length || queue.some(entry => entry.title.trim().length < 2)}>Publiser til alle boliger</button>
          </fieldset>
        </form>
        {documents.length ? <ul aria-label="Publiserte fellesdokumenter">
          {documents.map(document => <li key={document.id}>
            <strong>{document.title}</strong>{" "}
            <button type="button" disabled={busy} onClick={() => run(async () => {
              saveProjectPdf(await projectDocumentRpc(context, root.id, "download", { p_document_id: document.id }));
            })} aria-label={`Last ned ${document.title}`}>Last ned</button>{" "}
            <button type="button" disabled={busy} onClick={() => remove(document)} aria-label={`Fjern ${document.title}`}>Fjern fra portalen</button>
          </li>)}
        </ul> : <p>Ingen felles dokumenter er publisert.</p>}
      </>}
    </Dialog>}
  </>;
}
