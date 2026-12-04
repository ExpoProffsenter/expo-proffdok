import {canEditCollaboration} from "./boligCollaborationAccess.js";
import { Package, Plus, Pencil, EyeOff, Trash2, GripVertical } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
  boligCatalogRpc,
  money,
  toCents,
  optionBreakdown,
} from "./boligCatalogClient.js";
import { useBoligUiState } from "./boligUiState.js";
import CatalogForm from "./BoligDraftForm.jsx";
import { boligHelpLabels } from "../../../supabase/functions/_shared/product-help.mjs";
import BoligEditorDialog from "./BoligEditorDialog.jsx";
import BoligOrderDraft from "./BoligOrderDraft.jsx";
import ProductCard from "./BoligProductCard.jsx";
import BoligPackageAudience from "./BoligPackageAudience.jsx";
import BoligPackageContentEditor from "./BoligPackageContentEditor.jsx";
import BoligPackageContents, {
  OptionContents,
} from "./BoligPackageContents.jsx";
import {
  newPackageLine,
  contentDraft,
  optionLines,
  preparePackageLines,
} from "./boligPackageSections.js";
import { WORK_PROFILE_EVENT } from "../access/workProfileClient.js";
import {
  MANAGED_ACCESS_EVENT,
  MODULE_ACCESS_EVENT,
} from "../access/moduleAccessClient.js";
import {
  choicePlacement,
  expoSectionName,
  expoSectionParts,
  expoSubsectionGroups,
  MAX_EXPO_SUBSECTION_LENGTH,
  sortChoiceSections,
  orderInstallationChoices,
  moveChoiceSection,
} from "./boligExpoSections.js";
const CATALOG_EVENT = "expo-proffdok-bolig-catalog";

function optionPlacement(option) {
  return choicePlacement(optionLines(option).map(line => line.section_name || ""));
}

function choicePackageSections(options) {
  const sections = new Map();
  for (const option of options) {
    const name = optionPlacement(option).section || "Øvrige tilvalg";
    if (!sections.has(name)) sections.set(name, []);
    sections.get(name).push(option);
  }
  return [...sections].sort(([a], [b]) => a === "Expo" ? -1 : b === "Expo" ? 1 :
    a === "Øvrige tilvalg" ? 1 : b === "Øvrige tilvalg" ? -1 : a.localeCompare(b, "nb"));
}

