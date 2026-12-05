import { appendAiProgressOperations } from '../src/modules/kshms/kshmsProgressAi.mjs';
import { applyKshmsAiDraft } from '../src/modules/kshms/kshmsAiDraft.mjs';
import { newExecution, newPoint } from '../src/modules/kshms/kshmsExecutions.mjs';
import { offerAiLineFields } from '../src/modules/sales/utils/offerAiLineFields.mjs';
import { parseOfferConversation } from '../supabase/functions/_shared/company-ai-template.mjs';
import assert from 'node:assert/strict';
import { handleCompanyAi } from '../supabase/functions/_shared/company-ai.mjs';
import { appendWorkspaceHelp } from '../src/modules/help/workspaceHelp.mjs';
import { assistedOrderHelp, boligHelpLabels, helpLabels, kshmsToolsHelp, sharedHelpTopics } from '../supabase/functions/_shared/product-help.mjs';
import { getProductGuide, workspaceLabels } from '../supabase/functions/_shared/company-ai-guide.mjs';
import { createGlobalAppTabs, createProjectWorkspaceTabs } from '../src/modules/project/projectNavigationTabs.mjs';
import { kshmsNavigationGroups } from '../src/modules/kshms/kshmsNavigation.mjs';

const company = '10000000-0000-0000-0000-000000000000';
const otherCompany = '20000000-0000-0000-0000-000000000000';
const user = '30000000-0000-0000-0000-000000000000';
const key = 'synthetic-company-key';
const defaultContext = { company_id: company, user_id: user, provider: 'openai', can_manage: false, can_use: true };

async function call(options = {}) {
  const provider = options.provider ?? 'openai';
  const contexts = [...(options.contexts ?? [defaultContext])];
  const dbCalls = [];
  const salesReads = [];
  const rpcCalls = [];
  const source = { status: 'Befaring', updated_at: '2026-12-04T12:00:00Z',
    inspectionNote: 'Eksisterende bad skal bygges om.', email: 'private@example.invalid' };
  const providerCalls = [];
  const request = new Request('https://sandbox.example/company-ai', {
    method: 'POST',
    headers: options.headers ?? { Authorization: 'Bearer test' },
    body: JSON.stringify({
      action: 'ask', companyId: company, workspace: 'hr', question: 'Hvordan bruker jeg HR?', ...options.body,
    }),
  });
  const response = await handleCompanyAi(request, {
    userClient: () => ({
      from: table => {
        assert.equal(table, 'sales_requests');
        const filters = {};
        return {
          select(columns) { assert(!columns.includes('email')); return this; },
          eq(field, value) { filters[field] = value; return this; },
          maybeSingle() { salesReads.push(filters); return { data: options.noSource ? null : source }; },
        };
      },
      auth: { getUser: async () => options.authError ? { error: true } : { data: { user: { id: user } } } },
      rpc: async (name, args) => {
        rpcCalls.push([name, args]);
        if (name === 'company_ai_context') return { data: contexts.length > 1 ? contexts.shift() : contexts[0] };
        return { data: options.helpContexts?.[name] ?? null };
      },
    }),
    adminClient: () => ({ rpc: async (name, requestBody) => {
      dbCalls.push([name, requestBody]);
      return options.db ?? { data: { state: 'ready', provider, key } };
    } }),
    fetch: async (url, init) => {
      providerCalls.push({ url, ...init, body: JSON.parse(init.body) });
      if (options.providerError) return Response.json({ message: key }, { status: options.providerError });
      return Response.json(provider === 'openai'
        ? { output: [{ type: 'message', content: [{ type: 'output_text', text: options.providerAnswer ?? 'Åpne HR.' }] }] }
        : { content: [{ type: 'text', text: options.providerAnswer ?? 'Åpne HR.' }] });
    },
  });
  const json = await response.json();
  assert(!JSON.stringify(json).includes(key));
  return { status: response.status, json, dbCalls, providerCalls, salesReads, rpcCalls };
}

for (const options of [
  { headers: {}, status: 401 },
  { authError: true, status: 401 },
  { headers: { Origin: 'https://wrong.example' }, status: 403 },
  { body: { companyId: otherCompany }, status: 403 },
  { contexts: [null], status: 403 },
  { contexts: [{ ...defaultContext, provider: null, can_use: false }], status: 403 },
  { contexts: [{ ...defaultContext, can_use: false, can_manage: true }], status: 403 },
  { body: { action: 'draft_offer', requestRef: 'SAK-1' }, status: 403 },
  { body: { action: 'save', provider: 'openai', key }, status: 403 },
  { body: { action: 'disconnect' }, status: 403 },
  { body: { question: 'x'.repeat(1001) }, status: 400 },
]) {
  const result = await call(options);
  assert.equal(result.status, options.status);
  assert.equal(result.dbCalls.length, 0);
  assert.equal(result.providerCalls.length, 0);
}

