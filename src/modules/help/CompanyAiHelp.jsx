import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { helpLabels } from '../../../supabase/functions/_shared/product-help.mjs';
import { companyAiHistoryTurns, recentCompanyAiHistory } from '../../../supabase/functions/_shared/company-ai-conversation.mjs';
import { companyAiAction, getCompanyAiContext } from '../ai/companyAiClient.js';
import { getAiWorkspaceTarget, subscribeAiWorkspaceTarget } from '../ai/aiWorkspaceTarget.js';
import { WORK_PROFILE_EVENT, readCachedWorkProfileState } from '../access/workProfileClient.js';
import '../ai/companyAi.css';
import AiSidePanel from '../ai/AiSidePanel.jsx';
import './workspacePopupHelp.css';

const maxDocumentLength = 18000;
const noTarget = () => null;

function TemplateProposal({ proposal, onApply, busy, offerDraft }) {
  return <div className="company-ai-answer">
    <strong>{proposal.title}</strong>
    {proposal.intro && <p>{proposal.intro}</p>}
    <ul>{proposal.lines.map((line, index) => {
      const details = proposal.lineDetails?.[index];
      return <li key={index}>{line}{details?.sku && <small> · Varenr. {details.sku}</small>}
        {details?.price && <small> · {details.price.amount.toLocaleString('nb-NO')} kr {details.price.includesVat ? 'inkl.' : 'eks.'} mva.</small>}</li>;
    })}</ul>
    {proposal.options.map((option, index) => <p key={index}><strong>Tilvalg: {option.title}</strong> {option.description}</p>)}
    {proposal.included && <p>Inkludert: {proposal.included}</p>}
    {proposal.excluded && <p>Ikke inkludert: {proposal.excluded}</p>}
    {proposal.reservations && <p>Forbehold: {proposal.reservations}</p>}
    {offerDraft && <p>Kontroller poster, varenummer og priser mot det som er avtalt. Fyll inn manglende opplysninger og eventuelle forbehold i tilbudsskjemaet.</p>}
    {onApply && <button type="button" className="secondary" onClick={onApply} disabled={busy}>{offerDraft ? helpLabels.applyOfferWithLines : helpLabels.applyOffer}</button>}
  </div>;
}

