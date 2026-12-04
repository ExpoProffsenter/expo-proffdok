import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { helpLabels } from '../../../supabase/functions/_shared/product-help.mjs';
import { companyAiAction, getCompanyAiContext } from '../ai/companyAiClient.js';
import { getAiWorkspaceTarget, subscribeAiWorkspaceTarget } from '../ai/aiWorkspaceTarget.js';
import { WORK_PROFILE_EVENT, readCachedWorkProfileState } from '../access/workProfileClient.js';
import '../ai/companyAi.css';

const maxDocumentLength = 18000;
const noTarget = () => null;

function TemplateProposal({ proposal, onApply, busy }) {
  return <div className="company-ai-answer">
    <strong>{proposal.title}</strong>
    {proposal.intro && <p>{proposal.intro}</p>}
    <ul>{proposal.lines.map((line, index) => <li key={index}>{line}</li>)}</ul>
    {proposal.options.map((option, index) => <p key={index}><strong>Tilvalg: {option.title}</strong> {option.description}</p>)}
    {proposal.included && <p>Inkludert: {proposal.included}</p>}
    {proposal.excluded && <p>Ikke inkludert: {proposal.excluded}</p>}
    {proposal.reservations && <p>Forbehold: {proposal.reservations}</p>}
    <button type="button" className="secondary" onClick={onApply} disabled={busy}>{helpLabels.applyOffer}</button>
  </div>;
}

