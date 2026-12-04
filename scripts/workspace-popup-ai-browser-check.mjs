import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = process.cwd();
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'workspace-popup-ai-'));
let browser;
let server;
try {
  const client = path.join(temp, 'ai.js');
  const entry = path.join(temp, 'entry.jsx');
  await fs.writeFile(client, `
    export async function getCompanyAiContext() {
      return { company_id: window.company, user_id: 'qa', can_use: window.aiAllowed, can_draft_offer: true };
    }
    export async function companyAiAction(body) {
      window.calls.push(body);
      if (body.action === 'draft_offer_conversation') return body.history?.length
        ? {template:{title:'Pumpebytte',intro:'',included:'',excluded:'Elektrikerarbeid',reservations:'',lines:['Levere sirkulasjonspumpe','Skifte sirkulasjonspumpe'],lineDetails:[{sku:'QA120',price:{amount:1500,includesVat:true}},{sku:'',price:null}],options:[]}}
        : {questions:['Skal leveransen omfatte elektriker?']};
      if (body.action === 'draft_workflow') return { draft: { title: 'Ny overskrift' } };
      if (body.action === 'check_workflow') return { allowed: true };
      return { answer: 'Eksempelsvar' };
    }
  `);
  await fs.writeFile(entry, `
    import React,{useEffect,useRef,useState} from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import KshmsNavigation from '${root}/src/modules/kshms/KshmsNavigation.jsx';
    import Panel from '${root}/src/modules/ui/WorkspacePanel.jsx';
    import BoligDialog from '${root}/src/modules/bolig/BoligEditorDialog.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import AssistantDraft from '${root}/src/modules/ai/CompanyAiWorkflowDraft.jsx';
    import OfferAiTarget from '${root}/src/modules/ai/OfferAiTarget.jsx';
    import ShopHelp from '${root}/src/modules/bolig/BoligAssistedHelp.jsx';
    import Builder from '${root}/src/modules/bolig/BoligProjectBuilder.jsx';
    import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';
    import {publishWorkProfileState} from '${root}/src/modules/access/workProfileClient.js';
    window.calls = [];
    window.company = 'firm-a';
    window.aiAllowed = true;
    window.saves = 0;
    publishWorkProfileState({active_company_id: window.company});
    window.changeAccess = (company, allowed) => {
      window.company = company;
      window.aiAllowed = allowed;
      publishWorkProfileState({active_company_id: company});
    };
    function App() {
      const [kind,setKind] = useState('');
      const [structured,setStructured] = useState({title:'Opprinnelig tittel'});
      const panel = useRef(null);
      const [offerRows,setOfferRows] = useState([]);
      const [offerKey,setOfferKey] = useState(0);
      useEffect(() => { if (kind === 'panel' || kind === 'bolig' || kind === 'structured') panel.current.showModal(); }, [kind]);
      const draft = <form onSubmit={event => {event.preventDefault(); window.saves++;}}>
        <label>Arbeidskladd<input defaultValue="Opprinnelig" /></label>
        <button>Lagre kladd</button>
      </form>;
      return <WorkspaceHelpScope help={location.search ? null : {Assistant:CompanyAiHelp,userId:'qa',key:'qa-sales',workspace:'sales',label:'Befaring/Tilbud'}}>
        <KshmsNavigation screen="sja" onNavigate={key => { window.selectedTool = key; }} />
        <button type="button" onClick={() => setKind('panel')}>Åpne prosjektpanel</button>
        <button type="button" onClick={() => setKind('bolig')}>Åpne boligpanel</button>
        <button type="button" onClick={() => setKind('structured')}>Åpne HMS-rutine</button>
        <button type="button" onClick={() => setKind('shop')}>Åpne butikkhjelp</button>
        <button type="button" onClick={() => setKind('offer')}>Åpne tilbudskladd</button>
        <Builder context={{user_id:'qa',company_id:'firm-a',company_name:'Eksempelfirma',role:'manager'}}
          busy={false} onCreate={async () => { window.saves++; }} />
        {kind==='offer' && <>
          <button type="button" onClick={() => setOfferKey(offerKey+1)}>Bytt tilbudskladd</button>
          <OfferAiTarget key={offerKey} companyId="firm-a" userId="qa" onApply={proposal=>setOfferRows(proposal.lines)}/>
          <CompanyAiHelp userId="qa" visible workspace="sales" workspaceLabel="Befaring/Tilbud"/>
          <ol aria-label="Tilbudsposter">{offerRows.map(row=><li key={row}>{row}</li>)}</ol>
        </>}
        {kind==='panel' && <Panel dialogRef={panel} title="Prosjektverktøy" onClose={() => setKind('')}>{draft}</Panel>}
        {kind==='bolig' && <Panel dialogRef={panel} title="Boligoppgaver" onClose={() => setKind('')}>{draft}</Panel>}
        {kind==='structured' && <Panel dialogRef={panel} title="HMS-rutine" onClose={() => setKind('')}>
          <label>Rutinetittel<input value={structured.title} onChange={event=>setStructured({title:event.target.value})} /></label>
          <AssistantDraft companyId="firm-a" userId="qa" workflow="routine" draft={structured} onApply={setStructured} />
        </Panel>}
        {kind==='shop' && <BoligDialog title="Butikkhjelp" help={false} onClose={() => setKind('')}><ShopHelp userId="qa" choosingUnit /></BoligDialog>}
      </WorkspaceHelpScope>;
    }
    createRoot(document.getElementById('app')).render(<App />);
  `);

  const outputs = await build({
    root, configFile: false, logLevel: 'silent', plugins: [react({ jsxRuntime: 'classic' })],
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: { '../ai/companyAiClient.js': client, './companyAiClient.js': client } },
    build: { write: false, lib: { entry, formats: ['iife'], name: 'PopupAI', cssFileName: 'popup-ai' } },
  });
  const files = (Array.isArray(outputs) ? outputs[0] : outputs).output;
  const js = files.find(item => item.type === 'chunk').code;
  const css = files.filter(item => item.fileName.endsWith('.css')).map(item => item.source).join('\n');
  server = http.createServer((req, res) => {
    if (req.url === '/app.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(js);
      return;
    }
    res.setHeader('Content-Type', 'text/html;charset=utf-8');
    res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>${css}</style><div id="app"></div><script src="/app.js"></script>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  for (const [width, opener, title, area] of [
    [1366, 'Åpne prosjektpanel', 'Prosjektverktøy', 'sales'],
    [390, 'Åpne boligpanel', 'Boligoppgaver', 'sales'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 768 } });
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => console.error(error));
    await page.goto(url);
    await page.getByRole('button', { name: opener }).click();
    const dialog = page.getByRole('dialog', { name: title });
    const draft = dialog.getByRole('textbox', { name: 'Arbeidskladd' });
    await draft.fill('Ulagret testinnhold');
    const help = dialog.locator('summary').filter({ hasText: 'Hjelp' });
    await help.click();
    const ask = dialog.getByRole('button', { name: 'Spør AI' });
    await ask.click();
    const sidePanel = dialog.locator('.pd-ai-side-panel');
    await sidePanel.waitFor({ state: 'visible' });
    const surface = await sidePanel.boundingBox();
    const work = await dialog.boundingBox();
    assert(surface && work);
    if (width >= 961) {
      assert(work.x + work.width <= surface.x + 1, 'The desktop form remains beside AI');
    } else {
      assert.equal(surface.width, width, 'Mobile AI uses the screen width');
      assert.equal(await sidePanel.getAttribute('aria-modal'), 'true');
    }
    const question = dialog.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' });
    await question.fill('Testspørsmål');
    await question.press('Enter');
    await dialog.getByText('Eksempelsvar', { exact: true }).waitFor();
    const followUp = dialog.getByRole('textbox', { name: 'Still et oppfølgingsspørsmål' });
    assert.equal(await followUp.inputValue(), '');
    await followUp.fill('Oppfølging');
    await dialog.getByRole('button', { name: 'Send spørsmål' }).click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    const calls = await page.evaluate(() => window.calls);
    assert.deepEqual(calls.map(call => [call.action, call.workspace, call.openOfferDraft]), [['ask', area, false], ['ask', area, false]]);
    assert.deepEqual(calls[1].history, [{ question: 'Testspørsmål', answer: 'Eksempelsvar' }]);
    assert.equal(JSON.stringify(calls).includes('Ulagret testinnhold'), false);
    assert.equal(await page.evaluate(() => window.saves), 0);
    await followUp.press('Escape');
    assert(await dialog.isVisible());
    assert.equal(await draft.inputValue(), 'Ulagret testinnhold');
    await sidePanel.waitFor({ state: 'detached' });
    await ask.click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    await sidePanel.getByRole('button', { name: 'Tilbake til skjema' }).click();
    await sidePanel.waitFor({ state: 'detached' });
    await ask.click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    await page.evaluate(() => window.changeAccess('firm-b', false));
    await dialog.getByText(/Spør AI vises når du har AI-tilgang/).waitFor();
    assert.equal(await ask.count(), 0);
    await page.evaluate(() => window.changeAccess('firm-c', true));
    await ask.click();
    assert.equal(await dialog.getByText('Oppfølging', { exact: true }).count(), 0);
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(url);
  await page.getByRole('button', { name: 'Verktøy og maler' }).click();
  const tools = page.getByRole('dialog', { name: 'KS/HMS-verktøy' });
  await tools.getByText('Hjelp', { exact: true }).click();
  await tools.getByRole('button', { name: 'Spør AI' }).click();
  const ksQuestion = tools.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' });
  await ksQuestion.fill('Hvor åpner jeg en ny sikker jobb-analyse i KS/HMS?');
  await ksQuestion.press('Enter');
  await tools.getByText('Eksempelsvar', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.calls.at(-1).workspace), 'kshms_tools');
  await tools.getByRole('button', { name: 'Tilbake til skjema' }).click();
  await tools.getByRole('button', { name: 'SJA', exact: true }).click();
  assert.equal(await page.evaluate(() => window.selectedTool), 'sja');
  await tools.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Åpne butikkhjelp' }).click();
  const shop = page.getByRole('dialog', { name: 'Butikkhjelp' });
  assert.equal(await shop.locator('summary').count(), 1);
  await shop.getByText('Hjelp', { exact: true }).click();
  await shop.getByRole('button', { name: 'Spør AI' }).click();
  const shopAi = shop.locator('.pd-ai-side-panel');
  await shopAi.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).fill('Uferdig butikkspørsmål');
  await shopAi.getByRole('button', { name: 'Skjul AI' }).click();
  await shopAi.waitFor({ state: 'detached' });
  await shop.getByRole('button', { name: 'Spør AI' }).click();
  assert.equal(await shopAi.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).inputValue(), 'Uferdig butikkspørsmål');
  await page.goto(url);
  await page.getByRole('button', { name: 'Åpne HMS-rutine' }).click();
  const routine = page.getByRole('dialog', { name: 'HMS-rutine' });
  const heading = routine.getByRole('textbox', { name: 'Rutinetittel' });
  await routine.getByRole('button', { name: 'Få forslag med AI' }).click();
  const proposal = routine.locator('.pd-ai-side-panel');
  await proposal.getByRole('textbox', { name: 'Hva vil du lage?' }).fill('Foreslå en ny overskrift');
  await proposal.getByRole('button', { name: 'Lag forslag' }).click();
  await proposal.locator('.company-ai-answer').getByText('Ny overskrift').waitFor();
  assert.equal(await heading.inputValue(), 'Opprinnelig tittel', 'The suggestion requires confirmation');
  await proposal.getByRole('button', { name: 'OK, utfør' }).click();
  await proposal.getByRole('button', { name: 'Vis i skjema' }).click();
  await proposal.waitFor({ state: 'detached' });
  assert.equal(await heading.inputValue(), 'Ny overskrift');
  assert.equal(await page.evaluate(() => window.saves), 0);
  await page.goto(url);
  await page.getByRole('button', { name: 'Åpne tilbudskladd' }).click();
  await page.getByRole('button', { name: 'Spør AI' }).click();
  const offerPanel = page.locator('.pd-ai-side-panel');
  const offerLines = page.getByRole('list', { name: 'Tilbudsposter' });
  await offerPanel.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).fill('Lag et tilbud på pumpebytte.');
  await offerPanel.getByRole('button', { name: 'Send spørsmål' }).click();
  await offerPanel.getByText('Skal leveransen omfatte elektriker?', { exact: true }).waitFor();
  assert.equal(await offerPanel.getByRole('button', { name: /OK, utfør/ }).count(), 0);
  await offerPanel.getByRole('textbox', { name: 'Still et oppfølgingsspørsmål' }).fill('Elektriker inngår ikke.');
  await offerPanel.getByRole('button', { name: 'Send spørsmål' }).click();
  await offerPanel.getByRole('listitem').filter({ hasText: /Levere sirkulasjonspumpe/ }).last().waitFor();
  await offerPanel.getByText(/Varenr\. QA120/).waitFor();
  await offerPanel.getByText(/kr inkl\. mva\./).waitFor();
  assert.equal(await offerLines.getByRole('listitem').count(), 0);
  assert.equal(await page.evaluate(() => window.calls.at(-1).history[0].answer), 'Skal leveransen omfatte elektriker?');
  await offerPanel.getByRole('button', { name: 'OK, utfør – legg i tilbudskladden' }).click();
  await offerLines.getByText('Skifte sirkulasjonspumpe', { exact: true }).waitFor();
  assert.equal(await offerLines.getByRole('listitem').count(), 2);
  await offerPanel.getByRole('button', { name: 'Tilbake til skjema' }).click();
  await page.getByRole('button', { name: 'Bytt tilbudskladd' }).click();
  await page.getByRole('button', { name: 'Spør AI' }).click();
  assert.equal(await offerPanel.getByText('Skal leveransen omfatte elektriker?', { exact: true }).count(), 0);
  await page.goto(url);
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button', { name: 'Bygg nytt prosjekt', exact: true }).click();
  const builder = page.getByRole('dialog', { name: 'Bygg nytt prosjekt' });
  await builder.locator('summary').getByText('Hjelp', { exact: true }).click();
  await builder.getByRole('button', { name: 'Spør AI' }).click();
  const builderAi = builder.getByRole('dialog', {name:'Spør AI'});
  const builderName = builder.getByLabel('Prosjektnavn', {exact:true});
  await builderAi.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' })
    .fill('Lag boligprosjekt. Prosjektnavn: Solgløtt; 2 bygg, 2 oppganger per bygg og 3 etasjer per oppgang.');
  await builderAi.getByRole('button', {name:'Send spørsmål'}).click();
  const applyLayout = builderAi.getByRole('button', { name:'OK, utfør', exact:true });
  assert.equal(await applyLayout.isEnabled(), false, 'Missing units per floor must be supplied');
  assert.equal(await builderName.inputValue(), '');
  await builderAi.getByRole('spinbutton', { name:/Boliger per etasje/ }).fill('2');
  await builderAi.getByText(/24 boliger til sammen/).waitFor();
  await page.evaluate(() => { window.aiAllowed = false; });
  await applyLayout.click();
  await builderAi.getByText('KI-tilgangen eller firmaet er endret.', {exact:true}).waitFor();
  await page.evaluate(() => { window.aiAllowed = true; });
  await builderAi.getByRole('button', {name:'Tilbake til skjema'}).click();
  await builderName.fill('Manuelt navn');
  await builder.getByRole('button', {name:'Spør AI'}).click();
  await applyLayout.click();
  await builderAi.getByText(/Prosjektkladden er endret/).waitFor();
  assert.equal(await builderName.inputValue(), 'Manuelt navn');
  await builderAi.getByRole('button', {name:'Tilbake til skjema'}).click();
  await builderName.fill('');
  await builder.getByRole('button', {name:'Spør AI'}).click();
  await builderAi.getByRole('textbox', { name:'Still et oppfølgingsspørsmål' })
    .fill('Lag boligprosjekt. Prosjektnavn: Solgløtt; 2 bygg, 2 oppganger per bygg, 3 etasjer per oppgang og 2 boliger per etasje.');
  await builderAi.getByRole('button', {name:'Send spørsmål'}).click();
  await applyLayout.last().click();
  await builderAi.getByText(/Oppsettet ligger i prosjektkladden/).waitFor();
  await builderAi.getByRole('button', {name:'Tilbake til skjema'}).click();
  assert.equal(await builderName.inputValue(), 'Solgløtt');
  await builder.getByRole('button', {name:'Neste',exact:true}).click();
  assert.equal(await builder.getByLabel('Antall bygg',{exact:true}).inputValue(), '2');
  await builder.getByRole('button', {name:'Neste',exact:true}).click();
  await builder.getByRole('button', {name:'Neste',exact:true}).click();
  await builder.getByRole('button', {name:'Opprett prosjektforside',exact:true}).waitFor();
  await builder.getByText('2 bygg · 24 boliger', {exact:true}).waitFor();
  assert.equal(await page.evaluate(() => window.saves), 0, 'Confirmation only fills the local draft');
  await page.goto(url + '?uten-tilgang');
  await page.getByRole('button', { name: 'Åpne prosjektpanel' }).click();
  const noScope = page.getByRole('dialog', { name: 'Prosjektverktøy' });
  assert.equal(await noScope.locator('summary').count(), 0);
  console.log('Workspace popup AI: mobile, desktop, draft, Escape, scoped follow-up, access, shop and new housing draft passed.');
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await fs.rm(temp, { recursive: true, force: true });
}