const configured = { ...defaultContext, can_manage: true };
for (const action of ['save', 'disconnect']) {
  const result = await call({ body: { action, provider: 'openai', key }, contexts: [configured],
    db: { data: { provider: action === 'save' ? 'openai' : null } } });
  assert.equal(result.status, 200);
  assert.equal(result.dbCalls[0][1].p_action, action);
  assert.equal(result.providerCalls.length, 0);
}

for (const provider of ['openai', 'anthropic']) {
  const result = await call({ provider, contexts: [{ ...defaultContext, provider }] });
  assert.deepEqual(result.json, { answer: 'Åpne HR.' });
  assert.equal(result.dbCalls[0][1].p_action, 'reserve');
  assert.equal(result.dbCalls[0][1].p_company, company);
  assert.equal(result.providerCalls.length, 1);
  const [out] = result.providerCalls;
  assert.equal(out.redirect, 'error');
  const sent = JSON.stringify(out.body);
  for (const privateValue of [company, user, key]) assert(!sent.includes(privateValue));
  if (provider === 'openai') {
    assert.equal(out.url, 'https://api.openai.com/v1/responses');
    assert.equal(out.headers.Authorization, 'Bearer ' + key);
    assert.equal(out.body.store, false);
    assert.equal(JSON.parse(out.body.input).skjermområde, 'HR');
  } else {
    assert.equal(out.url, 'https://api.anthropic.com/v1/messages');
    assert.equal(out.headers['x-api-key'], key);
    assert.equal(JSON.parse(out.body.messages[0].content).skjermområde, 'HR');
  }
}

const limited = await call({ db: { data: { state: 'limit' } } });
assert.equal(limited.status, 429);
assert.equal(limited.providerCalls.length, 0);
const removed = await call({ db: { data: { state: 'disabled' } } });
assert.equal(removed.status, 403);
assert.equal(removed.providerCalls.length, 0);
const switched = await call({ contexts: [defaultContext, { ...defaultContext, company_id: otherCompany }] });
assert.equal(switched.status, 403);
assert.equal(switched.providerCalls.length, 0);
const lateSwitch = await call({ contexts: [defaultContext, defaultContext, { ...defaultContext, company_id: otherCompany }] });
assert.equal(lateSwitch.status, 403);
assert.equal(lateSwitch.json.answer, undefined);
for (const [status, text] of [
  [401, /avviste API-nøkkelen/], [403, /tilgang til denne AI-modellen/],
  [404, /AI-modellen er utilgjengelig/], [429, /API-fakturering/], [503, /brukbart svar/],
]) {
  const failed = await call({ providerError: status });
  assert.equal(failed.status, 502);
  assert.equal(failed.providerCalls.length, 1);
  assert.match(failed.json.error, text);
}

const drafter = { ...defaultContext, can_draft_offer: true };
const draftBody = { action: 'draft_offer', requestRef: 'SAK-1', question: 'Foreslå innledning.' };
const draft = await call({ body: draftBody, contexts: [drafter] });
assert.equal(draft.status, 200);
assert.equal(draft.json.revision, '2026-12-04T12:00:00Z');
assert.deepEqual(draft.salesReads, [{ company_id: company, request_ref: 'SAK-1' }]);
const draftInput = draft.providerCalls[0].body.input;
assert(draftInput.includes('Eksisterende bad'));
for (const privateValue of [company, user, 'SAK-1', 'private@example.invalid']) assert(!draftInput.includes(privateValue));
const deniedDraft = await call({ body: draftBody, contexts: [drafter], noSource: true });
assert.equal(deniedDraft.status, 403);
assert.equal(deniedDraft.dbCalls.length, 0);
assert.equal(deniedDraft.providerCalls.length, 0);

for (const [revision, status] of [[draft.json.revision, 200], ['stale', 409]]) {
  const check = await call({ body: { ...draftBody, action: 'check_offer_draft', revision }, contexts: [drafter] });
  assert.equal(check.status, status);
  assert.equal(check.dbCalls.length, 0);
  assert.equal(check.providerCalls.length, 0);
}
const revoked = await call({ body: draftBody, contexts: [drafter, drafter, drafter, { ...drafter, can_draft_offer: false }] });
assert.equal(revoked.status, 403);
assert.equal(revoked.json.answer, undefined);

