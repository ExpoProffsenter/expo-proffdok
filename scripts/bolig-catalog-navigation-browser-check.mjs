import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { build } from "vite";
import react from "@vitejs/plugin-react";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const cwd = process.cwd(),
  temp = fs.mkdtempSync(path.join(os.tmpdir(), "bolig-navigation-"));
fs.writeFileSync(
  path.join(temp, "entry.jsx"),
  `
import React from '${cwd}/node_modules/react/index.js';import {createRoot} from '${cwd}/node_modules/react-dom/client.js';import Entry from '${cwd}/src/modules/bolig/BoligEntry.jsx';
import {WorkspaceHelpScope} from '${cwd}/src/modules/help/WorkspacePopupHelp.jsx';
import CompanyAiHelp from '${cwd}/src/modules/help/CompanyAiHelp.jsx';
import HeaderHelp from '${cwd}/src/modules/help/HeaderHelp.jsx';
const guides=new URLSearchParams(location.search).get('guides');
const ctx={user_id:'qa',company_id:'firm',role:'manager',enabled:true,licensed:true};const root={id:'root',company_id:'firm',title:'Eksempelprosjekt',reference:'QA',revision:1,archived:false};
const line={key:'sink',name:'Servant',sku:'S1',quantity:1,unit:'stk',credit_cents:null};
const sectionNames=['Expo','Bunnventil','Servant og innredning','Elektro'];
const sharedOptions=sectionNames.map((name,index)=>({id:'section-'+index,name,quantity:1,unit:'stk',price_cents:10000,revision:1,sections:[{id:'s',name}],lines:[{key:'line-'+index,name,section_id:'s',section_name:name,quantity:1,unit:'stk'}]}));
let orderRevision=0, order=[];
window.__calls=[];window.__aiAllowed=guides!=='denied';window.__productAllowed=true;
window.__client={rpc(name,args){if(name==='company_ai_context')return {abortSignal:async()=>({data:{...ctx,can_use:window.__aiAllowed}})};return rpc(name,args);}};
const rpc=async(name,args)=>{
if(name==='work_profile_company_profile'&&guides)return {data:{companyId:'firm'}};
if(name==='current_user_has_pro_store_catalog_access')return {data:true};
if(name==='search_pro_store_catalog_smart')return {data:window.__productAllowed?[{id:'prod-1',description:'Oras testbatteri',supplier_product_number:'QA120',supplier_name:'Syntetisk leverandør'}]:[]};
window.__calls.push({name,args});if(name==='bolig_workspace'){if(args.p_action==='context')return {data:ctx};if(args.p_action==='list')return {data:{context:ctx,roots:[root]}};if(args.p_action==='get')return {data:{context:ctx,root,blocks:guides?[{id:'building-a',name:'Bygg A'}]:[],entrances:[],units:[]}};}
if(name==='bolig_catalog'&&window.__shared){
 if(args.p_action==='section_order'){
  if(window.__holdOrder){window.__holdOrder=false;await new Promise(resolve=>window.__releaseOrder=resolve);}
  if(args.p_payload.order_revision!==orderRevision)return {error:{code:'PT409',message:'Rekkefølgen er endret'}};
  order=args.p_payload.order;orderRevision++;
 }
 const snapshot={context:ctx,root_id:'root',revision:1,packages:[],options:sharedOptions,choice_package:{unit_ids:[]},choice_section_order:order,choice_section_order_revision:orderRevision,distribution_units:[],selection:null,history:[]};
 if(args.p_action==='state'&&window.__holdRead){window.__holdRead=false;await new Promise(resolve=>window.__releaseRead=resolve);}
 return {data:structuredClone(snapshot)};
}
if(name==='bolig_catalog')return {data:{context:ctx,root_id:'root',revision:1,packages:[{id:'p1',name:'Bad standard',lines:[line],revision:1,archived:false}],options:[{id:'o1',name:'Ekstra speil',sku:'M1',quantity:1,unit:'stk',price_cents:10000,replace_key:'',deduct_base:false,revision:1,archived:false}],selection:null,history:[]}};
if(name==='bolig_overview')return {data:{context:ctx,root_id:'root',units:[]}};
return {error:{code:'42501',message:'Katalogoppslag er ikke aktivert i denne isolerte prøven.'}};};
for(const [key,value] of [['root','root'],['screen','workspace']])sessionStorage.setItem('expo-proffdok.bolig-ui.v1:qa:firm:'+key,JSON.stringify(value));
createRoot(document.getElementById('app')).render(<WorkspaceHelpScope help={location.search ? {Assistant:CompanyAiHelp,userId:"qa",key:"qa"} : null}>{guides&&<header aria-label="Felles KI"><HeaderHelp scopeKey="qa-bolig" aiUserId="qa" aiWorkspace="bolig" aiWorkspaceLabel="Boligprosjekter"/></header>}<Entry userId="qa" onExit={()=>{}} onOpenProject={()=>{}}/></WorkspaceHelpScope>);`,
);
let server,
  browser,
  checks = 0;
