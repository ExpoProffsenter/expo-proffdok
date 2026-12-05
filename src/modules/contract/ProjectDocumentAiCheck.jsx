import {useState} from 'react';
import WorkspacePopupHelp from '../help/WorkspacePopupHelp.jsx';
import {helpLabels, projectDocumentCheckHelp} from '../../../supabase/functions/_shared/product-help.mjs';

export default function ProjectDocumentAiCheck({files}) {
  const suggestion = {
    ...projectDocumentCheckHelp,
    answer:projectDocumentCheckHelp.steps.join(' '),
    guide:() => <DocumentCheck files={files}/>,
  };
  return <WorkspacePopupHelp workspace="tilbud" label="Avtalegrunnlag"
    assistantProps={{entryLabel:helpLabels.use,suggestion}}/>;
}

function normalizeName(name) {
  return String(name || '').normalize('NFC').trim().toLocaleLowerCase('nb-NO');
}

function DocumentCheck({files}) {
  const [filename,setFilename] = useState('');
  const normalized = normalizeName(filename);
  const duplicates = normalized ? files.filter(file => normalizeName(file?.name) === normalized).length : 0;
  return <div className="company-ai-answer">
    <p>{files.length ? `Prosjektet har ${files.length} avtalevedlegg.` : 'Prosjektet har ingen avtalevedlegg.'}</p>
    <label>Hva heter filen du vil legge ved?
      <input value={filename} maxLength={255} onChange={event => setFilename(event.target.value)}/>
    </label>
    {normalized&&<p role="status">{duplicates
      ? `Samme filnavn finnes på ${duplicates} vedlegg. Sammenlign innhold, dato og versjon før du laster opp.`
      : 'Ingen av de viste vedleggene har samme navn. Kontroller gjerne dokumentdato og versjon.'}</p>}
    <p>Avtalevedlegg vises i kundelinken. Kontroller at filen kan deles. Velg Tilbake til skjema for å bruke Last opp tilbud / kontrakt.</p>
  </div>;
}
