import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {build} from 'vite';import react from '@vitejs/plugin-react';const {JSDOM}=await import(process.env.KSHMS_JSDOM_PATH||'jsdom');
const cwd=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),'portal-combined-'));
fs.writeFileSync(path.join(temp,'entry.jsx'),`import React,{act} from '${cwd}/node_modules/react/index.js';import {createRoot} from '${cwd}/node_modules/react-dom/client.js';import Portal from '${cwd}/src/modules/bolig/BoligPortalPage.jsx';import {combinedPortalChoice} from '${cwd}/src/modules/bolig/boligPortalChoices.js';window.__combine=combinedPortalChoice;window.__act=act;const root=createRoot(document.getElementById('app'));window.__render=()=>root.render(<Portal key={window.__key||'first'}/>);window.__dispose=()=>root.unmount();`);
const b=await build({root:cwd,configFile:false,logLevel:'silent',plugins:[react({jsxRuntime:'classic'})],define:{'process.env.NODE_ENV':'"development"','import.meta.env.VITE_SUPABASE_URL':'"https://qa.invalid"','import.meta.env.VITE_SUPABASE_ANON_KEY':'"qa"'},build:{write:false,minify:false,lib:{entry:path.join(temp,'entry.jsx'),formats:['iife'],name:'PortalQA',cssFileName:'portal-qa'}}});
const dom=new JSDOM('<div id="app"></div>',{url:'https://qa.invalid/#portal='+'a'.repeat(64),runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;w.IS_REACT_ACT_ENVIRONMENT=true;w.HTMLElement.prototype.scrollIntoView=function(){};w.MessageChannel=class{constructor(){this.port1={onmessage:null};this.port2={postMessage:()=>setImmediate(()=>this.port1.onmessage?.())};}};
const baseGood={key:'common/base',name:'Standard',quantity:1,unit:'stk',image_url:'https://qa.invalid/image.jpg'};
const a={id:'common/a',name:'Eikeskap',net_cents:350000,price_cents:850000,deduction_cents:500000,replace_key:'base'},m={id:'common/m',name:'Montering',net_cents:150000,price_cents:150000,deduction_cents:0},l={id:'common/l',name:'Ekstra lys',net_cents:420000,price_cents:420000,deduction_cents:0};
const goods=p=>p.map(o=>({key:o.id,name:o.name,quantity:1,unit:'stk'}));
let state={id:'portal',menu_version:1,combine_base_id:'base',expires_at:'2027-01-01',identity:{project:'QA',unit:'H0101',company:'QA',address:'QA'},offers:[{id:'base',title:'Grunnpakke',goods:[baseGood],price_details:[],total_cents:0},{id:'oak',title:'Utstyr med montering',goods:goods([a,m]),price_details:[a,m],total_cents:500000},{id:'lights',title:'Elektro',goods:[baseGood,...goods([l])],price_details:[l],total_cents:420000},{id:'all',title:'Alt samlet',goods:goods([a,m,l]),price_details:[a,m,l],total_cents:920000},{id:'other',title:'Annet skap',goods:goods([{...a,id:'common/b'}]),price_details:[{...a,id:'common/b'}],total_cents:350000}],agreements:[],events:[],documents:[],messaging_enabled:false};let lost=false,deny=false,calls=[];
w.fetch=async(url,opts)=>{assert(!url.includes('/functions/'),'No email side effect');const p=JSON.parse(opts.body);calls.push(p);if(deny)return {ok:false,json:async()=>({code:'42501',message:'Tilgangen er tilbakekalt'})};if(p.p_action==='request'){if(!state.events.length)state.events.push({id:'e',kind:'request',status:'pending',created_at:'2026-11-14',offer:w.__combine(state,p.p_payload.offer_ids),body:p.p_payload.body});if(lost){lost=false;throw Error('Lost response');}}return {ok:true,json:async()=>structuredClone(state)};};
w.eval((Array.isArray(b)?b[0]:b).output.find(x=>x.type==='chunk').code);
const act=w.__act,button=t=>[...w.document.querySelectorAll('button')].find(b=>b.textContent.trim()===t),check=t=>[...w.document.querySelectorAll('label')].find(l=>l.textContent.includes(t))?.querySelector('input');
try{
 await act(()=>w.__render());const basePanel=w.document.querySelector('.bolig-choice-base'), upgradesPanel=w.document.querySelector('.bolig-choice-upgrades');assert.equal(w.document.getElementById(basePanel.getAttribute('aria-labelledby')).textContent,'Grunnpakke');assert.equal(w.document.getElementById(upgradesPanel.getAttribute('aria-labelledby')).textContent,'Tilvalg');assert(basePanel.nextElementSibling===upgradesPanel);assert.equal(w.document.querySelectorAll('input[type=radio]').length,0);assert(w.document.querySelector('.bolig-choice-base-images img[src="https://qa.invalid/image.jpg"]'),'Base image remains in the package details');assert(w.document.querySelector('.bolig-choice-base details img[src="https://qa.invalid/image.jpg"]'),'Full base list retains image');assert.equal(w.document.querySelector('.bolig-choice-base-images a').href,baseGood.image_url);
 await act(()=>check('Utstyr med montering').click());await act(()=>check('Elektro').click());assert(check('Utstyr med montering').checked);assert(check('Elektro').checked);assert(w.document.querySelector('.bolig-choice-total').textContent.includes('9 200'));
 await act(()=>check('Alt samlet').click());assert(w.document.querySelector('.bolig-choice-total').textContent.includes('9 200'),'Overlapping bundle does not double charge');
 await act(()=>check('Annet skap').click());assert(w.document.querySelector('[role=alert]').textContent.includes('erstatter samme'));assert(!button('Se over valget'));await act(()=>check('Annet skap').click());
 await act(()=>button('Se over valget').click());assert(button('Send valg til gjennomgang'));assert.equal(w.document.activeElement.textContent,'Kontroller før du sender','New review receives focus');state.menu_version=2;await act(()=>button('Hent siste status').click());assert(!button('Send valg til gjennomgang'),'Stale review removed');assert(check('Elektro').checked,'Choice kept during refresh');
 await act(()=>button('Se over valget').click());lost=true;await act(()=>button('Send valg til gjennomgang').click());const attempt=calls.find(c=>c.p_action==='request');assert.equal(attempt.p_payload.menu_version,2);assert.deepEqual([...attempt.p_payload.offer_ids].sort(),['all','lights','oak']);
 w.__key='reload';await act(()=>w.__render());const retry=[...w.document.querySelectorAll('button')].find(b=>/samme|igjen/i.test(b.textContent));assert(retry,'Pending retry recovered');await act(()=>retry.click());assert.deepEqual(calls.filter(c=>c.p_action==='request')[1],attempt);assert.equal(state.events.length,1);assert(!w.document.querySelector('.bolig-choice-total'),'Pending request must not show a fresh zero-price summary');assert(w.document.body.textContent.includes('Kontakt prosjektleder hvis du ønsker å endre'));
 assert.equal(w.document.querySelectorAll(".bolig-choice-section").length,0,"Legacy choices without sections keep the flat view");
 state.events=[];
 state.offers.find(o=>o.id==="oak").goods.forEach(g=>{g.section_name="Expo / Servantmøbler";});
 state.offers.find(o=>o.id==="lights").goods.find(g=>g.key===l.id).section_name="Elektro";
 state.agreements=[
   {id:"shop-history",kind:"change",status:"accepted",version:1,created_at:"2026-11-01",snapshot:{source:"shop",reason:"Tidligere butikkjøp",shop_lines:[],delta_cents:30000}},
   {id:"shop",kind:"change",status:"published",version:1,created_at:"2026-12-01",expires_at:"2027-01-01",snapshot:{source:"shop",reason:"Butikkforslag for H0101",shop_lines:[],delta_cents:100000}},
   {id:"change",kind:"change",status:"published",version:1,created_at:"2026-12-01",snapshot:{reason:"Prosjektets endringsavtale",delta_cents:40000}},
 ];
 w.__key="sections";
 await act(()=>w.__render());
 assert.deepEqual([...w.document.querySelectorAll(".bolig-choice-section")].map(section=>section.getAttribute("aria-label")),["Expo","Elektro","Øvrige tilvalg"]);
 const intro=w.document.querySelector(".bolig-choice-intro");
 assert.equal(intro.querySelector("h3").textContent, "Tilvalg");
 assert.equal(intro.parentElement.previousElementSibling.className, "bolig-choice-base");
 assert.equal(intro.nextElementSibling.getAttribute("aria-label"), "Expo");
 const expo = w.document.querySelector('.bolig-choice-section[aria-label="Expo"]');
 assert.equal(expo.querySelector("details").open,false);
 const furniture = expo.querySelector('[aria-label="Servantmøbler"]');
 assert.equal(furniture.querySelector("h5").textContent, "Servantmøbler");
 assert.equal(furniture.querySelector("details").open,false);
 assert(furniture.contains(check("Utstyr med montering")));
 assert.equal([...expo.querySelectorAll("label")].filter(label => label.textContent.includes("Utstyr med montering")).length,1);
 assert(!furniture.textContent.includes("Butikkforslag for H0101"));

 assert(intro.textContent.includes("Send valg til gjennomgang"));
 assert(intro.textContent.includes("Ta med beboerlenken til møtet"));
 assert(!intro.textContent.includes("med Orvei eller Expo"), "Other projects use project-neutral text");
 assert(!intro.textContent.includes("Norges største Bademiljø-butikk"), "Other projects keep their existing meeting guidance");
 assert(!intro.textContent.includes("VikingBad"), "Showroom guidance is scoped to Orvei projects");
 assert(!intro.textContent.includes("registrere bestillingen for deg"), "Legacy flow does not promise assisted confirmation");
 assert(w.document.querySelector('[aria-label="Expo"]').textContent.includes("Butikkforslag for H0101"));
 assert(!w.document.querySelector('[aria-label="Expo"]').textContent.includes("Tidligere butikkjøp"));
 assert(!w.document.querySelector('[aria-label="Expo"]').textContent.includes("Prosjektets endringsavtale"));
 state.choice_section_order=["Elektro","Expo","Øvrige tilvalg"];
 await act(()=>button("Hent siste status").click());
 assert.deepEqual([...w.document.querySelectorAll(".bolig-choice-section")].map(section=>section.getAttribute("aria-label")),["Elektro","Expo","Øvrige tilvalg"]);
 assert.equal(state.menu_version,2,"Display order doesn't change the published menu version");
 state.choice_section_order=["Expo","Øvrige tilvalg","Elektro"];
 await act(()=>button("Hent siste status").click());
 assert.deepEqual([...w.document.querySelectorAll(".bolig-choice-section")].map(section=>section.getAttribute("aria-label")),["Expo","Øvrige tilvalg","Elektro"]);
 const beforeOpen=calls.length;
 await act(()=>button("Se butikkforslaget").click());
 assert.equal(w.document.querySelector('[aria-current="page"]').textContent.trim().startsWith("Avtaler"),true);
 assert(w.document.querySelector('[aria-label="Butikktillegg til aksept"]').textContent.includes("Butikkforslag for H0101"));
 assert.equal(calls.length,beforeOpen,"Opening the shop offer must not submit any action");
 await act(()=>button("Mine valg").click());
 const wasSelected=check("Elektro").checked;
 await act(()=>check("Elektro").click());
 assert.equal(check("Elektro").checked,!wasSelected,"Grouping preserves independent selection");
 state.direct_confirmation=true;
 state.identity.company="Tore Orvei AS";
 state.identity.project="Aamodthagen";
 await act(()=>button("Hent siste status").click());
 const meetingIntro=[...w.document.querySelectorAll(".bolig-order-guide")].find(el=>el.textContent.includes("Hvem hjelper deg")).textContent;
 assert(meetingIntro.includes("Tore Orvei AS"));
 assert(meetingIntro.includes("grunnpakken, VikingBad og tilvalg utenfor Expo-avsnittet"));
 assert(meetingIntro.includes("Norges største Bademiljø-butikk"));
 assert(meetingIntro.includes("Ta med beboerlenken"));
 assert(w.document.body.textContent.includes("Slik gjør du når du er klar til å bestille"));
 assert(w.document.body.textContent.includes("huk av for at du har kontrollert varer og pris"));
 const yachtName="FlisLab Yacht Anthracite 60 × 60 – vegg";
 const yachtGood={key:"common/yacht",name:yachtName,sku:"91603",quantity:15,unit:"m²",section_name:"Expo / Fliser"};
 const yacht={id:"yacht",title:yachtName,goods:[yachtGood],price_details:[],total_cents:853700};
 const otherYacht={...yacht,id:"other-yacht",title:"FlisLab Yacht Special",goods:[{...yachtGood,key:"common/other-yacht",sku:"99999"}]};
 state.offers.push(yacht,otherYacht);
 const discountCopy="Prisen er inkl. 10 % rabatt på flisen.";
 const yachtCard=()=>check(yachtName).closest("article").textContent;
 await act(()=>button("Hent siste status").click());
 assert(!yachtCard().includes(discountCopy),"Other Orvei projects do not claim the discount");
 state.identity.project="Aamodthagen boligsameie";
 await act(()=>button("Hent siste status").click());
 assert(yachtCard().includes(discountCopy),"The resident sees that the existing tile price includes the discount");
 assert(yachtCard().replace(/\s/g," ").includes("8 537,00"),"The discount label preserves the displayed price");
 assert(!check(otherYacht.title).closest("article").textContent.includes(discountCopy),"Only the verified product numbers are marked");
 state.offers.splice(-2);
 state.choice_locked=true;
 await act(()=>button("Hent siste status").click());
 assert(button("Se butikkforslaget"),"Shop offer remains reachable when the choices are locked");
 assert(!check("Elektro"),"Locked choices remain unavailable");
 state.choice_locked=false;
 state.offers[0].goods[0].section_name="Flis og gulv";
 state.offers[0].goods.push({key:"common/floor",name:"Prosjektflis gulv",quantity:1,unit:"post",section_name:"Flis og gulv"});
 state.offers[0].goods.push({key:"common/wc",name:"Vegghengt toalett",quantity:1,unit:"stk",image_url:"https://qa.invalid/toilet.jpg"});
 const included=(id,key,name)=>({id,title:name,included_choice_key:"common/"+key,total_cents:0,
   price_details:[{id:"common/"+id,name,replace_key:key,price_cents:0,deduction_cents:0,net_cents:0,included_choice:true}],
   goods:[{key:"common/"+id,name,quantity:1,unit:"post"}]});
 state.offers.push(included("white","base","Hvit grunnflis"),included("grey","base","Grå grunnflis"),included("floor-variant","floor","Gulvflis"));
 w.sessionStorage.clear();
 w.__key="included";
 await act(()=>w.__render());
 assert.equal(w.document.querySelectorAll(".bolig-choice-base input[type=radio]").length,3);
 const baseBlock=w.document.querySelector(".bolig-choice-base");
 const tiles=baseBlock.querySelector('[aria-label="Velg alternative grunnpakkefliser"]');
 assert.equal(tiles.querySelectorAll('input[type="radio"]').length,3);
 assert(baseBlock.querySelector('.bolig-choice-base-images img[alt="Vegghengt toalett"]'));
 const fixed=baseBlock.querySelector(".bolig-base-fixed-goods");
 assert(fixed.compareDocumentPosition(tiles) & w.Node.DOCUMENT_POSITION_FOLLOWING);
 assert(fixed.textContent.includes("1 øvrige varer"));
 assert(fixed.textContent.includes("Vegghengt toalett"));
 assert(!fixed.textContent.includes("Hvit grunnflis"));
 assert(![...w.document.querySelectorAll(".bolig-choice-section")].some(section=>section.textContent.includes("Hvit grunnflis")));
 const warning=w.document.querySelector('[role="alert"].bolig-choice-alert');
 assert.equal(warning.querySelector("strong").textContent,"Bestillingen kan ikke bekreftes ennå");
 assert(warning.textContent.includes("Velg et alternativ"));
 assert(!button("Se over valget"),"A resident must choose each applicable included line");
 await act(()=>check("Hvit grunnflis").click());
 await act(()=>check("Grå grunnflis").click());
 assert(!check("Hvit grunnflis").checked);
 assert(check("Grå grunnflis").checked);
 await act(()=>check("Gulvflis").click());
 assert(w.document.querySelector(".bolig-choice-total").textContent.includes("0"));
 await act(()=>check("Utstyr med montering").click());
 assert(!check("Grå grunnflis"),"A paid replacement hides only the matching included choices");
 assert(check("Gulvflis").checked);
 await act(()=>button("Se over valget").click());
 const review=button("Bekreft bestilling").closest("section");
 assert(review.querySelector(".bolig-choice-goods").textContent.includes("Gulvflis"));
 assert(!review.querySelector(".bolig-choice-prices").textContent.includes("Gulvflis"));
 await act(()=>check("Utstyr med montering").click());
 assert(check("Grå grunnflis"),"Included choices are available again after removing a replacement");
 assert(!button("Se over valget"));
 const tileOffer=(id,name,quantity,price,deduction,replaces)=>({
   id,title:name,total_cents:price-deduction,
   goods:[{key:"common/"+id,name,quantity,unit:"m²",section_name:"Expo / Fliser"}],
   price_details:[{id:"common/"+id,name,price_cents:price,deduction_cents:deduction,net_cents:price-deduction,replace_key:replaces}],
 });
 state.offers.push(
   tileOffer("floor30","Yacht 30 × 30 – gulv",3,229300,43500,"floor"),
   tileOffer("mosaic5","Yacht 5 × 5 – mosaikk",1,224100,0,""),
 );
 await act(()=>button("Hent siste status").click());
 await act(()=>check("Grå grunnflis").click());
 await act(()=>check("Yacht 30 × 30 – gulv").click());
 await act(()=>check("Yacht 5 × 5 – mosaikk").click());
 assert(check("Yacht 30 × 30 – gulv").checked && check("Yacht 5 × 5 – mosaikk").checked);
 assert(w.document.querySelector(".bolig-choice-total").textContent.includes("4 099"));
 await act(()=>button("Se over valget").click());
 assert(button("Bekreft bestilling").closest("section").textContent.includes("Yacht 5 × 5 – mosaikk"));
 deny=true;await act(()=>button('Hent siste status').click());assert(!w.document.querySelector('.bolig-choice-base'),'Revoked content removed');console.log('PASS combined portal React: independent choices, images, deduplication, conflict, changed menu, reload retry, one event and revoked access');
}finally{await act(()=>w.__dispose());dom.window.close();fs.rmSync(temp,{recursive:true,force:true});}
