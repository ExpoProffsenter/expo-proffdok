import {useLayoutEffect,useRef,useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import {newPlanId, periodSessions, replaceBand} from '../kshms/kshmsProgressTimeline.mjs';
import ProjectTaskSource from './ProjectTaskSource.jsx';
import {projectTaskSourceLabel} from './projectTaskSource.mjs';

const emptyTask = () => ({id:newPlanId(),title:'',trade:'',personId:'',periods:[]});

export default function ProjectTaskAiDraft({scope, project, people, plan, excludeSundays, onVerify, onApply, onPresenceChange}) {
  const [tasks,setTasks]=useState(()=>[emptyTask()]);
  const [active,setActive]=useState(0);
  const [proposal,setProposal]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const pending=useRef(null);
  const latest=useRef({plan,excludeSundays});
  useLayoutEffect(()=>{latest.current={plan,excludeSundays};},[plan,excludeSundays]);
  useLayoutEffect(()=>()=>pending.current?.abort(),[]);
  useLayoutEffect(()=>{
    onPresenceChange?.(true);
    return ()=>onPresenceChange?.(false);
  },[onPresenceChange]);
  const {title,trade,personId,periods,source}=tasks[active];
  const hasEmptyTask=tasks.length===1&&!title&&!trade&&!personId&&!periods.length&&!source;
  const sourceCapacity=Math.max(0,500-plan.activities.length-(hasEmptyTask?0:tasks.length));

  function importSourceTasks(candidates) {
    if(!candidates.length||candidates.length>sourceCapacity)return;
    const imported=candidates.map(candidate=>({...emptyTask(),title:candidate.title,source:candidate}));
    setTasks(current=>hasEmptyTask?imported:[...current,...imported]);
    setActive(hasEmptyTask?0:tasks.length);
    setError('');
  }

  function editTask(update) {
    setError('');
    setTasks(current=>current.map((task,index)=>index===active ? {...task,...update} : task));
  }

  function editPeriod(id,update) {
    editTask({periods:periods.map(period=>period.id===id ? {...period,...update} : period)});
  }

  function review() {
    setError('');
    const reviewed=[];
    for(const [taskIndex,task] of tasks.entries()) {
      let sessions=[];
      const reviewedPeriods=[];
      const person=people.find(item=>item.id===task.personId);
      const prefix=tasks.length>1 ? `Oppgave ${taskIndex+1}. ` : '';
      if(!task.title.trim()||(task.personId&&!person)) {
        setActive(taskIndex);
        setError(prefix+(!task.title.trim()?'Skriv hva som skal gjøres.':'Velg en tilgjengelig deltaker.'));
        return;
      }
      for(const [index,period] of task.periods.entries()) {
        try {
          if(!period.from||!period.to||!period.startTime||!period.endTime) {
            throw Error('Velg startdato, sluttdato og begge klokkeslett.');
          }
          const periodRows=periodSessions({...period,excludeSundays});
          sessions=replaceBand({sessions},null,periodRows).sessions;
          reviewedPeriods.push({...period,count:periodRows.length});
        } catch(cause) {
          setActive(taskIndex);
          setError(`${prefix}Periode ${index+1}. ${cause.message}`);
          return;
        }
      }
      reviewed.push({id:task.id,title:task.title.trim(),trade:task.trade.trim(),person,periods:reviewedPeriods,sessions,source:task.source});
    }
    setProposal({basis:plan,tasks:reviewed,excludeSundays});
  }

  async function confirm() {
    if(pending.current)return;
    const controller=new AbortController();
    pending.current=controller;
    setBusy(true);
    setError('');
    try {
      await onVerify(proposal.tasks.flatMap(task=>task.person?[task.person]:[]));
      if(controller.signal.aborted)return;
      const access=await getCompanyAiContext(controller.signal);
      if(controller.signal.aborted)return;
      if(access?.can_use!==true||access.company_id!==scope.companyId||access.user_id!==scope.userId){
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if(latest.current.plan!==proposal.basis||latest.current.excludeSundays!==proposal.excludeSundays) {
        throw Error('Kladden eller kalenderinnstillingen er endret. Rediger forslaget og se over på nytt.');
      }
      onApply(proposal.tasks.map(task=>({title:task.title,trade:task.trade,assigneeIds:task.person?[task.person.id]:[],sessions:task.sessions})),proposal.basis);
    } catch(cause) {
      if(!controller.signal.aborted)setError(cause.message);
    } finally {
      if(!controller.signal.aborted){pending.current=null;setBusy(false);}
    }
  }

  return <div className="company-ai-answer">
    {proposal ? <>
      <dl><dt>Prosjekt</dt><dd>{project}</dd></dl>
      {proposal.tasks.map((task,index)=><section key={task.id} aria-label={`Oppgave ${index+1}`}>
      <dl>
        <dt>Oppgave</dt><dd>{task.title}</dd>
        {task.source&&<><dt>{projectTaskSourceLabel(task.source)}</dt><dd>{task.source.text}</dd>
          {task.source.deadline&&<><dt>Frist i referatet</dt><dd>{task.source.deadline}</dd></>}</>}
        <dt>Fag</dt><dd>{task.trade||'Ikke valgt'}</dd>
        <dt>Deltaker</dt><dd>{task.person?.name||'Ikke valgt'}</dd>
        <dt>Planlagte perioder</dt><dd>{task.periods.length ? <ul>
          {task.periods.map(period=><li key={period.id}>
            {`${period.from.split('-').reverse().join('.')}–${period.to.split('-').reverse().join('.')} · ${period.startTime}–${period.endTime} · ${period.count} ${period.count===1?'arbeidsøkt':'arbeidsøkter'}`}
          </li>)}
        </ul> : 'Velges senere'}</dd>
      </dl>
      {proposal.tasks.length>1&&<button type="button" className="secondary" disabled={busy}
        onClick={()=>{setActive(index);setProposal(null);setError('');}}>Rediger oppgave {index+1}</button>}
      </section>)}
      <p>Se over oppgavene og arbeidsøktene. Bruk Lagre fremdriftsplan når kladden er klar.</p>
      {proposal.tasks.length===1&&<button type="button" className="secondary" disabled={busy} onClick={()=>{setProposal(null);setError('');}}>Rediger forslaget</button>}
      <button type="button" disabled={busy} onClick={confirm}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
    </> : <>
      <ProjectTaskSource capacity={sourceCapacity} onImport={importSourceTasks}/>
      {tasks.length>1&&<label>Oppgave i kladden<select value={active} onChange={e=>{setActive(Number(e.target.value));setError('');}}>
        {tasks.map((task,index)=><option key={task.id} value={index}>{index+1}. {task.title.trim()||'Ny oppgave'}</option>)}
      </select></label>}
      <label>Hva skal gjøres?<input maxLength={200} value={title} onChange={e=>editTask({title:e.target.value})}/></label>
      {source&&<p>{projectTaskSourceLabel(source)}: {source.text}</p>}
      <label>Hvilket fag gjelder oppgaven?<input maxLength={160} value={trade} onChange={e=>editTask({trade:e.target.value})}/></label>
      <label>Hvem skal delta?<select value={personId} onChange={e=>editTask({personId:e.target.value})}>
        <option value="">Velg senere</option>
        {people.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      {periods.map((period,index)=><fieldset key={period.id}>
        <legend>Planlagt periode {index+1}</legend>
        <label>Startdato<input type="date" value={period.from}
          onChange={e=>editPeriod(period.id,{from:e.target.value,to:period.to||e.target.value})}/></label>
        <label>Sluttdato<input type="date" min={period.from} value={period.to}
          onChange={e=>editPeriod(period.id,{to:e.target.value})}/></label>
        <label>Fra kl.<input type="time" value={period.startTime}
          onChange={e=>editPeriod(period.id,{startTime:e.target.value})}/></label>
        <label>Til kl.<input type="time" value={period.endTime}
          onChange={e=>editPeriod(period.id,{endTime:e.target.value})}/></label>
        <button type="button" className="secondary" onClick={()=>{
          editTask({periods:periods.filter(item=>item.id!==period.id)});
        }}>Fjern periode {index+1}</button>
      </fieldset>)}
      {periods.length>0&&<p>{excludeSundays?'Søndager er utelatt. Lørdager er med.':'Periodene omfatter alle datoene, også helg.'}</p>}
      <button type="button" className="secondary" onClick={()=>{
        const period={id:newPlanId(),from:'',to:'',startTime:'08:00',endTime:'16:00'};
        editTask({periods:[...periods,period]});
      }}>Legg til periode</button>
      {tasks.length>1&&<button type="button" className="secondary" onClick={()=>{
        setTasks(current=>current.filter((_,index)=>index!==active));
        setActive(Math.max(0,active-1));
        setError('');
      }}>Fjern denne oppgaven</button>}
      <button type="button" className="secondary" disabled={!title.trim()||plan.activities.length+tasks.length>=500}
        onClick={()=>{setTasks(current=>[...current,emptyTask()]);setActive(tasks.length);setError('');}}>Legg til oppgave</button>
      <button type="button" disabled={tasks.length===1&&!title.trim()} onClick={review}>
        {tasks.length===1?'Se over oppgaven':'Se over oppgavene'}
      </button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
