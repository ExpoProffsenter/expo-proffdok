import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import http from 'node:http';
import {build} from 'vite';import react from '@vitejs/plugin-react';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bolig-direct-')),entry=path.join(tmp,'entry.jsx');
let checks=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
fs.writeFileSync(entry,`
import React from '${root}/node_modules/react/index.js';import {createRoot} from '${root}/node_modules/react-dom/client.js';
import ProjectDocuments from '${root}/src/modules/bolig/BoligProjectDocuments.jsx';
import Page from '${root}/src/modules/bolig/BoligPortalPage.jsx';import Manager from '${root}/src/modules/bolig/BoligPortalManager.jsx';
import publicCss from '${root}/src/modules/bolig/boligResident.css?inline';import appCss from '${root}/src/style.css?inline';import boligCss from '${root}/src/modules/bolig/bolig.css?inline';import commerceCss from '${root}/src/modules/bolig/boligCommerce.css?inline';import {unitStatus} from '${root}/src/modules/bolig/BoligBuildingOverview.jsx';window.__unitStatus=unitStatus;
const context={user_id:'manager',company_id:'company',role:'manager',enabled:true};
const baseGood={key:'common/base',name:'Standard servant',sku:'BASE',quantity:1,unit:'stk',room_name:'Bad',image_url:'https://qa.invalid/product.png'};
const good={...baseGood,key:'common/oak',name:'Eikeservant med montering',sku:'OAK',section_name:'Expo / Servantmøbler'};
const price={id:'common/oak',name:'Eikeservant med montering',net_cents:25000,price_cents:35000,deduction_cents:10000,replace_key:'base'};
window.__state={id:'portal',direct_confirmation:true,choice_draft_enabled:true,choice_draft:null,choice_locked:false,changes_revision:0,confirmation:null,confirmation_mail:[],combine_base_id:'base',menu_version:1,expires_at:'2027-12-01',choice_deadline:'2027-11-30',choice_deadline_time:'12:00',choice_deadline_at:'2027-11-30T11:00:00Z',choices_closed:false,identity:{project:'Aamodthagen QA',company:'Tore Orvei AS',unit:'H0101',block:'Bygg A',address:'QA gate 7'},offers:[{id:'base',title:'Grunnpakke',total_cents:0,goods:[baseGood],price_details:[]},{id:'oak',title:'Eik med montering',total_cents:25000,goods:[good],price_details:[price]}],agreements:[],events:[],documents:[],messaging_enabled:false,offers_draft:[],revoked:false};
window.__state.project_documents=[{id:'shared-info',title:'Felles oppstartsbrev'}];
window.__calls=[];window.__deny=false;window.__lose=false;let revision=1;
window.fetch=async(url,options)=>{const b=JSON.parse(options.body);window.__calls.push(b);if(window.__deny)return {ok:false,json:async()=>({code:'42501',message:'Tilgangen er tilbakekalt'})};
 if(url.endsWith('/bolig_resident_project_document'))return {ok:true,json:async()=>({id:b.p_document_id,title:'Felles oppstartsbrev',pdf:'JVBERi0xLjQK'})};
 if(b.p_action==='save_choice_draft')window.__state.choice_draft={revision:b.p_payload.request_id,menu_changed:false,offer_ids:b.p_payload.offer_ids};
 if(b.p_action==='confirm'){
  if(!window.__state.confirmation){const selected=b.p_payload.offer_ids.includes('oak');const doc={id:'accepted',kind:'choice',status:'accepted',version:1,revision:1,created_at:'2026-11-25T17:00:00Z',accepted_at:'2026-11-25T17:00:00Z',accepted_name:b.p_payload.name,snapshot:{source:'resident',identity:window.__state.identity,goods:selected?[good]:[baseGood],price_details:selected?[price]:[],total_cents:selected?25000:0,reason:b.p_payload.body,selected_offer_ids:b.p_payload.offer_ids}};window.__state.confirmation=doc;window.__state.agreements=[doc];window.__state.choice_locked=true;window.__state.choice_draft=null;window.__state.changes_revision++;window.__state.confirmation_mail=[{kind:'resident',status:'paused'},{kind:'manager',status:'paused'}];}
  if(window.__lose){window.__lose=false;throw Error('Lost response');}
 }
 return {ok:true,json:async()=>structuredClone(window.__state)};};
const managerDocuments=[];let loseDocument=true;
window.__client={supabaseUrl:'https://qa.invalid',rpc:async(name,b)=>{const {p_pdf,...request}=b;window.__calls.push({name,...request,pdfLength:p_pdf?.length});if(window.__deny)return {data:null,error:{code:'42501',message:'Tilgangen er tilbakekalt'}};if(name==='work_profile_company_profile')return {data:{companyId:context.company_id,companyName:'QA AS',logoUrl:'https://qa.invalid/product.png'}};
 if(b.p_action==='choice_sheet')return {data:{context,root_id:'root',unit_id:'unit',sheet:{
  project:'QA Boligprosjekt',number:'H0101',address:'QA gate 7',deadline:'2027-12-02T11:00:00Z',
  combine_base_id:window.__state.combine_base_id,offers:structuredClone(window.__state.offers)}}};
 if(name==='bolig_project_resident_documents'){
 if(b.p_action==='publish'){
  if(!managerDocuments.some(d=>d.id===b.p_document_id))managerDocuments.push({id:b.p_document_id,title:b.p_title});
  if(loseDocument&&b.p_title==='Fremdrift'){loseDocument=false;throw Error('Mistet svar fra opplastingen');}
 }
 if(b.p_action==='remove')managerDocuments.splice(managerDocuments.findIndex(d=>d.id===b.p_document_id),1);
 return {data:{root_id:'root',documents:structuredClone(managerDocuments)}};
 }if(name==='bolig_assisted_resident_order'){
 if(b.p_action==='save_choice_draft')window.__state.choice_draft={revision:b.p_payload.request_id,menu_changed:false,offer_ids:b.p_payload.offer_ids};
 const portal=structuredClone(window.__state);
 const includedTile={key:'common/floor',name:'Prosjektflis gulv',quantity:1,unit:'post',section_name:'Prosjektflis'};
 portal.offers[0].goods.push(includedTile);
 portal.offers.push({id:'floor',title:'QA Grunnflis',included_choice_key:includedTile.key,total_cents:0,
   goods:[{...includedTile,key:'common/qa-floor',name:'QA Grunnflis'}],
   price_details:[{id:'common/qa-floor',name:'QA Grunnflis',net_cents:0,price_cents:0,deduction_cents:0,replace_key:'floor',included_choice:true}]});
 const title='FlisLab Yacht Anthracite 60 × 60 – vegg';
 const baseTile={key:'common/base-tile',name:'Standard gulvflis',sku:'BASE-TILE',quantity:3,unit:'m²',section_name:'Expo / Fliser'};
 portal.offers[0].goods.push(baseTile);
 portal.offers.push({id:'yacht-wall',title:title+' (inkl. 10 % rabatt)',total_cents:window.__yachtPrice??853650,
   price_details:[{id:'common/yacht',name:title,net_cents:window.__yachtPrice??853650,price_cents:1078650,deduction_cents:225000,replace_key:'grunn-10'}],
   goods:[baseTile,{...good,key:'common/yacht',name:title,sku:'91603',quantity:15,unit:'m²',section_name:'Expo / Fliser'}]});
 if(b.p_action==='yacht_price'){
  window.__yachtPrice=b.p_payload.net_cents;
  portal.offers.at(-1).total_cents=window.__yachtPrice;
  portal.menu_version++;
 }
 if(b.p_action==='confirm'){
  portal.confirmation={...portal.confirmation,accepted_name:b.p_payload.name,version:2,snapshot:{...portal.confirmation.snapshot,assisted_confirmation:{staff_name:'QA Ansatt',resident_consented:b.p_payload.resident_consented}}};
  portal.choice_locked=true;
  window.__state.choice_draft=null;
 }
 return {data:{read_only:!!window.__supportRead,shop_choice_enabled:!!portal.combine_base_id,user_id:context.user_id,company_id:context.company_id,root_id:'root',unit_id:'unit',employee_name:'QA Ansatt',portal}};
 }if(b.p_action==='reopen'){window.__state.choice_locked=false;window.__state.changes_until=b.p_payload.deadline+'T11:00:00Z';window.__state.changes_revision++;revision++;}return {data:{context,root_id:'root',unit_id:'unit',revision,choice_revision:2,components:[],packages:[],options:[],contact:{name:'QA Beboer',email:'qa@example.invalid'},portal:structuredClone(window.__state)}};}};
const css=document.createElement('style');document.head.append(css);const app=createRoot(document.getElementById('app'));window.__show=mode=>{css.textContent=mode==='manager'?appCss+'\\n'+boligCss+'\\n'+commerceCss:publicCss;app.render(mode==='manager'?<div className="bolig-unit-dialog" style={{maxWidth:720,width:'100%'}}><ProjectDocuments context={context} root={{id:'root'}}/><Manager context={context} root={{id:'root'}} unit={{id:'unit',number:'H0101'}}/></div>:<Page/>);};window.__show(new URL(location.href).searchParams.get('mode'));
`);
let server,browser,page;
try{
 const bundle=await build({root,configFile:false,logLevel:'silent',plugins:[react({jsxRuntime:'classic'}),{name:'qa-client',enforce:'pre',resolveId(id){if(id.endsWith('appSupabaseClientRegistry.js'))return '\0qa';},load(id){if(id==='\0qa')return 'export const getAppSupabaseClient=()=>window.__client;';}}],define:{'process.env.NODE_ENV':'"production"','import.meta.env.VITE_SUPABASE_URL':'"https://qa.invalid"','import.meta.env.VITE_SUPABASE_ANON_KEY':'"qa"'},build:{write:false,lib:{entry,formats:['iife'],name:'DirectQA',cssFileName:'qa'},minify:false}});
 const output=(Array.isArray(bundle)?bundle[0]:bundle).output,js=output.find(f=>f.type==='chunk').code,css=output.filter(f=>f.fileName.endsWith('.css')).map(f=>f.source).join('\n');
 server=http.createServer((req,res)=>{res.setHeader('Content-Type',req.url.startsWith('/app.js')?'application/javascript':'text/html');res.end(req.url.startsWith('/app.js')?js:'<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><div id="app"></div><script src="/app.js"></script></html>');});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:390,height:844}});await context.route('**/*',route=>{
  const url=route.request().url();
  if(url.startsWith('http://127.0.0.1'))return route.continue();
  const headers={'Access-Control-Allow-Origin':'*'};
  if(url==='https://qa.invalid/product.png')return route.fulfill({headers,contentType:'image/png',body:fs.readFileSync(path.join(root,'public/expo-logo.png'))});
  if(url==='https://esm.sh/jspdf@2.5.1') {
   const umd=fs.readFileSync(new URL('./qa/node_modules/jspdf/dist/jspdf.umd.min.js',import.meta.url),'utf8');
   return route.fulfill({headers,contentType:'application/javascript',body:umd+'\nexport const jsPDF=globalThis.jspdf.jsPDF;'});
  }
  return route.abort();
 });
 page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port;await page.goto(url+'/#portal='+'a'.repeat(64));await page.getByRole('heading',{name:'Velg det som passer deg'}).waitFor();
 await page.getByRole('button',{name:'Dokumenter',exact:true}).click();
 await page.getByRole('heading',{name:'Felles for prosjektet',exact:true}).waitFor();
 const commonDownload=page.waitForEvent('download');
 await page.getByRole('button',{name:'Felles oppstartsbrev Last ned PDF'}).click();
 eq((await commonDownload).suggestedFilename(),'Felles oppstartsbrev.pdf');
 eq(await page.evaluate(()=>window.__calls.some(call=>call.p_document_id==='shared-info')),true);
 await page.getByRole('button',{name:'Mine valg',exact:true}).click();
 eq(await page.getByText('Ingen ekstra kostnad',{exact:false}).isVisible(),true);
 const baseRegion=page.getByRole('region',{name:'Grunnpakke',exact:true});
 const upgradesRegion=page.getByRole('region',{name:'Tilvalg',exact:true});
 eq(await baseRegion.getByText('Inkludert i boligen',{exact:true}).isVisible(),true);
 eq(await upgradesRegion.getByText('Expo',{exact:true}).isVisible(),true);
 eq(await baseRegion.getByText('Expo',{exact:true}).count(),0);
 eq(await baseRegion.evaluate(node=>{
   const next=node.nextElementSibling;
   return next.classList.contains('bolig-choice-upgrades') && getComputedStyle(node).backgroundColor===getComputedStyle(next).backgroundColor && next.getBoundingClientRect().top-node.getBoundingClientRect().bottom>=20;
 }),true,'Separate panels with consistent palette and visible gap');
 await page.getByRole('heading',{name:'Grunnpakke',exact:true}).scrollIntoViewIfNeeded();
 await page.screenshot({path:path.join(tmp,'resident-choice-panels.png')});
 const oakChoice=page.getByRole('checkbox',{name:'Eik med montering'});
 const expoSummary=page.locator('.bolig-choice-section[aria-label="Expo"] > details > summary');
 const furnitureSummary=page.locator('.bolig-choice-subsection[aria-label="Servantmøbler"] > details > summary');
 eq(await page.locator('.bolig-resident-card details[open]').count(),0,'Resident starts with every choice section collapsed');
 eq(await page.locator('.bolig-choice-base-images').isVisible(),false,'Base images stay inside the closed package');
 eq(await expoSummary.evaluate(n=>n.getBoundingClientRect().height>=56),true,'Accordion has a large touch target');
 await expoSummary.click();
 eq(await oakChoice.isVisible(),false,'Expo subsection still closed when Expo opens');
 await furnitureSummary.click();

 const choiceLayout = element => element.evaluate(input => {
  const label=input.closest('label'), name=label.querySelector('strong') || label.querySelector('span'), price=label.querySelector('.bolig-choice-price');
  const mark=input.getBoundingClientRect(), title=name.getBoundingClientRect();
  return {display:getComputedStyle(label).display, size:mark.width, left:mark.right<=title.left,
    price:price ? getComputedStyle(price).fontSize : null, onOwnLine:price ? price.getBoundingClientRect().top>=title.bottom : null};
 });
 const residentLayout=await choiceLayout(oakChoice);
 eq(residentLayout,{display:'flex',size:21,left:true,price:'16px',onOwnLine:true},'Readable price and left checkbox in the resident portal');

 await oakChoice.check();
 await furnitureSummary.press('Enter');
 eq(await oakChoice.isVisible(),false,'Keyboard can fold an Expo subsection');
 await furnitureSummary.press('Space');
 eq(await oakChoice.isChecked(),true,'Reopening preserves the selected item');
 await expoSummary.click();
 eq(await oakChoice.isVisible(),false,'Click folds the entire Expo section');
 eq(await page.locator('.bolig-choice-total').textContent().then(t=>t.includes('250,00')),true,'A folded selection remains in the total');
 await expoSummary.click();
 eq(await oakChoice.isChecked(),true,'Reopening the section preserves the selection');
 eq(await page.getByRole('heading',{name:'Bestillingsfrist',exact:true}).isVisible(),true);
 eq(await page.getByRole('heading',{name:'Slik gjør du når du er klar til å bestille',exact:true}).isVisible(),true);
 await page.getByRole('button',{name:'Lagre valg til senere',exact:true}).click();
 await page.getByText('Lagret – ikke bestilt',{exact:true}).waitFor();
 eq(await page.evaluate(()=>window.__state.choice_draft.offer_ids),['oak']);
 eq(await page.evaluate(()=>window.__calls.filter(c=>c.p_action==='confirm').length),0);
 await page.getByRole('button',{name:'Se over valget',exact:true}).click();
 eq(await page.getByRole('button',{name:'Bekreft bestilling',exact:true}).isDisabled(),true);eq(await page.getByText('Eikeservant med montering',{exact:true}).last().isVisible(),true);eq(await page.getByText('Kontroller før du sender',{exact:true}).evaluate(n=>n===n.ownerDocument.activeElement),true);
 await page.getByRole('textbox',{name:'Fullt navn'}).fill('QA Beboer');await page.getByRole('checkbox',{name:'Jeg har gjennomgått'}).check();eq(await page.getByRole('button',{name:'Bekreft bestilling',exact:true}).isEnabled(),true);
 await page.evaluate(()=>window.__lose=true);await page.getByRole('button',{name:'Bekreft bestilling',exact:true}).click();await page.getByRole('heading',{name:'Sendingen er ikke bekreftet'}).waitFor();const first=await page.evaluate(()=>window.__calls.find(c=>c.p_action==='confirm'));eq(first.p_payload.name,'QA Beboer');eq(first.p_payload.confirmed,true);eq(first.p_payload.changes_revision,0);eq(first.p_payload.offer_ids,['oak']);
 // Reload recovers the exact persisted attempt, even though the first attempt committed.
 const persisted=await page.evaluate(()=>sessionStorage.getItem(Object.keys(sessionStorage).find(k=>k.startsWith('expo-bolig-portal:'))));eq(JSON.parse(persisted).pending.payload.request_id,first.p_payload.request_id);
 await page.getByRole('button',{name:'Prøv samme sending igjen',exact:true}).click();await page.getByRole('heading',{name:'Din bekreftede bestilling · utgave 1'}).waitFor();
 const calls=await page.evaluate(()=>window.__calls.filter(c=>c.p_action==='confirm'));eq(calls.length,2);eq(calls[1],calls[0]);eq(await page.getByRole('button',{name:'Bekreft bestilling',exact:true}).count(),0);eq(await page.getByText('Bestillingen er låst.',{exact:true}).isVisible(),true);eq(await page.getByText('E-postkvitteringer er pauset',{exact:false}).isVisible(),true);
 eq(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Mobile has no horizontal overflow');await page.screenshot({path:path.join(tmp,'confirmed-mobile.png'),fullPage:true});
 await page.waitForFunction(()=>[...document.querySelectorAll('.bolig-confirmed-order img')].every(i=>i.complete&&i.naturalWidth>0));
 await page.emulateMedia({media:'print'});await page.pdf({path:path.join(tmp,'resident-confirmation.pdf'),format:'A4',printBackground:true});
 const printed=execFileSync('pdftotext',[path.join(tmp,'resident-confirmation.pdf'),'-'],{encoding:'utf8'});
 for(const marker of ['H0101','QA gate 7','Aamodthagen QA','OAK','250,00'])eq(printed.includes(marker),true,'Customer PDF preserves '+marker);
 eq(printed.includes('Velg det som passer deg'),false,'Unconfirmed editing is absent from the receipt PDF');
 eq(execFileSync('pdfimages',['-list',path.join(tmp,'resident-confirmation.pdf')],{encoding:'utf8'}).includes('image'),true,'Customer PDF contains actual image objects');
 await page.emulateMedia({media:'screen'});
 // Read-only preview uses identical page component in an isolated document.
 await page.evaluate(()=>window.__show('manager'));await page.getByRole('heading',{name:'Beboerens bestilling',exact:true}).waitFor();eq(await page.locator('.bolig-direct-confirmation-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true,'Actual internal style stack: confirmation panel has no overflow');eq(await page.getByText('Innsendte valg går til gjennomgang',{exact:false}).count(),0,'Old double-check instruction is gone');eq(await page.evaluate(()=>window.__unitStatus({}, {resident_confirmed:true,resident_choice_locked:true,catalog_changed:true}, 'choice').label),'Bekreftet og låst');await page.getByRole('button',{name:'Se som beboer',exact:true}).click();const frame=page.frameLocator('iframe[title="Beboerens portal – skrivebeskyttet"]');await frame.getByRole('heading',{name:'Din bekreftede bestilling · utgave 1'}).waitFor();eq(await frame.getByRole('button',{name:'Skriv ut bestillingsbekreftelse'}).isDisabled(),true);eq(await frame.getByText('QA gate 7',{exact:true}).first().isVisible(),true);
 const previewDialog=page.getByRole('dialog',{name:'Se som beboer',exact:true});
 for(const width of [320,390,1366]){
  await page.setViewportSize({width,height:844});
  eq(await previewDialog.evaluate(dialog=>{
   const rect=dialog.getBoundingClientRect();
   return rect.width===Math.min(820,innerWidth) && rect.right===innerWidth && dialog.scrollWidth<=dialog.clientWidth;
  }),true,'Preview uses the same right-hand panel as assistance at '+width+'px');
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Lukk se som beboer',exact:true}).click();
 const paperDownload=page.waitForEvent('download');
 await page.getByRole('button',{name:'Skriv ut grunnpakke og tilvalg',exact:true}).click();
 const downloadedPaper=await paperDownload;
 eq(downloadedPaper.suggestedFilename(),'Grunnpakke og tilvalg - bolig H0101.pdf');
 const paperPath=path.join(tmp,'choice-sheet.pdf');
 await downloadedPaper.saveAs(paperPath);
 eq(execFileSync('pdftotext',[paperPath,'-'],{encoding:'utf8'}).includes('QA Boligprosjekt'),true);
 eq(execFileSync('pdfimages',['-list',paperPath],{encoding:'utf8'}).includes('image'),true,'Choice sheet embeds logo from the active company');
 eq(await page.evaluate(()=>window.__calls.filter(call=>call.p_action==='choice_sheet').length),1);
 await page.getByRole('button',{name:'Se som beboer',exact:true}).click();
 await frame.getByRole('button',{name:'Mine valg',exact:true}).click();const before=await page.evaluate(()=>window.__calls.length);await frame.getByRole('button',{name:'Avtaler',exact:true}).click();eq(await page.evaluate(()=>window.__calls.length),before,'Preview navigation performs no mutation');await page.screenshot({path:path.join(tmp,'manager-preview.png'),fullPage:true});
 await page.getByRole('button',{name:'Lukk se som beboer',exact:true}).click();await page.getByLabel('Ny frist for denne boligen').fill('31.02.2027');eq(await page.getByRole('button',{name:'Åpne for endringer',exact:true}).isDisabled(),true,'Invalid Norwegian calendar date cannot reopen');await page.getByLabel('Ny frist for denne boligen').fill('02.12.2027');await page.getByRole('button',{name:'Åpne for endringer',exact:true}).click();await page.getByText('Endringsfrist:',{exact:false}).waitFor();const reopen=await page.evaluate(()=>window.__calls.find(c=>c.p_action==='reopen'));eq(reopen.p_payload.deadline,'2027-12-02');eq(typeof reopen.p_payload.request_id,'string');
 // Manager may explore local choices and review, while all sends remain disabled.
 await page.getByRole('button',{name:'Se som beboer',exact:true}).click();
 await frame.getByRole('heading',{name:'Velg det som passer deg'}).waitFor();
 const previewCalls=await page.evaluate(()=>window.__calls.length);
 eq(await frame.locator('.bolig-resident-card details[open]').count(),0,'Manager preview uses the same initial collapsed sections');
 await frame.locator('.bolig-choice-section[aria-label="Expo"] > details > summary').click();
 await frame.locator('.bolig-choice-subsection[aria-label="Servantmøbler"] > details > summary').click();
 eq(await frame.getByRole('checkbox',{name:'Eik med montering'}).isEnabled(),true);
 eq(await frame.getByRole('checkbox',{name:'Eik med montering'}).evaluate(n=>n.checked),true,'Preview seeds the same previously confirmed options as the resident');
 await frame.getByRole('checkbox',{name:'Eik med montering'}).check();
 await frame.getByRole('button',{name:'Se over valget',exact:true}).click();
 eq(await frame.getByRole('button',{name:'Bekreft bestilling',exact:true}).isVisible(),true);
 eq(await frame.getByRole('button',{name:'Bekreft bestilling',exact:true}).isDisabled(),true);
 await frame.getByRole('button',{name:'Meldinger',exact:true}).click();
 eq(await frame.getByRole('button',{name:'Send melding',exact:true}).isVisible(),true);
 eq(await frame.getByRole('button',{name:'Send melding',exact:true}).isDisabled(),true);
 // Even a forced DOM submit cannot bypass the preview guard.
 await frame.locator('form').evaluate(f=>f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
 eq(await page.evaluate(()=>window.__calls.length),previewCalls,'Exploring and forced preview submit perform no RPC');
 eq(await page.evaluate(()=>window.__state.confirmation.version),1,'Preview preserves accepted version');
 await page.getByRole('button',{name:'Lukk se som beboer',exact:true}).click();
 await page.getByRole('button',{name:'Felles dokumenter til beboere',exact:true}).click();
 const projectDocs=page.getByRole('dialog',{name:'Felles dokumenter til beboere'});
 const maxPdf=Buffer.alloc(10*1024*1024,32);
 maxPdf.write('%PDF-1.4');
 await projectDocs.getByLabel('PDF-er (inntil 10 MB per fil)',{exact:true}).setInputFiles([
  {name:'Oppstart.pdf',mimeType:'application/pdf',buffer:maxPdf},
  {name:'Plan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4')},
  {name:'For stor.pdf',mimeType:'application/pdf',buffer:Buffer.concat([maxPdf,Buffer.from(' ')])},
 ]);
 await projectDocs.getByLabel('Dokumentnavn for Plan.pdf').fill('Fremdrift');
 await projectDocs.getByRole('button',{name:'Publiser til alle boliger'}).click();
 await projectDocs.getByText('Ett dokument er publisert til alle boliger.').waitFor();
 await projectDocs.getByText('Mistet svar fra opplastingen').waitFor();
 await projectDocs.getByText('Velg en PDF på inntil 10 MB.').waitFor();
 const uploads=()=>page.evaluate(()=>window.__calls.filter(c=>c.name==='bolig_project_resident_documents'&&c.p_action==='publish'));
 const [firstDocument,secondDocument]=await uploads();
 eq(firstDocument.p_root_id,'root');eq(firstDocument.p_title,'Oppstart');eq(firstDocument.pdfLength,13981016);
 eq(secondDocument.p_title,'Fremdrift');
 await projectDocs.getByRole('button',{name:'Ta For stor.pdf ut av opplastingen'}).click();
 await projectDocs.getByRole('button',{name:'Publiser til alle boliger'}).click();
 await projectDocs.getByRole('button',{name:'Fjern Fremdrift',exact:true}).waitFor();
 const retried=await uploads();
 eq(retried.length,3);
 eq(retried[2].p_document_id,secondDocument.p_document_id);
 eq(await projectDocs.getByRole('list',{name:'Publiserte fellesdokumenter'}).getByRole('listitem').count(),2);
 for(const title of ['Oppstart','Fremdrift']){
  page.once('dialog',dialog=>dialog.accept());
  await projectDocs.getByRole('button',{name:`Fjern ${title}`,exact:true}).click();
 }
 await projectDocs.getByText('Ingen felles dokumenter er publisert.').waitFor();
 await projectDocs.getByRole('button',{name:'Lukk felles dokumenter til beboere'}).click();
 // Assisted mode is separate from Se som beboer and requires the resident's consent.
 await page.getByRole('button',{name:'Hjelp beboeren med bestilling',exact:true}).click();
 const assistanceShell=page.getByRole('dialog',{name:'Hjelp beboeren med bestilling',exact:true});
 const assistance=page.frameLocator('iframe[title="Beboerens valg – bestillingshjelp"]');
 await assistance.locator('.bolig-choice-section[aria-label="Expo"] > details > summary').click();
 await assistance.locator('.bolig-choice-subsection[aria-label="Servantmøbler"] > details > summary').click();
 eq(await assistanceShell.evaluate(dialog=>{const rect=dialog.getBoundingClientRect();return rect.width===Math.min(820,innerWidth) && rect.right===innerWidth && rect.height===innerHeight;}),true,'Assistance uses the right-hand workspace');
 eq(await choiceLayout(assistance.getByRole('checkbox',{name:'Eik med montering'})),residentLayout,'The app CSS cannot change the assisted choice layout');
 await page.setViewportSize({width:1366,height:900});
 eq(await assistanceShell.evaluate(dialog=>{const rect=dialog.getBoundingClientRect();return rect.x===innerWidth-820 && rect.width===820;}),true,'Main app remains visible beside assistance');
 eq(await choiceLayout(assistance.getByRole('checkbox',{name:'Eik med montering'})),residentLayout,'Desktop assistance keeps the same control alignment and price');
 await page.setViewportSize({width:390,height:844});
 const tileGroup=assistance.locator('.bolig-included-section[aria-label="Velg alternative grunnpakkefliser"]');
 const floorChoice=tileGroup.getByRole('radio',{name:'QA Grunnflis'});
 eq(await floorChoice.isVisible(),false,'Included tiles start folded');
 await tileGroup.locator('summary').click();
 eq(await choiceLayout(floorChoice),{display:'flex',size:21,left:true,price:null,onOwnLine:null});
 await tileGroup.locator('summary').press('Escape');
 await assistanceShell.waitFor({state:'detached'});
 await page.evaluate(()=>window.__supportRead=true);
 await page.getByRole('button',{name:'Hjelp beboeren med bestilling',exact:true}).click();
 await assistance.getByText(/Skrivebeskyttet visning i supportmodus/).waitFor();
 eq(await assistance.getByRole('button',{name:'Lagre valg til senere'}).count(),0);
 const addProduct=assistance.getByRole('button',{name:'Legg til vare for denne boligen',exact:true});
 eq(await addProduct.isVisible(),true,'Support sees the add-product button for an eligible dwelling');
 eq(await addProduct.isDisabled(),true,'The add-product button is disabled in support');
 const supportCalls=await page.evaluate(()=>window.__calls.length);
 await addProduct.evaluate(button=>button.click());
 eq(await assistance.getByRole('button',{name:'Publiser som tilvalg'}).count(),0);
 await assistance.getByRole('region',{name:'Expo',exact:true}).locator('summary').first().click();
 await assistance.getByRole('region',{name:'Fliser',exact:true}).locator('summary').first().click();
 eq(await assistance.getByText('Mengde i prisgrunnlaget: 15 m²',{exact:true}).isVisible(),true);
 const supportAdjust=assistance.getByRole('button',{name:/Juster pristillegg for FlisLab Yacht Anthracite/});
 eq(await supportAdjust.isVisible(),true,'Support sees the same Yacht adjustment control');
 eq(await supportAdjust.isDisabled(),true,'Read-only support cannot start a price adjustment');
 await supportAdjust.evaluate(button=>button.click());
 eq(await assistance.getByLabel('Nytt pristillegg for boligen').count(),0);
 eq(await page.evaluate(()=>window.__calls.length),supportCalls,'Support cannot send a price adjustment');
 await tileGroup.locator('summary').click();
 eq(await floorChoice.isDisabled(),true);
 await tileGroup.locator('summary').press('Escape');
 await assistanceShell.waitFor({state:'detached'});
 await page.evaluate(()=>window.__supportRead=false);
 await page.getByRole('button',{name:'Hjelp beboeren med bestilling',exact:true}).click();
 await addProduct.click();
 eq(await assistance.getByRole('button',{name:'Publiser som tilvalg'}).isEnabled(),true,'Project manager can open the regular product editor');
 await assistance.getByRole('button',{name:'Avbryt',exact:true}).click();
 const yachtEdit=assistance.getByRole('button',{name:/Juster pristillegg for FlisLab Yacht Anthracite/});
 eq(await yachtEdit.isVisible(),false,'Yacht pricing stays inside its collapsed section');
 await assistance.getByRole('region',{name:'Expo',exact:true}).locator('summary').first().click();
 const expoTiles=assistance.getByRole('region',{name:'Fliser',exact:true});
 await expoTiles.locator('summary').first().click();
 eq(await expoTiles.getByText(/Hvis beboeren velger «Utvidelse av bad», eller badet er større enn standard, må du justere pristillegget/).isVisible(),true,'Both cases are visible before opening the price editor');
 const standardArea=expoTiles.getByText('Mengde i prisgrunnlaget: 15 m²',{exact:true});
 eq(await standardArea.isVisible(),true,'Yacht area is read from the published tile line');
 await yachtEdit.click();
 eq(await standardArea.isVisible(),true,'The price editor keeps the original area visible');
 eq(await expoTiles.getByText(/Beregn for boligens faktiske flisareal/).isVisible(),true);
 const amount=assistance.getByLabel('Nytt pristillegg for boligen');
 eq(await amount.inputValue(),'8536,5','The editor opens at the current net price');
 await amount.fill('9250,50');
 await assistance.getByRole('button',{name:'Lagre for denne boligen',exact:true}).click();
 await yachtEdit.waitFor();
 const priceUpdate=await page.evaluate(()=>window.__calls.find(c=>c.p_action==='yacht_price'));
 eq(priceUpdate.p_unit_id,'unit');
 eq(priceUpdate.p_payload.net_cents,925050);
 if(!await floorChoice.isVisible()) await tileGroup.locator('summary').click();
 await floorChoice.check();
 eq(await assistance.getByRole('heading',{name:'Hvem hjelper deg med tilvalgene?',exact:true}).isVisible(),true);
 await assistance.getByRole('button',{name:'Lagre valg til senere',exact:true}).click();
 await assistance.getByText('Lagret – ikke bestilt',{exact:true}).waitFor();
 eq(await page.evaluate(()=>window.__state.choice_draft.offer_ids.sort()),['floor','oak']);
 await assistanceShell.getByRole('button',{name:'Lukk hjelp beboeren med bestilling'}).click();
 await page.getByRole('button',{name:'Hjelp beboeren med bestilling',exact:true}).click();
 await tileGroup.locator('summary').click();
 eq(await floorChoice.isChecked(),true,'Reopening the staff view shows the shared selection');
 await assistance.getByRole('button',{name:'Se over valget',exact:true}).click();
 await assistance.getByLabel('Beboerens fulle navn').fill('QA Beboer');
 const assistedSubmit=assistance.getByRole('button',{name:'Bekreft på vegne av beboeren',exact:true});
 eq(await assistedSubmit.isDisabled(),true);
 await assistance.getByRole('checkbox',{name:/Jeg er beboeren/}).check();
 await assistedSubmit.click();
 await assistance.getByRole('heading',{name:'Bekreftet bestilling · utgave 2'}).waitFor();
 eq(await assistance.getByText('Registrert av QA Ansatt. Beboeren bekreftet samtykke.').isVisible(),true);
 const helperCall=await page.evaluate(()=>window.__calls.find(c=>c.name==='bolig_assisted_resident_order'&&c.p_action==='confirm'));
 eq(helperCall.p_unit_id,'unit');eq(helperCall.p_payload.resident_consented,true);eq(helperCall.p_payload.name,'QA Beboer');
 await assistanceShell.getByRole('button',{name:'Lukk hjelp beboeren med bestilling'}).click();
 // Switching back to resident after reopen retains the old receipt and seeds previous options.
 await page.evaluate(()=>window.__show('public'));await page.getByRole('heading',{name:'Velg det som passer deg'}).waitFor();await expoSummary.click();await furnitureSummary.click();eq(await page.getByRole('checkbox',{name:'Eik med montering'}).isChecked(),true);eq(await page.getByRole('heading',{name:'Din bekreftede bestilling · utgave 1'}).isVisible(),true);eq(await page.getByText('Denne bekreftelsen gjelder frem til',{exact:false}).isVisible(),true);
 await page.evaluate(()=>{window.__deny=true;});await page.getByRole('button',{name:'Hent siste status',exact:true}).click();await page.getByRole('heading',{name:'Portalen kan ikke åpnes'}).waitFor();eq(await page.getByRole('heading',{name:'Din bekreftede bestilling · utgave 1'}).count(),0,'Revoked access removes frozen details');eq(errors,[]);
 console.log('PASS direct confirmation Chromium: '+checks+' assertions; one confirmation, price review, explicit name/approval, lost response exact retry, locked receipt, mobile, read-only iframe preview, per-unit reopening, prefilled previous choices and revoked access. Artifacts: '+tmp);
}catch(e){if(page)console.error((await page.locator('body').innerText()).slice(-2500));throw e;}finally{await browser?.close();await new Promise(r=>server?server.close(r):r());}
