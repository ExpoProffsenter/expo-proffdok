import React, {useLayoutEffect, useRef, useState} from 'react';
import {getCompanyAiContext} from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels} from '../../../supabase/functions/_shared/product-help.mjs';
import {boligBuildingDraftHelp} from '../../../supabase/functions/_shared/bolig-ai-preparation-help.mjs';
import {boligDraftKey, readBoligDraft, writeBoligDraft} from './boligClient.js';

const buildingNameKey = name => name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('nb-NO');
const mayEdit = context => context.enabled && context.role === 'manager';

export default function BoligBuildingDraftHelp({context, record, busy, draftName, onFill, showInWorkspace}) {
  const allowed = mayEdit(context) && !record.root.archived && !busy;
  const latest = useRef(null);
  useLayoutEffect(() => { latest.current = {context, record, allowed, draftName, onFill}; });
  if (!allowed) return null;
  return <WorkspacePopupHelp workspace="bolig_structure" label="Legg til bygg"
    guideKey={showInWorkspace && boligDraftKey(context, record.root.id, 'building-names')} assistantProps={{
    entryLabel: helpLabels.use,
    suggestion: {
      ...boligBuildingDraftHelp,
      answer: boligBuildingDraftHelp.steps.join(' '),
      guide: scope => <BuildingDraftGuide scope={scope} state={latest} context={context}
        record={record} key={boligDraftKey(context, record.root.id, 'building-names')}/>,
    },
  }}/>;
}

function BuildingDraftGuide({scope, state, context, record}) {
  const key = boligDraftKey(context, record.root.id, 'building-names');
  const [text, setText] = useState(() => {
    const saved = readBoligDraft(key, '');
    return typeof saved === 'string' ? saved : '';
  });
  const [proposal, setProposal] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function review() {
    setError('');
    const names = text.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
    if (!names.length || names.some(name => name.length > 100)) {
      setError('Skriv ett byggnavn per linje. Hvert navn kan ha opptil 100 tegn.');
      return;
    }
    if (new Set(names.map(buildingNameKey)).size !== names.length) {
      setError('Samme byggnavn står flere ganger. Behold én linje per bygg.');
      return;
    }
    const existing = new Set(record.blocks.map(block => buildingNameKey(block.name)));
    setProposal({revision: record.root.revision, rows: names.map(name => ({name, exists: existing.has(buildingNameKey(name))}))});
    setSelected('');
  }

  async function apply() {
    if (pending.current || !selected) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      const access = await getCompanyAiContext(controller.signal);
      if (controller.signal.aborted) return;
      const current = state.current;
      if (!current.allowed || access?.can_use !== true || access.company_id !== scope.companyId ||
          access.user_id !== scope.userId || scope.companyId !== current.context.company_id ||
          scope.userId !== current.context.user_id) {
        throw Error('KI-tilgangen eller arbeidsfirmaet er endret.');
      }
      if (current.record.root.id !== record.root.id || current.record.root.revision !== proposal.revision ||
          current.record.blocks.some(block => buildingNameKey(block.name) === buildingNameKey(selected))) {
        throw Error('Bygglisten er endret. Se over byggene igjen.');
      }
      if (current.draftName.trim()) throw Error('Byggnavn er allerede fylt ut. Lagre eller tøm feltet før du velger et navn.');
      current.onFill(selected);
      setNotice('Byggnavnet er lagt i kladden. Velg Tilbake til skjema og Lagre bygg.');
      setProposal(null);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause.message);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return <div className="company-ai-answer">
    <p>Prosjekt <strong>{record.root.title}</strong></p>
    {notice&&<p role="status">{notice}</p>}
    {error&&<p role="alert">{error}</p>}
    {proposal ? <>
      <ul aria-label="Gjennomgåtte bygg">{proposal.rows.map(({name, exists}) =>
        <li key={name}>{name} · {exists?'Finnes i prosjektet':'Kan klargjøres'}</li>)}</ul>
      <label>Bygg til kladden<select value={selected} disabled={busy} onChange={event=>setSelected(event.target.value)}>
        <option value="">Velg bygg</option>
        {proposal.rows.filter(row=>!row.exists).map(row=><option key={row.name} value={row.name}>{row.name}</option>)}
      </select></label>
      <button type="button" className="secondary" disabled={busy} onClick={()=>{setProposal(null);setError('');}}>Endre bygglisten</button>
      <button type="button" disabled={!selected||busy} onClick={apply}>{busy?'Kontrollerer kladden …':'OK, utfør'}</button>
    </> : <>
      <label>Byggnavn, ett per linje<textarea rows={5} maxLength={10000} value={text} onChange={event=>{
        const next = event.target.value;
        setText(next);
        setError('');
        setNotice(writeBoligDraft(key,next)?'':'Bygglisten kunne ikke sikres lokalt.');
      }}/></label>
      <button type="button" disabled={!text.trim()} onClick={review}>Se over byggene</button>
    </>}
  </div>;
}
