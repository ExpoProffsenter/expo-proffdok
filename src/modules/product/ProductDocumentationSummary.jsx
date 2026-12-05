import React from 'react';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels,projectFdvHelp} from '../../../supabase/functions/_shared/product-help.mjs';

const hasText=value=>Boolean(String(value||'').trim());

export default function ProductDocumentationSummary({sections,checked,docs,getManual,onOpen,showAi=false,guideScope}) {
  const groups=sections.map(section=>{
    const selected=(section.items||[]).filter(name=>checked[name]);
    const manual=getManual(section.title).filter(item=>hasText(item.name));
    return {
      title:section.title,
      count:selected.length+manual.length,
      missing:[
        ...selected.filter(name=>![docs[name]?.fdvUrl,docs[name]?.databladUrl].some(hasText)),
        ...manual.filter(item=>!hasText(item.fdvUrl)).map(item=>item.name),
      ],
    };
  });
  const missing=groups.flatMap(group=>group.missing.map(name=>({name,section:group.title})));
  const count=groups.reduce((sum,group)=>sum+group.count,0);
  const suggestion={
    ...projectFdvHelp,
    answer:projectFdvHelp.steps.join(' '),
    guide:()=> <div className="company-ai-answer">
      <strong>FDV-status for valgte produkter</strong>
      <p>{count ? `${missing.length} av ${count} valgte produkter mangler en FDV- eller databladlenke.`
        : 'Velg produktene som er brukt før du sjekker FDV.'}</p>
      {groups.filter(group=>group.missing.length).map(group=><section key={group.title}>
        <p><strong>{group.title}</strong></p>
        <ul>{group.missing.map((name,index)=><li key={index}>{name}</li>)}</ul>
        <button type="button" className="secondary" onClick={()=>onOpen(group.title)}>Åpne {group.title}</button>
      </section>)}
      <p>Gå tilbake til skjemaet for å fylle inn en kontrollert produsentlenke. Åpne Rapport for å se hva som blir med i leveransen.</p>
      <p>Oversikten sjekker om lenkefeltet er fylt ut. Kontroller at lenken virker og gjelder riktig produkt.</p>
    </div>,
  };
  return <aside className="ux-preview" aria-label="Produktdokumentasjon"><strong>{missing.length?`${missing.length} valgte produkter uten FDV-/databladlenke`:'Ingen valgte produkter mangler FDV-/databladlenke'}</strong>
    <p>Oversikten kontrollerer lenkefeltene. Vurder selv hvilke dokumenter hvert produkt trenger.</p>
    {showAi&&<WorkspacePopupHelp workspace="produkter" label="Produkter og FDV"
      guideKey={guideScope && `fdv:${guideScope.key}`} guideCompanyId={guideScope?.companyId} assistantProps={{entryLabel:helpLabels.use,suggestion}}/>}
    {missing.length>0&&<details><summary className="ux-readable-summary">Se produktene som mangler lenke</summary><ul>{missing.map((item,index)=><li key={item.section+':'+index}><button type="button" className="secondary" onClick={()=>onOpen(item.section)}>{item.name} · {item.section}</button></li>)}</ul></details>}
  </aside>;
}