const templatePayload = {
  title: 'Varmepumpe med montasje', intro: 'Leveranse av varmepumpe',
  lines: ['Innemontert varmepumpe med utedel'], options: [{ title: 'Service', description: 'Årlig service', price: 1000 }],
  included: 'Montasje', excluded: 'Elektriker', reservations: 'Kontroller plassering.', customer: 'Skal utelates',
};
const documentBody = {
  action: 'draft_offer_template',
  question: 'Lag en mal der service er et tilvalg.',
  documentText: 'Cordel. Tilbud på varmepumpe med montasje. Tilvalg årlig service. Elektriker kommer i tillegg.',
};
for (const provider of ['openai', 'anthropic']) {
  const imported = await call({ body: documentBody, provider, contexts: [{ ...drafter, provider }],
    providerAnswer: JSON.stringify(templatePayload) });
  assert.equal(imported.status, 200);
  assert.equal(imported.json.template.title, templatePayload.title);
  assert.deepEqual(imported.json.template.options, [{ title: 'Service', description: 'Årlig service' }]);
  assert(!Object.hasOwn(imported.json.template, 'customer'));
  assert.equal(imported.salesReads.length, 0);
  assert.equal(imported.providerCalls.length, 1);
  const sent = imported.providerCalls[0].body;
  assert(JSON.stringify(sent).includes(documentBody.documentText));
  assert(JSON.stringify(sent).includes(documentBody.question));
  assert(!JSON.stringify(sent).includes(company));
}
for (const [extra, status] of [
  [{ contexts: [defaultContext] }, 403],
  [{ contexts: [drafter], body: { documentText: 'x'.repeat(18001) } }, 400],
  [{ contexts: [drafter], body: { question: '' } }, 400],
]) {
  const denied = await call({ ...extra, body: { ...documentBody, ...extra.body } });
  assert.equal(denied.status, status);
  assert.equal(denied.providerCalls.length, 0);
}
const invalidTemplate = await call({ body: documentBody, contexts: [drafter], providerAnswer: 'No valid object' });
assert.equal(invalidTemplate.status, 502);
assert.equal(invalidTemplate.json.template, undefined);

const offerBody = { action: 'draft_offer_conversation', workspace: 'sales', openOfferDraft: true,
  question: 'Lag et tilbud for utskifting av en sirkulasjonspumpe.' };
for (const provider of ['openai', 'anthropic']) {
  const context = { ...drafter, provider };
  const questions = ['Skal vi levere pumpen, eller leverer kunden den?', 'Skal elektriker inngå?'];
  const clarified = await call({ provider, contexts: [context], body: offerBody,
    providerAnswer: JSON.stringify({ kind: 'questions', questions }) });
  assert.equal(clarified.status, 200);
  assert.deepEqual(clarified.json, { questions });
  const answer = 'Vi leverer pumpen, varenummer P0198, 1 500 kr inkl. mva. Elektriker inngår ikke.';
  const offer = await call({ provider, contexts: [context],
    body: { ...offerBody, question: answer, history: [{ question: offerBody.question, answer: questions.join('\n') }] },
    providerAnswer: JSON.stringify({ kind: 'proposal', proposal: {
      title: 'Utskifting av sirkulasjonspumpe',
      lines: [{ description: 'Levere ny sirkulasjonspumpe', skuSource: 'varenummer P0198', priceSource: '1 500 kr inkl. mva.' },
        { description: 'Demontere og erstatte eksisterende sirkulasjonspumpe', skuSource: 'varenummer P019', priceSource: '500 kr inkl. mva.' }],
      excluded: 'Elektrikerarbeid',
      reservations: 'Uforutsette arbeider faktureres separat.',
    } }) });
  assert.equal(offer.status, 200);
  assert.equal(offer.json.template.lines.length, 2);
  assert.equal(offer.json.template.excluded, 'Elektrikerarbeid');
  assert.equal(offer.json.template.reservations, '');
  assert.deepEqual(offer.json.template.lineDetails, [
    { sku: 'P0198', price: { amount: 1500, includesVat: true } },
    { sku: '', price: null },
  ]);
  assert.deepEqual(offerAiLineFields(offer.json.template.lineDetails[0], true),
    { supplierProductNumber: 'P0198', storeUnitPriceInclVat: '1500', amount: '1200' });
  assert.deepEqual(offerAiLineFields(offer.json.template.lineDetails[0], false),
    { internalProductNumber: 'P0198', amount: '1200' });
  assert.deepEqual(offerAiLineFields(offer.json.template.lineDetails[1], true), {});
  const request = offer.providerCalls[0].body;
  const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
  assert.equal(input.spørsmål, answer);
  assert.equal(input.tidligere_samtale[0].question, offerBody.question);
  assert(!Object.hasOwn(input, 'befaring') && !Object.hasOwn(input, 'dokument'));
  assert.deepEqual(offer.salesReads, []);
  const revoked = await call({ provider, contexts: [context, context, defaultContext], body: offerBody,
    providerAnswer: JSON.stringify({ kind: 'questions', questions }) });
  assert.equal(revoked.status, 403);
  assert.equal(revoked.json.template, undefined);
}
for (const [body, contexts, status] of [
  [{ ...offerBody, openOfferDraft: false }, [drafter], 400],
  [{ ...offerBody, workspace: 'hr' }, [drafter], 400],
  [offerBody, [defaultContext], 403],
]) {
  const denied = await call({ body, contexts });
  assert.equal(denied.status, status);
  assert.equal(denied.providerCalls.length, 0);
}
const inlineSku = parseOfferConversation(JSON.stringify({ kind: 'proposal', proposal: {
  title: 'Test', lines: [{ description: 'Levering med varenummer QA-0198.' },
    { description: 'Montering med varenummer QA-019.' },
    { description: 'Ekstra vare', skuSource: 'QA-0198' },
    { description: 'Vare uten bekreftelse', skuSource: 'AB321' }],
} }), ['Bruk varenummer QA-0198. Modell AB321.']).template;
assert.deepEqual(inlineSku.lines, ['Levering.', 'Montering med varenummer QA-019.', 'Ekstra vare', 'Vare uten bekreftelse']);
assert.deepEqual(inlineSku.lineDetails.map(line => line.sku), ['QA-0198', '', 'QA-0198', '']);
const invalidOffer = await call({ body: offerBody, contexts: [drafter], providerAnswer: '{"kind":"proposal","proposal":{"title":"Utkast"}}' });
assert.equal(invalidOffer.status, 502);

