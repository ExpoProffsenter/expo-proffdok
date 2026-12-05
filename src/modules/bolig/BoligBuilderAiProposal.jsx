import React, { useEffect, useRef, useState } from "react";
import { localId, newBuilding, validatePlan } from "./boligStructure.js";

export const isBuilderAiRequest = question =>
  /^(?:(?:kan du|hjelp meg (?:å|med å))\s+)?(?:lag(?:e)?|klargjør(?:e)?|sett opp|bygg|fyll ut)\b.*\b(?:boligprosjekt|prosjektoppsett|leilighetsbygg|boligkladd)\b/iu.test(question);

const fields = [
  { label: "Bygg", unit: "bygg", max: 100 },
  { label: "Oppganger per bygg", unit: "oppgang(?:er)? per bygg", max: 100 },
  { label: "Etasjer per oppgang", unit: "etasj(?:e|er) per oppgang", max: 30 },
  { label: "Boliger per etasje", unit: "(?:boliger|leiligheter) per etasje", max: 20 },
];

export function newBuilderAiValues(question) {
  const title = question.match(/prosjektnavn\s*:\s*(?:«([^»]+)»|"([^"]+)"|([^;,\n]+))/iu)?.slice(1).find(Boolean);
  const counts = fields.map(({ unit }) =>
    question.match(new RegExp(`(?:^|\\s)(\\d+)\\s+${unit}(?=\\s|[.,;!?]|$)`, "iu"))?.[1] || "");
  return { title: title?.trim().slice(0, 160) || "", counts, applied: false };
}

export default function BoligBuilderAiProposal({ values, snapshot, apply }) {
  // The conversation owns the values when the side panel is hidden.
  const [title, setTitle] = useState(values.title);
  const [counts, setCounts] = useState(values.counts);
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [applied, setApplied] = useState(values.applied);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const numbers = counts.map(Number);
  const complete = numbers.every((count, i) => Number.isInteger(count) && count > 0 && count <= fields[i].max);
  const total = numbers.reduce((product, count) => product * count, 1);
  const ready = title.trim() && complete && total <= 2000;

  async function confirm() {
    if (!ready || request.current || applied) return;
    const [buildingCount, entranceCount, floorCount, unitsPerFloor] = numbers;
    const proposed = {
      ...snapshot,
      title: title.trim(),
      buildings: Array.from({ length: buildingCount }, (_, i) => ({
        ...newBuilding(i),
        entrances: Array.from({ length: entranceCount }, () => ({
          key: localId(), address: "", counts: Array(floorCount).fill(unitsPerFloor),
        })),
      })),
    };
    const problem = validatePlan(proposed);
    if (problem) { setFeedback(problem); return; }
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setFeedback("");
    try {
      await apply(snapshot, proposed, controller.signal);
      if (!controller.signal.aborted) {
        values.applied = true;
        setApplied(true);
      }
    } catch (error) {
      if (!controller.signal.aborted) setFeedback(error.message || "Kunne ikke fylle prosjektkladden.");
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  if (applied) return <span role="status">Oppsettet ligger i prosjektkladden. Gå tilbake til skjemaet for å se over bygg og boliger.</span>;
  return <span className="bolig-ai-package-suggestion">
    <span>Kontroller leilighetsoppsettet og fyll inn det som mangler. Fordelingen er lik for alle oppganger. Du kan tilpasse hver av dem i veiviseren.</span>
    <label>Prosjektnavn i forslaget
      <input value={title} onChange={event => {
        values.title = event.target.value;
        setTitle(values.title);
      }} maxLength={160} disabled={pending} />
    </label>
    {fields.map(({ label, max }, i) => <label key={label}>{label} i forslaget
      <input type="number" min="1" max={max} value={counts[i]} disabled={pending} onChange={event => {
        values.counts = counts.map((count, index) => index === i ? event.target.value : count);
        setCounts(values.counts);
      }} />
    </label>)}
    {complete && <span>{total > 2000 ? "Prosjektet kan ha maksimalt 2 000 boliger i dette oppsettet." : `${total} boliger til sammen. Adresser fylles inn i veiviseren.`}</span>}
    {feedback && <span role="alert">{feedback}</span>}
    <button type="button" onClick={confirm} disabled={!ready || pending}>{pending ? "Kontrollerer tilgang …" : "OK, utfør"}</button>
  </span>;
}
