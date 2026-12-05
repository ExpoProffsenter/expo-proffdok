import {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, hrOnboardingHelp} from '../../../supabase/functions/_shared/product-help.mjs';
import {validateHrTemplate} from './hrConversationTemplates.mjs';

const stages = [
  {id:'intro',label:'Første arbeidsuke',prompt:'Hva bør vi gå gjennom først for at du skal komme trygt i gang?'},
  {id:'followup',label:'Oppfølging etter første måned',prompt:'Hva fungerer godt nå, og hva trenger du fortsatt mer øvelse i?'},
  {id:'new-task',label:'Opplæring i en ny arbeidsoppgave',prompt:'Hvilke trinn i oppgaven vil du øve på sammen med en erfaren kollega?'},
];
const topics = [
  {id:'safety',label:'Sikkerhet og rutiner',questions:[
    'Hvilke sikkerhetsrutiner, verneutstyr og stoppregler må være avklart?',
    'Hvilke rutiner skal vises i praksis, og hvem følger opp?',
  ]},
  {id:'tools',label:'Verktøy og arbeidsmåte',questions:[
    'Hvilke verktøy, sjekklister og arbeidsbeskrivelser trenger du en gjennomgang av?',
    'Hvilken arbeidsoppgave skal øves på, med hvem og innen når?',
  ]},
  {id:'support',label:'Støtte og samarbeid',questions:[
    'Hvilke kontaktpersoner eller arbeidsmåter trenger du å bli kjent med?',
    'Hvem kan hjelpe under øving, og når tar dere en ny gjennomgang?',
  ]},
];

export default function HrOnboardingAiDraft({companyId,userId,basis,readAccess,onApply}) {
  const latest = useRef({basis,readAccess,onApply});
  useLayoutEffect(() => {latest.current = {basis,readAccess,onApply};});
  const suggestion = {
    ...hrOnboardingHelp,
    answer:hrOnboardingHelp.steps.join(' '),
    guide: scope => <OnboardingProposal {...scope} targetCompany={companyId} targetUser={userId} latest={latest}/>,
  };
  return <WorkspacePopupHelp workspace="hr_templates" label="Samtalemaler"
    guideKey={`hr-onboarding:${companyId}:${userId}`} guideCompanyId={companyId} guideWorkspace="hr"
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function OnboardingProposal({companyId,userId,targetCompany,targetUser,latest,close}) {
  const [stageId,setStageId] = useState('');
  const [selected,setSelected] = useState([]);
  const [proposal,setProposal] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function review() {
    const stage = stages.find(item => item.id === stageId);
    const focus = topics.filter(topic => selected.includes(topic.id));
    const question = (topic,prompt,phase) => ({id:crypto.randomUUID(),topic,prompt,phase,required:false});
    const content = validateHrTemplate({
      title:stage.label,
      kind:'followup',
      intro:'Bruk spørsmålene til å planlegge generell opplæring. Avklar hva som skal øves på og når dere følger opp.',
      questions:[
        question('Oppstart',stage.prompt,'preparation'),
        ...focus.flatMap(topic => topic.questions.map((prompt,index) => question(topic.label,prompt,index===0?'preparation':'meeting'))),
        question('Neste oppfølging','Hvilke oppgaver øver dere videre på, hvem følger opp og når møtes dere igjen?','meeting'),
      ],
    });
    setProposal({basis:latest.current.basis,content});
    setError('');
  }

  async function apply() {
    if (pending.current || !proposal) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError('');
    try {
      const context = await getCompanyAiContext(request.signal);
      if (request.signal.aborted) return;
      if (context?.can_use !== true || context.company_id !== companyId || context.user_id !== userId ||
          companyId !== targetCompany || userId !== targetUser) {
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      const access = await latest.current.readAccess();
      if (request.signal.aborted) return;
      if (access?.context?.administer !== true || access.context.company_id !== companyId || access.context.user_id !== userId) {
        throw Error('Du har ikke lenger tilgang til å administrere samtalemaler.');
      }
      if (latest.current.basis !== proposal.basis || !latest.current.onApply(proposal.content)) {
        throw Error('Den åpne malen er endret. Gå tilbake og se over et nytt forslag.');
      }
      close?.();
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
      <strong>{proposal.content.title}</strong>
      <p>{proposal.content.intro}</p>
      <ul>{proposal.content.questions.map(row => <li key={row.id}>{row.prompt}</li>)}</ul>
      <p>Opprett en ny kladd i Samtalemaler. Gå gjennom spørsmålene i vanlig skjema før Lagre mal.</p>
      <button type="button" className="secondary" disabled={busy} onClick={() => {setError('');setProposal(null);}}>Rediger forslaget</button>
      <button type="button" disabled={busy} onClick={apply}>{busy?'Kontrollerer tilgangen …':'OK, utfør'}</button>
    </> : <>
      <label>Hva skal malen brukes til?
        <select value={stageId} onChange={event => setStageId(event.target.value)}>
          <option value="">Velg oppstart eller opplæring</option>
          {stages.map(stage => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>
      </label>
      <fieldset><legend>Hvilke temaer vil du ta opp?</legend>
        {topics.map(topic => <label key={topic.id}>
          <input type="checkbox" checked={selected.includes(topic.id)} onChange={event =>
            setSelected(current => event.target.checked ? [...current,topic.id] : current.filter(id => id!==topic.id))}/>
          {topic.label}
        </label>)}
      </fieldset>
      <button type="button" disabled={!stageId||!selected.length} onClick={review}>Se over oppstartsmalen</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
