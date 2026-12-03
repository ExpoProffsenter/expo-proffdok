import "./boligResidentInvitationDialog.css";
import "./boligDirectConfirmation.css";
import Preview from "./BoligPortalPreview.jsx";
import AssistedOrder from "./BoligAssistedOrder.jsx";
import {PortalGoods,PortalPrices} from "./BoligPortalChoiceCards.jsx";
import React, { useEffect, useRef, useState } from "react";
import {
  portalManagerRpc,
  portalUrl,
  invitationText,
  portalStamp,
  portalStatus,
  PORTAL_EVENT,
} from "./boligPortalClient.js";
import { newResidentToken, COMMERCE_EVENT } from "./boligCommerceClient.js";
import {
  boligDraftKey,
  readBoligDraft,
  writeBoligDraft,
} from "./boligClient.js";
import { agreementMoney as money } from "./boligCommerceCore.js";
import Dialog from "./BoligEditorDialog.jsx";
import ResidentInvitation from "./BoligResidentInvitation.jsx";
import { PACKAGE_CHOICES_EVENT } from "./boligPackageChoicesClient.js";
import { downloadResidentChoiceSheet } from "./boligResidentChoiceSheet.mjs";
const parseDeadline=value=>{const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);if(!m)return "";const iso=`${m[3]}-${m[2]}-${m[1]}`,date=new Date(iso+"T12:00:00Z");return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===iso?iso:"";};
const initial = {
  title: "",
  current: true,
  scope_id: "common",
  option_ids: [],
  message: "",
  doc_title: "",
  doc_url: "",
  notes: {},
  reopen_deadline: "",
  reopen_deadline_text: "",
  url: "",
  pending: null,
};
export default function BoligPortalManager({
  context,
  root,
  unit,
  messagesOnly = false,
  settings = null,
}) {
  const key = boligDraftKey(context, root.id, `portal-${unit.id}`),
    scope = `${context.user_id}/${context.company_id}/${root.id}/${unit.id}`;
  const [draft, setDraft] = useState(() => readBoligDraft(key, initial)),
    [data, setData] = useState(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [invite, setInvite] = useState(null),
    [preview, setPreview] = useState(false),
    [assisting, setAssisting] = useState(false),
    [reviewed, setReviewed] = useState(false),
    [mailBusy, setMailBusy] = useState(false),
    [printing, setPrinting] = useState(false),
    [printError, setPrintError] = useState("");
  const latest = useRef(draft),
    alive = useRef(false),
    epoch = useRef(0),
    operating = useRef(false),
    current = useRef(null),
    currentScope = useRef(scope);
  latest.current = draft;
  current.current = data;
  currentScope.current = scope;
  const persist = (next) => {
    if (!writeBoligDraft(key, next))
      throw Error("Kladden kunne ikke sikres lokalt. Behold siden åpen.");
    latest.current = next;
    setDraft(next);
  };
  const update = (fields) => {
    try {
      persist({ ...latest.current, ...fields });
    } catch (e) {
      setError(e.message);
    }
  };
  const load = async () => {
    if (operating.current) return;
    const ticket = ++epoch.current;
    try {
      const next = await portalManagerRpc(context, root.id, unit.id);
      if (
        alive.current &&
        ticket === epoch.current &&
        currentScope.current === scope
      ) {
        setData(next);
        setError("");
      }
    } catch (e) {
      if (alive.current && ticket === epoch.current) {
        setError(e.message);
        if (e.code === "42501") {
          setData(null);
          setInvite(null);
        }
      }
    } finally {
      if (alive.current && ticket === epoch.current) setLoading(false);
    }
  };
  useEffect(() => {
    alive.current = true;
    current.current = null;
    setData(null);
    setLoading(true);
    setInvite(null);
    setPreview(false);
    const saved = readBoligDraft(key, initial);
    latest.current = saved;
    setDraft(saved);
    load();
    const refresh = () => {
      if (document.visibilityState !== "hidden") load();
    };
    const poll = setInterval(refresh, 20000);
    window.addEventListener("expo-bolig-coordination-changed", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(poll);
      alive.current = false;
      ++epoch.current;
      window.removeEventListener("expo-bolig-coordination-changed", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [scope]);
  const writable =
    context.role === "manager" &&
    context.enabled &&
    data?.context.role === "manager" &&
    !root.archived;
  const disabled = busy || mailBusy || loading || !!draft.pending;
  const run = async (action, payload = {}, retry = false) => {
    if (operating.current || !writable || (!retry && latest.current.pending))
      return;
    operating.current = true;
    ++epoch.current;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const attempt = retry
        ? latest.current.pending
        : {
            action,
            payload: {
              ...payload,
              request_id: crypto.randomUUID(),
              revision: payload.revision ?? data.revision,
            },
          };
      persist({ ...latest.current, pending: attempt });
      const next = await portalManagerRpc(
        context,
        root.id,
        unit.id,
        attempt.action,
        attempt.payload,
      );
      if (!alive.current || currentScope.current !== scope) return;
      persist({
        ...latest.current,
        pending: null,
        ...(attempt.action === "publish"
          ? {
              url: portalUrl(attempt.payload.token),
              url_menu_version: next.portal.menu_version,
            }
          : {}),
        ...(attempt.action === "reply" ? { message: "" } : {}),
        ...(attempt.action === "offer" ? { title: "" } : {}),
        ...(attempt.action === "document"
          ? { doc_title: "", doc_url: "" }
          : {}),
      });
      setData(next);
      setInvite(
        attempt.action === "publish"
          ? { reminder: false, published: true, revision: next.revision }
          : null,
      );
      setNotice(
        attempt.action === "publish"
          ? "Portallenken er klar. Du kan sende invitasjonen her eller kopiere lenken. Ingen e-post er sendt."
          : attempt.action === "apply"
            ? "Valget er lagret som nytt boligvalg. Klargjør og godkjenn avtalen under Endringer og beboeraksept."
            : "Endringen er lagret.",
      );
      window.dispatchEvent(new Event(PORTAL_EVENT));
      if (["apply","reopen","close_changes"].includes(attempt.action)) {
        window.dispatchEvent(new Event(COMMERCE_EVENT));
        window.dispatchEvent(new Event(PACKAGE_CHOICES_EVENT));
      }
    } catch (e) {
      if (alive.current && currentScope.current === scope) {
        setError(e.message);
        if (e.code) {
          try {
            persist({ ...latest.current, pending: null });
          } catch {}
          if (e.code === "42501") {
            setData(null);
            setInvite(null);
          }
        }
      }
    } finally {
      operating.current = false;
      if (alive.current && currentScope.current === scope) setBusy(false);
    }
  };
  const part = data?.components?.find((p) => p.scope_id === draft.scope_id),
    options = (data?.options || []).filter(
      (o) =>
        !o.archived &&
        (!o.replace_key ||
          part?.package?.lines.some((g) => g.key === o.replace_key)),
    );
  const openInvite = (reminder = false) => {
    setReviewed(false);
    setInvite({
      token: reminder ? null : newResidentToken(),
      reminder,
      renewal: Boolean(data.portal && !data.portal.revoked),
      combine_base_id: data.portal?.combine_base_id || null,
      revision: data.revision,
    });
  };
  const canPrint = !messagesOnly && !root.archived && context.enabled &&
    ["manager", "reader"].includes(data?.context.role);
  const print = async () => {
    setPrinting(true);
    setPrintError("");
    const isCurrent = () => alive.current && currentScope.current === scope;
    try {
      await downloadResidentChoiceSheet({ context, root, unit, isCurrent });
    } catch (e) {
      if (isCurrent()) setPrintError(e.message);
    } finally {
      if (isCurrent()) setPrinting(false);
    }
  };
  const currentUrl =
    draft.url && draft.url_menu_version === data?.portal?.menu_version
      ? draft.url
      : "";
  const link = invite?.token ? portalUrl(invite.token) : currentUrl;
  const inviteOffers = (invite?.published ? data?.portal?.offers : data?.portal?.offers_draft) || [];
  const inviteBase = invite?.published ? data?.portal?.combine_base_id : invite?.combine_base_id;
  const includedOffers = inviteOffers.filter(offer => offer.id === inviteBase || offer.included_choice_key);
  const otherOffers = inviteOffers.filter(offer => offer.id !== inviteBase && !offer.included_choice_key);
  return (
    <section
      className="bolig-commerce bolig-portal-manager"
      aria-label="Administrer beboerportal"
    >
      <div className="bolig-commerce-heading">
        <h3>Beboerportal</h3>
        <button type="button" disabled={busy || loading} onClick={load}>
          Oppdater portalstatus
        </button>
      </div>
      <p>
        {data?.portal?.direct_confirmation ? "Beboeren velger grunnpakke og tilvalg, kontrollerer prisen og bekrefter bestillingen selv. Den bekreftede utgaven er låst uten en ekstra prosjektledergodkjenning." : "Del valgmuligheter, avtaler og dokumentlenker med boligens kontakt. Innsendte valg går til gjennomgang før de brukes i avtalegrunnlaget."}
      </p>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {loading && <p role="status">Henter portalen …</p>}
      {busy && <p role="status">Lagrer endringen …</p>}
      {draft.pending && !busy && (
        <button disabled={busy} onClick={() => run(null, {}, true)}>
          Prøv samme lagring igjen
        </button>
      )}
      {data && (
        <>
          {settings}
          {preview && data.portal && <Preview state={data.portal} onClose={()=>setPreview(false)}/>}
          {assisting && writable && <AssistedOrder context={context} root={root} unit={unit} onClose={()=>setAssisting(false)} onConfirmed={load}/>}
          <div hidden={messagesOnly}>
            {canPrint && <div className="bolig-commerce-actions">
              <button type="button" disabled={printing || loading || busy} onClick={print}>
                {printing ? "Lager valgark …" : "Skriv ut grunnpakke og tilvalg"}
              </button>
              {printError && <p role="alert">{printError}</p>}
            </div>}
            {data.portal?.direct_confirmation && <section className="bolig-direct-confirmation-panel">
              <h3>Beboerens bestilling</h3>
              {writable && <button type="button" disabled={disabled} onClick={()=>setPreview(true)}>Se som beboer</button>}
              {writable && <button type="button" disabled={disabled} onClick={()=>setAssisting(true)}>Hjelp beboeren med bestilling</button>}
              {data.portal.confirmation ? <><p><strong>Bekreftet og {data.portal.choice_locked?'låst':'åpent for endringer'} · utgave {data.portal.confirmation.version}</strong></p><p>{data.portal.confirmation.accepted_name} · {portalStamp(data.portal.confirmation.accepted_at)} · {money(data.portal.confirmation.snapshot.total_cents)} inkl. mva.</p><details><summary>Se bekreftede varer og priser</summary><PortalGoods goods={data.portal.confirmation.snapshot.goods}/><PortalPrices items={data.portal.confirmation.snapshot.price_details}/></details>{data.portal.confirmation.snapshot.requires_supplier_followup&&<p role="alert">Beboeren har endret en bestilling med tidligere vareordre. Følg opp endringene hos leverandøren; opprinnelige ordre er beholdt.</p>}</> : <p>Beboeren velger og bekrefter selv. Ingen ekstra prosjektledergodkjenning er nødvendig.</p>}
              {data.portal.confirmation_mail?.length>0 && <p>E-postkvitteringer: {data.portal.confirmation_mail.map(m=>(m.kind==='resident'?'Beboer':'Prosjektleder')+': '+({sent:'sending bekreftet',pending:'venter på sending',paused:'pauset i dette miljøet',suppressed:'ikke sendt – kontroller kontakt og tilgang'}[m.status]||'ukjent')).join(' · ')}</p>}
              {data.portal.changes_until && <p>Endringsfrist: {portalStamp(data.portal.changes_until)}</p>}
              {writable && <form onSubmit={e=>{e.preventDefault();run('reopen',{deadline:draft.reopen_deadline});}}><label>Ny frist for denne boligen<input type="text" lang="nb-NO" inputMode="decimal" placeholder="dd.mm.åååå" maxLength={10} required value={draft.reopen_deadline_text||""} disabled={disabled} onChange={e=>update({reopen_deadline_text:e.target.value,reopen_deadline:parseDeadline(e.target.value)})}/><small>Skriv dag.måned.år, for eksempel 03.12.2026.</small></label><p>Felles fristklokkeslett i prosjektet brukes. Tidligere bekreftelse gjelder til beboeren bekrefter på nytt. Andre boliger beholder sine frister.</p><button type="submit" disabled={disabled||!draft.reopen_deadline}>Åpne for endringer</button>{data.portal.changes_until && <button type="button" disabled={disabled} onClick={()=>run('close_changes')}>Steng for endringer</button>}</form>}
            </section>}
            <div className="bolig-portal-manager-status">
              <strong>{data.contact.name || "Kontakt mangler"}</strong>
              <span>
                {data.contact.email ||
                  "Lagre e-post under Leilighetsinformasjon"}
              </span>
              <small>
                {data.portal && !data.portal.revoked
                  ? `Portal delt · gyldig til ${portalStamp(data.portal.expires_at)}`
                  : "Portalen er ikke delt"}
              </small>
            </div>
            {writable && (
              <div className="bolig-commerce-actions">
                <button
                  disabled={disabled || !data.contact.email}
                  onClick={() => openInvite(false)}
                >
                  {data.portal && !data.portal.revoked
                    ? "Forny portaltilgang"
                    : "Klargjør invitasjon"}
                </button>
                {currentUrl && data.portal && !data.portal.revoked && (
                  <>
                    <a
                      href={currentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Åpne beboerportalen ↗
                    </a>
                    <button
                      disabled={disabled}
                      onClick={() =>
                        setInvite({
                          published: true,
                          reminder: false,
                          revision: data.revision,
                        })
                      }
                    >
                      Send invitasjon på e-post
                    </button>
                    <button
                      disabled={disabled}
                      onClick={() => openInvite(true)}
                    >
                      Klargjør påminnelse
                    </button>
                  </>
                )}
                {data.portal && !data.portal.revoked && (
                  <button disabled={disabled} onClick={() => run("revoke")}>
                    Tilbakekall portaltilgang
                  </button>
                )}
              </div>
            )}
            <details open={data.portal?.revoked !== false}>
              <summary>
                Valgmuligheter · {data.portal?.offers_draft.length || 0}
              </summary>
              <p>
                Grunnpakken er inkludert. Prisen viser tilvalg inkl. mva. Lag
                komplette alternativer, og se gjennom dem før du deler en ny
                portaltilgang.
              </p>
              {(data.portal?.offers_draft || []).map((o) => (
                <article className="bolig-portal-manager-offer" key={o.id}>
                  <div>
                    <strong>{o.title}</strong>
                    <small>
                      {money(o.total_cents)} inkl. mva. · {o.goods.length}{" "}
                      varelinjer
                    </small>
                    <details>
                      <summary>Se varene</summary>
                      <ul>
                        {o.goods.map((g) => (
                          <li key={g.key}>
                            {g.room_name} · {g.name} · {g.quantity} {g.unit}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                  {writable && (
                    <button
                      disabled={disabled}
                      onClick={() => run("remove_offer", { offer_id: o.id })}
                    >
                      Fjern alternativ
                    </button>
                  )}
                </article>
              ))}
              {writable && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run("offer", {
                      title: draft.title,
                      current: draft.current,
                      choice_revision: data.choice_revision,
                      choice: part
                        ? {
                            scope_id: part.scope_id,
                            package_id: part.package.id,
                            option_ids: draft.option_ids,
                            catalog_revision: data.catalog_revision,
                            rooms_revision: data.rooms_revision,
                          }
                        : null,
                    });
                  }}
                >
                  <fieldset disabled={disabled || !data.choice_revision}>
                    <label>
                      Navn på valgmuligheten
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={draft.title}
                        onChange={(e) => update({ title: e.target.value })}
                      />
                    </label>
                    <label className="bolig-commerce-check">
                      <input
                        type="checkbox"
                        checked={draft.current}
                        onChange={(e) => update({ current: e.target.checked })}
                      />
                      Bruk boligens lagrede valg
                    </label>
                    {!draft.current && (
                      <>
                        <label>
                          Pakke som endres
                          <select
                            value={part ? draft.scope_id : ""}
                            onChange={(e) =>
                              update({
                                scope_id: e.target.value,
                                option_ids: [],
                              })
                            }
                          >
                            <option value="" disabled>Velg rom eller pakke</option>
                            {data.components.map((p) => (
                              <option key={p.scope_id} value={p.scope_id}>
                                {p.room_name} · {p.package.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <p>
                          Resten av boligen beholdes. Kryss av alle tilvalg som
                          skal med i denne pakken.
                        </p>
                        {options.map((o) => (
                          <label className="bolig-commerce-check" key={o.id}>
                            <input
                              type="checkbox"
                              checked={draft.option_ids.includes(o.id)}
                              onChange={(e) =>
                                update({
                                  option_ids: e.target.checked
                                    ? [...draft.option_ids, o.id]
                                    : draft.option_ids.filter(
                                        (x) => x !== o.id,
                                      ),
                                })
                              }
                            />
                            {o.name}
                          </label>
                        ))}
                      </>
                    )}
                    <button type="submit" disabled={!draft.current && !part}>
                      Legg til valgmulighet
                    </button>
                  </fieldset>
                </form>
              )}
            </details>
            <details
              open={(data.portal?.events || []).some(
                (e) => e.kind === "request" && e.status === "pending",
              )}
            >
              <summary>
                Innsendte valg ·{" "}
                {
                  (data.portal?.events || []).filter(
                    (e) => e.kind === "request" && e.status === "pending",
                  ).length
                }{" "}
                venter
              </summary>
              {(data.portal?.events || [])
                .filter((e) => e.kind === "request")
                .map((e) => (
                  <article key={e.id} className="bolig-portal-review">
                    <strong>
                      {e.offer.title} · {money(e.offer.total_cents)} inkl. mva.
                    </strong>
                    <small>
                      {portalStamp(e.created_at)} · {portalStatus[e.status]}
                    </small>
                    <p>{e.body}</p>
                    <details>
                      <summary>Se innsendte varer</summary>
                      <ul>
                        {e.offer.goods.map((g) => (
                          <li key={g.key}>
                            {g.name} · {g.quantity} {g.unit}
                          </li>
                        ))}
                      </ul>
                    </details>
                    {e.review_note && <p>{e.review_note}</p>}
                    {e.status === "pending" && writable && !data.portal?.direct_confirmation && (
                      <>
                        <label>
                          Tilbakemelding til beboeren
                          <textarea
                            minLength={3}
                            maxLength={2000}
                            value={draft.notes[e.id] || ""}
                            onChange={(ev) =>
                              update({
                                notes: {
                                  ...draft.notes,
                                  [e.id]: ev.target.value,
                                },
                              })
                            }
                          />
                        </label>
                        <p>
                          Bruk valget i avtalegrunnlaget før en avtale er delt
                          eller varer bestilt. Ved senere endring lager du en
                          endringsavtale i boligens avtaleområde.
                        </p>
                        <div className="bolig-commerce-actions">
                          <button
                            disabled={
                              disabled ||
                              (draft.notes[e.id] || "").trim().length < 3
                            }
                            onClick={() =>
                              run("apply", {
                                event_id: e.id,
                                note: draft.notes[e.id],
                              })
                            }
                          >
                            Bruk valget i avtalegrunnlaget
                          </button>
                          <button
                            disabled={
                              disabled ||
                              (draft.notes[e.id] || "").trim().length < 3
                            }
                            onClick={() =>
                              run("review", {
                                event_id: e.id,
                                note: draft.notes[e.id],
                              })
                            }
                          >
                            Registrer separat oppfølging
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
            </details>
            <details>
              <summary>
                Dokumentlenker · {data.portal?.documents.length || 0}
              </summary>
              <p>
                Legg bare til lenker som denne beboeren skal ha. Private
                prosjektfiler deles ikke automatisk.
              </p>
              {(data.portal?.documents || []).map((d) => (
                <article key={d.id} className="bolig-portal-manager-offer">
                  <a href={d.url} target="_blank" rel="noopener noreferrer">
                    {d.title}
                  </a>
                  {writable && (
                    <button
                      disabled={disabled}
                      onClick={() =>
                        run("remove_document", { document_id: d.id })
                      }
                    >
                      Fjern dokumentlenke
                    </button>
                  )}
                </article>
              ))}
              {writable && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run("document", {
                      title: draft.doc_title,
                      url: draft.doc_url,
                    });
                  }}
                >
                  <fieldset disabled={disabled}>
                    <label>
                      Dokumentnavn
                      <input
                        required
                        minLength={2}
                        maxLength={160}
                        value={draft.doc_title}
                        onChange={(e) => update({ doc_title: e.target.value })}
                      />
                    </label>
                    <label>
                      Dokumentlenke
                      <input
                        required
                        type="url"
                        pattern="https://.*"
                        value={draft.doc_url}
                        onChange={(e) => update({ doc_url: e.target.value })}
                      />
                    </label>
                    <button type="submit">Del dokumentlenke</button>
                  </fieldset>
                </form>
              )}
            </details>
          </div>
          <details open={messagesOnly || undefined}>
            <summary>
              Meldinger ·{" "}
              {
                (data.portal?.events || []).filter((e) =>
                  ["message", "reply"].includes(e.kind),
                ).length
              }
            </summary>
            <p>
              Meldinger lagres i portalen. Uleste meldinger og åpne oppfølginger
              vises i prosjektoversikten.{" "}
              {data.portal?.message_mail_enabled
                ? "E-post varsler om nye meldinger, uten meldingsteksten."
                : "E-postvarsling er ikke aktivert."}
            </p>
            {(() => {
              const pending = (data.portal?.events || []).filter(
                (e) =>
                  e.kind === "message" &&
                  e.sender === "resident" &&
                  !e.handled_at,
              );
              const last = pending.at(-1);
              return (
                writable &&
                last && (
                  <div className="bolig-commerce-actions">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => run("read", { through_id: last.id })}
                    >
                      Marker samtalen som lest
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => run("handled", { through_id: last.id })}
                    >
                      Marker som behandlet
                    </button>
                  </div>
                )
              );
            })()}
            {(data.portal?.events || [])
              .filter((e) => ["message", "reply"].includes(e.kind))
              .map((e) => (
                <article className="bolig-portal-review" key={e.id}>
                  <strong>
                    {e.sender === "resident" ? "Beboer" : "Prosjektleder"}
                  </strong>
                  <small>
                    {portalStamp(e.created_at)}
                    {e.sender === "resident"
                      ? e.handled_at
                        ? " · Behandlet"
                        : e.read_at
                          ? " · Lest – venter på oppfølging"
                          : " · Ulest"
                      : ""}
                  </small>
                  <p>{e.body}</p>
                </article>
              ))}
            {data.portal?.messaging_enabled === false && (
              <p>
                Meldinger er slått av for denne leiligheten. Historikk og
                oppfølginger beholdes. Bruk kontaktinformasjonen under
                Leilighetsinformasjon.
              </p>
            )}
            {writable && data.portal?.messaging_enabled !== false && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run("reply", {
                    body: draft.message,
                    through_id: (data.portal?.events || [])
                      .filter(
                        (v) => v.kind === "message" && v.sender === "resident",
                      )
                      .at(-1)?.id,
                  });
                }}
              >
                <fieldset disabled={disabled}>
                  <label>
                    Melding til beboeren
                    <textarea
                      required
                      minLength={2}
                      maxLength={2000}
                      value={draft.message}
                      onChange={(e) => update({ message: e.target.value })}
                    />
                  </label>
                  <button type="submit">Send melding i portalen</button>
                </fieldset>
              </form>
            )}
          </details>
        </>
      )}
      {invite && data && (
        <Dialog
          title={
            invite.reminder
              ? "Påminnelse til beboeren"
              : invite.renewal && !invite.published ? "Forny beboerlenke" : "Invitasjon til beboerportalen"
          }
          busy={busy || mailBusy}
          className="bolig-resident-invitation-dialog"
          onClose={() => setInvite(null)}
        >
          {!invite.published &&
            !invite.reminder &&
            invite.revision !== data.revision && (
              <p role="alert">
                Portalgrunnlaget er endret. Lukk og klargjør invitasjonen på
                nytt.
              </p>
            )}
          {error && <p role="alert">{error}</p>}
          <dl className="bolig-invitation-facts">
            <div><dt>Bolig</dt><dd>{[unit.number, unit.address].filter(Boolean).join(" · ")}</dd></div>
            <div><dt>Mottaker</dt><dd><strong>{data.contact.name}</strong><br/>{data.contact.email}</dd></div>
            {!invite.reminder && (invite.published ? data.portal?.expires_at : data.new_link_expires_at) &&
              <div><dt>Gyldig til</dt><dd>{portalStamp(invite.published ? data.portal.expires_at : data.new_link_expires_at)}</dd></div>}
          </dl>
          {!invite.published && !invite.reminder && Object.hasOwn(data, "link_handover_date") && (
            <p className="bolig-invitation-note">
              {data.link_handover_date
                ? "Lenken gjelder minst ut den sjuende dagen etter overtakelse."
                : "Boligen har ingen overtakelsesdato. Den nye lenken gjelder i minst 90 dager."}
              {" Lenken er gyldig gjennom bestillingsfristen."}
            </p>
          )}
          {!invite.published && <p className="bolig-invitation-note">
            {invite.reminder
              ? "Send påminnelsen på e-post her, eller kopier teksten."
              : invite.renewal
                ? "Den gamle lenken slutter å virke når du oppretter den nye. Du sender den nye lenken i neste steg."
                : "Kontroller mottaker og valgmuligheter. Du sender lenken i neste steg."}
          </p>}
          {!invite.reminder && inviteOffers.length > 0 && <details className="bolig-invitation-details">
            <summary>Se grunnpakke og tilvalg · {inviteOffers.length} valg</summary>
            {includedOffers.length > 0 && <section>
              <h3>Inkludert i grunnpakken</h3>
              <ul>{includedOffers.map(o => <li key={o.id}>{o.title}</li>)}</ul>
            </section>}
            {otherOffers.length > 0 && <section>
              <h3>{inviteBase ? "Tilvalg" : "Pakkeløsninger"}</h3>
              <ul>{otherOffers.map(o => <li key={o.id}><span>{o.title}</span><strong>{money(o.total_cents)} inkl. mva.</strong></li>)}</ul>
            </section>}
          </details>}
          {!invite.published && (
            <>
              {!invite.reminder && <details className="bolig-invitation-details">
                <summary>Valgmåte</summary>
                <label>Hvordan skal beboeren velge?
                <select value={invite.combine_base_id || ''} onChange={e=>{setReviewed(false);setInvite({...invite,combine_base_id:e.target.value});}}>
                  <option value="">Ett ferdig pakkealternativ</option>
                  {(data.portal?.offers_draft||[]).filter(o=>Number(o.total_cents)===0).map(o=><option key={o.id} value={o.id}>Kombiner tilvalg – grunnpakke: {o.title}</option>)}
                </select>
                <small>Ved kombinering beholdes grunnpakken. Beboeren kan kombinere de delte tilvalgspakkene. Legg nødvendig montering i samme tilvalgspakke. Uforenlige erstatninger sperres automatisk.</small>
              </label>
              </details>}
              <details className="bolig-invitation-details" open={invite.reminder || undefined}>
                <summary>Forhåndsvis invitasjonstekst</summary>
              <label>
                Forhåndsvisning
                <textarea
                  readOnly
                  rows={12}
                  value={invitationText(
                    data.contact,
                    unit,
                    link,
                    invite.reminder,
                  )}
                />
              </label>
              </details>
              <div className="bolig-invitation-actions">
              {!invite.reminder && (
                <label className="bolig-commerce-check">
                  <input
                    type="checkbox"
                    checked={reviewed}
                    onChange={(e) => setReviewed(e.target.checked)}
                  />
                  Jeg har kontrollert mottaker, innhold og valgmuligheter.
                </label>
              )}
              {invite.reminder ? (
                <button
                  disabled={disabled || !currentUrl}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        invitationText(data.contact, unit, link, true),
                      );
                      setNotice(
                        "Påminnelsen er kopiert. Ingen e-post er sendt.",
                      );
                      setInvite(null);
                    } catch {
                      setError(
                        "Kunne ikke kopiere. Marker og kopier teksten i forhåndsvisningen.",
                      );
                    }
                  }}
                >
                  Kopier påminnelsen
                </button>
              ) : (
                <button
                  disabled={
                    !reviewed || disabled || invite.revision !== data.revision
                  }
                  onClick={() =>
                    run("publish", {
                      token: invite.token,
                      combine_base_id: invite.combine_base_id || null,
                      reviewed: true,
                      revision: invite.revision,
                    })
                  }
                >
                  {invite.renewal ? "Opprett ny lenke" : "Lag portaltilgang"}
                </button>
              )}
              </div>
            </>
          )}
          {(invite.reminder || invite.published) &&
            (!currentUrl || data.portal?.revoked) && (
              <p>
                Portallenken er endret eller trukket tilbake. Lukk vinduet og
                klargjør en ny invitasjon.
              </p>
            )}
          {writable &&
            (invite.reminder || invite.published) &&
            currentUrl &&
            data.portal &&
            !data.portal.revoked && (
              <ResidentInvitation
                key={`${scope}:${data.portal.id}:${invite.reminder ? "reminder" : "portal"}`}
                context={context}
                root={root}
                unit={unit}
                targetId={data.portal.id}
                kind={invite.reminder ? "reminder" : "portal"}
                basis={data.portal.menu_version}
                link={currentUrl}
                disabled={busy || loading || !!draft.pending}
                onBusy={setMailBusy}
                onSent={() =>
                  setNotice("E-posttjenesten har bekreftet sendingen.")
                }
              />
            )}
        </Dialog>
      )}
      {currentUrl && data?.portal && !data.portal.revoked && (
        <details>
          <summary>Invitasjonstekst og personlig lenke</summary>
          <label>
            Personlig portallenke
            <input readOnly value={currentUrl} />
          </label>
          <label>
            Invitasjonstekst
            <textarea
              readOnly
              rows={10}
              value={invitationText(data.contact, unit, currentUrl)}
            />
          </label>
          <button
            disabled={disabled}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  invitationText(data.contact, unit, currentUrl),
                );
                setNotice("Invitasjonen er kopiert. Ingen e-post er sendt.");
              } catch {
                setError("Marker og kopier invitasjonsteksten.");
              }
            }}
          >
            Kopier invitasjon
          </button>
        </details>
      )}
    </section>
  );
}
