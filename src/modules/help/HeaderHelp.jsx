import React,{useEffect,useRef,useState} from 'react';
import {CircleHelp} from 'lucide-react';
import WorkspacePanel from '../ui/WorkspacePanel.jsx';
import './headerHelp.css';
import CompanyAiHelp from './CompanyAiHelp.jsx';
import {WORK_PROFILE_EVENT,readCachedWorkProfileState} from '../access/workProfileClient.js';

// Help is an overlay: opening it must never navigate, save or remount the work.
export default function HeaderHelp({scopeKey,aiUserId,aiWorkspace,aiWorkspaceLabel,aiContextKey,children}){
 const [open,setOpen]=useState(false);
 const [helpVisited,setHelpVisited]=useState(false);
 const dialog=useRef(null);
 const activeCompany=useRef('');
 useEffect(()=>{
  setOpen(false);
  activeCompany.current=readCachedWorkProfileState().active_company_id;
  const onWorkProfile=event=>{
   const company=event.detail?.active_company_id;
   if(!company)return;
   if(activeCompany.current&&activeCompany.current!==company)setOpen(false);
   activeCompany.current=company;
  };
  window.addEventListener(WORK_PROFILE_EVENT,onWorkProfile);
  return()=>window.removeEventListener(WORK_PROFILE_EVENT,onWorkProfile);
 },[scopeKey]);
 useEffect(()=>{
  const node=dialog.current;
  if(open)node?.showModal();
  return()=>{if(node?.open)node.close();};
 },[open]);
 return <>
  <button type="button" className="secondary header-help-button" aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setHelpVisited(true);setOpen(true);}}><CircleHelp size={19} aria-hidden="true"/>Hjelp</button>
  {helpVisited&&<WorkspacePanel help={false} dialogRef={dialog} title="Hjelp" subtitle="VEILEDNING MENS DU ARBEIDER" className="header-help-panel" closeOnBackdrop={false} wide closeLabel="Lukk hjelp" onCancel={event=>event.stopPropagation()} onClose={event=>{event.stopPropagation();if(event.target===event.currentTarget)setOpen(false);}}>{aiUserId&&<CompanyAiHelp key={`${scopeKey}:${aiContextKey}`} userId={aiUserId} visible={open} workspace={aiWorkspace} workspaceLabel={aiWorkspaceLabel}/>}{open&&children}</WorkspacePanel>}
 </>;
}