const allScopes = Object.fromEntries(sharedHelpTopics.map(topic => [topic.access, true]));
const expectedSteps = key => sharedHelpTopics.find(topic => topic.key === key).steps;
for (const [question, topicKey] of [
  ['Hvordan lager jeg en sjekklistemal for trykkprøving?', 'kshms-checklist-subforms'],
  ['Hvor aktiverer jeg timeføring i HR?', 'hr-time-registration'],
  ['Hvordan gjenoppretter jeg et tilvalg i Boligprosjekter?', 'bolig'],
  ['Hvordan lager jeg en ny fremdriftsplan på prosjektet?', 'project-progress'],
]) {
  const guide = getProductGuide({ workspace: 'sales', question, access: allScopes });
  assert(guide.veiledning.some(item => JSON.stringify(item.steps) === JSON.stringify(expectedSteps(topicKey))));
  const manual = appendWorkspaceHelp([{ key: topicKey, workflow: ['Detaljtekst'] }])[0];
  assert.deepEqual(manual.workflow.slice(0, expectedSteps(topicKey).length), expectedSteps(topicKey));
  assert.equal(manual.workflow.at(-1), 'Detaljtekst');
}

const ks = kshmsToolsHelp;
const ksScope = { all: true, kshms: true, kshmsProject: true, projects: true };
const ksQuestion = 'Hvor åpner jeg en ny sikker jobb-analyse i KS/HMS?';
for (const [workspace, question, key, button] of [
  [ks.workspace, ksQuestion, 'kshms-sja', ks.newSja],
  ['kshms', 'Hvordan starter jeg en SJA?', 'kshms-sja', ks.sjaOverview],
  ['avvik', 'Hvordan oppretter jeg en SJA fra prosjektet?', 'kshms-project-documents', 'Opprett SJA'],
  [ks.workspace, 'Hvordan lager jeg en ny vernerunde?', 'kshms-rounds', ks.newRound],
  [ks.workspace, 'Hvor gjør jeg en risikovurdering 5x5?', 'kshms-risk', ks.newRisk],
  [ks.workspace, 'Hvor melder jeg en nestenulykke?', 'kshms-deviations', ks.newRuh],
  [ks.workspace, 'Hvordan lager jeg en selvstendig fremdriftsplan?', 'kshms-progress', ks.newPlan],
]) {
  const guide = getProductGuide({ workspace, question, access: ksScope });
  assert.deepEqual(guide.veiledning[0].steps, expectedSteps(key), question);
  assert(guide.veiledning[0].steps.some(step => step.includes(button)), question);
}
const findSja = options => getProductGuide({ workspace: ks.workspace, question: ksQuestion, ...options }).veiledning;
assert(!findSja({ access: { all: true, projects: true } }).flatMap(topic => topic.steps).join(' ').includes(ks.newSja));
assert(!findSja({ access: { all: true, kshms: true } }).flatMap(topic => topic.steps).join(' ').includes('Opprett SJA'));
assert.deepEqual(getProductGuide({ workspace: 'hjelp', question: 'Hvordan søker jeg etter et prosjekt med historikkseksjon?', access: ksScope })
  .veiledning.map(topic => topic.title), ['Hjelp og Support']);

for (const provider of ['openai', 'anthropic']) {
  const result = await call({ provider, body: { workspace: ks.workspace, question: ksQuestion, visibleButtons: ['Falsk knapp'] },
    helpContexts: {
      get_kshms_context: { company_id: company, user_id: user, enabled: true },
      get_my_module_access: { module_keys: ['projects'] },
    } });
  assert.equal(result.status, 200);
  const request = result.providerCalls[0].body;
  const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
  assert.equal(input.skjermområde, ks.label);
  assert.deepEqual(input.produkt.veiledning[0].steps, expectedSteps('kshms-sja'));
  assert(!JSON.stringify(input).includes('Falsk knapp'));
  assert((request.instructions ?? request.system).includes('Gi først den dokumenterte veien fra skjermområdet'));
}

