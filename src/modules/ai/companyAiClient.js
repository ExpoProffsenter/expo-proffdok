import { getAppSupabaseClient } from '../access/appSupabaseClientRegistry.js';
import { activeSupportSessionId } from '../access/appSupportBrowser.mjs';

function clientForAi() {
  const client = getAppSupabaseClient();
  if (!client || activeSupportSessionId()) throw Error('AI er utilgjengelig i denne arbeidsøkten.');
  return client;
}

export async function getCompanyAiContext(signal) {
  const { data, error } = await clientForAi().rpc('company_ai_context').abortSignal(signal);
  if (error) throw Error('Kunne ikke hente firmaets AI-integrasjon.');
  return data;
}

export async function setCompanyAiUserAccess(companyId, userId, enabled, signal) {
  const request = clientForAi().rpc('company_ai_set_user_access', {
    p_company: companyId, p_user: userId, p_enabled: enabled,
  });
  const { data, error } = await (signal ? request.abortSignal(signal) : request);
  if (error) throw Error('Kunne ikke endre AI-tilgangen. Kontroller aktivt firma og brukerens status.');
  return data;
}

export async function companyAiAction(body, signal) {
  const { data, error } = await clientForAi().functions.invoke('company-ai', { body, signal });
  if (error) {
    const response = await error.context?.json?.().catch(() => null);
    throw Error(response?.error || 'AI-integrasjonen kunne ikke svare. Prøv igjen.');
  }
  return data;
}
