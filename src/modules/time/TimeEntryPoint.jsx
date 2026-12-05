import React,{Suspense,useEffect,useRef,useState} from 'react';
import {Clock,ArrowRight,Settings} from 'lucide-react';
import DeviationDialog from '../deviations/DeviationDialog.jsx';
import {createTimeSession} from './timeTransport.js';
import {dateLabel} from './timeCore.mjs';
import './time.css';
const TimeManagement=React.lazy(()=>import('./TimeManagement.jsx'));
const TimeSheet=React.lazy(()=>import('./TimeSheet.jsx'));
export function HrTimeEntry({context}){
 const [open,setOpen]=useState(false);return <article className="hr-workspace-card time-entry-card"><span className="hr-workspace-icon"><Clock aria-hidden="true"/></span><h3>Timer og utlegg</h3><p>Kontroller innleverte uker. Firmaets timeansvarlige tilpasser kategorier, ansattnumre og lønnseksport.</p><button type="button" className="secondary" onClick={()=>setOpen(true)}>Åpne timer og utlegg <ArrowRight size={17}/></button>{open&&<DeviationDialog title="Timer og utlegg" context={'HR · '+(context.company_name||'Aktivt firma')} closeLabel="Lukk timeadministrasjon" onClose={()=>setOpen(false)}><Suspense fallback={<p>Henter timeadministrasjon …</p>}><TimeManagement key={context.company_id+':'+context.user_id} context={context}/></Suspense></DeviationDialog>}</article>;
}
export function PersonalTimeCard({context,access,onOpen}){
 const tasks=access?.allowed&&access.tasks?.context?.company_id===context.company_id&&access.tasks.context.user_id===context.user_id?access.tasks:null;
 if(!tasks)return null;
 return <article className="personal-card time-personal-card"><div className="personal-card-icon"><Clock aria-hidden="true"/></div><span className="personal-card-eyebrow">MIN ARBEIDSHVERDAG</span><h3>Mine timer og utlegg</h3><p>Før arbeidstid, fravær, reise og utlegg. Send uken til godkjenning når du er ferdig.</p>{tasks?.missing_week&&<p className="time-task" role="status">Oppgave: Lever uken fra {dateLabel(tasks.missing_week)}.</p>}{tasks?.returned_count>0&&<p className="time-task">{tasks.returned_count} uker trenger retting.</p>}<button type="button" className="secondary" onClick={onOpen}>Før timer og utlegg <ArrowRight size={17}/></button></article>;
}
export default function PersonalTimeWorkspace({context,sharedAiVisible}){
 const [mode,setMode]=useState('own'),[tasks,setTasks]=useState(null),[missingWeek,setMissingWeek]=useState(null),[error,setError]=useState('');const id=useRef(0);
 useEffect(()=>{let alive=true;const s=createTimeSession(context);const refresh=async()=>{const ticket=++id.current;s.invalidate();setTasks(null);try{if(document.visibilityState!=='hidden'){const r=await s.call('time_tasks_get');if(alive&&ticket===id.current)setTasks(r);}}catch(e){if(alive&&ticket===id.current)setError(e.message);}};refresh();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);return()=>{alive=false;id.current++;s.dispose();window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[context.company_id,context.user_id]);
 return <div>{error&&<p className="time-error" role="alert">{error}</p>}{tasks?.missing_week&&mode==='own'&&<div className="time-task-banner"><strong>Oppgave: Uken fra {dateLabel(tasks.missing_week)} er ikke levert.</strong><button type="button" className="secondary" onClick={()=>setMissingWeek(tasks.missing_week)}>Åpne uken som mangler</button></div>}{tasks?.can_manage&&<nav className="time-tabs" aria-label="Mine timer eller timeadministrasjon"><button type="button" className={mode==='own'?'active':'secondary'} onClick={()=>setMode('own')}><Clock size={17}/>Mine timer</button><button type="button" className={mode==='management'?'active':'secondary'} onClick={()=>setMode('management')}><Settings size={17}/>Timeadministrasjon{tasks.review_count?' ('+tasks.review_count+')':''}</button></nav>}<Suspense fallback={<p role="status">Henter timer og utlegg …</p>}>{mode==='management'&&tasks?.can_manage?<TimeManagement key={context.company_id+':'+context.user_id} context={context}/>:<TimeSheet key={context.company_id+':'+context.user_id+':'+(missingWeek||'current')} context={context} initialWeek={missingWeek} sharedAiVisible={sharedAiVisible}/>}</Suspense></div>;
}