for (const provider of ['openai', 'anthropic']) {
  const body = { workspace: assistedOrderHelp.workspace, question: 'Hvordan går jeg videre til bestillingshjelpen fra boligvelgeren?', openOfferDraft: true };
  const shopHelp = await call({ provider, body, contexts: [{ ...defaultContext, can_draft_offer: true }] });
  assert.equal(shopHelp.status, 200);
  const request = shopHelp.providerCalls[0].body;
  const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
  assert.equal(input.skjermområde, assistedOrderHelp.label);
  assert.deepEqual(input.produkt, {
    veiledning: [{ title: assistedOrderHelp.label, steps: [assistedOrderHelp.entry, ...assistedOrderHelp.steps] }],
    handlinger: [],
  });
  assert(!JSON.stringify(input).includes(company));
  assert.deepEqual(shopHelp.salesReads, []);
  const denied = await call({ provider, body: { ...body, companyId: otherCompany } });
  assert.equal(denied.status, 403);
  assert.equal(denied.providerCalls.length, 0);
}

for (const [workspace, topic, button] of [
  ['bolig_structure', 'bolig-structure', boligHelpLabels.addBuilding],
  ['bolig_residents', 'bolig-residents', boligHelpLabels.previewResidents],
  ['bolig_catalog', 'bolig-catalog', boligHelpLabels.newBasePackage],
  ['bolig_package_choice', 'bolig-package-choice', boligHelpLabels.saveChoice],
]) {
  for (const provider of ['openai', 'anthropic']) {
    const result = await call({ provider, body: { workspace, question: 'Hva gjør jeg her?' },
      helpContexts: { bolig_workspace: { company_id: company, user_id: user, enabled: true } } });
    assert.equal(result.status, 200);
    const request = result.providerCalls[0].body;
    const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
    assert.equal(input.skjermområde, workspaceLabels[workspace]);
    assert.deepEqual(input.produkt.veiledning[0].steps, expectedSteps(topic));
    assert(input.produkt.veiledning[0].steps.some(step => step.includes(button)));
    assert.deepEqual(input.produkt.handlinger, []);
  }
  const deniedGuide = getProductGuide({ workspace, question: 'Hva gjør jeg her?', access: { all: true } });
  assert(!deniedGuide.veiledning.some(item => item.title === workspaceLabels[workspace]));
}

const office = { company_id: company, user_id: user };
const safeHelp = await call({
  contexts: [{ ...defaultContext, can_draft_offer: true }],
  body: { workspace: 'sales', question: 'Bruk en Cordel PDF som grunnlag til en tilbudsmal.', openOfferDraft: true },
  helpContexts: { get_my_module_access: { module_keys: ['sales'] } },
});
const liveContext = JSON.parse(safeHelp.providerCalls[0].body.input).produkt;
assert(liveContext.handlinger.some(action => action.current === 'Brukeren har en redigerbar tilbudskladd åpen.'));
assert(liveContext.veiledning.flatMap(item => item.steps).some(step => step.includes(helpLabels.saveTemplate)));
assert(!JSON.stringify(liveContext).includes(company));

for (const provider of ['openai', 'anthropic']) {
  const history = [
    { question: 'Gammelt spørsmål som faller utenfor', answer: 'Gammelt svar' },
    ...Array.from({ length: 3 }, (_, index) => ({ question: `Spørsmål ${index}`, answer: 'a'.repeat(2000) })),
    { question: 'Hvordan lager jeg en sjekklistemal for trykkprøving?', answer: 'Åpne Sjekklistemaler.', companyId: company },
  ];
  const followUp = await call({ provider, body: { workspace: 'hjelp', question: 'Hva gjør jeg etterpå?', history },
    helpContexts: { get_kshms_context: { company_id: company, user_id: user, enabled: true, manage: true } } });
  assert.equal(followUp.status, 200);
  const request = followUp.providerCalls[0].body;
  const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
  assert.equal(input.spørsmål, 'Hva gjør jeg etterpå?');
  assert.equal(input.tidligere_samtale.length, 4);
  assert.equal(input.tidligere_samtale[0].answer.length, 1600);
  assert.deepEqual(input.tidligere_samtale.at(-1), { question: history.at(-1).question, answer: 'Åpne Sjekklistemaler.' });
  assert(input.produkt.veiledning.some(topic => topic.title === 'Firmaets Sjekklistemaler'));
  assert(!JSON.stringify(input).includes(company));

  const revised = await call({ provider, contexts: [drafter],
    body: { ...documentBody, question: 'Kan du gjøre det til et tillegg?', history: [history.at(-1)] },
    providerAnswer: JSON.stringify(templatePayload) });
  assert.equal(revised.status, 200);
  const templateRequest = revised.providerCalls[0].body;
  const templateInput = JSON.parse(provider === 'openai' ? templateRequest.input : templateRequest.messages[0].content);
  assert.equal(templateInput.tidligere_samtale.length, 1);
  assert.equal(templateInput.dokument, documentBody.documentText);
}

