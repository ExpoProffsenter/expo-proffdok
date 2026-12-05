import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {portalAccessDraftHelp, helpLabels} from '../../../supabase/functions/_shared/product-help.mjs';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';

export default function PortalAccessAiDraft({
  project, access, accessRoleInfo, allowCustomer, message, onApply, validity,
}) {
  const targets = [
    {role:'Underleverandør', label:'Underentreprenørportal', recipients:access.filter(person => person.role === 'Underleverandør')},
  ];
  if (allowCustomer) targets.unshift({
    role:'Kun lesetilgang', label:'Kundeportal', recipients:[{name:project.customer,email:project.customerEmail}],
  });
  const options = targets.map(({role, label, recipients}) => ({
    role, label, rights:accessRoleInfo.find(item => item.role === role)?.text,
    recipients:recipients.filter(person => person.email).map(({name,email}) => ({name,email})),
  })).filter(item => item.rights);
  const snapshot = {project:project.projectName, options, validity, message};
  const latest = useRef(snapshot);
  useLayoutEffect(() => {latest.current = snapshot;});
  const suggestion = {
    ...portalAccessDraftHelp,
    answer:portalAccessDraftHelp.steps.join(' '),
    guide:scope => <AccessProposal {...scope} latest={latest} snapshot={snapshot} onApply={onApply}/>,
  };

  return <WorkspacePopupHelp workspace="tilgang" label="Deltakere og tilganger"
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function AccessProposal({companyId, userId, latest, snapshot, onApply}) {
  const labelId = useId();
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [proposedMessage, setProposedMessage] = useState(() => latest.current.message || '');
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);

  const option = snapshot.options.find(item => item.role === role);
  const recipient = option?.recipients.find(item => item.email === email);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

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
      if (JSON.stringify(latest.current) !== proposal.basis) {
        throw new Error('Prosjektet, mottakerne eller meldingen er endret. Velg Rediger kladden og kontroller forslaget på nytt.');
      }
      onApply(proposal.message);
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
      <label htmlFor={labelId}>Hvilken portal gjelder kladden?</label>
      <select id={labelId} value={role} onChange={event => {setRole(event.target.value);setEmail('');}}>
        <option value="">Velg portal</option>
        {snapshot.options.map(item => <option key={item.role} value={item.role}>{item.label}</option>)}
      </select>
      {option && <>
        {option.recipients.length > 0 && <label>Velg en registrert mottaker
          <select value={recipient?.email || ''} onChange={event => setEmail(event.target.value)}>
            <option value="">Velg eller skriv e-post</option>
            {option.recipients.map(person => <option key={person.email} value={person.email}>{person.name} ({person.email})</option>)}
          </select>
        </label>}
        <label>Hvem skal få tilgang? (e-post)<input type="email" value={email} maxLength={254}
          onChange={event => setEmail(event.target.value)}/></label>
        <label>Hva skal stå i meldingen?<textarea value={proposedMessage} maxLength={2000}
          onChange={event => setProposedMessage(event.target.value)}/></label>
        <button type="button" disabled={!validEmail || !proposedMessage.trim()} onClick={() => setProposal({
          basis:JSON.stringify(latest.current), option, email:email.trim(), name:recipient?.name,
          project:latest.current.project, validity:latest.current.validity, message:proposedMessage.trim(),
        })}>Se over tilgangskladden</button>
      </>}
    </> : <>
      <dl>
        <dt>Prosjekt</dt><dd>{proposal.project}</dd>
        <dt>Mottaker</dt><dd>{proposal.name ? `${proposal.name} (${proposal.email})` : proposal.email}</dd>
        <dt>Rolle</dt><dd>{proposal.option.label} · {proposal.option.role}</dd>
        <dt>Rettigheter</dt><dd>{proposal.option.rights}</dd>
        <dt>Gyldighet ved ordinær deling</dt><dd>{proposal.validity}</dd>
        <dt>Melding</dt><dd>{proposal.message}</dd>
      </dl>
      <p>Kladden fyller feltet Melding i e-post med tilgangslink. Mottaker og portal vises her for gjennomgang. Lenke, kode og utsending håndteres i den vanlige tilgangsvisningen.</p>
      {applied
        ? <p role="status">Meldingen er lagt i kladden. Gå tilbake til skjemaet for å se den.</p>
        : <><button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Rediger kladden</button>
          <button type="button" disabled={busy} onClick={apply}>{busy ? 'Kontrollerer kladden …' : 'OK, utfør'}</button></>}
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