export default function CompanyAiHelp({ userId, visible, workspace, workspaceLabel }) {
  const [context, setContext] = useState(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [document, setDocument] = useState(null);
  const [proposal, setProposal] = useState(null);
  const currentRequest = useRef(null);
  const lastCompany = useRef('');
  const target = useSyncExternalStore(subscribeAiWorkspaceTarget, getAiWorkspaceTarget, noTarget);
  const activeTarget = context?.can_draft_offer && target?.workspace === workspace
    && target?.companyId === context.company_id && target.userId === userId ? target : null;
  const activeDocument = document && document.target === activeTarget ? document : null;
  const activeProposal = proposal && proposal.target === activeTarget ? proposal : null;

  useEffect(() => {
    let check;
    const refresh = () => {
      check?.abort();
      check = new AbortController();
      const { signal } = check;
      getCompanyAiContext(signal).then(result => {
        if (signal.aborted) return;
        const activeCompany = readCachedWorkProfileState().active_company_id;
        if (result?.user_id === userId && result.can_use === true && (!activeCompany || activeCompany === result.company_id)) {
          if (lastCompany.current && lastCompany.current !== result.company_id) reset();
          lastCompany.current = result.company_id;
          setContext(result);
        } else reset();
      }).catch(() => { if (!signal.aborted) reset(); });
    };
    const reset = () => {
      currentRequest.current?.controller.abort();
      currentRequest.current = null;
      setContext(null);
      setOpen(false);
      setQuestion('');
      setAnswer('');
      setError('');
      setBusy('');
      setDocument(null);
      setProposal(null);
    };
    const onWorkProfile = () => {
      const company = readCachedWorkProfileState().active_company_id;
      if (company && lastCompany.current !== company) reset();
      refresh();
    };
    window.addEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    if (visible) refresh();
    return () => {
      check?.abort();
      window.removeEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    };
  }, [userId, visible]);

  useEffect(() => () => currentRequest.current?.controller.abort(), [userId]);

  useEffect(() => {
    const request = currentRequest.current;
    if (request?.target && request.target !== activeTarget) request.controller.abort();
    setDocument(current => current?.target === activeTarget ? current : null);
    setProposal(current => current?.target === activeTarget ? current : null);
  }, [activeTarget]);

  async function run(label, targetForRequest, action) {
    if (currentRequest.current || !context) return;
    const controller = new AbortController();
    const request = { controller, target: targetForRequest };
    currentRequest.current = request;
    setBusy(label);
    setError('');
    try {
      await action(controller.signal);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message || 'Handlingen kunne ikke fullføres.');
    } finally {
      if (currentRequest.current === request) {
        currentRequest.current = null;
        setBusy('');
      }
    }
  }

  function readFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file || !activeTarget) return;
    if (!/\.pdf$/i.test(file.name) || file.size > 8 * 1024 * 1024) {
      setError('Velg en PDF på opptil 8 MB.');
      return;
    }
    run('Leser PDF på denne enheten …', activeTarget, async signal => {
      setAnswer('');
      setProposal(null);
      const { readContractText } = await import('../bolig/boligContractText.js');
      const pages = await readContractText(new Blob([file], { type: 'application/pdf' }), { signal });
      if (!signal.aborted && getAiWorkspaceTarget() === activeTarget) {
        setDocument({ target: activeTarget, name: file.name, text: pages.map(page => page.text).filter(Boolean).join('\n\n') });
      }
    });
  }

  function ask(event) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || !context || (activeDocument && (activeDocument.text.trim().length < 40 || activeDocument.text.length > maxDocumentLength))) return;
    run('Henter svar …', activeDocument?.target, async signal => {
      setAnswer('');
      setProposal(null);
      const result = await companyAiAction({
        action: activeDocument ? 'draft_offer_template' : 'ask',
        openOfferDraft: Boolean(activeTarget),
        companyId: context.company_id, workspace, question: prompt,
        ...(activeDocument ? { documentText: activeDocument.text.trim() } : {}),
      }, signal);
      if (signal.aborted) return;
      if (activeDocument) {
        if (getAiWorkspaceTarget() === activeDocument.target) setProposal({ target: activeDocument.target, value: result.template });
      } else setAnswer(result.answer);
    });
  }

  function apply() {
    if (!activeProposal) return;
    run('Kontrollerer tilgang …', activeProposal.target, async signal => {
      const fresh = await getCompanyAiContext(signal);
      if (signal.aborted) return;
      if (fresh?.company_id !== context.company_id || fresh.user_id !== userId || !fresh.can_draft_offer
        || getAiWorkspaceTarget() !== activeProposal.target) throw Error('Tilgangen eller tilbudet er endret. Åpne tilbudet på nytt.');
      activeProposal.target.applyTemplate(activeProposal.value);
      setProposal(null);
      setDocument(null);
      setAnswer('Forslaget er lagt i tilbudskladden. Kontroller postene, fyll inn priser og velg Lagre som mal.');
    });
  }

  if (!context || context.user_id !== userId) return null;
  const badDocument = activeDocument && (activeDocument.text.trim().length < 40 || activeDocument.text.length > maxDocumentLength);
  return <section className="company-ai-help" aria-label="AI-hjelp">
    <button type="button" className="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{helpLabels.ask}</button>
    {open && <form onSubmit={ask}>
      {workspaceLabel && <p>Du jobber i <strong>{workspaceLabel}</strong>.</p>}
      <label>Hva vil du ha hjelp med?
        <textarea value={question} onChange={event => { setQuestion(event.target.value); setProposal(null); }}
          rows={3} maxLength={1000} disabled={Boolean(busy)} required />
      </label>
      {activeTarget && <label>{helpLabels.attach}
        <input type="file" accept="application/pdf,.pdf" onChange={readFile} disabled={Boolean(busy)} />
      </label>}
      {activeDocument && <>
        <label>Tekst fra {activeDocument.name}
          <textarea rows={7} value={activeDocument.text} disabled={Boolean(busy)}
            onChange={event => { setDocument({ ...activeDocument, text: event.target.value }); setProposal(null); }} />
        </label>
        <button type="button" className="secondary" disabled={Boolean(busy)}
          onClick={() => { setDocument(null); setProposal(null); }}>Fjern vedlegg</button>
        <small>Se over teksten og fjern navn, adresse og kontaktinfo før du sender.</small>
        {activeDocument.text.length > maxDocumentLength && <p role="alert">Forkort teksten til 18 000 tegn før du fortsetter.</p>}
      </>}
      <small>Spørsmålet og eventuell vedleggstekst sendes til firmaets AI-leverandør.</small>
      <button type="submit" disabled={Boolean(busy) || !question.trim() || Boolean(badDocument)}>Send spørsmål</button>
      {busy && <p role="status">{busy}</p>}
      {error && <p role="alert">{error}</p>}
      {answer && <div className="company-ai-answer" role="status">{answer}</div>}
      {activeProposal && <TemplateProposal proposal={activeProposal.value} onApply={apply} busy={Boolean(busy)} />}
    </form>}
  </section>;
}
