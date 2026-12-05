import WorkspacePopupHelp, {WorkspaceAiSpot} from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, orderReviewHelp, stocktakeReviewHelp} from '../../../supabase/functions/_shared/product-help.mjs';
import {parseOrderQuantity} from './orderQuantity.mjs';
import {CatalogAiDraft,StocktakeNoteAiDraft} from './CommerceAiDrafts.jsx';

const validOrderQuantity = value => parseOrderQuantity(value) !== null;

export function OrderAiReview({items,name,email,address,deliveryDate,needsDate,workspace,previewLabel,
  quantityAllowed=validOrderQuantity,catalogDraft,guideScope,inDialog=false}) {
  const suggestion = {
    ...orderReviewHelp,
    answer:orderReviewHelp.steps.join(' '),
    guide: scope => {
      const missing = [
        !items.length && 'Velg minst én vare.',
        !name.trim() && 'Fyll inn mottakernavn.',
        !/^[^\s@]+@[^\s@]+$/.test(email.trim()) && 'Kontroller e-post til mottaker.',
        !address.trim() && 'Fyll inn leveringsadresse.',
        needsDate && !deliveryDate && 'Velg ønsket leveringsdato.',
      ].filter(Boolean);
      const invalid = items.filter(item => !quantityAllowed(item.pickQuantity ?? item.quantity ?? '1'));
      return <div className="company-ai-answer">
        <p>{items.length} valgte varelinjer.</p>
        {missing.length>0&&<ul>{missing.map(point => <li key={point}>{point}</li>)}</ul>}
        {invalid.length>0&&<><strong>Kontroller antallet på disse varene</strong>
          <ul>{invalid.map(item => <li key={item.id}>{item.description} · {item.supplier_product_number || 'Varenummer mangler'}</li>)}</ul>
        </>}
        {!missing.length&&!invalid.length&&<p>Kladden har mottaker, leveringsadresse og gyldige antall. Kontroller varer, priser og mottaker i forhåndsvisningen.</p>}
        <p>Velg Tilbake til skjema. Bruk {previewLabel} for å kontrollere bestillingen før eventuell utsending.</p>
        {catalogDraft&&<CatalogAiDraft scope={scope} draft={catalogDraft}/>}
      </div>;
    },
  };
  return <>
    {guideScope && inDialog && <WorkspaceAiSpot scopeKey={guideScope.key} companyId={guideScope.companyId}
      userId={guideScope.userId} workspace={workspace} suggestion={suggestion}/>}
    <WorkspacePopupHelp workspace={workspace} label="Varebestilling"
      guideKey={!inDialog && guideScope?.key} guideCompanyId={guideScope?.companyId}
      assistantProps={{entryLabel:helpLabels.use,suggestion}}/>
  </>;
}

export function StocktakeAiReview({areas,closed,hasDraft,hasPending,hasLines,cordelAllowed,stopDraft,guideScope}) {
  const remaining = areas.filter(area => area.status !== 'done');
  const suggestion = {
    ...stocktakeReviewHelp,
    answer:stocktakeReviewHelp.steps.join(' '),
    guide: scope => <div className="company-ai-answer">
      {closed ? <p>Tellingen er avsluttet.</p> : <>
        <p>{areas.length - remaining.length} av {areas.length} områder er ferdig telt.</p>
        {remaining.length>0 ? <>
          <strong>Områder som gjenstår</strong>
          <ul>{remaining.map(area => <li key={area.id}>{area.name || 'Uten område'} · {area.status === 'paused' ? 'Pauset' : 'Pågår'}</li>)}</ul>
          <p>Velg et område under Hyller og områder. Les stoppmerknaden før du fortsetter.</p>
        </> : <p>{areas.length?'Se over antallene før du avslutter tellingen.':'Opprett eller velg et område før du teller.'}</p>}
      </>}
      {hasPending ? <p>Kontroller forrige registrering før du avslutter eller eksporterer.</p> :
        hasDraft ? <p>Behandle varekladden og eventuelle merknader før du eksporterer.</p> :
        hasLines&&<p>Bruk Last ned kontrollfil (CSV) for å se over antallene.{cordelAllowed&&' Kontroller deretter lageret og om Cordel skal legge til eller erstatte beholdningen.'}</p>}
      {stopDraft&&<StocktakeNoteAiDraft key={stopDraft.areaId} scope={scope} draft={stopDraft}/>}
    </div>,
  };
  return <WorkspacePopupHelp workspace="stocktake" label="Varetelling"
    guideKey={guideScope?.key} guideCompanyId={guideScope?.companyId}
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}
