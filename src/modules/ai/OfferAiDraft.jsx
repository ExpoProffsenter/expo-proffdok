import React, { useEffect, useRef, useState } from 'react';
import { companyAiAction, getCompanyAiContext } from './companyAiClient.js';
import { WORK_PROFILE_EVENT, readCachedWorkProfileState } from '../access/workProfileClient.js';
import './companyAi.css';
import AiSidePanel from './AiSidePanel.jsx';

export default function OfferAiDraft({ companyId, userId, requestRef, onApply }) {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const pending = useRef(null);
  const panelTrigger = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    let revision = 0;
    const refresh = () => {
      const current = ++revision;
      const activeCompany = readCachedWorkProfileState().active_company_id;
      if (activeCompany && activeCompany !== companyId) {
        pending.current?.abort();
        setEnabled(false);
        setBusy(false);
        setOpen(false);
        setApplied(false);
        setError('');
        setProposal(null);
        setQuestion('');
        return;
      }
      getCompanyAiContext(controller.signal).then(context => {
        if (!controller.signal.aborted && current === revision) setEnabled(context?.company_id === companyId
          && context.user_id === userId && context.can_draft_offer === true);
      }).catch(() => { if (!controller.signal.aborted && current === revision) setEnabled(false); });
    };
    window.addEventListener(WORK_PROFILE_EVENT, refresh);
    refresh();
    return () => {
      controller.abort();
      pending.current?.abort();
      window.removeEventListener(WORK_PROFILE_EVENT, refresh);
    };
  }, [companyId, userId, requestRef]);

  async function run(action) {
    if (!enabled || pending.current) return;
    const check = action === 'check_offer_draft';
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    setApplied(false);
    if (!check) setProposal(null);
    try {
      const result = await companyAiAction({
        action, companyId, requestRef,
        ...(check ? { revision: proposal.revision } : { question: question.trim() || 'Skriv en innledning til tilbudet.' }),
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (check && result.allowed) {
        onApply(proposal.answer);
        setProposal(null);
        setApplied(true);
      } else if (!check) setProposal(result);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  if (!enabled) return null;
  return <div className="company-ai-help company-ai-offer">
    <button ref={panelTrigger} type="button" className="sales-secondary-button" aria-expanded={open}
      onClick={() => setOpen(value => !value)}>{open ? 'Skjul KI' : 'Lag tilbudstekst med AI'}</button>
    <AiSidePanel open={open} onClose={() => setOpen(false)} triggerRef={panelTrigger}
      returnLabel={applied ? 'Vis i skjema' : 'Tilbake til skjema'}>
      <p>Firmaets AI får de lagrede fagfeltene fra befaringen og det du skriver her. Hold personopplysninger utenfor.</p>
      <label>Hva vil du ha med?
        <textarea value={question} onChange={event => setQuestion(event.target.value)} rows={3} maxLength={1000} />
      </label>
      <button type="button" className="sales-secondary-button" disabled={busy} onClick={() => run('draft_offer')}>
        {busy ? 'Arbeider …' : 'Lag forslag'}
      </button>
      {error && <p role="alert">{error}</p>}
      {proposal && <>
        <div className="company-ai-answer" role="status">{proposal.answer}</div>
        <button type="button" className="sales-secondary-button" disabled={busy} onClick={() => run('check_offer_draft')}>
          Legg til i tilbudskladden
        </button>
      </>}
      {applied && <p role="status">Teksten er lagt til i innledningen. Kontroller den i tilbudet.</p>}
    </AiSidePanel>
  </div>;
}
