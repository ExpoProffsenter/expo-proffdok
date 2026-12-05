import React, { useLayoutEffect, useRef, useState } from 'react';
import { getCompanyAiContext } from '../ai/companyAiClient.js';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import { helpLabels } from '../../../supabase/functions/_shared/product-help.mjs';
import { boligEntranceDraftHelp } from '../../../supabase/functions/_shared/bolig-ai-preparation-help.mjs';
import { boligDraftKey, readBoligDraft, writeBoligDraft } from './boligClient.js';

const addressKey = address => address.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('nb-NO');
const emptyRow = () => ({ id: crypto.randomUUID(), block_id: '', address: '', counts: '' });
const matchingEntrance = (record, address) => record.entrances.find(entrance => addressKey(entrance.address) === addressKey(address));

export default function BoligEntranceDraftHelp({ context, record, blocks, busy, draft, initial, onFill, showInWorkspace }) {
  const allowed = context.enabled && context.role === 'manager' && !record.root.archived && !busy;
  const key = boligDraftKey(context, record.root.id, 'entrance-plan');
  const latest = useRef(null);
  useLayoutEffect(() => { latest.current = { context, record, blocks, allowed, draft, initial, onFill }; });
  if (!allowed) return null;
  return <WorkspacePopupHelp workspace="bolig_structure" label="Legg til oppgang"
    guideKey={showInWorkspace && key} assistantProps={{
    entryLabel: helpLabels.use,
    suggestion: {
      ...boligEntranceDraftHelp,
      answer: boligEntranceDraftHelp.steps.join(' '),
      guide: scope => <EntranceDraftGuide key={key} draftKey={key} scope={scope} state={latest} record={record} blocks={blocks} />,
    },
  }} />;
}

function EntranceDraftGuide({ draftKey, scope, state, record, blocks }) {
  const [rows, setRows] = useState(() => {
    const saved = readBoligDraft(draftKey, []);
    return Array.isArray(saved) && saved.length ? saved : [emptyRow()];
  });
  const [proposal, setProposal] = useState(null);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);

  function update(next) {
    setRows(next);
    setError('');
    setMessage(writeBoligDraft(draftKey, next) ? '' : 'Nettleseren kunne ikke sikre oppgangslisten lokalt.');
  }

  function edit(id, field, value) {
    update(rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  }

  function review() {
    setError('');
    const seen = new Set();
    const reviewed = [];
    for (const { id, block_id, address, counts } of rows) {
      const block = blocks.find(item => item.id === block_id);
      const floors = counts.split(',').map(value => value.trim());
      if (!block || !address.trim() || address.trim().length > 200 || floors.length > 30 ||
          floors.some(value => !/^(?:[1-9]|1[0-9]|20)$/.test(value))) {
        setError('Velg bygg og oppgi adresse og 1–20 boliger for hver av opptil 30 etasjer i alle oppgangene.');
        return;
      }
      const addressId = addressKey(address);
      if (seen.has(addressId)) {
        setError(`Adressen «${address.trim()}» er oppgitt flere ganger. Bruk én rad per adresse i prosjektet.`);
        return;
      }
      seen.add(addressId);
      reviewed.push({ id, block, address: address.trim(), floors, existing: matchingEntrance(record, address) });
    }
    setSelected('');
    setProposal({ revision: record.root.revision, rows: reviewed });
  }

  async function apply() {
    const row = proposal.rows.find(item => item.id === selected && !item.existing);
    if (!row || pending.current) return;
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
          !current.blocks.some(block => block.id === row.block.id) || matchingEntrance(current.record, row.address)) {
        throw Error('Boligoppsettet er endret. Se over oppgangene igjen.');
      }
      if (current.draft.address.trim() || current.draft.block_id !== current.initial.block_id ||
          current.draft.counts !== current.initial.counts) {
        throw Error('Oppgangsskjemaet har allerede endringer. Fullfør eller tilbakestill kladden før du klargjør en annen oppgang.');
      }
      current.onFill({ block_id: row.block.id, address: row.address, counts: row.floors.join(',') });
      setMessage('Kladden er fylt ut. Velg Tilbake til skjema og Lagre oppgang.');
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
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    {proposal ? <>
      <ul aria-label="Gjennomgåtte oppganger">{proposal.rows.map(row =>
        <li key={row.id}>{row.block.name} · {row.address} · {row.floors.length} etasjer · {row.floors.reduce((sum, value) => sum + Number(value), 0)} boliger ({row.floors.join(', ')} per etasje){row.existing && (row.existing.archived ? ' · Arkivert adresse' : ' · Finnes i prosjektet')}</li>)}</ul>
      <label>Oppgang til kladden<select value={selected} disabled={busy} onChange={event => setSelected(event.target.value)}>
        <option value="">Velg oppgang</option>
        {proposal.rows.filter(row => !row.existing).map(row => <option key={row.id} value={row.id}>{row.block.name} · {row.address}</option>)}
      </select></label>
      <button type="button" className="secondary" disabled={busy} onClick={() => { setProposal(null); setError(''); }}>Endre oppgangslisten</button>
      <button type="button" disabled={!selected || busy} onClick={apply}>{busy ? 'Kontrollerer kladden …' : 'OK, utfør'}</button>
    </> : <>
      <p>Hvilke oppganger skal byggene ha? Oppgi antall boliger per etasje med komma, fra første etasje. Eksempel: 3,3,2.</p>
      {rows.map((row, index) => <fieldset key={row.id}>
        <legend>Oppgang {index + 1}</legend>
        <label>Bygg<select value={row.block_id} onChange={event => edit(row.id, 'block_id', event.target.value)}>
          <option value="">Velg bygg</option>
          {blocks.map(block => <option key={block.id} value={block.id}>{block.name}</option>)}
        </select></label>
        <label>Adresse<input maxLength={200} value={row.address} onChange={event => edit(row.id, 'address', event.target.value)} /></label>
        <label>Boliger per etasje<input maxLength={120} value={row.counts} onChange={event => edit(row.id, 'counts', event.target.value)} /></label>
        {rows.length > 1 && <button type="button" className="secondary" onClick={() => update(rows.filter(item => item.id !== row.id))}>Fjern oppgang {index + 1}</button>}
      </fieldset>)}
      <button type="button" className="secondary" onClick={() => update([...rows, emptyRow()])}>Legg til en oppgang</button>
      <button type="button" onClick={review}>Se over oppgangene</button>
    </>}
  </div>;
}
