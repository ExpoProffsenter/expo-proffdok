import {useEffect,useRef,useState} from 'react';
import {projectTaskSourceLabel,readProjectTaskExcerpt,readProjectTaskPdfPages} from './projectTaskSource.mjs';

const candidateKey = ({page,line}) => `${page ?? 0}:${line}`;

export default function ProjectTaskSource({capacity,onImport}) {
  const [excerpt,setExcerpt] = useState('');
  const [candidates,setCandidates] = useState(null);
  const [selected,setSelected] = useState([]);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [progress,setProgress] = useState('');
  const request=useRef(null);
  useEffect(()=>()=>request.current?.abort(),[]);

  function cancelRead() {
    request.current?.abort();
    request.current=null;
    setProgress('');
  }

  async function readPdf(event) {
    const file=event.target.files?.[0];
    event.target.value='';
    if(!file)return;
    cancelRead();
    setError('');
    setNotice('');
    if(!/\.pdf$/i.test(file.name)||!file.size||file.size>8*1024*1024) {
      setError('Velg en PDF på opptil 8 MB.');
      return;
    }
    const controller=new AbortController();
    request.current=controller;
    setProgress('Leser PDF …');
    try {
      const {readContractText}=await import('../bolig/boligContractText.js');
      const pages=await readContractText(new Blob([file],{type:'application/pdf'}),{
        signal:controller.signal,
        onProgress:({page,total})=>{
          if(request.current===controller)setProgress(`Leser side ${page} av ${total} …`);
        },
      });
      if(request.current!==controller)return;
      setCandidates(readProjectTaskPdfPages(pages,file.name));
      setSelected([]);
    } catch(cause) {
      if(request.current===controller)setError(cause.message||'PDF-en kunne ikke leses.');
    } finally {
      if(request.current===controller){request.current=null;setProgress('');}
    }
  }

  return <details>
    <summary>Hent oppgaver fra referat</summary>
    <p>Velg en PDF eller lim inn et utdrag. Veiviseren finner linjer merket «Oppgave:», «Tiltak:» eller «Aksjon:». Skriv eventuell frist på slutten av linjen, for eksempel «Oppgave: Avklar leveransen; frist: 18.12.2026».</p>
    <p>PDF-en og utdraget behandles i nettleseren. Fristen vises som hjelp når du planlegger arbeidsøktene.</p>
    <label>Velg PDF med referat<input type="file" accept=".pdf,application/pdf" disabled={capacity===0} onChange={readPdf}/></label>
    {progress&&<><p role="status">{progress}</p><button type="button" className="secondary" onClick={cancelRead}>Avbryt PDF-lesing</button></>}
    {error&&<p role="alert">{error}</p>}
    <label>Referatutdrag<textarea rows={5} maxLength={8000} value={excerpt} onChange={event=>{
      cancelRead();setExcerpt(event.target.value);setCandidates(null);setSelected([]);setNotice('');setError('');
    }}/></label>
    <button type="button" className="secondary" disabled={!excerpt.trim()||capacity===0} onClick={()=>{
      cancelRead();setCandidates(readProjectTaskExcerpt(excerpt));setSelected([]);setNotice('');setError('');
    }}>Finn oppgaver</button>
    {capacity===0&&<p>Planen og kladden har til sammen 500 oppgaver.</p>}
    {candidates&&(!candidates.length?<p role="status">Fant ingen merkede oppgaver. Se formatet over.</p>:<>
      <fieldset>
        <legend>Velg oppgaver fra utdraget</legend>
        {candidates.map(candidate=>{
          const key=candidateKey(candidate);
          const checked=selected.includes(key);
          const invalid=!candidate.title||candidate.title.length>200;
          return <div key={key}>
            <label><input type="checkbox" checked={checked}
              disabled={Boolean(progress)||invalid||(!checked&&selected.length>=capacity)}
              onChange={event=>setSelected(current=>event.target.checked
                ? [...current,key] : current.filter(item=>item!==key))}/>
              {candidate.title || 'Mangler oppgavetekst'}
            </label>
            <p>{projectTaskSourceLabel(candidate)}: {candidate.text}</p>
            {candidate.deadline&&<p>Frist i referatet: {candidate.deadline}</p>}
            {invalid&&<p>Oppgaven må ha en tittel på 1–200 tegn.</p>}
          </div>;
        })}
      </fieldset>
      <button type="button" className="secondary" disabled={Boolean(progress)||!selected.length||selected.length>capacity} onClick={()=>{
        const chosen=candidates.filter(candidate=>selected.includes(candidateKey(candidate)));
        onImport(chosen);
        setNotice(chosen.length===1 ? 'Oppgaven er lagt i veiviseren.' : `${chosen.length} oppgaver er lagt i veiviseren.`);
        setExcerpt('');setCandidates(null);setSelected([]);
      }}>Legg valgte i oppgavekladden</button>
    </>)}
    {notice&&<p role="status">{notice}</p>}
  </details>;
}
