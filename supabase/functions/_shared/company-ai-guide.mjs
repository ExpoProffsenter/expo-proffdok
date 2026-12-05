import { assistedOrderHelp, boligHelpTopics, describeAiActions, kshmsToolsHelp, sharedHelpTopics } from './product-help.mjs';

// This guide contains product instructions only. It contains no tenant records.
export const workspaceLabels = Object.freeze({
  prosjekt: 'Startside / Prosjektoversikt',
  prosjektliste: 'Prosjektliste',
  sales: 'Befaring/Tilbud',
  pris: 'Prissøk',
  prissok: 'Prissøk',
  price_search: 'Prissøk',
  pro_catalog: 'Varesøk',
  catalog_order: 'Varebestilling',
  innlogging: 'Min side',
  firma: 'Firmaprofil',
  firmaadmin: 'Firmaadmin',
  standalone_checklists: 'Sjekklister',
  bolig: 'Boligprosjekter',
  ...Object.fromEntries(boligHelpTopics.map(topic => [topic.area[0], topic.title])),
  [assistedOrderHelp.workspace]: assistedOrderHelp.label,
  kshms: 'KS/HMS',
  [kshmsToolsHelp.workspace]: kshmsToolsHelp.label,
  hr: 'HR',
  hr_templates: 'Samtalemaler',
  hjelp: 'Hjelp',
  support: 'Support',
  admin: 'Systemadmin',
  prosjektinfo: 'Prosjektbeskrivelse',
  tilbud: 'Tilbud/kontrakt',
  prosjektering: 'Prosjektering',
  fremdrift: 'Fremdrift',
  produkter: 'Produkter',
  overflater: 'Overflater og innredning',
  bilder: 'Bilder',
  tilgang: 'Tilgang',
  installasjoner: 'Fag/utstyr',
  sjekklister: 'Sjekklister',
  avvik: 'Avvik',
  chat: 'Prosjektchat',
  internt: 'Interne notater',
  overtagelse: 'Overtagelse',
  garanti: 'Garanti',
  rapport: 'Rapport',
  fdv: 'FDV',
  stocktake: 'Varetelling',
});

async function readContext(user, rpc, args) {
  try {
    const { data, error } = await user.rpc(rpc, args);
    return error ? null : data;
  } catch {
    return null;
  }
}

export async function getHelpAccess(user, companyId, userId) {
  const [modules, ai, hr, kshms, bolig, price, stocktake] = await Promise.all([
    readContext(user, 'get_my_module_access'),
    readContext(user, 'company_ai_context'),
    readContext(user, 'get_hr_context'),
    readContext(user, 'get_kshms_context'),
    readContext(user, 'bolig_workspace', { p_company_id: companyId, p_action: 'context' }),
    readContext(user, 'current_user_has_internal_store_price_search_access'),
    readContext(user, 'stocktake_context'),
  ]);
  const inScope = item => item?.company_id === companyId && item.user_id === userId;
  const keys = Array.isArray(modules?.module_keys) ? modules.module_keys : [];
  const hasKshms = inScope(kshms) && kshms.enabled === true;
  return {
    all: true,
    sales: keys.includes('sales'),
    projects: keys.includes('projects'),
    admin: inScope(ai) && ai.can_manage === true,
    offerAccess: inScope(ai) && ai.can_draft_offer === true,
    hr: inScope(hr) && hr.available === true,
    hrTemplateAdmin: inScope(hr) && hr.available === true && hr.administer === true,
    kshms: hasKshms,
    kshmsProject: hasKshms && keys.includes('projects'),
    kshmsManager: hasKshms && kshms.manage === true,
    bolig: inScope(bolig) && bolig.enabled === true,
    price: price === true,
    stocktake: inScope(stocktake) && stocktake.enabled === true,
  };
}

function matchHelpTerms(text) {
  const query = text.toLocaleLowerCase('nb-NO');
  const words = new Set(query.split(/[^\p{L}\p{N}]+/u));
  return term => term.length <= 3 ? words.has(term) : query.includes(term);
}

export function getProductGuide({ workspace, question, previousQuestions = '', access, openOfferDraft }) {
  if (workspace === assistedOrderHelp.workspace) {
    return {
      veiledning: [{ title: assistedOrderHelp.label, steps: [assistedOrderHelp.entry, ...assistedOrderHelp.steps] }],
      handlinger: [],
    };
  }
  const matchesQuestion = matchHelpTerms(question);
  const matchesHistory = matchHelpTerms(previousQuestions);
  const ranked = sharedHelpTopics
    .filter(topic => access[topic.access] === true)
    .map(topic => ({
      topic,
      score: topic.terms.reduce((sum, term) => sum + (matchesQuestion(term) ? 10 + term.length : matchesHistory(term) ? 2 : 0), 0)
        + (topic.area.includes(workspace) ? 5 : 0),
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
  const currentBoligTopic = boligHelpTopics.find(topic => topic.area.includes(workspace) && access[topic.access] === true);
  const topics = (ranked.length ? [
    ...(currentBoligTopic ? [currentBoligTopic] : []),
    ...ranked.map(item => item.topic).filter(topic => topic !== currentBoligTopic),
  ].slice(0, 3)
    : sharedHelpTopics.filter(item => item.key === 'hjelp'))
    .map(({ title, steps }) => ({ title, steps }));

  return {
    veiledning: topics,
    handlinger: describeAiActions({
      offerAccess: access.offerAccess === true && (workspace === 'sales' || topics.some(topic => topic.title === 'Befaring og tilbud')),
      hasOpenOffer: workspace === 'sales' && openOfferDraft === true,
    }),
  };
}