for (const [workflow, rpc, role, draft] of [
  ['routine', 'get_kshms_context', 'manage', { title: 'Mottakskontroll', procedure: 'Kontroller antall og synlige skader.' }],
  ['checklist', 'get_kshms_context', 'manage', { title: 'Mottakskontroll', points: [{ title: 'Kontroller antall' }] }],
  ['sja', 'get_kshms_context', 'enabled', { title: 'SJA mottak', steps: [{ activity: 'Lossing', hazard: 'Fallende last', measures: 'Planlegg avsperring før lossing.' }] }],
  ['risk', 'get_kshms_context', 'enabled', { title: 'Vurdering av transport', risks: [{ hazard: 'Kryssende ferdsel', planned_measures: 'Avklar rute for gående.' }] }],
  ['round', 'get_kshms_context', 'enabled', { title: 'Vernerunde', points: [{ title: 'Adkomst', guidance: 'Kontroller at gangveien er fri.' }] }],
  ['deviation_intake', 'get_kshms_context', 'enabled', { title: 'Manglende merking', event: 'Adkomsten manglet merking.' }],
  ['deviation_follow_up', 'get_kshms_context', 'enabled', { follow_up: 'Avklar hvem som kontrollerer merkingen.' }],
  ['hr_template', 'get_hr_context', 'administer', { title: 'Kompetansesamtale', questions: [{ topic: 'Opplæring', prompt: 'Hva ønsker du å lære?' }] }],
]) {
  const scope = { company_id: company, user_id: user, enabled: true, manage: false, [role]: true };
  const body = { action: 'draft_workflow', workflow, question: 'Lag et faglig utkast.' };
  for (const provider of ['openai', 'anthropic']) {
    const generated = await call({ provider, body, helpContexts: { [rpc]: scope },
      providerAnswer: JSON.stringify({
        ...draft,
        ...Object.fromEntries(Object.entries(draft).filter(([, rows]) => Array.isArray(rows)).map(([key, rows]) => [
          key, rows.map(row => ({ ...row, signed: true, owner: 'Ukjent', status: 'ok', probability_after: 1, decision: 'accepted' })),
        ])),
        forgedCompanyId: otherCompany, published: true, responsible_id: user, due_on: '2026-12-31', immediate_action: 'Påstått utført', control_note: 'Påstått kontroll', answers: { forged: { status: 'ok' } }, participants: ['Ukjent'],
      }) });
    assert.equal(generated.status, 200);
    assert.deepEqual(generated.json.draft, draft);
    const request = generated.providerCalls[0].body;
    const input = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content);
    assert.equal(input.spørsmål, body.question);
    assert.equal(input.dokument, undefined);
    assert.equal(input.befaring, undefined);
    assert.equal(generated.salesReads.length, 0);
  }
  for (const override of [{ [role]: false }, { company_id: otherCompany }, { enabled: false }]) {
    const denied = await call({ body, helpContexts: { [rpc]: { ...scope, ...override } } });
    assert.equal(denied.status, 403);
    assert.equal(denied.providerCalls.length, 0);
    assert.equal(denied.dbCalls.length, 0);
  }
  const confirm = await call({ body: { ...body, action: 'check_workflow', question: '' }, helpContexts: { [rpc]: scope } });
  assert.deepEqual(confirm.json, { allowed: true });
  assert.equal(confirm.providerCalls.length, 0);
  assert.equal(confirm.dbCalls.length, 0);
  const revoked = await call({ body: { ...body, action: 'check_workflow', question: '' },
    helpContexts: { [rpc]: { ...scope, enabled: false } } });
  assert.equal(revoked.status, 403);
  assert.equal(revoked.dbCalls.length, 0);
}
{
  const week = '2026-11-30';
  const categoryId = '3d196cc7-906b-4dd2-aae2-718b73266ee2';
  for (const [workflow, kind, unit, valid, invalid] of [
    ['time_entry', 'work', 'hours', '7,5', '25'],
    ['expense_entry', 'expense', 'nok', '125,50', '-5'],
  ]) {
    const context = { company_id: company, user_id: user };
    const sheet = { user_id: user, revision: 3, state: 'draft', export_locked: false };
    const settings = { enabled: true, categories: [{ id: categoryId, kind, unit, active: true }] };
    const data = { context, employee: { user_id: user }, settings, sheet };
    const body = { action: 'draft_workflow', workflow, question: 'Skriv merknad og antall.', target: { week, categoryId, revision: 3 } };
    for (const provider of ['openai', 'anthropic']) {
      const result = await call({ provider, body, helpContexts: { time_sheet_get: data },
        providerAnswer: JSON.stringify({ quantity: valid, note: 'Faglig merknad', on: week, project_id: otherCompany, files: [user] }) });
      assert.equal(result.status, 200);
      assert.deepEqual(result.json.draft, { quantity: valid.replace(',', '.'), note: 'Faglig merknad' });
      assert(result.rpcCalls.some(([name, args]) => name === 'time_sheet_get' && args.p_week === week && !args.p_employee_id));
      const prompt = JSON.stringify(result.providerCalls[0].body);
      assert(!prompt.includes(categoryId) && !prompt.includes(week) && !prompt.includes(user));
    }
    const clipped = await call({ body, helpContexts: { time_sheet_get: data },
      providerAnswer: JSON.stringify({ quantity: invalid, note: 'Faglig merknad' }) });
    assert.deepEqual(clipped.json.draft, { note: 'Faglig merknad' });
    for (const override of [
      { employee: { user_id: otherCompany } }, { sheet: { ...sheet, state: 'approved' } },
      { sheet: { ...sheet, export_locked: true } }, { sheet: { ...sheet, revision: 4 } },
      { settings: { ...settings, categories: [{ ...settings.categories[0], kind: 'absence' }] } },
    ]) {
      const denied = await call({ body: { ...body, action: 'check_workflow' }, helpContexts: { time_sheet_get: { ...data, ...override } } });
      assert.equal(denied.status, 403);
      assert.equal(denied.dbCalls.length, 0);
    }
  }
  const body = { action: 'draft_workflow', workflow: 'supplier_order_note', question: 'Be om leveringsbekreftelse.' };
  const result = await call({ body, helpContexts: { supplier_order_context: { contacts: [{ email: 'private@example.invalid' }] } },
    providerAnswer: JSON.stringify({ message: 'Vennligst bekreft levering.', email: 'forged@example.invalid', items: [company] }) });
  assert.deepEqual(result.json.draft, { message: 'Vennligst bekreft levering.' });
  assert(!JSON.stringify(result.providerCalls[0].body).includes('private@example.invalid'));
  const denied = await call({ body: { ...body, action: 'check_workflow' } });
  assert.equal(denied.status, 403);
  assert.equal(denied.providerCalls.length, 0);
}
{
  const content = newExecution('round', user).content;
  const [blank] = content.points;
  const proposal = {
    title: 'Kontroll',
    responsible_id: otherCompany,
    points: [{ title: 'Nytt punkt', image_required: true }],
    answers: { [blank.id]: { status: 'ok' } },
  };
  const filled = applyKshmsAiDraft(content, proposal, 'round', newPoint);
  assert.equal(filled.points.length, 1);
  assert.equal(filled.points[0].id, blank.id);
  assert.equal(filled.points[0].image_required, false);
  assert.deepEqual(filled.answers, {});
  assert.equal(filled.responsible_id, user);

  const answered = { ...content, answers: { [blank.id]: { status: 'deviation', comment: 'Egen kommentar' } } };
  const appended = applyKshmsAiDraft(answered, proposal, 'round', newPoint);
  assert.deepEqual(appended.points[0], blank);
  assert.equal(appended.points.length, 2);
  assert.deepEqual(appended.answers, answered.answers);
  const full = { ...content, points: Array.from({ length: 100 }, newPoint) };
  assert.throws(() => applyKshmsAiDraft(full, proposal, 'round', newPoint), /ikke plass/);
  assert.equal(full.points.length, 100);
}

