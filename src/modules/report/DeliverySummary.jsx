import React from 'react';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels,projectDeliveryHelp} from '../../../supabase/functions/_shared/product-help.mjs';

export default function DeliverySummary({items=[],onOpen,warrantyEnabled,warrantyMissing=[],onWarranty,onAgreement,workspace,guideScope}) {
  const suggestion={
    ...projectDeliveryHelp,
    answer:projectDeliveryHelp.steps.join(' '),
    guide:()=> <div className="company-ai-answer">
      <strong>Prosjektets oppfølgingspunkter</strong>
      {items.length ? <ul>{items.map(item=><li key={item.id}>
        <button type="button" className="secondary" onClick={()=>onOpen(item)}>{item.label}</button>
      </li>)}</ul> : <p>Prosjektoversikten viser ingen oppfølgingspunkter. Se over valgt dokumentasjon i Rapport.</p>}
      {warrantyEnabled&&<>
        <strong>Garantigrunnlag</strong>
        {warrantyMissing.length>0&&<ul>{warrantyMissing.map((item,index)=><li key={index}>{item}</li>)}</ul>}
        <p>Kontroller kontrakten og de øvrige kravene i Garanti.</p>
        <button type="button" className="secondary" onClick={onWarranty}>Åpne garantigrunnlaget</button>
        {onAgreement&&<button type="button" className="secondary" onClick={onAgreement}>Åpne Avtalegrunnlag</button>}
      </>}
      <p>Gå gjennom rapporten. Signering, ferdigstilling og utstedelse gjøres på de vanlige sidene.</p>
    </div>,
  };
  return <details className="ux-preview"><summary className="ux-readable-summary">Før overlevering · {items.length} oppfølgingspunkter{warrantyEnabled?` · ${warrantyMissing.length} mangler i garantigrunnlaget`:''}</summary>
    <WorkspacePopupHelp workspace={workspace} label="Før overlevering"
      guideKey={guideScope && `delivery:${guideScope.key}`} guideCompanyId={guideScope?.companyId} assistantProps={{entryLabel:helpLabels.use,suggestion}}/>
    <p>Bruk oversikten til å finne dokumentasjon som gjenstår. Kravene til signering, garanti og avslutning gjelder fortsatt.</p>
    <ul>{items.map(item=><li key={item.id}><button type="button" className="secondary" onClick={()=>onOpen(item)}>{item.label}</button></li>)}</ul>
    {warrantyEnabled&&<><p>{warrantyMissing.length?'Kontroller garantigrunnlaget før utstedelse.':'Det viste garantigrunnlaget er komplett. Kontroller også signert kontrakt i Garanti.'}</p><button type="button" className="secondary" onClick={onWarranty}>Åpne garantigrunnlaget</button></>}
  </details>;
}
