import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import assert from 'node:assert/strict';import {build} from 'vite';import react from '@vitejs/plugin-react';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');let checks=0;const eq=(a,b,l)=>{assert.deepEqual(a,b,l);checks++;};
const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'project-plan-')),entry=path.join(temp,'entry.jsx');
fs.writeFileSync(entry,`import React from '${cwd}/node_modules/react/index.js';import {createRoot} from '${cwd}/node_modules/react-dom/client.js';import Planner from '${cwd}/src/modules/progress/ProjectProgressPlanner.jsx';import Personal from '${cwd}/src/modules/personal/PersonalPage.jsx';import CompanyAiHelp from '${cwd}/src/modules/help/CompanyAiHelp.jsx';import HeaderHelp from '${cwd}/src/modules/help/HeaderHelp.jsx';import {WorkspaceHelpScope} from '${cwd}/src/modules/help/WorkspacePopupHelp.jsx';const root=createRoot(document.getElementById('app'));window.render=(mode='project')=>root.render(mode==='off'?null:mode==='personal'?React.createElement(Personal,{key:window.company,context:{...window.context(),personal_page:true,company_hr:true,company_kshms:false},userId:window.actor,authUser:{id:window.actor},hrContext:null}):React.createElement(WorkspaceHelpScope,{help:{Assistant:CompanyAiHelp,userId:window.actor,key:window.company,workspace:'fremdrift'}},React.createElement(HeaderHelp,{scopeKey:window.company,aiUserId:window.actor,aiWorkspace:'fremdrift'}),React.createElement(Planner,{key:window.company,projectId:'project'})));window.render();`);
const result=await build({root:cwd,configFile:false,logLevel:'silent',define:{'import.meta.env.VITE_EXPO_BACKEND_TARGET':'"sandbox"'},plugins:[react(),{name:'synthetic',enforce:'pre',resolveId(id){if(id==='https://esm.sh/jspdf@2.5.1')return '\0pdf';if(id.endsWith('/appSupabaseClientRegistry.js'))return '\0client';if(id.endsWith('/salesSupabase.js'))return '\0sales';},load(id){if(id==='\0pdf')return `export {jsPDF} from '${process.env.KSHMS_JSPDF_PATH}';`;if(id==='\0client')return 'export const getAppSupabaseClient=()=>window.client';if(id==='\0sales')return 'export const createDefaultSalesSupabaseClient=()=>window.client;export const getSalesSupportCompanyId=()=>null';}}],build:{write:false,minify:false,cssCodeSplit:false,rollupOptions:{input:entry,output:{inlineDynamicImports:true}}}});
const js=result.output.find(x=>x.type==='chunk').code,css=result.output.filter(x=>x.fileName.endsWith('.css')).map(x=>x.source).join('\n');
const logo=fs.readFileSync('public/brands/ringside-rorleggerbedrift.png');
const server=http.createServer((req,res)=>{if(req.url==='/logo.png'){res.setHeader('Content-Type','image/png');res.end(logo);return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:15px Arial;margin:12px}button{padding:10px}${css}</style><div id="app"></div><script type="module">${js.replaceAll('</script','<\\/script')}</script>`);});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});page=await browser.newPage({viewport:{width:1280,height:950}});page.setDefaultTimeout(7000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.addInitScript(()=>{
  window.company='firm';window.actor='owner';window.aiAllowed=true;window.writeAllowed=true;window.locked=false;window.denied=false;window.hold=false;window.waiters=[];window.calls=[];window.writes=0;window.aiCalls=[];window.simple=false;window.expired=false;
  window.saved=JSON.parse(sessionStorage.getItem('project-plan')||'null')||{id:'project',company_id:'firm',revision:0,locked:false,customerVisible:false,plan:{version:1,excludeSundays:true,activities:[],source:null}};
  window.context=()=>({company_id:window.company,user_id:window.actor,enabled:true});
  window.client={auth:{getUser:async()=>({data:{user:{id:window.actor}}})},
  functions:{invoke:async(name,{body})=>{
   if(name!=='company-ai')throw Error('Unexpected function '+name);
   window.aiCalls.push(structuredClone(body));
   return {data:body.action==='draft_workflow'?{draft:{activities:[{title:'Planlegg rørmontasje',trade:'Rørlegger'}]}}:{allowed:window.writeAllowed}};
  }},
  rpc(name,args){
   if(name==='company_ai_context')return {abortSignal:async()=>({data:{...window.context(),can_use:window.aiAllowed}})};
   return window.client.progressRpc(name,args);
  },progressRpc:async(name,args)=>{
   window.calls.push({name,args:structuredClone(args)});if(window.denied)return {error:{code:'42501',message:'Tilgang tilbakekalt'}};
   const context=window.context();if(name==='project_progress_plan_write_allowed')return {data:window.writeAllowed&&!window.locked};if(name==='work_profile_company_profile')return {data:{companyId:window.company,companyName:'Aktivt kursfirma',logoUrl:location.origin+'/logo.png'}};
   if(name==='project_progress_editor'){
    if(window.company!=='firm')return {error:{message:'Feil arbeidsprofil'}};
    if(args.p_plan){if(window.locked)return {error:{message:'Låst'}};if(args.p_revision!==window.saved.revision)return {error:{code:'PT409',message:'Planen er endret i en annen økt'}};window.writes++;window.saved={...window.saved,revision:window.saved.revision+1,plan:structuredClone(args.p_plan),customerVisible:args.p_customer_visible};sessionStorage.setItem('project-plan',JSON.stringify(window.saved));}
    const data={context,record:{...structuredClone(window.saved),locked:window.locked},people:[{id:'owner',name:'Kursleder'},...(!window.hideWorker?[{id:'worker',name:'Kursmontør'}]:[])]};if(window.hold)return new Promise(resolve=>window.waiters.push(()=>resolve({data})));return {data};
   }
   if(name==='project_progress_mine'){
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo'}).format(new Date());const own=window.saved.plan.activities.filter(a=>a.assigneeIds?.includes(window.actor));const record=own.length&&!window.expired?{...structuredClone(window.saved),title:'Mitt VVS-prosjekt',reference:'KURS',plan:{...window.saved.plan,activities:own}}:null;
    if(args.p_id&&!record)return {error:{message:'Ingen aktive oppgaver'}};return {data:{context,record,active_date:today,plans:record?[{...record,first_date:today,last_date:today}]:[],next:null}};
   }
   if(name==='get_sales_offer_by_token')return {data:{offer:{accepted_payload:{version_snapshot:{lines:[{mainPostId:'rorlegger',mainPostTitle:'Rørlegger',title:'Rørarbeid'}]},selected_options:[{mainPostId:'rorlegger',mainPostTitle:'Rørlegger',title:'Ekstra servant'}]}}}};
   if(name.startsWith('hr_'))return {data:{context,employees:[],groups:[],task:null}};throw Error('Unexpected RPC '+name);
  },from:table=>{const query={select:()=>query,eq:()=>query,order:()=>query,then:resolve=>resolve({data:[]}),maybeSingle:async()=>({data:table==='projects'?{id:'project',title:'Kursprosjekt',data:{company:{name:'GAMMELT FIRMA',logoUrl:'/wrong-logo.png'},project:{projectName:'Kursprosjekt',workflowType:window.simple?'simple_order':'project',salesOrigin:{publicToken:'offer',requestRef:'KURS-1'}}}}:{plan:structuredClone(window.saved.plan)}})};return query;}};
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/');const button=n=>page.getByRole('button',{name:n,exact:true}),builder=()=>page.locator('dialog.ks-plan-expanded[open]'),drawer=()=>page.getByRole('dialog',{name:'Rediger arbeidsoperasjon'}),draft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('expo:project-progress-draft:')))||'null'));
 const options=async()=>{const d=builder().locator(':scope .module-guide').first();if(await d.getAttribute('open')===null)await d.locator(':scope > summary').click();};
 await builder().waitFor();
 await page.setViewportSize({width:390,height:850});
 const sharedEntry=()=>builder().locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true});
 const shared=()=>builder().locator(':scope > .pd-ai-side-panel');
 await sharedEntry().click();
 await shared().getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 await shared().getByLabel('Hva skal gjøres?').fill('Ubekreftet oppgave i felles KI');
 await shared().getByRole('button',{name:'Se over oppgaven'}).click();
 eq(await draft(),null,'shared wizard does not write before confirmation');
 await button('Lukk planbygger').evaluate(node=>node.click());
 await shared().waitFor({state:'detached'});
 await button('Åpne fremdriftsplan').click();
 await sharedEntry().click();
 await shared().getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 eq(await shared().getByLabel('Hva skal gjøres?').inputValue(),'','reopening the planner clears the pending AI task');
 await shared().getByLabel('Hva skal gjøres?').fill('Bekreftet oppgave fra felles KI');
 await shared().getByRole('button',{name:'Se over oppgaven'}).click();
 await shared().getByRole('button',{name:'OK, utfør'}).click();
 await drawer().waitFor();
 eq((await draft()).plan.activities[0].title,'Bekreftet oppgave fra felles KI');
 eq(await page.evaluate(()=>window.writes),0,'the shared guide fills the ordinary draft without saving');
 await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();
 await button('Angre').click();
 await options();
 await button('Hent lagret plan').click();
 await builder().waitFor();
 eq(await draft(),null,'original work surface can discard the draft');
 await sharedEntry().click();
 await shared().getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 await shared().getByLabel('Hva skal gjøres?').fill('Eksisterende oppgave i veiviseren');
 await shared().getByText('Hent oppgaver fra referat',{exact:true}).click();
 const source=shared().getByLabel('Referatutdrag');
 await source.fill('Dato for møtet: 04.12.2026\n- Oppgave: Avklar rørtrasé; frist: 18.12.2026\nTiltak: Kontroller ventiler');
 await shared().getByRole('button',{name:'Finn oppgaver',exact:true}).click();
 const importSelected=shared().getByRole('button',{name:'Legg valgte i oppgavekladden',exact:true});
 eq(await importSelected.isEnabled(),false,'no tasks selected by default');
 await shared().getByRole('checkbox',{name:'Avklar rørtrasé',exact:true}).check();
 await source.fill('Dato for møtet: 04.12.2026\n- Oppgave: Avklar ny rørtrasé; frist: 18.12.2026\nTiltak: Kontroller ventiler');
 eq(await importSelected.count(),0,'editing the excerpt invalidates the proposed selection');
 await shared().getByRole('button',{name:'Finn oppgaver',exact:true}).click();
 await shared().getByRole('checkbox',{name:'Avklar ny rørtrasé',exact:true}).check();
 await importSelected.click();
 eq(await shared().getByLabel('Hva skal gjøres?').inputValue(),'Avklar ny rørtrasé');
 await shared().getByRole('button',{name:'Se over oppgavene',exact:true}).click();
 await shared().getByText('Referatutdrag, linje 2',{exact:true}).waitFor();
 await shared().getByText('18.12.2026',{exact:true}).waitFor();
 eq(await draft(),null,'referat review does not modify the plan');
 await shared().getByRole('button',{name:'OK, utfør',exact:true}).click();
 await shared().waitFor({state:'detached'});
 eq((await draft()).plan.activities.map(({title,sessions})=>[title,sessions]),[
  ['Eksisterende oppgave i veiviseren',[]],['Avklar ny rørtrasé',[]],
 ],'only selected tasks are appended and deadlines do not schedule sessions automatically');
 eq(await page.evaluate(()=>window.aiCalls),[],'referat is processed locally');
 eq(await page.evaluate(()=>window.writes),0,'referat does not submit project changes');
 await button('Angre').click();
 await options();
 await button('Hent lagret plan').click();
 await builder().waitFor();
 await button('+ Arbeidsoperasjoner').first().click();
 const picker=page.getByRole('dialog',{name:'Legg til arbeidsoperasjon'});
 const operationAi=picker.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true});
 await operationAi.click();
 await picker.getByRole('button',{name:'Foreslå arbeidsoperasjoner',exact:true}).click();
 await picker.getByLabel('Hva vil du lage?').fill('Foreslå ett trinn for rørarbeidet');
 await picker.getByRole('button',{name:'Lag forslag',exact:true}).click();
 await picker.locator('.company-ai-answer p').filter({hasText:'Planlegg rørmontasje'}).waitFor();
 eq(await draft(),null,'AI result awaits explicit approval');
 await picker.getByRole('button',{name:'OK, utfør',exact:true}).click();
 await picker.waitFor({state:'detached'});
 eq((await draft()).plan.activities.map(({title,sessions})=>[title,sessions]),[['Planlegg rørmontasje',[]]],'AI adds an unscheduled operation to the ordinary draft');
 eq(await page.evaluate(()=>window.aiCalls),[
  {action:'draft_workflow',companyId:'firm',workflow:'progress_project',target:{id:'project',revision:0},question:'Foreslå ett trinn for rørarbeidet'},
  {action:'check_workflow',companyId:'firm',workflow:'progress_project',target:{id:'project',revision:0}},
 ],'request contains typed instructions and target metadata only');
 eq(await page.evaluate(()=>window.writes),0,'AI confirmation does not save a plan');
 await options();await button('Hent lagret plan').click();await builder().waitFor();
 await button('+ Arbeidsoperasjoner').first().click();
 await picker.locator('.workspace-popup-help summary').click();
 await picker.locator('.workspace-popup-help').getByRole('button',{name:'Bruk KI',exact:true}).click();
 await picker.getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 await picker.getByLabel('Hva skal gjøres?').fill('Kontroller prøveleveransen');
 await picker.getByLabel('Hvilket fag gjelder oppgaven?').fill('Rørlegger');
 await picker.getByLabel('Hvem skal delta?').selectOption('worker');
 await picker.getByRole('button',{name:'Se over oppgaven'}).click();
 const proposal=picker.locator('.pd-ai-side-panel dl');
 await proposal.getByText('Kursprosjekt',{exact:true}).waitFor();
 await proposal.getByText('Kursmontør',{exact:true}).waitFor();
 eq(await draft(),null,'preview has not written even a local plan');
 await page.evaluate(()=>{window.writeAllowed=false;});
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await picker.getByRole('alert').filter({hasText:'redigeringstilgangen er endret'}).waitFor();
 eq(await draft(),null,'revoked write permission cannot fill draft');
 await page.evaluate(()=>{window.writeAllowed=true;window.aiAllowed=false;});
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await picker.getByRole('alert').filter({hasText:'KI-tilgangen eller arbeidsfirmaet er endret'}).waitFor();
 eq(await draft(),null,'revoked AI cannot fill draft');
 await page.evaluate(()=>{window.aiAllowed=true;});
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await drawer().waitFor();
 const task=(await draft()).plan.activities[0];
 eq([task.title,task.trade,task.assigneeIds,task.sessions],['Kontroller prøveleveransen','Rørlegger',['worker'],[]],'accepted task enters the ordinary unscheduled plan draft');
 eq(await page.evaluate(()=>window.writes),0,'accepted task does not save the plan');
 await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();
 await button('Angre').click();
 eq((await draft()).plan.activities.length,0,'undo uses the ordinary plan history');
 await button('+ Arbeidsoperasjoner').first().click();
 await picker.locator('.workspace-popup-help summary').click();
 await picker.locator('.workspace-popup-help').getByRole('button',{name:'Bruk KI',exact:true}).click();
 await picker.getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 await picker.getByLabel('Hva skal gjøres?').fill('Planlagt kontrollrunde');
 await picker.getByRole('button',{name:'Legg til periode',exact:true}).click();
 await picker.getByLabel('Startdato',{exact:true}).fill('2026-12-05');
 await picker.getByLabel('Sluttdato',{exact:true}).fill('2026-12-07');
 await picker.getByLabel('Til kl.',{exact:true}).fill('07:00');
 await picker.getByRole('button',{name:'Se over oppgaven'}).click();
 await picker.getByRole('alert').filter({hasText:'Til-tid må være senere enn fra-tid'}).waitFor();
 eq((await draft()).plan.activities.length,0,'invalid hours cannot fill a draft');
 await picker.getByLabel('Til kl.',{exact:true}).fill('14:00');
 await picker.getByRole('button',{name:'Legg til periode',exact:true}).click();
 const second = picker.getByRole('group',{name:'Planlagt periode 2'});
 await second.getByLabel('Startdato',{exact:true}).fill('2026-12-07');
 await second.getByLabel('Fra kl.',{exact:true}).fill('13:00');
 await picker.getByRole('button',{name:'Se over oppgaven'}).click();
 await picker.getByRole('alert').filter({hasText:/Periode 2.*overlapper/}).waitFor();
 await second.getByLabel('Fra kl.',{exact:true}).fill('14:00');
 await picker.getByRole('button',{name:'Legg til periode',exact:true}).click();
 await picker.getByRole('button',{name:'Fjern periode 3'}).click();
 await picker.getByRole('button',{name:'Se over oppgaven'}).click();
 await proposal.getByText(/08:00–14:00 · 2 arbeidsøkter/).waitFor();
 await proposal.getByText(/14:00–16:00 · 1 arbeidsøkt/).waitFor();
 eq((await draft()).plan.activities.length,0,'period preview is local until confirmation');
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await drawer().waitFor();
 const scheduled=(await draft()).plan.activities[0];
 eq(scheduled.sessions.map(({date,startTime,endTime})=>[date,startTime,endTime]),
  [['2026-12-05','08:00','14:00'],['2026-12-07','08:00','14:00'],['2026-12-07','14:00','16:00']],'confirmed periods follow ordinary Sunday exclusion and allow adjacent shifts');
 eq(await drawer().getByLabel('Sluttdato',{exact:true}).inputValue(),'2026-12-07');
 eq(await page.evaluate(()=>window.writes),0,'confirmed period remains an unsaved plan draft');
 await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();
 await button('Angre').click();
 eq((await draft()).plan.activities.length,0,'ordinary undo removes the scheduled draft');
 await button('+ Arbeidsoperasjoner').first().click();
 await picker.locator('.workspace-popup-help summary').click();
 await picker.locator('.workspace-popup-help').getByRole('button',{name:'Bruk KI',exact:true}).click();
 await picker.getByRole('button',{name:'Klargjør oppgavekladd',exact:true}).click();
 await picker.getByLabel('Hva skal gjøres?').fill('Første prøvemontering');
 await picker.getByLabel('Hvem skal delta?').selectOption('owner');
 await picker.getByRole('button',{name:'Legg til oppgave',exact:true}).click();
 await picker.getByRole('button',{name:'Se over oppgavene'}).click();
 await picker.getByRole('alert').filter({hasText:'Oppgave 2. Skriv hva som skal gjøres.'}).waitFor();
 await picker.getByLabel('Hva skal gjøres?').fill('Andre prøveoppgave');
 await picker.getByLabel('Hvem skal delta?').selectOption('worker');
 await picker.getByRole('button',{name:'Legg til periode',exact:true}).click();
 await picker.getByLabel('Startdato',{exact:true}).fill('2026-12-08');
 await picker.getByRole('button',{name:'Se over oppgavene'}).click();
 await picker.getByRole('region',{name:'Oppgave 1',exact:true}).getByText('Første prøvemontering',{exact:true}).waitFor();
 await picker.getByRole('region',{name:'Oppgave 2',exact:true}).getByText('Andre prøveoppgave',{exact:true}).waitFor();
 await page.evaluate(()=>{window.hold=true;window.dispatchEvent(new Event('focus'));});
 await page.getByRole('status').filter({hasText:'Kontrollerer tilgang og henter fremdriftsplanen'}).waitFor();
 eq(await picker.isVisible(),false,'open wizard is hidden during pending access refresh');
 await page.evaluate(()=>{window.hold=false;for(const release of window.waiters.splice(0))release();});
 await picker.getByRole('region',{name:'Oppgave 1',exact:true}).getByText('Første prøvemontering',{exact:true}).waitFor();
 await picker.getByRole('region',{name:'Oppgave 2',exact:true}).getByText('Andre prøveoppgave',{exact:true}).waitFor();
 await picker.getByRole('button',{name:'Rediger oppgave 2',exact:true}).click();
 await picker.getByLabel('Hva skal gjøres?').fill('Gjennomgått andre oppgave');
 await picker.getByRole('button',{name:'Se over oppgavene'}).click();
 await page.evaluate(()=>{window.hideWorker=true;});
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await picker.getByRole('alert').filter({hasText:'Deltakerlisten er endret'}).waitFor();
 eq((await draft()).plan.activities.length,0,'changed second participant blocks the entire batch');
 await page.evaluate(()=>{window.hideWorker=false;});
 await picker.getByRole('button',{name:'OK, utfør'}).click();
 await picker.waitFor({state:'hidden'});
 const prepared=(await draft()).plan.activities;
 eq(prepared.map(row=>[row.title,row.assigneeIds,row.sessions.map(s=>s.date)]),[
  ['Første prøvemontering',['owner'],[]],
  ['Gjennomgått andre oppgave',['worker'],['2026-12-08']],
 ],'both reviewed tasks enter the plan in order with independent participants and periods');
 eq(new Set(prepared.map(row=>row.id)).size,2,'batch creates unique activity IDs');
 eq(await page.evaluate(()=>window.writes),0,'batch stays local until ordinary save');
 await button('Angre').click();
 eq((await draft()).plan.activities.length,0,'one undo removes the entire batch');
 await page.setViewportSize({width:1280,height:950});
 await builder().waitFor();eq(await page.locator('.ks-timeline-row').count(),0);await options();await button('Hent arbeidsoperasjoner fra tilbud').click();await page.getByRole('status').filter({hasText:'arbeidsoperasjoner er hentet'}).waitFor();eq((await draft()).plan.activities.length,1);eq((await draft()).plan.source.type,'accepted-offer');eq(await page.evaluate(()=>window.writes),0,'offer import is draft only');
 await button('Hent arbeidsoperasjoner fra tilbud').click();await page.getByText('Ingen nye arbeidsoperasjoner fra tilbudet.',{exact:true}).waitFor();eq((await draft()).plan.activities.length,1,'no duplicate import');
 await page.locator('button.ks-timeline-label').first().click();await drawer().waitFor();eq(await drawer().getByText('Ekstra servant',{exact:true}).count(),1,'offer options remain visible');await drawer().getByLabel('Antall personer (valgfritt)',{exact:true}).fill('4');await drawer().locator('.ks-plan-participants summary').click();await drawer().getByLabel('Kursmontør',{exact:true}).check();await drawer().getByRole('button',{name:'+ Legg til periode',exact:true}).click();await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();await button('Lagre fremdriftsplan').click();await page.getByText('Fremdriftsplanen er lagret.',{exact:true}).waitFor();eq(await page.evaluate(()=>window.saved.plan.activities[0].crewSize),4);eq(await page.evaluate(()=>window.saved.plan.activities[0].assigneeIds),['worker']);
 await button('+ Arbeidsoperasjoner').first().click();eq(await page.locator('.ks-plan-standard-choices button').count(),13);await page.getByRole('button',{name:'Tildekking',exact:true}).click();await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();eq((await draft()).plan.activities.length,2);await button('Angre').click();eq((await draft()).plan.activities.length,1);await button('Lagre fremdriftsplan').click();
 await button('Måned').click();await button('Dag').click();await button('Uke').click();checks+=3;
 const band=()=>page.locator('.ks-plan-band-body').first(),track=await page.locator('.ks-timeline-track').first().boundingBox(),cell=track.width/6;
 const drag=async(locator,dx)=>{const b=await locator.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+dx,b.y+b.height/2,{steps:8});await page.mouse.up();};
 const initialDate=await page.evaluate(()=>window.saved.plan.activities[0].sessions[0].date);await drag(band(),-cell);eq((await draft()).plan.activities[0].sessions[0].date<initialDate,true,'project mouse drag changes draft');await button('Angre').click();eq((await draft()).plan.activities[0].sessions[0].date,initialDate);await drag(page.locator('.ks-plan-handle.end').first(),cell);eq((await draft()).plan.activities[0].sessions.length,2,'project handle extends period');await button('Angre').click();await button('Lagre fremdriftsplan').click();await page.getByText('Fremdriftsplanen er lagret.',{exact:true}).waitFor();eq(await page.evaluate(()=>window.saved.plan.activities[0].sessions.length),1,'undo and save preserve original period');
 await button('Bemanningsplan').click();eq(await page.locator('.ks-staffing-cards strong').first().textContent(),'4');await button('Fremdriftsplan').click();
 const exports=()=>page.locator('.ks-plan-surface');await exports().locator('summary').click();const wait=page.waitForEvent('download');await button('Last ned fremdriftsplan (PDF)').click();const download=await wait,bytes=fs.readFileSync(await download.path());eq(bytes.subarray(0,5).toString(),'%PDF-');eq(bytes.includes(Buffer.from('/Subtype /Image')),true,'actual active-firm logo embedded');if(process.env.PROJECT_PROGRESS_QA){fs.mkdirSync(process.env.PROJECT_PROGRESS_QA,{recursive:true});await download.saveAs(path.join(process.env.PROJECT_PROGRESS_QA,'project-plan-logo.pdf'));}
 const swait=page.waitForEvent('download');await button('Last ned bemanningsplan (PDF)').click();const sd=await swait;eq(fs.readFileSync(await sd.path()).includes(Buffer.from('/Subtype /Image')),true);if(process.env.PROJECT_PROGRESS_QA)await sd.saveAs(path.join(process.env.PROJECT_PROGRESS_QA,'staffing-logo.pdf'));
 const pWait=page.waitForEvent('popup');await button('Forhåndsvis bemanningsplan').click();const popup=await pWait;await popup.locator('img[alt="Firmalogo"]').waitFor();eq(await popup.locator('img').getAttribute('src'),new URL('/logo.png',page.url()).href);eq((await popup.locator('body').innerText()).includes('Aktivt kursfirma'),true);eq((await popup.locator('body').innerText()).includes('GAMMELT FIRMA'),false);await popup.close();
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await builder().waitFor();await page.locator('button.ks-timeline-label').first().click();await drawer().getByLabel('Arbeidsoperasjon',{exact:true}).fill('Bevar min kladd');await drawer().getByRole('button',{name:'Tilbake til oversikten',exact:true}).click();await page.reload();await builder().waitFor();eq(await page.locator('button.ks-timeline-label').filter({hasText:'Bevar min kladd'}).count(),1,'draft restored after fresh read');
 await page.evaluate(()=>{window.saved.revision++;window.dispatchEvent(new Event('focus'));});await page.getByText('Du har en annen ulagret kladd',{exact:true}).waitFor();eq(await builder().count(),0);await button('Fortsett med min kladd').click();await builder().waitFor();await button('Lagre fremdriftsplan').click();await page.getByText('Fremdriftsplanen er lagret.',{exact:true}).waitFor();
 await button('Lukk planbygger').click();await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await button('Åpne fremdriftsplan').waitFor();eq(await builder().count(),0,'explicit close respected after focus');await button('Åpne fremdriftsplan').click();
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:950});eq(await builder().evaluate(e=>e.clientWidth<=innerWidth),true,'fits viewport '+width);if(process.env.PROJECT_PROGRESS_QA)await page.screenshot({path:path.join(process.env.PROJECT_PROGRESS_QA,'project-'+width+'.png'),fullPage:true});}
 await page.evaluate(()=>{window.locked=true;window.dispatchEvent(new Event('focus'));});await page.getByText('Kun visning',{exact:true}).waitFor();eq(await page.locator('.ks-plan-handle').count(),0);eq(await button('Hent arbeidsoperasjoner fra tilbud').count(),0);eq(await sharedEntry().count(),0,'locked plan has no shared wizard');
 await page.evaluate(()=>{window.locked=false;window.simple=true;window.dispatchEvent(new Event('focus'));});await builder().waitFor();await options();eq(await page.getByText('Vis lagret fremdriftsplan i kundeportalen',{exact:true}).count(),0,'simple order does not offer customer sharing');
 await page.evaluate(()=>{window.actor='worker';window.render('personal');});await page.getByRole('navigation',{name:'Min side visning'}).getByRole('button',{name:'Mine planer',exact:true}).click();await page.getByRole('heading',{name:'Fra ProffDok-prosjekter',exact:true}).waitFor();await page.locator('.personal-progress-card .ks-progress-list button').click();await builder().waitFor();eq(await page.locator('.ks-timeline-row').count(),1);eq(await page.locator('.ks-plan-handle').count(),0);await page.evaluate(()=>{window.expired=true;window.dispatchEvent(new Event('focus'));});await builder().waitFor({state:'detached'});checks++;
 await page.evaluate(()=>{window.actor='owner';window.render();});await builder().waitFor();await page.evaluate(()=>{window.hold=true;window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>window.waiters.length>0);await page.evaluate(()=>{window.company='other';window.hold=false;window.render();window.waiters.splice(0).forEach(r=>r());});await page.getByRole('alert').filter({hasText:'Feil arbeidsprofil'}).waitFor();eq(await page.locator('.ks-timeline-row').count(),0,'late answer cannot cross firms');eq(errors,[]);
 console.log(`Project planner React/Chromium: ${checks} assertions PASS: offer import/dedup/options, standard tasks, day/week/month, staffing, active logo in PDF/preview, private drafts/reload/conflict, close/focus, mobile, lock/simple-order and own active project plans.`);
}catch(e){if(page)console.error('UI STATE:',(await page.locator('body').innerText()).slice(-4000));throw e;}finally{await browser?.close();await new Promise(r=>server.close(r));fs.rmSync(temp,{recursive:true,force:true});}
