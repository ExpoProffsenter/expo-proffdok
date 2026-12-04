import React, { useEffect, useRef, useState } from 'react';
import { companyAiAction, getCompanyAiContext } from './companyAiClient.js';
import { WORK_PROFILE_EVENT } from '../access/workProfileClient.js';
import './companyAi.css';

const maxText = 18000;

export default function OfferAiTemplate({ companyId, userId, onApply }) {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [proposal, setProposal] = useState(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const pending = useRef(null);

  function hasAccess(context) {
    return context?.company_id === companyId && context.user_id === userId && context.can_draft_offer === true;
  }

  useEffect(() => {
    let check;
    const refresh = () => {
      check?.abort();
      check = new AbortController();
      const { signal } = check;
      getCompanyAiContext(signal).then(context => {
        if (!signal.aborted) {
          const allowed = context?.company_id === companyId && context.user_id === userId && context.can_draft_offer === true;
          setEnabled(allowed);
          if (!allowed) {
            pending.current?.abort();
            setOpen(false);
            setProgress('');
            setText('');
            setProposal(null);
          }
        }
      }).catch(() => { if (!signal.aborted) setEnabled(false); });
    };
    window.addEventListener(WORK_PROFILE_EVENT, refresh);
    refresh();
    return () => {
      check?.abort();
      pending.current?.abort();
      window.removeEventListener(WORK_PROFILE_EVENT, refresh);
    };
  }, [companyId, userId]);

  async function run(label, action) {
    if (!enabled || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setProgress(label);
    setError('');
    setApplied(false);
    try {
      await action(controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message || 'Handlingen kunne ikke fullføres.');
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setProgress('');
      }
    }
  }

  function readFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) || file.size > 8 * 1024 * 1024) {
      setError('Velg en PDF på opptil 8 MB.');
      return;
    }
    run('Leser PDF på denne enheten …', async signal => {
      const { readContractText } = await import('../bolig/boligContractText.js');
      const pages = await readContractText(new Blob([file], { type: 'application/pdf' }), { signal });
      if (!signal.aborted) {
        setProposal(null);
        setText(pages.map(page => page.text).filter(Boolean).join('\n\n'));
      }
    });
  }

  function generate() {
    run('Lager forslag til mal …', async signal => {
      setProposal(null);
      const result = await companyAiAction({ action: 'draft_offer_template', companyId, documentText: text.trim() }, signal);
      if (!signal.aborted) setProposal(result.template);
    });
  }

  function apply() {
    run('Kontrollerer tilgang …', async signal => {
      const context = await getCompanyAiContext(signal);
      if (signal.aborted) return;
      if (!hasAccess(context)) throw Error('Tilgangen er endret. Åpne riktig firma på nytt.');
      onApply(proposal);
      setProposal(null);
      setText('');
      setApplied(true);
    });
  }

  if (!enabled) return null;
  return <section className="company-ai-help" aria-label="Import fra Cordel">
    <button type="button" className="sales-secondary-button" aria-expanded={open}
      onClick={() => setOpen(value => !value)}>Lag malutkast fra Cordel-PDF</button>
    {open && <>
      <label>Velg tilbud som PDF
        <input type="file" accept="application/pdf,.pdf" onChange={readFile} disabled={Boolean(progress)} />
      </label>
      <label>Tekst som sendes til firmaets AI
        <textarea rows={7} value={text} disabled={Boolean(progress)}
          onChange={event => { setText(event.target.value); setProposal(null); setApplied(false); }} />
      </label>
      <small>Se over teksten og fjern kundens navn, adresse og kontaktinfo før du sender den. Du kan også lime inn tekst.</small>
      {text.length > maxText && <p role="alert">Forkort teksten til 18 000 tegn før du fortsetter.</p>}
      <button type="button" className="sales-secondary-button" onClick={generate}
        disabled={Boolean(progress) || text.trim().length < 40 || text.length > maxText}>Lag forslag til tilbudsmal</button>
      {progress && <p role="status">{progress}</p>}
      {error && <p role="alert">{error}</p>}
      {proposal && <div className="company-ai-answer">
        <strong>{proposal.title}</strong>
        {proposal.intro && <p>{proposal.intro}</p>}
        <ul>{proposal.lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
        {proposal.options.map((option, index) => <p key={index}><strong>Tilvalg: {option.title}</strong> {option.description}</p>)}
        {proposal.included && <p>Inkludert: {proposal.included}</p>}
        {proposal.excluded && <p>Ikke inkludert: {proposal.excluded}</p>}
        {proposal.reservations && <p>Forbehold: {proposal.reservations}</p>}
        <button type="button" className="sales-secondary-button" onClick={apply}
          disabled={Boolean(progress)}>Legg i tilbudskladden</button>
      </div>}
      {applied && <p role="status">Kontroller postene, fyll inn priser og velg Lagre som mal.</p>}
    </>}
  </section>;
}
