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

export function choicePlacement(names) {
  const parts = [...new Set(names)].map(name => expoSectionParts(name));
  if (parts.length === 1) return parts[0];
  if (parts.length && parts.every(part => part.section === EXPO)) {
    return { section: EXPO, subsection: "" };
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
