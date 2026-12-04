import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";
import BoligImageUpload from "./BoligImageUpload.jsx";
import BoligCatalogLookup from "./BoligCatalogLookup.jsx";
import BoligWorkspaceAiHelp from "./BoligWorkspaceAiHelp.jsx";
import { assistedProductQuestion } from "./boligAssistedProductQuestion.mjs";
import { boligCatalogRpc } from "./boligCatalogClient.js";
import { canEditCollaboration } from "./boligCollaborationAccess.js";
import { getCompanyAiContext } from "../ai/companyAiClient.js";
import { packageGroups, newPackageLine } from "./boligPackageSections.js";
function Fold({ title, initialOpen, children }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <details
      className="bolig-edit-line"
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{title}</summary>
      {children}
    </details>
  );
}
function SectionBody({ group, children }) {
  const [open, setOpen] = useState(() => !group.name || group.lines.some(line => line.included_choices?.length));
  if (!group.id) return <>{children}</>;
  return (
    <details
      className="bolig-edit-section"
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{group.lines.length} varer · Vis / skjul innhold</summary>
      {children}
    </details>
  );
}
export default function BoligPackageContentEditor({
  value: v,
  change: c,
  context,
  rootId,
  base = true,
  revision,
  draftRevision,
  checking,
}) {
  const [target, setTarget] = useState("");
  const [search, setSearch] = useState(null);
  const [suggestion, setSuggestion] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [section, setSection] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const request = useRef(null);
  const live = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const sections = v.sections || [],
    lines = v.lines || [],
    active = sections.some((s) => s.id === target) ? target : "";
  const patch = (key, fields) =>
    c((current) => ({
      lines: (current.lines || lines).map((l) =>
        l.key === key ? { ...l, ...fields } : l,
      ),
    }));
  const swap = (items, index, delta) => {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    return next;
  };
  const add = (id) => c("lines", [...lines, newPackageLine(id)]);
  live.current = { basis: JSON.stringify(v), checking, revision, draftRevision, suggestion };
  function addProduct(item, sectionId, amount = 1) {
    const empty = lines.findIndex(line => !line.name && !line.sku && (line.section_id || "") === sectionId);
    const line = {
      ...newPackageLine(sectionId),
      name: item.name,
      sku: item.sku,
      image_url: item.image_url,
      product_url: item.product_url,
      fdv_url: item.fdv_url || "",
      quantity: amount,
    };
    c("lines", empty >= 0
      ? lines.map((current, index) => index === empty ? { ...line, key: current.key } : current)
      : [...lines, line]);
  }
  function onQuestion(question) {
    const result = assistedProductQuestion(question);
    if (!result || result.unit) return null;
    if (request.current || checking || revision !== draftRevision) return "Åpne kladden med siste pakkegrunnlag før du søker etter varer.";
    setSearch({ query: result.product, id: crypto.randomUUID() });
    setSuggestion(null);
    setStatus("");
    return "Jeg har startet varesøket for denne pakken. Velg Tilbake til skjema, bruk et katalogtreff, og kontroller antall og avsnitt før OK, utfør.";
  }
  const validQuantity = /^\d+(?:[.,]\d{1,3})?$/.test(quantity) &&
    Number(quantity.replace(",", ".")) > 0 && Number(quantity.replace(",", ".")) <= 10000;
  async function confirmProduct() {
    if (request.current || !suggestion || checking || !validQuantity) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setStatus("");
    const assertCurrent = () => {
      const state = live.current;
      if (state.suggestion !== suggestion || state.checking || state.revision !== revision || state.draftRevision !== revision || state.basis !== suggestion.basis) {
        throw Error("Pakkegrunnlaget eller kladden er endret. Velg varen på nytt.");
      }
    };
    try {
      assertCurrent();
      const [freshAi, freshCatalog] = await Promise.all([
        getCompanyAiContext(controller.signal), boligCatalogRpc(context, rootId),
      ]);
      if (controller.signal.aborted) return;
      if (!freshAi?.can_use || freshAi.company_id !== context.company_id || freshAi.user_id !== context.user_id ||
          !canEditCollaboration(context, freshCatalog.context, rootId, "edit_catalog")) {
        throw Error("Firma- eller KI-tilgangen er endret.");
      }
      if (freshCatalog.revision !== revision) throw Error("Pakkegrunnlaget er endret. Hent siste versjon før du legger til varen.");
      await suggestion.verify();
      if (controller.signal.aborted) return;
      assertCurrent();
      addProduct(suggestion.item, section, Number(quantity.replace(",", ".")));
      setSuggestion(null);
      setStatus("Varen er lagt i kladden. Se over pakken før du lagrer.");
    } catch (err) {
      if (!controller.signal.aborted) setStatus(err.message || "Kunne ikke kontrollere varen.");
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }
  return (
    <section className="bolig-content-editor" aria-label="Varer og avsnitt">
      <BoligWorkspaceAiHelp workspace="bolig_catalog" label={base ? "Grunnpakke" : "Tilvalgspakke"} onQuestion={onQuestion} />
      <div className="bolig-content-editor-heading">
        <div>
          <h4>Varer og avsnitt</h4>
          <p>
            Del leveransen inn i for eksempel Fliser, Baderomsinnredning og
            Dusjvegger. Avsnitt har ingen egen pris.
          </p>
        </div>
        <button
          type="button"
          disabled={sections.length >= 30}
          onClick={() => {
            const id = crypto.randomUUID();
            c("sections", [...sections, { id, name: "", description: "" }]);
            setTarget(id);
          }}
        >
          <Plus size={16} />
          Legg til avsnitt
        </button>
      </div>
      <label>
        Legg nye varer i
        <select
          aria-label="Legg nye varer i"
          value={active}
          onChange={(e) => setTarget(e.target.value)}
        >
          <option value="">Uten avsnitt</option>
          {sections.map((s, i) => (
            <option key={s.id} value={s.id}>
              {s.name || `Nytt avsnitt ${i + 1}`}
            </option>
          ))}
        </select>
      </label>
      <BoligCatalogLookup
        key={search?.id || "manual"}
        context={context}
        initialQuery={search?.query}
        onUse={(item, verify) => {
          if (request.current) return;
          if (!search) {
            addProduct(item, active);
            return;
          }
          setSuggestion({ item, verify, basis: live.current.basis });
          setSection(active);
          setQuantity("1");
          setStatus("");
        }}
      />
      {search && !suggestion && <button type="button" onClick={() => setSearch(null)}>Avslutt KI-varesøk</button>}
      {suggestion && <div className="bolig-ai-package-suggestion" aria-label="Vareforslag">
        <p><strong>{suggestion.item.name}</strong> · {suggestion.item.sku}</p>
        <label>Antall i vareforslaget
          <input inputMode="decimal" value={quantity} disabled={pending} onChange={event => setQuantity(event.target.value)} />
        </label>
        <label>Avsnitt i vareforslaget
          <select value={section} disabled={pending} onChange={event => setSection(event.target.value)}>
            <option value="">Uten avsnitt</option>
            {sections.map((entry, index) => <option key={entry.id} value={entry.id}>{entry.name || `Nytt avsnitt ${index + 1}`}</option>)}
          </select>
        </label>
        <button type="button" disabled={pending || checking || !validQuantity} onClick={confirmProduct}>OK, utfør</button>
        <button type="button" disabled={pending} onClick={() => { setSuggestion(null); setStatus(""); }}>Velg en annen vare</button>
      </div>}
      {status && <p role={suggestion ? "alert" : "status"}>{status}</p>}
      {packageGroups(sections, lines).map((group) => {
        const si = sections.findIndex((s) => s.id === group.id);
        return (
          <article className="bolig-content-section" key={group.id || "none"}>
            {group.id ? (
              <div className="bolig-content-section-head">
                <label>
                  Avsnittsnavn {si + 1}
                  <input
                    required
                    maxLength={120}
                    value={group.name}
                    placeholder="F.eks. Fliser"
                    onChange={(e) =>
                      c(
                        "sections",
                        sections.map((s) =>
                          s.id === group.id
                            ? { ...s, name: e.target.value }
                            : s,
                        ),
                      )
                    }
                  />
                </label>
                <div className="bolig-content-section-actions">
                  <button
                    type="button"
                    aria-label={`Flytt avsnitt ${si + 1} opp`}
                    disabled={si === 0}
                    onClick={() => c("sections", swap(sections, si, -1))}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Flytt avsnitt ${si + 1} ned`}
                    disabled={si === sections.length - 1}
                    onClick={() => c("sections", swap(sections, si, 1))}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Fjern avsnitt ${si + 1}, behold varene`}
                    onClick={() =>
                      c({
                        sections: sections.filter((s) => s.id !== group.id),
                        lines: lines.map((l) =>
                          l.section_id === group.id
                            ? { ...l, section_id: "" }
                            : l,
                        ),
                      })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <h4>Uten avsnitt</h4>
            )}
            <SectionBody group={group}>
              {group.id && (
                <label className="bolig-content-description">
                  Kort tekst til kunden {si + 1} (valgfritt)
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={group.description}
                    onChange={(e) =>
                      c(
                        "sections",
                        sections.map((s) =>
                          s.id === group.id
                            ? { ...s, description: e.target.value }
                            : s,
                        ),
                      )
                    }
                  />
                </label>
              )}
              {!group.lines.length && (
                <p>Ingen varer i dette avsnittet ennå.</p>
              )}
              {group.lines.map((line, localIndex) => {
                const index = lines.findIndex((l) => l.key === line.key),
                  n = index + 1;
                return (
                  <Fold
                    key={line.key}
                    initialOpen={!line.name || (base && Boolean(line.included_choices?.length))}
                    title={`${line.name || "Ny vare"} · ${line.quantity} ${line.unit}`}
                  >
                    <div className="bolig-section-line-fields">
                      <label>
                        Varebeskrivelse {n}
                        <input
                          required
                          maxLength={160}
                          value={line.name}
                          onChange={(e) =>
                            patch(line.key, { name: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Varenummer {n}
                        <input
                          maxLength={80}
                          value={line.sku}
                          onChange={(e) =>
                            patch(line.key, { sku: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Antall {n}
                        <input
                          required
                          type="number"
                          min="0.001"
                          max="10000"
                          step="0.001"
                          value={line.quantity}
                          onChange={(e) =>
                            patch(line.key, { quantity: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Enhet {n}
                        <input
                          required
                          maxLength={20}
                          value={line.unit}
                          onChange={(e) =>
                            patch(line.key, { unit: e.target.value })
                          }
                        />
                      </label>
                      {base && (
                        <label>
                          Grunnsum inkl. mva. {n}
                          <input
                            inputMode="decimal"
                            value={line.credit ?? ""}
                            onChange={(e) =>
                              patch(line.key, { credit: e.target.value })
                            }
                          />
                          <small>
                            Valgfri sum for hele varelinjen. Brukes bare ved
                            fratrekk.
                          </small>
                        </label>
                      )}
                      {base && (
                        <details open={line.included_choices?.length ? true : undefined}>
                          <summary>Inkluderte alternativer for beboeren</summary>
                          <label>
                            Varenavn i beboerportalen (ett per linje)
                            <textarea
                              rows={Math.min(8, Math.max(4, line.included_choices?.length || 0))}
                              value={line.included_choices_input ?? line.included_choices?.join("\n") ?? ""}
                              onChange={(e) => patch(line.key, { included_choices_input: e.target.value })}
                            />
                          </label>
                        </details>
                      )}
                      <label>
                        Avsnitt for vare {n}
                        <select
                          aria-label={`Avsnitt for vare ${n}`}
                          value={line.section_id || ""}
                          onChange={(e) =>
                            patch(line.key, { section_id: e.target.value })
                          }
                        >
                          <option value="">Uten avsnitt</option>
                          {sections.map((s, i) => (
                            <option key={s.id} value={s.id}>
                              {s.name || `Nytt avsnitt ${i + 1}`}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        FDV-lenke (valgfritt)
                        <input
                          type="url"
                          placeholder="https://…/fdv.pdf"
                          maxLength={2000}
                          value={line.fdv_url || ""}
                          onChange={(e) =>
                            patch(line.key, { fdv_url: e.target.value })
                          }
                        />
                        <small>
                          Bruk lenken til drift og vedlikehold. Den følger varen
                          til boligens FDV-oversikt.
                        </small>
                      </label>
                      <BoligImageUpload
                        context={context}
                        rootId={rootId}
                        value={line.image_url}
                        label={`Bilde for varelinje ${n}`}
                        onChange={(image_url) => patch(line.key, { image_url })}
                      />
                      <div className="bolig-content-line-actions">
                        <button
                          type="button"
                          aria-label={`Flytt vare ${n} opp`}
                          disabled={localIndex === 0}
                          onClick={() =>
                            c(
                              "lines",
                              swap(
                                lines,
                                index,
                                lines.findIndex(
                                  (l) =>
                                    l.key === group.lines[localIndex - 1].key,
                                ) - index,
                              ),
                            )
                          }
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Flytt vare ${n} ned`}
                          disabled={localIndex === group.lines.length - 1}
                          onClick={() =>
                            c(
                              "lines",
                              swap(
                                lines,
                                index,
                                lines.findIndex(
                                  (l) =>
                                    l.key === group.lines[localIndex + 1].key,
                                ) - index,
                              ),
                            )
                          }
                        >
                          <ArrowDown size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Fjern varelinje ${n}`}
                          disabled={lines.length === 1}
                          onClick={() =>
                            c(
                              "lines",
                              lines.filter((l) => l.key !== line.key),
                            )
                          }
                        >
                          <Trash2 size={15} />
                          Slett vare
                        </button>
                      </div>
                    </div>
                  </Fold>
                );
              })}
              <button
                type="button"
                disabled={lines.length >= 100}
                onClick={() => add(group.id)}
              >
                <Plus size={15} />
                {group.id
                  ? `Legg til vare i ${group.name || "avsnittet"}`
                  : "Legg til varelinje"}
              </button>
            </SectionBody>
          </article>
        );
      })}
      {!lines.length && (
        <button type="button" onClick={() => add(active)}>
          Legg til varelinje
        </button>
      )}
    </section>
  );
}