export default function CompanyAiHelp({ userId, visible, workspace, workspaceLabel, embedded = false, onWorkspaceQuestion, pdfTemplate, entryLabel, helpEntry, workspaceEntry: entryHost, workspaceEntryCompanyId, suggestion: entrySuggestion, workspaceGuides: registeredGuides = [] }) {
  const [context, setContext] = useState(null);
  const isEntryAvailable = !workspaceEntryCompanyId || context?.company_id === workspaceEntryCompanyId;
  const workspaceEntry = isEntryAvailable ? entryHost : null;
  const suggestion = isEntryAvailable ? entrySuggestion : null;
  const [availability, setAvailability] = useState('loading');
  const [accessRetry, setAccessRetry] = useState(0);
  const [open, setOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const workspaceGuides = registeredGuides.filter(guide => !guide.companyId || guide.companyId === context?.company_id);
  const [workspaceGuideKey, setWorkspaceGuideKey] = useState(null);
  const workspaceGuide = workspaceGuides.find(item => item.key === workspaceGuideKey);
  useEffect(() => {
    if (workspaceGuideKey && !workspaceGuide) setWorkspaceGuideKey(null);
  }, [workspaceGuideKey, workspaceGuide]);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [document, setDocument] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [offerConversation, setOfferConversation] = useState(null);
  const currentRequest = useRef(null);
  const questionInput = useRef(null);
  const panelTrigger = useRef(null);
  const [entryOrigin, setEntryOrigin] = useState("primary");
  useEffect(() => {
    if ((!helpEntry && entryOrigin === "help") || (!workspaceEntry && entryOrigin === "workspace")) {
      setEntryOrigin("primary");
      setOpen(false);
    }
  }, [helpEntry, workspaceEntry, entryOrigin]);
  const focusAfterReply = useRef(false);
  const lastCompany = useRef('');
  const target = useSyncExternalStore(subscribeAiWorkspaceTarget, getAiWorkspaceTarget, noTarget);
  const workspaceTarget = !embedded && context?.can_draft_offer && target?.workspace === workspace
    && target?.companyId === context.company_id && target.userId === userId ? target : null;
  const activeTarget = workspaceTarget?.applyTemplate ? workspaceTarget : null;
  const directTemplate = context?.can_draft_offer && pdfTemplate?.companyId === context.company_id ? pdfTemplate : null;
  const documentTarget = directTemplate || activeTarget;
  const currentPdfTarget = useRef(null);
  useLayoutEffect(() => {
    currentPdfTarget.current = directTemplate;
    return () => { currentPdfTarget.current = null; };
  }, [directTemplate]);
  const isCurrentTarget = source => source?.save
    ? currentPdfTarget.current === source
    : getAiWorkspaceTarget() === source;
  const activeDocument = document && document.target === documentTarget ? document : null;
  const activeProposal = proposal && proposal.target === documentTarget ? proposal : null;
  const offerMode = !!activeTarget && offerConversation === activeTarget;
  const visibleTurns = turns.filter(turn => !turn.target || turn.target === documentTarget || turn.target === workspaceTarget);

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
          setAvailability('ready');
        } else {
          reset();
          const sameScope = result?.user_id === userId && (!activeCompany || activeCompany === result.company_id);
          setAvailability(!sameScope ? 'scope' : result.can_manage && !result.provider ? 'setup' : 'assignment');
        }
      }).catch(() => {
        if (signal.aborted) return;
        reset();
        setAvailability('error');
      });
    };
    const reset = () => {
      currentRequest.current?.controller.abort();
      currentRequest.current = null;
      setContext(null);
      setOpen(false);
      setShowGuide(false);
      setWorkspaceGuideKey(null);
      setQuestion('');
      setTurns([]);
      setNotice('');
      setError('');
      setBusy('');
      setDocument(null);
      setProposal(null);
      setOfferConversation(null);
    };
    const onWorkProfile = () => {
      const company = readCachedWorkProfileState().active_company_id;
      if (company && lastCompany.current !== company) {
        reset();
        setAvailability('loading');
      }
      refresh();
    };
    window.addEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    if (visible) refresh();
    return () => {
      check?.abort();
      window.removeEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    };
  }, [userId, visible, accessRetry]);

  useEffect(() => () => currentRequest.current?.controller.abort(), [userId]);

  useEffect(() => {
    const request = currentRequest.current;
    if (request?.target && request.target !== documentTarget) request.controller.abort();
    setDocument(current => current?.target === documentTarget ? current : null);
    setProposal(current => current?.target === documentTarget ? current : null);
    setOfferConversation(current => current === activeTarget ? current : null);
    setTurns(current => current.filter(turn => !turn.target || turn.target === documentTarget || turn.target === workspaceTarget));
  }, [activeTarget, documentTarget, workspaceTarget]);

  useEffect(() => {
    if (busy || !focusAfterReply.current) return;
    focusAfterReply.current = false;
    const input = questionInput.current;
    if (visible && open && (window.document.activeElement === window.document.body || input?.closest(".pd-ai-side-panel")?.contains(window.document.activeElement))) {
      input?.focus();
    }
  }, [busy, open, visible]);

  function startNewConversation() {
    setTurns([]);
    setShowGuide(false);
    setWorkspaceGuideKey(null);
    setQuestion('');
    setNotice('');
    setError('');
    setDocument(null);
    setProposal(null);
    setOfferConversation(null);
    questionInput.current?.focus();
  }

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
    if (!file || !documentTarget) return;
    if (!/\.pdf$/i.test(file.name) || file.size > 8 * 1024 * 1024) {
      setError('Velg en PDF på opptil 8 MB.');
      return;
    }
    run('Leser PDF på denne enheten …', documentTarget, async signal => {
      setOfferConversation(null);
      setNotice('');
      setProposal(null);
      const { readContractText } = await import('../bolig/boligContractText.js');
      const pages = await readContractText(new Blob([file], { type: 'application/pdf' }), { signal });
      if (!signal.aborted && isCurrentTarget(documentTarget)) {
        const extracted = pages.map(page => page.text).filter(Boolean).join('\n\n');
        setDocument({ id: Symbol(), target: documentTarget, name: file.name, text: extracted });
        if (extracted.trim().length < 40) {
          setNotice('PDF-en ga lite lesbar tekst. Lim inn den relevante teksten i feltet før du lager malforslaget.');
        }
      }
    });
  }

  function ask(event) {
    event.preventDefault();
    event.stopPropagation();
    const prompt = question.trim() || (directTemplate && activeDocument
      ? 'Lag en gjenbrukbar firmamal av postene, leveransebeskrivelsen og tilvalgene i dokumentet.'
      : '');
    if (currentRequest.current || !prompt || !context || (activeDocument && (activeDocument.text.trim().length < 40 || activeDocument.text.length > maxDocumentLength))) return;
    const guideChoice = !activeDocument && workspaceGuides.find(({suggestion: guide}) =>
      guide.guideLabel?.toLocaleLowerCase('nb-NO') === prompt.toLocaleLowerCase('nb-NO'));
    const opensEntryGuide = !activeDocument && suggestion?.guide && suggestion.guideLabel?.toLocaleLowerCase('nb-NO') === prompt.toLocaleLowerCase('nb-NO');
    if (guideChoice || opensEntryGuide) {
      setWorkspaceGuideKey(guideChoice?.key ?? null);
      setShowGuide(!guideChoice);
      setQuestion('');
      setNotice('');
      setError('');
      return;
    }
    const attachedAnswer = !activeDocument && workspaceTarget?.onQuestion?.(prompt);
    const workspaceAnswer = attachedAnswer || (!activeDocument && (pdfTemplate && /\bpdf\b/i.test(prompt)
      ? directTemplate
        ? 'Velg «Legg ved PDF» i dette panelet. Se over teksten, velg «Lag forslag til firmamal», og lagre malen når du har kontrollert forslaget.'
        : 'Firmamaler fra PDF krever tilgang til tilbud i firmaet du representerer.'
      : (suggestion?.matches?.test(prompt) ? suggestion.answer : onWorkspaceQuestion?.(prompt))));
    if (workspaceAnswer) {
      setTurns(current => [...current, { question: prompt, answer: workspaceAnswer, local: true, target: attachedAnswer ? workspaceTarget : null }]);
      setQuestion('');
      setError('');
      setNotice('');
      return;
    }
    const wantsOffer = !activeDocument && !!activeTarget && (offerMode ||
      /^(?:kan du )?(?:lag(?:e)?|skriv(?:e)?|sett opp|utarbeid(?:e)?)\s+(?:(?:et|mitt|dette|nytt)\s+)*(?:tilbud|tilbudskladd|tilbudsposter)\b/i.test(prompt));
    const requestTarget = wantsOffer ? activeTarget : activeDocument?.target;
    if (wantsOffer) {
      setOfferConversation(activeTarget);
      setProposal(null);
    }
    if (activeDocument) setProposal(null);
    const history = recentCompanyAiHistory(visibleTurns
      .filter(turn => !turn.local && (wantsOffer ? turn.offerDraft && turn.target === activeTarget
        : !turn.offerDraft && (!turn.target || turn.documentId === activeDocument?.id)))
      .map(turn => ({ question: turn.question, answer: turn.template ? JSON.stringify(turn.template) : turn.answer })));
    focusAfterReply.current = true;
    run('Henter svar …', requestTarget, async signal => {
      setNotice('');
      const result = await companyAiAction({
        action: wantsOffer ? 'draft_offer_conversation' : activeDocument ? 'draft_offer_template' : 'ask',
        openOfferDraft: Boolean(activeTarget),
        companyId: context.company_id, workspace, question: prompt,
        ...(history.length ? { history } : {}),
        ...(activeDocument ? { documentText: activeDocument.text.trim() } : {}),
      }, signal);
      if (signal.aborted) return;
      let turn = { question: prompt, answer: result.answer };
      if (wantsOffer) {
        if (getAiWorkspaceTarget() !== requestTarget) return;
        turn = result.template
          ? { question: prompt, template: result.template, target: requestTarget, offerDraft: true }
          : { question: prompt, answer: result.questions.join('\n'), target: requestTarget, offerDraft: true };
        if (turn.template) setProposal(turn);
      } else if (activeDocument) {
        if (!isCurrentTarget(activeDocument.target)) return;
        turn = { question: prompt, template: result.template, target: activeDocument.target, documentId: activeDocument.id };
        if (directTemplate) setTemplateName(result.template.title);
        setProposal(turn);
      }
      setTurns(current => [...current, turn]);
      setQuestion('');
    });
  }

  function onQuestionKeyDown(event) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    event.preventDefault();
    if (!event.repeat && !busy && !badDocument && (question.trim() || (directTemplate && activeDocument))) {
      if (embedded) ask(event);
      else event.currentTarget.form.requestSubmit();
    }
  }

  function apply() {
    if (!activeProposal) return;
    const name = templateName.trim();
    if (directTemplate && !name) return;
    run('Kontrollerer tilgang …', activeProposal.target, async signal => {
      const fresh = await getCompanyAiContext(signal);
      if (signal.aborted) return;
      if (fresh?.company_id !== context.company_id || fresh.user_id !== userId || !fresh.can_draft_offer
        || !isCurrentTarget(activeProposal.target)) throw Error('Tilgangen eller arbeidsflaten er endret. Åpne Hjelp på nytt.');
      if (directTemplate) {
        await directTemplate.save(userId, name, activeProposal.template);
        if (signal.aborted || !isCurrentTarget(activeProposal.target)) return;
        setProposal(null);
        setDocument(null);
        setNotice(`Firmamalen «${name}» er lagret. Du finner den under «Bruk firmamal» i tilbudsbyggeren.`);
        return;
      }
      activeProposal.target.applyTemplate(activeProposal.template);
      setProposal(null);
      setDocument(null);
      setNotice(activeProposal.offerDraft
        ? 'Forslaget er lagt i tilbudskladden. Kontroller postene og fyll inn manglende varenummer eller priser i tilbudsbyggeren.'
        : 'Forslaget er lagt i tilbudskladden. Kontroller postene, fyll inn priser og velg Lagre som mal.');
    });
  }

  if (!context || context.user_id !== userId) {
    if (!visible || (entryLabel && !helpEntry)) return null;
    const message = {
      loading: 'Kontrollerer KI-tilgang …',
      assignment: 'Tilgangen til Spør KI må tildeles av firmaadmin i firmaet du representerer.',
      setup: 'Aktiver KI og velg hvem som kan bruke den under Firma → AI-integrasjon.',
      scope: 'Kunne ikke bekrefte KI-tilgangen for firmaet du representerer.',
      error: 'Kunne ikke kontrollere KI-tilgangen akkurat nå.',
    }[availability];
    const note = <section className="company-ai-help" aria-label="KI-hjelp">
      <p role="status">{message}</p>
      {(availability === 'scope' || availability === 'error') &&
        <button type="button" className="secondary" onClick={() => {
          setAvailability('loading');
          setAccessRetry(count => count + 1);
        }}>Sjekk KI-tilgang på nytt</button>}
    </section>;
    return entryLabel ? createPortal(note, helpEntry) : note;
  }
  const badDocument = activeDocument && (activeDocument.text.trim().length < 40 || activeDocument.text.length > maxDocumentLength);
  const QuestionFields = embedded ? 'div' : 'form';
  function trigger(label, origin = "primary") {
    const expanded = open && visible && origin === entryOrigin;
    return <button type="button" className={entryLabel && origin !== 'help' ? 'secondary direct-ai-entry' : 'secondary'} aria-expanded={expanded}
      onClick={event => {
        panelTrigger.current = event.currentTarget;
        setEntryOrigin(origin);
        setOpen(!expanded);
      }}>{expanded ? 'Skjul KI' : label}</button>;
  }

  const shownWorkspace = suggestion?.workspaceLabel || workspaceLabel;
  const suggestedQuestion = suggestion?.question || (workspaceLabel && `Hvordan kommer jeg i gang i ${workspaceLabel}?`);
  const entry = trigger(entryLabel || helpLabels.ask);
  return <>
    {entryLabel ? entry : <section className="company-ai-help" aria-label="KI-hjelp">{entry}</section>}
    {helpEntry && createPortal(<section className="company-ai-help" aria-label="KI-hjelp">{trigger(helpLabels.ask, "help")}</section>, helpEntry)}
    {workspaceEntry && createPortal(<>
      {suggestion?.invite && <p>{suggestion.invite}</p>}
      {trigger(entryLabel, "workspace")}
    </>, workspaceEntry)}
    <AiSidePanel key={entryOrigin} open={open && visible && (entryOrigin !== "help" || Boolean(helpEntry))} onClose={() => setOpen(false)} triggerRef={panelTrigger}>
      {directTemplate && <div className="company-ai-answer">
        <strong>Lag firmamal fra PDF</strong>
        <p>Malen blir tilgjengelig for {directTemplate.label}. Du kan lage den før du registrerer en kunde. PDF-en kan være opptil 8 MB.</p>
        <label>{helpLabels.attach}
          <input type="file" accept="application/pdf,.pdf" onChange={readFile} disabled={Boolean(busy)} />
        </label>
      </div>}
      {visibleTurns.length > 0 && <div className="company-ai-actions">
        <button type="button" className="secondary" disabled={Boolean(busy)} onClick={startNewConversation}>Ny samtale</button>
      </div>}
      {visibleTurns.length > 0 && <ol className="company-ai-conversation" role="log" aria-label="Samtale med KI">
        {visibleTurns.map((turn, index) => <li key={index}>
          <div className="company-ai-answer"><strong>Du</strong><p>{turn.question}</p></div>
          {turn.template
            ? <TemplateProposal proposal={turn.template} onApply={!directTemplate && turn === activeProposal ? apply : undefined} busy={Boolean(busy)} offerDraft={turn.offerDraft} />
            : <div className="company-ai-answer"><strong>{turn.local ? 'ProffDok' : 'AI'}</strong>
                {typeof turn.answer === 'string' ? <p>{turn.answer}</p> : turn.answer}</div>}
        </li>)}
      </ol>}
      {directTemplate && activeProposal && <div className="company-ai-answer">
        <p>Kontroller tekst og poster før du lagrer. Fyll inn prisene når du bruker malen i et tilbud.</p>
        <label>Navn på firmamalen
          <input value={templateName} maxLength={120} onChange={event => setTemplateName(event.target.value)} disabled={Boolean(busy)} />
        </label>
        <button type="button" onClick={apply} disabled={Boolean(busy) || !templateName.trim()}>Lagre som firmamal</button>
      </div>}
      {!workspaceGuide && suggestion?.guide && (showGuide
        ? <>
            {suggestion.guide({ companyId: context.company_id, userId, close: () => { setShowGuide(false); setOpen(false); } })}
            {workspaceGuides.length > 0 && <button type="button" className="secondary" onClick={() => setShowGuide(false)}>Tilbake til veiviservalg</button>}
          </>
        : <button type="button" className="secondary" onClick={() => setShowGuide(true)}>{suggestion.guideLabel || helpLabels.fillProject}</button>)}
      {workspaceGuide ? <section key={workspaceGuide.key} aria-label={workspaceGuide.suggestion.guideLabel}>
        <p><strong>{workspaceGuide.label}</strong></p>
        {workspaceGuide.suggestion.guide({ companyId: context.company_id, userId, close: () => { setWorkspaceGuideKey(null); setOpen(false); } })}
        <button type="button" className="secondary" onClick={() => setWorkspaceGuideKey(null)}>Tilbake til veiviservalg</button>
      </section> : !showGuide && workspaceGuides.length > 0 && <div className="company-ai-actions" aria-label="Veivisere i arbeidsflaten">
        {workspaceGuides.map(({key, suggestion: guide}) => <button key={key} type="button" className="secondary"
          disabled={Boolean(busy)} onClick={() => setWorkspaceGuideKey(key)}>{guide.guideLabel}</button>)}
      </div>}
      <QuestionFields className="company-ai-question" onSubmit={embedded ? undefined : ask}>
      {shownWorkspace && <p>Du jobber i <strong>{shownWorkspace}</strong>.</p>}
      {entryLabel && suggestedQuestion && !visibleTurns.length && !activeDocument && !question && !offerMode &&
        <div className="company-ai-answer">
          {!suggestion?.invite && <p>Vil du ha hjelp med neste steg her?</p>}
          <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => {
            if (suggestion?.answer) {
              setTurns([{ question: suggestedQuestion, answer: suggestion.answer, local: true }]);
            } else {
              setQuestion(suggestedQuestion);
              questionInput.current?.focus();
            }
          }}>{suggestion?.label || 'Hjelp meg i gang'}</button>
        </div>}
      {activeTarget && !activeDocument && !offerMode && <button type="button" className="secondary" disabled={Boolean(busy)}
        onClick={() => { setOfferConversation(activeTarget); setProposal(null); questionInput.current?.focus(); }}>
        {helpLabels.draftOfferWithLines}
      </button>}
      {offerMode && <p>Beskriv arbeidet og svar på spørsmål om hva tilbudet skal omfatte.</p>}
      <label>{directTemplate && activeDocument ? 'Hva skal malen ta med? (valgfritt)' : visibleTurns.length ? 'Still et oppfølgingsspørsmål' : 'Hva vil du ha hjelp med?'}
        <textarea ref={questionInput} value={question} onChange={event => setQuestion(event.target.value)} onKeyDown={onQuestionKeyDown}
          rows={3} maxLength={1000} disabled={Boolean(busy)} required={!(directTemplate && activeDocument)} />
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
      <small>Enter sender. Shift+Enter gir linjeskift.</small>
      <small>Når du sender et spørsmål til KI, får firmaets KI-leverandør spørsmålet og opptil {companyAiHistoryTurns} tidligere spørsmål med svar fra denne samtalen.</small>
      {activeDocument && <small>Teksten fra PDF-en som vises ovenfor følger også med.</small>}
      <button type={embedded ? 'button' : 'submit'} onClick={embedded ? ask : undefined}
        disabled={Boolean(busy) || (!question.trim() && !(directTemplate && activeDocument)) || Boolean(badDocument)}>{directTemplate && activeDocument ? 'Lag forslag til firmamal' : 'Send spørsmål'}</button>
      {busy && <p role="status">{busy}</p>}
      {error && <p role="alert">{error}</p>}
      {notice && <div className="company-ai-answer" role="status">{notice}</div>}
      </QuestionFields>
    </AiSidePanel>
  </>;
}
