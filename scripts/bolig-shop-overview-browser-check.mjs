import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';
import {build} from 'vite';import react from '@vitejs/plugin-react';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'shop-overview-'));
fs.writeFileSync(path.join(temp,'rpc.js'),`export const collaborationRpc=(...a)=>window.rpc(...a);`);
fs.writeFileSync(path.join(temp,'ai.js'),`
export async function getCompanyAiContext(){return {user_id:'qa',company_id:'firm',can_use:true};}
export async function companyAiAction(){window.providerCalls=(window.providerCalls||0)+1;return {answer:'Vanlig AI-hjelp'};}
`);
fs.writeFileSync(path.join(temp,'lookup.jsx'),`
import React from '${cwd}/node_modules/react/index.js';
export default function Lookup({initialQuery,onUse}){
 return <section aria-label="Søk i tilgjengelige varekataloger">
  <p>Søk: {initialQuery}</p>
  <button type="button" onClick={()=>onUse({name:'Oras Safira',sku:'QA-001',price:'1190'})}>Bruk Oras Safira</button>
  <button type="button" onClick={()=>onUse({name:'Oras Optima',sku:'QA-002',price:'2190'})}>Bruk Oras Optima</button>
 </section>;
}
`);
fs.writeFileSync(path.join(temp,'empty.jsx'),`export default function Empty(){return null;}`);
fs.writeFileSync(path.join(temp,'entry.jsx'),`import React from '${cwd}/node_modules/react/index.js';import{createRoot}from '${cwd}/node_modules/react-dom/client.js';import Page from '${cwd}/src/modules/bolig/BoligMyCollaborations.jsx';import Tasks from '${cwd}/src/modules/bolig/BoligUnitTasks.jsx';import '${cwd}/src/style.css';
const shopContext={user_id:'qa',company_id:'firm',company_name:'Demo butikk',publish_shop:true};
const context=${process.env.SHOP_MANAGER_CONTEXT === '1' ? "{user_id:'qa',company_id:'firm',company_name:'Demo butikk',role:'manager',enabled:true}" : 'shopContext'};
const units=[{id:'a',number:'25',address:'Eksempelveien 10, 0001 Eksempelby',contact_name:'Kari Eksempel',contact_phone:'12345678',contact_email:'kari@example.invalid',choice_deadline_at:'2026-12-01T11:00:00Z',activities:[{id:'t',title:'Førbefaring',planned_start:'2026-12-02',planned_end:'2026-12-02',status:'planned'}]},{id:'b',number:'26',address:'Eksempelveien 12',contact_name:'Kari Eksempel',activities:[]}];
const publishedBase={key:'base-good',name:'Publisert grunnvare',quantity:1,unit:'stk'};
const publishedChoice={key:'choice-good',name:'Publisert tilvalg',section_name:'Expo / Dusj',quantity:1,unit:'stk'};
const publishedPortal={company_id:'firm',root_id:'r',unit_id:'b',shop_choice_enabled:true,shop_choice_sections:['Expo','Expo / Dusj','Expo / Fliser','Elektro'],portal:{menu_version:2,changes_revision:0,combine_base_id:'base',identity:{},offers:[
 {id:'base',title:'Publisert grunnpakke',goods:[publishedBase],price_details:[],total_cents:0},
 {id:'choice',title:'Publisert tilvalgspakke',goods:[publishedChoice],price_details:[],total_cents:150000},
 {id:'electro',title:'Publisert lampe',goods:[{...publishedChoice,key:'lamp-good',section_name:'Elektro'}],price_details:[],total_cents:50000},
 {id:'tiles',title:'FlisLab Yacht Publisert gulvflis',goods:[{...publishedChoice,key:'tile-good',section_name:'Expo / Fliser',quantity:3,unit:'m²'}],
  price_details:[{id:'common/yacht-shop',name:'Publisert gulvflis',replace_key:'grunn-11',net_cents:250000}],total_cents:250000}
]}};
window.shopAdd = null;
window.rpc=async(name,args)=>{
 if(name==='bolig_assisted_resident_order'&&args.p_action==='add_shop_choice'){
  const p=args.p_payload;
  window.shopAdd={payload:p,unit:args.p_unit_id};
  publishedPortal.portal.menu_version++;
  publishedPortal.portal.offers.push({id:p.request_id,title:p.name,total_cents:p.price_cents,
   price_details:[{id:'common/'+p.request_id,name:p.name,net_cents:p.price_cents,price_cents:p.price_cents,deduction_cents:0}],
   goods:[{key:p.request_id,name:p.name,section_name:p.section_name,quantity:p.quantity,unit:p.unit,image_url:p.image_url}]});
  return publishedPortal;
 }
 if(name==='bolig_assisted_resident_order'&&args.p_unit_id==='b'&&window.__useOrvei) {
  publishedPortal.portal.identity={company:'Tore Orvei AS',project:'Aamodthagen boligsameie'};
 }
 return name==='bolig_my_collaborations'?(args.p_root_id?{root:{id:'r',title:'Demoprosjekt'},context,units}:{projects:[{id:'r',title:'Demoprosjekt',company:'Demo'}]}):name==='bolig_assisted_resident_order'?args.p_unit_id==='b'?publishedPortal:Promise.reject(Object.assign(Error('Beboerportalen med bestilling må være aktivert for denne boligen.'),{code:'42501'})):name==='bolig_unit_inspection'?{user_id:'qa',revision:1,note:{measurements:args.p_unit==='a'?'QA måling bolig 25':'QA måling bolig 26'},photos:[]}:{context:shopContext,root_id:'r',unit_id:args.p_unit_id,basis:'qa',has_base:args.p_unit_id!=='b',portal_ready:true,documents:[],base_goods:[]};
};
createRoot(document.getElementById('app')).render(location.search === '?reader'
 ? <Tasks unit={units[1]} active assistance={{context:{...context,role:'reader'},root:{id:'r'}}}/>
 : <Page userId="qa"/>);`);
