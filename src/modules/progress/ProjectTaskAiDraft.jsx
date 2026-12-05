import {useLayoutEffect,useRef,useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';

export default function ProjectTaskAiDraft({scope, project, people, plan, onVerify, onApply}) {
  const [title,setTitle]=useState('');
  const [trade,setTrade]=useState('');
  const [personId,setPersonId]=useState('');
  const [proposal,setProposal]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const pending=useRef(null);
  const latest=useRef(plan);
  useLayoutEffect(()=>{latest.current=plan;},[plan]);
  useLayoutEffect(()=>()=>pending.current?.abort(),[]);
  const person=people.find(item=>item.id===personId);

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
      if(latest.current!==proposal.basis)throw Error('Kladden er endret. Rediger forslaget og se over på nytt.');
      onApply({title:proposal.title,trade:proposal.trade,assigneeIds:proposal.person?[proposal.person.id]:[]},proposal.basis);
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
      </dl>
      <p>Se over oppgaven i planbyggeren. Velg periode og lagre fremdriftsplanen når den er klar.</p>
      <button type="button" className="secondary" disabled={busy} onClick={()=>{setProposal(null);setError('');}}>Rediger forslaget</button>
      <button type="button" disabled={busy} onClick={confirm}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
    </> : <>
      <label>Hva skal gjøres?<input maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>Hvilket fag gjelder oppgaven?<input maxLength={160} value={trade} onChange={e=>setTrade(e.target.value)}/></label>
      <label>Hvem skal delta?<select value={personId} onChange={e=>setPersonId(e.target.value)}>
        <option value="">Velg senere</option>
        {people.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <button type="button" disabled={!title.trim()||Boolean(personId&&!person)}
        onClick={()=>setProposal({basis:plan,title:title.trim(),trade:trade.trim(),person})}>Se over oppgaven</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
