import {useState} from 'react';
import {readProjectTaskExcerpt} from './projectTaskSource.mjs';

export default function ProjectTaskSource({capacity,onImport}) {
  const [excerpt,setExcerpt] = useState('');
  const [candidates,setCandidates] = useState(null);
  const [selected,setSelected] = useState([]);
  const [notice,setNotice] = useState('');

  return <details>
    <summary>Hent oppgaver fra referat</summary>
    <p>Lim inn et utdrag. Merk hver oppgave med «Oppgave:», «Tiltak:» eller «Aksjon:». Skriv eventuell frist på slutten av linjen, for eksempel «Oppgave: Avklar leveransen; frist: 18.12.2026».</p>
    <p>Utdraget behandles i nettleseren. Fristen vises som hjelp når du planlegger arbeidsøktene.</p>
    <label>Referatutdrag<textarea rows={5} maxLength={8000} value={excerpt} onChange={event=>{
      setExcerpt(event.target.value);setCandidates(null);setSelected([]);setNotice('');
    }}/></label>
    <button type="button" className="secondary" disabled={!excerpt.trim()||capacity===0} onClick={()=>{
      setCandidates(readProjectTaskExcerpt(excerpt));setSelected([]);setNotice('');
    }}>Finn oppgaver</button>
    {capacity===0&&<p>Planen og kladden har til sammen 500 oppgaver.</p>}
    {candidates&&(!candidates.length?<p role="status">Fant ingen merkede oppgaver. Se formatet over.</p>:<>
      <fieldset>
        <legend>Velg oppgaver fra utdraget</legend>
        {candidates.map(candidate=>{
          const checked=selected.includes(candidate.line);
          const invalid=!candidate.title||candidate.title.length>200;
          return <div key={candidate.line}>
            <label><input type="checkbox" checked={checked}
              disabled={invalid||(!checked&&selected.length>=capacity)}
              onChange={event=>setSelected(current=>event.target.checked
                ? [...current,candidate.line] : current.filter(line=>line!==candidate.line))}/>
              {candidate.title || 'Mangler oppgavetekst'}
            </label>
            <p>Linje {candidate.line}: {candidate.text}</p>
            {candidate.deadline&&<p>Frist i referatet: {candidate.deadline}</p>}
            {invalid&&<p>Oppgaven må ha en tittel på 1–200 tegn.</p>}
          </div>;
        })}
      </fieldset>
      <button type="button" className="secondary" disabled={!selected.length||selected.length>capacity} onClick={()=>{
        const chosen=candidates.filter(candidate=>selected.includes(candidate.line));
        onImport(chosen);
        setNotice(chosen.length===1 ? 'Oppgaven er lagt i veiviseren.' : `${chosen.length} oppgaver er lagt i veiviseren.`);
        setExcerpt('');setCandidates(null);setSelected([]);
      }}>Legg valgte i oppgavekladden</button>
    </>)}
    {notice&&<p role="status">{notice}</p>}
  </details>;
}
