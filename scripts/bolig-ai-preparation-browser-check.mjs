import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {build} from 'vite';
import react from '@vitejs/plugin-react';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || './qa/node_modules/playwright/index.mjs');
const root=process.cwd();
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'bolig-ai-preparation-'));
let browser;
let server;
try {
  const fixture=path.join(temp,'case.jsx');
  const ai=path.join(temp,'ai.js');
  const registry=path.join(temp,'client.js');
  await fs.writeFile(ai,`
    export async function getCompanyAiContext(){ return {company_id:window.company,user_id:'qa',can_use:window.aiAllowed}; }
    export async function companyAiAction(body){ window.providerCalls.push(body); throw Error('Unexpected model call'); }
  `);
  await fs.writeFile(registry,`
    export function getAppSupabaseClient(){return {rpc:async (name,args)=>{
      window.boligCommands.push(name);
      if(name==='work_profile_company_profile')return {data:{companyId:args.p_company_id}};
      throw Error('Unexpected test command: '+name);
    }};}
  `);
  await fs.writeFile(fixture,`
    import React,{useState} from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import ResidentImport from '${root}/src/modules/bolig/BoligResidentImport.jsx';
    import BuildingDraftHelp from '${root}/src/modules/bolig/BoligBuildingDraftHelp.jsx';
    import EntranceDraftHelp from '${root}/src/modules/bolig/BoligEntranceDraftHelp.jsx';
    import ResidentNotice from '${root}/src/modules/bolig/BoligResidentNoticeComposer.jsx';
    import HeaderHelp from '${root}/src/modules/help/HeaderHelp.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';
    import {publishWorkProfileState} from '${root}/src/modules/access/workProfileClient.js';
    window.company='firm-a';window.aiAllowed=true;window.providerCalls=[];window.boligCommands=[];window.saves=0;
    publishWorkProfileState({active_company_id:window.company});
    const boligRoot={id:'qa-bolig',title:'Syntetisk boligsameie',revision:1};
    const units=[
      {id:'unit-a',entrance_id:'entry-a',block_id:'block-a',block_name:'Bygg A',address:'Testveien 1',number:'101',additional_contacts:[]},
      {id:'unit-b',entrance_id:'entry-b',block_id:'block-b',block_name:'Bygg B',address:'Testveien 2',number:'101',additional_contacts:[]},
    ];
    const record={root:boligRoot,blocks:[{id:'block-a',name:'Bygg A'},{id:'block-b',name:'Bygg B'},{id:'block-c',name:'Bygg C'}],
      entrances:[{id:'entry-a',block_id:'block-a',address:'Testveien 1'},{id:'entry-b',block_id:'block-b',address:'Testveien 2'},
        {id:'entry-c',block_id:'block-c',address:'Testveien 2'}],
      units:[...units,{id:'unit-c',entrance_id:'entry-c',number:'101',additional_contacts:[]},
        {id:'old-unit',entrance_id:'entry-c',number:'101',archived:true,additional_contacts:[]}]};
    const data={tasks:[],notices:[],units};
    const context={company_id:'firm-a',user_id:'qa',enabled:true,role:'manager'};
    const emptyEntrance={block_id:'block-a',address:'',counts:'4,4,4,4,4,4'};
    function App(){
      const [kind,setKind]=useState('');
      const [draftName,setDraftName]=useState('');
      const [buildingRecord,setBuildingRecord]=useState(record);
      const [entranceDraft,setEntranceDraft]=useState(emptyEntrance);
      window.changeBuildingRevision=()=>setBuildingRecord(previous=>({...previous,root:{...previous.root,revision:previous.root.revision+1}}));
      window.setEntranceDraft=setEntranceDraft;
      return <WorkspaceHelpScope help={{Assistant:CompanyAiHelp,userId:'qa',key:kind,workspace:'bolig'}}>
        <HeaderHelp scopeKey={kind} aiUserId="qa" aiWorkspace="bolig"/>
        <button type="button" onClick={()=>setKind('resident-import')}>Åpne prøveimport</button>
        <button type="button" onClick={()=>setKind('resident-import-shop')}>Prøveimport uten prosjektlederrolle</button>
        <button type="button" onClick={()=>setKind('resident-notice')}>Åpne prøvevarsel</button>
        <button type="button" onClick={()=>setKind('buildings')}>Åpne prøvebygg</button>
        <button type="button" onClick={()=>setKind('buildings-shop')}>Prøvebygg uten prosjektlederrolle</button>
        <button type="button" onClick={()=>setKind('entrances')}>Åpne prøveoppganger</button>
        <button type="button" onClick={()=>setKind('entrances-shop')}>Prøveoppganger uten prosjektlederrolle</button>
        {kind.startsWith('entrances')&&<section aria-label="Oppgangskladd">
          <output aria-label="Ordinær oppgangskladd">{JSON.stringify(entranceDraft)}</output>
          <EntranceDraftHelp context={kind==='entrances'?context:{...context,role:'shop'}} record={buildingRecord}
            blocks={buildingRecord.blocks} draft={entranceDraft} initial={emptyEntrance} onFill={setEntranceDraft}/>
        </section>}
        {kind.startsWith('buildings')&&<section aria-label="Byggkladd">
          <label>Byggnavn<input value={draftName} onChange={event=>setDraftName(event.target.value)}/></label>
          <BuildingDraftHelp context={kind==='buildings'?context:{...context,role:'shop'}}
            record={buildingRecord} draftName={draftName} onFill={setDraftName}/>
        </section>}
        {kind.startsWith('resident-import')&&<ResidentImport context={kind==='resident-import'?context:{...context,role:'shop'}}
          record={record} onChanged={()=>{window.saves++;}}/>}
        {kind==='resident-notice'&&<ResidentNotice context={context} root={boligRoot} data={data}
          onClose={()=>setKind('')} onSaved={()=>{window.saves++;}}/>}
      </WorkspaceHelpScope>;
    }
    createRoot(document.getElementById('app')).render(<App/>);
  `);
  const built=await build({
    root,configFile:false,logLevel:'silent',plugins:[react()],define:{'process.env.NODE_ENV':'"production"'},
    resolve:{alias:{
      'react/jsx-runtime':path.join(root,'node_modules/react/jsx-runtime.js'),
      '../ai/companyAiClient.js':ai,'./companyAiClient.js':ai,'../access/appSupabaseClientRegistry.js':registry,
    }},
    build:{write:false,lib:{entry:fixture,formats:['es'],name:'BoligAI',cssFileName:'bolig-ai'}},
  });
  const files=(Array.isArray(built)?built[0]:built).output;
  const assets=new Map(files.map(file=>['/'+file.fileName,file.type==='chunk'?file.code:file.source]));
  const js=files.find(file=>file.type==='chunk'&&file.isEntry).fileName;
  const css=files.find(file=>file.fileName.endsWith('.css'))?.fileName;
  server=http.createServer((req,res)=>{
    if(assets.has(req.url)){
      res.setHeader('content-type',req.url.endsWith('.css')?'text/css':'text/javascript');
      res.end(assets.get(req.url));return;
    }
    res.setHeader('content-type','text/html; charset=utf-8');
    res.end(`<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${css?'<link rel=stylesheet href="/'+css+'">':''}<div id=app></div><script type=module src="/${js}"></script>`);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const url='http://127.0.0.1:'+server.address().port;
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    const panel=page.locator('.pd-ai-side-panel');
    await page.getByRole('button',{name:'Prøveimport uten prosjektlederrolle'}).click();
    assert.equal(await page.getByRole('button',{name:'Importer beboere fra Excel'}).count(),0);
    await page.getByRole('button',{name:'Åpne prøveimport'}).click();
    await page.getByRole('button',{name:'Importer beboere fra Excel'}).click();
    const importer=page.getByRole('dialog',{name:'Importer beboere'});
    await importer.getByText('Lim inn celler fra Excel',{exact:true}).click();
    await importer.getByLabel('Beboerliste med overskrifter').fill([
      'Adresse;Bolignummer;Navn;E-post','Testveien 1;101;Fiktiv Eier;qa-a@example.invalid',
      'Testveien 1;101;En Annen Eier;qa-b@example.invalid','Testveien 2;101;Fiktiv Tredje;qa-c@example.invalid',
    ].join('\n'));
    await importer.getByRole('button',{name:'Les innlimt liste'}).click();
    if (width === 390) {
      await importer.locator('.workspace-popup-help summary').click();
      await importer.locator('.workspace-popup-help').getByRole('button',{name:'Bruk KI',exact:true}).click();
    } else {
      await importer.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true}).click();
    }
    await panel.getByRole('textbox',{name:'Hva vil du ha hjelp med?'}).fill('Hvordan kontrollerer jeg kolonnene i importkladden?');
    await panel.getByRole('button',{name:'Send spørsmål'}).click();
    await panel.getByRole('log').getByText(/Velg Se over valg for forhåndsvisning/).waitFor();
    await panel.getByRole('button',{name:'Kontroller importkladden'}).click();
    await panel.getByText('3 eierrader i regnearket.',{exact:true}).waitFor();
    await panel.getByRole('button',{name:'Se over valg for forhåndsvisning'}).click();
    assert.equal(await importer.getByRole('heading',{name:'2. Kontroller 2 boliger'}).count(),0);
    const importConfirm=panel.getByRole('button',{name:'OK, utfør'});
    const addressColumn=importer.getByLabel('Adresse',{exact:true});
    await addressColumn.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(node,'1');
      node.dispatchEvent(new Event('change',{bubbles:true}));
    });
    await importConfirm.click();
    await panel.getByRole('alert').filter({hasText:'Importgrunnlaget er endret'}).waitFor();
    await panel.getByRole('button',{name:'Se over kolonnene igjen'}).click();
    await panel.getByText('Samme kolonne er valgt flere ganger.',{exact:false}).waitFor();
    assert.equal(await panel.getByRole('button',{name:'Se over valg for forhåndsvisning'}).isDisabled(),true);
    await addressColumn.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(node,'0');
      node.dispatchEvent(new Event('change',{bubbles:true}));
    });
    await panel.getByRole('button',{name:'Se over valg for forhåndsvisning'}).click();
    await page.evaluate(()=>{window.company='firm-b';});
    await importConfirm.click();
    await panel.getByRole('alert').filter({hasText:'arbeidsfirmaet er endret'}).waitFor();
    await page.evaluate(()=>{window.company='firm-a';window.aiAllowed=false;});
    await importConfirm.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen'}).waitFor();
    await page.evaluate(()=>{window.aiAllowed=true;});
    await importConfirm.click();
    await panel.getByText('2 grupper. 1 må få unik boligkobling. 1 må få hovedkontakt.',{exact:true}).waitFor();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await importer.getByRole('heading',{name:'2. Kontroller 2 boliger'}).waitFor();
    const ambiguous=importer.getByRole('group',{name:/Testveien 2/});
    await ambiguous.getByRole('status').filter({hasText:'2 boliger har samme adresse og bolignummer'}).waitFor();
    const assignment=ambiguous.getByLabel('Koble til bolig');
    assert.equal(await assignment.inputValue(),'');
    assert.deepEqual(await assignment.locator('optgroup[label="Treff på adresse og bolignummer"] option').allTextContents(),
      ['Bygg B · Testveien 2 · 101','Bygg C · Testveien 2 · 101']);
    assert.equal(await assignment.locator('option[value="old-unit"]').count(),0);
    await assignment.selectOption('unit-c');
    assert.equal(await assignment.inputValue(),'unit-c');
    await ambiguous.getByRole('status').waitFor({state:'detached'});
    await importer.getByRole('button',{name:'Lukk og behold utkast'}).click();
    await page.getByRole('button',{name:'Åpne prøvevarsel'}).click();
    const notice=page.getByRole('dialog',{name:'Nytt beboervarsel'});
    const editBody=notice.getByLabel('Melding til beboerne');
    await editBody.fill('Eksisterende tekst.');
    await notice.getByLabel('Hvem gjelder varslet?').selectOption('block');
    await notice.getByLabel('Bygg',{exact:true}).selectOption('block-a');
    await notice.locator('.workspace-popup-help summary').click();
    await notice.getByRole('button',{name:'Bruk KI'}).click();
    await panel.getByRole('textbox',{name:'Hva vil du ha hjelp med?'}).fill('Hvor klargjør jeg tekst til beboervarsel?');
    await panel.getByRole('button',{name:'Send spørsmål'}).click();
    await panel.getByRole('log').getByText(/Klargjør beboermelding/).waitFor();
    await panel.getByRole('button',{name:'Klargjør beboermelding'}).click();
    await panel.getByLabel('Hva skal stå i overskriften?').fill('Fiktiv varseloverskrift');
    await panel.getByLabel('Hva skal skje?').fill('Fiktiv kontroll av fellesanlegg.');
    await panel.getByLabel('Er det et bestemt klokkeslett?').fill('12:00');
    await panel.getByLabel('Hva må beboerne gjøre?').fill('Hold adkomsten fri.');
    const review=panel.getByRole('button',{name:'Se over beboermeldingen'});
    await review.click();
    await panel.getByText('Bygg A · 1 bolig',{exact:true}).waitFor();
    assert.equal(await editBody.inputValue(),'Eksisterende tekst.');
    await editBody.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(node,'Ny tekst i varselkladden.');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const confirm=panel.getByRole('button',{name:'OK, utfør'});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'Varselkladden eller mottakerne er endret'}).waitFor();
    await panel.getByRole('button',{name:'Rediger forslaget'}).click();
    await review.click();
    await confirm.click();
    await panel.getByRole('status').filter({hasText:'Overskrift og melding ligger i varselkladden'}).waitFor();
    assert.match(await editBody.inputValue(), /^Ny tekst i varselkladden\..*Fiktiv kontroll.*12:00.*Hold adkomsten fri/s);
    assert.equal(await notice.getByLabel('Overskrift',{exact:true}).inputValue(),'Fiktiv varseloverskrift');
    assert.equal(await notice.getByLabel('Bygg',{exact:true}).inputValue(),'block-a');
    assert.deepEqual(await page.evaluate(()=>window.providerCalls),[]);
    assert.deepEqual(await page.evaluate(()=>window.boligCommands),['work_profile_company_profile']);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await notice.getByRole('button',{name:'Lukk og behold utkast',exact:true}).click();
    await page.getByRole('button',{name:'Prøvebygg uten prosjektlederrolle'}).click();
    const building=page.getByRole('region',{name:'Byggkladd'});
    assert.equal(await building.locator('.workspace-popup-help').count(),0);
    await page.getByRole('button',{name:'Åpne prøvebygg'}).click();
    const buildName=building.getByLabel('Byggnavn',{exact:true});
    await buildName.fill('Ulagret byggnavn');
    await building.locator('.workspace-popup-help summary').click();
    await building.getByRole('button',{name:'Bruk KI'}).click();
    await panel.getByRole('button',{name:'Klargjør flere bygg'}).click();
    const list=panel.getByLabel('Byggnavn, ett per linje');
    const reviewBuildings=panel.getByRole('button',{name:'Se over byggene'});
    const editBuildings=panel.getByRole('button',{name:'Endre bygglisten'});
    const buildingPick=panel.getByLabel('Bygg til kladden');
    const fillBuilding=panel.getByRole('button',{name:'OK, utfør'});
    await list.fill(['Bygg D','bygg d'].join('\n'));
    await reviewBuildings.click();
    await panel.getByRole('alert').filter({hasText:'Samme byggnavn'}).waitFor();
    await list.fill(['Bygg A','Bygg D','Bygg E'].join('\n'));
    await reviewBuildings.click();
    await panel.getByText('Bygg A · Finnes i prosjektet',{exact:true}).waitFor();
    assert.equal(await buildingPick.locator('option[value="Bygg A"]').count(),0);
    await buildingPick.selectOption('Bygg D');
    await fillBuilding.click();
    await panel.getByRole('alert').filter({hasText:'Byggnavn er allerede fylt ut'}).waitFor();
    assert.equal(await buildName.inputValue(),'Ulagret byggnavn');
    await buildName.evaluate(node=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(node,'');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await page.evaluate(()=>window.changeBuildingRevision());
    await fillBuilding.click();
    await panel.getByRole('alert').filter({hasText:'Bygglisten er endret'}).waitFor();
    await editBuildings.click();
    await reviewBuildings.click();
    await buildingPick.selectOption('Bygg D');
    await page.evaluate(()=>{window.company='firm-b';});
    await fillBuilding.click();
    await panel.getByRole('alert').filter({hasText:'arbeidsfirmaet er endret'}).waitFor();
    assert.equal(await buildName.inputValue(),'');
    await page.evaluate(()=>{window.company='firm-a';});
    await fillBuilding.click();
    await panel.getByRole('status').filter({hasText:'Byggnavnet er lagt i kladden'}).waitFor();
    assert.equal(await buildName.inputValue(),'Bygg D');
    assert.equal(await list.inputValue(),['Bygg A','Bygg D','Bygg E'].join('\n'));
    assert.deepEqual(await page.evaluate(()=>window.providerCalls),[]);
    assert.deepEqual(await page.evaluate(()=>window.boligCommands),['work_profile_company_profile']);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByRole('button',{name:'Prøveoppganger uten prosjektlederrolle'}).click();
    const entrance=page.getByRole('region',{name:'Oppgangskladd'});
    assert.equal(await entrance.locator('.workspace-popup-help').count(),0);
    await page.getByRole('button',{name:'Åpne prøveoppganger'}).click();
    await entrance.locator('.workspace-popup-help summary').click();
    await entrance.getByRole('button',{name:'Bruk KI'}).click();
    await panel.getByRole('button',{name:'Klargjør oppganger'}).click();
    const first=panel.getByRole('group',{name:'Oppgang 1',exact:true});
    await first.getByRole('combobox',{name:'Bygg',exact:true}).selectOption('block-a');
    await first.getByLabel('Adresse',{exact:true}).fill('Testveien 1');
    await first.getByLabel('Boliger per etasje').fill('4,1');
    await panel.getByRole('button',{name:'Legg til en oppgang'}).click();
    const second=panel.getByRole('group',{name:'Oppgang 2',exact:true});
    await second.getByRole('combobox',{name:'Bygg',exact:true}).selectOption('block-b');
    await second.getByLabel('Adresse',{exact:true}).fill('testveien  1');
    const reviewEntrances=panel.getByRole('button',{name:'Se over oppgangene'});
    await second.getByLabel('Boliger per etasje').fill('3,0,2');
    await reviewEntrances.click();
    await panel.getByRole('alert').filter({hasText:'1–20 boliger'}).waitFor();
    await second.getByLabel('Boliger per etasje').fill('3,3,2');
    await reviewEntrances.click();
    await panel.getByRole('alert').filter({hasText:'oppgitt flere ganger'}).waitFor();
    await second.getByLabel('Adresse',{exact:true}).fill('Testveien 4');
    await reviewEntrances.click();
    await panel.getByRole('listitem').filter({hasText:'Finnes i prosjektet'}).waitFor();
    await panel.getByRole('listitem').filter({hasText:'Bygg B · Testveien 4 · 3 etasjer · 8 boliger'}).waitFor();
    const chooseEntrance=panel.getByRole('combobox',{name:'Oppgang til kladden'});
    assert.equal(await chooseEntrance.getByRole('option').count(),2);
    await chooseEntrance.selectOption({label:'Bygg B · Testveien 4'});
    const fillEntrance=panel.getByRole('button',{name:'OK, utfør'});
    await page.evaluate(()=>{window.aiAllowed=false;});
    await fillEntrance.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen eller arbeidsfirmaet er endret'}).waitFor();
    await page.evaluate(()=>{window.aiAllowed=true; window.changeBuildingRevision();});
    await fillEntrance.click();
    await panel.getByRole('alert').filter({hasText:'Boligoppsettet er endret'}).waitFor();
    await panel.getByRole('button',{name:'Endre oppgangslisten'}).click();
    await reviewEntrances.click();
    await chooseEntrance.selectOption({label:'Bygg B · Testveien 4'});
    await page.evaluate(()=>window.setEntranceDraft({block_id:'block-a',address:'Behold min kladd',counts:'4,4,4,4,4,4'}));
    await fillEntrance.click();
    await panel.getByRole('alert').filter({hasText:'allerede endringer'}).waitFor();
    assert.match(await entrance.getByLabel('Ordinær oppgangskladd').textContent(), /Behold min kladd/);
    await page.evaluate(()=>window.setEntranceDraft({block_id:'block-a',address:'',counts:'4,4,4,4,4,4'}));
    await fillEntrance.click();
    await panel.getByRole('status').filter({hasText:'Kladden er fylt ut'}).waitFor();
    assert.deepEqual(JSON.parse(await entrance.getByLabel('Ordinær oppgangskladd').textContent()),{block_id:'block-b',address:'Testveien 4',counts:'3,3,2'});
    assert.deepEqual(await page.evaluate(()=>window.providerCalls),[]);
    assert.deepEqual(await page.evaluate(()=>window.boligCommands),['work_profile_company_profile']);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await page.close();
  }
  console.log('Housing AI: synthetic import, matching, role, tenant, revoke, notice audience, building names, multiple entrances, stale drafts and no writes on mobile/desktop passed.');
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.close(resolve));
  await fs.rm(temp,{recursive:true,force:true});
}
