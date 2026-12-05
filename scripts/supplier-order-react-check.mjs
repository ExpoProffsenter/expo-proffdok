import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import {build} from 'vite';import react from '@vitejs/plugin-react';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supplier-order-')),entry=path.join(tmp,'entry.jsx');
fs.writeFileSync(entry,`import React from '${root}/node_modules/react/index.js';import {createRoot} from '${root}/node_modules/react-dom/client.js';import Order from '${root}/src/modules/storeCatalog/SupplierOrder.jsx';import PriceSearch from '${root}/src/modules/storeCatalog/StorePriceSearchView.jsx';import HeaderHelp from '${root}/src/modules/help/HeaderHelp.jsx';import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';import DraftAssistant from '${root}/src/modules/ai/CompanyAiWorkflowDraft.jsx';import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';const root=createRoot(document.getElementById('app'));globalThis.renderOrder=props=>root.render(React.createElement(WorkspaceHelpScope,{help:{Assistant:CompanyAiHelp,DraftAssistant,userId:'user',workspace:'prissok'}},React.createElement(HeaderHelp,{scopeKey:props.companyId,aiUserId:'user',aiWorkspace:'prissok'}),React.createElement(Order,{key:props.companyId,...props})));globalThis.renderPicklist=()=>root.render(React.createElement(PriceSearch));`);
const result=await build({root,configFile:false,logLevel:'silent',define:{'process.env.NODE_ENV':'"development"'},plugins:[react(),{name:'order-api-boundary',enforce:'pre',resolveId(id){if(id.endsWith('/supplierOrderClient.js')||id==='./supplierOrderClient.js')return '\0order-test-api';if(id.endsWith('moduleAccessClient.js'))return '\0order-access';if(id.endsWith('/companyAiClient.js'))return '\0order-ai';if(id.endsWith('workProfileClient.js'))return '\0order-profile';},load(id){if(id==='\0order-ai')return 'export const getCompanyAiContext=async()=>({company_id:"company",user_id:"user",can_use:true});export const companyAiAction=async body=>{window.modelCalls.push(body);return body.action==="draft_workflow"?{draft:{message:"Syntetisk leverandørmelding"}}:{allowed:true};};';if(id==='\0order-access')return `export const getStoredSupabaseSession=()=>({userId:'user',accessToken:'qa'});export const rpcWithStoredSession=(...a)=>window.catalogRpc(...a);export const MANAGED_ACCESS_EVENT='qa-managed';export const MODULE_ACCESS_EVENT='qa-module';`;if(id==='\0order-profile')return `export const WORK_PROFILE_EVENT='qa-profile';export const readCachedWorkProfileState=()=>({active_company_id:'company'});export const getMyWorkProfileState=async()=>({active_company_id:'company'});`;if(id==='\0order-test-api')return `export const supplierOrderContext=(...a)=>window.mock.context(...a);export const deleteSupplierOrderContact=(...a)=>window.mock.remove(...a);export const prepareSupplierOrder=(...a)=>window.mock.prepare(...a);export const sendSupplierOrder=(...a)=>window.mock.send(...a);`;}}],build:{write:false,minify:false,lib:{entry,formats:['iife'],name:'OrderQa',cssFileName:'order-qa'}}});
const output=(Array.isArray(result)?result[0]:result).output,js=output.find(f=>f.type==='chunk'&&f.isEntry).code,css=output.filter(f=>f.type==='asset'&&f.fileName.endsWith('.css')).map(f=>f.source).join('\n');
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:16px Arial;background:#fff;color:#152733;margin:16px}button{padding:12px;background:#087c89;color:white;border:0;border-radius:8px;cursor:pointer;margin:0}button:disabled{opacity:.5}button.secondary{background:#e2eeee;color:#173139}${css}</style><div id="app"></div><script src="/qa.js"></script>`;
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':req.url==='/qa.js'?'text/javascript':'text/html'});res.end(req.url==='/qa.js'?js:html);});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser,checks=0;const eq=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1200,height:1000}});page.setDefaultTimeout(8000);let dialogs=0;page.on('dialog',dialog=>{dialogs++;dialog.dismiss();});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}`);assert.deepEqual(errors,[],'harness loaded');
 await page.evaluate(()=>{
  window.calls=[];window.modelCalls=[];window.fail=false;window.contacts=[{id:'saved',name:'Lagret Grossist',email:'saved@example.invalid'}];
  window.mock={context:async()=>({company:{companyName:'QA Firma'},replyTo:'sender@example.invalid',contacts:window.contacts}),remove:async(c,id)=>{window.contacts=window.contacts.filter(v=>v.id!==id);},prepare:async(c,id,order)=>{window.calls.push({kind:'prepare',c,id,order});return {snapshot:{...order,company:{companyName:'QA Firma'},replyTo:'sender@example.invalid',totalNet:308.63,items:order.items.map(i=>({...i,description:'Serverens varenavn',supplier:'Produsent A',number:'0012',gtin:'07000000000001',unitNet:123.45,lineNet:308.63}))}};},send:async(c,id,order)=>{window.calls.push({kind:'send',c,id,order});if(window.fail){let e=new Error('Sendingen kunne ikke bekreftes.');e.uncertain=true;throw e;}if(order.remember)window.contacts=[...window.contacts,{id:'new',name:order.supplierName,email:order.to}];}};
  window.props={companyId:'company',orderNumber:'00458',items:[{id:'a',description:'Klientens varenavn',supplier_name:'Produsent A',supplier_product_number:'0012',pickQuantity:'2,5',purchase_net_ex_vat:987654},{id:'b',description:'Vare B',supplier_name:'Produsent B',supplier_product_number:'0023',pickQuantity:'3'}]};window.renderOrder(window.props);
 });
 await page.waitForTimeout(100);assert.deepEqual(errors,[],'component rendered');assert((await page.locator('body').innerText()).includes('Send bestilling'),await page.content());const button=name=>page.getByRole('button',{name,exact:true});
 await button('Send bestilling til leverandør').click();await page.getByLabel('Leverandørnavn',{exact:true}).waitFor();
 const order=page.getByRole('dialog',{name:'Bestilling til leverandør',exact:true});
 const aiPanel=order.locator('.pd-ai-side-panel');
 const message=order.getByLabel('Melding til leverandør (valgfritt)');
 await order.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true}).click();
 await aiPanel.getByRole('button',{name:'Sjekk bestillingskladden',exact:true}).waitFor();
 await aiPanel.getByRole('button',{name:'Lag forslag til leverandørmelding',exact:true}).click();
 await aiPanel.getByLabel('Hva vil du lage?').fill('Fiktiv leveringsinstruks');
 await aiPanel.getByRole('button',{name:'Lag forslag',exact:true}).click();
 await aiPanel.getByRole('button',{name:'OK, utfør',exact:true}).waitFor();
 eq(await message.inputValue(),'','message remains empty before confirmation');
 await aiPanel.getByRole('button',{name:'OK, utfør',exact:true}).click();
 await aiPanel.getByRole('button',{name:'Tilbake til skjema',exact:true}).click();
 eq(await message.inputValue(),'Syntetisk leverandørmelding');
 eq(await page.evaluate(()=>window.calls),[],'confirmation does not submit, preview or send');
 eq(await page.evaluate(()=>window.modelCalls),[
  {action:'draft_workflow',companyId:'company',workflow:'supplier_order_note',question:'Fiktiv leveringsinstruks'},
  {action:'check_workflow',companyId:'company',workflow:'supplier_order_note'},
 ],'only typed instructions and scope are sent');
 await page.getByLabel('Lagret leverandør',{exact:true}).selectOption('saved');eq(await page.getByLabel('E-post til leverandør').inputValue(),'saved@example.invalid');
 await page.getByLabel('Lagret leverandør',{exact:true}).selectOption('');await page.getByLabel('Leverandørnavn',{exact:true}).fill('Min leverandør');await page.getByLabel('E-post til leverandør').fill('own@example.invalid');
 eq(await page.getByLabel('Bestillingsreferanse (valgfritt)').inputValue(),'00458');await page.getByLabel('Leveringsadresse').fill('QA gate 1');await page.getByLabel('Melding til leverandør (valgfritt)').fill('Lever på fredag');await page.getByLabel('Husk leverandør og e-post for senere bestillinger i firmaet').check();
 await page.getByLabel('Velg varer fra vareleverandør').selectOption('Produsent A');eq(await page.locator('.supplierOrderItems input:checked').count(),1);
 await button('Forhåndsvis bestilling').click();await button('Send bestilling').waitFor();eq(await page.getByText('Serverens varenavn',{exact:true}).count(),1,'preview uses server snapshot');eq((await page.locator('body').innerText()).includes('987654'),false);eq((await page.locator('body').innerText()).includes('123,45'),true);eq((await page.locator('body').innerText()).includes('Ved utkjøring tilkommer leveringsomkostninger.'),true);
 await page.setViewportSize({width:390,height:844});eq(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'mobile price preview has no horizontal page overflow');if(process.env.SUPPLIER_ORDER_QA_DIR)await page.screenshot({path:path.join(process.env.SUPPLIER_ORDER_QA_DIR,'preview-mobile.png'),fullPage:true});await page.setViewportSize({width:1200,height:1000});
 await page.evaluate(()=>window.fail=true);await button('Send bestilling').click();await button('Prøv sending igjen').waitFor();eq(await button('Rediger bestilling').count(),0,'unknown status preserves payload');
 await button('Avbryt').click();eq(dialogs,0,'cancel is silent');await button('Send bestilling til leverandør').click();await page.evaluate(()=>window.fail=false);await button('Prøv sending igjen').evaluate(el=>{el.click();el.click();});await page.getByRole('heading',{name:'Bestillingen er sendt',exact:true}).waitFor();
 const calls=await page.evaluate(()=>window.calls);eq(calls.filter(c=>c.kind==='send').length,2,'one failure, one retry, no double send');eq(calls[1].id,calls[2].id,'retry retains request id');eq(calls[1].order,calls[2].order);eq(calls[0].order.items,[{id:'a',quantity:'2.5'}],'only references and quantity');eq(await page.getByText('Leverandør og e-postadresse er lagret for firmaet.').count(),1);
 await button('Ny bestilling').click();await page.getByLabel('Lagret leverandør',{exact:true}).selectOption('new');eq(await page.evaluate(()=>window.calls.filter(c=>c.kind==='prepare').length),1,'new order must not automatically preview');eq(await page.getByLabel('E-post til leverandør').inputValue(),'own@example.invalid');await button('Slett lagret leverandør').click();eq(await page.getByRole('option',{name:'Min leverandør – own@example.invalid'}).count(),0);
 const shots=process.env.SUPPLIER_ORDER_QA_DIR||tmp;fs.mkdirSync(shots,{recursive:true});await page.screenshot({path:path.join(shots,'desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});eq(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'mobile form has no horizontal overflow');await page.screenshot({path:path.join(shots,'mobile.png'),fullPage:true});
 await page.evaluate(()=>{window.props={...window.props,companyId:'other-company'};window.renderOrder(window.props);});await button('Send bestilling til leverandør').click();await page.getByLabel('Leverandørnavn',{exact:true}).waitFor();eq(await page.getByLabel('Leverandørnavn',{exact:true}).inputValue(),'','company change clears recipient');
 await page.evaluate(()=>window.renderOrder({...window.props,disabled:true}));eq(await button('Forhåndsvis bestilling').isDisabled(),true);eq(await button('Send bestilling til leverandør').isDisabled(),true);eq(errors,[],'no runtime React errors');
 // Exercise the real Prissøk view, including its styles and actual Cordel hook.
 await page.setViewportSize({width:1200,height:1000});
 await page.evaluate(()=>{
  window.catalogProduct={...window.props.items[0],supplier_product_number:'0012',gtin:'07000000000001',purchase_net_ex_vat:123.45,customer_price_ex_vat:200};
  const refs=[{id:'a',supplier_product_number:'0012',gtin:'07000000000001',quantity:'2.5'}];
  window.sessionStorage.setItem('expo-proffdok:price-search:worklist:v1',JSON.stringify(refs));
  window.sessionStorage.setItem('expo-proffdok:price-search:active-picklist:v1',JSON.stringify({id:'saved-list',revision:1,userId:'user',companyId:'company'}));
  window.catalogRpc=async n=>{
   if(n==='list_mobile_store_picklists')return [{id:'saved-list',revision:1,order_number:'00458',items:refs}];
   if(n==='get_cordel_export_access')return true;
   if(n==='search_internal_store_catalog_prices')return [window.catalogProduct];
   throw Error('Unexpected catalog RPC: '+n);
  };
  window.renderPicklist();
 });
 await page.getByRole('heading',{name:'Plukkliste (1)',exact:true}).waitFor();await button('Last ned til Cordel').waitFor();
 const actions=page.locator('.priceSearchPicklistActions');
 eq(await actions.getByRole('button').allTextContents(),[' Send bestilling til leverandør',' Skriv ut plukkliste',' Last ned til Cordel',' Skriv ut priser'],'one stable action row');
 const boxes=await actions.getByRole('button').evaluateAll(nodes=>nodes.map(n=>({top:n.getBoundingClientRect().top,height:n.getBoundingClientRect().height})));
 eq(boxes.every(b=>Math.abs(b.top-boxes[0].top)<1),true,'desktop actions align on one row');eq(boxes.every(b=>b.height===56),true,'all action buttons have the same height');
 eq(await page.locator('.priceSearchPricePrint').getByLabel('Inkluder interne priser i prisutskrift').count(),1,'sensitive print option belongs to price printing');
 await button('Skjul valgte varer').click();eq(await page.locator('.priceSearchSelected .priceSearchSelectedProduct').isVisible(),false);eq(await actions.isVisible(),true);await button('Vis valgte varer').click();
 await button('Send bestilling til leverandør').click();await page.getByLabel('Leverandørnavn',{exact:true}).fill('Behold denne kladden');
 await button('Avbryt').click();await page.locator('.priceSearchSelected .priceSearchPickQuantity input').fill('3');await button('Lagre endringer').waitFor();await button('Send bestilling til leverandør').click();eq(await page.getByLabel('Leverandørnavn',{exact:true}).inputValue(),'Behold denne kladden','close, edit quantity and reopen retain the supplier draft');
 await button('Avbryt').click();
 if(process.env.SUPPLIER_ORDER_QA_DIR)await page.screenshot({path:path.join(process.env.SUPPLIER_ORDER_QA_DIR,'picklist-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});await button('Skriv ut priser').waitFor({state:'hidden'});
 eq(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'full picklist has no mobile page overflow');
 const mobileBoxes=await actions.getByRole('button').evaluateAll(nodes=>nodes.map(n=>({top:n.getBoundingClientRect().top,left:n.getBoundingClientRect().left,height:n.getBoundingClientRect().height,width:n.getBoundingClientRect().width})));
 eq(mobileBoxes.length,3);eq(mobileBoxes[0].width>mobileBoxes[1].width,true,'mobile primary action spans both columns');eq(Math.abs(mobileBoxes[1].top-mobileBoxes[2].top)<1,true,'mobile print and Cordel share one row');
 if(process.env.SUPPLIER_ORDER_QA_DIR)await page.screenshot({path:path.join(process.env.SUPPLIER_ORDER_QA_DIR,'picklist-mobile.png'),fullPage:true});
 eq(errors,[],'full Prissøk integration has no runtime errors');
 console.log(`supplier-order-react-check: ${checks} assertions OK (Chromium desktop/mobile, mock API, no email sent); screenshots: ${shots}`);
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));fs.rmSync(tmp,{recursive:true,force:true});}