const built=await build({root:cwd,configFile:false,define:{'process.env.NODE_ENV':'"production"'},logLevel:'silent',plugins:[react({jsxRuntime:'classic'})],resolve:{alias:[{find:'./boligCollaborationClient.js',replacement:path.join(temp,'rpc.js')},{find:'../ai/companyAiClient.js',replacement:path.join(temp,'ai.js')},{find:'./BoligCatalogLookup.jsx',replacement:path.join(temp,'lookup.jsx')},...['BoligCatalog','BoligPackageChoices'].map(n=>({find:'./'+n+'.jsx',replacement:path.join(temp,'empty.jsx')}))]},build:{write:false,minify:false,lib:{entry:path.join(temp,'entry.jsx'),formats:['iife'],name:'OverviewQA',cssFileName:'overview-qa'}}});
const out=(Array.isArray(built)?built[0]:built).output,js=out.find(x=>x.type==='chunk').code,css=out.filter(x=>x.type==='asset'&&x.fileName.endsWith('.css')).map(x=>x.source).join('\n');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><div id="app"></div><script>'+js+'</script>');});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_PATH});const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
await page.getByRole('button',{name:'Demoprosjekt · Demo'}).click();await page.getByLabel('Bytt bolig').selectOption('a');
await page.getByText('Befaring',{exact:true}).click();
const inspection=page.getByRole('region',{name:'Lagret befaring'});
await inspection.getByText('QA måling bolig 25',{exact:true}).waitFor();
assert.equal(await inspection.getByRole('button',{name:'Lagre befaring'}).count(),0,'Shop inspection is read-only');
assert(await page.getByRole('button',{name:'Hjelp beboeren med bestilling'}).isVisible());
assert.equal(await page.getByRole('button',{name:'Vis felles pakker',includeHidden:true}).count(),0);
await page.getByText('Separate butikkforslag',{exact:true}).click();
await page.getByRole('button',{name:'Legg til vare manuelt'}).click();await page.getByLabel('Varenavn',{exact:true}).fill('Usendt servant');
await page.getByLabel('Finn bolig').fill('Eksempelveien 12');assert(await page.getByText(/er utenfor søket/).isVisible());assert.equal(await page.getByLabel('Bytt bolig').inputValue(),'a');
await page.getByRole('button',{name:/Velg: Bolig 26/}).click();assert.equal(await page.locator('.bolig-shop-line').count(),0);
const missingBase=page.getByRole('region',{name:'Butikktillegg'});
await missingBase.getByRole('alert').getByText(/For å opprette et eget butikktillegg/).waitFor();
assert.equal(await missingBase.getByText(/Grunnlag · 0/).count(),0);
assert.equal(await missingBase.getByRole('button',{name:'Legg til vare manuelt'}).count(),0);
const publishedPackages=page.getByRole('region',{name:'Beboerens grunnpakke og tilvalg'});
await publishedPackages.getByRole('button',{name:'Hjelp beboeren med bestilling'}).click();
const liveFrame=page.frameLocator('iframe[title="Beboerens valg – bestillingshjelp"]');
const basePanel=liveFrame.getByRole('region',{name:'Grunnpakke',exact:true});
const upgradesPanel=liveFrame.getByRole('region',{name:'Tilvalg',exact:true});
await basePanel.getByText('Inkludert i boligen',{exact:true}).waitFor();
assert(await upgradesPanel.getByText('Expo',{exact:true}).isVisible());
const overviewColor=await publishedPackages.evaluate(node=>getComputedStyle(node).backgroundColor);
assert.equal(await basePanel.evaluate(node=>getComputedStyle(node).backgroundColor),overviewColor);
assert.equal(await upgradesPanel.evaluate(node=>getComputedStyle(node).backgroundColor),overviewColor);
assert.equal(await basePanel.getByText('Expo',{exact:true}).count(),0);
if(process.env.SHOP_MANAGER_CONTEXT !== '1') await page.screenshot({path:'/tmp/bolig-assisted-choice-panels.png'});
const expoHeader=liveFrame.locator('.bolig-choice-section[aria-label="Expo"] > details > summary');
const showerHeader=liveFrame.locator('.bolig-choice-subsection[aria-label="Dusj"] > details > summary');
const tileHeader=liveFrame.locator('.bolig-choice-subsection[aria-label="Fliser"] > details > summary');
assert.equal(await liveFrame.locator('.bolig-resident-card details[open]').count(),0,'All choice sections begin closed in the same assisted view');
await expoHeader.click();
assert.equal(await liveFrame.getByRole('checkbox',{name:/Publisert tilvalgspakke/}).isVisible(),false);
await tileHeader.click();
assert(await liveFrame.getByRole('region',{name:'Fliser',exact:true}).getByRole('checkbox',{name:/Publisert gulvflis/}).isVisible());
assert(await liveFrame.getByText('Mengde i prisgrunnlaget: 3 m²',{exact:true}).isVisible());
const shopAdjust=liveFrame.getByRole('button',{name:/Juster pristillegg for FlisLab Yacht/});
assert(await shopAdjust.isEnabled());
await shopAdjust.click();
assert.equal(await liveFrame.getByLabel('Nytt pristillegg for boligen').inputValue(),'2500');
await liveFrame.getByRole('button',{name:'Avbryt',exact:true}).click();
assert.equal(await liveFrame.getByRole('region',{name:'Fliser',exact:true}).getByRole('checkbox',{name:/Publisert tilvalgspakke/}).count(),0);
await tileHeader.click();
await showerHeader.click();
await liveFrame.getByText('Publisert tilvalgspakke',{exact:true}).waitFor();
await liveFrame.getByRole('button',{name:'Legg til vare for denne boligen'}).click();
const tileDiscount=liveFrame.getByText(/Gi beboeren 10 % rabatt på veiledende flispris/);
assert.equal(await tileDiscount.count(),0,'Other projects never show the Orvei discount');
await liveFrame.getByRole('button',{name:'Avbryt',exact:true}).click();
await liveFrame.getByRole('button',{name:'Legg til vare for denne boligen'}).press('Escape');
await page.getByRole('dialog',{name:'Hjelp beboeren med bestilling'}).waitFor({state:'detached'});
await page.evaluate(()=>window.__useOrvei=true);
await publishedPackages.getByRole('button',{name:'Hjelp beboeren med bestilling'}).click();
await liveFrame.getByRole('button',{name:'Legg til vare for denne boligen'}).click();
assert(await tileDiscount.isVisible(),'Orvei staff can see the tile discount while entering the price');
await expoHeader.click();
const addSection = 'Expo / Knagger og tilbehør';
const sectionField = liveFrame.getByLabel('Tilvalgsavsnitt');
assert.equal(await sectionField.locator('option[value="Elektro"]').count(),1);
await liveFrame.getByRole('button',{name:'Nytt underavsnitt',exact:true}).click();
assert.equal(await liveFrame.getByLabel('Hovedavsnitt').inputValue(),'Expo');
await liveFrame.getByLabel('Navn på nytt underavsnitt').fill('Knagger og tilbehør');
assert(await expoHeader.getByText('Varer fra Bademiljø Expo',{exact:true}).isVisible());
assert(await liveFrame.getByRole('region',{name:'Elektro',exact:true}).getByText('Via prosjektleder',{exact:true}).isVisible());
await liveFrame.getByLabel('Varenavn',{exact:true}).fill('Ekstra dusjsett');
await liveFrame.getByLabel('Beboerpris per enhet (kr inkl. mva.)').fill('3500');
const photoPicker = liveFrame.getByLabel('Last opp varebilde (valgfritt)');
await photoPicker.setInputFiles({name:'vare.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR9sAAAAASUVORK5CYII=','base64')});
const photoPreview = liveFrame.getByRole('img',{name:'Forhåndsvisning av varebildet'});
await photoPreview.waitFor();
assert.match(await photoPreview.getAttribute('src'),/^data:image\/jpeg;base64,/);
await liveFrame.getByRole('button',{name:'Publiser som tilvalg'}).click();
await liveFrame.getByRole('status').getByText(/Beboeren kan velge varen i portalen/).waitFor();
const addedRegion=liveFrame.getByRole('region',{name:'Expo',exact:true}).getByRole('region',{name:'Knagger og tilbehør',exact:true});
const addedHeader=addedRegion.locator('summary').first();
await addedHeader.click();
const addedChoice = addedRegion.getByRole('checkbox',{name:/Ekstra dusjsett/});
await addedChoice.check();
await addedHeader.click();
assert.equal(await addedChoice.isVisible(),false);
assert((await liveFrame.locator('.bolig-choice-total').innerText()).includes('3 500,00'));
await addedHeader.click();
assert(await addedChoice.isChecked());
const added=await page.evaluate(()=>window.shopAdd);
assert.equal(added.unit,'b');
assert.equal(added.payload.section_name,addSection);
assert.equal(added.payload.new_shop_subsection,true);
assert.equal(added.payload.price_cents,350000);
assert.match(added.payload.image_url,/^data:image\/jpeg;base64,/);

