import React, { useEffect, useRef, useState } from 'react';
import { companyAiAction, getCompanyAiContext } from '../ai/companyAiClient.js';
import { WORK_PROFILE_EVENT, readCachedWorkProfileState } from '../access/workProfileClient.js';
import '../ai/companyAi.css';

export default function CompanyAiHelp({ userId, visible, workspace, workspaceLabel }) {
  const [context, setContext] = useState(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const currentRequest = useRef(null);
  const lastCompany = useRef('');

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
      currentRequest.current?.abort();
      currentRequest.current = null;
      setContext(null);
      setOpen(false);
      setQuestion('');
      setAnswer('');
      setError('');
      setBusy(false);
    };
    const onWorkProfile = () => {
      if (lastCompany.current !== readCachedWorkProfileState().active_company_id) reset();
      refresh();
    };
    window.addEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    if (visible) refresh();
    return () => {
      check?.abort();
      window.removeEventListener(WORK_PROFILE_EVENT, onWorkProfile);
    };
  }, [userId, visible]);

  useEffect(() => () => currentRequest.current?.abort(), [userId]);

  async function ask(event) {
    event.preventDefault();
    if (currentRequest.current || !context || !question.trim()) return;
    const request = new AbortController();
    currentRequest.current = request;
    setBusy(true);
    setAnswer('');
    setError('');
    try {
      const result = await companyAiAction({
        action: 'ask', companyId: context.company_id, workspace, question: question.trim(),
      }, request.signal);
      if (!request.signal.aborted) setAnswer(result.answer);
    } catch (err) {
      if (!request.signal.aborted) setError(err.message);
    } finally {
      if (currentRequest.current === request) {
        currentRequest.current = null;
        setBusy(false);
      }
    }
  }

  if (!context || context.user_id !== userId) return null;
  return <section className="company-ai-help" aria-label="AI-hjelp">
    <button type="button" className="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>Spør AI</button>
    {open && <form onSubmit={ask}>
      {workspaceLabel && <p>Du jobber i <strong>{workspaceLabel}</strong>.</p>}
      <label>Hva vil du ha hjelp med?
        <textarea value={question} onChange={event => setQuestion(event.target.value)} rows={3} maxLength={1000} required />
      </label>
      <small>Spørsmålet sendes til firmaets AI-leverandør. Hold personopplysninger og hemmeligheter utenfor.</small>
      <button type="submit" disabled={busy || !question.trim()}>{busy ? 'Henter svar …' : 'Send spørsmål'}</button>
      {error && <p role="alert">{error}</p>}
      {answer && <div className="company-ai-answer" role="status">{answer}</div>}
    </form>}
  </section>;
}
