import {expoSectionParts} from './boligExpoSections.js';

export function portalReplacementKey(item) {
  const scope = item.id.slice(0, item.id.lastIndexOf('/') + 1);
  return item.replace_key ? scope + item.replace_key : '';
}

export function combinedPortalChoice(data, ids = []) {
  const base = data.offers.find(o => o.id === data.combine_base_id);
  if (!base) return null;
  const offers = ids.map(id => data.offers.find(o => o.id === id));
  if (offers.some(o => !o || o.id === base.id) || new Set(ids).size !== ids.length) return null;
  const prices = new Map(), replaced = new Map(), added = new Map();
  const baseline = new Set(base.goods.map(g => g.key));
  for (const offer of offers) {
    for (const item of offer.price_details || []) {
      if (prices.has(item.id)) continue;
      const key = portalReplacementKey(item);
      if (key) {
        if (replaced.has(key)) return { conflict: 'To valgte alternativer erstatter samme vare. Velg ett av dem.' };
        replaced.set(key, item.id);
      }
      prices.set(item.id, item);
    }
    offer.goods.filter(g => !baseline.has(g.key)).forEach(g => added.set(g.key, g));
  }
  const missing = data.offers.find(offer => offer.included_choice_key && !replaced.has(offer.included_choice_key));
  if (missing) {
    const key = missing.included_choice_key;
    const name = base.goods.find(good => good.key === key)?.name;
    if (!name) return { conflict: 'Velg de inkluderte alternativene i grunnpakken.' };
    const canChooseExpoTile = data.offers.some(offer =>
      offer.id !== base.id && !offer.included_choice_key
      && offer.price_details?.some(item => portalReplacementKey(item) === key)
      && offer.goods.some(good => {
        const {section, subsection} = expoSectionParts(good.section_name || '');
        return !baseline.has(good.key) && section === 'Expo' && subsection.toLowerCase() === 'fliser';
      })
    );
    const conflict = canChooseExpoTile
      ? `For «${name}», velg enten en grunnpakkeflis eller en tilvalgsflis fra Expo.`
      : `Velg et alternativ for «${name}» i grunnpakken.`;
    return { conflict };
  }
  const extras = offers.filter(offer => !offer.included_choice_key);
  return {
    id: base.id, title: extras.length ? extras.map(o => o.title).join(' + ') : base.title,
    total_cents: [...prices.values()].reduce((sum, o) => sum + Number(o.net_cents), 0),
    goods: [...base.goods.filter(g => !replaced.has(g.key)), ...added.values()],
    price_details: [...prices.values()], selected_offer_ids: ids,
  };
}
