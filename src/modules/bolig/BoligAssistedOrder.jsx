import React, {useEffect, useRef, useState} from "react";
import Dialog from "./BoligEditorDialog.jsx";
import ResidentFrame from "./BoligResidentFrame.jsx";
import ChoiceCards, {PortalGoods, PortalPrices} from "./BoligPortalChoiceCards.jsx";
import SharedChoices, {useBoligSharedChoices} from "./BoligSharedChoices.jsx";
import {combinedPortalChoice} from "./boligPortalChoices.js";
import {agreementMoney as money} from "./boligCommerceCore.js";
import {collaborationRpc} from "./boligCollaborationClient.js";
import {readBoligImage} from "./boligImages.js";
import Lookup from "./BoligCatalogLookup.jsx";
import {newShopLine, shopPayload, shopPhoto} from "./boligShopCore.js";
import {MAX_EXPO_SUBSECTION_LENGTH} from "./boligExpoSections.js";
import {signedCents} from "./boligCustomizationClient.js";
import {quantity as formatQuantity} from "./boligDeliveryClient.js";
import BoligAssistedHelp from "./BoligAssistedHelp.jsx";
import "./boligCollaboration.css";

const initialDraft = {offer_ids: [], offer_id: "", name: "", staff_name: "", confirmed: false};

