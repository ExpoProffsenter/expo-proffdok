import {checkInvitationDeliveryClient} from './company-invitation-delivery-client-check.mjs';
await checkInvitationDeliveryClient();
import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import {build} from 'vite';import react from '@vitejs/plugin-react';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'company-admin-')),entry=path.join(temp,'entry.jsx');
const mainSource=fs.readFileSync('src/main.jsx','utf8');
const primitives=mainSource.slice(mainSource.indexOf('  function Section('),mainSource.indexOf('  const { renderProductSections }'));
fs.writeFileSync(entry,`import React from '${cwd}/node_modules/react/index.js';import * as import_jsx_runtime from '${cwd}/node_modules/react/jsx-runtime.js';import {APP_RUNTIME_STYLES} from '${cwd}/src/modules/app/appRuntimeStyles.js';const runtimeStyle=document.createElement('style');runtimeStyle.textContent=APP_RUNTIME_STYLES;document.head.appendChild(runtimeStyle);import {createHelpCenter} from '${cwd}/src/modules/help/helpToolsCore.js';import '${cwd}/src/style.css';import '${cwd}/src/modules/ui/appUxReview.css';import '${cwd}/src/modules/ui/proffdokWorkspace.css';import {createRoot} from '${cwd}/node_modules/react-dom/client.js';import Panel from '${cwd}/src/modules/company/CompanyAdminPanel.jsx';import {installSystemAdminCompanyAccessUx} from '${cwd}/src/modules/access/systemAdminCompanyAccessUx.jsx';import {installSystemAdminUnifiedUserAccessUx} from '${cwd}/src/modules/access/systemAdminUnifiedUserAccessUx.jsx';import {installSystemAdminWorkProfileUx} from '${cwd}/src/modules/access/systemAdminWorkProfileUx.jsx';import {installSystemAdminCompanyModalUx} from '${cwd}/src/modules/access/systemAdminCompanyModalUx.js';window.installLegacySystemadmin=()=>{installSystemAdminUnifiedUserAccessUx();installSystemAdminWorkProfileUx();installSystemAdminCompanyAccessUx();installSystemAdminCompanyModalUx();};${primitives}
const Help=createHelpCenter({Section,Grid,AppInstallGuide:()=>React.createElement('p',null,'Installasjonsveiledningen er åpen.'),EXPO_PROFFDOK_TERMS_VERSION:'QA',expoProffDokTermsSections:[{title:'Personvern',text:'QA-vilkår uten godkjenning.'}]});let helpProps={authUser:{id:'admin'},helpAccess:{userId:'admin',isSystemAdmin:true,isCompanyAdmin:true,moduleKeys:['projects','sales','store_offers']},kshmsContext:{user_id:'admin',enabled:true},hrContext:{user_id:'admin',available:true}};const root=createRoot(document.getElementById('app'));window.renderHelp=changes=>{helpProps={...helpProps,...changes};root.render(React.createElement(Help,helpProps));};window.render=(id='admin')=>root.render(React.createElement(Section,{title:'Firma'},React.createElement(Panel,{authUser:{id}})));window.render();`);
const result=await build({root:cwd,configFile:false,logLevel:'silent',plugins:[react(),{name:'synthetic-transport',enforce:'pre',resolveId(id){if(id.endsWith('/appSupabaseClientRegistry.js'))return '\0client';if(id.endsWith('/salesSupabase.js'))return '\0sales-client';},load(id){if(id==='\0sales-client')return 'export const createDefaultSalesSupabaseClient=()=>window.client;export const getSalesSupportCompanyId=()=>null;';if(id==='\0client')return 'export const getAppSupabaseClient=()=>window.client;';},transform(code,id){if(id.endsWith('/moduleAccessClient.js')){const a=code.indexOf('export async function rpcWithStoredSession('),b=code.indexOf('function normalizeMyAccess',a);return code.slice(0,a)+'export async function rpcWithStoredSession(functionName,args={}){return window.api(functionName,args);}\n'+code.slice(b);}}}],build:{write:false,minify:false,cssCodeSplit:false,rollupOptions:{input:entry,output:{inlineDynamicImports:true}}}});
const js=result.output.find(x=>x.type==='chunk').code,css=result.output.filter(x=>x.fileName.endsWith('.css')).map(x=>x.source).join('\n');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:15px Arial;margin:0}label{display:grid;gap:6px}input,select,button{box-sizing:border-box;max-width:100%;min-height:40px}button{padding:8px}input,select{padding:8px} .item{padding:14px;border:1px solid #ddd;margin:12px 0;border-radius:12px}${css}</style><div data-expo-app-shell="true"><main id="app"></main></div><script type="module">${js.replaceAll('</script','<\\/script')}</script>`);});await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,checks=0;const eq=(a,b,n)=>{assert.deepEqual(a,b,n);checks++;};
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:950}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(7000);
 await page.addInitScript(()=>{
  window.calls=[];window.mail=[];window.deliveries={};window.scope='b';window.fail=false;window.mailFail=false;window.hold=false;window.waiters=[];window.actor='admin';window.system=true;
  window.users=[{id:'employee',email:'employee@example.invalid',name:'Ansattmedetveldiglangtvisningsnavnsommåbrytepåsmalskjerm',company_name:'Bademiljø Expo',company_role:'ansatt',is_primary:true,approved:true,deactivated:false,can_edit_role:true,core_access:{user_id:'employee',email:'employee@example.invalid',company_name:'Bademiljø Expo',company_scope_id:'b',approved:true,module_keys:['sales','store_offers'],company_store_offers_enabled:true}},
    {id:'shared',email:'shared@example.invalid',company_name:'Ringside Original',company_role:'ansatt',is_primary:false,approved:true,deactivated:false,can_edit_role:true,core_access:{user_id:'shared',email:'shared@example.invalid',company_name:'Ringside Original',company_scope_id:'a',approved:true,module_keys:['projects']}}];
  window.aiGrants=[];window.aiRejectedUser='';
  window.invites=[];window.people={};window.inviteOptions={store_offers:true,kshms:true,hr:true,allowed_modules:['projects','sales','store_offers']};
  window.snapshot=()=>({invitation_management:true,company_id:window.scope,company_name:window.scope==='b'?'Bademiljø Expo':'Ringside AS',company_profile:{logoUrl:'/'+window.scope+'.png'},caller_id:window.actor,is_systemadmin:window.system,can_switch_company:window.system,invite_options:structuredClone(window.inviteOptions),caller_module_keys:['projects','sales','store_offers'],users:structuredClone(window.users),invites:structuredClone(window.invites).map(i=>({...i,fingerprint:'qa-'+i.id,...window.deliveries[i.id]}))});
  window.api=async(n,a={})=>{
   window.calls.push({n,a:structuredClone(a)});
   if(n==='get_cordel_export_access'||n==='current_user_has_internal_store_catalog_access')return false;
   if(n==='list_managed_module_access')return {is_systemadmin:window.system,is_firmaadmin:true,caller_module_keys:['projects','sales','store_offers'],users:[...window.users.map(u=>u.core_access||{user_id:u.id,email:u.email,company_name:u.company_name,company_scope_id:window.scope}),{user_id:'unrelated',email:'unrelated@example.invalid',company_name:'Urelatert proffkunde',company_scope_id:'external',approved:true,module_keys:['sales']}]};
   if(n==='list_managed_work_profiles')return {is_systemadmin:window.system,companies:[{company_id:'b',company_name:'Bademiljø Expo'}],users:[{user_id:'employee',email:'employee@example.invalid',company_name:'Bademiljø Expo',primary_company_id:'b',workspace_company_ids:['b']}]};
   if(n==='list_store_catalog_company_scopes')return [{company_id:'b',display_name:'Bademiljø Expo'},{company_id:'external',display_name:'Urelatert proffkunde'}];
   if(n==='company_admin_snapshot'){
    if(window.hold){const saved=window.snapshot();return new Promise(resolve=>window.waiters.push(()=>resolve(saved)));}
    if(window.fail)throw Error('Tilgangen er tilbakekalt');
    if(a.p_company_id&&a.p_company_id!==window.scope)throw Error('Arbeidsfirmaet er endret');
    return window.snapshot();
   }
   if(n==='company_ai_context')return {company_id:window.scope,user_id:window.actor,can_manage:true,provider:'openai',assigned_user_ids:[...window.aiGrants]};
   if(n==='company_ai_set_user_access'){
    if(a.p_company!==window.scope||a.p_user===window.aiRejectedUser)throw Error('AI assignment refused');
    window.aiGrants=window.aiGrants.filter(id=>id!==a.p_user);
    if(a.p_enabled)window.aiGrants.push(a.p_user);
    return a.p_enabled;
   }
   if(n==='company_admin_set_role'){if(a.p_company_id!==window.scope)throw Error('Feil firma');window.users.find(u=>u.id===a.p_user_id).company_role=a.p_role;return window.snapshot();}
   if(n==='company_admin_set_status'){window.users.find(u=>u.id===a.p_user_id).deactivated=a.p_deactivated;return window.snapshot();}
   if(n==='company_admin_manage_invitation'){
    if(a.p_company_id!==window.scope)throw Error('Firma endret');
    if(a.p_action==='withdraw'){window.invites=window.invites.filter(i=>i.id!==a.p_invite_id);return {withdrawn:true};}
    const d=window.deliveries[a.p_invite_id]||{};window.deliveries[a.p_invite_id]={...d,last_send_status:a.p_action==='begin'?'sending':a.p_action,...(a.p_action==='confirmed'?{last_sent_at:new Date().toISOString(),send_count:(d.send_count||0)+1}:{})};return {};
   }
   if(n==='company_admin_resend_invite'){
    if(window.resendDenied||a.p_company_id!==window.scope||!window.invites.some(i=>i.id===a.p_invite_id))throw Error('Invitasjonen er allerede brukt');
    const i=window.invites.find(i=>i.id===a.p_invite_id),saved={invitation_id:i.id,company_id:window.scope,invite_company_name:'Canonical '+window.scope,email:i.email,accepted:false};
    if(window.resendHold)return new Promise(resolve=>(window.resendWaiters||=[]).push(()=>resolve(saved)));
    return saved;
   }
   if(n==='company_admin_invite_with_access'){window.invites=[{id:'invite',email:a.p_email,company_role:a.p_role,access:a.p_access}];return {company_id:window.scope,company_name:window.snapshot().company_name,invite_company_name:'Canonical '+window.scope,email:a.p_email,accepted:false};}
   if(n==='people_modules_user_get'){const key=a.p_company_id+':'+a.p_user_id;return window.people[key]||{company_id:a.p_company_id,user_id:a.p_user_id,company:{kshms:true,hr:true},kshms:false,hr:false,kshms_role:'reader',firmaadmin:false};}
   if(n==='people_modules_user_set'){const v={...a.p_expected,kshms:a.p_kshms,hr:a.p_hr,kshms_role:a.p_kshms_role};window.people[a.p_company_id+':'+a.p_user_id]=v;return v;}
   if(n==='set_managed_module_access'){window.users.find(u=>u.id===a.target_user_id).core_access.module_keys=a.requested_module_keys;return {module_keys:a.requested_module_keys};}
   if(n==='get_my_module_access')return {module_keys:['projects'],is_systemadmin:window.system,is_firmaadmin:true};
   throw Error('Unexpected API '+n);
  };
  window.client={rpc(n,a){const response=window.api(n,a).then(data=>({data}),e=>({error:{message:e.message}}));return Object.assign(response,{abortSignal:()=>response});},functions:{invoke:async(n,a)=>{window.mail.push(a.body);return window.mailFail?{error:{message:'Transport utilgjengelig'}}:{data:{ok:true}};}}};
 });
 const closePanel=async()=>{const d=page.locator('dialog[open]');if(await d.count())await d.getByRole('button',{name:'Lukk panelet',exact:true}).click();};
 const openInvite=async()=>{await closePanel();await page.locator('.company-invite-disclosure>button').click();};
 const openUser=async index=>{await closePanel();await page.locator('.company-user-disclosure>button').nth(index).click();};
 await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.getByRole('dialog',{name:'Legg til ansatt i Bademiljø Expo',includeHidden:true}).waitFor({state:'attached'});
 await page.setViewportSize({width:390,height:800});
 await page.evaluate(()=>{
  window.users.push({id:'admin',email:'admin@example.invalid',name:'Firmaadmin',company_name:'Bademiljø Expo',company_role:'firmaadmin',approved:true});
  window.dispatchEvent(new Event('focus'));
 });
 await page.waitForFunction(()=>document.querySelectorAll('.company-user-disclosure').length===3);
 const aiTrigger=page.getByRole('button',{name:'AI-integrasjon',exact:true});
 await aiTrigger.click();
 const aiPanel=page.locator('dialog[open]');
 await aiPanel.getByText('Koblet til OpenAI',{exact:true}).waitFor();
 await aiPanel.getByRole('button',{name:'Bytt API-nøkkel'}).click();
 const keyInput=aiPanel.getByLabel('Ny API-nøkkel',{exact:true});
 eq(await aiPanel.getByRole('link',{name:/Åpne API-nøkler hos OpenAI/}).getAttribute('href'),'https://platform.openai.com/api-keys','official OpenAI key page');
 await aiPanel.getByLabel('AI-leverandør').selectOption('anthropic');
 eq(await aiPanel.getByRole('link',{name:/Åpne API-nøkler hos Anthropic/}).getAttribute('href'),'https://platform.claude.com/keys/api-keys','official Claude key page');
 await aiPanel.getByLabel('AI-leverandør').selectOption('openai');
 await keyInput.fill('synthetic-key-value-used-in-qa');
 eq(await keyInput.evaluate(el=>el.type==='text'&&el.closest('form')===null&&getComputedStyle(el).webkitTextSecurity==='disc'),true,'Chromium masks key without a password form');
 const self=aiPanel.getByRole('checkbox',{name:/admin@example.invalid.*deg/});
 const coworker=aiPanel.getByRole('checkbox',{name:/employee@example.invalid/});
 await self.check();
 await aiPanel.getByLabel('Søk etter bruker').fill('employee@');
 eq(await aiPanel.getByRole('checkbox').count(),1,'AI member search filters by email');
 await coworker.check();
 await aiPanel.getByLabel('Søk etter bruker').fill('');
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile',{detail:{active_company_id:'b'}})));
 await page.waitForFunction(()=>document.querySelector('dialog[open] input[type=checkbox]:enabled'));
 eq(await self.isChecked(),true,'same company refresh retains open AI settings and self selection');
 eq(await keyInput.inputValue(),'synthetic-key-value-used-in-qa','same company refresh retains key draft');
 eq(await page.evaluate(()=>window.aiGrants),[],'selection stages access without writing');
 await aiPanel.getByRole('button',{name:'Avbryt nøkkelbytte'}).click();
 await page.evaluate(()=>{window.aiRejectedUser='employee';});
 const save=aiPanel.getByRole('button',{name:'Lagre brukertilgang',exact:true});
 await save.click();
 await aiPanel.getByText('AI-tilgangen er lagret for 1 bruker.').waitFor();
 await aiPanel.getByText(/Ubekreftede valg er beholdt/).waitFor();
 eq(await page.evaluate(()=>window.aiGrants),['admin'],'partial failure keeps confirmed grant');
 eq(await coworker.isChecked(),true,'partial failure retains unconfirmed selection');
 await page.evaluate(()=>{window.aiRejectedUser='';});
 await save.click();
 await aiPanel.getByText('2 med lagret tilgang',{exact:true}).waitFor();
 eq(await page.evaluate(()=>window.aiGrants),['admin','employee'],'retry completes remaining grant');
 eq(await page.evaluate(()=>window.mail.length),0,'access changes never submit an API key');
 await self.uncheck();
 await page.evaluate(()=>{
  window.scope='a';window.users.pop();
  window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile',{detail:{active_company_id:'a'}}));
 });
 await aiPanel.waitFor({state:'detached'});
 await page.getByRole('dialog',{name:'Legg til ansatt i Ringside AS',includeHidden:true}).waitFor({state:'attached'});
 eq(await page.evaluate(()=>window.aiGrants),['admin','employee'],'company switch closes AI settings without writing staged changes');
 await page.evaluate(()=>{
  window.scope='b';
  window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile',{detail:{active_company_id:'b'}}));
 });
 await page.getByRole('dialog',{name:'Legg til ansatt i Bademiljø Expo',includeHidden:true}).waitFor({state:'attached'});
 const directorySearch=page.locator('.company-admin-directory input[type=search]');
 for(const width of [320,390,768,1363,1920]){
  await page.setViewportSize({width,height:950});
  const action=page.locator('.company-admin-actions .company-invite-disclosure>button'),searchBox=await directorySearch.boundingBox(),toolbar=await page.locator('.company-admin-directory-toolbar').boundingBox();
  eq(await action.innerText(),'Inviter en ansatt','clear native action '+width);
  eq(await page.locator('.company-admin-heading>h3').evaluate(e=>getComputedStyle(e).fontSize),width<=620?'29px':'32px','company page title keeps common size '+width);
  eq(await page.locator('.company-admin-heading>h3').textContent(),'Firmaadministrasjon','same heading with natural compound wrap '+width);
  eq((await page.locator('.company-admin-heading>button').boundingBox()).height>=44,true,'refresh keeps44px '+width);
  eq(await page.locator('.company-admin-directory-toolbar h3').evaluate(e=>getComputedStyle(e).fontSize),'20px','directory title20 '+width);
  eq(await action.evaluate(e=>getComputedStyle(e).fontSize),'16px','readable invite action '+width);
  eq((await action.boundingBox()).height>=44,true,'invite touch height '+width);
  eq(await page.locator('.company-user-disclosure').count(),2,'all native users retained '+width);
  eq(await page.locator('.company-user-identity strong').evaluateAll(els=>els.every(e=>getComputedStyle(e).fontSize==='16px')),true,'actual identities16 '+width);
  eq(await page.locator('.company-user-role').evaluateAll(els=>els.every(e=>getComputedStyle(e).fontSize==='16px')),true,'actual roles16 '+width);
  eq(await page.locator('.company-user-status').first().innerText(),'Aktiv','explicit native status '+width);
  eq(await page.locator('.company-user-summary').first().getByText('employee@example.invalid',{exact:true}).count(),1,'actual email remains below real name '+width);
  eq(await page.locator('.company-admin-list-head').isVisible(),width>900,'table headings only at useful width '+width);
  const heading=await page.getByRole('heading',{name:'Brukere og tilganger',exact:true}).boundingBox();
  eq(width>900?searchBox.x>heading.x+heading.width:searchBox.y>=heading.y+heading.height,true,'search shares desktop toolbar and stacks on mobile '+width);
  eq(searchBox.y+searchBox.height<=toolbar.y+toolbar.height+1,true,'search contained by toolbar '+width);
  eq(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'actual app wrapper no page overflow '+width);
  if(width===390||width===1363){fs.mkdirSync('/tmp/proffdok-company-index',{recursive:true});await page.screenshot({path:'/tmp/proffdok-company-index/index-'+width+'.png',fullPage:true});}
 }
 await directorySearch.fill('shared');eq(await page.locator('.company-user-disclosure').count(),1,'existing search filters same users');eq(await page.locator('.company-admin-directory-toolbar p').innerText(),'1 av 2 brukere · Åpne en ansatt for å endre rolle og tilganger.','truthful filtered count');await directorySearch.fill('');
 await page.setViewportSize({width:1280,height:950});await openInvite();checks++;

 const draft=page.getByLabel('E-post',{exact:true}),draftNode=await draft.elementHandle();
 await draft.fill('unsent-draft@example.invalid');await closePanel();eq(await page.locator('.company-invite-disclosure>button').evaluate(el=>document.activeElement===el),true,'native close returns focus to invitation trigger');await openInvite();
 eq(await draft.inputValue(),'unsent-draft@example.invalid','closing panel preserves invite draft');
 eq(await draft.evaluate((el,node)=>el===node,draftNode),true,'closing panel preserves actual invite field');
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.waitForFunction(()=>document.querySelector('dialog[open] fieldset')&&!document.querySelector('dialog[open] fieldset').disabled);
 eq(await draft.inputValue(),'unsent-draft@example.invalid','same-company focus preserves panel draft');eq(await draft.evaluate((el,node)=>el===node,draftNode),true,'same-company focus preserves actual field');
 await draft.fill('');
 const screenshotDir='/tmp/proffdok-company-help-036';fs.mkdirSync(screenshotDir,{recursive:true});
 for(const width of [320,390,768,1363,1920]){
  await page.setViewportSize({width,height:800});
  const frame=await page.locator('dialog[open]').evaluate(el=>{const r=el.getBoundingClientRect(),h=el.querySelector('header'),b=el.querySelector('.pd-workspace-drawer-body'),f=el.querySelector('footer');return {right:r.right,top:r.top,height:r.height,title:getComputedStyle(h.querySelector('h2')).fontSize,color:getComputedStyle(h).backgroundColor,bodyScroll:getComputedStyle(b).overflowY,footer:f.getBoundingClientRect().bottom<=innerHeight,overflow:el.scrollWidth>r.width};});
  eq(frame.right,width,'company panel right edge '+width);eq(frame.top,0,'company panel top '+width);eq(frame.height,800,'company panel viewport height '+width);eq(frame.title,width<=620?'25px':'28px','company panel common title '+width);eq(frame.color,'rgb(16, 33, 43)','company panel navy '+width);eq(frame.bodyScroll,'auto','company panel owns scroll '+width);eq(frame.footer,true,'company panel footer visible '+width);eq(frame.overflow,false,'company panel no horizontal overflow '+width);
  if(width===390||width===1363)await page.screenshot({path:screenshotDir+'/company-'+width+'.png',fullPage:false});
 }
 await page.setViewportSize({width:1280,height:950});
 await page.evaluate(()=>window.installLegacySystemadmin());await page.waitForFunction(()=>window.calls.some(x=>x.n==='list_managed_work_profiles')&&window.calls.some(x=>x.n==='list_managed_module_access'));await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 eq(await page.locator('[data-company-admin=unified] [data-company-admin-navigator]').count(),0,'global Systemadmin firm navigator must never mount inside Firmaadmin');
 eq(await page.getByRole('heading',{name:'Brukere og tilganger',exact:true}).count(),1,'legacy adapters leave company heading intact');
 eq(await page.getByText('Urelatert proffkunde',{exact:true}).count(),0,'unrelated company absent with all real legacy adapters installed');
 eq(await page.locator('[data-company-admin=unified] [data-systemadmin-unified-access],[data-company-admin=unified] [data-systemadmin-work-profiles]').count(),0,'no systemadmin controls injected into scoped cards');
 const employee=page.locator('article').filter({has:page.locator('strong',{hasText:'employee@example.invalid'})});
 const shared=page.locator('article').filter({has:page.locator('strong',{hasText:'shared@example.invalid'})});
 eq(await employee.count(),1,'single card for role and grants');eq(await shared.count(),1);
 await openUser(0);
 for(const width of [320,390,768,1363,1920]){
  await page.setViewportSize({width,height:800});
  eq(await employee.locator('label b').first().evaluate(el=>getComputedStyle(el).fontSize),'16px','native user-card module text '+width);
  eq(await employee.evaluate(el=>getComputedStyle(el).borderRadius),'8px','native user-card radius '+width);
  eq(await page.locator('dialog[open]').evaluate(el=>el.scrollWidth<=el.getBoundingClientRect().width),true,'native user-card no side scrolling '+width);
  eq(await page.locator('dialog[open] h2').evaluate(el=>getComputedStyle(el).fontSize),width<=620?'25px':'28px','long native user title '+width);
  if(width===390||width===1363)await page.screenshot({path:screenshotDir+'/user-'+width+'.png',fullPage:false});
 }
 await page.setViewportSize({width:1280,height:950});
 await employee.getByLabel('Rolle for employee@example.invalid').selectOption('firmaadmin');await page.waitForFunction(()=>window.calls.some(x=>x.n==='company_admin_set_role'));eq((await page.evaluate(()=>window.calls.find(x=>x.n==='company_admin_set_role'))).a.p_company_id,'b');
 await openUser(1);
 const hr=shared.locator('label').filter({has:page.locator('b',{hasText:/^HR$/})}).locator('input');await hr.check();await shared.getByRole('button',{name:'Lagre KS/HMS- og HR-tilgang',exact:true}).click();await shared.getByRole('status').waitFor();eq((await page.evaluate(()=>window.calls.find(x=>x.n==='people_modules_user_set'))).a.p_company_id,'b','shared employee grant belongs to selected company');
 await openUser(0);
 await employee.locator('label').filter({has:page.locator('b',{hasText:'Prosjekter og dokumentasjon'})}).locator('input').check();await employee.getByRole('button',{name:'Lagre tilgang',exact:true}).click();await page.waitForFunction(()=>window.calls.some(x=>x.n==='set_managed_module_access'));eq((await page.evaluate(()=>window.calls.find(x=>x.n==='set_managed_module_access'))).a.target_user_id,'employee');
 await openInvite();
 const inviteForm=page.locator('form');
 const inviteCheck=name=>inviteForm.getByRole('checkbox',{name:new RegExp('^'+name)});
 await inviteCheck('Prosjekter og dokumentasjon').check();await inviteCheck('KS/HMS').check();await inviteCheck('HR').check();
 await inviteForm.getByLabel('KS/HMS-rolle ved invitasjon').selectOption('responsible');
 eq(await inviteCheck('Generelle tilbud').isDisabled(),true,'company-wide entitlement locked');
 await page.getByLabel('E-post',{exact:true}).fill('new@example.invalid');await page.getByRole('button',{name:'Inviter ansatt',exact:true}).click();await page.getByRole('status').filter({hasText:'Invitasjonen er registrert og sendt.'}).waitFor();
 const chosen=await page.evaluate(()=>window.calls.find(x=>x.n==='company_admin_invite_with_access').a.p_access);
 eq(chosen,{module_keys:['sales','store_offers','projects'],kshms:true,hr:true,kshms_role:'responsible'},'invitation carries explicit chosen access');
 eq(await page.locator('.item').filter({has:page.getByRole('heading',{name:'Inviterte brukere',exact:true})}).getByText('KS/HMS-ansvarlig',{exact:false}).count()>0,true,'pending invitation shows saved choices');
 eq(await inviteCheck('HR').isChecked(),false,'successful invite resets form choices');
 let mail=await page.evaluate(()=>window.mail[0]);eq(mail.companyName,'Bademiljø Expo');eq(mail.logoUrl,'/b.png');eq(mail.toEmail,'new@example.invalid');eq(new URL(mail.projectLink).searchParams.get('company'),'Canonical b');eq(await page.evaluate(()=>window.mail.length),1,'manual submit sends once');
 const resendButton=()=>page.getByRole('button',{name:'Send invitasjon på nytt til new@example.invalid',exact:true});
 const savedInvite=await page.evaluate(()=>JSON.stringify(window.invites)),createdCalls=await page.evaluate(()=>window.calls.filter(x=>x.n==='company_admin_invite_with_access').length);
 await closePanel();await resendButton().click();await page.getByRole('status').filter({hasText:'new@example.invalid er sendt på nytt'}).waitFor();eq(await page.evaluate(()=>window.mail.length),2,'one explicit resend sends once');eq(await page.locator('.company-admin-invitations').getByText(/2 bekreftede sendinger/).count(),1,'persistent confirmation count beside recipient');eq(await page.evaluate(()=>JSON.stringify(window.invites)),savedInvite,'resend preserves role and selected access');eq(await page.evaluate(()=>window.calls.filter(x=>x.n==='company_admin_invite_with_access').length),createdCalls,'resend never creates or rewrites an invitation');
 mail=await page.evaluate(()=>window.mail[1]);eq(mail.toEmail,'new@example.invalid');eq(mail.logoUrl,'/b.png');eq(new URL(mail.projectLink).searchParams.get('company'),'Canonical b','resend keeps stable registration identity');
 await page.evaluate(()=>window.resendDenied=true);await resendButton().click();await page.getByRole('alert').filter({hasText:'allerede brukt'}).waitFor();eq(await page.evaluate(()=>window.mail.length),2,'used invitation sends no mail');
 await page.evaluate(()=>{window.resendDenied=false;window.mailFail=true;});await resendButton().click();await page.getByRole('alert').filter({hasText:'Transport utilgjengelig'}).waitFor();eq(await page.getByRole('status').filter({hasText:'sendt på nytt'}).count(),0,'failed transport never reports a successful resend');eq(await page.locator('.company-admin-invitations').getByText('Uavklart utsending: Transport utilgjengelig Kontroller før du sender på nytt.',{exact:true}).count(),1,'retry message beside invite');
 await page.evaluate(()=>{window.mailFail=false;window.resendHold=true;const b=document.querySelector('button[aria-label="Send invitasjon på nytt til new@example.invalid"]');b.click();b.click();});await page.waitForFunction(()=>window.resendWaiters?.length===1);eq(await resendButton().isDisabled(),true,'pending resend blocks double submit');await page.evaluate(()=>{window.resendHold=false;window.resendWaiters.splice(0).forEach(f=>f());});await page.getByRole('status').filter({hasText:'new@example.invalid er sendt på nytt'}).waitFor();eq(await page.evaluate(()=>window.mail.length),4,'retry sends once after failed attempt');
 await page.evaluate(()=>{window.invites.push({id:'typo',email:'typo@example.invalid',company_role:'ansatt',access:{}});window.dispatchEvent(new Event('focus'));});
 await page.getByRole('button',{name:'Trekk tilbake invitasjon til typo@example.invalid',exact:true}).click();await page.getByRole('status').filter({hasText:'trukket tilbake'}).waitFor();eq(await page.getByRole('button',{name:'Trekk tilbake invitasjon til typo@example.invalid',exact:true}).count(),0,'withdraw removes only selected invitation');eq(await resendButton().count(),1,'other invitation remains');
 await page.evaluate(()=>window.resendHold=true);await resendButton().click();await page.waitForFunction(()=>window.resendWaiters.length===1);await page.evaluate(()=>{window.scope='a';window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile'));});await page.getByRole('dialog',{name:'Legg til ansatt i Ringside AS',includeHidden:true}).waitFor({state:'attached'});await page.evaluate(()=>{window.resendHold=false;window.resendWaiters.splice(0).forEach(f=>f());});await openInvite();await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));eq(await page.evaluate(()=>window.mail.length),4,'company switch cancels delayed resend');await page.evaluate(()=>{window.scope='b';window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile'));});await page.getByRole('dialog',{name:'Legg til ansatt i Bademiljø Expo',includeHidden:true}).waitFor({state:'attached'});await openInvite();
 await openInvite();await page.evaluate(()=>window.mailFail=true);await page.getByLabel('E-post',{exact:true}).fill('unsent@example.invalid');await page.getByRole('button',{name:'Inviter ansatt',exact:true}).click();await page.getByRole('status').filter({hasText:'Uavklart utsending'}).waitFor();checks++;
 await page.getByLabel('E-post',{exact:true}).fill('draft@example.invalid');await page.evaluate(()=>{window.scope='a';window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile',{detail:{active_company_id:'a'}}));});await page.getByRole('dialog',{name:'Legg til ansatt i Ringside AS',includeHidden:true}).waitFor({state:'attached'});await openInvite();eq(await page.getByLabel('E-post',{exact:true}).inputValue(),'','switch clears old invite');
 await page.evaluate(()=>{window.hold=true;window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>window.waiters.length>0);
 await page.evaluate(()=>{window.hold=false;window.scope='b';window.dispatchEvent(new CustomEvent('expo-proffdok-work-profile',{detail:{active_company_id:'b'}}));});await page.getByRole('dialog',{name:'Legg til ansatt i Bademiljø Expo',includeHidden:true}).waitFor({state:'attached'});await openInvite();await page.evaluate(()=>window.waiters.splice(0).forEach(f=>f()));eq(await page.getByRole('dialog',{name:'Legg til ansatt i Ringside AS',includeHidden:true}).count(),0,'late old-company read ignored');
 await page.evaluate(()=>{window.fail=true;window.dispatchEvent(new Event('focus'));});await page.getByRole('alert').filter({hasText:'tilbakekalt'}).waitFor();eq(await page.locator('input').count(),0,'revoked manager loses controls');
 await page.evaluate(()=>{window.fail=false;window.system=false;window.users[1].core_access=null;window.dispatchEvent(new Event('focus'));});await page.getByRole('heading',{name:'Brukere og tilganger',exact:true}).waitFor();await page.getByText('Du administrerer bare ditt eget firma.',{exact:false}).waitFor();eq(await page.getByRole('button',{name:'Deaktiver konto',includeHidden:true}).count(),0);eq(await employee.locator('label').filter({has:page.locator('b',{hasText:/^Generelle tilbud$/})}).locator('input').isDisabled(),true,'company-controlled module stays locked');
 eq(await page.getByText('Du administrerer bare ditt eget firma.',{exact:false}).count(),1,'ordinary admin gets own-company text');
 await openInvite();await inviteForm.getByLabel('Rolle ved invitasjon',{exact:true}).selectOption('firmaadmin');eq(await inviteCheck('HR').isChecked(),true);eq(await inviteCheck('HR').isDisabled(),true,'firmaadmin inherits licensed HR');
 await inviteForm.getByLabel('Rolle ved invitasjon',{exact:true}).selectOption('ansatt');
 await page.evaluate(()=>{window.inviteOptions.hr=false;window.inviteOptions.allowed_modules=['sales','store_offers'];window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>document.querySelector('form input[type=email]')&&!document.querySelector('fieldset').disabled);
 eq(await inviteCheck('HR').isDisabled(),true,'unlicensed HR unavailable');eq(await inviteCheck('Prosjekter og dokumentasjon').isDisabled(),true,'cannot delegate an absent own module');
 for(const width of [1280,390,320]){await page.setViewportSize({width,height:900});eq(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'no horizontal overflow at '+width);if(process.env.COMPANY_ADMIN_SCREENSHOTS){fs.mkdirSync(process.env.COMPANY_ADMIN_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.COMPANY_ADMIN_SCREENSHOTS,'company-admin-'+width+'.png'),fullPage:true});}}
 await page.evaluate(()=>{window.system=true;const section=document.createElement('section');section.id='real-systemadmin';section.innerHTML='<h2>Systemadmin</h2><div class="item"><h3>Brukergodkjenning</h3><p class="note">Eksisterende brukergodkjenning</p><div class="item"><b>employee@example.invalid</b></div></div>';document.body.appendChild(section);window.dispatchEvent(new Event('focus'));});
 await page.locator('#real-systemadmin .company-access-name').filter({hasText:'Urelatert proffkunde'}).waitFor();eq(await page.locator('#real-systemadmin .company-access-name').filter({hasText:'Urelatert proffkunde'}).count(),1,'global firm navigation preserved in actual Systemadmin section');
 await page.locator('#real-systemadmin [data-systemadmin-unified-access]').waitFor({state:'attached'});await page.locator('#real-systemadmin [data-systemadmin-work-profiles]').waitFor({state:'attached'});checks+=2;
 eq(await page.locator('[data-company-admin=unified] [data-company-admin-navigator]').count(),0,'system and company surfaces can coexist');
 await page.evaluate(()=>{document.getElementById('real-systemadmin').remove();window.dispatchEvent(new Event('focus'));});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));eq(await page.locator('[data-company-admin=unified] [data-company-admin-navigator]').count(),0,'removing Systemadmin cannot move global navigator into Firmaadmin');
 await page.evaluate(()=>{window.hold=true;window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>window.waiters.length>0);await page.evaluate(()=>window.render('different-actor'));await page.evaluate(()=>{window.hold=false;window.waiters.splice(0).forEach(f=>f());});await page.getByRole('alert').filter({hasText:'Innlogging eller firma er endret'}).waitFor();eq(await page.locator('input').count(),0,'old actor cannot restore cards');eq(errors,[]);
 await page.evaluate(()=>window.renderHelp());await page.getByRole('heading',{name:'Hjelp og dokumentasjon',exact:true}).waitFor();eq(await page.getByRole('heading',{name:'Hjelp og dokumentasjon',exact:true}).evaluate(el=>getComputedStyle(el).fontSize),page.viewportSize().width<=620?'29px':'32px','Help index title after late runtime CSS');
 const searchHelp=page.getByRole('searchbox',{name:'Søk i hjelpen',exact:true});
 await searchHelp.fill('medarbeider');await page.locator('[data-help-topic="hr"]>button').click();
 const helpDialog=page.getByRole('dialog',{name:'HR',exact:true});await helpDialog.waitFor();
 eq(await helpDialog.locator('.help-topic-chapter').count(),4,'Help retains all four HR chapters');
 await helpDialog.locator('.help-topic-chapter>summary').first().click();
 eq(await helpDialog.locator('.help-topic-chapter[open]').count(),1,'native Help chapter can open');
 for(const width of [320,390,768,1363,1920]){
  await page.setViewportSize({width,height:800});
  const frame=await helpDialog.evaluate(el=>{const r=el.getBoundingClientRect();return {right:r.right,top:r.top,height:r.height,footer:el.querySelector('footer').getBoundingClientRect().bottom<=innerHeight,title:getComputedStyle(el.querySelector('h2')).fontSize,copy:getComputedStyle(el.querySelector('li')).fontSize,overflow:el.scrollWidth>r.width};});
  eq(frame.right,width,'Help same right edge '+width);eq(frame.top,0,'Help same top edge '+width);eq(frame.height,800,'Help same viewport height '+width);eq(frame.footer,true,'Help footer stays visible '+width);eq(frame.title,width<=620?'25px':'28px','Help same panel title '+width);eq(frame.copy,'16px','Help readable workflow '+width);eq(frame.overflow,false,'Help no horizontal overflow '+width);
  if(width===390||width===1363)await page.screenshot({path:screenshotDir+'/help-'+width+'.png',fullPage:false});
 }
 await closePanel();eq(await searchHelp.inputValue(),'medarbeider','Help close preserves search');
 await searchHelp.fill('');
 for(const width of [390,1363]){await page.setViewportSize({width,height:900});eq(await page.locator('.help-topic-index').evaluate(el=>new Set([...el.children].map(n=>n.getBoundingClientRect().left)).size),width===390?1:2,'Help compact index columns '+width);eq(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Help index no side scrolling '+width);}
 await page.locator('[data-help-topic="hr"]>button').click();await helpDialog.waitFor();
 await page.evaluate(()=>window.renderHelp({helpAccess:{userId:'admin',isSystemAdmin:false,isCompanyAdmin:false,moduleKeys:['projects']},hrContext:null,kshmsContext:null}));
 await helpDialog.waitFor({state:'hidden'});eq(await page.locator('[data-help-topic="hr"]').count(),0,'revoked Help closes and removes HR');eq(await page.locator('[data-help-topic="sales"]').count(),0,'search cannot bypass Sales access');
 await page.evaluate(()=>window.renderHelp({hrContext:{user_id:'admin',available:true}}));await page.locator('[data-help-topic="hr"]>button').waitFor();eq(await page.locator('[data-help-topic="hr"]>button').getAttribute('aria-expanded'),'false','restored Help access never reopens previous panel');eq(await page.locator('dialog[open]').count(),0,'no automatic panel revival');
 await searchHelp.fill('ikke-eksisterende-hjelpetema');await page.getByRole('status').filter({hasText:'Ingen hjelpetema'}).waitFor();checks++;
 eq(errors,[],'company and Help page errors');
 console.log(`company-admin-react-check: ${checks} Chromium assertions PASS; actual React/production CSS, all52 original access/mail/scope assertions, native right panels, mounted invite draft/focus, five widths, Help index/search/chapters/revocation; synthetic transport only.`);
}finally{await browser?.close();await new Promise(r=>server.close(r));fs.rmSync(temp,{recursive:true,force:true});}