const planId = '40000000-0000-4000-8000-000000000000';
const planContext = { company_id: company, user_id: user, enabled: true, manage: true };
for (const [workflow, rpc, args, gate] of [
  ['progress_project', 'project_progress_editor', { p_project_id: planId }, { locked: false }],
  ['progress_company', 'kshms_progress_get', { p_company_id: company, p_id: planId }, { archived: false }],
]) {
  const record = { id: planId, company_id: company, revision: 7, ...gate, plan: { sensitive: 'Privat intern plan' } };
  const helpContexts = { project_progress_plan_write_allowed: true, [rpc]: { context: planContext, record } };
  const body = { action: 'draft_workflow', workflow, target: { id: planId, revision: 7 }, question: 'Foreslå arbeidsoperasjoner.' };
  for (const provider of ['openai', 'anthropic']) {
    const generated = await call({ provider, body, helpContexts, providerAnswer: JSON.stringify({
      activities: [{ title: 'Monter pakning', trade: 'Rørlegger', resource: 'Person', status: 'Ferdig', sessions: [{}] }],
    }) });
    assert.equal(generated.status, 200);
    assert.deepEqual(generated.json.draft, { activities: [{ title: 'Monter pakning', trade: 'Rørlegger' }] });
    assert(generated.rpcCalls.filter(([name]) => name === rpc).every(([, actual]) => JSON.stringify(actual) === JSON.stringify(args)));
    const providerPayload = JSON.stringify(generated.providerCalls[0].body);
    assert(!providerPayload.includes(planId));
    assert(!providerPayload.includes('Privat intern plan'));
  }
  for (const modified of [
    { body: { ...body, target: null } },
    { body: { ...body, target: { id: planId, revision: 6 } } },
    { helpContexts: { ...helpContexts, [rpc]: { context: { ...planContext, user_id: otherCompany }, record } } },
    { helpContexts: { ...helpContexts, [rpc]: { context: planContext, record: { ...record, company_id: otherCompany } } } },
    { helpContexts: { ...helpContexts, [rpc]: { context: { ...planContext, manage: false }, record: { ...record, locked: true, archived: true } } } },
  ]) {
    const denied = await call({ body, helpContexts, ...modified });
    assert.equal(denied.status, 403);
    assert.equal(denied.providerCalls.length, 0);
  }
  const confirm = await call({ body: { ...body, action: 'check_workflow', question: '' }, helpContexts });
  assert.deepEqual(confirm.json, { allowed: true });
  assert.equal(confirm.providerCalls.length, 0);
  assert.equal(confirm.dbCalls.length, 0);
}
const blockedProject = await call({ body: { action: 'check_workflow', workflow: 'progress_project', target: { id: planId, revision: 0 } },
  helpContexts: { project_progress_plan_write_allowed: false } });
