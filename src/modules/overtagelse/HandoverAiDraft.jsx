import {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, projectHandoverDraftHelp} from '../../../supabase/functions/_shared/product-help.mjs';

export default function HandoverAiDraft({projectId, projectName, handover, setHandover, readOnly, guideScope}) {
  const latest = useRef({handover, readOnly});
  useLayoutEffect(() => { latest.current = {handover, readOnly}; });
  if (readOnly || !projectId) return null;
  const suggestion = {
    ...projectHandoverDraftHelp,
    answer: projectHandoverDraftHelp.steps.join(' '),
    guide: scope => <HandoverProposal {...scope} projectName={projectName} latest={latest} setHandover={setHandover}/>,
  };
  return <WorkspacePopupHelp key={projectId} workspace="overtagelse" label="Overtagelse"
    guideKey={guideScope && `handover:${guideScope.key}`} guideCompanyId={guideScope?.companyId}
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function HandoverProposal({companyId,userId,projectName,latest,setHandover}) {
  const [observation,setObservation] = useState('');
  const [followUp,setFollowUp] = useState('');
  const [proposal,setProposal] = useState(null);
  const [busy,setBusy] = useState(false);
  const [applied,setApplied] = useState(false);
  const [error,setError] = useState('');
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function review() {
    const addition = [
      observation.trim() && `Sluttbefaring: ${observation.trim()}`,
      followUp.trim() && `Videre oppfølging: ${followUp.trim()}`,
    ].filter(Boolean).join('\n');
    setProposal({basis:latest.current.handover,addition});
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
      if (context?.can_use !== true || context.company_id !== companyId || context.user_id !== userId) {
        throw new Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if (latest.current.readOnly || latest.current.handover !== proposal.basis) {
        throw new Error('Overtagelsen er endret. Rediger forslaget og se over kladden på nytt.');
      }
      setHandover(current => current === proposal.basis ? {
        ...current, kommentar:[current.kommentar,proposal.addition].filter(Boolean).join('\n\n'),
      } : current);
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
      <strong>Tillegg til merknadskladden i {projectName || 'dette prosjektet'}</strong>
      <p style={{whiteSpace:'pre-wrap'}}>{proposal.addition}</p>
      <p>Merknaden kan bli med i rapporten til kunden. Kontroller teksten før du lagrer.</p>
      {applied ? <p role="status">Merknaden ligger i skjemaet. Velg Lagre utkast når den er klar.</p> : <>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger forslaget</button>
        <button type="button" disabled={busy} onClick={apply}>{busy ? 'Kontrollerer kladden …' : 'OK, utfør'}</button>
      </>}
    </> : <>
      <label>Hva ble observert på sluttbefaringen?
        <textarea value={observation} maxLength={2000} onChange={event => setObservation(event.target.value)}/>
      </label>
      <label>Hva gjenstår, og hvem følger opp?
        <textarea value={followUp} maxLength={2000} onChange={event => setFollowUp(event.target.value)}/>
      </label>
      <button type="button" disabled={!observation.trim()&&!followUp.trim()} onClick={review}>Se over merknadskladden</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
