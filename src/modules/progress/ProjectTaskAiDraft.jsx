import {useLayoutEffect,useRef,useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import {periodSessions} from '../kshms/kshmsProgressTimeline.mjs';

export default function ProjectTaskAiDraft({scope, project, people, plan, excludeSundays, onVerify, onApply}) {
  const [title,setTitle]=useState('');
  const [trade,setTrade]=useState('');
  const [personId,setPersonId]=useState('');
  const [period,setPeriod]=useState(null);
  const [proposal,setProposal]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const pending=useRef(null);
  const latest=useRef({plan,excludeSundays});
  useLayoutEffect(()=>{latest.current={plan,excludeSundays};},[plan,excludeSundays]);
  useLayoutEffect(()=>()=>pending.current?.abort(),[]);
  const person=people.find(item=>item.id===personId);

  function review() {
    setError('');
    try {
      if(period&&(!period.from||!period.to||!period.startTime||!period.endTime)) {
        throw Error('Velg startdato, sluttdato og begge klokkeslett.');
      }
      const sessions=period?periodSessions({...period,excludeSundays}):[];
      setProposal({basis:plan,title:title.trim(),trade:trade.trim(),person,period,sessions,excludeSundays});
    } catch(cause) {
      setError(cause.message);
    }
  }

  async function confirm() {
    if(pending.current)return;
    const controller=new AbortController();
    pending.current=controller;
    setBusy(true);
    setError('');
    try {
      await onVerify(proposal.person);
      if(controller.signal.aborted)return;
      const access=await getCompanyAiContext(controller.signal);
      if(controller.signal.aborted)return;
      if(access?.can_use!==true||access.company_id!==scope.companyId||access.user_id!==scope.userId){
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if(latest.current.plan!==proposal.basis||latest.current.excludeSundays!==proposal.excludeSundays) {
        throw Error('Kladden eller kalenderinnstillingen er endret. Rediger forslaget og se over på nytt.');
      }
      onApply({title:proposal.title,trade:proposal.trade,assigneeIds:proposal.person?[proposal.person.id]:[],sessions:proposal.sessions},proposal.basis);
    } catch(cause) {
      if(!controller.signal.aborted)setError(cause.message);
    } finally {
      if(!controller.signal.aborted){pending.current=null;setBusy(false);}
    }
  }

  return <div className="company-ai-answer">
    {proposal ? <>
      <dl>
        <dt>Prosjekt</dt><dd>{project}</dd>
        <dt>Oppgave</dt><dd>{proposal.title}</dd>
        <dt>Fag</dt><dd>{proposal.trade||'Ikke valgt'}</dd>
        <dt>Deltaker</dt><dd>{proposal.person?.name||'Ikke valgt'}</dd>
        <dt>Periode</dt><dd>{proposal.period
          ? `${proposal.period.from.split('-').reverse().join('.')}–${proposal.period.to.split('-').reverse().join('.')} · ${proposal.period.startTime}–${proposal.period.endTime} · ${proposal.sessions.length} arbeidsøkter`
          : 'Velges senere'}</dd>
      </dl>
      <p>Se over oppgaven og eventuelle arbeidsøkter i planbyggeren. Lagre fremdriftsplanen når den er klar.</p>
      <button type="button" className="secondary" disabled={busy} onClick={()=>{setProposal(null);setError('');}}>Rediger forslaget</button>
      <button type="button" disabled={busy} onClick={confirm}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
    </> : <>
      <label>Hva skal gjøres?<input maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>Hvilket fag gjelder oppgaven?<input maxLength={160} value={trade} onChange={e=>setTrade(e.target.value)}/></label>
      <label>Hvem skal delta?<select value={personId} onChange={e=>setPersonId(e.target.value)}>
        <option value="">Velg senere</option>
        {people.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label><input type="checkbox" checked={Boolean(period)} onChange={e=>{
        setPeriod(e.target.checked?{from:'',to:'',startTime:'08:00',endTime:'16:00'}:null);
        setError('');
      }}/> Legg til én planlagt periode</label>
      {period&&<fieldset><legend>Planlagt periode</legend>
        <label>Startdato<input type="date" value={period.from}
          onChange={e=>setPeriod({...period,from:e.target.value,to:period.to||e.target.value})}/></label>
        <label>Sluttdato<input type="date" min={period.from} value={period.to}
          onChange={e=>setPeriod({...period,to:e.target.value})}/></label>
        <label>Fra kl.<input type="time" value={period.startTime}
          onChange={e=>setPeriod({...period,startTime:e.target.value})}/></label>
        <label>Til kl.<input type="time" value={period.endTime}
          onChange={e=>setPeriod({...period,endTime:e.target.value})}/></label>
        <p>{excludeSundays?'Søndager er utelatt. Lørdager er med.':'Perioden omfatter alle datoene, også helg.'}</p>
      </fieldset>}
      <button type="button" disabled={!title.trim()||Boolean(personId&&!person)} onClick={review}>Se over oppgaven</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
