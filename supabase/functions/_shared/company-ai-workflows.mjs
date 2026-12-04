const progressDraft = {
  workspace: 'fremdrift',
  label: 'Arbeidsoperasjoner for fremdriftsplan',
  fields: {},
  rows: ['activities', { title: ['Arbeidsoperasjon', 200], trade: ['Fag', 160] }],
  instruction: 'Foreslå korte arbeidsoperasjoner i en naturlig rekkefølge ut fra brukerens opplysninger. Angi fag der det er klart. Datoer, klokkeslett, varighet, bemanning, personer og status bestemmes i planen.',
};

export const aiDraftWorkflows = {
  routine: {
    workspace: 'kshms',
    permission: ['get_kshms_context', 'manage'],
    label: 'HMS-rutine',
    fields: {
      title: ['Tittel', 120], chapter: ['Kapittel', 120], goal: ['Mål', 1200],
      responsibility: ['Ansvar', 1200], procedure: ['Fremgangsmåte', 4000],
      documentation: ['Dokumentasjon', 1200], confirmation: ['Gjennomgang', 1200],
    },
  },
  checklist: {
    workspace: 'kshms',
    permission: ['get_kshms_context', 'manage'],
    label: 'Sjekklistemal',
    fields: { title: ['Tittel', 160], instructions: ['Beskrivelse', 1500] },
    rows: ['points', { title: ['Sjekkpunkt', 600], guidance: ['Hjelpetekst', 800] }],
  },
  sja: {
    workspace: 'kshms',
    permission: ['get_kshms_context'],
    label: 'Sikker jobbanalyse (SJA)',
    fields: {
      title: ['Navn på jobben', 160], task: ['Arbeidsoppgave og avgrensning', 4000],
      equipment: ['Arbeidsutstyr og kontroll', 4000], ppe: ['Verneutstyr', 4000],
      emergency: ['Beredskap og førstehjelp', 4000], stop_conditions: ['Når arbeidet skal stanses', 4000],
    },
    rows: ['steps', {
      activity: ['Arbeidstrinn', 2000], hazard: ['Farer', 2000], consequence: ['Mulige konsekvenser', 2000],
      measures: ['Tiltak', 2000], check: ['Kontroll før arbeid', 2000],
    }, 30],
    instruction: 'Skriv tiltak og kontroller som forslag til gjennomgang før arbeid. Ved usikkerhet skal arbeidslaget avklare forholdet før arbeid.',
  },
  risk: {
    workspace: 'kshms',
    permission: ['get_kshms_context'],
    label: 'Risikovurdering 5×5',
    fields: { title: ['Navn', 160], basis: ['Vurderingsgrunnlag', 4000] },
    rows: ['risks', {
      hazard: ['Fare eller uønsket hendelse', 2000], activity: ['Arbeidsoppgave', 2000],
      consequence: ['Mulig konsekvens', 2000], planned_measures: ['Forslag til nye tiltak', 2000],
      follow_up: ['Kontroll av tiltak', 2000],
    }, 100],
    instruction: 'Gi forslag til farer og tiltak. La sannsynlighet, konsekvensnivå, akseptgrenser og beslutning stå til brukerens faglige vurdering.',
  },
  round: {
    workspace: 'kshms',
    permission: ['get_kshms_context'],
    label: 'Vernerunde / kontroll',
    fields: { title: ['Navn', 160] },
    rows: ['points', { title: ['Sjekkpunkt', 600], guidance: ['Hjelpetekst', 2000] }, 100],
    instruction: 'Formuler hva som skal kontrolleres. Skriv åpne kontrollpunkter uten svar, status eller påstander om funn.',
  },
  deviation_intake: {
    workspace: 'kshms',
    permission: ['get_kshms_context'],
    label: 'Ny avviksmelding / RUH',
    fields: { title: ['Kort tittel', 200], event: ['Hva skjedde / hva er feil?', 4000] },
    instruction: 'Formuler en tittel og en nøktern beskrivelse basert på fakta brukeren oppgir. Ikke legg til tidspunkt, årsaker, skader, navn eller utførte tiltak. Utelat hendelsen hvis brukeren bare ber om et eksempel uten å beskrive hva som skjedde.',
  },
  deviation_follow_up: {
    workspace: 'kshms',
    permission: ['get_kshms_context'],
    label: 'Videre oppfølging av avvik / RUH',
    fields: { follow_up: ['Videre oppfølging', 4000] },
    instruction: 'Skriv neste steg som forslag for fremtidig oppfølging. Ikke velg ansvarlig eller frist og ikke påstå at tiltak er utført, kontrollert eller at saken kan lukkes.',
  },
  progress_project: { ...progressDraft, plan: 'project' },
  progress_company: { ...progressDraft, plan: 'company' },
  time_entry: {
    workspace: 'innlogging',
    timeKind: 'work',
    label: 'Egen timeregistrering',
    fields: { quantity: ['Antall timer', 12], note: ['Merknad', 500] },
    instruction: 'Bruk desimaltimer fra oppgitt antall eller eksplisitt oppgitt varighet. Bruk tom streng hvis antallet er uklart. Velg aldri dato, kategori, prosjekt eller status.',
  },
  expense_entry: {
    workspace: 'innlogging',
    timeKind: 'expense',
    label: 'Eget utlegg',
    fields: { quantity: ['Beløp i kroner', 12], note: ['Merknad', 500] },
    instruction: 'Skriv bare et beløp som er uttrykkelig oppgitt i kroner. Beregn aldri refusjon, valutakurs eller MVA. Utelat kontonummer, kortdata og opplysninger fra kvitteringer.',
  },
  supplier_order_note: {
    workspace: 'prissok',
    supplierOrder: true,
    label: 'Melding til leverandør',
    fields: { message: ['Melding', 2000] },
    instruction: 'Formuler en kort melding fra brukerens instruksjoner. Mottaker, adresse, varer, pris, antall og tidspunkt bestemmes av brukeren. Ikke finn på bestillingsvilkår, navn eller kontaktopplysninger.',
  },
  hr_template: {
    workspace: 'hr',
    permission: ['get_hr_context', 'administer'],
    label: 'Generell HR-samtalemal',
    fields: { title: ['Malnavn', 120], intro: ['Innledning', 1000] },
    rows: ['questions', { topic: ['Tema', 80], prompt: ['Spørsmål', 500] }],
  },
};

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

