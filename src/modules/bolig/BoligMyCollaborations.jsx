import React,{useEffect,useRef,useState} from 'react';
import {collaborationRpc} from './boligCollaborationClient.js';
import Dialog from './BoligEditorDialog.jsx';
import './bolig.css';
import './boligWorkspace.css';
import './boligCollaboration.css';
import BoligCatalog from './BoligCatalog.jsx';
import BoligInspection from './BoligInspection.jsx';
import UnitOverview from './BoligShopUnitOverview.jsx';
import ShopProposal from './BoligShopProposal.jsx';
import AssistedOrder from './BoligAssistedOrder.jsx';
import BoligAssistedHelp from './BoligAssistedHelp.jsx';
import BoligPackageChoices from './BoligPackageChoices.jsx';
export default function BoligMyCollaborations({userId}){
 return <CollaborationWorkspace key={userId} userId={userId}/>;
}
function CollaborationWorkspace({userId}){
 const [list,setList]=useState([]),[selected,setSelected]=useState(''),[data,setData]=useState(null),[unit,setUnit]=useState(''),[query,setQuery]=useState(''),[catalog,setCatalog]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(true),[switchBlocked,setSwitchBlocked]=useState(false),[assistanceUnit,setAssistanceUnit]=useState(null);
 const [productRequest,setProductRequest]=useState(null);
 const [guidedProduct,setGuidedProduct]=useState(null);
 const seq=useRef(0);
 useEffect(()=>{let alive=true;const load=async()=>{const n=++seq.current;setLoading(true);try{const next=await collaborationRpc('bolig_my_collaborations',{p_root_id:selected||null},userId);if(!alive||n!==seq.current)return;if(selected){if(next?.root?.id!==selected||!Array.isArray(next?.units))throw Error('Prosjektgrunnlaget kunne ikke leses. Prøv igjen.');setData(next);}else{if(!Array.isArray(next?.projects))throw Error('Prosjektoversikten kunne ikke leses. Prøv igjen.');setList(next.projects);setData(null);}setError('');}catch(e){if(alive&&n===seq.current){setData(null);setList([]);setError(e.code==='PGRST202'?'':e.message);}}finally{if(alive&&n===seq.current)setLoading(false);}};
 const refresh=()=>{if(document.visibilityState!=='hidden')load();};load();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);const interval=setInterval(refresh,30000);return()=>{alive=false;++seq.current;clearInterval(interval);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};},[userId,selected]);
 const chosen=data?.units.find(u=>u.id===unit);
 const canAssist=data?.context.publish_shop || (data?.context.enabled===true && data.context.role==='manager');
 const matches=data?.units.filter(u=>`${u.number} ${u.address} ${u.contact_name}`.toLocaleLowerCase('nb').includes(query.toLocaleLowerCase('nb'))) || [];
 // Keep the actual selected apartment visible while narrowing the other options.
 // Unmounting its editor here would interrupt an unfinished draft.
 const options=chosen&&!matches.some(u=>u.id===chosen.id)?[chosen,...matches]:matches;
 if(!selected&&!list.length&&!error)return null;
 return <section className="personal-card" aria-label="Mine boligprosjekter"><h3>Mine boligprosjekter</h3><p>Prosjekter du personlig har fått tilgang til. Ditt vanlige arbeidsfirma beholdes.</p>{!selected&&error&&<p role="alert">{error}</p>}
 {!selected&&loading&&<p role="status">Kontrollerer prosjekttilgang …</p>}
 {!selected?list.map(p=><button key={p.id} onClick={()=>{setSelected(p.id);setUnit('');setData(null);setCatalog(false);setQuery('');setProductRequest(null);setGuidedProduct(null);}}>{p.title} · {p.company}</button>):<Dialog help={false} title={data?.root.title||'Mine boligprosjekter'} className="bolig-collaboration-dialog" onClose={()=>{setSelected('');setData(null);setUnit('');}}>
 {canAssist&&<BoligAssistedHelp userId={userId} choosingUnit onProductQuestion={request=>{
  setProductRequest(request);
  const unitText=request.unit.replace(/^test\s+leilighet/iu,'testleilighet');
  const searchable=data.units.some(row=>`${row.number} ${row.address}`.toLocaleLowerCase('nb').includes(unitText.toLocaleLowerCase('nb')));
  if(unitText&&searchable)setQuery(unitText);
  return request.manual
    ? 'Velg boligen den manuelle varen skal gjelde for. Deretter kan du gjennomgå varelinjen og velge avsnitt under Expo.'
    : 'Velg boligen varen skal gjelde for. Deretter kan du åpne katalogtreffene og velge avsnitt under Expo.';
 }}>
  {productRequest&&<section aria-label="Legg til tilvalg fra katalog">
   <p>{productRequest.manual ? "Klargjør vare" : "Søk etter"} <strong>{productRequest.product}</strong>. {productRequest.unit&&<>Ønsket bolig: <strong>{productRequest.unit}</strong>. </>}Kontroller boligen i «Bytt bolig» før du fortsetter.</p>
   {chosen&&<button type="button" disabled={switchBlocked} onClick={()=>{
    setGuidedProduct(productRequest);setAssistanceUnit(chosen.id);setProductRequest(null);
   }}>{productRequest.manual ? "Klargjør vare for bolig" : "Finn varen for bolig"} {chosen.number}</button>}
  </section>}
 </BoligAssistedHelp>}
 <div className="bolig-collaboration-body">
 {loading&&!data&&<p role="status">Kontrollerer prosjekttilgang …</p>}
 {error&&<p role="alert">{error}</p>}
 <button onClick={()=>{setSelected('');setData(null);setUnit('');}}>Tilbake til mine boligprosjekter</button>
 {data&&<>
 <label>Finn bolig<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 {query&&<p role="status">{matches.length} treff.{chosen?' Valgt bolig beholdes til du velger en annen.':!matches.length?' Prøv et annet bolignummer eller en adresse.':''} <button type="button" onClick={()=>setQuery('')}>Tøm søk</button></p>}
 <label>Bytt bolig<select disabled={switchBlocked} value={chosen?.id||''} onChange={e=>setUnit(e.target.value)}><option value="">Velg bolig</option>{options.map(u=><option key={u.id} value={u.id}>{u.address} · {u.number} · {u.contact_name}</option>)}</select></label>
 {chosen&&!matches.some(u=>u.id===chosen.id)&&<p role="status">Valgt bolig {chosen.number} · {chosen.address} · {chosen.contact_name} er utenfor søket. Velg riktig treff for å bytte.</p>}
 {query&&matches.length>0&&<div className="bolig-unit-results" aria-label="Søkeresultater">{matches.map(u=><button type="button" key={u.id} disabled={switchBlocked} aria-pressed={chosen?.id===u.id} onClick={()=>setUnit(u.id)}>{chosen?.id===u.id?'Valgt: ':'Velg: '}Bolig {u.number} · {u.address} · {u.contact_name||'Kontakt ikke registrert'}</button>)}</div>}
 {switchBlocked&&<p role="status">Vent til bildet eller publiseringen er ferdig før du bytter bolig.</p>}
 {chosen&&canAssist&&<section className="bolig-unit-overview" aria-label="Beboerens grunnpakke og tilvalg">
  <h4>Beboerens grunnpakke og tilvalg</h4>
  <p>Åpne bestillingshjelpen for å se pakkene som er publisert for bolig {chosen.number}.</p>
  <button type="button" className="bolig-primary" disabled={switchBlocked} onClick={()=>{setGuidedProduct(null);setAssistanceUnit(chosen.id);}}>Hjelp beboeren med bestilling</button>
  <details><summary>Hvordan legger jeg til en vare?</summary>
    <ol>
      <li>Åpne bestillingshjelpen og trykk «Legg til vare for denne boligen».</li>
      <li>Velg tilvalgsavsnitt. Søk opp varen eller fyll inn varenavn, antall og pris inkl. mva.</li>
      <li>Trykk «Legg til i beboerens valg». Kryss av varen sammen med kunden hvis den skal være med i bestillingen.</li>
    </ol>
  </details>
 </section>}
 {chosen&&Object.hasOwn(chosen,'activities')&&<UnitOverview unit={chosen}/>}
 {chosen&&Object.hasOwn(chosen,'activities')&&<details key={`inspection-${chosen.id}`}><summary>Befaring</summary><BoligInspection context={data.context} root={data.root} unit={chosen}/></details>}

 {chosen&&canAssist&&assistanceUnit===chosen.id&&<AssistedOrder key={`assistance-${chosen.id}`} context={data.context} root={data.root} unit={chosen} initialProductRequest={guidedProduct} onClose={()=>{setAssistanceUnit(null);setGuidedProduct(null);}}/>}
 {!canAssist&&<>
  <button type="button" onClick={()=>setCatalog(!catalog)}>{catalog?'Skjul felles pakker':'Vis felles pakker'}</button>
  {catalog&&<BoligCatalog context={data.context} root={data.root}/>}
  {chosen&&<BoligPackageChoices collaborationView key={chosen.id} context={data.context} root={data.root} unit={chosen}/>}
 </>}
 {chosen&&<details open={!canAssist ? true : undefined}>
  <summary>Separate butikkforslag</summary>
  <ShopProposal onSwitchBlocked={setSwitchBlocked} key={`shop-${chosen.id}`} context={data.context} root={data.root} unit={chosen}/>
 </details>}
 </>}
 </div>
 </Dialog>}
 </section>;
}
