import { aiDraftWorkflows, approvedFields } from '../../../supabase/functions/_shared/company-ai-workflows.mjs';
import { newPlanId } from './kshmsProgressTimeline.mjs';

const titleKey = title => title.trim().replace(/\s+/g, ' ').toLocaleLowerCase('nb-NO');

export function appendAiProgressOperations(plan, suggestions, workflow) {
  const fields = aiDraftWorkflows[workflow].rows[1];
  const seen = new Set(plan.activities.map(activity => titleKey(activity.title)));
  const additions = [];
  for (const row of suggestions ?? []) {
    const { title, trade = '' } = approvedFields(row, fields);
    if (!title || seen.has(titleKey(title))) continue;
    seen.add(titleKey(title));
    additions.push({ id: newPlanId(), title, trade, resource: '', status: 'Ikke startet', sessions: [] });
  }
  if (!additions.length) throw Error('Forslaget inneholder ingen nye arbeidsoperasjoner. Beskriv hva som mangler i planen.');
  if (plan.activities.length + additions.length > 500) throw Error('Planen kan ha høyst 500 arbeidsoperasjoner. Be AI foreslå færre.');
  return { ...plan, activities: [...plan.activities, ...additions] };
}
