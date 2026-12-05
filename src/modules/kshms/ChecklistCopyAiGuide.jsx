import {useId, useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';

export default function ChecklistCopyAiGuide({templates, companyId, userId, onCopy, onCopied}) {
  const id = useId();
  const [selection, setSelection] = useState('');
  const [proposal, setProposal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);
  const selected = templates.find(row => row.id === selection);

  async function apply() {
    if (pending.current) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError('');
    try {
      const access = await getCompanyAiContext(request.signal);
      if (request.signal.aborted) return;
      if (access?.can_use !== true || access.company_id !== companyId || access.user_id !== userId) {
        throw new Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if (await onCopy(proposal, request.signal) && !request.signal.aborted) {
        setCopied(true);
        onCopied?.();
      }
    } catch (cause) {
      if (!request.signal.aborted) setError(cause.message);
    } finally {
      if (!request.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  if (copied) return <p role="status">Kopien er åpnet i Bygg sjekkliste. Se over punktene og velg Lagre utkast når du er klar.</p>;
  if (!templates.length) return <p>Firmaet har ingen sjekklistemaler du kan kopiere her. Bruk Ny sjekkliste eller se Eksisterende sjekklister fra Prosjekt.</p>;
  return <div className="company-ai-answer">
    {proposal ? <>
      <strong>{proposal.draft.title}</strong>
      <p>{proposal.draft.trade} · {proposal.draft.points.length} sjekkpunkter. Kopien åpnes som et nytt, redigerbart utkast med egne punkter. Underskjema følger med som de samme publiserte utgavene.</p>
      <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Velg en annen mal</button>
      <button type="button" disabled={busy} onClick={apply}>{busy ? 'Kontrollerer malen …' : 'OK, utfør'}</button>
    </> : <>
      <label htmlFor={id}>Hvilken firmamal vil du kopiere?</label>
      <select id={id} value={selection} onChange={event => setSelection(event.target.value)}>
        <option value="">Velg firmamal</option>
        {templates.map(row => <option key={row.id} value={row.id}>{row.draft.title} · {row.draft.trade}</option>)}
      </select>
      <button type="button" disabled={!selected} onClick={() => setProposal(selected)}>Se over kopien</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
