import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {build} from 'vite';
import react from '@vitejs/plugin-react';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || './qa/node_modules/playwright/index.mjs');
const root = process.cwd();
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'commerce-ai-'));
let browser;
let server;
try {
  const module = async (name,code) => {
    const file=path.join(temp,name);
    await fs.writeFile(file,code);
    return file;
  };
  const ai = await module('ai.js',`
    export async function getCompanyAiContext() {
      return {company_id:window.workCompany,user_id:'qa',can_use:window.aiAllowed};
    }
    export async function companyAiAction(body) { window.providerCalls.push(body); throw Error('Unexpected provider call'); }
  `);
  const registry = await module('client.js',`
    export function getAppSupabaseClient() { return {rpc: async (name) => {
      window.commands.push(name);
      if(name==='pro_catalog_order_context') return {data:{company_id:window.catalogCompany,user_id:'qa'}};
      if(name==='pro_catalog_order_search') return {data:[window.product]};
      throw Error('Unexpected catalogue command: '+name);
    }};}
  `);
  const stock = await module('stock.js',`
    export async function stocktakeRpc(name,args) {
      window.commands.push(name);
      if(name==='stocktake_list') return [];
      if(name==='stocktake_area_get'){
        if(args.p_company_id!=='firm-a'||args.p_id!=='session-a'||args.p_area_id!=='area-a') throw Error('Wrong area');
        return {session:{id:'session-a',company_id:'firm-a',title:'QA Telling',warehouse:'QA Lager',closed:false},
          areas:[{id:'area-a',name:'Hylle A',owner_id:window.areaOwner,status:'counting',revision:3,note:'Eldre stoppmerknad',line_count:0}],items:[],total:0};
      }
      throw Error('Unexpected stocktake command: '+name);
    }
    export const allStocktakeLines = () => {throw Error('Unexpected export');};
  `);
  const cordel = await module('cordel.js',`export const useCordelAccess=()=>false;export const readCordelAccess=async()=>false;`);
  const entry = await module('entry.jsx',`
    import React,{useState} from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import ProCatalogOrders from '${root}/src/modules/storeCatalog/ProCatalogOrders.jsx';
    import StocktakeWorkspace from '${root}/src/modules/stocktake/StocktakeWorkspace.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';
    import {publishWorkProfileState} from '${root}/src/modules/access/workProfileClient.js';
    import {writeOrderDraft} from '${root}/src/modules/storeCatalog/proCatalogOrderClient.js';
    import {EMPTY_COUNT,stocktakeStorageKey,writeCountDraft} from '${root}/src/modules/stocktake/stocktakeModel.mjs';

    window.workCompany=window.catalogCompany='firm-a';
    window.areaOwner='qa';
    window.aiAllowed=true;
    window.commands=[];
    window.providerCalls=[];
    window.product={id:'sku-a',description:'Fiktiv rørdel',supplier_name:'QA Katalog',supplier_product_number:'QA-10'};
    const context={user_id:'qa',company_id:'firm-a',company:{companyName:'QA Firma'},contacts:[],internal_catalog:true};
    publishWorkProfileState({active_company_id:context.company_id});
    writeOrderDraft(context,{items:[{...window.product,quantity:'0,1'}]});
    writeCountDraft(stocktakeStorageKey(context),{
      activeId:'session-a',areaId:'area-a',areaRevision:3,areaNotes:{'area-a':'Eldre stoppmerknad'},
      draft:{...EMPTY_COUNT,location:'Hylle A'},
    });
    function App() {
      const [kind,setKind]=useState('order');
      return <WorkspaceHelpScope help={{userId:'qa', key:kind, workspace:kind, Assistant:CompanyAiHelp}}>
        <button type="button" onClick={()=>setKind('order')}>Vis varebestilling</button>
        <button type="button" onClick={()=>setKind('stock')}>Vis varetelling</button>
        {kind==='order' ? <ProCatalogOrders context={context} mode="order"/> : <StocktakeWorkspace context={context}/>}
      </WorkspaceHelpScope>;
    }
    createRoot(document.getElementById('app')).render(<App/>);
  `);
  const built=await build({
    root,configFile:false,logLevel:'silent',plugins:[react()],
    define:{'process.env.NODE_ENV':'"production"'},
    resolve:{alias:{
      'react/jsx-runtime':path.join(root,'node_modules/react/jsx-runtime.js'),
      '../ai/companyAiClient.js':ai, './companyAiClient.js':ai,
      '../access/appSupabaseClientRegistry.js':registry,
      './stocktakeClient.js':stock, '../stocktake/stocktakeClient.js':stock,
      '../cordel/cordelAccess.js':cordel,
    }},
    build:{write:false,lib:{entry,formats:['es'],name:'CommerceAI',cssFileName:'commerce-ai'}},
  });
  const files=(Array.isArray(built)?built[0]:built).output;
  const assets=new Map(files.map(f=>['/'+f.fileName,f.type==='chunk'?f.code:f.source]));
  const js=files.find(f=>f.type==='chunk'&&f.isEntry).fileName;
  const css=files.find(f=>f.fileName.endsWith('.css'))?.fileName;
  server=http.createServer((req,res)=>{
    if(assets.has(req.url)){
      res.setHeader('content-type',req.url.endsWith('.css')?'text/css':'text/javascript');
      res.end(assets.get(req.url));
      return;
    }
    res.setHeader('content-type','text/html; charset=utf-8');
    res.end(`<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${css?'<link rel="stylesheet" href="/'+css+'">':''}<div id=app></div><script type=module src="/${js}"></script>`);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  for(const width of [390,1366]){
    const page=await browser.newPage({viewport:{width,height:850}});
    await page.goto('http://127.0.0.1:'+server.address().port);
    const panel=page.locator('.pd-ai-side-panel');
    const openHelp=async scope=>{
      await scope.locator('.workspace-popup-help summary').click();
      await scope.getByRole('button',{name:'Bruk KI'}).click();
    };
    const order=page.getByRole('region',{name:'Varebestilling'});
    const amount=order.getByRole('spinbutton',{name:'Antall Fiktiv rørdel'});
    await openHelp(order);
    await panel.getByRole('button',{name:'Sjekk bestillingskladden'}).click();
    await panel.getByRole('button',{name:'Finn vare til bestillingskladden'}).click();
    await panel.getByLabel('Søk etter neste vare').fill('QA-10');
    await panel.getByRole('button',{name:/Fiktiv rørdel.*QA-10/}).click();
    await panel.getByLabel('Hvor mange skal legges til?').fill('0,2');
    await panel.getByRole('button',{name:'Se over varelinjen'}).click();
    await panel.getByText(/Samlet antall i kladden blir 0,3/).waitFor();
    assert.equal(await amount.inputValue(),'0,1');
    const confirm=panel.getByRole('button',{name:'OK, utfør'});
    await page.evaluate(()=>{window.catalogCompany='firm-b';});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'ikke tilgjengelig'}).waitFor();
    await page.evaluate(()=>{window.catalogCompany='firm-a';window.aiAllowed=false;});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen'}).waitFor();
    await page.evaluate(()=>{window.aiAllowed=true;});
    await confirm.click();
    await panel.getByRole('status').filter({hasText:'Varen ligger i bestillingskladden'}).waitFor();
    assert.equal(await amount.inputValue(),'0,3');
    await page.getByRole('button',{name:'Tilbake til skjema'}).click();

    await page.getByRole('button',{name:'Vis varetelling'}).click();
    const stocktake=page.locator('.stocktakeWorkspace');
    const note=stocktake.getByLabel('Hvor stoppet du? / merknad');
    await openHelp(stocktake);
    await panel.getByRole('button',{name:'Se hva som gjenstår i tellingen'}).click();
    await panel.getByRole('button',{name:'Klargjør stoppmerknad'}).click();
    await panel.getByLabel('Hva er ferdig telt?').fill('Venstre side.');
    await panel.getByLabel('Hvor skal neste teller fortsette?').fill('Begynn ved blå kasse.');
    await panel.getByRole('button',{name:'Se over stoppmerknaden'}).click();
    assert.equal(await note.inputValue(),'Eldre stoppmerknad');
    await page.evaluate(()=>{window.areaOwner='annen';});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'Området er endret eller overtatt'}).waitFor();
    assert.equal(await note.inputValue(),'Eldre stoppmerknad');
    await page.evaluate(()=>{window.areaOwner='qa';});
    await note.evaluate(node=>{
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(node,'Nyere stoppmerknad');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'merknadskladden er endret'}).waitFor();
    await panel.getByRole('button',{name:'Rediger forslaget'}).click();
    await panel.getByRole('button',{name:'Se over stoppmerknaden'}).click();
    await confirm.click();
    await panel.getByRole('status').filter({hasText:'Merknaden ligger i området'}).waitFor();
    assert.equal(await note.inputValue(),'Nyere stoppmerknad\n\nTelt: Venstre side.\nFortsett ved: Begynn ved blå kasse.');
    assert.deepEqual(await page.evaluate(()=>window.providerCalls),[]);
    assert.equal(await page.evaluate(()=>window.commands.some(name=>/record|prepare|send/.test(name))),false);
    await page.close();
  }
  console.log('Commerce KI browser PASS: real order/stocktake, mobile/desktop, thousandths, confirmation, revoked KI/role, stale notes and no commands.');
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.close(resolve));
  await fs.rm(temp,{recursive:true,force:true});
}
