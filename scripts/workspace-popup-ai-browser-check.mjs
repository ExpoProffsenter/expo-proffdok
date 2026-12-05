import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { contractAssetsPlugin } from './bolig-contract-assets.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { jsPDF } = await import(process.env.KSHMS_JSPDF_NODE_PATH || './qa/node_modules/jspdf/dist/jspdf.node.min.js');
const root = process.cwd();
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'workspace-popup-ai-'));
let browser;
let server;
try {
  const client = path.join(temp, 'ai.js');
  const entry = path.join(temp, 'entry.jsx');
  await fs.writeFile(client, `
    export async function getCompanyAiContext() {
      if (window.pauseNextAiContext) {
        window.pauseNextAiContext = false;
        await new Promise(resolve => { window.resumeAiContext = resolve; });
      }
      if (window.aiContextFails) throw Error('Midlertidig nettfeil');
      return { company_id: window.company, user_id: 'qa', can_use: window.aiAllowed, can_draft_offer: window.aiMayDraft !== false };
    }
    export async function companyAiAction(body) {
      window.calls.push(body);
      if (body.action === 'draft_offer_template') return {template:{title:'Mal for flislegging',intro:'Flisarbeider',included:'',excluded:'',reservations:'',lines:['Legge gulvflis'],options:[{title:'Mosaikk',description:'Mosaikk i dusjsone'}]}};
      if (body.action === 'draft_offer_conversation') return body.history?.length
        ? {template:{title:'Pumpebytte',intro:'',included:'',excluded:'Elektrikerarbeid',reservations:'',lines:['Levere sirkulasjonspumpe','Skifte sirkulasjonspumpe'],lineDetails:[{sku:'QA120',price:{amount:1500,includesVat:true}},{sku:'',price:null}],options:[]}}
        : {questions:['Skal leveransen omfatte elektriker?']};
      if (body.action === 'draft_workflow') return { draft: body.workflow === 'checklist'
        ? { points: [{ title: 'Kontroller syntetisk merking' }] } : { title: 'Ny overskrift' } };
      if (body.action === 'check_workflow') return { allowed: true };
      return { answer: 'Eksempelsvar' };
    }
  `);
  const checklists = path.join(temp, 'checklists.js');
  await fs.writeFile(checklists, `
    export async function kshmsRpc(name) {
      if (name === 'get_kshms_context') return window.checklistContext;
      if (name === 'kshms_checklist_state') return {
        context: window.checklistContext, versions: [],
        templates: window.checklistTemplates.map(row => ({...row,revision: window.checklistRevision})),
      };
      throw Error('Unexpected checklist command: ' + name);
    }
  `);
  const registry = path.join(temp, 'registry.js');
  await fs.writeFile(registry, `
    export const getAppSupabaseClient = () => ({
      from: () => ({select: () => ({eq: () => ({order}),order})}),
    });
    export const setAppSupabaseClient = () => {};
    function order() { return {range: async () => ({data: [], error: null})}; }
  `);
  await fs.writeFile(entry, `
    import {createProjectOverviewTools} from '${root}/src/modules/project/projectOverviewTools.js';
    import {createAccessViewTools} from '${root}/src/modules/portal/accessViewTools.js';
    import {accessRoleInfo,projectDescriptionTemplates} from '${root}/src/modules/config/projectConfig.js';
    import ChecklistCentral from '${root}/src/modules/kshms/KshmsChecklistCentral.jsx';
    import React,{useEffect,useRef,useState} from '${root}/node_modules/react/index.js';
    import {createRoot} from '${root}/node_modules/react-dom/client.js';
    import KshmsNavigation from '${root}/src/modules/kshms/KshmsNavigation.jsx';
    import Panel from '${root}/src/modules/ui/WorkspacePanel.jsx';
    import BoligDialog from '${root}/src/modules/bolig/BoligEditorDialog.jsx';
    import HeaderHelp from '${root}/src/modules/help/HeaderHelp.jsx';
    import SalesProjectActivation from '${root}/src/modules/sales/components/SalesProjectActivation.jsx';
    import CompanyAiHelp from '${root}/src/modules/help/CompanyAiHelp.jsx';
    import AssistantDraft from '${root}/src/modules/ai/CompanyAiWorkflowDraft.jsx';
    import OfferAiTarget from '${root}/src/modules/ai/OfferAiTarget.jsx';
    import OfferAiCopyProposal, {newOfferCopyValues} from '${root}/src/modules/sales/components/OfferAiCopyProposal.jsx';
    import {offerCopyRequest,previewOfferCopy} from '${root}/src/modules/sales/utils/salesOfferCopy.js';
    import {insertSalesOfferCopy} from '${root}/src/modules/sales/services/salesOfferCopyPersistence.js';
    import ShopHelp from '${root}/src/modules/bolig/BoligAssistedHelp.jsx';
    import SalesRequestForm from '${root}/src/modules/sales/components/SalesRequestForm.jsx';
    import {markStoreOfferLaunch} from '${root}/src/modules/sales/services/salesStoreOffers.js';
    import ProjectReportWorkspace from '${root}/src/modules/report/ProjectReportWorkspace.jsx';
    import {KshmsProjectReportChoice} from '${root}/src/modules/kshms/KshmsProjectReport.jsx';
    import HandoverAiDraft from '${root}/src/modules/overtagelse/HandoverAiDraft.jsx';
    import ProjectDocumentAiCheck from '${root}/src/modules/contract/ProjectDocumentAiCheck.jsx';
    import DeliverySummary from '${root}/src/modules/report/DeliverySummary.jsx';
    import ProductDocumentationSummary from '${root}/src/modules/product/ProductDocumentationSummary.jsx';
    import {WorkspaceHelpScope} from '${root}/src/modules/help/WorkspacePopupHelp.jsx';
    import {OrderAiReview,StocktakeAiReview} from '${root}/src/modules/storeCatalog/CommerceAiReview.jsx';
    import {publishWorkProfileState} from '${root}/src/modules/access/workProfileClient.js';
    window.calls = [];
    window.checklistContext = { company_id:'firm-a',user_id:'qa',manage:true,enabled:true };
    window.checklistRevision = 1;
    const demoDefinition = {title:'QA Rørkontroll',trade:'Rørlegger',instructions:'Fiktiv sjekkliste',
      points:[{id:'55555555-5555-4555-8555-555555555555',title:'Kontroller rør',guidance:'Se over koblinger',image_required:true}]};
    window.checklistTemplates = [
      {id:'11111111-1111-4111-8111-111111111111',company_id:'firm-a',draft:demoDefinition},
      {id:'22222222-2222-4222-8222-222222222222',company_id:'firm-b',draft:{...demoDefinition,title:'Annet firma'}},
      {id:'33333333-3333-4333-8333-333333333333',company_id:'firm-a',archived:true,draft:{...demoDefinition,title:'Arkivert testmal'}},
    ];
    window.company = 'firm-a';
    window.aiAllowed = true;
    window.saves = 0;
    window.savedTemplates = [];
    window.savedCopies = [];
    window.previewOfferCopy = previewOfferCopy;
    const offerClient = {
      from: table => ({insert: values => ({ select: () => ({ single: async () => {
        window.savedTemplates.push({table,values});
        return {data:{id:'qa-template'},error:null};
      }})})}),
    };
    const copyClient = { from: table => ({ insert: values => ({ select: () => ({ single: async () => {
      window.savedCopies.push({table,values});
      return {data:{payload:values.payload},error:null};
    }})})}) };
    publishWorkProfileState({active_company_id: window.company});
    window.changeAccess = (company, allowed) => {
      window.company = company;
      window.aiAllowed = allowed;
      publishWorkProfileState({active_company_id: company});
    };
    const {renderAccessPanel} = createAccessViewTools({
      Section: ({title,children}) => <section aria-label={title}>{children}</section>,
      Grid: ({children}) => <div>{children}</div>,
      Textarea: ({label,value,onChange}) => <label>{label}<textarea value={value} onChange={event=>onChange(event.target.value)} /></label>,
      Input: ({label,value,onChange}) => <label>{label}<input value={value} onChange={event=>onChange(event.target.value)} /></label>,
      Select: ({label,value}) => <label>{label}<select value={value} readOnly><option>{value}</option></select></label>,
    });
    const {renderProjectDescriptionPanel} = createProjectOverviewTools({
      Section: ({title,children}) => <section aria-label={title}>{children}</section>,
      CollapsibleBlock: ({title,children}) => <div aria-label={title}>{children}</div>,
      Textarea: ({label,value,onChange}) => <label>{label}<textarea value={value} onChange={event=>onChange(event.target.value)} /></label>,
      hasValue: value => Boolean(value),
    });
    window.portalActions = [];
    function App() {
      const [kind,setKind] = useState('');
      const [reportSelection,setReportSelection] = useState(null);
      const [handover,setHandover] = useState({kommentar:'Eldre merknad',dato:'2026-12-01',enabled:false});
      const [fdvCategory,setFdvCategory] = useState('');
      const [fdvLink,setFdvLink] = useState('');
      const [fdvSelected,setFdvSelected] = useState(true);
      const [portalMessage,setPortalMessage] = useState('Opprinnelig melding');
      const [describedProject,setDescribedProject] = useState({projectName:'QA prosjekt',projectDescription:'Opprinnelig beskrivelse'});
      const [structured,setStructured] = useState({title:'Opprinnelig tittel'});
      const [workflow,setWorkflow] = useState('routine');
      const panel = useRef(null);
      const [projectForm,setProjectForm] = useState({projectName:'Fiktivt bad',projectNumber:'',responsible:'',note:''});
      const [offerRows,setOfferRows] = useState([]);
      const [offerKey,setOfferKey] = useState(0);
      useEffect(() => { if (kind === 'panel' || kind === 'bolig' || kind === 'structured' || kind === 'shared-structured') panel.current.showModal(); }, [kind]);
      const draft = <form onSubmit={event => {event.preventDefault(); window.saves++;}}>
        <label>Arbeidskladd<input defaultValue="Opprinnelig" /></label>
        <button>Lagre kladd</button>
      </form>;
      return <WorkspaceHelpScope help={location.search ? null : {Assistant:CompanyAiHelp,userId:'qa',key:'qa-sales',workspace:kind==='checklist'?'kshms':'sales',label:'Befaring/Tilbud'}}>
        <button type="button" onClick={() => setKind('documents')}>Åpne prøvevedlegg</button>
        <button type="button" onClick={() => setKind('report')}>Åpne prøverapport</button>
        <button type="button" onClick={() => setKind('handover')}>Åpne prøvemerknad</button>
        <button type="button" onClick={() => setKind('handover-readonly')}>Les prøvemerknad</button>
        {(kind==='documents'||kind.startsWith('handover')) && <header><HeaderHelp scopeKey={kind} aiUserId="qa" aiWorkspace={kind==='documents'?'tilbud':'overtagelse'}/></header>}
        {kind==='documents' && <section aria-label="Prøvevedlegg"><ProjectDocumentAiCheck guideScope={{key:"qa-agreement",companyId:"firm-a"}} files={[{name:'Avtale – Øst.pdf',url:'https://example.invalid/private'}, {name:'Avtale – Øst_rev1.PDF'}, {name:'Avtale – Øst versjon B.pdf'}, {name:'Avtale – Øst_v2.docx'}, {name:'Kontroll 1.pdf'}, {name:'Kontroll 20.pdf'}]}/></section>}
        {kind==='report' && <HeaderHelp scopeKey="qa-report" aiUserId="qa" aiWorkspace="rapport"/>}
        {kind==='report' && <ProjectReportWorkspace projectName="Syntetisk rapport" onClose={()=>setKind('')} onPdf={()=>{window.saves++;}}>
          <KshmsProjectReportChoice report={{enabled:true,kshmsEnabled:reportSelection!=='controls',aiScope:{key:'qa-report',companyId:'firm-a',userId:'qa'},
            reportData:reportSelection==='empty'?{checkSelection:true}:reportSelection?{
              runs:[{id:'control'}],sjas:[{status:'draft',title:'Syntetisk intern SJA'},{status:'signed'}],
              ruhs:[{status:'in_progress'},{status:'closed'}], risks:[{status:'draft'}],
            }:{},prepareExport:mode=>{window.reportChoice=mode;setReportSelection('chosen');}}}/>
          <button type="button" onClick={()=>setReportSelection('empty')}>Bruk tomt prøvevalg</button>
          <button type="button" onClick={()=>setReportSelection('controls')}>Vis bare prosjektkontroller</button>
          <DeliverySummary workspace="rapport" warrantyEnabled guideScope={{key:"qa-report",companyId:"firm-a"}}
            onAgreement={()=>{window.deliveryTarget='contract';setKind('documents');}}/>
        </ProjectReportWorkspace>}
        {kind.startsWith('handover') && <section aria-label="Prøvemerknad">
          <HandoverAiDraft projectId="qa-handover" projectName="Syntetisk sluttbefaring" handover={handover}
            setHandover={setHandover} guideScope={{key:"qa-handover",companyId:"firm-a"}} readOnly={kind==='handover-readonly'}/>
          <label>Prosjektets merknadsfelt<textarea value={handover.kommentar}
            onChange={event=>setHandover({...handover,kommentar:event.target.value})}/></label>
          <output aria-label="Overtagelsesdato">{handover.dato}</output>
        </section>}
        <button type="button" onClick={() => setKind('delivery')}>Åpne prøveoverlevering</button>
        {kind==='delivery' && <DeliverySummary items={[{id:'photo',label:'Legg til bildedokumentasjon'}]}
          onOpen={item=>{window.deliveryTarget=item.id;}} warrantyEnabled warrantyMissing={['Mangler signert overtagelse']}
          onWarranty={()=>{window.deliveryTarget='warranty';}}/>}
        <button type="button" onClick={() => setKind('fdv')}>Åpne produktoversikt</button>
        <button type="button" onClick={() => setKind('fdv-readonly')}>Les produktoversikt</button>
        {kind.startsWith('fdv') && <>
          <header><HeaderHelp scopeKey="qa-fdv" aiUserId="qa" aiWorkspace="produkter"/></header>
          <ProductDocumentationSummary guideScope={{key:"qa-fdv",companyId:"firm-a"}} sections={[{title:'Flis',items:['Produkt med datablad','Valgt prøveprodukt','Ikke valgt']}]}
            checked={fdvSelected?{'Produkt med datablad':true,'Valgt prøveprodukt':true}:{}}
            docs={{'Produkt med datablad':{databladUrl:'https://example.invalid/pdf'},'Valgt prøveprodukt':{fdvUrl:fdvLink}}}
            getManual={()=>fdvSelected?[{name:'Manuelt prøveprodukt'}]:[]} onOpen={setFdvCategory} showAi={kind==='fdv'}/>
          <label><input type="checkbox" checked={fdvSelected} onChange={e=>setFdvSelected(e.target.checked)}/> Testutvalg</label>
          {fdvCategory==='Flis' && <label>Kontrollert FDV-lenke<input value={fdvLink} onChange={e=>setFdvLink(e.target.value)}/></label>}
        </>}
        <button type="button" onClick={() => setKind('commerce')}>Åpne syntetisk bestilling og lager</button>
        {kind==='commerce' && <>
          <header><HeaderHelp scopeKey="qa-commerce" aiUserId="qa" aiWorkspace="prissok"/></header>
          <section aria-label="Syntetisk lager"><StocktakeAiReview guideScope={{key:"qa-stocktake",companyId:"firm-a"}} areas={[{id:'a',name:'Hylle A',status:'done'},{id:'b',name:'Hylle B',status:'paused'}]}
            hasLines hasDraft={fdvSelected} cordelAllowed/></section>
          <section aria-label="Syntetisk bestilling"><OrderAiReview guideScope={{key:"qa-order",companyId:"firm-a"}} items={[{id:'a',description:'Fiktiv rørdel',quantity:fdvSelected?'0':'1,250'}]}
            name={fdvSelected?'':'QA Leverandør'} email={fdvSelected?'':'qa@example.invalid'} address={fdvSelected?'':'Testlager'}
            needsDate deliveryDate={fdvSelected?'':'2026-12-15'} workspace="catalog_order" previewLabel="Se over bestillingen"/></section>
          <label><input type="checkbox" checked={fdvSelected} onChange={event=>setFdvSelected(event.target.checked)}/> Syntetisk kladd med mangler</label>
        </>}
        <button type="button" onClick={() => setKind('description')}>Åpne prosjektbeskrivelse</button>
        {kind==='description' && <header><HeaderHelp scopeKey="qa-description" aiUserId="qa" aiWorkspace="prosjektinfo" aiWorkspaceLabel="Prosjektbeskrivelse">
          <p>Felles hjelp for prosjekt</p>
        </HeaderHelp></header>}
        {kind==='description' && renderProjectDescriptionPanel({
          project:describedProject,setProject:setDescribedProject,projectDescriptionTemplates,
          descriptionDraftProjectId:'qa-desc',
          appendProjectDescriptionTemplate:text => setDescribedProject(current => ({...current,projectDescription:current.projectDescription+' '+text})),
        })}
        <button type="button" onClick={() => setKind('access')}>Åpne prosjekttilgang</button>
        <button type="button" onClick={() => setKind('access-support')}>Åpne som support</button>
        {kind.startsWith('access') && renderAccessPanel({
          project:{projectName:'Prosjekt QA',customer:'Fiktiv kunde',customerEmail:'kunde@example.invalid'},projectId:'project-qa',
          access:[{id:'ue1',name:'UE QA',email:'ue@example.invalid',role:'Underleverandør'}],
          accessRoleInfo, accessDraftAllowed:kind==='access', allowCustomerAccessDraft:true,
          portalAccessRecordIsValid:()=>false, getPortalAccessRecord:()=>null,
          portalAccessPolicyText:()=> 'Gyldig til 30 dager etter låsing.',
          ensurePortalAccessForProject:()=>window.portalActions.push('code'),
          copyAccessLink:()=>window.portalActions.push('copy'), sendAccessEmail:()=>window.portalActions.push('send'),
          accessEmailMessage:portalMessage,setAccessEmailMessage:setPortalMessage,
        })}
        <button type="button" onClick={() => setKind('checklist')}>Åpne sjekklistesentral</button>
        {kind==='checklist' && <>
          <header><HeaderHelp scopeKey="qa-checklist" aiUserId="qa" aiWorkspace="kshms"/></header>
          <ChecklistCentral context={window.checklistContext}/>
        </>}
        <button type="button" onClick={() => setKind('activation')}>Åpne prosjektaktivering</button>
        {kind==='activation' && <>
          <header><HeaderHelp scopeKey="qa" aiUserId={location.search ? null : "qa"} aiWorkspace="sales" aiWorkspaceLabel="Befaring/Tilbud" aiContextKey="qa-sales">
            <p>Hjelpeinnhold</p>
          </HeaderHelp></header>
          <SalesProjectActivation selectedRequest={{id:'fiktiv-sak',title:'Fiktivt bad',offerAccepted:true}} projectForm={projectForm}
            onUpdateProjectForm={(key,value)=>setProjectForm(current=>({...current,[key]:value}))}
            onSubmit={event=>{event.preventDefault();window.saves++;}} onBack={()=>setKind('')} />
        </>}
        <KshmsNavigation screen="sja" onNavigate={key => { window.selectedTool = key; }} />
        <button type="button" onClick={() => setKind('panel')}>Åpne prosjektpanel</button>
        <button type="button" onClick={() => setKind('bolig')}>Åpne boligpanel</button>
        <button type="button" onClick={() => setKind('structured')}>Åpne HMS-rutine</button>
        <button type="button" onClick={() => setKind('shop')}>Åpne butikkhjelp</button>
        <button type="button" onClick={() => setKind('offer')}>Åpne tilbudskladd</button>
        <button type="button" onClick={() => setKind('copy')}>Åpne lagret tilbud</button>
        {kind==='copy' && <>
          <OfferAiTarget companyId="firm-a" userId="qa" onQuestion={question=> {
            if (!offerCopyRequest(question)) return null;
            const request = {title:'Testbad',customer:'Testkunde',address:'Testgata',postnr:'0001',city:'Oslo',
              publicOfferToken:'opprinnelig lenke',offerAccepted:true};
            const form = {title:'Testbad',lines:[
              {id:'gulv',description:'Flis gulv',amount:'1000',quantity:'3',unit:'m²'},
              {id:'vvs',description:'Servant',internalProductNumber:'1234',amount:'500'},
            ],options:[]};
            return <OfferAiCopyProposal values={newOfferCopyValues(question)} source={{form,storeOffer:false}}
              companyId="firm-a" userId="qa" createCopy={async (_, form, operation) => {
                const copy = await insertSalesOfferCopy(copyClient, {request,form,companyId:'firm-a',storeOffer:false,
                  handler:{userId:'qa',displayName:'Test'},requestId:'F-2026-0042',operationId:operation.token});
                return copy.id;
              }}/>;
          }}/>
          <CompanyAiHelp userId="qa" visible workspace="sales" workspaceLabel="Befaring/Tilbud"/>
        </>}
        <button type="button" onClick={() => setKind('pdf-wet')}>PDF våtrom</button>
        <button type="button" onClick={() => { markStoreOfferLaunch(); setKind('pdf-store'); }}>PDF generelt</button>
        {kind.startsWith('pdf-') && <SalesRequestForm isDirectOffer form={{}}
          onUpdateForm={()=>{}} onBack={()=>setKind('')} onSubmit={()=>window.saves++}
          caseHandlerCompanyId="firm-a" caseHandlerClient={offerClient} />}
        {kind==='offer' && <>
          <button type="button" onClick={() => setOfferKey(offerKey+1)}>Bytt tilbudskladd</button>
          <OfferAiTarget key={offerKey} companyId="firm-a" userId="qa" onApply={proposal=>setOfferRows(proposal.lines)}/>
          <CompanyAiHelp userId="qa" visible workspace="sales" workspaceLabel="Befaring/Tilbud"/>
          <ol aria-label="Tilbudsposter">{offerRows.map(row=><li key={row}>{row}</li>)}</ol>
        </>}
        {kind==='panel' && <Panel dialogRef={panel} title="Prosjektverktøy" onClose={() => setKind('')}>{draft}</Panel>}
        {kind==='bolig' && <Panel dialogRef={panel} title="Boligoppgaver" onClose={() => setKind('')}>{draft}</Panel>}
        <button type="button" onClick={() => setKind('shared-structured')}>Åpne felles KS/HMS-kladd</button>
        {kind==='shared-structured' && <HeaderHelp scopeKey="qa-structured" aiUserId="qa" aiWorkspace="kshms"/>}
        {['structured','shared-structured'].includes(kind) && <Panel dialogRef={panel} title="HMS-rutine" onClose={() => setKind('')}>
          <label>Rutinetittel<input value={structured.title} onChange={event=>setStructured({title:event.target.value})} /></label>
          {kind==='shared-structured' && <label>Velg kladd<select value={workflow} onChange={event=>setWorkflow(event.target.value)}>
            {['routine','sja','round','risk','deviation_intake','deviation_follow_up'].map(value=><option key={value}>{value}</option>)}
          </select></label>}
          <AssistantDraft key={workflow} companyId="firm-a" userId="qa" workflow={workflow} draft={structured} onApply={setStructured}
            sharedEntry={kind==='shared-structured'?{scopeKey:workflow,workspace:'kshms',guideLabel:'Lag forslag til KS/HMS-kladd'}:undefined}/>
        </Panel>}
        {kind==='shop' && <BoligDialog title="Butikkhjelp" help={false} onClose={() => setKind('')}><ShopHelp userId="qa" choosingUnit /></BoligDialog>}
      </WorkspaceHelpScope>;
    }
    createRoot(document.getElementById('app')).render(<App />);
  `);

  const outputs = await build({
    root, configFile: false, logLevel: 'silent', plugins: [react(), contractAssetsPlugin()],
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: {
      'react/jsx-runtime': path.join(root, 'node_modules/react/jsx-runtime.js'),
      '../../ai/companyAiClient.js': client,
      '../ai/companyAiClient.js': client,
      './companyAiClient.js': client,
      './kshmsAccess.js': checklists,
      '../kshms/kshmsAccess.js': checklists,
      '../access/appSupabaseClientRegistry.js': registry,
    } },
    build: { write: false, lib: { entry, formats: ['es'], name: 'PopupAI', cssFileName: 'popup-ai' } },
  });
  const files = (Array.isArray(outputs) ? outputs[0] : outputs).output;
  const js = files.find(item => item.type === 'chunk' && item.isEntry).code;
  const css = files.filter(item => item.fileName.endsWith('.css')).map(item => item.source).join('\n');
  const assets = new Map(files.map(item => ['/' + item.fileName, item.type === 'chunk' ? item.code : item.source]));
  server = http.createServer((req, res) => {
    if (req.url === '/app.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(js);
      return;
    }
    if (assets.has(req.url)) {
      res.setHeader('Content-Type', req.url.endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
      res.end(assets.get(req.url));
      return;
    }
    res.setHeader('Content-Type', 'text/html;charset=utf-8');
    res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>${css}</style><div id="app"></div><script type="module" src="/app.js"></script>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: {width, height: 840} });
    await page.goto(url);
    await page.getByRole('button', {name:'Åpne sjekklistesentral'}).click();
    const popup = page.locator('.ks-checklists .workspace-popup-help');
    if (width===390) {
      await popup.getByText('Hjelp', {exact:true}).click();
      await popup.getByRole('button',{name:'Bruk KI'}).click();
    } else {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    }
    const panel = page.locator('.pd-ai-side-panel');
    await panel.getByRole('button',{name:'Kopier en firmamal'}).click();
    const choices = panel.getByRole('combobox',{name:'Hvilken firmamal vil du kopiere?'});
    assert.deepEqual(await choices.locator('option').allTextContents(), ['Velg firmamal','QA Rørkontroll · Rørlegger']);
    await choices.selectOption({label:'QA Rørkontroll · Rørlegger'});
    await panel.getByRole('button',{name:'Se over kopien'}).click();
    assert.equal(await page.getByRole('dialog',{name:'Bygg sjekkliste'}).count(), 0);
    await page.evaluate(() => { window.checklistRevision = 2; });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('alert').getByText('Malen eller tilgangen er endret. Velg malen på nytt.').waitFor();
    await panel.getByRole('button',{name:'Velg en annen mal'}).click();
    await choices.selectOption({label:'QA Rørkontroll · Rørlegger'});
    await panel.getByRole('button',{name:'Se over kopien'}).click();
    await page.evaluate(() => { window.aiAllowed = false; });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('alert').getByText('KI-tilgangen eller arbeidsfirmaet er endret.').waitFor();
    await page.evaluate(() => { window.aiAllowed = true; });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    const editor = page.getByRole('dialog',{name:'Bygg sjekkliste'});
    await editor.waitFor();
    assert.equal(await editor.getByLabel('Navn på sjekklisten').inputValue(), 'QA Rørkontroll (kopi)');
    assert.equal(await editor.getByLabel('Tekst for sjekkpunkt 1',{exact:true}).inputValue(), 'Kontroller rør');
    assert.equal(await editor.getByLabel('Bilde påkrevd').isChecked(), true);
    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('expo:kshms:checklist-draft:v1:qa:firm-a')).editor);
    assert.notEqual(draft.id, '11111111-1111-4111-8111-111111111111');
    assert.notEqual(draft.content.points[0].id, '55555555-5555-4555-8555-555555555555');
    assert.equal(await page.evaluate(() => window.calls.length),0,'The copy never invokes the provider');
    await editor.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true}).click();
    await editor.getByRole('button',{name:'Foreslå sjekkpunkter',exact:true}).click();
    await editor.getByLabel('Hva vil du lage?').fill('Fiktivt kontrollpunkt');
    await editor.getByRole('button',{name:'Lag forslag',exact:true}).click();
    await editor.getByRole('button',{name:'OK, utfør',exact:true}).waitFor();
    assert.equal(await editor.getByLabel('Tekst for sjekkpunkt 2',{exact:true}).count(),0);
    await editor.getByRole('button',{name:'OK, utfør',exact:true}).click();
    await editor.getByRole('button',{name:'Tilbake til skjema',exact:true}).click();
    assert.equal(await editor.getByLabel('Tekst for sjekkpunkt 2',{exact:true}).inputValue(),'Kontroller syntetisk merking');
    assert.equal(await editor.getByLabel('Bilde påkrevd').first().isChecked(),true);
    assert.deepEqual(await page.evaluate(()=>window.calls.map(({action,workflow})=>[action,workflow])),
      [['draft_workflow','checklist'],['check_workflow','checklist']]);
    await page.close();
  }
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    await page.getByRole('button',{name:'Åpne som support'}).click();
    assert.equal(await page.getByRole('region',{name:'Deltakere og tilganger'}).locator('.workspace-popup-help').count(),0);
    await page.getByRole('button',{name:'Åpne prosjekttilgang'}).click();
    const view = page.getByRole('region',{name:'Deltakere og tilganger'});
    const popup = view.locator('.workspace-popup-help');
    await popup.getByText('Hjelp',{exact:true}).click();
    await popup.getByRole('button',{name:'Bruk KI'}).click();
    const panel = page.locator('.pd-ai-side-panel');
    await panel.getByRole('button',{name:'Klargjør tilgangskladd'}).click();
    const role = panel.getByRole('combobox',{name:'Hvilken portal gjelder kladden?'});
    await role.selectOption('Kun lesetilgang');
    await panel.getByLabel('Velg en registrert mottaker').selectOption('kunde@example.invalid');
    await panel.getByRole('button',{name:'Se over tilgangskladden'}).click();
    await panel.getByText('Fiktiv kunde (kunde@example.invalid)',{exact:true}).waitFor();
    await panel.getByText('Kundeportal · Kun lesetilgang',{exact:true}).waitFor();
    await panel.getByRole('button',{name:'Rediger kladden'}).click();
    await role.selectOption('Underleverandør');
    await panel.getByLabel('Velg en registrert mottaker').selectOption('ue@example.invalid');
    await panel.getByLabel('Hva skal stå i meldingen?').fill('Syntetisk UE-melding');
    await panel.getByRole('button',{name:'Se over tilgangskladden'}).click();
    await panel.getByText('UE QA (ue@example.invalid)',{exact:true}).waitFor();
    await panel.getByText('Prosjekt QA',{exact:true}).waitFor();
    await panel.getByText('Gyldig til 30 dager etter låsing.',{exact:true}).waitFor();
    await panel.getByText(/bidra med dokumentasjon/).waitFor();
    const message = view.getByLabel('Melding i e-post med tilgangslink');
    assert.equal(await message.inputValue(),'Opprinnelig melding');
    await message.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(node,'Nyere manuell kladd');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('alert').getByText(/meldingen er endret/).waitFor();
    assert.equal(await message.inputValue(),'Nyere manuell kladd');
    await panel.getByRole('button',{name:'Rediger kladden'}).click();
    await panel.getByRole('button',{name:'Se over tilgangskladden'}).click();
    await page.evaluate(() => { window.company = 'firm-b'; });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('alert').getByText(/arbeidsfirmaet er endret/).waitFor();
    await page.evaluate(() => { window.company = 'firm-a'; });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('status').getByText(/Meldingen er lagt i kladden/).waitFor();
    assert.equal(await message.inputValue(),'Syntetisk UE-melding');
    assert.deepEqual(await page.evaluate(() => window.portalActions),[]);
    assert.deepEqual(await page.evaluate(() => window.calls),[]);
    await page.close();
  }
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    await page.getByRole('button',{name:'Åpne prosjektbeskrivelse'}).click();
    const view = page.getByRole('region',{name:'Prosjektbeskrivelse'});
    const panel = page.locator('.pd-ai-side-panel');
    if (width === 390) {
      await view.locator('.workspace-popup-help').getByText('Hjelp',{exact:true}).click();
      await view.getByRole('button',{name:'Bruk KI'}).click();
      await panel.getByRole('button',{name:'Bygg prosjektbeskrivelsen'}).click();
    } else {
      await page.locator('header').getByRole('button',{name:'Hjelp',exact:true}).click();
      await page.locator('.header-help-panel').getByRole('button',{name:'Spør KI',exact:true}).click();
      await panel.getByRole('button',{name:'Bygg prosjektbeskrivelsen'}).click();
    }
    await panel.getByLabel('Vil du begynne med en standardtekst?').selectOption({label:'Flisarbeid'});
    await panel.getByLabel('Hva skal leveres?').fill('Legg flis i et fiktivt prøverom.');
    await panel.getByLabel('Hva må kunde og UE vite før oppstart?').fill('Avklar adkomst før oppstart.');
    await panel.getByRole('button',{name:'Se over beskrivelsen'}).click();
    await panel.getByText(/Kunde og UE kan lese prosjektbeskrivelsen/).waitFor();
    const text = view.getByLabel('Beskrivelse / nødvendig prosjektinformasjon');
    assert.equal(await text.inputValue(),'Opprinnelig beskrivelse');
    await text.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(node,'Nyere beskrivelse');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('alert').getByText(/Beskrivelsen er endret/).waitFor();
    assert.equal(await text.inputValue(),'Nyere beskrivelse');
    await panel.getByRole('button',{name:'Rediger forslaget'}).click();
    await panel.getByRole('button',{name:'Se over beskrivelsen'}).click();
    await panel.getByRole('button',{name:'OK, utfør'}).click();
    await panel.getByRole('status').getByText(/Teksten er lagt i beskrivelseskladden/).waitFor();
    const description = await text.inputValue();
    assert.match(description,/^Nyere beskrivelse/);
    assert.match(description,/Prosjektet omfatter flisarbeid/);
    assert.match(description,/Legg flis i et fiktivt prøverom/);
    assert.match(description,/Avklar adkomst før oppstart/);
    assert.equal(await page.evaluate(() => window.calls.length),0);
    await page.close();
  }
  console.log('Project description: Chromium mobile/desktop, actual standard text, audience, protected current draft, append and no provider calls passed.');
  const switched = await browser.newPage();
  await switched.goto(url);
  await switched.getByRole('button',{name:'Åpne prosjekttilgang'}).click();
  const accessView = switched.getByRole('region',{name:'Deltakere og tilganger'});
  await accessView.locator('.workspace-popup-help').getByText('Hjelp',{exact:true}).click();
  await accessView.getByRole('button',{name:'Bruk KI'}).click();
  const pendingPanel = switched.locator('.pd-ai-side-panel');
  await pendingPanel.getByRole('button',{name:'Klargjør tilgangskladd'}).click();
  await pendingPanel.getByRole('combobox',{name:'Hvilken portal gjelder kladden?'}).selectOption('Underleverandør');
  await pendingPanel.getByLabel('Velg en registrert mottaker').selectOption('ue@example.invalid');
  await pendingPanel.getByLabel('Hva skal stå i meldingen?').fill('Svar fra gammel prosjektflate');
  await pendingPanel.getByRole('button',{name:'Se over tilgangskladden'}).click();
  await switched.evaluate(() => {window.pauseNextAiContext = true;});
  await pendingPanel.getByRole('button',{name:'OK, utfør'}).click();
  await switched.waitForFunction(() => typeof window.resumeAiContext === 'function');
  await switched.getByRole('button',{name:'Åpne som support'}).evaluate(button => button.click());
  await pendingPanel.waitFor({state:'detached'});
  await switched.evaluate(() => window.resumeAiContext());
  assert.equal(await accessView.getByLabel('Melding i e-post med tilgangslink').inputValue(),'Opprinnelig melding');
  await switched.close();
  console.log('Portal access draft: mobile/desktop, roles, recipients, stale and cross-firm apply, and no access commands passed.');
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    await page.getByRole('button',{name:'Åpne syntetisk bestilling og lager'}).click();
    const stocktake=page.getByRole('region',{name:'Syntetisk lager'});
    const order=page.getByRole('region',{name:'Syntetisk bestilling'});
    const panel=page.locator('.pd-ai-side-panel');
    if (width === 390) {
      await stocktake.locator('.workspace-popup-help summary').click();
      await stocktake.getByRole('button',{name:'Bruk KI'}).click();
    } else {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    }
    await panel.getByRole('button',{name:'Se hva som gjenstår i tellingen'}).click();
    await panel.getByText('Hylle B · Pauset',{exact:true}).waitFor();
    assert.equal(await panel.getByText('Hylle A',{exact:true}).count(),0);
    await panel.getByText(/Behandle varekladden/).waitFor();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    if (width > 390) {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
      await panel.getByRole('button',{name:'Tilbake til veiviservalg'}).click();
      await panel.getByRole('button',{name:'Sjekk bestillingskladden'}).click();
      await panel.getByText('Fyll inn mottakernavn.',{exact:true}).waitFor();
      await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
      await stocktake.locator('.workspace-popup-help summary').click();
    }
    await order.locator('.workspace-popup-help summary').click();
    await order.getByRole('button',{name:'Bruk KI'}).click();
    await panel.getByRole('button',{name:'Sjekk bestillingskladden'}).click();
    await panel.getByText(/opptil 4 tidligere spørsmål med svar fra denne samtalen/).waitFor();
    assert.equal(await panel.getByText(/Teksten fra PDF-en som vises ovenfor/).count(),0);
    await panel.getByText('Fyll inn mottakernavn.',{exact:true}).waitFor();
    await panel.getByText('Velg ønsket leveringsdato.',{exact:true}).waitFor();
    await panel.getByText('Fiktiv rørdel · Varenummer mangler',{exact:true}).waitFor();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByLabel('Syntetisk kladd med mangler').uncheck();
    await order.getByRole('button',{name:'Bruk KI'}).click();
    const showOrder=panel.getByRole('button',{name:'Sjekk bestillingskladden'});
    if (await showOrder.isVisible()) await showOrder.click();
    await panel.getByText(/Kladden har mottaker, leveringsadresse og gyldige antall/).waitFor();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await stocktake.getByRole('button',{name:'Bruk KI'}).click();
    const showStock=panel.getByRole('button',{name:'Se hva som gjenstår i tellingen'});
    if (width > 390 || await showStock.isVisible()) await showStock.click();
    await panel.getByText(/Kontroller deretter lageret/).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.calls),[]);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await page.close();
  }
  console.log('Commerce help: accurate quantity, recipient and warehouse status, draft and export guidance on mobile/desktop passed.');
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    const summary = page.getByRole('complementary',{name:'Produktdokumentasjon'});
    await page.getByRole('button',{name:'Les produktoversikt'}).click();
    assert.equal(await summary.locator('.workspace-popup-help').count(),0);
    await page.getByRole('button',{name:'Åpne produktoversikt'}).click();
    const shared = page.locator('.pd-ai-side-panel');
    const headerAi = page.locator('header').getByRole('button',{name:'Bruk KI',exact:true});
    await headerAi.click();
    await shared.getByRole('button',{name:'Se FDV-mangler',exact:true}).click();
    await shared.getByText('2 av 3 valgte produkter mangler en FDV- eller databladlenke.',{exact:true}).waitFor();
    await page.evaluate(()=>window.changeAccess('firm-b',true));
    await shared.waitFor({state:'detached'});
    await headerAi.click();
    await shared.getByRole('button',{name:'Tilbake til skjema'}).waitFor();
    assert.equal(await shared.getByRole('button',{name:'Se FDV-mangler',exact:true}).count(),0);
    await page.evaluate(()=>window.changeAccess('firm-a',true));
    await shared.waitFor({state:'detached'});
    await summary.locator('.workspace-popup-help summary').click();
    const trigger=summary.getByRole('button',{name:'Bruk KI'});
    await trigger.click();
    const panel=page.locator('.pd-ai-side-panel');
    await panel.getByRole('button',{name:'Se FDV-mangler'}).click();
    await panel.getByText('2 av 3 valgte produkter mangler en FDV- eller databladlenke.',{exact:true}).waitFor();
    await panel.getByText('Manuelt prøveprodukt',{exact:true}).waitFor();
    assert.equal(await panel.getByText('Produkt med datablad',{exact:true}).count(),0);
    assert.equal(await panel.getByText('Ikke valgt',{exact:true}).count(),0);
    await panel.getByRole('button',{name:'Åpne Flis'}).click();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByLabel('Kontrollert FDV-lenke').fill('https://example.invalid/datablad');
    await trigger.click();
    await panel.getByText('1 av 3 valgte produkter mangler en FDV- eller databladlenke.',{exact:true}).waitFor();
    assert.equal(await panel.getByText('Valgt prøveprodukt',{exact:true}).count(),0);
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByLabel('Testutvalg').uncheck();
    await trigger.click();
    await panel.getByText('Velg produktene som er brukt før du sjekker FDV.',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.calls.length),0);
    await page.close();
  }
  console.log('FDV guide: real summary and shared assistant, mobile/desktop, scope, live links, category action and no provider calls passed.');
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    await page.getByRole('button',{name:'Åpne prøveoverlevering'}).click();
    const summary=page.locator('details.ux-preview');
    await summary.locator(':scope > summary').click();
    await summary.locator('.workspace-popup-help summary').click();
    await summary.getByRole('button',{name:'Bruk KI'}).click();
    const panel=page.locator('.pd-ai-side-panel');
    await panel.getByRole('button',{name:'Se punkter før overlevering'}).click();
    await panel.getByText('Mangler signert overtagelse',{exact:true}).waitFor();
    await panel.getByRole('button',{name:'Legg til bildedokumentasjon'}).click();
    assert.equal(await page.evaluate(()=>window.deliveryTarget),'photo');
    await panel.getByRole('button',{name:'Åpne garantigrunnlaget'}).click();
    assert.equal(await page.evaluate(()=>window.deliveryTarget),'warranty');
    assert.deepEqual(await page.evaluate(()=>window.calls),[]);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await page.close();
  }
  console.log('Delivery help: product-derived points, warranty blockers and ordinary navigation passed.');
  for (const width of [390, 1366]) {
    const page = await browser.newPage({viewport:{width,height:840}});
    await page.goto(url);
    const panel=page.locator('.pd-ai-side-panel');
    await page.getByRole('button',{name:'Åpne prøverapport'}).click();
    const report=page.getByRole('dialog',{name:'Rapport og PDF'});
    const choice=report.locator('.ks-report-choice');
    async function openReportGuide() {
      const closedHelp=choice.locator('.workspace-popup-help:not([open]) summary');
      if (await closedHelp.count()) await closedHelp.click({timeout:8000});
      await choice.locator('.workspace-popup-help').getByRole('button',{name:'Bruk KI'}).click({timeout:8000});
      await panel.getByRole('button',{name:'Tilbake til skjema'}).waitFor({timeout:8000});
      const guide=panel.getByRole('button',{name:'Se valgte dokumenter'});
      if (await guide.isVisible()) await guide.click({timeout:8000});
    }
    async function closeReportGuide() {
      await panel.getByRole('button',{name:'Tilbake til skjema'}).click({timeout:8000});
    }
    const sharedEntry=choice.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI'});
    await sharedEntry.click();
    const shared=report.locator('.pd-ai-side-panel');
    if (width === 390) {
      await shared.getByRole('button',{name:'Se valgte dokumenter',exact:true}).click();
    } else {
      await shared.getByRole('textbox',{name:'Hva vil du ha hjelp med?'}).fill('Se valgte dokumenter');
      await shared.getByRole('button',{name:'Send spørsmål',exact:true}).click();
    }
    await shared.getByText('Dokumenter er ennå ikke valgt for rapportforhåndsvisningen.',{exact:true}).waitFor();
    await shared.getByRole('button',{name:'Tilbake til veiviservalg',exact:true}).click();
    await shared.getByRole('button',{name:'Se punkter før overlevering',exact:true}).click();
    await shared.getByText('Prosjektets oppfølgingspunkter',{exact:true}).waitFor();
    assert.equal(await shared.getByText('Dokumenter er ennå ikke valgt for rapportforhåndsvisningen.',{exact:true}).count(),0);
    await shared.getByRole('button',{name:'Tilbake til veiviservalg',exact:true}).click();
    await shared.getByRole('button',{name:'Se valgte dokumenter',exact:true}).click();
    await closeReportGuide();
    await openReportGuide();
    await panel.getByText('Dokumenter er ennå ikke valgt for rapportforhåndsvisningen.',{exact:true}).waitFor();
    await closeReportGuide();
    await choice.getByRole('button',{name:'Velg KS/HMS til rapport',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.reportChoice),'preview');
    await openReportGuide();
    await panel.getByRole('list',{name:'Valgte dokumentgrupper'}).getByText('SJA – sikker jobbanalyse · 2',{exact:true}).waitFor();
    assert.deepEqual(await panel.getByRole('list',{name:'Dokumenter som må vurderes'}).getByRole('listitem').allTextContents(),
      ['SJA uten signatur · 1','RUH som ikke er lukket · 1','Vernerunder eller risikovurderinger under arbeid · 1']);
    assert.equal(await panel.getByText('Syntetisk intern SJA',{exact:true}).count(),0);
    await closeReportGuide();
    await report.getByRole('button',{name:'Vis bare prosjektkontroller'}).click();
    await openReportGuide();
    await panel.getByText('Fullførte prosjektkontroller · 1',{exact:true}).waitFor({timeout:8000});
    assert.deepEqual(await panel.getByRole('list',{name:'Valgte dokumentgrupper'}).getByRole('listitem').allTextContents(),
      ['Fullførte prosjektkontroller · 1']);
    assert.equal(await panel.getByRole('list',{name:'Dokumenter som må vurderes'}).count(),0);
    await closeReportGuide();
    await report.getByRole('button',{name:'Bruk tomt prøvevalg'}).click();
    await openReportGuide();
    await panel.getByText('Ingen dokumenter er tatt med fra dokumentvelgeren.',{exact:true}).waitFor();
    await closeReportGuide();
    assert.deepEqual(await page.evaluate(()=>window.calls),[]);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await sharedEntry.click();
    await shared.getByText('Ingen dokumenter er tatt med fra dokumentvelgeren.',{exact:true}).waitFor();
    await page.evaluate(()=>window.changeAccess('firm-b',true));
    await shared.waitFor({state:'detached'});
    await sharedEntry.waitFor({state:'detached'});
    await page.evaluate(()=>window.changeAccess('firm-a',true));
    await sharedEntry.waitFor();
    const reportSummary=report.locator('details.ux-preview');
    await reportSummary.locator(':scope > summary').click();
    await reportSummary.locator('.workspace-popup-help summary').click();
    await reportSummary.getByRole('button',{name:'Bruk KI'}).click();
    await panel.getByRole('button',{name:'Se punkter før overlevering'}).click();
    await panel.getByRole('button',{name:'Åpne Avtalegrunnlag'}).click();
    await report.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>window.deliveryTarget),'contract');
    const documents=page.getByRole('region',{name:'Prøvevedlegg'});
    if (width===390) {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    } else {
      await documents.locator('.workspace-popup-help summary').click();
      await documents.getByRole('button',{name:'Bruk KI'}).click();
    }
    await panel.getByRole('button',{name:'Sjekk filnavnet før opplasting'}).click();
    const filename=panel.getByLabel('Hva heter filen du vil legge ved?');
    await filename.fill('  AVTALE – ØST.PDF ');
    await panel.getByRole('status').filter({hasText:'Samme filnavn finnes på 1 vedlegg'}).waitFor();
    const versions=panel.getByRole('list',{name:'Mulige andre versjoner'});
    await versions.getByText('Avtale – Øst_rev1.PDF',{exact:true}).waitFor();
    await filename.fill('Avtale – Øst_v2.pdf');
    await panel.getByRole('status').filter({hasText:'kan være andre versjoner'}).waitFor();
    assert.deepEqual(await versions.getByRole('listitem').allTextContents(),[
      'Avtale – Øst.pdf','Avtale – Øst_rev1.PDF','Avtale – Øst versjon B.pdf',
    ]);
    await filename.fill('Kontroll 2.pdf');
    await versions.waitFor({state:'detached'});
    await filename.fill('Revisjon B.pdf');
    await panel.getByRole('status').filter({hasText:'Ingen av de viste vedleggene'}).waitFor();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByRole('button',{name:'Les prøvemerknad'}).click();
    const handover=page.getByRole('region',{name:'Prøvemerknad'});
    const trigger=handover.locator('.workspace-popup-help');
    assert.equal(await trigger.count(),0);
    await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    await panel.getByRole('button',{name:'Tilbake til skjema'}).waitFor();
    assert.equal(await panel.getByRole('button',{name:'Klargjør merknadskladd'}).count(),0);
    assert.equal(await panel.getByRole('button',{name:'Sjekk filnavnet før opplasting'}).count(),0);
    await panel.getByRole('button',{name:'Tilbake til skjema'}).click();
    await page.getByRole('button',{name:'Åpne prøvemerknad'}).click();
    const text=page.getByLabel('Prosjektets merknadsfelt');
    if (width===390) {
      await trigger.locator('summary').click();
      await trigger.getByRole('button',{name:'Bruk KI'}).click();
    } else {
      await page.locator('header').getByRole('button',{name:'Bruk KI',exact:true}).click();
    }
    await panel.getByRole('button',{name:'Klargjør merknadskladd'}).click();
    await panel.getByLabel('Hva ble observert på sluttbefaringen?').fill('Fiktiv fuktprøve kontrollert.');
    await panel.getByLabel('Hva gjenstår, og hvem følger opp?').fill('Testleder kontrollerer fuger.');
    const review=panel.getByRole('button',{name:'Se over merknadskladden'});
    const confirm=panel.getByRole('button',{name:'OK, utfør'});
    await review.click();
    assert.equal(await text.inputValue(),'Eldre merknad');
    await text.evaluate(node => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(node,'Ny merknad i skjemaet');
      node.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'Overtagelsen er endret'}).waitFor();
    await panel.getByRole('button',{name:'Rediger forslaget'}).click();
    await review.click();
    await page.evaluate(()=>{window.company='firm-b';});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen eller arbeidsfirmaet er endret'}).waitFor();
    assert.equal(await text.inputValue(),'Ny merknad i skjemaet');
    await page.evaluate(()=>{window.company='firm-a';window.aiAllowed=false;});
    await confirm.click();
    await panel.getByRole('alert').filter({hasText:'KI-tilgangen eller arbeidsfirmaet er endret'}).waitFor();
    assert.equal(await text.inputValue(),'Ny merknad i skjemaet');
    await page.evaluate(()=>{window.aiAllowed=true;});
    await confirm.click();
    await panel.getByRole('status').filter({hasText:'Merknaden ligger i skjemaet'}).waitFor();
    assert.equal(await text.inputValue(),'Ny merknad i skjemaet\n\nSluttbefaring: Fiktiv fuktprøve kontrollert.\nVidere oppfølging: Testleder kontrollerer fuger.');
    assert.equal(await page.getByLabel('Overtagelsesdato').textContent(),'2026-12-01');
    assert.deepEqual(await page.evaluate(()=>window.calls),[]);
    assert.equal(await page.evaluate(()=>window.saves),0);
    await page.close();
  }
  console.log('Agreement and handover: modal navigation, filename checks, stale draft, cross-company, revoked KI and confirmation on mobile/desktop passed.');
  const withoutAi = await browser.newPage();
  await withoutAi.goto(url);
  await withoutAi.evaluate(() => { window.aiAllowed = false; });
  await withoutAi.getByRole('button', {name:'Åpne sjekklistesentral'}).click();
  await withoutAi.locator('.ks-checklists .workspace-popup-help').getByText('Hjelp', {exact:true}).click();
  await withoutAi.getByRole('button',{name:'Ny sjekkliste'}).waitFor();
  assert.equal(await withoutAi.getByRole('button',{name:'Bruk KI'}).count(),0);
  await withoutAi.close();
  console.log('Checklist copy: Chromium mobile/desktop, tenant and archived options, stale revision, revoked and absent KI, confirmation, new IDs and local draft passed.');
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 840 } });
    page.setDefaultTimeout(8000);
    await page.goto(url);
    await page.getByRole('button', { name: 'Åpne prosjektaktivering' }).click();
    const inForm = page.locator('form .workspace-ai-spot').getByRole('button', { name: 'Bruk KI' });
    const name = page.getByRole('textbox', { name: 'Prosjektnavn' });
    await name.fill('Usendt prosjektnavn');
    await inForm.click();
    const ai = page.locator('.pd-ai-side-panel');
    await page.locator('.workspace-ai-spot').getByText('Vil du at jeg skal gå gjennom prosjektoppsettet med deg?', { exact: true }).waitFor();
    await ai.getByRole('button', { name: 'Gå gjennom oppsettet' }).click();
    await ai.getByText(/Kontroller prosjektnavnet/).waitFor();
    assert.equal(await page.evaluate(() => window.calls.length), 0, 'local guidance does not invoke the model');
    await ai.getByRole('button', { name: 'Tilbake til skjema' }).click();
    await ai.waitFor({ state: 'detached' });
    await inForm.evaluate(node => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await inForm.evaluate(node => document.activeElement === node), true, 'return focuses the work surface entry');
    assert.equal(await name.inputValue(), 'Usendt prosjektnavn');
    await page.locator('header').getByRole('button', { name: 'Bruk KI' }).click();
    await ai.getByText(/Kontroller prosjektnavnet/).waitFor();
    await ai.getByRole('button', { name: 'Tilbake til skjema' }).click();
    await page.getByRole('button', { name: 'Hjelp', exact: true }).click();
    const helpDialog = page.locator('dialog.header-help-panel[open]');
    await helpDialog.getByRole('button', { name: 'Spør KI' }).click();
    await helpDialog.locator('.pd-ai-side-panel').getByText(/Kontroller prosjektnavnet/).waitFor();
    await helpDialog.locator('.pd-ai-side-panel textarea').press('Escape');
    assert.equal(await helpDialog.isVisible(), true, 'Escape closes AI before the help dialog');
    await helpDialog.getByRole('button', { name: 'Lukk hjelp' }).click();
    assert.equal(await name.inputValue(), 'Usendt prosjektnavn');
    await inForm.click();
    await ai.getByRole('button', {name:'Fyll ut prosjektkladden'}).click();
    const draftName = ai.getByRole('textbox', {name:'Hva skal prosjektet hete?'});
    assert.equal(await draftName.inputValue(), 'Usendt prosjektnavn');
    await draftName.fill('Kladd fra KI');
    await ai.getByRole('button', {name:'Neste spørsmål'}).click();
    await ai.getByRole('textbox', {name:'Bruker dere et prosjektnummer?'}).fill('QA-123');
    await ai.getByRole('button', {name:'Tilbake til skjema'}).click();
    await inForm.click();
    assert.equal(await ai.getByRole('textbox', {name:'Bruker dere et prosjektnummer?'}).inputValue(), 'QA-123');
    await ai.getByRole('button', {name:'Neste spørsmål'}).click();
    await ai.getByRole('textbox', {name:'Hvem skal stå som ansvarlig for prosjektet?'}).fill('Fiktiv ansvarlig');
    await ai.getByRole('button', {name:'Neste spørsmål'}).click();
    await ai.getByRole('textbox', {name:'Skal det stå en intern merknad til prosjektet?'}).fill('Fiktiv merknad');
    await ai.getByRole('button', {name:'Se over kladden'}).click();
    assert.equal(await name.inputValue(), 'Usendt prosjektnavn', 'proposal does not overwrite the project');
    await ai.getByRole('button', {name:'OK, utfør',exact:true}).click();
    await ai.getByText(/Prosjektkladden er klar/).waitFor();
    assert.equal(await name.inputValue(), 'Kladd fra KI');
    assert.equal(await page.getByRole('textbox',{name:'Prosjektnummer',exact:true}).inputValue(),'QA-123');
    assert.equal(await page.getByRole('textbox',{name:'Ansvarlig',exact:true}).inputValue(),'Fiktiv ansvarlig');
    assert.equal(await page.getByRole('textbox',{name:'Intern merknad ved aktivering'}).inputValue(),'Fiktiv merknad');
    assert.deepEqual(await page.evaluate(() => [window.calls.length,window.saves]),[0,0]);
    await ai.getByRole('button', {name:'Tilbake til skjema'}).click();
    await page.evaluate(() => window.changeAccess('firm-b', false));
    await inForm.waitFor({ state: 'detached' });
    assert.equal(await page.locator('header').getByRole('button', { name: 'Bruk KI' }).count(), 0);
    await page.getByRole('button', { name: 'Aktiver som prosjekt', exact: true }).click();
    assert.equal(await page.evaluate(() => window.saves), 1, 'usual activation still works');
    await page.close();
  }
  for (const [width, opener, title, area] of [
    [1366, 'Åpne prosjektpanel', 'Prosjektverktøy', 'sales'],
    [390, 'Åpne boligpanel', 'Boligoppgaver', 'sales'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 768 } });
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => console.error(error));
    await page.goto(url);
    await page.getByRole('button', { name: opener }).click();
    const dialog = page.getByRole('dialog', { name: title });
    const draft = dialog.getByRole('textbox', { name: 'Arbeidskladd' });
    await draft.fill('Ulagret testinnhold');
    const help = dialog.locator('summary').filter({ hasText: 'Hjelp' });
    await help.click();
    const ask = dialog.getByRole('button', { name: 'Spør KI' });
    await ask.click();
    const sidePanel = dialog.locator('.pd-ai-side-panel');
    await sidePanel.waitFor({ state: 'visible' });
    const surface = await sidePanel.boundingBox();
    const work = await dialog.boundingBox();
    assert(surface && work);
    if (width >= 961) {
      assert(work.x + work.width <= surface.x + 1, 'The desktop form remains beside AI');
    } else {
      assert.equal(surface.width, width, 'Mobile AI uses the screen width');
      assert.equal(await sidePanel.getAttribute('aria-modal'), 'true');
    }
    const question = dialog.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' });
    await question.fill('Testspørsmål');
    await question.press('Enter');
    await dialog.getByText('Eksempelsvar', { exact: true }).waitFor();
    const followUp = dialog.getByRole('textbox', { name: 'Still et oppfølgingsspørsmål' });
    assert.equal(await followUp.inputValue(), '');
    await followUp.fill('Oppfølging');
    await dialog.getByRole('button', { name: 'Send spørsmål' }).click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    const calls = await page.evaluate(() => window.calls);
    assert.deepEqual(calls.map(call => [call.action, call.workspace, call.openOfferDraft]), [['ask', area, false], ['ask', area, false]]);
    assert.deepEqual(calls[1].history, [{ question: 'Testspørsmål', answer: 'Eksempelsvar' }]);
    assert.equal(JSON.stringify(calls).includes('Ulagret testinnhold'), false);
    assert.equal(await page.evaluate(() => window.saves), 0);
    await followUp.press('Escape');
    assert(await dialog.isVisible());
    assert.equal(await draft.inputValue(), 'Ulagret testinnhold');
    await sidePanel.waitFor({ state: 'detached' });
    await ask.click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    await sidePanel.getByRole('button', { name: 'Tilbake til skjema' }).click();
    await sidePanel.waitFor({ state: 'detached' });
    await ask.click();
    await dialog.getByText('Oppfølging', { exact: true }).waitFor();
    await page.evaluate(() => window.changeAccess('firm-b', false));
  await dialog.getByText(/Tilgangen til Spør KI må tildeles av firmaadmin/).waitFor();
    assert.equal(await ask.count(), 0);
    await page.evaluate(() => window.changeAccess('firm-c', true));
    await ask.click();
    assert.equal(await dialog.getByText('Oppfølging', { exact: true }).count(), 0);
    await page.close();
  }
  const page = await browser.newPage();
  page.on('pageerror', error => console.error(error));
  await page.goto(url);
  await page.getByRole('button', { name: 'Verktøy og maler' }).click();
  const tools = page.getByRole('dialog', { name: 'KS/HMS-verktøy' });
  await tools.getByText('Hjelp', { exact: true }).click();
  await tools.getByRole('button', { name: 'Spør KI' }).click();
  const ksQuestion = tools.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' });
  await ksQuestion.fill('Hvor åpner jeg en ny sikker jobb-analyse i KS/HMS?');
  await ksQuestion.press('Enter');
  await tools.getByText('Eksempelsvar', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.calls.at(-1).workspace), 'kshms_tools');
  await tools.getByRole('button', { name: 'Tilbake til skjema' }).click();
  await tools.getByRole('button', { name: 'SJA', exact: true }).click();
  assert.equal(await page.evaluate(() => window.selectedTool), 'sja');
  await tools.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Åpne butikkhjelp' }).click();
  const shop = page.getByRole('dialog', { name: 'Butikkhjelp' });
  assert.equal(await shop.locator('summary').count(), 1);
  await shop.getByText('Hjelp', { exact: true }).click();
  await shop.getByRole('button', { name: 'Spør KI' }).click();
  const shopAi = shop.locator('.pd-ai-side-panel');
  await shopAi.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).fill('Uferdig butikkspørsmål');
  await shopAi.getByRole('button', { name: 'Skjul KI' }).click();
  await shopAi.waitFor({ state: 'detached' });
  await shop.getByRole('button', { name: 'Spør KI' }).click();
  assert.equal(await shopAi.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).inputValue(), 'Uferdig butikkspørsmål');
  await page.goto(url);
  await page.getByRole('button', { name: 'Åpne HMS-rutine' }).click();
  const routine = page.getByRole('dialog', { name: 'HMS-rutine' });
  const heading = routine.getByRole('textbox', { name: 'Rutinetittel' });
  await routine.getByRole('button', { name: 'Få forslag med AI' }).click();
  const proposal = routine.locator('.pd-ai-side-panel');
  await proposal.getByRole('textbox', { name: 'Hva vil du lage?' }).fill('Foreslå en ny overskrift');
  await proposal.getByRole('button', { name: 'Lag forslag' }).click();
  await proposal.locator('.company-ai-answer').getByText('Ny overskrift').waitFor();
  assert.equal(await heading.inputValue(), 'Opprinnelig tittel', 'The suggestion requires confirmation');
  await proposal.getByRole('button', { name: 'OK, utfør' }).click();
  await proposal.getByRole('button', { name: 'Vis i skjema' }).click();
  await proposal.waitFor({ state: 'detached' });
  assert.equal(await heading.inputValue(), 'Ny overskrift');
  assert.equal(await page.evaluate(() => window.saves), 0);
  for (const [width, workflow] of [[390,'sja'],[1280,'routine'],[390,'round'],[1280,'risk'],[390,'deviation_intake'],[1280,'deviation_follow_up']]) {
    await page.setViewportSize({width,height:850});
    await page.goto(url);
    await page.getByRole('button', {name:'Åpne felles KS/HMS-kladd'}).click();
    await routine.getByLabel('Velg kladd').selectOption(workflow);
    const trigger=routine.locator('.workspace-ai-spot').getByRole('button',{name:'Bruk KI',exact:true});
    await trigger.click();
    await proposal.getByRole('button',{name:'Lag forslag til KS/HMS-kladd',exact:true}).click();
    const prompt='Syntetisk instruks til '+workflow;
    await proposal.getByLabel('Hva vil du lage?').fill(prompt);
    await proposal.getByRole('button',{name:'Lag forslag',exact:true}).click();
    const confirm=proposal.getByRole('button',{name:'OK, utfør',exact:true});
    await confirm.waitFor();
    assert.equal(await heading.inputValue(),'Opprinnelig tittel');
    await confirm.click();
    await proposal.getByRole('button',{name:'Tilbake til skjema',exact:true}).click();
    assert.equal(await heading.inputValue(),'Ny overskrift');
    assert.deepEqual(await page.evaluate(()=>window.calls.slice(-2)),[
      {action:'draft_workflow',companyId:'firm-a',workflow,question:prompt},
      {action:'check_workflow',companyId:'firm-a',workflow},
    ]);
    assert.equal(await page.evaluate(()=>window.saves),0);
  }
  await page.setViewportSize({width:1280,height:850});
  await page.goto(url);
  await page.getByRole('button', { name: 'Åpne tilbudskladd' }).click();
  await page.getByRole('button', { name: 'Spør KI' }).click();
  const offerPanel = page.locator('.pd-ai-side-panel');
  const offerLines = page.getByRole('list', { name: 'Tilbudsposter' });
  await offerPanel.getByRole('textbox', { name: 'Hva vil du ha hjelp med?' }).fill('Lag et tilbud på pumpebytte.');
  await offerPanel.getByRole('button', { name: 'Send spørsmål' }).click();
  await offerPanel.getByText('Skal leveransen omfatte elektriker?', { exact: true }).waitFor();
  assert.equal(await offerPanel.getByRole('button', { name: /OK, utfør/ }).count(), 0);
  await offerPanel.getByRole('textbox', { name: 'Still et oppfølgingsspørsmål' }).fill('Elektriker inngår ikke.');
  await offerPanel.getByRole('button', { name: 'Send spørsmål' }).click();
  await offerPanel.getByRole('listitem').filter({ hasText: /Levere sirkulasjonspumpe/ }).last().waitFor();
  await offerPanel.getByText(/Varenr\. QA120/).waitFor();
  await offerPanel.getByText(/kr inkl\. mva\./).waitFor();
  assert.equal(await offerLines.getByRole('listitem').count(), 0);
  assert.equal(await page.evaluate(() => window.calls.at(-1).history[0].answer), 'Skal leveransen omfatte elektriker?');
  await offerPanel.getByRole('button', { name: 'OK, utfør – legg i tilbudskladden' }).click();
  await offerLines.getByText('Skifte sirkulasjonspumpe', { exact: true }).waitFor();
  assert.equal(await offerLines.getByRole('listitem').count(), 2);
  await offerPanel.getByRole('button', { name: 'Tilbake til skjema' }).click();
  await page.getByRole('button', { name: 'Bytt tilbudskladd' }).click();
  await page.getByRole('button', { name: 'Spør KI' }).click();
  assert.equal(await offerPanel.getByText('Skal leveransen omfatte elektriker?', { exact: true }).count(), 0);
  await page.evaluate(() => { window.aiContextFails = true; window.changeAccess('firm-a', true); });
  await page.getByText('Kunne ikke kontrollere KI-tilgangen akkurat nå.', {exact:true}).waitFor();
  assert.equal(await page.getByRole('button', {name:'Spør KI',exact:true}).count(), 0);
  await page.evaluate(() => { window.aiContextFails = false; });
  await page.getByRole('button', {name:'Sjekk KI-tilgang på nytt'}).click();
  await page.getByRole('button', {name:'Spør KI',exact:true}).waitFor();
  await page.evaluate(() => window.changeAccess('firm-a', false));
  await page.getByText('Tilgangen til Spør KI må tildeles av firmaadmin i firmaet du representerer.', {exact:true}).waitFor();
  assert.equal(await page.getByRole('button', {name:'Spør KI',exact:true}).count(), 0);
  assert.equal(await offerLines.getByRole('listitem').count(), 2, 'Access refresh preserves the offer draft');
  const testPdf = new jsPDF();
  testPdf.text('Testgrunnlag: Legge gulvflis og tilby mosaikk i dusjsonen.', 15, 20);
  const pdf = { name:'syntetisk-tilbud.pdf', mimeType:'application/pdf', buffer:Buffer.from(testPdf.output('arraybuffer')) };
  for (const [opener, title, templateKind] of [
    ['PDF generelt', 'Nytt generelt tilbud', 'store-offer-complete-v2'],
    ['PDF våtrom', 'Nytt våtromstilbud', undefined],
  ]) {
    await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
    await page.goto(url);
    await page.getByRole('button', {name:opener,exact:true}).click();
    const entry = page.getByRole('dialog', {name:title});
    await entry.locator('summary').filter({hasText:'Hjelp'}).click();
    await entry.getByRole('button', {name:'Spør KI',exact:true}).click();
    const panel = entry.locator('.pd-ai-side-panel');
    await panel.getByRole('textbox', {name:'Hva vil du ha hjelp med?'}).fill('Kan jeg laste opp en PDF som ny tilbudsmal?');
    await panel.getByRole('button', {name:'Send spørsmål'}).click();
    await panel.getByText(/Velg «Legg ved PDF» i dette panelet/).waitFor();
    assert.equal(await page.evaluate(() => window.calls.length), 0);
    await panel.getByLabel('Legg ved PDF', {exact:true}).setInputFiles(pdf);
    const source = panel.getByRole('textbox', {name:/Tekst fra syntetisk-tilbud/});
    await source.waitFor();
    assert.match(await source.inputValue(), /Testgrunnlag: Legge gulvflis/);
    assert.equal(await page.evaluate(() => window.calls.length), 0, 'Selecting a PDF only extracts text locally');
    await panel.getByRole('button', {name:'Lag forslag til firmamal'}).click();
    await panel.getByText('Legge gulvflis', {exact:true}).waitFor();
    assert.equal(await page.evaluate(() => window.savedTemplates.length), 0);
    await panel.getByRole('textbox', {name:'Navn på firmamalen'}).fill('QA firmamal');
    await page.evaluate(() => { window.aiMayDraft = false; });
    await panel.getByRole('button', {name:'Lagre som firmamal'}).click();
    await panel.getByRole('alert').filter({hasText:'Tilgangen eller arbeidsflaten er endret'}).waitFor();
    assert.equal(await page.evaluate(() => window.savedTemplates.length), 0);
    await page.evaluate(() => { window.aiMayDraft = true; });
    await panel.getByRole('button', {name:'Lagre som firmamal'}).click();
    await panel.getByText(/Firmamalen «QA firmamal» er lagret/).waitFor();
    const { table, values } = await page.evaluate(() => window.savedTemplates[0]);
    assert.equal(table, 'sales_offer_templates');
    assert.equal(values.company_id, 'firm-a');
    assert.equal(values.created_by, 'qa');
    assert.equal(values.name, 'QA firmamal');
    assert.equal(values.payload.templateKind, templateKind);
    assert.equal(values.payload.lines[0].description, 'Legge gulvflis');
    assert.equal(values.payload.lines[0].amount, '');
    assert.equal(values.payload.options[0].title, 'Mosaikk');
    assert.equal(await page.evaluate(() => window.saves), 0, 'PDF to template does not submit the offer form');
  }
  await page.goto(url);
  await page.getByRole('button', {name:'Åpne lagret tilbud'}).click();
  await page.getByRole('button', {name:'Spør KI',exact:true}).click();
  const copyPanel = page.locator('.pd-ai-side-panel');
  await copyPanel.getByRole('textbox', {name:'Hva vil du ha hjelp med?'}).fill('Lag et nytt tilbud basert på dette med 18 % tillegg, unntatt varelinjer med varenummer.');
  await copyPanel.getByRole('button', {name:'Send spørsmål'}).click();
  const percent = copyPanel.getByRole('textbox', {name:/Prisendring i prosent/});
  await percent.waitFor();
  assert.equal(await percent.inputValue(), '18');
  await copyPanel.getByText(/1 varelinjer med varenummer/).waitFor();
  const quantity = copyPanel.getByRole('textbox', {name:/Ny mengde i m² for Flis gulv/});
  await quantity.fill('4,5');
  await copyPanel.getByRole('button', {name:'Tilbake til skjema'}).click();
  await page.getByRole('button', {name:'Spør KI',exact:true}).click();
  assert.equal(await quantity.inputValue(), '4,5', 'Panel can be closed while retaining the review');
  assert.equal(await page.evaluate(() => window.savedCopies.length), 0);
  await page.evaluate(() => { window.aiMayDraft = false; });
  await copyPanel.getByRole('button', {name:/OK, utfør – opprett/}).click();
  await copyPanel.getByRole('alert').filter({hasText:'Tilgangen er endret'}).waitFor();
  assert.equal(await page.evaluate(() => window.savedCopies.length), 0);
  await page.evaluate(() => { window.aiMayDraft = true; });
  await copyPanel.getByRole('button', {name:/OK, utfør – opprett/}).click();
  await copyPanel.getByText('Ny tilbudskladd F-2026-0042 er opprettet.').waitFor();
  const [copy] = await page.evaluate(() => window.savedCopies);
  assert.equal(copy.table, 'sales_requests');
  assert.equal(copy.values.status, 'Tilbud');
  assert.equal(copy.values.payload.offerTotal, 5810);
  assert.deepEqual(copy.values.payload.offerLines.map(row=>[row.amount,row.quantity]), [['1180','4.5'],['500',undefined]]);
  assert.equal(copy.values.payload.publicOfferToken, undefined);
  assert.equal(copy.values.payload.offerAccepted, undefined);
  assert.equal(await page.evaluate(() => window.calls.length), 0, 'Offer changes are calculated locally');
  const storeAdjustment = await page.evaluate(() => window.previewOfferCopy({lines:[
    {id:'work',description:'Montering',amount:'720',storeUnitPriceInclVat:'1000',storeDiscountPercent:'10'},
    {id:'goods',description:'Servant',supplierProductNumber:'00042',amount:'500',storeUnitPriceInclVat:'625'},
    {id:'unknown-price',description:'Frakt',amount:''},
  ], options:[]}, {percentage:18,areaQuantities:{},storeOffer:true}));
  assert.equal(storeAdjustment.lines[0].storeUnitPriceInclVat, '1180');
  assert.equal(storeAdjustment.lines[0].amount, '849.6');
  assert.equal(storeAdjustment.lines[1].storeUnitPriceInclVat, '625');
  assert.deepEqual(storeAdjustment.missing, ['Frakt']);
  assert.equal(storeAdjustment.before, 1525);
  assert.equal(storeAdjustment.after, 1687);
  await page.goto(url + '?uten-tilgang');
  await page.getByRole('button', { name: 'Åpne prosjektpanel' }).click();
  const noScope = page.getByRole('dialog', { name: 'Prosjektverktøy' });
  assert.equal(await noScope.locator('summary').count(), 0);
  console.log('Workspace popup AI: mobile, desktop, draft, Escape, scoped follow-up, access and shop flow passed.');
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
  await fs.rm(temp, { recursive: true, force: true });
}
