const EXPO = "Expo";
const SEPARATOR = " / ";
export const MAX_EXPO_SUBSECTION_LENGTH = 100;

export function expoSectionParts(value = "") {
  const name = value.trim();
  const prefix = EXPO + SEPARATOR;
  if (name.toLowerCase().startsWith(prefix.toLowerCase())) {
    return { section: EXPO, subsection: name.slice(prefix.length).trim() };
  }
  return { section: name.toLowerCase() === "expo" ? EXPO : name, subsection: "" };
}

export function choicePlacement(names, nested = false) {
  const parts = [...new Set(names)].map(name => {
    const expo = expoSectionParts(name);
    if (!nested || expo.section === EXPO) return expo;
    const [section, subsection, ...extra] = name.trim().split(SEPARATOR);
    return section && subsection && !extra.length ? { section, subsection } : expo;
  });
  if (parts.length === 1) return parts[0];
  if (parts.length && parts.every(part => part.section === parts[0].section) && (nested || parts[0].section === EXPO)) {
    return { section: parts[0].section, subsection: "" };
  }
  return { section: "", subsection: "" };
}

export function expoSectionName(subsection) {
  const name = subsection.trim().replace(/\s+/g, " ");
  return name ? EXPO + SEPARATOR + name : EXPO;
}

export function expoSubsectionGroups(entries, subsectionOf) {
  const groups = new Map();
  const direct = [];
  for (const entry of entries) {
    const name = subsectionOf(entry);
    if (!name) {
      direct.push(entry);
      continue;
    }
    const key = name.toLocaleLowerCase("nb");
    if (!groups.has(key)) groups.set(key, { name, entries: [] });
    groups.get(key).entries.push(entry);
  }
  return {
    direct,
    groups: [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, "nb")),
  };
}

export const OTHER_CHOICE_SECTION = "Øvrige tilvalg";

export function orderInstallationChoices(entries, titleOf) {
  const rank = entry => {
    const title = titleOf(entry).trim();
    if (/^remontering\b/i.test(title)) return 0;
    return /^montering av egen\s*innkjøpt\b/i.test(title) ? 1 : 2;
  };
  if (!entries.some(entry => rank(entry) === 0)) return entries;
  return [...entries].sort((a, b) => rank(a) - rank(b));
}

export function sortChoiceSections(sections, order = []) {
  const ranks = new Map(order.map((name, index) => [name, index]));
  return [...sections].sort(([a], [b]) => {
    const priority = name => ranks.get(name || OTHER_CHOICE_SECTION) ??
      (name === "Expo" ? -1 : Number.POSITIVE_INFINITY);
    return priority(a) - priority(b) || 0;
  });
}

export function moveChoiceSection(sections, from, to, after) {
  const names = sections.map(([name]) => name);
  const fromIndex = names.indexOf(from);
  const toIndex = names.indexOf(to);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return null;
  names.splice(fromIndex, 1);
  const insertion = names.indexOf(to) + Number(after ?? (fromIndex < toIndex));
  names.splice(insertion, 0, from);
  return names;
}
