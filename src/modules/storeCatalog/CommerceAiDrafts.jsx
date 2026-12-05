import {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import {stocktakeRpc} from '../stocktake/stocktakeClient.js';
import OrderCatalogLookup from './OrderCatalogLookup.jsx';
import {formatOrderQuantity, parseOrderQuantity, sumOrderQuantities} from './orderQuantity.mjs';
import {getProCatalogOrderContext} from './proCatalogOrderClient.js';

function useDraftConfirmation(scope, draft) {
  const latest = useRef(draft);
  const pending = useRef(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  useLayoutEffect(() => {latest.current = draft;});
  useLayoutEffect(() => () => pending.current?.abort(), []);

  async function confirm(verify, apply) {
    if (pending.current) return false;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError('');
    try {
      const context = await getCompanyAiContext(request.signal);
      if (request.signal.aborted) return false;
      if (context?.can_use !== true || context.company_id !== scope.companyId || context.user_id !== scope.userId ||
          scope.companyId !== latest.current.companyId || scope.userId !== latest.current.userId) {
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      await verify();
      if (request.signal.aborted) return false;
      return apply(latest.current);
    } catch (cause) {
      if (!request.signal.aborted) setError(cause.message);
      return false;
    } finally {
      if (!request.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return {latest,confirm,busy,error,setError};
}

export function CatalogAiDraft({scope,draft}) {
  const [open,setOpen] = useState(false);
  const [item,setItem] = useState(null);
  const [quantity,setQuantity] = useState('1');
  const [proposal,setProposal] = useState(null);
  const [applied,setApplied] = useState(false);
  const {latest,confirm,busy,error,setError} = useDraftConfirmation(scope,draft);
  const requested = parseOrderQuantity(quantity);
  const existing = item && draft.items.find(row => row.id === item.id);
  const existingQuantity = existing ? parseOrderQuantity(existing.quantity) : 0;
  const total = requested === null || existingQuantity === null ? null : sumOrderQuantities(existingQuantity,requested);

  async function apply() {
    const done = await confirm(async () => {
      const active = await getProCatalogOrderContext();
      if (active?.company_id !== scope.companyId || active.user_id !== scope.userId) {
        throw Error('Varebestilling er ikke tilgjengelig for aktiv bruker og firma.');
      }
    }, current => {
      if (current.basis !== proposal.basis || !current.onApply(proposal.item,proposal.quantity)) {
        throw Error('Bestillingskladden er endret eller sperret. Kontroller varen og antallet på nytt.');
      }
      return true;
    });
    if (done) setApplied(true);
  }

  function reset() {
    setItem(null);
    setQuantity('1');
    setProposal(null);
    setApplied(false);
    setError('');
  }

  if (!open) return <button type="button" className="secondary" onClick={() => setOpen(true)}>Finn vare til bestillingskladden</button>;
  return <section aria-label="Vareforslag til bestillingskladden">
    {proposal ? <>
      <strong>{proposal.item.description}</strong>
      <p>{proposal.item.supplier_name} · varenr. {proposal.item.supplier_product_number || 'Ikke oppgitt'}</p>
      <p>Legg til {formatOrderQuantity(proposal.quantity)}. Samlet antall i kladden blir {formatOrderQuantity(proposal.total)}.</p>
      {applied ? <>
        <p role="status">Varen ligger i bestillingskladden.</p>
        <button type="button" className="secondary" onClick={reset}>Finn en ny vare</button>
      </> : <>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger forslaget</button>
        <button type="button" disabled={busy} onClick={apply}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
      </>}
    </> : item ? <>
      <p>{item.description} · {item.supplier_name} · varenr. {item.supplier_product_number || 'Ikke oppgitt'}</p>
      <label>Hvor mange skal legges til?
        <input inputMode="decimal" value={quantity} onChange={event => setQuantity(event.target.value)}/>
      </label>
      {existingQuantity===null&&<p>Rett det eksisterende antallet i bestillingskladden først.</p>}
      {total!==null&&total>99999&&<p>Samlet antall kan være høyst 99 999.</p>}
      <button type="button" className="secondary" onClick={reset}>Velg en annen vare</button>
      <button type="button" disabled={total===null||total>99999} onClick={() => {
        setProposal({item,quantity:requested,total,basis:latest.current.basis});
      }}>Se over varelinjen</button>
    </> : <OrderCatalogLookup internal={draft.internal} onUse={result => setItem(result)}/>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}

export function StocktakeNoteAiDraft({scope,draft}) {
  const [open,setOpen] = useState(false);
  const [counted,setCounted] = useState('');
  const [next,setNext] = useState('');
  const [proposal,setProposal] = useState(null);
  const [applied,setApplied] = useState(false);
  const {confirm,busy,error,setError} = useDraftConfirmation(scope,draft);
  const addition = [
    counted.trim() && `Telt: ${counted.trim()}`,
    next.trim() && `Fortsett ved: ${next.trim()}`,
  ].filter(Boolean).join('\n');
  const note = [draft.note,addition].filter(Boolean).join('\n\n');

  async function apply() {
    const done = await confirm(async () => {
      const result = await stocktakeRpc('stocktake_area_get',{
        p_company_id:scope.companyId, p_id:proposal.sessionId, p_area_id:proposal.areaId, p_offset:0,
      });
      const area = result?.areas?.find(area => area.id === proposal.areaId);
      if (result?.session?.company_id !== scope.companyId || result.session.id !== proposal.sessionId ||
          result.session.closed || area?.owner_id !== scope.userId || area?.status !== 'counting' ||
          area.revision !== proposal.revision) {
        throw Error('Området er endret eller overtatt. Hent tellingen på nytt.');
      }
    }, current => {
      if (current.basis !== proposal.basis || !current.onApply(proposal.note,proposal.basis)) {
        throw Error('Området eller merknadskladden er endret. Se over et nytt forslag.');
      }
      return true;
    });
    if (done) setApplied(true);
  }

  if (!open) return <button type="button" className="secondary" onClick={() => setOpen(true)}>Klargjør stoppmerknad</button>;
  return <section aria-label="Stoppmerknad i varetellingen">
    {proposal ? <>
      <strong>{proposal.areaName}</strong>
      <p style={{whiteSpace:'pre-wrap'}}>{proposal.note}</p>
      {applied ? <p role="status">Merknaden ligger i området. Velg vanlig pause eller ferdigstilling i skjemaet når du er klar.</p> : <>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger forslaget</button>
        <button type="button" disabled={busy} onClick={apply}>{busy?'Kontrollerer området …':'OK, utfør'}</button>
      </>}
    </> : <>
      <label>Hva er ferdig telt?
        <textarea maxLength={500} value={counted} onChange={event => setCounted(event.target.value)}/>
      </label>
      <label>Hvor skal neste teller fortsette?
        <textarea maxLength={500} value={next} onChange={event => setNext(event.target.value)}/>
      </label>
      {note.length>1000&&<p>Merknaden kan ha høyst 1 000 tegn. Forkort teksten før du fortsetter.</p>}
      <button type="button" disabled={!addition||note.length>1000}
        onClick={() => setProposal({
          sessionId:draft.sessionId, areaId:draft.areaId, areaName:draft.areaName,
          revision:draft.revision, basis:draft.basis, note,
        })}>Se over stoppmerknaden</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}