export default function BoligAssistedOrder({context, root, unit, onClose, onConfirmed, initialProductRequest = null}) {
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState(initialDraft);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(null);
  const [priceEdit, setPriceEdit] = useState(null);
  const [shopLine, setShopLine] = useState(null);
  const [shopSection, setShopSection] = useState("");
  const [newSubsection, setNewSubsection] = useState(null);
  const [parentSection, setParentSection] = useState("");
  const [shopLookup, setShopLookup] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [guidedChoice, setGuidedChoice] = useState(false);
  const [shopAttempt, setShopAttempt] = useState(null);
  const [shopNotice, setShopNotice] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const live = useRef(false);
  const sending = useRef(false);
  const version = useRef(null);
  const reviewHeading = useRef(null);
  const portal = data?.portal;
  const readOnly = data?.read_only === true;
  const showTileDiscount = portal?.identity?.company === "Tore Orvei AS"
    && portal.identity.project === "Aamodthagen boligsameie";
  const shared = useBoligSharedChoices(portal, setDraft, setReview);
  const refreshPortal = useRef(null);
  const unitLabel = [unit.number, unit.address].filter(Boolean).join(" · ");

  async function send(action, payload = {}) {
    if (readOnly && action !== "get") throw Error("Bestillingshjelpen er skrivebeskyttet i supportmodus.");
    const next = await collaborationRpc("bolig_assisted_resident_order", {
      p_company_id: context.company_id, p_root_id: root.id, p_unit_id: unit.id,
      p_action: action, p_payload: payload,
    }, context.user_id);
    if (next.company_id !== context.company_id || next.root_id !== root.id || next.unit_id !== unit.id) {
      throw Object.assign(Error("Firma eller boligtilgang er endret."), {code: "42501"});
    }
    const view = next.portal;
    const goods = [
      ...view.offers.flatMap(offer => offer.goods),
      ...(view.confirmation?.snapshot.goods ?? []),
    ];
    const urls = [...new Set(goods.map(row => row.image_url).filter(Boolean))];
    const resolved = new Map(await Promise.all(urls.map(async url =>
      [url, await readBoligImage(url).catch(() => url)]
    )));
    const withImages = rows => rows.map(row => ({...row, image_url: resolved.get(row.image_url) ?? row.image_url}));
    return {...next, portal: {
      ...view,
      offers: view.offers.map(offer => ({...offer, goods: withImages(offer.goods)})),
      confirmation: view.confirmation ? {...view.confirmation, snapshot: {
        ...view.confirmation.snapshot, goods: withImages(view.confirmation.snapshot.goods),
      }} : null,
    }};
  }

  useEffect(() => {
    live.current = true;
    let request = 0;
    async function refresh() {
      if (sending.current || document.visibilityState === "hidden") return;
      const ticket = ++request;
      try {
        const next = await send("get");
        if (!live.current || ticket !== request || sending.current) return;
        const nextPortal = next.portal;
        const nextVersion = [nextPortal.menu_version, nextPortal.changes_revision].join("/");
        if (version.current !== nextVersion) {
          const prior = nextPortal.choice_locked ? null : nextPortal.confirmation;
          const ids = prior?.snapshot.selected_offer_ids ?? [];
          if (!nextPortal.choice_draft || version.current === null) {
            setDraft({...initialDraft, name: prior?.accepted_name ?? "", offer_ids: ids, offer_id: ids[0] ?? ""});
          }
          setReview(false);
          setPriceEdit(null);
          version.current = nextVersion;
        }
        setData(next);
        setError("");
      } catch (err) {
        if (!live.current || ticket !== request) return;
        setData(null);
        setError(err.message);
      }
    }
    refreshPortal.current = refresh;
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 20000);
    return () => {
      live.current = false;
      refreshPortal.current = null;
      ++request;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [context.company_id, context.user_id, root.id, unit.id]);

  useEffect(() => {
    if (!review) return;
    reviewHeading.current?.focus();
  }, [review]);

  const selected = portal?.combine_base_id ? combinedPortalChoice(portal, draft.offer_ids)
    : portal?.offers.find(offer => offer.id === draft.offer_id);
  const closed = portal?.choices_closed || (portal?.choice_deadline_at && Date.now() >= Date.parse(portal.choice_deadline_at));
  const confirmReady = !shared.remoteChanged && !!selected && !selected.conflict && !!portal && !portal.choice_locked && !closed &&
    draft.confirmed && draft.name.trim().length >= 2 && !!(data.employee_name || draft.staff_name.trim().length >= 2);

  const yachtOffers = portal?.combine_base_id ? portal.offers.filter(offer =>
    offer.title.startsWith("FlisLab Yacht ") && offer.price_details?.length === 1 &&
    ["grunn-10", "grunn-11"].includes(offer.price_details[0].replace_key) &&
    offer.goods.some(good => good.section_name === "Expo / Fliser")
  ) : [];
  const baseGoods = portal?.offers.find(offer => offer.id === portal.combine_base_id)?.goods ?? [];
  const baseGoodKeys = new Set(baseGoods.map(good => good.key));

  async function saveChoiceDraft() {
    if (sending.current || shared.remoteChanged) return;
    sending.current = true;
    setBusy(true);
    setError("");
    setShopNotice("");
    try {
      const next = await send("save_choice_draft", {...shared.payload(draft), request_id: crypto.randomUUID()});
      if (!live.current) return;
      shared.accept(next.portal.choice_draft, next.portal.menu_version);
      setData(next);
      setShopNotice("Valgene er lagret på boligen. Beboeren kan fortsette med samme lenke.");
    } catch (err) {
      if (!live.current) return;
      setError(err.message);
      if (err.code === "42501") setData(null);
    } finally {
      sending.current = false;
      if (live.current) setBusy(false);
    }
  }

  async function saveYachtPrice() {
    if (readOnly || sending.current || !priceEdit?.offerId) return;
    let netCents;
    try {
      netCents = signedCents(priceEdit.amount);
      if (netCents < 0) throw Error("Skriv inn et pristillegg på 0 kr eller mer.");
    } catch (err) {
      setError(err.message);
      return;
    }
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await send("yacht_price", {
        offer_id: priceEdit.offerId, net_cents: netCents,
        menu_version: portal.menu_version, changes_revision: portal.changes_revision,
      });
      if (!live.current) return;
      version.current = [next.portal.menu_version, next.portal.changes_revision].join("/");
      setData(next);
      setDraft(current => ({...current, confirmed: false}));
      setReview(false);
      setPriceEdit(null);
    } catch (err) {
      if (!live.current) return;
      setError(err.message);
      if (err.code === "42501") setData(null);
    } finally {
      sending.current = false;
      if (live.current) setBusy(false);
    }
  }

  const shopSections = data?.shop_choice_sections ?? (data?.shop_choice_enabled ? ["Expo", ...new Set(portal.offers
    .filter(offer => offer.id !== portal.combine_base_id)
    .flatMap(offer => offer.goods.map(good => good.section_name))
    .filter(section => section?.startsWith("Expo / ")))].sort((a, b) => a.localeCompare(b, "nb")) : []);
  const canAddShopChoice = !!portal && !portal.choice_locked && !closed && shopSections.length > 0;

  const parentSections = [...new Set(shopSections.map(section => section.split(" / ")[0]))]
    .filter(section => section && section !== "Øvrige tilvalg");

  async function chooseShopPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || photoBusy) return;
    const key = shopLine.key;
    setPhotoBusy(true);
    setPhotoError("");
    try {
      const image_url = await shopPhoto(file);
      if (live.current) setShopLine(current => current?.key === key ? {...current, image_url} : current);
    } catch (err) {
      if (live.current) setPhotoError(err.message);
    } finally {
      if (live.current) setPhotoBusy(false);
    }
  }

  async function saveShopChoice(event) {
    event.preventDefault();
    if (readOnly || sending.current || photoBusy || !shopLine || (guidedChoice && shopLookup)) return;
    setError("");
    let attempt = shopAttempt;
    if (!attempt) {
      try {
        let section = shopSection;
        if (newSubsection !== null) {
          const name = newSubsection.trim().replace(/\s+/g, " ");
          if (name.length < 2 || name.includes("/")) throw Error("Gi det nye underavsnittet et navn uten skråstrek.");
          if (!parentSections.includes(parentSection)) throw Error("Velg hovedavsnitt.");
          const candidate = parentSection + " / " + name;
          section = shopSections.find(existing => existing.toLocaleLowerCase("nb") === candidate.toLocaleLowerCase("nb")) || candidate;
        }
        if (!section) throw Error("Velg et tilvalgsavsnitt.");
        const line = shopPayload({title: shopLine.name, lines: [shopLine]}).lines[0];
        attempt = {...line, section_name: section, new_shop_subsection: newSubsection !== null, request_id: crypto.randomUUID(),
          menu_version: portal.menu_version, changes_revision: portal.changes_revision};
      } catch (err) {
        setError(err.message);
        return;
      }
    }
    sending.current = true;
    setBusy(true);
    setShopAttempt(attempt);
    try {
      const next = await send("add_shop_choice", attempt);
      if (!live.current) return;
      version.current = [next.portal.menu_version, next.portal.changes_revision].join("/");
      setData(next);
      setDraft(current => ({...current, confirmed: false}));
      setShopLine(null);
      setShopLookup(false);
      setProductSearch("");
      setGuidedChoice(false);
      setShopAttempt(null);
      setShopNotice(`${attempt.name} er tilgjengelig under ${attempt.section_name} for bolig ${unit.number}. Beboeren kan velge varen i portalen.`);
    } catch (err) {
      if (!live.current) return;
      setError(err.message);
      if (err.code) setShopAttempt(null);
      if (err.code === "42501") setData(null);
    } finally {
      sending.current = false;
      if (live.current) setBusy(false);
    }
  }

  async function confirm() {
    if (sending.current || !portal || (!pending && !confirmReady)) return;
    sending.current = true;
    setBusy(true);
    setError("");
    const attempt = pending ?? {
      request_id: crypto.randomUUID(), menu_version: portal.menu_version, changes_revision: portal.changes_revision,
      ...(shared.enabled ? {draft_revision: shared.revision} : {}),
      ...(portal.combine_base_id ? {offer_ids: draft.offer_ids} : {offer_id: draft.offer_id}),
      confirmed: true, resident_consented: true, name: draft.name, staff_name: draft.staff_name,
    };
    setPending(attempt);
    try {
      const next = await send("confirm", attempt);
      if (!live.current) return;
      setData(next);
      setPending(null);
      setReview(false);
      setDraft(initialDraft);
      onConfirmed?.();
    } catch (err) {
      if (!live.current) return;
      setError(err.message);
      if (err.code) setPending(null);
      if (err.code === "42501") setData(null);
    } finally {
      sending.current = false;
      if (live.current) setBusy(false);
    }
  }

  const yachtNotice = yachtOffers.length > 0
    ? "Yacht: Hvis beboeren velger «Utvidelse av bad», eller badet er større enn standard, må du justere pristillegget før bestillingen bekreftes."
    : undefined;

  function renderYachtAction(offer) {
    if (!yachtOffers.some(item => item.id === offer.id)) return null;
    const tiles = offer.goods.filter(good => !baseGoodKeys.has(good.key)
      && good.section_name === "Expo / Fliser" && /^m[²2]$/i.test(good.unit?.trim()));
    const area = tiles.length === 1 ? Number(tiles[0].quantity) : 0;
    return <div className="bolig-choice-offer-action">
      {Number.isFinite(area) && area > 0 && <p><strong>Mengde i prisgrunnlaget:</strong> {formatQuantity(area)} m²</p>}
      {!readOnly && priceEdit?.offerId === offer.id ? <form onSubmit={event => {
          event.preventDefault();
          saveYachtPrice();
        }}>
          <p>Beregn for boligens faktiske flisareal. Skriv inn ferdig pristillegg etter fratrekk for grunnpakken.</p>
          <label>Nytt pristillegg for boligen (kr inkl. mva.)
            <input required inputMode="decimal" value={priceEdit.amount} disabled={busy}
              onChange={event => setPriceEdit({...priceEdit, amount: event.target.value})}/>
          </label>
          <button type="button" disabled={busy} onClick={() => setPriceEdit(null)}>Avbryt</button>
          <button type="submit" disabled={busy}>Lagre for denne boligen</button>
        </form> : <button type="button"
          aria-label={`Juster pristillegg for ${offer.title}`}
          disabled={readOnly || busy || !!shopLine || !!priceEdit || shared.remoteChanged}
          onClick={() => setPriceEdit({offerId: offer.id, amount: String(offer.total_cents / 100).replace(".", ",")})}>
          Juster pristillegg for boligen
        </button>}
    </div>;
  }

  function openShopChoice(request = null) {
    const query = request?.manual ? "" : request?.product || "";
    setShopLine(newShopLine(request?.manual));
    setShopSection("");
    setNewSubsection(null);
    setShopNotice("");
    setPhotoError("");
    setProductSearch(query);
    setGuidedChoice(Boolean(request));
    setShopLookup(Boolean(query));
    if (request) setReview(false);
  }

  const startGuidedChoice = (request) => {
    if (busy || priceEdit || shopLine || shopAttempt || shared.remoteChanged) return "Gjør ferdig eller avbryt det du holder på med før du begynner på et nytt tilvalg.";
    if (readOnly || !canAddShopChoice) return "Denne boligen er ikke åpen for nye tilvalg med din tilgang.";
    openShopChoice(request);
    if (request.manual) return "Den manuelle varelinjen er klar for gjennomgang. Velg avsnitt og kontroller antall, varenummer og beboerpris før eventuell publisering.";
    return "Velg et katalogtreff under Ny vare for denne boligen. Der kan du velge et eksisterende Expo-avsnitt eller lage et nytt underavsnitt.";
  };

  const initialRequestOpened = useRef(false);
  useEffect(() => {
    if (initialProductRequest && !initialRequestOpened.current && !shopLine && !readOnly && canAddShopChoice && !busy) {
      initialRequestOpened.current = true;
      openShopChoice(initialProductRequest);
    }
  }, [initialProductRequest, canAddShopChoice, readOnly, busy, shopLine]);

  const close = () => {if (!sending.current) onClose();};
  const addShopChoiceButton = <button className="bolig-assisted-tool" type="button"
    disabled={readOnly || busy || !!priceEdit} onClick={() => openShopChoice()}>Legg til vare for denne boligen</button>;

  return <Dialog help={false} title="Hjelp beboeren med bestilling" busy={busy} onClose={close} className="bolig-collaboration-dialog">
    {portal && <BoligAssistedHelp userId={context.user_id} readOnly={readOnly} onProductQuestion={startGuidedChoice}/>}
    <ResidentFrame title="Beboerens valg – bestillingshjelp" onEscape={close}>
    <main className="bolig-resident-page bolig-portal-page bolig-assisted-page"><div className="bolig-resident-card">
      <h2>Bolig {unitLabel}</h2>
      {error && <p className="bolig-choice-alert" role="alert"><strong>Kontroller før du fortsetter</strong>{error}</p>}
      {shopNotice && <p role="status">{shopNotice}</p>}
      {!portal && !error && <p role="status">Henter beboerens valg …</p>}
      {portal?.confirmation && <section aria-label="Bekreftet bestilling">
        <h3>Bekreftet bestilling · utgave {portal.confirmation.version}</h3>
        <p>{portal.confirmation.accepted_name} · {money(portal.confirmation.snapshot.total_cents)} inkl. mva.</p>
        {portal.confirmation.snapshot.assisted_confirmation && <p>Registrert av {portal.confirmation.snapshot.assisted_confirmation.staff_name}. Beboeren bekreftet samtykke.</p>}
        {portal.choice_locked && <p>Bestillingen er låst. Prosjektleder kan åpne boligen for endringer.</p>}
      </section>}
      {portal && readOnly && <>
        <p className="bolig-portal-info">Skrivebeskyttet visning i supportmodus. For å legge til varer eller justere priser må du logge inn med prosjekttilgang.</p>
        {canAddShopChoice && addShopChoiceButton}
        <ChoiceCards showMeetingGuidance={false} data={portal} draft={draft} disabled onChange={() => {}}
          expoTilesNotice={yachtNotice} renderOfferAction={renderYachtAction}/>
      </>}
      {portal && !readOnly && !portal.choice_locked && closed && <p>Bestillingsfristen er utløpt. Prosjektleder kan åpne boligen for endringer.</p>}
      {portal && !readOnly && !portal.choice_locked && !closed && <>
        {!portal.offers.length && <p>Prosjektleder har ikke publisert valgene for boligen ennå.</p>}
        {review && selected && !shared.remoteChanged ? <section className="bolig-portal-info">
          <h3 ref={reviewHeading} tabIndex={-1}>Kontroller sammen med beboeren</h3>
          <PortalGoods goods={selected.goods}/><PortalPrices items={selected.price_details}/>
          <p className="bolig-choice-total">Samlet pristillegg {money(selected.total_cents)} inkl. mva.</p>
          <form onSubmit={event => {event.preventDefault(); confirm();}}>
            {data.employee_name ? <p>Registreres av {data.employee_name}</p> : <label>Ditt fulle navn<input value={draft.staff_name} minLength={2} maxLength={120}
              disabled={busy || !!pending} onChange={event => setDraft({...draft, staff_name: event.target.value, confirmed: false})}/></label>}
            <label>Beboerens fulle navn<input value={draft.name} minLength={2} maxLength={120}
              disabled={busy || !!pending} onChange={event => setDraft({...draft, name: event.target.value, confirmed: false})}/></label>
            <label className="bolig-resident-confirm"><input type="checkbox" checked={draft.confirmed} disabled={busy || !!pending}
              onChange={event => setDraft({...draft, confirmed: event.target.checked})}/>
              <span>Jeg er beboeren. Jeg har kontrollert varer og pris, og samtykker til at den ansatte bekrefter bestillingen på mine vegne.</span>
            </label>
            <button type="button" disabled={busy || !!pending} onClick={() => {setReview(false); setDraft({...draft, confirmed: false});}}>Tilbake til valg</button>
            <button type="submit" disabled={busy || (!pending && !confirmReady)}>{pending && !busy ? "Prøv å bekrefte igjen" : "Bekreft på vegne av beboeren"}</button>
          </form>
        </section> : <>
          {canAddShopChoice && (shopLine ? <form className="bolig-portal-info" onSubmit={saveShopChoice}>
            <h3>Ny vare for bolig {unit.number}</h3>
            {guidedChoice && <p>{shopLookup ? "Hvilken vare vil du bruke? Velg fra katalogtreffene." :
              "Vil du bruke et eksisterende avsnitt under Expo eller opprette et nytt underavsnitt? Kontroller deretter pris og antall."}</p>}
            <fieldset disabled={busy || photoBusy || !!shopAttempt}>
              <legend>Beboeren kan velge varen på sin eksisterende beboerlenke.</legend>
              {(!guidedChoice || !shopLookup) && (newSubsection === null ? <label>Tilvalgsavsnitt<select required value={shopSection} onChange={event => setShopSection(event.target.value)}>
                <option value="">Velg avsnitt</option>
                {shopSections.map(section => <option key={section} value={section}>{section}</option>)}
              </select></label> : <>
                <label>Hovedavsnitt<select required value={parentSection} onChange={event => setParentSection(event.target.value)}>
                  {parentSections.map(section => <option key={section} value={section}>{section}</option>)}
                </select></label>
                <label>Navn på nytt underavsnitt
                  <input required minLength={2} maxLength={MAX_EXPO_SUBSECTION_LENGTH} value={newSubsection}
                    onChange={event => setNewSubsection(event.target.value)} placeholder="F.eks. Knagger og tilbehør"/>
                  <small>Underavsnittet vises på denne boligen når du publiserer varen.</small>
                </label>
              </>)}
              {(!guidedChoice || !shopLookup) && parentSections.length > 0 && <button type="button" onClick={() => {
                if (newSubsection === null) {
                  const selectedParent = shopSection.split(" / ")[0];
                  setParentSection(parentSections.includes(selectedParent) ? selectedParent
                    : parentSections.includes("Expo") ? "Expo" : parentSections[0]);
                }
                setNewSubsection(newSubsection === null ? "" : null);
              }}>{newSubsection === null ? "Nytt underavsnitt" : "Velg et eksisterende avsnitt"}</button>}
              {(!guidedChoice || !shopLookup) && <button type="button" onClick={() => setShopLookup(open => !open)}>{shopLookup ? "Skjul varesøk" : "Finn vare i din katalog"}</button>}
              {shopLookup && <Lookup context={{...context, collaboration_root: root.id}} initialQuery={productSearch} onUse={item => {
                setShopLine(newShopLine(item));
                setShopLookup(false);
              }}/>}
              {[
                ["name", "Varenavn", "text", true], ["sku", "Varenummer (valgfritt)", "text"],
                ["quantity", "Antall", "decimal", true], ["unit", "Enhet", "text", true],
                ["price", "Beboerpris per enhet (kr inkl. mva.)", "decimal", true],
                ["installation", "Montering for hele varen (kr inkl. mva.)", "decimal"],
              ].map(([field, label, inputMode, required]) => <React.Fragment key={field}>
                {field === "price" && showTileDiscount && <p id="aamodthagen-flisrabatt">
                  <strong>Aamodthagen · flisrabatt</strong><br/>
                  Gi beboeren 10 % rabatt på veiledende flispris. Legg inn ferdig beboerpris inkl. mva. etter rabatt.
                  Rabatten gjelder flisvaren. Montering prises separat.
                </p>}
                <label>{label}
                  <input value={shopLine[field]} inputMode={inputMode} required={required}
                    aria-describedby={field === "price" && showTileDiscount ? "aamodthagen-flisrabatt" : undefined}
                    onChange={event => setShopLine(current => ({...current, [field]: event.target.value}))}/>
                </label>
              </React.Fragment>)}
              <label>Last opp varebilde (valgfritt)
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseShopPhoto}/>
              </label>
              {photoBusy && <p role="status">Klargjør bildet …</p>}
              {photoError && <p className="bolig-choice-alert" role="alert"><strong>Bildet kunne ikke legges til</strong>{photoError}</p>}
              {shopLine.image_url && <div className="bolig-shop-photo">
                <img src={shopLine.image_url} alt="Forhåndsvisning av varebildet"/>
                <button type="button" onClick={() => {setPhotoError(""); setShopLine(current => ({...current, image_url: ""}));}}>Fjern bilde</button>
              </div>}
            </fieldset>
            <button type="button" disabled={busy || photoBusy || !!shopAttempt} onClick={() => {setShopLine(null); setShopLookup(false); setProductSearch(""); setGuidedChoice(false); setError("");}}>Avbryt</button>
            <button type="submit" disabled={busy || photoBusy || (guidedChoice && shopLookup)}>{shopAttempt ? "Kontroller samme lagring igjen" : guidedChoice ? "OK, utfør – publiser som tilvalg" : "Publiser som tilvalg"}</button>
          </form> : addShopChoiceButton)}
          <ChoiceCards showMeetingGuidance={false} data={portal} draft={draft} disabled={busy || shared.remoteChanged} onChange={choice => {
            shared.markEdited();
            setDraft({...draft, ...choice, confirmed: false});
          }} expoTilesNotice={yachtNotice}
          renderOfferAction={renderYachtAction}/>
          <SharedChoices shared={shared} disabled={busy || !!priceEdit || !!shopLine} closed={closed}
            onSave={saveChoiceDraft} onRefresh={() => refreshPortal.current?.()}/>
          {selected?.conflict && <p className="bolig-choice-alert" role="alert"><strong>Bestillingen kan ikke bekreftes ennå</strong>{selected.conflict}</p>}
          {selected && !selected.conflict && <p className="bolig-choice-total">Samlet pristillegg {money(selected.total_cents)} inkl. mva.</p>}
          {selected && !selected.conflict && !shared.remoteChanged && <button type="button" disabled={busy || !!priceEdit || !!shopLine} onClick={() => setReview(true)}>Se over valget</button>}
        </>}
      </>}
    </div></main>
    </ResidentFrame>
  </Dialog>;
}