await liveFrame.getByRole('button',{name:'Legg til vare for denne boligen'}).press('Escape');
await page.getByRole('dialog',{name:'Hjelp beboeren med bestilling'}).waitFor({state:'detached'});

await page.getByText('Befaring',{exact:true}).click();
await inspection.getByText('QA måling bolig 26',{exact:true}).waitFor();
assert.equal(await inspection.getByText('QA måling bolig 25',{exact:true}).count(),0,'Previous apartment inspection is absent');

const selectedContrast=await page.getByRole('button',{name:/Valgt: Bolig 26/}).evaluate(n=>{const s=getComputedStyle(n),lum=c=>c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);const a=lum(s.color),b=lum(s.backgroundColor);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);});assert(selectedContrast>=4.5,'Selected apartment needs readable contrast, got '+selectedContrast);
await page.getByRole('button',{name:'Tøm søk'}).click();await page.getByLabel('Bytt bolig').selectOption('a');assert.equal(await page.getByLabel('Varenavn',{exact:true}).inputValue(),'Usendt servant');
for(const width of [320,390,1363]){await page.setViewportSize({width,height:900});const card=page.getByRole('region',{name:'Valgt bolig'});await card.scrollIntoViewIfNeeded();assert(await card.getByText(/12:00/).isVisible());assert(await card.getByRole('link',{name:'12345678'}).isVisible());assert(await card.getByText(/Førbefaring/).first().isVisible());assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));assert(await card.evaluate(n=>n.scrollWidth<=n.clientWidth+1));await page.screenshot({path:'/tmp/shop-overview-'+width+'.png'});}
await page.getByLabel('Beboerpris per enhet (kr inkl. mva.)',{exact:true}).fill('2500');
for(const width of [320,390,1363]){await page.setViewportSize({width,height:900});if(await page.getByRole('button',{name:'Kontroller beboerens forslag'}).count())await page.getByRole('button',{name:'Kontroller beboerens forslag'}).click();else await page.getByRole('heading',{name:'Kontroller før publisering'}).evaluate(n=>n.focus());const receiver=await page.getByText(/Mottaker: bolig/).boundingBox();assert(receiver&&receiver.y>=0&&receiver.y+receiver.height<=900,'Receiver must remain visible after review focus at '+width+'px');}
const price=page.locator('.bolig-commerce-price');assert.equal(await price.evaluate(n=>getComputedStyle(n).display),'grid','Direct shop entry must load the agreement price layout without opening the manager module');const goodsStyles=await page.locator('.bolig-agreement-goods').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).listStyleType));assert(goodsStyles.length>0);assert(goodsStyles.every(style=>style==='none'),'Every agreement goods list must load direct-entry styles');
for(const width of [320,390,1644]){
  await page.setViewportSize({width,height:900});
  const shop=page.getByRole('dialog',{name:'Demoprosjekt'});
  const opener=shop.getByRole('button',{name:'Hjelp beboeren med bestilling'});
  const assistance=page.getByRole('dialog',{name:'Hjelp beboeren med bestilling'});
  const assistedFrame=page.frameLocator('iframe[title="Beboerens valg – bestillingshjelp"]');
  for(const useEscape of [false,true]){
    await opener.click();
    await assistedFrame.getByRole('alert').getByText('Beboerportalen med bestilling må være aktivert for denne boligen.').waitFor({timeout:4000});
    const previous = await shop.boundingBox(), current = await assistance.boundingBox();
    assert.deepEqual(current, previous, 'Assistance has the same right-hand popup dimensions as the home overview');
    assert.equal(current.x,Math.max(0,width-820));
    const header = assistance.locator('header');
    assert.equal(await header.evaluate(node=>getComputedStyle(node).backgroundColor),'rgb(16, 33, 43)');
    assert(await assistance.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
    assert(await assistedFrame.locator('body').evaluate(node=>node.scrollWidth<=node.clientWidth+1));
    if(useEscape)await page.keyboard.press('Escape');
    else await assistance.getByRole('button',{name:'Lukk hjelp beboeren med bestilling'}).click({timeout:4000});
    await assistance.waitFor({state:'detached',timeout:4000});
    assert(await opener.evaluate(node=>document.activeElement===node),'Closing assistance returns focus to its trigger');
    assert.equal(await shop.getByLabel('Bytt bolig').inputValue(),'a');
    assert.equal(await shop.getByLabel('Varenavn',{exact:true}).inputValue(),'Usendt servant');
  }
}
await page.goto('http://127.0.0.1:'+server.address().port+'/?reader');
const readerOpener=page.getByRole('button',{name:'Hjelp beboeren',exact:true});
await readerOpener.click();
await liveFrame.locator('.bolig-choice-section[aria-label="Expo"] > details > summary').click();
await liveFrame.locator('.bolig-choice-subsection[aria-label="Fliser"] > details > summary').click();
assert(await shopAdjust.isEnabled(),'Firm user with project access can use the same adjustment as the shop');
assert(await liveFrame.getByText('Mengde i prisgrunnlaget: 3 m²',{exact:true}).isVisible());
await liveFrame.getByRole('button',{name:'Legg til vare for denne boligen'}).click();
assert.equal(await liveFrame.getByLabel('Tilvalgsavsnitt').locator('option[value="Elektro"]').count(),1);
await page.getByRole('button',{name:'Lukk hjelp beboeren med bestilling'}).click();
await page.getByRole('dialog',{name:'Hjelp beboeren med bestilling'}).waitFor({state:'detached'});
assert(await readerOpener.evaluate(node=>document.activeElement===node),'Closing assistance returns focus to the dwelling shortcut');
// Keep the user's product question in the actual chat and use the existing
// shop editor with synthetic catalog and collaboration responses.
await page.goto('http://127.0.0.1:'+server.address().port);
await page.getByRole('button',{name:'Demoprosjekt · Demo'}).click();
const buildingPopup=page.getByRole('dialog',{name:'Demoprosjekt'});
await buildingPopup.locator('summary').filter({hasText:/^Hjelp$/}).click();
await buildingPopup.getByRole('button',{name:'Spør AI'}).click();
await buildingPopup.getByRole('textbox',{name:'Hva vil du ha hjelp med?'}).fill('Kan du hjelpe meg med å legge inn oras servantbatteri som tilvalg i test leilighet');
await buildingPopup.getByRole('button',{name:'Send spørsmål'}).click();
await buildingPopup.getByText('Velg boligen varen skal gjelde for.',{exact:false}).waitFor();
assert.equal(await page.evaluate(()=>window.providerCalls||0),0);
assert.equal(await buildingPopup.getByRole('button',{name:/Finn varen for bolig/}).count(),0);
await buildingPopup.getByLabel('Bytt bolig').selectOption('b');
await buildingPopup.getByRole('button',{name:'Finn varen for bolig 26'}).click();
await liveFrame.getByText('Søk: oras servantbatteri',{exact:true}).waitFor();
assert(await liveFrame.getByRole('button',{name:'Bruk Oras Safira'}).isVisible());
await liveFrame.getByRole('button',{name:'Bruk Oras Optima'}).click();
assert.equal(await liveFrame.getByLabel('Varenavn',{exact:true}).inputValue(),'Oras Optima');
assert.equal(await liveFrame.getByLabel('Varenummer (valgfritt)',{exact:true}).inputValue(),'QA-002');
assert.equal(await liveFrame.getByLabel('Beboerpris per enhet (kr inkl. mva.)',{exact:true}).inputValue(),'2190');
assert(await liveFrame.getByText(/Vil du bruke et eksisterende avsnitt/).isVisible());
await liveFrame.getByLabel('Tilvalgsavsnitt').selectOption('Expo / Dusj');
await liveFrame.getByRole('button',{name:'Nytt underavsnitt'}).click();
await liveFrame.getByLabel('Navn på nytt underavsnitt').fill('Servantbatterier');
assert.equal(await page.evaluate(()=>window.shopAdd),null);
await liveFrame.getByRole('button',{name:'OK, utfør – publiser som tilvalg'}).click();
await liveFrame.getByText(/Oras Optima er tilgjengelig under Expo/).waitFor();
const guidedOrder=await page.evaluate(()=>window.shopAdd);
assert.equal(guidedOrder.unit,'b');
assert.equal(guidedOrder.payload.section_name,'Expo / Servantbatterier');
assert.equal(guidedOrder.payload.sku,'QA-002');
assert.equal(guidedOrder.payload.new_shop_subsection,true);
assert.equal(guidedOrder.payload.price_cents,219000);
await page.getByRole('button',{name:'Lukk hjelp beboeren med bestilling'}).click();
await buildingPopup.getByRole('textbox',{name:'Still et oppfølgingsspørsmål'}).fill('Legg til manuell vare: Knagg i krom; varenummer QA-77; pris 800 kr eks. mva.');
await buildingPopup.getByRole('button',{name:'Send spørsmål'}).click();
await buildingPopup.getByRole('button',{name:'Klargjør vare for bolig 26'}).click();
await liveFrame.getByLabel('Varenavn',{exact:true}).waitFor();
assert.equal(await liveFrame.getByLabel('Varenavn',{exact:true}).inputValue(),'Knagg i krom');
assert.equal(await liveFrame.getByLabel('Varenummer (valgfritt)',{exact:true}).inputValue(),'QA-77');
assert.equal(await liveFrame.getByLabel('Beboerpris per enhet (kr inkl. mva.)',{exact:true}).inputValue(),'1000.00');
assert.equal(await liveFrame.getByText(/Søk:/).count(),0);
assert.equal(await page.evaluate(()=>window.shopAdd.payload.sku),'QA-002','Manual suggestion does not publish immediately');
await liveFrame.getByLabel('Tilvalgsavsnitt').selectOption('Expo / Dusj');
await liveFrame.getByRole('button',{name:'OK, utfør – publiser som tilvalg'}).click();
await liveFrame.getByText(/Knagg i krom er tilgjengelig under Expo/).waitFor();
const manualOrder=await page.evaluate(()=>window.shopAdd);
assert.equal(manualOrder.unit,'b');
assert.equal(manualOrder.payload.sku,'QA-77');
assert.equal(manualOrder.payload.price_cents,100000);
assert.deepEqual(errors,[]);console.log('PASS combined shop browser: collapsed Expo sections, preserved separation, priced addition without a shop baseline, actual editor draft A→B→A, explicit search, contact/deadline, visible review receiver, direct-entry agreement styles, 320/390/1363px without overflow, right-hand popup matches the housing overview, and X or Escape closes it and preserves the shop draft');
}finally{await browser?.close();server.close();fs.rmSync(temp,{recursive:true,force:true});}
