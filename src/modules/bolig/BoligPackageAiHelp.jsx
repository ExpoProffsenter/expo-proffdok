import React, { useEffect, useRef, useState } from "react";
import { useWorkspaceHelpScope } from "../help/WorkspacePopupHelp.jsx";
import { money, optionBreakdown } from "./boligCatalogClient.js";

function availableOptions(options, base) {
  if (!base) return [];
  return options.flatMap(option => {
    if (option.archived) return [];
    const price = optionBreakdown(option, base);
    return price.compatible && !price.missingCredit
      ? [{ ...option, net: price.net }]
      : [];
  });
}

function PackageSuggestion({ choices, apply, unitLabel }) {
  const [packageId, setPackageId] = useState(choices.draft.package_id);
  const [optionIds, setOptionIds] = useState(choices.draft.option_ids);
  const [pending, setPending] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const base = choices.packages.find(item => item.id === packageId && !item.archived);
  const options = availableOptions(choices.options, base);
  const chosen = options.filter(item => optionIds.includes(item.id));
  const replacementKeys = chosen.map(item => item.replace_key).filter(Boolean);
  const invalid = !base || chosen.length !== optionIds.length
    || new Set(replacementKeys).size !== replacementKeys.length;

  const selectBase = event => {
    const id = event.target.value;
    const nextBase = choices.packages.find(item => item.id === id);
    const allowed = availableOptions(choices.options, nextBase);
    setPackageId(id);
    setOptionIds(previous => previous.filter(value => allowed.some(item => item.id === value)));
    setError("");
  };
  const confirm = async () => {
    if (request.current || invalid || applied) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      await apply(choices, { ...choices.draft, package_id: packageId, option_ids: optionIds, remove: false }, controller.signal);
      if (!controller.signal.aborted) setApplied(true);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message || "Pakkevalget kunne ikke kontrolleres.");
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  };

  if (applied) return <span role="status">Pakkevalget ligger i kladden. Gå tilbake til skjemaet og bruk Forhåndsvis pakkevalg.</span>;

  return <span className="bolig-ai-package-suggestion">
    <span><strong>{unitLabel}</strong>. Velg pakken og sjekk hvilke tilvalg som skal ligge i kladden.</span>
    <label>Grunnpakke i forslaget
      <select value={base?.id || ""} onChange={selectBase} disabled={pending}>
        <option value="">Velg grunnpakke</option>
        {choices.packages.filter(item => !item.archived).map(item =>
          <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    {base && options.map(item => <label key={item.id}>
      <input type="checkbox" checked={optionIds.includes(item.id)} disabled={pending} onChange={event => {
        setOptionIds(event.target.checked ? [...optionIds, item.id] : optionIds.filter(id => id !== item.id));
        setError("");
      }} /> {item.name} · {money(item.net)} inkl. mva.
    </label>)}
    {base && invalid && <span>Velg grunnpakken på nytt for å rydde bort utilgjengelige valg, eller fjern tilvalg som erstatter samme vare.</span>}
    <span>{error && <span role="alert">{error} </span>}
      <button type="button" disabled={pending || invalid} onClick={confirm}>
        {pending ? "Kontrollerer pakkevalg …" : "OK, utfør"}
      </button>
    </span>
  </span>;
}

export default function BoligPackageAiHelp({ getChoices, apply, unitLabel }) {
  const [open, setOpen] = useState(false);
  const help = useWorkspaceHelpScope();
  if (!help?.userId || !help.Assistant) return null;
  const Assistant = help.Assistant;
  function answerPackageQuestion(question) {
    if (!/^(?:(?:kan du |hjelp meg (?:å|med å) )?(?:vis(?:e)?|velg(?:e)?|finn(?:e)?|endr(?:e)?|bytt(?:e)?|fyll(?:e)? ut)|hvilke)\b.*\b(?:grunnpakke[rn]?|pakkevalg(?:et)?|pakker?|tilvalg(?:spakker)?)\b/iu.test(question)) return null;
    const choices = getChoices();
    return choices
      ? <PackageSuggestion choices={{ target: choices.target, draft: choices.draft, packages: choices.data.packages,
        options: choices.data.options }} apply={apply} unitLabel={unitLabel} />
      : "Pakkevalget må være åpent for redigering med siste pakkegrunnlag. Kontroller skjemaet før du ber om pakkevalg igjen.";
  }

  return <details className="workspace-popup-help" onToggle={event => setOpen(event.currentTarget.open)}
    onClick={event => event.stopPropagation()} onKeyDownCapture={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary").focus();
    }}>
    <summary>Hjelp</summary>
    <div className="workspace-popup-help-content">
      <Assistant key={help.key} userId={help.userId} visible={open} workspace="bolig_package_choice"
        workspaceLabel="Pakkevalg for bolig eller rom" embedded onWorkspaceQuestion={answerPackageQuestion} />
    </div>
  </details>;
}
