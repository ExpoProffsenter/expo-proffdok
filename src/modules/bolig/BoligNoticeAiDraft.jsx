import {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import {helpLabels} from '../../../supabase/functions/_shared/product-help.mjs';
import {boligNoticeDraftHelp} from '../../../supabase/functions/_shared/bolig-ai-preparation-help.mjs';

export function useBoligNoticeAiDraft({basis, onApply}) {
  const latest = useRef({basis, onApply});
  useLayoutEffect(() => {latest.current = {basis, onApply};});
  if (!basis.allowed) return undefined;
  return {
    entryLabel:helpLabels.use,
    suggestion:{
      ...boligNoticeDraftHelp,
      answer:boligNoticeDraftHelp.steps.join(' '),
      guide: scope => <NoticeProposal {...scope} latest={latest}/>,
    },
  };
}

function NoticeProposal({companyId,userId,latest}) {
  const [title,setTitle] = useState(latest.current.basis.title);
  const [activity,setActivity] = useState('');
  const [timing,setTiming] = useState('');
  const [residentAction,setResidentAction] = useState('');
  const [proposal,setProposal] = useState(null);
  const [error,setError] = useState('');
  const [applied,setApplied] = useState(false);
  const [busy,setBusy] = useState(false);
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function review() {
    const basis = latest.current.basis;
    const addition = [
      activity.trim(),
      timing.trim() && `Tidspunkt: ${timing.trim()}`,
      residentAction.trim() && `Dette må beboerne gjøre: ${residentAction.trim()}`,
    ].filter(Boolean).join('\n\n');
    const body = [basis.body,addition].filter(Boolean).join('\n\n');
    setError('');
    if (!basis.allowed || !basis.recipientCount) {
      setError('Velg minst én bolig i varselskjemaet og prøv igjen.');
      return;
    }
    if (body.length > 2000) {
      setError('Meldingen blir over 2 000 tegn. Forkort tillegget eller rediger eksisterende melding først.');
      return;
    }
    setProposal({basis,title:title.trim(),body});
  }

  async function apply() {
    if (pending.current || applied) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError('');
    try {
      const context = await getCompanyAiContext(request.signal);
      if (request.signal.aborted) return;
      if (context?.can_use !== true || context.company_id !== companyId || context.user_id !== userId ||
          context.company_id !== proposal.basis.companyId || context.user_id !== proposal.basis.userId) {
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      const current = latest.current;
      if (!current.basis.allowed || current.basis.revision !== proposal.basis.revision ||
          !current.onApply({title:proposal.title,body:proposal.body})) {
        throw Error('Varselkladden eller mottakerne er endret. Gå tilbake og se over et nytt forslag.');
      }
      setApplied(true);
    } catch (cause) {
      if (!request.signal.aborted) setError(cause.message);
    } finally {
      if (!request.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return <div className="company-ai-answer">
    {proposal ? <>
      <dl>
        <dt>Prosjekt</dt><dd>{proposal.basis.projectName}</dd>
        <dt>Mottakere</dt><dd>{proposal.basis.audienceLabel} · {proposal.basis.recipientCount} {proposal.basis.recipientCount === 1 ? 'bolig' : 'boliger'}</dd>
        <dt>Datoer i skjemaet</dt><dd>{proposal.basis.start} til {proposal.basis.end}</dd>
      </dl>
      {proposal.basis.missingCount>0&&<p>{proposal.basis.missingCount} valgte boliger mangler kontakt eller gyldig e-post.</p>}
      <strong>{proposal.title}</strong>
      <p style={{whiteSpace:'pre-wrap'}}>{proposal.body}</p>
      {applied ? <p role="status">Overskrift og melding ligger i varselkladden. Du kan gå tilbake og kontrollere den.</p> : <>
        <p>Kontroller mottakerne og teksten. OK, utfør fyller bare kladden.</p>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger forslaget</button>
        <button type="button" disabled={busy} onClick={apply}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
      </>}
    </> : <>
      <label>Hva skal stå i overskriften?
        <input maxLength={120} value={title} onChange={event => setTitle(event.target.value)}/>
      </label>
      <label>Hva skal skje?
        <textarea maxLength={1200} value={activity} onChange={event => setActivity(event.target.value)}/>
      </label>
      <label>Er det et bestemt klokkeslett?
        <input maxLength={120} value={timing} onChange={event => setTiming(event.target.value)}/>
      </label>
      <label>Hva må beboerne gjøre?
        <textarea maxLength={500} value={residentAction} onChange={event => setResidentAction(event.target.value)}/>
      </label>
      <button type="button" disabled={title.trim().length<2||activity.trim().length<3} onClick={review}>Se over beboermeldingen</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
