import { helpLabels } from '../../../supabase/functions/_shared/product-help.mjs';
import React, { useEffect, useRef, useState } from 'react';
import { companyAiAction, getCompanyAiContext, setCompanyAiUserAccess } from './companyAiClient.js';
import './companyAi.css';

const providers = {
  openai: { name: 'OpenAI', keys: 'https://platform.openai.com/api-keys', create: 'Create new secret key',
    billing: 'https://platform.openai.com/settings/organization/billing/overview', scope: 'API-prosjekt' },
  anthropic: { name: 'Anthropic (Claude)', keys: 'https://platform.claude.com/keys/api-keys', create: 'Create key',
    billing: 'https://platform.claude.com/settings/billing', scope: 'Console-arbeidsområde' },
};

export default function CompanyAiSettings({ companyId, userId, users = [] }) {
  const [context, setContext] = useState(null);
  const [provider, setProvider] = useState('openai');
  const [key, setKey] = useState('');
  const [editConnection, setEditConnection] = useState(false);
  const [connectionNotice, setConnectionNotice] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const [search, setSearch] = useState('');
  const [changes, setChanges] = useState({});
  const [accessNotice, setAccessNotice] = useState('');
  const [accessError, setAccessError] = useState('');
  const [busy, setBusy] = useState('');
  const activeOperation = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    getCompanyAiContext(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result?.company_id !== companyId || result.user_id !== userId || !result.can_manage) {
        setConnectionError('Firmaadmin i aktivt firma kan administrere AI-integrasjonen.');
        return;
      }
      setContext(result);
      if (result.provider) setProvider(result.provider);
    }).catch(err => { if (!controller.signal.aborted) setConnectionError(err.message); });
    return () => {
      controller.abort();
      activeOperation.current?.abort();
      activeOperation.current = null;
    };
  }, [companyId, userId]);

  function start(kind) {
    if (activeOperation.current || !context?.can_manage || context.company_id !== companyId) return null;
    const controller = new AbortController();
    activeOperation.current = controller;
    setBusy(kind);
    return controller;
  }

  function finish(controller) {
    if (activeOperation.current === controller) {
      activeOperation.current = null;
      setBusy('');
    }
  }

  async function changeConnection(action) {
    if (action === 'save' && key.trim().length < 16) return;
    const controller = start('connection');
    if (!controller) return;
    setConnectionError('');
    setConnectionNotice('');
    try {
      const result = await companyAiAction({
        action, companyId, ...(action === 'save' ? { provider, key: key.trim() } : {}),
      }, controller.signal);
      if (controller.signal.aborted) return;
      setContext(current => ({ ...current, provider: result.provider }));
      setConnectionNotice(result.provider ? 'Tilkoblingen er lagret.' : 'AI-kontoen er koblet fra.');
      setEditConnection(false);
      setKey('');
    } catch (err) {
      if (!controller.signal.aborted) setConnectionError(err.message);
    } finally {
      finish(controller);
    }
  }

  const assigned = new Set(context?.assigned_user_ids || []);
  const eligible = users.filter(user => (user.approved && !user.deactivated) || assigned.has(user.id));
  const term = search.trim().toLocaleLowerCase('nb-NO');
  const shown = eligible.filter(user => !term || `${user.name || ''} ${user.email || ''}`.toLocaleLowerCase('nb-NO').includes(term));
  const pending = Object.entries(changes);

  function toggleUser(id, enabled) {
    setChanges(previous => {
      const next = { ...previous };
      if (assigned.has(id) === enabled) delete next[id];
      else next[id] = enabled;
      return next;
    });
    setAccessNotice('');
    setAccessError('');
  }

  async function saveAccess() {
    if (!context?.provider || !pending.length) return;
    const controller = start('access');
    if (!controller) return;
    setAccessError('');
    setAccessNotice('');
    const confirmed = [];
    let error;
    try {
      for (const [id, enabled] of pending) {
        if (controller.signal.aborted) return;
        try {
          const saved = await setCompanyAiUserAccess(companyId, id, enabled, controller.signal);
          if (saved !== enabled) throw Error('Tjeneren bekreftet ikke endringen.');
          confirmed.push([id, saved]);
        } catch (err) {
          error = err;
          break;
        }
      }
      if (controller.signal.aborted) return;
      setContext(current => {
        const next = new Set(current.assigned_user_ids || []);
        for (const [id, enabled] of confirmed) {
          if (enabled) next.add(id);
          else next.delete(id);
        }
        return { ...current, assigned_user_ids: [...next] };
      });
      setChanges(previous => {
        const next = { ...previous };
        for (const [id] of confirmed) delete next[id];
        return next;
      });
      if (confirmed.length) setAccessNotice(confirmed.length === 1
        ? 'AI-tilgangen er lagret for 1 bruker.'
        : `AI-tilgangene er lagret for ${confirmed.length} brukere.`);
      if (error) setAccessError(`${error.message} Ubekreftede valg er beholdt.`);
    } finally {
      finish(controller);
    }
  }

  const maskTextInput = typeof CSS !== 'undefined' && CSS.supports('-webkit-text-security', 'disc');

  return <div className="company-ai-settings">
    <p>Firmaadmin kobler til én API-konto for firmaet. Ansatte får tilgang via ProffDok. API-forbruk håndteres hos leverandøren, separat fra ChatGPT- eller Claude-abonnementet.</p>
    {connectionError && <p role="alert">{connectionError}</p>}
    {context && <>
      <section className="company-ai-settings-section" aria-label="Firmaets AI-konto">
        <h3>Firmaets AI-konto</h3>
        <p><strong>{context.provider ? `Koblet til ${providers[context.provider]?.name}` : 'Ingen AI-konto er koblet til'}</strong></p>
        {connectionNotice && <p role="status">{connectionNotice}</p>}
        {(!context.provider || editConnection) && <>
          <label>AI-leverandør
            <select value={provider} onChange={event => { setProvider(event.target.value); setKey(''); }} disabled={Boolean(busy)}>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic (Claude)</option>
            </select>
          </label>
          <ol className="company-ai-setup-steps">
            <li>Logg inn på firmaets konto og kontroller <a href={providers[provider].billing} target="_blank" rel="noopener noreferrer">API-fakturering hos {providers[provider].name}</a>.</li>
            <li>
              <a href={providers[provider].keys} target="_blank" rel="noopener noreferrer">Åpne API-nøkler hos {providers[provider].name} (ny fane)</a>.
              {' '}Velg firmaets {providers[provider].scope} og trykk <strong>{providers[provider].create}</strong>.
            </li>
            <li>Kopier hele den hemmelige nøkkelen når den vises. Lim den inn i feltet under og velg <strong>{context.provider ? 'Oppdater tilkobling' : helpLabels.connect}</strong>.</li>
          </ol>
          {provider === 'openai' && <p>OpenAI-nøkkelen starter med <code>sk-</code>. Bruk hele nøkkelen fra opprettelsen. Tracking ID identifiserer bare nøkkelen i listen.</p>}
          <label>{context.provider ? 'Ny API-nøkkel' : 'Firmaets API-nøkkel'}
            <input type={maskTextInput ? 'text' : 'password'} className="company-ai-key" value={key}
              onChange={event => setKey(event.target.value)} autoComplete="off" autoCapitalize="none"
              spellCheck={false} maxLength={300} disabled={Boolean(busy)} />
          </label>
        </>}
        <div className="company-ai-actions">
          {context.provider && !editConnection
            ? <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => setEditConnection(true)}>{helpLabels.rotateAiKey}</button>
            : <button type="button" disabled={Boolean(busy) || key.trim().length < 16} onClick={() => changeConnection('save')}>
              {busy === 'connection' ? 'Lagrer …' : context.provider ? 'Oppdater tilkobling' : helpLabels.connect}
            </button>}
          {editConnection && <button type="button" className="secondary" disabled={Boolean(busy)}
            onClick={() => { setEditConnection(false); setKey(''); setProvider(context.provider); }}>Avbryt nøkkelbytte</button>}
          {context.provider && <button type="button" className="secondary" disabled={Boolean(busy)}
            onClick={() => changeConnection('disconnect')}>Koble fra</button>}
        </div>
      </section>
      <fieldset className="company-ai-settings-section" disabled={Boolean(busy) || !context.provider}>
        <legend>{helpLabels.assign}</legend>
        <p>Velg ansatte og trykk <strong>{helpLabels.saveAiAccess}</strong>. Velg også deg selv hvis du skal bruke AI.</p>
        <p>{assigned.size} med lagret tilgang{pending.length > 0 && ` · ${pending.length} ulagrede endringer`}</p>
        <label>Søk etter bruker
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Navn eller e-post" />
        </label>
        {shown.length === 0 && <p>Ingen brukere i dette utvalget.</p>}
        <div className="company-ai-members">{shown.map(user => <label className="company-ai-member" key={user.id}>
          <input type="checkbox" checked={changes[user.id] ?? assigned.has(user.id)}
            onChange={event => toggleUser(user.id, event.target.checked)} />
          <span>{user.name ? `${user.name} (${user.email})` : user.email}{user.id === userId ? ' (deg)' : ''}</span>
        </label>)}</div>
        <button type="button" disabled={!pending.length || Boolean(busy)} onClick={saveAccess}>
          {busy === 'access' ? 'Lagrer brukertilgang …' : helpLabels.saveAiAccess}
        </button>
        {accessNotice && <p role="status">{accessNotice}</p>}
        {accessError && <p role="alert">{accessError}</p>}
        <p>Etter lagring kan de valgte brukerne åpne <strong>Hjelp → {helpLabels.ask}</strong> i dette firmaet. Prøv et kort spørsmål for å kontrollere tilkoblingen.</p>
      </fieldset>
    </>}
  </div>;
}
