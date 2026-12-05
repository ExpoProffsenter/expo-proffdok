import {useId, useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import CompanyAiHelp from '../help/CompanyAiHelp.jsx';
import WorkspacePopupHelp, {WorkspaceHelpScope} from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, projectParticipantDraftHelp} from '../../../supabase/functions/_shared/product-help.mjs';

const participantTypes = Object.freeze([
  {value:'project_manager', label:'Prosjektleder', role:'Prosjektleder'},
  {value:'customer', label:'Kundekontakt', role:'Kunde'},
  {value:'subcontractor', label:'Underentreprenør', role:'Underentreprenør'},
  {value:'trade_lead', label:'Fagansvarlig', role:'Fagansvarlig'},
  {value:'controller', label:'Kontrollør', role:'Kontrollør'},
  {value:'other', label:'Annen prosjektinvolvert', role:''},
]);

export default function ProjectParticipantsAiDraft({projectId, projectName, fingerprint, readOnly, userId, onApply}) {
  const snapshot = {projectId, projectName:projectName || projectId, fingerprint, readOnly};
  const latest = useRef(snapshot);
  useLayoutEffect(() => {latest.current = snapshot;});
  const suggestion = {
    ...projectParticipantDraftHelp,
    answer:projectParticipantDraftHelp.steps.join(' '),
    guide:scope => <ParticipantProposal {...scope} snapshot={snapshot} latest={latest} onApply={onApply}/>,
  };
  if (readOnly || !userId) return null;
  const help = {Assistant:CompanyAiHelp,userId,key:`participants:${userId}:${projectId}`,workspace:'tilgang',label:'Prosjektinvolverte'};
  return <WorkspaceHelpScope help={help}><WorkspacePopupHelp workspace="tilgang" label="Prosjektinvolverte"
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/></WorkspaceHelpScope>;
}

function ParticipantProposal({companyId, userId, snapshot, latest, onApply}) {
  const typeId = useId();
  const [type, setType] = useState('');
  const [fields, setFields] = useState({name:'',company:'',role:'',email:'',phone:'',receive_email:false});
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);
  const selectedType = participantTypes.find(item => item.value === type);
  const validEmail = !fields.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim());
  const set = (key, value) => setFields(current => ({...current,[key]:value}));

  function chooseType(value) {
    const previous = participantTypes.find(item => item.value === type)?.role || '';
    const next = participantTypes.find(item => item.value === value);
    setType(value);
    setFields(current => ({...current,role:!current.role.trim() || current.role === previous ? next?.role || '' : current.role}));
  }

  async function apply() {
    if (pending.current || applied) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      const fresh = await getCompanyAiContext(controller.signal);
      if (controller.signal.aborted) return;
      if (fresh?.can_use !== true || fresh.company_id !== companyId || fresh.user_id !== userId) {
        throw new Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if (JSON.stringify(latest.current) !== proposal.basis || latest.current.readOnly) {
        throw new Error('Prosjektet eller kontaktlisten er endret. Rediger kladden og kontroller forslaget på nytt.');
      }
      onApply(proposal.participant, latest.current.fingerprint);
      setApplied(true);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause.message);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return <div className="company-ai-answer">
    {!proposal ? <>
      <label htmlFor={typeId}>Hvilken type deltaker skal legges til?</label>
      <select id={typeId} value={type} onChange={event => chooseType(event.target.value)}>
        <option value="">Velg type deltaker</option>
        {participantTypes.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
      {selectedType && <>
        <label>Navn<input value={fields.name} maxLength={160} onChange={event => set('name',event.target.value)}/></label>
        <label>Firma<input value={fields.company} maxLength={160} onChange={event => set('company',event.target.value)}/></label>
        <label>Rolle<input value={fields.role} maxLength={160} onChange={event => set('role',event.target.value)}/></label>
        <label>E-post<input type="email" value={fields.email} maxLength={254} onChange={event => set('email',event.target.value)}/></label>
        <label>Telefon<input type="tel" value={fields.phone} maxLength={80} onChange={event => set('phone',event.target.value)}/></label>
        <label><input type="checkbox" checked={fields.receive_email}
          onChange={event => set('receive_email',event.target.checked)}/> Ta personen med når prosjektmail senere sendes fra kontaktlisten</label>
        <button type="button" disabled={!fields.name.trim() || !validEmail} onClick={() => setProposal({
          basis:JSON.stringify(latest.current), type:selectedType.label,
          participant:{...fields,name:fields.name.trim(),company:fields.company.trim(),role:fields.role.trim(),
            email:fields.email.trim().toLowerCase(),phone:fields.phone.trim()},
        })}>Se over deltakerkladden</button>
      </>}
    </> : <>
      <dl>
        <dt>Prosjekt</dt><dd>{snapshot.projectName}</dd>
        <dt>Type</dt><dd>{proposal.type}</dd>
        <dt>Mottaker</dt><dd>{proposal.participant.name}{proposal.participant.email ? ` (${proposal.participant.email})` : ''}</dd>
        <dt>Firma</dt><dd>{proposal.participant.company || 'Ikke oppgitt'}</dd>
        <dt>Rolle</dt><dd>{proposal.participant.role || 'Ikke oppgitt'}</dd>
        <dt>Telefon</dt><dd>{proposal.participant.phone || 'Ikke oppgitt'}</dd>
        <dt>Prosjektmail</dt><dd>{proposal.participant.receive_email ? 'Ja, valgt i kontaktkladden' : 'Nei'}</dd>
      </dl>
      <p>OK, utfør legger bare personen i kontaktkladden. Det oppretter ingen portaltilgang, sender ingen invitasjon eller e-post og lagrer ikke kontaktlisten.</p>
      {applied
        ? <p role="status">Deltakeren er lagt i kladden. Kontroller feltene og bruk Lagre prosjektinvolverte.</p>
        : <><button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger kladden</button>
          <button type="button" disabled={busy} onClick={apply}>{busy ? 'Kontrollerer kladden …' : 'OK, utfør'}</button></>}
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
