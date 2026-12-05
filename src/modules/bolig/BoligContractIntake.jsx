import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCompanyAiContext } from "../ai/companyAiClient.js";
import { contractHash, contractRpc } from "./boligContractsClient.js";
import { checkContractIntake, suggestContractIntake } from "./contractIntake.mjs";

export default function BoligContractIntake({ context, root, file, documents, kinds, onApply }) {
  const operation = useRef(null);
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [status, setStatus] = useState("");
  const { user_id, company_id } = context;
  const [access, setAccess] = useState(null);

  function matchesAccess(ai) {
    return ai?.can_use === true && ai.user_id === user_id && ai.company_id === company_id;
  }

  useEffect(() => {
    const controller = new AbortController();
    getCompanyAiContext(controller.signal).then(ai => {
      if (!controller.signal.aborted) setAccess(ai);
    }).catch(() => {});
    return () => controller.abort();
  }, [user_id, company_id]);

  useLayoutEffect(() => {
    setBusy(false);
    setProposal(null);
    setStatus("");
    return () => {
      operation.current?.abort();
      operation.current = null;
    };
  }, [file, root.id, user_id, company_id]);

  async function run(job) {
    if (operation.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    operation.current = controller;
    setBusy(true);
    setStatus("");
    try {
      const ai = await getCompanyAiContext(signal);
      if (signal.aborted) return;
      if (!matchesAccess(ai)) {
        throw Error("Forslaget krever KI-tilgang i firmaet du jobber i.");
      }
      await job(signal);
    } catch (error) {
      if (!signal.aborted) setStatus(error.message);
    } finally {
      if (!signal.aborted) {
        operation.current = null;
        setBusy(false);
      }
    }
  }

  function read() {
    setProposal(null);
    return run(async signal => {
      const sha256 = await contractHash(file);
      if (signal.aborted) return;
      const duplicate = checkContractIntake(documents, sha256);
      if (duplicate) {
        setStatus(duplicate);
        return;
      }
      const { readContractText } = await import("./boligContractText.js");
      let pages = [];
      let textUnavailable = false;
      try {
        pages = await readContractText(file, { signal, pageLimit: 2 });
      } catch {
        textUnavailable = true;
      }
      if (signal.aborted) return;
      const result = suggestContractIntake(file.name, pages);
      if (result.status === "outside") {
        setStatus("Dette ser ut som en annen dokumenttype. Kontroller hvilket område filen hører hjemme i.");
        return;
      }
      if (result.status === "uncertain") {
        setStatus("Kan ikke fastslå dokumenttypen. Kontroller originalen og velg dokumenttype selv.");
        return;
      }
      const conflict = checkContractIntake(documents, sha256, result.title);
      if (conflict) {
        setStatus(conflict);
        return;
      }
      setProposal({ ...result, sha256, textUnavailable });
    });
  }

  function apply() {
    return run(async signal => {
      const latest = await contractRpc(context, root.id);
      if (signal.aborted) return;
      if (!latest.allowed || !latest.manage) throw Error("Tilgangen til prosjektets kontrakter er endret.");
      const conflict = checkContractIntake(latest.documents, proposal.sha256, proposal.title);
      if (conflict) {
        setProposal(null);
        throw Error(conflict);
      }
      onApply({ title: proposal.title, kind: proposal.kind });
      setProposal(null);
      setStatus("Forslaget er fylt inn. Se over kladden før du laster opp.");
    });
  }

  if (!matchesAccess(access)) return null;

  return <section aria-label="Forslag til dokumentplassering">
    <button type="button" className="secondary" disabled={busy} onClick={read}>
      {busy ? "Kontrollerer dokumentforslaget …" : "Foreslå dokumentplassering"}
    </button>
    {proposal && <div>
      <p><strong>{root.title || "Åpent prosjekt"} → Private kontrakter → {kinds[proposal.kind]}</strong></p>
      <p>{proposal.title} · {proposal.page ? `Dokumenttype fra side ${proposal.page}` : "Dokumenttype fra filnavnet"}</p>
      {proposal.textUnavailable && <p>Teksten kunne ikke leses. Kontroller originalen før du bruker forslaget.</p>}
      <button type="button" className="secondary" disabled={busy} onClick={apply}>OK, utfør</button>
    </div>}
    <p>Filen leses på denne enheten. Kontroller prosjektet og bruk OK, utfør for å fylle kladden. Velg Last opp og lagre når du er klar.</p>
    {status && <p role="status">{status}</p>}
  </section>;
}
