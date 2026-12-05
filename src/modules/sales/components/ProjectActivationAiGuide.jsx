import React, { useLayoutEffect, useRef, useState } from "react";
import { getCompanyAiContext } from "../../ai/companyAiClient.js";

const fields = [
  { key: "projectName", label: "Prosjektnavn", question: "Hva skal prosjektet hete?", required: true },
  { key: "projectNumber", label: "Prosjektnummer", question: "Bruker dere et prosjektnummer?" },
  { key: "responsible", label: "Ansvarlig", question: "Hvem skal stå som ansvarlig for prosjektet?" },
  { key: "note", label: "Intern merknad", question: "Skal det stå en intern merknad til prosjektet?" },
];

function startSession(getDraft) {
  const draft = getDraft();
  const basis = Object.fromEntries(fields.map(({ key }) => [key, draft[key] ?? ""]));
  return { basis, values: { ...basis }, step: 0, applied: false };
}

export default function ProjectActivationAiGuide({ companyId, userId, sessionRef, getDraft, applyDraft }) {
  const scope = JSON.stringify([companyId, userId]);
  const [session, setSession] = useState(() => sessionRef.current?.scope === scope
    ? sessionRef.current.session
    : startSession(getDraft));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(null);
  const field = fields[session.step];

  useLayoutEffect(() => () => pending.current?.abort(), []);

  function update(next) {
    sessionRef.current = { scope, session: next };
    setSession(next);
  }

  async function apply() {
    if (pending.current || session.applied) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
    try {
      const fresh = await getCompanyAiContext(controller.signal);
      if (controller.signal.aborted) return;
      if (fresh?.can_use !== true || fresh.company_id !== companyId || fresh.user_id !== userId) {
        throw Error("KI-tilgangen eller arbeidsfirmaet er endret.");
      }
      const changes = Object.fromEntries(fields.filter(({ key }) => session.values[key] !== session.basis[key])
        .map(({ key }) => [key, session.values[key]]));
      applyDraft(session.basis, changes);
      update({ ...session, applied: true });
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  if (session.applied) {
    return <p role="status">Prosjektkladden er klar. Se over skjemaet før du velger Aktiver som prosjekt.</p>;
  }
  if (!field) {
    return <div className="company-ai-answer">
      <strong>Se over prosjektkladden</strong>
      <dl>{fields.map(({ key, label }) => <React.Fragment key={key}>
        <dt>{label}</dt><dd>{session.values[key]?.trim() || "Tomt"}</dd>
      </React.Fragment>)}</dl>
      <button type="button" className="secondary" disabled={busy} onClick={() => update({ ...session, step: fields.length - 1 })}>Forrige spørsmål</button>
      <button type="button" disabled={busy} onClick={apply}>{busy ? "Kontrollerer kladden …" : "OK, utfør"}</button>
      {error && <><p role="alert">{error}</p><button type="button" className="secondary" onClick={() => {
        setError("");
        update(startSession(getDraft));
      }}>Start med gjeldende kladd</button></>}
    </div>;
  }
  const Input = field.key === "note" ? "textarea" : "input";
  const value = session.values[field.key] || "";
  return <div className="company-ai-answer">
    <label>{field.question}
      <Input value={value} onChange={event => update({
        ...session, values: { ...session.values, [field.key]: event.target.value },
      })} />
    </label>
    {session.step > 0 && <button type="button" className="secondary"
      onClick={() => update({ ...session, step: session.step - 1 })}>Forrige spørsmål</button>}
    <button type="button" disabled={field.required && !value.trim()} onClick={() => update({
      ...session, step: session.step + 1, values: { ...session.values, [field.key]: value.trim() },
    })}>{session.step + 1 === fields.length ? "Se over kladden" : "Neste spørsmål"}</button>
  </div>;
}
