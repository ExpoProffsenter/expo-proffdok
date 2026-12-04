import { aiDraftWorkflows, approvedFields } from '../../../supabase/functions/_shared/company-ai-workflows.mjs';

export function applyKshmsAiDraft(content, proposal, workflow, createRow) {
  const { fields, rows: [key, rowFields, maxRows] } = aiDraftWorkflows[workflow];
  const next = { ...content, ...approvedFields(proposal, fields) };
  const suggestions = proposal[key];
  if (!Array.isArray(suggestions) || !suggestions.length) return next;

  const saved = content[key];
  const first = saved[0];
  const blank = createRow();
  const reuseFirst = saved.length === 1 && !Object.hasOwn(content.answers ?? {}, first.id)
    && Object.entries(first).every(([field, value]) => field === 'id' || JSON.stringify(value) === JSON.stringify(blank[field]));
  if (saved.length + suggestions.length - Number(reuseFirst) > maxRows) {
    throw new Error('Det er ikke plass til alle punktene i forslaget. Be AI foreslå færre punkter.');
  }
  const added = suggestions.map((row, index) => {
    const base = index > 0 ? createRow() : reuseFirst ? first : blank;
    return { ...base, ...approvedFields(row, rowFields) };
  });
  next[key] = reuseFirst ? added : [...saved, ...added];
  return next;
}
