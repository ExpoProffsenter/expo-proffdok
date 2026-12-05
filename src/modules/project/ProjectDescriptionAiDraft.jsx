import React, {useId, useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, projectDescriptionHelp} from '../../../supabase/functions/_shared/product-help.mjs';

export default function ProjectDescriptionAiDraft({project, projectId, templates, setProject}) {
  const description = project.projectDescription || '';
  const latest = useRef(description);
  useLayoutEffect(() => {latest.current = description;}, [description]);
  const suggestion = {
    ...projectDescriptionHelp,
    answer: projectDescriptionHelp.steps.join(' '),
    guide: scope => <DescriptionProposal {...scope} description={description} latest={latest}
      templates={templates} setProject={setProject}/>,
  };
  return <WorkspacePopupHelp workspace="prosjektinfo" label="Prosjektbeskrivelse"
    guideKey={projectId && `project-description:${projectId}`}
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function DescriptionProposal({companyId,userId,description,latest,templates,setProject}) {
  const id = useId();
  const [templateIndex, setTemplateIndex] = useState('');
  const [work, setWork] = useState('');
  const [conditions, setConditions] = useState('');
  const [proposal, setProposal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function review() {
    const template = templateIndex ? templates[Number(templateIndex) - 1]?.text : '';
    const addition = [template, work.trim(), conditions.trim()].filter(Boolean).join('\n\n');
    if (addition) setProposal({basis:description, addition});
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
      if (latest.current !== proposal.basis) {
        throw new Error('Beskrivelsen er endret. Velg Rediger forslaget og se over kladden på nytt.');
      }
      setProject(current => {
        const currentText = current.projectDescription || '';
        if (currentText !== proposal.basis) return current;
        return {...current,projectDescription:[currentText,proposal.addition].filter(Boolean).join('\n\n')};
      });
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
      <strong>Forslag til tekst nederst i prosjektbeskrivelsen</strong>
      <p style={{whiteSpace:'pre-wrap'}}>{proposal.addition}</p>
      <p>Kunde og UE kan lese prosjektbeskrivelsen gjennom sine prosjektlenker. Kontroller at teksten kan deles.</p>
      {applied ? <p role="status">Teksten er lagt i beskrivelseskladden. Bruk prosjektets vanlige lagring.</p> : <>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger forslaget</button>
        <button type="button" disabled={busy} onClick={apply}>{busy ? 'Kontrollerer kladden …' : 'OK, utfør'}</button>
      </>}
    </> : <>
      <label htmlFor={id}>Vil du begynne med en standardtekst?</label>
      <select id={id} value={templateIndex} onChange={event => setTemplateIndex(event.target.value)}>
        <option value="">Ingen standardtekst</option>
        {templates.map(({label},index) => <option key={label} value={index + 1}>{label}</option>)}
      </select>
      <label>Hva skal leveres?<textarea value={work} maxLength={4000} onChange={event => setWork(event.target.value)}/></label>
      <label>Hva må kunde og UE vite før oppstart?<textarea value={conditions} maxLength={4000}
        onChange={event => setConditions(event.target.value)}/></label>
      <button type="button" disabled={!templateIndex && !work.trim() && !conditions.trim()} onClick={review}>Se over beskrivelsen</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