assert.equal(blockedProject.status, 403);
assert(!blockedProject.rpcCalls.some(([name]) => name === 'project_progress_editor'));

const basePlan = { customerVisible: true, activities: [{ title: 'Kontroller  grunnlag', sessions: [{ date: '2026-12-04' }] }] };
const expandedPlan = appendAiProgressOperations(basePlan, [{ title: ' kontrollER grunnlag ' },
  { title: 'Klargjør materiell', status: 'Ferdig', resource: 'Test', sessions: [{ date: '2026-12-04' }] }], 'progress_project');
assert.equal(expandedPlan.activities.length, 2);
assert.equal(expandedPlan.activities[0], basePlan.activities[0]);
assert.equal(expandedPlan.customerVisible, true);
assert.equal(expandedPlan.activities[1].status, 'Ikke startet');
assert.equal(expandedPlan.activities[1].resource, '');
assert.deepEqual(expandedPlan.activities[1].sessions, []);
assert.throws(() => appendAiProgressOperations({ activities: Array.from({ length: 500 }, () => ({ title: 'Eksisterende' })) },
  [{ title: 'Klargjør materiell' }], 'progress_company'), /høyst 500/);

const unsupported = await call({ body: { action: 'draft_workflow', workflow: 'employee_record' } });
assert.equal(unsupported.status, 400);
assert.equal(unsupported.providerCalls.length, 0);

const otherFirm = await call({
  body: { workspace: 'bolig', question: 'Hvordan endrer jeg Boligprosjekter og tilvalg?' },
  helpContexts: { bolig_workspace: { ...office, company_id: otherCompany, enabled: true } },
});
const blockedGuide = JSON.parse(otherFirm.providerCalls[0].body.input).produkt;
assert.deepEqual(blockedGuide.handlinger, []);
assert(!blockedGuide.veiledning.some(item => item.title === 'Boligprosjekter'));

const assignedChecklist = await call({
  body: { workspace: 'sales', question: 'Hvordan lager jeg en ny sjekklistemal?' },
  helpContexts: { get_kshms_context: { ...office, enabled: true, manage: true } },
});
const checklistHelp = JSON.parse(assignedChecklist.providerCalls[0].body.input).produkt;
assert(checklistHelp.veiledning.flatMap(item => item.steps).some(step => step.includes(helpLabels.publishChecklist)));
assert.deepEqual(checklistHelp.handlinger, []);

const checklistQuestion = 'Hvor i Expo ProffDok finner jeg Hjelp for å lage en sjekklistemal? Svar kort.';
const checklistMenu = kshmsNavigationGroups({ canManage: true })
  .find(group => group.label === 'Forvaltning').items.find(([key]) => key === 'checklists')[1];
for (const provider of ['openai', 'anthropic']) {
  for (const manage of [true, false]) {
    const result = await call({ provider,
      body: { workspace: 'prosjekt', question: checklistQuestion },
      helpContexts: { get_kshms_context: { ...office, enabled: true, manage } },
    });
    assert.equal(result.status, 200);
    const request = result.providerCalls[0].body;
    const guide = JSON.parse(provider === 'openai' ? request.input : request.messages[0].content).produkt;
    const route = `KS/HMS → Verktøy og maler → ${checklistMenu} under Forvaltning`;
    if (manage) assert(guide.veiledning[0].steps[0].includes(route));
    else assert(!guide.veiledning.flatMap(item => item.steps).some(step => step.includes(route)));
    assert.deepEqual(guide.handlinger, []);
  }
}

const options = {
  isCompanyAdminUser: true, canUseAdminProjectSync: true, canUseKshms: true, canUseHr: true,
  canUseBolig: true, personalPage: true, canUseProCatalogOrders: true,
  canUseStandaloneChecklists: true, hasSalesOrigin: true,
};
for (const [id] of [...createGlobalAppTabs(options), ...createProjectWorkspaceTabs(options)]) {
  assert(Object.hasOwn(workspaceLabels, id), 'Missing AI workspace label: ' + id);
}
console.log('Company AI: access, billing, scope, providers and shared navigation checks passed.');
