import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import WorkspacePanel from '../ui/WorkspacePanel.jsx';
import { useWorkspaceHelpScope } from '../help/WorkspacePopupHelp.jsx';
import { supplierOrderContext, deleteSupplierOrderContact, prepareSupplierOrder, sendSupplierOrder } from './supplierOrderClient.js';
import './supplierOrder.css';
import {OrderAiReview} from './CommerceAiReview.jsx';

const money=value=>new Intl.NumberFormat('nb-NO',{style:'currency',currency:'NOK',minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(value));

const decimalQuantity = value => String(value).trim().replace(',', '.');
const validQuantity = value => {
 const quantity = decimalQuantity(value);
 return /^\d+(\.\d{1,3})?$/.test(quantity) && Number(quantity) >= 0.001 && Number(quantity) <= 99999;
};

function SupplierOrderWorkspace({busy,sent,onClose,actions,children}) {
 const dialog=useRef(null);
 useEffect(()=>{const node=dialog.current;node.showModal();return()=>{if(node.open)node.close();};},[]);
 return <WorkspacePanel dialogRef={dialog} title="Bestilling til leverandør" subtitle="PRISSØK / PLUKKLISTE" className="supplier-order-workspace" closeLabel="Lukk bestilling" closeDisabled={busy} onClose={onClose}
  footer={<>{actions}<button type="button" className="secondary supplierOrderClose" disabled={busy} onClick={onClose}>{sent?'Lukk':'Avbryt'}</button></>}>
  {children}
 </WorkspacePanel>;
}

export default function SupplierOrder({items,companyId,orderNumber='',disabled=false,renderActions=null}) {
 const formId=useId();
 const [open,setOpen]=useState(false),[context,setContext]=useState(null),[loadError,setLoadError]=useState('');
 const [contact,setContact]=useState(''),[name,setName]=useState(''),[email,setEmail]=useState('');
 const [reference,setReference]=useState(orderNumber),[address,setAddress]=useState(''),[message,setMessage]=useState('');
 const [remember,setRemember]=useState(false),[excluded,setExcluded]=useState([]);
 const [preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false),[uncertain,setUncertain]=useState(false);
 const attempt=useRef(null),busyRef=useRef(false),panel=useRef(null),referenceTouched=useRef(false);
 const allowed=!disabled&&Boolean(companyId);
 const selected=items.filter(i=>!excluded.includes(i.id)).map(i=>i.id);
 const aiScope=useWorkspaceHelpScope();
 const DraftAssistant=aiScope?.DraftAssistant;
 const aiDraft=useMemo(()=>({message,name,email,reference,address,items,excluded,remember}),
  [message,name,email,reference,address,items,excluded,remember]);
 useEffect(()=>{
  if(!open||context)return;
  let live=true;
  supplierOrderContext(companyId).then(data=>{if(live){setContext(data);setLoadError('');}}).catch(e=>{if(live)setLoadError(e.message);});
  return()=>{live=false;};
 },[open,companyId,context]);
 useEffect(()=>{if(open)panel.current?.focus();},[open]);
 const chooseContact=id=>{
  setContact(id);const row=context?.contacts?.find(c=>c.id===id);
  setName(row?.name||'');setEmail(row?.email||'');setRemember(false);
 };
 const removeContact=async()=>{
  if(busyRef.current||!contact||!allowed)return;
  busyRef.current=true;setBusy(true);setError('');
  try{await deleteSupplierOrderContact(companyId,contact);setContext(current=>({...current,contacts:current.contacts.filter(c=>c.id!==contact)}));setContact('');}
  catch(e){setError(e.message);}finally{busyRef.current=false;setBusy(false);}
 };
 const review=async event=>{
  event.preventDefault();if(busyRef.current||!allowed)return;
  busyRef.current=true;setBusy(true);setError('');
  try{
   const chosen=items.filter(i=>selected.includes(i.id));
   if(!chosen.length)throw new Error('Velg minst én vare.');
   const quantities=chosen.map(i=>decimalQuantity(i.pickQuantity??i.quantity??'1'));
   if(quantities.some(q=>!validQuantity(q)))throw new Error('Kontroller antall i plukklisten før du bestiller.');
   const order={to:email.trim().toLowerCase(),supplierName:name.trim(),reference:reference.trim(),deliveryAddress:address.trim(),message:message.trim(),remember,items:chosen.map((i,n)=>({id:i.id,quantity:quantities[n]}))};
   const requestId=crypto.randomUUID();
   const result=await prepareSupplierOrder(companyId,requestId,order);
   attempt.current={requestId,order};setPreview(result.snapshot);setUncertain(false);
  }catch(e){setError(e.message||'Kunne ikke hente forhåndsvisningen.');}
  finally{busyRef.current=false;setBusy(false);}
 };
 const send=async()=>{
  if(busyRef.current||!allowed||!attempt.current||sent)return;
  busyRef.current=true;setBusy(true);setError('');
  try{await sendSupplierOrder(companyId,attempt.current.requestId,attempt.current.order);setSent(true);setUncertain(false);setContext(null);}
  catch(e){setError(e.message);setUncertain(e.uncertain!==false);}
  finally{busyRef.current=false;setBusy(false);}
 };
 const newOrder=event=>{
  event.preventDefault();
  setPreview(null);setSent(false);setError('');setRemember(false);attempt.current=null;setExcluded([]);
 };
 const workspaceActions=sent?<button type="button" onClick={newOrder}>Ny bestilling</button>:preview?<>
  <button type="button" onClick={()=>void send()} disabled={busy||!allowed}>{busy?'Sender …':uncertain?'Prøv sending igjen':'Send bestilling'}</button>
  {!uncertain?<button type="button" className="secondary" disabled={busy} onClick={()=>{setPreview(null);setError('');}}>Rediger bestilling</button>:null}
 </>:context?<button type="submit" form={formId} disabled={busy||!allowed||!selected.length}>{busy?'Henter forhåndsvisning …':'Forhåndsvis bestilling'}</button>:null;
 const orderButton=<button type="button" className="supplierOrderTrigger" disabled={!allowed||!items.length||busy} aria-expanded={open} onClick={()=>{if(!open&&!referenceTouched.current&&!preview)setReference(orderNumber);setOpen(v=>!v);}}><Mail size={16}/> Send bestilling til leverandør</button>;
 return <div className="supplierOrder">
  {renderActions?renderActions(orderButton):orderButton}
  {open?<SupplierOrderWorkspace busy={busy} sent={sent} actions={workspaceActions} onClose={()=>setOpen(false)}><section className="supplierOrderPanel" ref={panel} tabIndex={-1} aria-label="Bestilling til leverandør">
   <h3>{sent?'Bestillingen er sendt':preview?'Se over bestillingen':'Send plukkliste som bestilling'}</h3>
   {sent?<>
    <p role="status">Bestillingen til {preview.supplierName} er sendt til <strong>{preview.to}</strong>. E-posttjenesten har bekreftet sendingen. Be leverandøren bekrefte bestillingen.</p>
    {preview.remember?<p>Leverandør og e-postadresse er lagret for firmaet.</p>:null}
    <p>Varene er fortsatt i plukklisten.</p>
   </>:preview?<>
    <p><strong>Til:</strong> {preview.supplierName} · {preview.to}</p>
    <p><strong>Fra:</strong> {preview.company.companyName} · {preview.replyTo}</p><p>{[preview.company.orgNumber&&`Org.nr. ${preview.company.orgNumber}`,preview.company.address,preview.company.phone,preview.company.email,preview.company.website].filter(Boolean).join(" · ")}</p>
    <p><strong>Referanse:</strong> {preview.reference||'Ikke oppgitt'}</p>
    {preview.deliveryAddress?<p className="supplierOrderText"><strong>Leveringsadresse:</strong> {preview.deliveryAddress}</p>:null}
    {preview.message?<p className="supplierOrderText"><strong>Melding:</strong> {preview.message}</p>:null}
    <div className="supplierOrderTable"><table><thead><tr>{['Vare','Vareleverandør','Varenummer','GTIN/EAN','Antall','Netto eks. mva.','Linjesum eks. mva.'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{preview.items.map(i=><tr key={i.id}><td>{i.description}</td><td>{i.supplier}</td><td>{i.number||'–'}</td><td>{i.gtin||'–'}</td><td>{i.quantity}</td><td>{money(i.unitNet)}</td><td>{money(i.lineNet)}</td></tr>)}</tbody></table></div>
    <p><strong>Sum varer eks. mva.: {money(preview.totalNet)}</strong></p><p>Ved utkjøring tilkommer leveringsomkostninger.</p><p>Ordrebekreftelse sendes til: <strong>{preview.replyTo}</strong>.</p>
    {preview.remember?<p>Leverandør og e-post lagres for firmaet når sendingen er bekreftet.</p>:null}
    {uncertain?<p>Prøv samme sending igjen for å unngå dobbeltbestilling.</p>:null}
   </>:!context?<div>{loadError?<><p role="alert">{loadError}</p><button type="button" className="secondary" onClick={()=>{setLoadError('');setOpen(false);}}>Lukk og prøv igjen</button></>:<p role="status">Henter leverandører og avsender …</p>}</div>:<form id={formId} onSubmit={review}>
    <p>Velg varene som skal sendes til denne leverandøren. Varenummer og netto-pris eks. mva. følger bestillingen. Ved utkjøring tilkommer leveringsomkostninger.</p>
    <fieldset disabled={busy||!allowed}>
     {!busy&&allowed&&<OrderAiReview items={items.filter(item=>selected.includes(item.id))} name={name} email={email}
      address={address} workspace="prissok" inDialog guideScope={{key:formId,companyId,userId:aiScope?.userId}} previewLabel="Forhåndsvis bestilling" quantityAllowed={validQuantity}/>}
     {DraftAssistant&&allowed&&!busy&&<DraftAssistant key={JSON.stringify([companyId,aiScope.userId])} companyId={companyId}
      userId={aiScope.userId} workflow="supplier_order_note" draft={aiDraft}
      sharedEntry={{scopeKey:`supplier-note:${formId}`,workspace:'prissok',
        guideLabel:'Lag forslag til leverandørmelding',inExistingPanel:true}}
      onApply={({message:nextMessage})=>setMessage(nextMessage)}/>}
     <div className="supplierOrderFields">
      <label>Lagret leverandør<select aria-label="Lagret leverandør" value={contact} onChange={e=>chooseContact(e.target.value)}><option value="">Skriv inn leverandør selv</option>{context.contacts.map(c=><option key={c.id} value={c.id}>{c.name} – {c.email}</option>)}</select></label>
      {contact?<button type="button" className="secondary" onClick={()=>void removeContact()}>Slett lagret leverandør</button>:null}
      <label>Leverandørnavn<input required maxLength={120} value={name} onChange={e=>setName(e.target.value)} autoComplete="off"/></label>
      <label>E-post til leverandør<input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="off"/></label>
      <label>Bestillingsreferanse (valgfritt)<input maxLength={120} value={reference} onChange={e=>{referenceTouched.current=true;setReference(e.target.value);}} placeholder="Prosjektnummer, navn eller adresse"/></label>
      <label>Leveringsadresse<textarea required rows={2} maxLength={500} value={address} onChange={e=>setAddress(e.target.value)}/></label>
      <label>Melding til leverandør (valgfritt)<textarea rows={3} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)}/></label>
     </div>
     <label className="supplierOrderCheck"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Husk leverandør og e-post for senere bestillinger i firmaet</label>
     <div className="supplierOrderItems"><strong>Varer i bestillingen</strong>
      {new Set(items.map(i=>i.supplier_name)).size>1?<label>Velg varer fra vareleverandør<select aria-label="Velg varer fra vareleverandør" defaultValue="*" onChange={e=>setExcluded(items.filter(i=>e.target.value!=='*'&&(i.supplier_name||'')!==e.target.value).map(i=>i.id))}><option value="*">Alle varer</option>{[...new Set(items.map(i=>i.supplier_name||''))].map(s=><option key={s} value={s}>{s||'Ukjent leverandør'}</option>)}</select></label>:null}
      {items.map(i=><label className="supplierOrderCheck" key={i.id}><input type="checkbox" checked={selected.includes(i.id)} onChange={e=>setExcluded(ids=>e.target.checked?ids.filter(id=>id!==i.id):[...ids,i.id])}/><span>{i.pickQuantity||i.quantity||1} × {i.description} <small>{i.supplier_name} · Varenr. {i.supplier_product_number||'–'}</small></span></label>)}
     </div>
     <p>Avsender: {context.company?.companyName}. Ordrebekreftelse sendes til {context.replyTo}.</p>
    </fieldset>
   </form>}
   {error?<p role="alert">{error}</p>:null}
  </section></SupplierOrderWorkspace>:null}
 </div>;
}
