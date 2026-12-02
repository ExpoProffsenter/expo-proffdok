import React, { useRef, useState } from "react";
import Dialog from "./BoligEditorDialog.jsx";
import { projectDocumentRpc, readProjectPdf, saveProjectPdf } from "./boligProjectDocuments.js";

export default function BoligProjectDocuments({ context, root }) {
  const [open, setOpen] = useState(false);
  const [documents, setDocuments] = useState(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const operation = useRef(false);
  const fileInput = useRef(null);
  const pending = useRef(null);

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
      pending.current ??= { p_document_id: crypto.randomUUID(), p_title: title.trim(), p_pdf: await readProjectPdf(file) };
      const result = await projectDocumentRpc(context, root.id, "publish", pending.current);
      setDocuments(result.documents);
      pending.current = null;
      setTitle("");
      setFile(null);
      fileInput.current.value = "";
      setNotice("Dokumentet er publisert til alle boliger.");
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
            <label>Dokumentnavn
              <input required minLength={2} maxLength={160} value={title} onChange={(event) => {
                pending.current = null;
                setTitle(event.target.value);
              }}/>
            </label>
            <label>PDF (inntil 5 MB)
              <input ref={fileInput} type="file" accept="application/pdf,.pdf" onChange={(event) => {
                pending.current = null;
                const next = event.target.files[0] ?? null;
                setFile(next);
                if (next && !title) setTitle(next.name.replace(/\.pdf$/i, "").slice(0, 160));
              }}/>
              {file && <small>Valgt fil: {file.name}</small>}
            </label>
            <button type="submit" disabled={!file || title.trim().length < 2}>Publiser til alle boliger</button>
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
