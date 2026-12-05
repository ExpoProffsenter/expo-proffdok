import {useState} from 'react';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, projectDocumentCheckHelp} from '../../../supabase/functions/_shared/product-help.mjs';

export default function ProjectDocumentAiCheck({files, guideScope}) {
  const suggestion = {
    ...projectDocumentCheckHelp,
    answer:projectDocumentCheckHelp.steps.join(' '),
    guide:() => <DocumentCheck files={files}/>,
  };
  return <WorkspacePopupHelp workspace="tilbud" label="Avtalegrunnlag"
    guideKey={guideScope && `agreement:${guideScope.key}`} guideCompanyId={guideScope?.companyId}
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function normalizeName(name) {
  return String(name || '').normalize('NFC').trim().toLocaleLowerCase('nb-NO');
}

function splitRevision(name) {
  const match = name.match(/^(.+?)(?:[ _-]+(?:rev(?:isjon)?|versjon|v)[ _.-]*([0-9]+|[a-zæøå]))?(\.[a-z0-9]+)$/u);
  return match && {stem:match[1],revision:match[2],extension:match[3]};
}

function DocumentCheck({files}) {
  const [filename,setFilename] = useState('');
  const normalized = normalizeName(filename);
  const requested = splitRevision(normalized);
  const duplicates = normalized ? files.filter(file => normalizeName(file?.name) === normalized).length : 0;
  const relatedNames = new Set();
  if (requested) {
    for (const file of files) {
      const existingName = normalizeName(file?.name);
      if (existingName === normalized) continue;
      const existing = splitRevision(existingName);
      if (existing && existing.stem === requested.stem && existing.extension === requested.extension
        && (existing.revision || requested.revision)) {
        relatedNames.add(file.name);
      }
    }
  }
  return <div className="company-ai-answer">
    <p>{files.length ? `Prosjektet har ${files.length} avtalevedlegg.` : 'Prosjektet har ingen avtalevedlegg.'}</p>
    <label>Hva heter filen du vil legge ved?
      <input value={filename} maxLength={255} onChange={event => setFilename(event.target.value)}/>
    </label>
    {normalized&&<p role="status">{duplicates
      ? `Samme filnavn finnes på ${duplicates} vedlegg. Sammenlign innhold, dato og versjon før du laster opp.`
      : relatedNames.size
        ? 'Prosjektet har vedlegg som kan være andre versjoner. Sammenlign dato og innhold før du laster opp.'
        : 'Ingen av de viste vedleggene har samme navn eller ser ut som en annen versjon. Kontroller dokumentdato og versjon.'}</p>}
    {relatedNames.size > 0 && <ul aria-label="Mulige andre versjoner">
      {[...relatedNames].map(name => <li key={name} style={{overflowWrap:'anywhere'}}>{name}</li>)}
    </ul>}
    <p>Avtalevedlegg vises i kundelinken. Kontroller at filen kan deles. Velg Tilbake til skjema for å bruke Last opp tilbud / kontrakt.</p>
  </div>;
}