const eq = (a, b, m) => {
  assert.deepEqual(a, b, m);
  checks++;
};
try {
  const result = await build({
    root: cwd,
    configFile: false,
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
    plugins: [
      react({ jsxRuntime: "classic" }),
      {
        name: "mock",
        enforce: "pre",
        resolveId(id) {
          if (id.endsWith("appSupabaseClientRegistry.js")) return "\0mock";
        },
        load(id) {
          if (id === "\0mock")
            return "export const getAppSupabaseClient=()=>window.__client;";
        },
      },
    ],
    build: {
      write: false,
      minify: false,
      lib: {
        entry: path.join(temp, "entry.jsx"),
        formats: ["iife"],
        name: "Qa",
        cssFileName: "qa",
      },
    },
  });
  const output = (Array.isArray(result) ? result[0] : result).output,
    script = output.find((x) => x.type === "chunk").code,
    css = output
      .filter((x) => x.type === "asset" && x.fileName.endsWith(".css"))
      .map((x) => x.source)
      .join("\n");
  server = http.createServer((req, res) => {
    if (req.url === "/app.js") {
      res.setHeader("content-type", "text/javascript");
      res.end(script);
    } else if (req.url === "/app.css") {
      res.setHeader("content-type", "text/css");
      res.end(css);
    } else
      res.end(
        '<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:Arial}button,input,select{font:inherit}</style><link rel="stylesheet" href="/app.css"><div id="app"></div><script src="/app.js"></script></html>',
      );
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
          args: ["--no-sandbox"],
        }
      : {}),
  });
  const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    }),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:" + server.address().port);
  const nav = page.getByRole("navigation", {
      name: "Arbeidsområde",
      exact: true,
    }),
    btn = (name) => page.getByRole("button", { name, exact: true });
  await page
    .getByRole("region", { name: "Prosjektoversikt", exact: true })
    .waitFor();
  eq(
    await nav.count(),
    0,
    "Stored screen pointer never bypasses project home on a new visit",
  );
  await page
    .getByRole("button", { name: "Åpne Eksempelprosjekt", exact: true })
    .click();
  await nav
    .getByRole("button", { name: "Grunnpakker og tilvalgspakker", exact: true })
    .waitFor();
  eq(
    await page
      .getByRole("button", { name: "Bytt prosjekt", exact: true })
      .count(),
    0,
  );
  eq(
    await nav
      .getByRole("button", { name: "Hovedside", exact: true })
      .isVisible(),
    true,
  );
  for (const width of [320, 390, 1024, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    eq(
      await nav.evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
      true,
      "Navigation has no horizontal overflow " + width,
    );
    eq(
      await nav.evaluate((n) => {
        const r = n.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth + 1;
      }),
      true,
      "Navigation stays in viewport " + width,
    );
  }
  await nav
    .getByRole("button", { name: "Grunnpakker og tilvalgspakker", exact: true })
    .click();
  eq(await btn("Ny grunnpakke").isVisible(), true);
  eq(await btn("Ny tilvalgspakke").isVisible(), true);
  eq(
    await nav.locator('[aria-pressed="true"]').count(),
    1,
    "Only catalog is active",
  );
  eq(
    await btn("Rediger grunnpakke: Bad standard").isVisible(),
    true,
    "Edit does not hide under package contents",
  );
  await btn("Rediger grunnpakke: Bad standard").click();
  const dlg = () =>
    page.getByRole("dialog", { name: "Rediger grunnpakke", exact: true });
  eq(
    await dlg().getByLabel("Pakkenavn", { exact: true }).inputValue(),
    "Bad standard",
  );
  await page.keyboard.press("Escape");
  await btn("Ny grunnpakke").click();
  await page
    .getByRole("dialog", { name: "Ny grunnpakke", exact: true })
    .getByLabel("Pakkenavn", { exact: true })
    .fill("Bevart ny pakke");
  await page.keyboard.press("Escape");
  await nav.getByRole("button", { name: "Hovedside", exact: true }).click();
  await nav
    .getByRole("button", { name: "Grunnpakker og tilvalgspakker", exact: true })
    .click();
  await btn("Ny grunnpakke").click();
  eq(
    await page.getByLabel("Pakkenavn", { exact: true }).inputValue(),
    "Bevart ny pakke",
    "Detour retains package authoring draft",
  );
  await page.keyboard.press("Escape");
  await btn("Tilvalgspakker").click();
  eq(await btn("Rediger tilvalgspakke: Ekstra speil").isVisible(), true);
  await btn("Rediger tilvalgspakke: Ekstra speil").click();
  eq(
    await page
      .getByRole("dialog", { name: "Rediger tilvalgspakke", exact: true })
      .getByLabel("Navn på tilvalgspakke", { exact: true })
      .inputValue(),
    "Ekstra speil",
  );
  await page.keyboard.press("Escape");
  await btn("Ny tilvalgspakke").click();
  eq(
    await page
      .getByRole("dialog", { name: "Ny tilvalgspakke", exact: true })
      .isVisible(),
    true,
  );
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: path.join(temp, "catalog-mobile.png"),
    fullPage: true,
  });
  eq(
    await page.evaluate(
      () =>
        window.__calls.filter(
          (c) =>
            c.name === "bolig_catalog" &&
            !["state", "unit"].includes(c.args.p_action),
        ).length,
    ),
    0,
    "Navigation never mutates catalog",
  );
  await page.reload();
  await page
    .getByRole("region", { name: "Prosjektoversikt", exact: true })
    .waitFor();
  eq(await nav.count(), 0, "Reload starts at project home");
  eq(
    await page.getByRole("dialog").count(),
    0,
    "No previous editor reopens above project home",
  );
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.evaluate(() => { window.__shared = true; });
  await btn("Åpne Eksempelprosjekt").click();
  await nav.getByRole("button", { name: "Grunnpakker og tilvalgspakker", exact: true }).click();
  await btn("Tilvalgspakke").click();
  const handle = name => page.getByRole("button", { name: `Flytt avsnitt ${name}. Bruk pil opp eller pil ned.`, exact: true });
  const dropTarget = name => page.locator(`[data-choice-section="${name}"] > details > summary`);
  const waitForOrder = expected => page.waitForFunction(order =>
    JSON.stringify([...document.querySelectorAll("[data-choice-section]")].map(node => node.dataset.choiceSection)) === JSON.stringify(order), expected);
  await page.evaluate(() => { window.__holdOrder = true; });
  await handle("Bunnventil").dragTo(dropTarget("Servant og innredning"));
  await page.waitForFunction(() => typeof window.__releaseOrder === "function");
  eq(await handle("Elektro").isEnabled(), true, "A second drag can start before the first save finishes");
  await handle("Elektro").dragTo(dropTarget("Expo"));
  await page.evaluate(() => window.__releaseOrder());
  await waitForOrder(["Elektro", "Expo", "Servant og innredning", "Bunnventil"]);
  await page.evaluate(() => { window.__holdRead = true; });
  await btn("Hent siste pakker og valg").click();
  await page.waitForFunction(() => typeof window.__releaseRead === "function");
  await handle("Bunnventil").dragTo(dropTarget("Servant og innredning"));
  await waitForOrder(["Elektro", "Expo", "Bunnventil", "Servant og innredning"]);
  await page.evaluate(() => window.__releaseRead());
  await handle("Expo").press("ArrowUp");
  await waitForOrder(["Expo", "Elektro", "Bunnventil", "Servant og innredning"]);
  eq(await page.evaluate(() => window.__calls.filter(call => call.args.p_action === "section_order")
    .map(call => call.args.p_payload.order_revision)), [0, 1, 2, 3], "Each gesture saves once against the latest revision");
  const source = handle("Servant og innredning");
  await source.scrollIntoViewIfNeeded();
  const sourceBox = await source.boundingBox();
  const previousBox = await page.locator('[data-choice-section="Expo"]').boundingBox();
  const nextBox = await page.locator('[data-choice-section="Elektro"]').boundingBox();
  const gapX = nextBox.x + nextBox.width / 2;
  const gapY = (previousBox.y + previousBox.height + nextBox.y) / 2;
  assert(nextBox.y > previousBox.y + previousBox.height, "Fixture has a real gap between the sections");
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(gapX, gapY, { steps: 10 });
  await page.mouse.move(gapX + 1, gapY);
  await page.locator('[data-choice-before="Elektro"].active').waitFor();
  await page.mouse.up();
  await waitForOrder(["Expo", "Servant og innredning", "Elektro", "Bunnventil"]);
  eq(await page.evaluate(() => window.__calls.filter(call => call.args.p_action === "section_order").length), 5,
    "Dropping in the gap inserts before the following heading");
  eq(await page.getByRole("alert").count(), 0, "Reordering does not leave an error");
  await page.goto("http://127.0.0.1:" + server.address().port + "/?ai=1");
  await btn("Åpne Eksempelprosjekt").click();
  await nav.getByRole("button", { name: "Grunnpakker og tilvalgspakker", exact: true }).click();
  for (const [entryButton, field] of [["Ny grunnpakke", "Varebeskrivelse 1"], ["Ny tilvalgspakke", "Varebeskrivelse 1"]]) {
    await btn(entryButton).click();
    const editor = page.getByRole("dialog", { name: entryButton, exact: true });
    await editor.locator(".workspace-popup-help > summary").click();
    await editor.getByRole("button", { name: "Spør KI", exact: true }).click();
    const assistant = editor.locator(".pd-ai-side-panel");
    const question = assistant.getByRole("textbox", { name: "Hva vil du ha hjelp med?" });
    await question.fill("Finn Oras servantbatteri");
    await question.press("Enter");
    await assistant.getByText(/Jeg har startet varesøket/).waitFor();
    await assistant.getByRole("button", { name: "Tilbake til skjema", exact: true }).click();
    await editor.getByRole("button", { name: /Oras testbatteri.*QA120/ }).click();
    eq(await editor.getByLabel(field, { exact: true }).inputValue(), "", "Picking a catalogue match does not fill the draft before OK");
    await editor.getByLabel("Antall i vareforslaget").fill("2");
    await page.evaluate(() => { window.__productAllowed = false; });
    await editor.getByRole("button", { name: "OK, utfør", exact: true }).click();
    await editor.getByRole("alert").filter({ hasText: "Varen eller katalogtilgangen er endret" }).waitFor();
    eq(await editor.getByLabel(field, { exact: true }).inputValue(), "", "A removed match cannot be inserted");
    await page.evaluate(() => { window.__productAllowed = true; });
    await editor.getByRole("button", { name: "OK, utfør", exact: true }).click();
    await editor.getByText("Varen er lagt i kladden. Se over pakken før du lagrer.").waitFor();
    eq(await editor.getByLabel(field, { exact: true }).inputValue(), "Oras testbatteri", "The selected row is in the right draft");
    eq(await editor.getByLabel("Antall 1", { exact: true }).inputValue(), "2", "The confirmed quantity is kept");
    await editor.getByRole("button", { name: "Lukk " + entryButton.toLowerCase(), exact: true }).click();
  }
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => localStorage.clear());
    await page.goto("http://127.0.0.1:" + server.address().port + "/?guides=enabled");
    await btn("Åpne Eksempelprosjekt").click();
    await nav.getByRole("button", { name: "Oppsett", exact: true }).click();
    const header = page.locator('header[aria-label="Felles KI"]');
    await header.getByRole("button", { name: "Bruk KI", exact: true }).click();
    const assistant = page.locator(".pd-ai-side-panel");
    const build = assistant.getByRole("button", { name: "Klargjør flere bygg", exact: true });
    const entrance = assistant.getByRole("button", { name: "Klargjør oppganger", exact: true });
    await entrance.waitFor();
    await build.click();
    await assistant.getByLabel("Byggnavn, ett per linje").fill("QA Bygg B");
    await assistant.getByRole("button", { name: "Se over byggene" }).click();
    await assistant.getByRole("combobox", { name: "Bygg til kladden" }).selectOption("QA Bygg B");
    await assistant.getByRole("button", { name: "OK, utfør" }).click();
    await assistant.getByRole("status").filter({ hasText: "Byggnavnet er lagt i kladden" }).waitFor();
    await assistant.getByRole("button", { name: "Tilbake til veiviservalg" }).click();
    const question = assistant.getByRole("textbox", { name: "Hva vil du ha hjelp med?" });
    await question.fill("Klargjør oppganger");
    await question.press("Enter");
    const row = assistant.getByRole("group", { name: "Oppgang 1" });
    await row.getByRole("combobox", { name: "Bygg", exact: true }).selectOption("building-a");
    await row.getByRole("textbox", { name: "Adresse", exact: true }).fill("QA vei 5");
    await row.getByRole("textbox", { name: "Boliger per etasje" }).fill("3,2");
    await assistant.getByRole("button", { name: "Se over oppgangene" }).click();
    await assistant.getByRole("combobox", { name: "Oppgang til kladden" }).selectOption({ label: "Bygg A · QA vei 5" });
    await assistant.getByRole("button", { name: "OK, utfør" }).click();
    await assistant.getByRole("status").filter({ hasText: "Kladden er fylt ut" }).waitFor();
    await assistant.getByRole("button", { name: "Tilbake til skjema", exact: true }).click();
    eq(await page.getByRole("textbox", { name: "Byggnavn", exact: true }).inputValue(), "QA Bygg B");
    eq(await page.getByRole("textbox", { name: "Adresse", exact: true }).inputValue(), "QA vei 5");
    eq(await page.evaluate(() => window.__calls.filter(call => ["block", "entrance"].includes(call.args?.p_action) || call.name === "company-ai")), [], "The header choices only fill their ordinary drafts");
    await nav.getByRole("button", { name: "Hovedside", exact: true }).click();
    await header.getByRole("button", { name: "Bruk KI", exact: true }).click();
    await assistant.getByRole("textbox").waitFor();
    eq(await build.count() + await entrance.count(), 0, "Changing workspace removes building and entrance guides");
  }
  await page.goto("http://127.0.0.1:" + server.address().port + "/?guides=denied");
  await btn("Åpne Eksempelprosjekt").click();
  await nav.getByRole("button", { name: "Oppsett", exact: true }).click();
  const deniedHeader = page.locator('header[aria-label="Felles KI"]');
  await deniedHeader.getByRole("button", { name: "Hjelp", exact: true }).click();
  await page.locator(".header-help-panel").getByText(/Tilgangen til Spør KI må tildeles|Aktiver KI/).waitFor();
  eq(await page.locator(".pd-ai-side-panel").count(), 0, "A denied KI context cannot launch a guide");
  eq(errors, [], "No runtime errors");
  console.log(
    "PASS actual project catalog navigation Chromium: " +
      checks +
      " assertions. Screenshots: " +
      temp,
  );
} finally {
  await browser?.close();
  await new Promise((r) => (server ? server.close(r) : r()));
}

await import('./bolig-flow-ux-browser-check.mjs');
