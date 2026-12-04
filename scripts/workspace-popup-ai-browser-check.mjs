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
      return { answer: 'Eksempelsvar' };
    }
  `);
  await fs.writeFile(entry, `
    import React,{useEffect,useRef,useState} from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import Panel from '${root}/src/modules/ui/WorkspacePanel.jsx';
    import BoligDialog from '${root}/src/modules/bolig/BoligEditorDialog.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import ShopHelp from '${root}/src/modules/bolig/BoligAssistedHelp.jsx';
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
      const panel = useRef(null);
      useEffect(() => { if (kind === 'panel' || kind === 'bolig') panel.current.showModal(); }, [kind]);
      const draft = <form onSubmit={event => {event.preventDefault(); window.saves++;}}>
        <label>Arbeidskladd<input defaultValue="Opprinnelig" /></label>
        <button>Lagre kladd</button>
      </form>;
      return <WorkspaceHelpScope help={location.search ? null : {Assistant:CompanyAiHelp,userId:'qa',key:'qa-sales',workspace:'sales',label:'Befaring/Tilbud'}}>
        <button type="button" onClick={() => setKind('panel')}>Åpne prosjektpanel</button>
        <button type="button" onClick={() => setKind('bolig')}>Åpne boligpanel</button>
        <button type="button" onClick={() => setKind('shop')}>Åpne butikkhjelp</button>
        {kind==='panel' && <Panel dialogRef={panel} title="Prosjektverktøy" onClose={() => setKind('')}>{draft}</Panel>}
        {kind==='bolig' && <Panel dialogRef={panel} title="Boligoppgaver" onClose={() => setKind('')}>{draft}</Panel>}
        {kind==='shop' && <BoligDialog title="Butikkhjelp" help={false} onClose={() => setKind('')}><ShopHelp userId="qa" choosingUnit /></BoligDialog>}
      </WorkspaceHelpScope>;
    }
    createRoot(document.getElementById('app')).render(<App />);
  `);

  const outputs = await build({
    root, configFile: false, logLevel: 'silent', plugins: [react({ jsxRuntime: 'classic' })],
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: { '../ai/companyAiClient.js': client } },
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
    await help.click();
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
  await page.getByRole('button', { name: 'Åpne butikkhjelp' }).click();
  const shop = page.getByRole('dialog', { name: 'Butikkhjelp' });
  assert.equal(await shop.locator('summary').count(), 1);
  await shop.getByText('Hjelp', { exact: true }).click();
  await shop.getByRole('button', { name: 'Spør AI' }).waitFor();
  await page.goto(url + '?uten-tilgang');
  await page.getByRole('button', { name: 'Åpne prosjektpanel' }).click();
  const noScope = page.getByRole('dialog', { name: 'Prosjektverktøy' });
  assert.equal(await noScope.locator('summary').count(), 0);
  console.log('Workspace popup AI: mobile, desktop, draft, Escape, scoped follow-up, access and shop flow passed.');
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await fs.rm(temp, { recursive: true, force: true });
}
