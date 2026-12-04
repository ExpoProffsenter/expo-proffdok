import { productGuide, workspaceLabels } from './company-ai-guide.mjs';

const providers = {
  openai: { endpoint: 'https://api.openai.com/v1/responses', model: 'gpt-4.1-mini' },
  anthropic: { endpoint: 'https://api.anthropic.com/v1/messages', model: 'claude-haiku-4-5-20251001' },
};
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const system = `Du er hjelpen i Expo ProffDok. Svar kort på norsk med konkrete steg fra produktveiledningen. Oppgi hva brukeren kan kontrollere i appen. Du mottar bare skjermområde og brukerens spørsmål. Du kan ikke lese prosjektet, vite lagret status eller utføre handlinger. Skill mellom det brukeren forteller og det veiledningen bekrefter. Ikke be om personopplysninger, nøkler eller passord. Ikke dikt opp knapper, priser eller rettigheter. Hvis produktveiledningen ikke dekker spørsmålet, si fra og vis til Hjelp eller Support. Bruk ren tekst.\n\n${productGuide}`;

async function askProvider(fetcher, provider, key, workspace, question) {
  if (!Object.hasOwn(providers, provider)) throw Error('Invalid provider');
  const { endpoint, model } = providers[provider];
  const prompt = JSON.stringify({
    skjermområde: Object.hasOwn(workspaceLabels, workspace) ? workspaceLabels[workspace] : 'Expo ProffDok',
    spørsmål: question,
  });
  const openai = provider === 'openai';
  const headers = openai ? { Authorization: `Bearer ${key}` } : { 'x-api-key': key, 'anthropic-version': '2023-06-01' };
  const body = openai
    ? { model, instructions: system, input: prompt, store: false, max_output_tokens: 600 }
    : { model, system, messages: [{ role: 'user', content: prompt }], max_tokens: 600 };
  const result = await fetcher(endpoint, {
    method: 'POST', redirect: 'error', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(18000),
  });
  if (!result.ok) throw Error('Provider rejected request');
  const data = await result.json();
  const blocks = openai
    ? (data.output || []).filter(item => item.type === 'message').flatMap(item => item.content || [])
    : data.content || [];
  const answer = blocks.filter(item => item.type === (openai ? 'output_text' : 'text'))
    .map(item => typeof item.text === 'string' ? item.text : '').join('\n').trim().slice(0, 4600);
  if (!answer) throw Error('Empty provider answer');
  return answer;
}

export async function handleCompanyAi(request, { userClient, adminClient, fetch: fetcher }) {
  const origin = request.headers.get('Origin') || '';
  const allowed = !origin || /^https:\/\/(?:www\.)?expo-proffdok\.app$/.test(origin)
    || /^https:\/\/expo-proffdok-[a-z0-9-]+-ringside\.vercel\.app$/.test(origin);
  const headers = {
    'Access-Control-Allow-Origin': allowed ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store', Vary: 'Origin',
  };
  const reply = (body, status=200) => Response.json(body, { status, headers });
  if (!allowed) return reply({ error: 'Ugyldig opprinnelse.' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return reply({ error: 'Metoden støttes ikke.' }, 405);
  try {
    const authorization = request.headers.get('Authorization') || '';
    if (!/^Bearer \S+$/.test(authorization)) return reply({ error: 'Logg inn for å fortsette.' }, 401);
    const user = userClient(authorization);
    const auth = await user.auth.getUser();
    const userId = auth.data?.user?.id;
    if (auth.error || !userId) return reply({ error: 'Logg inn for å fortsette.' }, 401);
    const raw = await request.text();
    if (raw.length > 8000) return reply({ error: 'Forespørselen er for stor.' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return reply({ error: 'Ugyldig forespørsel.' }, 400); }
    const { action, companyId, provider, workspace } = body || {};
    if (!uuid.test(companyId || '') || !['save','disconnect','ask'].includes(action)) {
      return reply({ error: 'Velg et aktivt firma.' }, 400);
    }
    const canUse = async (manage = false) => {
      const { data, error } = await user.rpc('company_ai_context');
      return !error && data?.user_id === userId && data?.company_id === companyId
        && (manage ? data.can_manage === true : Boolean(data.provider));
    };
    const setting = action !== 'ask';
    if (!await canUse(setting)) return reply({ error: 'AI-tilgangen er endret eller ikke aktivert for firmaet.' }, 403);
    const key = typeof body.key === 'string' ? body.key.trim() : '';
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (action === 'save' && (!Object.hasOwn(providers, provider) || !/^[!-~]{16,300}$/.test(key))) {
      return reply({ error: 'Velg leverandør og legg inn en gyldig API-nøkkel.' }, 400);
    }
    if (!setting && (!question || question.length > 1000)) {
      return reply({ error: 'Skriv et spørsmål på opptil 1000 tegn.' }, 400);
    }
    const { data, error } = await adminClient().rpc('company_ai_server', {
      p_action: setting ? action : 'reserve', p_company: companyId, p_user: userId,
      ...(action === 'save' ? { p_provider: provider, p_key: key } : {}),
    });
    if (error) return reply({ error: 'AI-tilgangen kunne ikke behandles. Prøv igjen.' }, error.code === '42501' ? 403 : 503);
    if (setting) return reply({ provider: data?.provider ?? null });
    if (data?.state === 'limit') return reply({ error: 'Firmaets dagsgrense for AI-hjelp er nådd.' }, 429);
    if (data?.state !== 'ready' || !data.key || !await canUse()) {
      return reply({ error: 'AI er ikke lenger tilgjengelig for aktivt firma.' }, 403);
    }
    let answer;
    try {
      answer = await askProvider(fetcher, data.provider, data.key, workspace, question);
    } catch {
      return reply({ error: 'AI-leverandøren kunne ikke svare. Firmaadmin kan kontrollere nøkkel, modelltilgang og forbruk.' }, 502);
    }
    if (!await canUse()) return reply({ error: 'Firma eller tilgang er endret. Åpne Hjelp igjen.' }, 403);
    return reply({ answer });
  } catch {
    return reply({ error: 'AI-hjelp er midlertidig utilgjengelig.' }, 503);
  }
}