function PackageEditor({
  context,
  rootId,
  entry,
  revision,
  busy,
  checking,
  save,
  onCancel,
  audience,
}) {
  const initial = {
    id: entry?.id || "",
    unit_ids: audience?.selected || [],
    name: entry?.name || "",
    sections: entry?.sections || [],
    lines: entry?.lines.map((l) => ({
      ...l,
      credit: l.credit_cents == null ? "" : String(l.credit_cents / 100),
    })) || [newPackageLine()],
  };
  return (
    <CatalogForm
      context={context}
      rootId={rootId}
      className="bolig-package-editor"
      name={"package-" + (entry?.id || "new")}
      basis={{ catalog_revision: revision }}
      initial={initial}
      busy={busy}
      checking={checking}
      submitLabel={boligHelpLabels.saveBasePackage}
      onSave={(raw, basis) => {
        const v = contentDraft(raw);
        return save(
          "package",
          {
            id: v.id,
            name: v.name,
            ...(audience ? { unit_ids: raw.unit_ids ?? audience.selected } : {}),
            sections: v.sections,
            lines: preparePackageLines(v, toCents),
          },
          basis.catalog_revision,
        );
      }}
    >
      {(raw, c) => {
        const v = contentDraft(raw);
        return (
          <>
            <label>
              Pakkenavn
              <input
                required
                maxLength={120}
                value={v.name}
                onChange={(e) => c("name", e.target.value)}
              />
            </label>
            <p className="bolig-editor-hint">
              Grunnpakken er inkludert i entreprisen. Grunnsum er valgfri og
              brukes bare ved fratrekk.
            </p>
            <BoligPackageContentEditor
              value={v}
              change={c}
              context={context}
              rootId={rootId}
              revision={revision}
              draftRevision={raw._basis.catalog_revision}
              checking={checking || busy}
            />
            {audience && (
              <BoligPackageAudience
                units={audience.units}
                value={raw.unit_ids ?? audience.selected}
                onChange={(ids) => c("unit_ids", ids)}
              />
            )}
            <button type="button" onClick={onCancel}>
              Lukk pakkeredigering
            </button>
          </>
        );
      }}
    </CatalogForm>
  );
}
function OptionEditor({
  context,
  rootId,
  entry,
  packages,
  revision,
  busy,
  checking,
  save,
  onCancel,
  audience,
  sharedPackage = false,
  sectionName = "",
  expoSubsections = [],
}) {
  const savedPlacement = entry ? optionPlacement(entry) : expoSectionParts(sectionName);
  const createSubsection = "__new_expo_subsection";
  const availableSubsections = [...new Set([...expoSubsections, savedPlacement.subsection].filter(Boolean))];
  const section = sectionName ? {id: "category", name: sectionName, description: ""} : null;
  const initial = {
    id: entry?.id || "",
    unit_ids: audience?.selected || [],
    name: entry?.name || "",
    sections: entry?.sections || (section ? [section] : []),
    expoSubsection: savedPlacement.subsection,
    lines: entry ? optionLines(entry) : [newPackageLine(section?.id)],
    price: String((entry?.price_cents || 0) / 100),
    replace_key: entry?.replace_key || "",
    deduct_base: entry?.deduct_base || false,
  };
  const lines = packages
    .filter((p) => !p.archived)
    .flatMap((p) => p.lines.map((l) => ({ ...l, packageName: p.name })));
  return (
    <CatalogForm
      context={context}
      rootId={rootId}
      className="bolig-option-editor"
      name={"option-" + (entry?.id || sectionName || "new")}
      basis={{ catalog_revision: revision }}
      initial={initial}
      busy={busy}
      checking={checking}
      submitLabel={sharedPackage ? "Lagre tilvalg" : "Lagre tilvalgspakke"}
      onSave={(raw, basis) => {
        const v = contentDraft(raw, true),
          goods = preparePackageLines(v),
          first = goods[0];
        const selectedSubsection = raw.expoSubsection ?? savedPlacement.subsection;
        const subsection = selectedSubsection === createSubsection ? (raw.newExpoSubsection ?? "").trim() : selectedSubsection;
        if (selectedSubsection === createSubsection && !subsection) {
          throw new Error("Skriv inn et navn på underavsnittet.");
        }
        const savedSections = sharedPackage && savedPlacement.section === "Expo" && subsection !== savedPlacement.subsection
          ? v.sections.map(section => expoSectionParts(section.name).section === "Expo"
            ? { ...section, name: expoSectionName(subsection) }
            : section)
          : v.sections;
        return save(
          "option",
          {
            id: v.id,
            name: v.name,
            ...(audience ? { unit_ids: raw.unit_ids ?? audience.selected } : {}),
            sections: savedSections,
            lines: goods,
            sku: goods.length === 1 ? first.sku : "",
            image_url: first.image_url || "",
            product_url: first.product_url || "",
            quantity: goods.length === 1 ? first.quantity : 1,
            unit: goods.length === 1 ? first.unit : "pakke",
            price_cents: toCents(v.price),
            replace_key: v.replace_key,
            deduct_base: !!v.replace_key && v.deduct_base,
          },
          basis.catalog_revision,
        );
      }}
    >
      {(raw, c) => {
        const v = contentDraft(raw, true);
        return (
          <>
            <label>
              {sharedPackage ? "Navn på tilvalg" : "Navn på tilvalgspakke"}
              <input
                required
                maxLength={120}
                value={v.name}
                onChange={(e) => c("name", e.target.value)}
              />
            </label>
            {sharedPackage && savedPlacement.section === "Expo" && (
              <>
                <label>
                  Underavsnitt i Expo
                  <select
                    value={raw.expoSubsection ?? savedPlacement.subsection}
                    onChange={event => c("expoSubsection", event.target.value)}
                  >
                    <option value="">Direkte under Expo</option>
                    {availableSubsections.map(name => <option key={name} value={name}>{name}</option>)}
                    {raw.expoSubsection && raw.expoSubsection !== createSubsection && !availableSubsections.includes(raw.expoSubsection)
                      && <option value={raw.expoSubsection}>{raw.expoSubsection}</option>}
                    <option value={createSubsection}>Opprett nytt underavsnitt</option>
                  </select>
                </label>
                {raw.expoSubsection === createSubsection && (
                  <label>
                    Navn på nytt underavsnitt
                    <input
                      required
                      maxLength={MAX_EXPO_SUBSECTION_LENGTH}
                      value={raw.newExpoSubsection ?? ""}
                      onChange={event => c("newExpoSubsection", event.target.value)}
                    />
                  </label>
                )}
              </>
            )}
            <label>
              Tilvalgspakketype
              <select
                aria-label="Tilvalgspakketype"
                value={v.replace_key ? "alternative" : "additional"}
                onChange={(e) =>
                  c(
                    "replace_key",
                    e.target.value === "alternative" ? lines[0]?.key || "" : "",
                  )
                }
              >
                <option value="additional">Tillegg til grunnpakken</option>
                <option value="alternative" disabled={!lines.length}>
                  Alternativ til en standardvare
                </option>
              </select>
            </label>
            {v.replace_key && (
              <>
                <label>
                  Erstatter standardvare
                  <select
                    aria-label="Erstatter standardvare"
                    value={v.replace_key}
                    onChange={(e) => c("replace_key", e.target.value)}
                  >
                    {!lines.some((l) => l.key === v.replace_key) && (
                      <option value={v.replace_key}>
                        Tidligere standardvare – velg på nytt
                      </option>
                    )}
                    {lines.map((l) => (
                      <option key={l.key} value={l.key}>
                        {l.packageName} · {l.name} · grunnsum{" "}
                        {l.credit_cents == null
                          ? "ikke angitt"
                          : money(l.credit_cents)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="bolig-catalog-check">
                  <input
                    type="checkbox"
                    checked={v.deduct_base}
                    onChange={(e) => c("deduct_base", e.target.checked)}
                  />
                  Trekk fra grunnsummen for standardvaren
                </label>
              </>
            )}
            <BoligPackageContentEditor
              value={v}
              change={c}
              context={context}
              rootId={rootId}
              revision={revision}
              draftRevision={raw._basis.catalog_revision}
              checking={checking || busy}
              base={false}
            />
            <div className="bolig-option-price">
              <label>
                Pris for hele tilvalgspakken inkl. mva.
                <input
                  required
                  inputMode="decimal"
                  value={v.price}
                  onChange={(e) => c("price", e.target.value)}
                />
              </label>
              <small>Samlet pris for varene over. Eventuelt fratrekk vises når tilvalget velges på boligen.</small>
            </div>
            {audience && (
              <BoligPackageAudience
                units={audience.units}
                value={raw.unit_ids ?? audience.selected}
                onChange={(ids) => c("unit_ids", ids)}
              />
            )}
            <button type="button" onClick={onCancel}>
              Lukk tilvalgspakkeredigering
            </button>
          </>
        );
      }}
    </CatalogForm>
  );
}
function ChoiceEditor({ context, root, state, unit, busy, save }) {
  const old = state.selection?.snapshot,
    initial = {
      package_id: old?.package.id || "",
      option_ids: old?.options.map((o) => o.id) || [],
    };
  return (
    <CatalogForm
      context={context}
      rootId={root.id}
      name={"choice-" + unit.id}
      basis={{
        catalog_revision: state.revision,
        choice_revision: state.selection?.revision || 0,
      }}
      initial={initial}
      busy={busy}
      submitLabel="Lagre boligvalg som utkast"
      onSave={(v, basis) =>
        save(
          "choose",
          {
            package_id: v.package_id,
            option_ids: v.option_ids,
            unit_id: unit.id,
            choice_revision: basis.choice_revision,
          },
          basis.catalog_revision,
        )
      }
    >
      {(v, c) => {
        const pkg = state.packages.find(
            (p) => p.id === v.package_id && !p.archived,
          ),
          selected = state.options.filter((o) => v.option_ids.includes(o.id));
        const invalid =
          selected.some(
            (o) =>
              o.archived ||
              !optionBreakdown(o, pkg).compatible ||
              optionBreakdown(o, pkg).missingCredit,
          ) || v.option_ids.some((id) => !selected.some((o) => o.id === id));
        const total = selected.reduce(
          (sum, o) => sum + optionBreakdown(o, pkg).net,
          0,
        );
        return (
          <>
            <label>
              Grunnpakke for boligen
              <select
                required
                value={v.package_id}
                onChange={(e) => {
                  c("package_id", e.target.value);
                }}
              >
                <option value="">Velg grunnpakke</option>
                {v.package_id && !pkg && (
                  <option value={v.package_id}>
                    Tidligere pakke – velg en aktiv pakke
                  </option>
                )}
                {state.packages
                  .filter((p) => !p.archived)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
            {pkg && (
              <>
                <h4>Innhold i {pkg.name}</h4>
                <BoligPackageContents sections={pkg.sections} lines={pkg.lines}>
                  {(l) => (
                    <>
                      Grunnsum{" "}
                      {l.credit_cents == null
                        ? "ikke angitt"
                        : money(l.credit_cents)}
                    </>
                  )}
                </BoligPackageContents>
                <h4>Velg tilvalgspakker</h4>
                {state.options.map((o) => {
                  const b = optionBreakdown(o, pkg),
                    checked = v.option_ids.includes(o.id);
                  if (o.archived && !checked) return null;
                  return (
                    <div key={o.id}>
                      <label className="bolig-option-choice">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={(!b.compatible || o.archived) && !checked}
                          onChange={(e) =>
                            c(
                              "option_ids",
                              e.target.checked
                                ? [...v.option_ids, o.id]
                                : v.option_ids.filter((id) => id !== o.id),
                            )
                          }
                        />
                        <ProductCard line={o}>
                          <small>
                            {o.replace_key
                              ? "Alternativ til standardvare"
                              : "Tillegg til grunnpakken"}
                            {!b.compatible
                              ? " · passer ikke til valgt pakke"
                              : ""}
                            {o.archived ? " · skjult" : ""}
                          </small>
                          <small>
                            {b.missingCredit
                              ? "Grunnsum mangler for fratrekk. Fyll inn grunnsummen, eller rediger alternativet til uten fratrekk."
                              : `Pris ${money(o.price_cents)} − fratrekk ${money(b.deduction)} = ${money(b.net)} inkl. mva.`}
                          </small>
                        </ProductCard>
                      </label>
                      <OptionContents option={o} />
                    </div>
                  );
                })}
              </>
            )}
            {invalid && (
              <p role="alert">
                Fjern skjulte tilvalgspakker eller tilvalgspakker som ikke
                passer til pakken før lagring.
              </p>
            )}
            <p className="bolig-choice-total">
              Beboerens tilvalgspakker:{" "}
              {invalid ? "må kontrolleres" : money(total)} inkl. mva.
            </p>
            <p>
              Dette er prosjektlederens valgsutkast. Ingen kundeaksept eller
              bestilling sendes.
            </p>
          </>
        );
      }}
    </CatalogForm>
  );
}
export default function BoligCatalog({
  context,
  root,
  unit = null,
  compact = false,
  orderOnly = false,
}) {
  const phaseKey = `${root.id}:${unit?.id || "setup"}`;
  const [unitTab, setUnitTab] = useBoligUiState(
      context,
      `${phaseKey}:unit-tab`,
      "choice",
    ),
    [editChoice, setEditChoice] = useBoligUiState(
      context,
      `${phaseKey}:edit-choice`,
      false,
    );
  const [tab, setTab] = useBoligUiState(
    context,
    `${phaseKey}:catalog-tab`,
    "packages",
  );
  const [editPointer, setEditPointer] = useBoligUiState(
    context,
    `${phaseKey}:editor`,
    null,
  );
  const setEditing = (next) => {
    setEditPointer(next ? { kind: next.kind, id: next.entry?.id || "", sectionName: next.sectionName || "" } : null);
  };
  const draggedSection = useRef(null);
  const pendingSectionMoves = useRef([]);
  const [dropSection, setDropSection] = useState(null);
  const [state, setState] = useState(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [loading, setLoading] = useState(true),
    [savingAction, setSavingAction] = useState(null);
  const busy = savingAction != null;
  const generation = useRef(0),
    operation = useRef(null);
  const load = async (clear = false) => {
    const ticket = ++generation.current;
    if (clear) setState(null);
    setLoading(true);
    setError("");
    try {
      const result = await boligCatalogRpc(
        context,
        root.id,
        unit ? "unit" : "state",
        null,
        unit ? { unit_id: unit.id } : {},
      );
      if (ticket === generation.current) setState(result);
    } catch (err) {
      if (ticket === generation.current) {
        setState(null);
        setError(err.message);
      }
    } finally {
      if (ticket === generation.current) setLoading(false);
    }
  };
  useEffect(() => {
    load(true);
    const refresh = (e) => {
      if (
        (e.type === WORK_PROFILE_EVENT &&
          e.detail?.active_company_id !== context.company_id) ||
        (e.type === MANAGED_ACCESS_EVENT &&
          (!e.detail?.userId || e.detail.userId === context.user_id)) ||
        e.type === MODULE_ACCESS_EVENT
      ) {
        ++generation.current;
        setState(null);
        setLoading(true);
        load();
        return;
      }
      if (!operation.current && draggedSection.current == null) load();
    };
    const events = [
      "focus",
      CATALOG_EVENT,
      WORK_PROFILE_EVENT,
      MANAGED_ACCESS_EVENT,
      MODULE_ACCESS_EVENT,
    ];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => {
      ++generation.current;
      events.forEach((e) => window.removeEventListener(e, refresh));
    };
  }, [
    context.company_id,
    context.user_id,
    context.role,
    context.enabled,
    root.id,
    root.archived,
    unit?.id,
  ]);
  const valid =
    state?.context?.company_id === context.company_id &&
    state?.root_id === root.id
      ? state
      : null;
  const editingEntry = editPointer?.id
    ? (editPointer.kind === "packages"
        ? valid?.packages
        : valid?.options
      )?.find((e) => e.id === editPointer.id)
    : null;
  const editing =
    editPointer && (!editPointer.id || editingEntry)
      ? { kind: editPointer.kind, entry: editingEntry, sectionName: editPointer.sectionName }
      : null;
  const audience = Array.isArray(valid?.distribution_units)
    ? { units: valid.distribution_units, selected: valid.distribution?.[editingEntry?.id] || [] }
    : null;
  const canWrite =
    !!valid &&
    context.enabled &&
    canEditCollaboration(context, valid.context, root.id, "edit_catalog") &&
    !root.archived;
  const writeSectionMove = async ({from, to, after}, ticket) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const fresh = await boligCatalogRpc(context, root.id);
      if (ticket !== generation.current) return null;
      if (!canEditCollaboration(context, fresh.context, root.id, "edit_catalog") || !fresh.choice_package) {
        throw Object.assign(Error("Tilgangen til tilvalgspakken er endret."), {code: "42501"});
      }
      setState(fresh);
      const currentSections = sortChoiceSections(choicePackageSections(fresh.options), fresh.choice_section_order);
      const order = moveChoiceSection(currentSections, from, to, after);
      if (!order) throw Error("Avsnittet er endret. Dra et av avsnittene som vises nå.");
      if (order.every((name, index) => name === currentSections[index][0])) return fresh;
      try {
        return await boligCatalogRpc(context, root.id, "section_order", fresh.revision, {
          order, order_revision: fresh.choice_section_order_revision ?? 0,
        });
      } catch (error) {
        if (error.code !== "PT409") throw error;
        if (attempt === 1) throw Error("Rekkefølgen ble endret på nytt. Dra avsnittet igjen.");
      }
    }
  };
  const save = async (action, payload, expected = valid.revision) => {
    const reordering = action === "section_order";
    if (!canWrite || (loading && !reordering) || operation.current) return false;
    operation.current = action;
    setSavingAction(action);
    setError("");
    setNotice("");
    // An older background read must not replace the order saved by an explicit move.
    const ticket = reordering ? ++generation.current : generation.current;
    if (reordering) setLoading(false);
    try {
      let value;
      if (reordering) {
        for (let move = payload; move; move = pendingSectionMoves.current.shift()) {
          value = await writeSectionMove(move, ticket);
          if (!value || ticket !== generation.current) return false;
          setState(value);
        }
      } else {
        value = await boligCatalogRpc(context, root.id, action, expected, payload);
      }
      if (!value || ticket !== generation.current) return false;
      if (!reordering) setState(value);
      setNotice(
        action === "choose"
          ? "Boligvalget er lagret som utkast. Tidligere versjoner er beholdt."
          : reordering
            ? "Avsnittsrekkefølgen er lagret."
            : "Lagret i prosjektet. Tidligere boligvalg er uendret.",
      );
      setEditing(null);
      window.dispatchEvent(new CustomEvent(CATALOG_EVENT));
      return value;
    } catch (err) {
      if (ticket === generation.current) {
        setError(err.message);
        if (err.code === "42501") setState(null);
      }
      return false;
    } finally {
      if (reordering) pendingSectionMoves.current = [];
      operation.current = null;
      setSavingAction(null);
    }
  };
  const selected = valid?.selection;
  const shared = valid?.choice_package;
  const expoSubsections = expoSubsectionGroups(
    (valid?.options || []).filter(option => !option.archived),
    option => optionPlacement(option).subsection,
  ).groups.map(group => group.name);
  const sections = sortChoiceSections(
    choicePackageSections(valid?.options || []),
    valid?.choice_section_order,
  );
  const canReorder = canWrite && valid?.context.role === "manager" && sections.length > 1;
  const savingSectionOrder = savingAction === "section_order";
  function moveSection(from, to, after) {
    if (!canReorder) return;
    const fromIndex = sections.findIndex(([name]) => name === from);
    const toIndex = sections.findIndex(([name]) => name === to);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const move = {from, to, after: after ?? fromIndex < toIndex};
    if (operation.current === "section_order") {
      pendingSectionMoves.current.push(move);
    } else {
      save("section_order", move);
    }
  }
  function clearSectionDrag() {
    draggedSection.current = null;
    setDropSection(null);
  }
  function previewSectionDrop(event, name, before = false) {
    const from = draggedSection.current;
    if (!from || from === name) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropSection({name, before});
  }
  function finishSectionDrop(event, name, before = false) {
    if (!draggedSection.current) return;
    event.preventDefault();
    moveSection(draggedSection.current, name, before ? false : undefined);
    clearSectionDrag();
  }
  function touchSectionTarget(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-choice-section], [data-choice-before]");
    if (!target) return null;
    return target.dataset.choiceBefore
      ? {name: target.dataset.choiceBefore, before: true}
      : {name: target.dataset.choiceSection, before: false};
  }
  const renderEntry = (entry) => (
    <article key={entry.id}>
      <h4>
        {entry.name}
        {entry.archived ? " · skjult" : ""}
      </h4>
      {valid.distribution && (!shared || tab === "packages") && (
        <p>Gjelder for {valid.distribution[entry.id]?.length || 0} boliger</p>
      )}
      {tab === "packages" ? (
        <details className="bolig-package-card-content">
          <summary>
            {entry.lines.length} varelinjer · Vis innhold
          </summary>
          <BoligPackageContents
            sections={entry.sections}
            lines={entry.lines}
          >
            {(l) => (
              <>
                Grunnsum{" "}
                {l.credit_cents == null
                  ? "ikke angitt"
                  : money(l.credit_cents)}
              </>
            )}
          </BoligPackageContents>
        </details>
      ) : (
        <details className="bolig-option-card-content">
          <summary>
            {money(entry.price_cents)} inkl. mva. · Vis innhold
          </summary>
          {!entry.lines?.length && (
            <ProductCard line={entry}>
              {entry.replace_key
                ? "Alternativ til standardvare"
                : "Tillegg til grunnpakken"}{" "}
              · {money(entry.price_cents)} inkl. mva.
              {entry.deduct_base
                ? " · grunnsummen trekkes fra"
                : " · uten fratrekk"}
            </ProductCard>
          )}
          {entry.lines?.length > 0 && (
            <p>
              {entry.replace_key
                ? "Alternativ til standardvare"
                : "Tillegg til grunnpakken"}
              {entry.deduct_base
                ? " · grunnsummen trekkes fra"
                : " · uten fratrekk"}
            </p>
          )}
          {entry.lines?.length > 0 && (
            <BoligPackageContents
              sections={entry.sections}
              lines={optionLines(entry)}
            />
          )}
        </details>
      )}
      <small>Versjon {entry.revision}</small>
      {canWrite && (
        <div className="bolig-toolbar">
          <button
            type="button"
            className="bolig-edit-action"
            disabled={busy || loading}
            onClick={() => setEditing({ kind: tab, entry })}
          >
            <Pencil size={15} />
            Rediger{" "}
            {tab === "packages"
              ? "grunnpakke"
              : shared ? "tilvalg" : "tilvalgspakke"}: {entry.name}
          </button>
          <button
            type="button"
            disabled={busy || loading}
            className="bolig-quiet-action"
            onClick={() =>
              save("archive", {
                kind: tab === "packages" ? "package" : "option",
                id: entry.id,
                archived: !entry.archived,
              })
            }
          >
            <EyeOff size={15} />
            {entry.archived ? "Gjenopprett" : "Skjul"}{" "}
            {entry.name}
          </button>
          {tab === "options" && valid.context.role === "manager" && <button
            type="button" className="bolig-quiet-action" disabled={busy || loading}
            onClick={() => {
              if (window.confirm(`Slette «${entry.name}» fra tilvalgspakken? Dette kan ikke angres. Allerede publiserte valg må klargjøres på nytt.`)) {
                save("delete_option", { id: entry.id });
              }
            }}
          >
            <Trash2 size={15} />
            Slett {entry.name}
          </button>}
        </div>
      )}
    </article>
  );
  return (
    <section
      className="bolig-catalog"
      aria-label={
        unit
          ? "Grunnpakke og tilvalgspakker for boligen"
          : "Grunnpakker og tilvalgspakker"
      }
    >
      {unit && compact && !orderOnly && (
        <nav className="bolig-unit-tabs" aria-label="Arbeid med boligen">
          <button
            type="button"
            aria-pressed={unitTab === "choice"}
            onClick={() => setUnitTab("choice")}
          >
            Boligvalg
          </button>
          <button
            type="button"
            aria-pressed={unitTab === "order"}
            onClick={() => setUnitTab("order")}
          >
            Bestilling
          </button>
        </nav>
      )}
      <h3 hidden={compact}>
        {unit
          ? `Grunnpakke og tilvalgspakker · ${unit.number}`
          : "Prosjektets grunnpakker og tilvalgspakker"}
      </h3>
      <p hidden={compact}>
        {unit
          ? "Velg grunnpakke og tilvalgspakker for denne boligen. Kontroller mellomlegget og lagre et valgsutkast."
          : "Lag grunnpakkene først. Legg deretter til alternativer og tillegg i prosjektets tilvalgspakker. Velg til slutt innholdet på hver bolig nedenfor."}
      </p>
      {error && !(editing && canWrite) && (
        <p role="alert" className="bolig-error">
          {error} Kladden er beholdt.
        </p>
      )}
      {notice && (
        <p role="status" className="bolig-notice">
          {notice}
        </p>
      )}
      {savingSectionOrder && <p role="status" className="bolig-notice">Lagrer avsnittsrekkefølgen …</p>}
      <button type="button" disabled={busy || loading} onClick={() => load()}>
        {loading
          ? "Henter pakker og tilvalgspakker …"
          : "Hent siste pakker og valg"}
      </button>
      {valid && !unit && (
        <>
          <nav aria-label="Pakkeoppsett">
            <button
              type="button"
              aria-pressed={tab === "packages"}
              onClick={() => {
                setTab("packages");
                setEditing(null);
              }}
            >
              Grunnpakker
            </button>
            <button
              type="button"
              aria-pressed={tab === "options"}
              onClick={() => {
                setTab("options");
                setEditing(null);
              }}
            >
              {shared ? "Tilvalgspakke" : "Tilvalgspakker"}
            </button>
          </nav>
          {canWrite && (
            <div className="bolig-catalog-create-actions">
              {[
                { kind: "packages", label: boligHelpLabels.newBasePackage },
                { kind: "options", label: shared ? boligHelpLabels.newOption : boligHelpLabels.newOptionPackage },
              ].map((action) => (
                <button
                  key={action.kind}
                  type="button"
                  className="bolig-create-action"
                  disabled={busy || loading}
                  onClick={() => {
                    setTab(action.kind);
                    setEditing({ kind: action.kind, entry: null });
                  }}
                >
                  <Plus size={16} />
                  {action.label}
                </button>
              ))}
            </div>
          )}
          <p className="bolig-editor-hint">
            {tab === "packages"
              ? "1. Gi pakken et navn. 2. Legg inn varer fra katalogen eller skriv dem inn selv. 3. Lagre pakken."
              : "Velg om varen er et tillegg eller erstatter en standardvare. Oppgi pris og eventuelt fratrekk."}
          </p>
          {tab === "options" && <p className="bolig-editor-hint">
            Bruk Expo-avsnittet for varer fra Bademiljø Expo. Legg prosjektets øvrige varer i egne avsnitt.
            Leverandør og mottaker velges når du klargjør varebestillingen.
          </p>}
          <section
            className="bolig-catalog-library"
            aria-label="Lagret innhold"
          >
            {shared && tab === "options" ? (
              <>
                <h4>Tilvalgspakken</h4>
                <p>
                  {valid.options.filter(option => !option.archived).length} tilvalg
                  {valid.distribution_units && ` · ${shared.unit_ids.length} bolig${shared.unit_ids.length === 1 ? "" : "er"}`}
                </p>
                {canWrite && valid.distribution_units && (
                  <button type="button" disabled={busy || loading} onClick={() => setEditing({kind: "audience"})}>
                    Velg boliger for tilvalgspakken
                  </button>
                )}
                {sections.map(([name, entries], index) => {
                  const { direct, groups } = name === "Expo"
                    ? expoSubsectionGroups(entries, entry => optionPlacement(entry).subsection)
                    : { direct: entries, groups: [] };
                  return <React.Fragment key={name}>
                    {index > 0 && <div aria-hidden="true" data-choice-before={name}
                      className={`bolig-section-gap${dropSection?.name === name && dropSection.before ? " active" : ""}`}
                      onDragOver={event => previewSectionDrop(event, name, true)}
                      onDrop={event => finishSectionDrop(event, name, true)}/>}
                    <section aria-label={name} data-choice-section={name}
                      className={`bolig-shared-choice-section${dropSection?.name === name && !dropSection.before ? " bolig-section-drop-target" : ""}`}
                      onDragOver={event => previewSectionDrop(event, name)}
                      onDrop={event => finishSectionDrop(event, name)}>
                      {canReorder && <button type="button" className="bolig-section-drag-handle"
                        draggable={!busy || savingSectionOrder} disabled={busy && !savingSectionOrder}
                        title={`Dra ${name} for å endre rekkefølgen`}
                        aria-label={`Flytt avsnitt ${name}. Bruk pil opp eller pil ned.`}
                        onDragStart={(event) => {
                          event.dataTransfer.setData("text/plain", name);
                          event.dataTransfer.effectAllowed = "move";
                          draggedSection.current = name;
                        }}
                        onDragEnd={clearSectionDrag}
                        onPointerDown={(event) => {
                          if (event.pointerType !== "touch") return;
                          draggedSection.current = name;
                          event.currentTarget.setPointerCapture(event.pointerId);
                        }}
                        onPointerMove={(event) => {
                          if (event.pointerType !== "touch" || draggedSection.current !== name) return;
                          const target = touchSectionTarget(event);
                          setDropSection(target?.name === name ? null : target);
                        }}
                        onPointerUp={(event) => {
                          if (event.pointerType !== "touch") return;
                          const target = touchSectionTarget(event);
                          moveSection(name, target?.name, target?.before ? false : undefined);
                          clearSectionDrag();
                        }}
                        onPointerCancel={clearSectionDrag}
                        onKeyDown={(event) => {
                          if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
                          event.preventDefault();
                          const target = sections[index + (event.key === "ArrowUp" ? -1 : 1)];
                          moveSection(name, target?.[0]);
                        }}>
                        <GripVertical size={18} aria-hidden="true" />
                      </button>}
                      <details open={name === "Expo"}>
                        <summary>{name} · {entries.filter(option => !option.archived).length}</summary>
                        {canWrite && name !== "Øvrige tilvalg" && (
                          <button type="button" disabled={busy || loading}
                            onClick={() => setEditing({kind: "options", sectionName: name})}>
                            Legg til tilvalg i {name}
                          </button>
                        )}
                        {groups.map(group => <section key={group.name} aria-label={group.name}>
                          <h5>{group.name}</h5>
                          {canWrite && <button type="button" disabled={busy || loading}
                            onClick={() => setEditing({kind: "options", sectionName: expoSectionName(group.name)})}>
                            Legg til tilvalg i {group.name}
                          </button>}
                          <div className="bolig-catalog-cards">{orderInstallationChoices(group.entries, entry => entry.archived ? "" : entry.name).map(renderEntry)}</div>
                        </section>)}
                        {direct.length > 0 && <div className="bolig-catalog-cards">{orderInstallationChoices(direct, entry => entry.archived ? "" : entry.name).map(renderEntry)}</div>}
                      </details>
                    </section>
                  </React.Fragment>;
                })}
              </>
            ) : <>
            <h4>
              {tab === "packages"
                ? `${valid.packages.length} grunnpakker`
                : `${valid.options.length} tilvalgspakker`}{" "}
              i prosjektet
            </h4>
            <div className="bolig-catalog-cards">
              {(tab === "packages" ? valid.packages : valid.options).map(renderEntry)}
            </div>
            {tab === "options" && canWrite && valid.distribution_units && (
              <button type="button" disabled={busy || loading} onClick={() => setEditing({kind: "audience"})}>
                Samle i én tilvalgspakke
              </button>
            )}
            </>}
          </section>
          {editing && canWrite && (
            <BoligEditorDialog
              help={editing.kind === "audience"}
              helpWorkspace="bolig_catalog"
              helpLabel={boligHelpLabels.catalog}
              title={
                editing.kind === "audience" ? "Tilvalgspakken" : editing.kind === "packages"
                  ? editing.entry
                    ? "Rediger grunnpakke"
                    : "Ny grunnpakke"
                  : editing.entry
                    ? shared ? "Rediger tilvalg" : "Rediger tilvalgspakke"
                    : shared ? "Nytt tilvalg" : "Ny tilvalgspakke"
              }
              busy={busy}
              onClose={() => setEditing(null)}
            >
              {error && <p role="alert" className="bolig-error">{error} Kladden er beholdt.</p>}
              {editing.kind === "audience" ? (
                <CatalogForm context={context} rootId={root.id} name="shared-choice-package"
                  basis={{catalog_revision: valid.revision}} initial={{unit_ids: shared?.unit_ids || []}}
                  busy={busy || loading} submitLabel="Lagre tilvalgspakken"
                  onSave={(raw, basis) => save("choice_package", {unit_ids: raw.unit_ids}, basis.catalog_revision)}>
                  {(raw, controls) => <>
                    <p>Tilvalgspakken samler prosjektets varer og arbeid med egne priser og avsnitt.</p>
                    <BoligPackageAudience units={valid.distribution_units} value={raw.unit_ids}
                      onChange={ids => controls({unit_ids: ids})}/>
                  </>}
                </CatalogForm>
              ) : editing.kind === "packages" ? (
                <PackageEditor
                  key={editing.entry?.id || "new-package"}
                  context={context}
                  rootId={root.id}
                  revision={valid.revision}
                  entry={editing.entry}
                  audience={audience}
                  busy={busy}
                  checking={loading}
                  save={save}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <OptionEditor
                  key={editing.entry?.id || "new-option"}
                  context={context}
                  rootId={root.id}
                  revision={valid.revision}
                  entry={editing.entry}
                  audience={shared ? null : audience}
                  sharedPackage={!!shared}
                  sectionName={editing.sectionName}
                  expoSubsections={expoSubsections}
                  packages={valid.packages}
                  busy={busy}
                  checking={loading}
                  save={save}
                  onCancel={() => setEditing(null)}
                />
              )}
            </BoligEditorDialog>
          )}
          {!valid.packages.length && (
            <p>
              Start med «Ny grunnpakke». Innholdet kan deretter velges for
              boligene.
            </p>
          )}
        </>
      )}
      {valid && unit && (
        <>
          <div hidden={orderOnly || (compact && unitTab !== "choice")}>
            {selected ? (
              <div className="bolig-saved-choice">
                <h4>Lagret valgsutkast · versjon {selected.revision}</h4>
                <p>
                  {selected.snapshot.package.name} · beboerens tilvalgspakker{" "}
                  {money(selected.snapshot.total_cents)} inkl. mva.
                </p>
                {compact && selected.snapshot.options?.length > 0 && (
                  <div className="bolig-unit-choice-products">
                    {selected.snapshot.options.map((o) => (
                      <ProductCard key={o.id} line={o}>
                        {money(o.net_cents)} inkl. mva.
                      </ProductCard>
                    ))}
                  </div>
                )}
                {selected.snapshot.catalog_revision !== valid.revision && (
                  <p>
                    Pakkeoppsettet er endret etter dette valget. Det lagrede
                    valget er beholdt. Se over dagens pakker før du lagrer en ny
                    versjon.
                  </p>
                )}
                <details>
                  <summary>Se lagret varegrunnlag</summary>
                  <ul>
                    {selected.snapshot.goods.map((l, i) => (
                      <li key={i}>
                        {l.quantity} {l.unit} {l.name}
                        {l.sku ? ` · ${l.sku}` : ""}
                      </li>
                    ))}
                  </ul>
                </details>
                <details>
                  <summary>
                    Siste valgsversjoner ({valid.history.length})
                  </summary>
                  {valid.history.map((h) => (
                    <p key={h.revision}>
                      Versjon {h.revision} · {h.snapshot.package.name} ·{" "}
                      {money(h.snapshot.total_cents)} inkl. mva.
                    </p>
                  ))}
                </details>
              </div>
            ) : (
              <p>Ingen grunnpakke er valgt for denne boligen ennå.</p>
            )}
            {selected?.snapshot.format === "scoped-v1" && (
              <p>
                Boligen har egne rompakker og fellespakke. Velg rom i «Rom og
                oversikt» for å endre en rompakke.{" "}
                {canWrite && (
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("expo-proffdok-bolig-package-editor", {
                          detail: {
                            root_id: root.id,
                            unit_id: unit.id,
                            scope_id: "common",
                          },
                        }),
                      )
                    }
                  >
                    Vis fellespakke
                  </button>
                )}
              </p>
            )}
            {canWrite &&
              compact &&
              selected &&
              selected.snapshot.format !== "scoped-v1" && (
                <button
                  type="button"
                  onClick={() => setEditChoice(!editChoice)}
                >
                  {editChoice
                    ? "Lukk redigering av boligvalg"
                    : "Endre boligvalg"}
                </button>
              )}
            <div
              hidden={
                selected?.snapshot.format === "scoped-v1" ||
                (compact && !!selected && !editChoice)
              }
            >
              {canWrite ? (
                <ChoiceEditor
                  key={unit.id}
                  context={context}
                  root={root}
                  state={valid}
                  unit={unit}
                  busy={busy || loading}
                  save={save}
                />
              ) : (
                <p>
                  Lesetilgang. Lagrede boligvalg kan leses, men ikke endres.
                </p>
              )}
            </div>
            {compact && selected && (
              <button
                className="bolig-primary"
                type="button"
                onClick={() => setUnitTab("order")}
              >
                Neste: klargjør varebestilling →
              </button>
            )}
          </div>
          <div hidden={!orderOnly && compact && unitTab !== "order"}>
            {!selected && (
              <p>
                {orderOnly
                  ? "Velg og lagre en grunnpakke under Rom, grunnpakke og tilvalgspakker før du klargjør bestillingen."
                  : "Velg og lagre grunnpakken under Boligvalg før du klargjør bestillingen."}
              </p>
            )}
            {selected && (
              <BoligOrderDraft
                key={"order:" + unit.id}
                context={context}
                root={root}
                unit={unit}
                choiceRevision={selected.revision}
              />
            )}
          </div>
        </>
      )}
    </section>
  );
}
