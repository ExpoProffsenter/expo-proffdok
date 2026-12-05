import React, { useEffect, useRef, useState } from "react";
import { getCompanyAiContext } from "../../ai/companyAiClient.js";
import { copyableAreaLines, previewOfferCopy, requestedOfferCopyPercent } from "../utils/salesOfferCopy.js";
import { getOfferQuantity } from "../utils/salesUtils.js";

const decimal = value => Number(value.replace(",", "."));
const formatNok = new Intl.NumberFormat("nb-NO", {
  style: "currency", currency: "NOK", minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format;

export function newOfferCopyValues(question) {
  return { percentage: requestedOfferCopyPercent(question), areas: {}, saved: "", attempted: false,
    operation: { token: crypto.randomUUID(), ref: "" } };
}

export default function OfferAiCopyProposal({ values, source, companyId, userId, createCopy }) {
  const [percentage, setPercentage] = useState(values.percentage);
  const [areas, setAreas] = useState(values.areas);
  const [pending, setPending] = useState(false);
  const [attempted, setAttempted] = useState(values.attempted);
  const [saved, setSaved] = useState(values.saved);
  const [error, setError] = useState("");
  const task = useRef(null);
  useEffect(() => () => task.current?.abort(), []);
  const percent = decimal(percentage);
  const validPercent = /^-?\d{1,3}(?:[.,]\d{1,2})?$/.test(percentage) || percentage === "";
  const touched = Object.entries(areas).filter(([, value]) => value !== "");
  const validAreas = touched.every(([, value]) =>
    /^\d{1,6}(?:[.,]\d{1,3})?$/.test(value) && decimal(value) > 0 && decimal(value) <= 100000);
  const preview = validPercent && percent >= -100 && validAreas
    ? previewOfferCopy(source.form, { percentage: percent, storeOffer: source.storeOffer, areaQuantities: Object.fromEntries(
      touched.map(([key, value]) => [key, String(decimal(value))]),
    ) })
    : null;
  const vat = source.storeOffer ? "inkl. mva." : "eks. mva.";

  async function confirm() {
    if (task.current || !preview?.changes.length || saved) return;
    const controller = new AbortController();
    task.current = controller;
    setPending(true);
    setError("");
    try {
      const access = await getCompanyAiContext(controller.signal);
      if (controller.signal.aborted) return;
      if (access?.can_draft_offer !== true || access.company_id !== companyId || access.user_id !== userId) {
        throw Error("Tilgangen er endret. Åpne Hjelp på nytt.");
      }
      values.attempted = true;
      setAttempted(true);
      const ref = await createCopy(source, { ...source.form, lines: preview.lines, options: preview.options },
        values.operation, controller.signal);
      values.saved = ref;
      if (!controller.signal.aborted) setSaved(ref);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause.message || "Kunne ikke opprette tilbudskladden.");
    } finally {
      task.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  if (saved) return <span role="status">Ny tilbudskladd {saved} er opprettet.</span>;
  return <div className="company-ai-answer">
    <strong>Kopi av {source.form.title}</strong>
    <p>Ny kladd for samme kunde. Vedlegg og bilder blir værende i den opprinnelige saken.</p>
    <label>Prisendring i prosent på prisede poster uten varenummer
      <input inputMode="decimal" value={percentage} onChange={event => {
        values.percentage = event.target.value;
        setPercentage(values.percentage);
      }} disabled={pending || attempted} />
    </label>
    {copyableAreaLines(source.form.lines).map(line =>
      <label key={line.id}>Ny mengde i m² for {line.description || line.mainPostTitle} (nå {getOfferQuantity(line)})
        <input inputMode="decimal" value={areas[line.id] || ""} onChange={event => {
          values.areas = { ...areas, [line.id]: event.target.value };
          setAreas(values.areas);
        }} disabled={pending || attempted} />
      </label>)}
    {preview ? <>
      <p>Tilbudssum før {formatNok(preview.before)}. Ny sum {formatNok(preview.after)} {vat}. Opsjoner kommer i tillegg.</p>
      {preview.changes.length > 0 && <ul>{preview.changes.map((line, index) =>
        <li key={index}>{line.label}. {line.fromQuantity !== line.toQuantity ? `Mengde ${line.fromQuantity} → ${line.toQuantity}. ` : ""}
          {line.priced ? `Enhetspris ${formatNok(line.from)} → ${formatNok(line.to)}.` : "Enhetspris mangler."}</li>)}</ul>}
      {!preview.changes.length && <p>Oppgi en prisendring eller ny mengde for å se endringene.</p>}
      {preview.locked.length > 0 && <p>{preview.locked.length} varelinjer med varenummer beholder prisen.</p>}
      {preview.missing.length > 0 && <p>{preview.missing.length} poster uten oppgitt pris må prises i kladden.</p>}
      {source.form.options.length > 0 && <p>Opsjonenes enhetspriser beholdes. Prisforskjellen for varer som erstattes, følger den nye grunnposten.</p>}
    </> : <p>Kontroller prosent og areal.</p>}
    {error && <p role="alert">{error}</p>}
    <button type="button" onClick={confirm} disabled={pending || !preview?.changes.length}>
      {pending ? "Kontrollerer og oppretter …" : "OK, utfør – opprett ny tilbudskladd"}
    </button>
  </div>;
}
