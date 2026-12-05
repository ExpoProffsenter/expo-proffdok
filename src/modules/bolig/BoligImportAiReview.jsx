import {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import {helpLabels} from '../../../supabase/functions/_shared/product-help.mjs';
import {boligImportReviewHelp} from '../../../supabase/functions/_shared/bolig-ai-preparation-help.mjs';
import {IMPORT_FIELDS} from './boligResidentImport.mjs';

const requiredFields = ['address','number','name'];

export function useBoligImportAiReview({allowed,context,record,draft,onPreview,units}) {
  const latest = useRef(null);
  useLayoutEffect(() => {latest.current = {allowed,context,record,draft,onPreview};});
  if (!allowed) return undefined;
  return {
    entryLabel:helpLabels.use,
    suggestion:{
      ...boligImportReviewHelp,
      answer:boligImportReviewHelp.steps.join(' '),
      guide: scope => <ImportProposal {...scope} draft={draft} units={units} latest={latest}/>,
    },
  };
}

function ImportProposal({companyId,userId,draft,units,latest}) {
  const [proposal,setProposal] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);
  const headers = draft.grid?.[0];
  const assigned = IMPORT_FIELDS.filter(([field]) => draft.mapping[field] >= 0);
  const duplicates = new Set(assigned.map(([field]) => draft.mapping[field])).size !== assigned.length;
  const missing = IMPORT_FIELDS.filter(([field]) => requiredFields.includes(field) && !(draft.mapping[field] >= 0));
  const mappedUnits = new Set();
  const unresolved = draft.groups?.filter(group => {
    if (!group.unitId || mappedUnits.has(group.unitId) || !units.some(unit => unit.id === group.unitId)) return true;
    mappedUnits.add(group.unitId);
    return false;
  }).length;
  const noPrimary = draft.groups?.filter(group => group.primary === '').length;

  async function apply() {
    if (pending.current || !proposal) return;
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    setError('');
    try {
      const context = await getCompanyAiContext(request.signal);
      if (request.signal.aborted) return;
      const current = latest.current;
      if (context?.can_use !== true || context.company_id !== companyId || context.user_id !== userId ||
          context.company_id !== current.context.company_id || context.user_id !== current.context.user_id) {
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if (!current.allowed || current.draft !== proposal.draft || current.record !== proposal.record) {
        throw Error('Importgrunnlaget er endret. Se over kolonnene og lag et nytt forslag.');
      }
      current.onPreview();
      setProposal(null);
    } catch (cause) {
      if (!request.signal.aborted) setError(cause.message);
    } finally {
      if (!request.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return <div className="company-ai-answer">
    {!headers ? <p>Gå tilbake og bruk Velg beboerliste eller Lim inn celler fra Excel. Første rad skal inneholde kolonnenavn.</p> : <>
      <p>{draft.grid.length - 1} eierrader i regnearket.</p>
      <dl>{IMPORT_FIELDS.map(([field,label]) => <div key={field}>
        <dt>{label}</dt><dd>{draft.mapping[field] >= 0 ? (headers[draft.mapping[field]] || `Kolonne ${draft.mapping[field]+1}`) : 'Ikke valgt'}</dd>
      </div>)}</dl>
      {missing.length>0&&<p>Velg kolonne for {missing.map(([,label]) => label.toLocaleLowerCase('nb-NO')).join(', ')} i importskjemaet.</p>}
      {duplicates&&<p>Samme kolonne er valgt flere ganger. Kontroller kolonnevalgene i skjemaet.</p>}
      {draft.groups ? <>
        <p>{draft.groups.length} grupper. {unresolved} må få unik boligkobling. {noPrimary} må få hovedkontakt.</p>
        <p>Velg Tilbake til skjema og kontroller kobling, hovedkontakt og eventuell erstatning.</p>
      </> : proposal ? <>
        <p>Forhåndsvisningen grupperer eierradene for den åpne boliglisten. Kontroller gruppene før vanlig lagring.</p>
        <button type="button" className="secondary" disabled={busy} onClick={() => {setProposal(null);setError('');}}>Se over kolonnene igjen</button>
        <button type="button" disabled={busy} onClick={apply}>{busy?'Kontrollerer importkladden …':'OK, utfør'}</button>
      </> : <button type="button" disabled={missing.length>0||duplicates} onClick={() => {
        const current = latest.current;
        setProposal({draft:current.draft,record:current.record});
        setError('');
      }}>Se over valg for forhåndsvisning</button>}
    </>}
    {error&&<p role="alert">{error}</p>}
  </div>;
}