async function canDraftInPlan(user, kind, companyId, userId, target) {
  const { id, revision } = target ?? {};
  if (typeof id !== 'string' || !uuid.test(id) || !Number.isSafeInteger(revision) || revision < 0) return false;

  const project = kind === 'project';
  if (project) {
    const { data, error } = await user.rpc('project_progress_plan_write_allowed', { p_project_id: id });
    if (error || data !== true) return false;
  }
  const { data, error } = project
    ? await user.rpc('project_progress_editor', { p_project_id: id })
    : await user.rpc('kshms_progress_get', { p_company_id: companyId, p_id: id });
  return !error && data?.context?.enabled === true && data.context.company_id === companyId
    && data.context.user_id === userId && data.record?.id === id && data.record.company_id === companyId
    && data.record.revision === revision
    && (project ? data.record.locked === false : data.context.manage === true && data.record.archived === false);
}

export async function canDraftInWorkflow(user, workflow, companyId, userId, target) {
  if (workflow.plan) return canDraftInPlan(user, workflow.plan, companyId, userId, target);
  if (workflow.supplierOrder) {
    const { data, error } = await user.rpc('supplier_order_context', { p_company_id: companyId });
    return !error && Array.isArray(data?.contacts);
  }
  if (workflow.timeKind) return canDraftTime(user, workflow.timeKind, companyId, userId, target);
  const [rpc, permission] = workflow.permission;
  const { data, error } = await user.rpc(rpc);
  return !error && data?.company_id === companyId && data.user_id === userId
    && data.enabled === true && (!permission || data[permission] === true);
}

function timeCategoryMatches(category, kind) {
  return category.active === true && (kind === 'expense'
    ? category.kind === 'expense' && category.unit === 'nok'
    : (category.kind === 'work' || category.kind === 'overtime') && category.unit === 'hours');
}

async function canDraftTime(user, kind, companyId, userId, target) {
  const { week, categoryId, revision } = target ?? {};
  if (typeof week !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(week) ||
      typeof categoryId !== 'string' || !uuid.test(categoryId) ||
      !Number.isSafeInteger(revision) || revision < 0) return false;
  const { data, error } = await user.rpc('time_sheet_get', { p_company_id: companyId, p_week: week });
  if (error || data?.context?.company_id !== companyId || data.context.user_id !== userId ||
      data.employee?.user_id !== userId || data.employee.archived || data.settings?.enabled !== true ||
      (data.sheet?.revision ?? 0) !== revision ||
      (data.sheet && (data.sheet.user_id !== userId || data.sheet.export_locked ||
        !['draft', 'returned'].includes(data.sheet.state)))) return false;
  return data.settings.categories?.some(category => category.id === categoryId && timeCategoryMatches(category, kind)) === true;
}

export function workflowInstruction(workflow) {
  const rows = workflow.rows;
  const shape = Object.fromEntries(Object.keys(workflow.fields).map(key => [key, 'tekst']));
  if (rows) shape[rows[0]] = [Object.fromEntries(Object.keys(rows[1]).map(key => [key, 'tekst']))];
  const extra = workflow.instruction ? ` ${workflow.instruction}` : '';
  return `Skriv et redigerbart forslag på norsk for ${workflow.label}. Returner bare JSON i dette formatet: ${JSON.stringify(shape)}. Bruk bare brukerens faglige opplysninger. Bruk generelle formuleringer og utelat navn, personopplysninger, påstått utførte kontroller og påstått oppfyllelse av krav. Marker vurderinger som må gjøres lokalt. Bruk tom streng når et felt ikke kan fylles ut.${extra}`;
}

export function approvedFields(value, fields) {
  return Object.fromEntries(Object.entries(fields).flatMap(([key, [, limit]]) => {
    const text = typeof value?.[key] === 'string' ? value[key].trim().slice(0, limit) : '';
    return text ? [[key, text]] : [];
  }));
}

export function parseWorkflowDraft(answer, workflow) {
  const object = JSON.parse(answer.replace(/^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i, '$1'));
  const draft = approvedFields(object, workflow.fields);
  if (workflow.timeKind && draft.quantity) {
    const quantity = draft.quantity.replace(',', '.');
    const limit = workflow.timeKind === 'expense' ? 1000000 : 24;
    if (/^\d+(\.\d{1,2})?$/.test(quantity) && Number(quantity) > 0 && Number(quantity) <= limit) draft.quantity = quantity;
    else delete draft.quantity;
  }
  if (workflow.rows) {
    const [key, fields] = workflow.rows;
    const titles = new Set();
    const titleKey = Object.keys(fields)[0];
    const rows = Array.isArray(object?.[key]) ? object[key].slice(0, 12).map(row => approvedFields(row, fields)) : [];
    const unique = rows.filter(row => {
      const title = row[titleKey]?.toLocaleLowerCase('nb-NO');
      if (!title || titles.has(title) || (key === 'questions' && (row.prompt?.length ?? 0) < 3)) return false;
      titles.add(title);
      return true;
    });
    if (unique.length) draft[key] = unique;
  }
  if (!Object.keys(draft).length) throw Error('Empty workflow draft');
  return draft;
}
