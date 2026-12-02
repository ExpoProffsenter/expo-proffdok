import React,{useState,useEffect} from 'react';
import {readBoligImage} from './boligImages.js';
import Portal from './BoligPortalPage.jsx';
import Dialog from './BoligEditorDialog.jsx';
import ResidentFrame from './BoligResidentFrame.jsx';
export default function BoligPortalPreview({state,onClose}){
 const [shown,setShown]=useState(null);
 useEffect(()=>{let live=true;setShown(null);const urls=[...new Set([...(state.offers||[]).flatMap(o=>o.goods||[]),...(state.agreements||[]).flatMap(d=>d.snapshot?.goods||[])].map(g=>g.image_url).filter(Boolean))];
 Promise.all(urls.map(async u=>[u,await readBoligImage(u).catch(()=>u)])).then(rows=>{if(!live)return;const map=new Map(rows),goods=g=>(g||[]).map(x=>({...x,image_url:map.get(x.image_url)||x.image_url})),doc=d=>d?{...d,snapshot:{...d.snapshot,goods:goods(d.snapshot.goods)}}:null;setShown({...state,offers:(state.offers||[]).map(o=>({...o,goods:goods(o.goods)})),agreements:(state.agreements||[]).map(doc),confirmation:doc(state.confirmation)});});return()=>{live=false;};},[state]);
 return <Dialog title="Se som beboer" onClose={onClose} className="bolig-portal-fullscreen">
   <p>Forhåndsvisning av beboerportalen. Du kan prøve valg og se gjennom bestillingen her. Knappene for å sende vises, men er deaktivert. Ingenting lagres eller sendes.</p>
   <ResidentFrame title="Beboerens portal – skrivebeskyttet" onEscape={onClose}>
     {shown ? <Portal preview previewData={shown}/> : <p role="status">Henter forhåndsvisningen …</p>}
   </ResidentFrame>
 </Dialog>;
}
