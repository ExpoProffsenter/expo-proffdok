import { helpLabels } from '../../../supabase/functions/_shared/product-help.mjs';
import React, { useEffect, useState } from 'react';
import { companyAiAction, getCompanyAiContext, setCompanyAiUserAccess } from './companyAiClient.js';
import './companyAi.css';

const providerName = { openai: 'OpenAI', anthropic: 'Anthropic (Claude)' };

export default function CompanyAiSettings({ companyId, userId, users = [] }) {
  const [context, setContext] = useState(null);
  const [provider, setProvider] = useState('openai');
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getCompanyAiContext(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result?.company_id !== companyId || result.user_id !== userId || !result.can_manage) {
        setError('Firmaadmin i aktivt firma kan administrere AI-integrasjonen.');
        return;
      }
      setContext(result);
      if (result.provider) setProvider(result.provider);
    }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [companyId, userId]);

  async function change(action) {
    if (busy || !context?.can_manage || context.company_id !== companyId) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const result = await companyAiAction({
        action, companyId, ...(action === 'save' ? { provider, key } : {}),
      });
      setContext({ ...context, provider: result.provider });
      setStatus(result.provider ? 'AI er aktivert for firmaet.' : 'AI er frakoblet for firmaet.');
    } catch (err) {
      setError(err.message);
    } finally {
      setKey('');
      setBusy(false);
    }
  }

  async function assign(target, enabled) {
    if (busy || !context?.can_manage || context.company_id !== companyId) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const granted = await setCompanyAiUserAccess(companyId, target, enabled);
      setContext(current => ({ ...current, assigned_user_ids: granted
        ? [...new Set([...(current.assigned_user_ids || []), target])]
        : (current.assigned_user_ids || []).filter(id => id !== target) }));
      setStatus(granted ? 'AI-tilgang er gitt.' : 'AI-tilgang er fjernet.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const assigned = context?.assigned_user_ids || [];
  const eligible = users.filter(user => (user.approved && !user.deactivated) || assigned.includes(user.id));

  return <div className="company-ai-settings">
    <p>Bruk en API-nøkkel fra firmaets egen leverandørkonto. AI-leverandøren fakturerer firmaet direkte.</p>
    {error && <p role="alert">{error}</p>}
    {status && <p role="status">{status}</p>}
    {context && <form onSubmit={event => { event.preventDefault(); change('save'); }}>
      <p>{context.provider ? `Koblet til ${providerName[context.provider]}.` : 'Ingen AI-leverandør er tilkoblet.'}</p>
      <label>AI-leverandør
        <select value={provider} onChange={event => { setProvider(event.target.value); setKey(''); }} disabled={busy}>
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (Claude)</option>
        </select>
      </label>
      <label>{context.provider ? 'Ny API-nøkkel' : 'Firmaets API-nøkkel'}
        <input type="password" value={key} onChange={event => setKey(event.target.value)}
          autoComplete="new-password" minLength={16} maxLength={300} required disabled={busy} />
      </label>
      <div className="company-ai-actions">
        <button type="submit" disabled={busy || key.trim().length < 16}>{context.provider ? 'Oppdater tilkobling' : helpLabels.connect}</button>
        {context.provider && <button type="button" className="secondary" disabled={busy} onClick={() => change('disconnect')}>Koble fra</button>}
      </div>
    </form>}
    {context && <fieldset disabled={busy}>
      <legend>{helpLabels.assign}</legend>
      <p>Velg hvem som får bruke firmaets AI-konto. Kryss også av for deg selv hvis du vil bruke den.</p>
      {eligible.map(user => <label className="company-ai-member" key={user.id}>
        <input type="checkbox" checked={assigned.includes(user.id)}
          onChange={event => assign(user.id, event.target.checked)} />
        {user.name ? `${user.name} (${user.email})` : user.email}
      </label>)}
    </fieldset>}
  </div>;
}
