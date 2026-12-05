// Match document headings and file names. Contract body references to other
// documents are common, so they are never used to choose a destination.
const patterns = [
  ["outside", /^(?:plantegning|fasadetegning|tegning|snitt|tilbud|faktura|fdv)(?:\b|$)/iu],
  ["attachment", /^(?:vedlegg|bilag|appendix)(?:\b|$)/iu],
  ["addition", /^(?:tilleggsavtale|tillegg|endringsavtale|endringsordre)(?:\b|$)/iu],
  ["contract", /^(?:hovedkontrakt|kontrakt|entreprisekontrakt|entrepriseavtale|avtaledokument)(?:\b|$)/iu],
];

function classify(text) {
  return patterns.find(([, pattern]) => pattern.test(text))?.[0] || "";
}

export function suggestContractIntake(filename, pages) {
  const title = filename.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 120);
  const nameKind = classify(title);
  const headings = pages.flatMap(page => page.text.split(/\r?\n/)
    .map(line => line.trim()).filter(Boolean).slice(0, 4)
    .map(line => ({ page: page.number, kind: line.length <= 100 ? classify(line) : "" }))
    .filter(heading => heading.kind)).slice(0, 8);
  const first = headings[0];
  if (nameKind === "outside" || first?.kind === "outside") return { status: "outside" };
  // Subsequent headings can be part of the same contract (for example an annex).
  // A conflict between the filename and the first heading needs review.
  if (!title || (!nameKind && !first) || (first && nameKind && first.kind !== nameKind)) {
    return { status: "uncertain" };
  }
  return { status: "suggested", title, kind: first?.kind || nameKind, page: first?.page };
}

function comparableTitle(value) {
  return value.toLocaleLowerCase("nb").normalize("NFC")
    .replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

export function checkContractIntake(documents, sha256, title) {
  const duplicate = documents.find(doc => doc.file?.sha256 === sha256);
  if (duplicate) return "Samme fil er allerede gjeldende versjon i prosjektet. Se dokumentlisten.";
  if (title && documents.some(doc => comparableTitle(doc.title) === comparableTitle(title))) {
    return "Et dokument har allerede denne tittelen. Velg dokumentet under Dokument for å lagre en ny versjon.";
  }
  return "";
}
