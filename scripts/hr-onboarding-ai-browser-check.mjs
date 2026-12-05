import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {build} from 'vite';
import react from '@vitejs/plugin-react';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'./qa/node_modules/playwright/index.mjs');
const root=process.cwd();
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'hr-onboarding-ai-'));
let browser;
let server;
try {
  const fixture=path.join(temp,'fixture.jsx');
  const client=path.join(temp,'client.js');
  await fs.writeFile(client,`
    export function getAppSupabaseClient(){ return {
      functions:{invoke:async(name,{body})=>{
        if(name!=='company-ai')throw Error('Unexpected function '+name);
        window.modelCalls.push(body);
        return {data:body.action==='draft_workflow'?{draft:{intro:'Generell syntetisk innledning'}}:{allowed:true}};
      }},
      rpc:(name,args)=>{
        if(name==='company_ai_context')return {abortSignal:async()=>({
          data:{company_id:window.workCompany,user_id:'qa',can_use:window.aiAllowed},
        })};
        window.calls.push({name,args});
        if(name==='hr_template_list')return Promise.resolve({data:{
          context:{company_id:'qa-company',user_id:'qa',administer:window.hrAllowed},templates:[],next:null,
        }});
        throw Error('Unexpected HR call '+name);
      },
    };}
  `);
  await fs.writeFile(fixture,`
    import React from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import Templates from '${root}/src/modules/hr/HrConversationTemplates.jsx';
    import HeaderHelp from '${root}/src/modules/help/HeaderHelp.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';
    import {publishWorkProfileState} from '${root}/src/modules/access/workProfileClient.js';
    const context={company_id:'qa-company',user_id:'qa',administer:!location.search};
    window.workCompany=context.company_id;window.hrAllowed=true;window.aiAllowed=true;window.calls=[];window.modelCalls=[];
    publishWorkProfileState({active_company_id:context.company_id});
    createRoot(document.getElementById('app')).render(
      <WorkspaceHelpScope help={{Assistant:CompanyAiHelp,userId:'qa',key:'qa',workspace:'hr'}}>
        <header><HeaderHelp scopeKey="hr-qa" aiUserId="qa" aiWorkspace="hr"/></header>
        <Templates context={context}/>
      </WorkspaceHelpScope>
    );
  `);
  const out=await build({
    root,configFile:false,plugins:[react()],logLevel:'silent',
    define:{'process.env.NODE_ENV':'"production"'},
    resolve:{alias:{
      'react/jsx-runtime':path.join(root,'node_modules/react/jsx-runtime.js'),
      '../access/appSupabaseClientRegistry.js':client,
    }},
    build:{write:false,lib:{entry:fixture,formats:['es'],name:'OnboardingQa',cssFileName:'onboarding'}},
  });
  const files=(Array.isArray(out)?out[0]:out).output;
  const assets=new Map(files.map(f=>['/'+f.fileName,f.type==='chunk'?f.code:f.source]));
  const entry=files.find(f=>f.type==='chunk'&&f.isEntry).fileName;
  const css=files.find(f=>f.fileName.endsWith('.css'))?.fileName;
  server=http.createServer((req,res)=>{
    if(assets.has(req.url)){
      res.setHeader('content-type',req.url.endsWith('.css')?'text/css':'text/javascript');
      res.end(assets.get(req.url));return;
    }
    res.setHeader('content-type','text/html; charset=utf-8');
    res.end(`<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${css?'<link rel=stylesheet href="/'+css+'">':''}<div id=app></div><script type=module src="/${entry}"></script>`);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const url='http://127.0.0.1:'+server.address().port;
  for(const width of [390,1366]){
    const page=await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    const templates=page.locator('details.hr-templates'),panel=page.locator('.pd-ai-side-panel');
    await templates.locator(':scope > summary').click();
    if (width===390) {
      await templates.locator('.workspace-popup-help summary').click();
      await templates.getByRole('button',{name:'Bruk KI',exact:true}).click();
    } else {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    }
    await panel.getByRole('button',{name:'Klargjør oppstartsmal'}).click();
    const review=panel.getByRole('button',{name:'Se over oppstartsmalen'});
    assert.equal(await review.isDisabled(),true);
    await panel.getByLabel('Hva skal malen brukes til?').selectOption('new-task');
    await panel.getByLabel('Verktøy og arbeidsmåte').check();
    await review.click();
    await panel.getByText('Opplæring i en ny arbeidsoppgave',{exact:true}).waitFor();
    await panel.getByText(/Hvilken arbeidsoppgave skal øves på/).waitFor();
    const confirm=panel.getByRole('button',{name:'OK, utfør'});
    assert.equal(await templates.getByRole('region',{name:'Valgt samtalemal'}).count(),0);
    await page.evaluate(()=>{window.workCompany='annet-firma';});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'arbeidsfirmaet er endret'}).waitFor();
    await page.evaluate(()=>{window.workCompany='qa-company';window.aiAllowed=false;});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen'}).waitFor();
    await page.evaluate(()=>{window.aiAllowed=true;window.hrAllowed=false;});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'Du har ikke lenger tilgang til å administrere samtalemaler'}).waitFor();
    await page.evaluate(()=>{window.hrAllowed=true;});
    await confirm.click();
    await templates.getByRole('status').filter({hasText:'Oppstartsmalen ligger i en ny kladd'}).waitFor();
    assert.equal(await templates.getByLabel('Malnavn').inputValue(),'Opplæring i en ny arbeidsoppgave');
    assert.equal(await templates.getByLabel('Samtaletype').inputValue(),'followup');
    assert.equal(await templates.getByRole('navigation',{name:'Spørsmål i malen'}).locator('li').count(),4);
    assert.equal(await templates.locator('.workspace-popup-help').count(),0,'An existing dirty template must retain the editor.');
    await templates.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true}).click();
    await panel.getByRole('button',{name:'Lag forslag til samtalemal',exact:true}).click();
    await panel.getByLabel('Hva vil du lage?').fill('Fiktiv samtalemal');
    await panel.getByRole('button',{name:'Lag forslag',exact:true}).click();
    await panel.getByRole('button',{name:'OK, utfør',exact:true}).waitFor();
    assert.notEqual(await templates.getByLabel('Kort innledning').inputValue(),'Generell syntetisk innledning');
    await panel.getByRole('button',{name:'OK, utfør',exact:true}).click();
    await panel.getByRole('button',{name:'Tilbake til skjema',exact:true}).click();
    assert.equal(await templates.getByLabel('Kort innledning').inputValue(),'Generell syntetisk innledning');
    assert.deepEqual(await page.evaluate(()=>window.modelCalls.map(({action,workflow})=>[action,workflow])),
      [['draft_workflow','hr_template'],['check_workflow','hr_template']]);
    await templates.getByRole('button',{name:'Forhåndsvis mal'}).click();
    await templates.getByText(/Hvem følger opp og når møtes dere igjen/i).waitFor();
    const calls=await page.evaluate(()=>window.calls);
    assert(calls.every(call=>call.name==='hr_template_list'&&call.args.p_company_id==='qa-company'));
    await page.close();
  }
  const employee=await browser.newPage();
  await employee.goto(url+'?employee');
  await employee.waitForFunction(()=>typeof window.hrAllowed==='boolean');
  assert.equal(await employee.locator('details.hr-templates').count(),0);
  await employee.close();
  console.log('HR onboarding KI browser PASS: actual editor, mobile/desktop, selected topics, no access/role or company cross, dirty template, confirmation and no write.');
} finally {
  await browser?.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  await fs.rm(temp,{recursive:true,force:true});
}
