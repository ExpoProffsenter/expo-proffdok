import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { aiDraftWorkflows } from '../../../supabase/functions/_shared/company-ai-workflows.mjs';
import { WORK_PROFILE_EVENT } from '../access/workProfileClient.js';
import WorkspacePopupHelp, { useWorkspaceHelpScope, WorkspaceAiSpot } from '../help/WorkspacePopupHelp.jsx';
import { companyAiAction, getCompanyAiContext } from './companyAiClient.js';
import './companyAi.css';
import AiSidePanel from './AiSidePanel.jsx';

function DraftFields({ values, fields }) {
  return Object.entries(fields).map(([key, [label]]) => values[key]
    ? <p key={key}><strong>{label}</strong><br />{values[key]}</p> : null);
}

export default function CompanyAiWorkflowDraft({ sharedEntry, ...props }) {
  const helpScope = useWorkspaceHelpScope();
  if (!sharedEntry || !helpScope?.Assistant) return <WorkflowDraftEditor {...props} />;
  const { companyId, userId, workflow } = props;
  const { scopeKey, workspace, guideLabel, inExistingPanel } = sharedEntry;
  const workspaceLabel = aiDraftWorkflows[workflow].label;
  const suggestion = {
    workspaceLabel,
    guideLabel,
    guide: scope => scope.companyId === companyId && scope.userId === userId &&
      <WorkflowDraftEditor {...props} inline />,
  };
  if (inExistingPanel) return <WorkspacePopupHelp registerOnly guideKey={scopeKey}
    guideCompanyId={companyId} label={workspaceLabel} assistantProps={{ suggestion }} />;
  return <WorkspaceAiSpot scopeKey={scopeKey} companyId={companyId} userId={userId} workspace={workspace}
    suggestion={suggestion} />;
}

function WorkflowDraftEditor({ companyId, userId, workflow, draft, target, onApply, disabled, inline = false }) {
  const spec = aiDraftWorkflows[workflow];
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const pending = useRef(null);
  const panelTrigger = useRef(null);
  const latest = useRef(null);

  useLayoutEffect(() => {
    latest.current = { draft, disabled, onApply };
  }, [draft, disabled, onApply]);

  useEffect(() => {
    let contextRequest;
    const refresh = () => {
      contextRequest?.abort();
      const controller = new AbortController();
      contextRequest = controller;
      const revoke = () => {
        pending.current?.abort();
        pending.current = null;
        setEnabled(false);
        setOpen(false);
        setQuestion('');
        setResult(null);
        setBusy(false);
        setNotice('');
        setError('');
      };
      getCompanyAiContext(controller.signal).then(context => {
        if (controller.signal.aborted) return;
        if (context?.company_id === companyId && context.user_id === userId && context.can_use) setEnabled(true);
        else revoke();
      }).catch(() => { if (!controller.signal.aborted) revoke(); });
    };
    refresh();
    window.addEventListener(WORK_PROFILE_EVENT, refresh);
    return () => {
      window.removeEventListener(WORK_PROFILE_EVENT, refresh);
      contextRequest?.abort();
      pending.current?.abort();
      pending.current = null;
    };
  }, [companyId, userId, workflow]);

  async function run(action) {
    if (!enabled || disabled || pending.current) return;
    const applying = action === 'check_workflow';
    const originalDraft = applying ? result?.base : draft;
    if (applying && (!result || originalDraft !== draft)) {
      setError('Kladden er endret. Lag et nytt AI-forslag før du fyller den ut.');
      return;
    }
    if (!applying && !question.trim()) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await companyAiAction({
        action, companyId, workflow, ...(target ? { target } : {}), ...(applying ? {} : { question: question.trim() }),
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (latest.current.disabled || latest.current.draft !== originalDraft) {
        setError('Kladden er endret. Lag et nytt AI-forslag før du fyller den ut.');
        return;
      }
      if (applying && response.allowed) {
        latest.current.onApply(result.draft);
        setResult(null);
        setNotice('Forslaget er lagt inn i kladden. Se over feltene før du lagrer.');
      } else if (!applying && response.draft) {
        setResult({ draft: response.draft, base: originalDraft });
      }
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause.message);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  if (!enabled) return null;
  const rows = spec.rows && result?.draft?.[spec.rows[0]];
  const content = <>
      <label>Hva vil du lage?
        <textarea value={question} rows={3} maxLength={1000} disabled={disabled || busy}
          onChange={event => { setQuestion(event.target.value); setResult(null); setNotice(''); }}
          onKeyDown={event => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
            event.preventDefault();
            if (!event.repeat) run('draft_workflow');
          }} />
      </label>
      <small>Beskriv oppgaven uten navn og personopplysninger. Det du skriver her, sendes til firmaets KI-leverandør.</small>
      <button type="button" disabled={disabled || busy || !question.trim()} onClick={() => run('draft_workflow')}>Lag forslag</button>
      {busy && <p role="status">Behandler AI-forespørselen …</p>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {result && <div className="company-ai-answer">
        <DraftFields values={result.draft} fields={spec.fields} />
        {rows && <ol>{rows.map((row, index) => <li key={index}><DraftFields values={row} fields={spec.rows[1]} /></li>)}</ol>}
        {spec.plan ? <p>Arbeidsoperasjonene legges til i kladden uten dato, tid eller bemanning. Operasjoner med samme navn beholdes.</p>
          : <p>Teksten i feltene over erstatter tilsvarende tekst i kladden.{rows && ' Nye punkter legges til innenfor skjemaets grense.'}</p>}
        {!spec.plan && spec.rows && spec.instruction && <p>Se gjennom forslaget på arbeidsstedet. Fyll ut vurderinger, kontrollsvar og bekreftelser selv.</p>}
        <button type="button" disabled={disabled || busy || result.base !== draft} onClick={() => run('check_workflow')}>OK, utfør</button>
        {result.base !== draft && <p role="status">Kladden er endret. Lag forslaget på nytt.</p>}
      </div>}
  </>;
  return <section className="company-ai-help" aria-label={`KI-hjelp for ${spec.label}`}>
    {inline ? content : <>
      <button ref={panelTrigger} type="button" className="secondary" aria-expanded={open} disabled={disabled || busy}
        onClick={() => setOpen(!open)}>{open ? 'Skjul KI' : 'Få forslag med AI'}</button>
      <AiSidePanel open={open} onClose={() => setOpen(false)} triggerRef={panelTrigger}
        returnLabel={notice ? 'Vis i skjema' : 'Tilbake til skjema'}>{content}</AiSidePanel>
    </>}
  </section>;
}
