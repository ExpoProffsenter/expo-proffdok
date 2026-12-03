import { buildResidentChoiceSheet } from "../src/modules/bolig/boligResidentChoiceSheet.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import {
  buildResidentNoticePdf,
  downloadResidentNotice,
} from "../src/modules/bolig/boligResidentNoticePdf.mjs";
import { registerAppSupabaseClient } from "../src/modules/access/appSupabaseClientRegistry.js";
const engine = await import(process.env.KSHMS_JSPDF_NODE_PATH || "jspdf"),
  JsPDF = engine.jsPDF || engine.default?.jsPDF;
const context = {
    user_id: "qa",
    company_id: "firm",
    enabled: true,
    role: "manager",
  },
  notice = {
    id: "notice",
    task_id: "task",
    title: "Etterjustering av rosett",
    body: "Vi kommer for å etterjustere rosetten. Avtal tilgang med kontaktpersonen.",
    planned_start: "2026-10-29",
    planned_end: "2026-10-30",
    basis: "b1",
    current: true,
    valid: true,
    recipient: "resident-secret@example.invalid",
  },
  task = {
    id: "task",
    unit_number: "H0101",
    address: "Demoparken 101",
    active: true,
    archived: false,
  },
  contact = {
    name: "DEMO Prosjektleder",
    phone: "00 00 00 00",
    email: "pilot@example.invalid",
  };
let checks = 0;
const eq = (a, b, m) => {
  assert.deepEqual(a, b, m);
  checks++;
};
const path = "/tmp/bolig-pilot-beboervarsel.pdf";
const pdf = buildResidentNoticePdf(JsPDF, {
  project: "DEMO Boligpilot",
  notice,
  task,
  contact,
  now: new Date("2026-10-23T12:00:00Z"),
});
fs.writeFileSync(path, Buffer.from(pdf.output("arraybuffer")));
const text = execFileSync("pdftotext", ["-layout", path, "-"], {
  encoding: "utf8",
});
for (const s of [
  "Beboervarsel",
  "H0101",
  "Demoparken 101",
  "29.10.2026",
  "30.10.2026",
  "DEMO Prosjektleder",
  "pilot@example.invalid",
  "Godkjent varsel",
])
  eq(text.includes(s), true, s + " in actual PDF bytes");
eq(
  text.includes("resident-secret"),
  false,
  "Resident recipient is not printed on public notice",
);
eq(pdf.getNumberOfPages(), 1, "Normal notice fits one A4 page");
const draft = buildResidentNoticePdf(JsPDF, {
  project: "QA",
  notice: { ...notice, valid: false },
  task,
  contact,
});
fs.writeFileSync(
  "/tmp/bolig-pilot-beboervarsel-utkast.pdf",
  Buffer.from(draft.output("arraybuffer")),
);
eq(
  execFileSync("pdftotext", ["/tmp/bolig-pilot-beboervarsel-utkast.pdf", "-"], {
    encoding: "utf8",
  }).includes("UTKAST"),
  true,
  "Draft is visibly marked",
);
const long = buildResidentNoticePdf(JsPDF, {
  project: "Langt navn ".repeat(20),
  notice: { ...notice, body: "Avtal tilgang og rydd området. ".repeat(65) },
  task,
  contact,
});
eq(long.getNumberOfPages() > 1, true, "Maximum-size body paginates");
let saved = 0,
  read = 0,
  stale = false,
  current = true,
  deny = false;
registerAppSupabaseClient({
  rpc: async () => {
    read++;
    return deny
      ? { error: { code: "42501", message: "Tilgang tilbakekalt" } }
      : {
          data: {
            context,
            root_id: "root",
            unit_id: null,
            notices: [{ ...notice, basis: stale ? "changed" : "b1" }],
            tasks: [task],
          },
        };
  },
});
class ExportPDF {
  constructor(...args) {
    const doc = new JsPDF(...args);
    doc.save = () => {
      saved++;
    };
    return doc;
  }
}
const groupPath = "/tmp/bolig-composer-final-group.pdf";
const groupNotice = {
  ...notice,
  task_id: null,
  group_id: "group",
  paper_ready: true,
  valid: false,
  audience_label: "Oppgang A – Demoparken 101",
};
const logo =
  "data:image/png;base64," +
  fs
    .readFileSync("public/brands/ringside-rorleggerbedrift.png")
    .toString("base64");
const groupPdf = buildResidentNoticePdf(JsPDF, {
  project: "DEMO Boligpilot",
  notice: groupNotice,
  contact,
  profile: { companyName: "Ringside AS" },
  logo,
});
fs.writeFileSync(groupPath, Buffer.from(groupPdf.output("arraybuffer")));
const groupText = execFileSync("pdftotext", [groupPath, "-"], {
  encoding: "utf8",
});
eq(
  groupText.includes("UTKAST"),
  false,
  "Deliberate paper action creates final notice without digital approval",
);
eq(groupText.includes("Ringside AS"), true, "Company identity in final paper");
eq(groupText.includes("Oppgang A"), true, "Whole entrance shown");
eq(
  groupText.includes("resident-secret"),
  false,
  "Final group paper contains no resident recipient",
);
eq(groupPdf.getNumberOfPages(), 1, "Branded group notice fits A4");
const args = {
  context,
  root: { id: "root", title: "QA" },
  notice,
  contact,
  isCurrent: () => current,
  loadPdf: async () => ({ jsPDF: ExportPDF }),
  loadProfile: async () => ({ companyId: "firm", companyName: "QA Bedrift" }),
};
await downloadResidentNotice(args);
eq(saved, 1, "Fresh authorized data downloads once");
eq(read, 2, "Plan revalidated after lazy PDF engine loaded");
await assert.rejects(
  () =>
    downloadResidentNotice({
      ...args,
      contact: { name: "QA", phone: "", email: "" },
    }),
  /telefon eller e-post/,
);
checks++;
stale = true;
await assert.rejects(() => downloadResidentNotice(args), /endret/);
checks++;
eq(saved, 1, "Stale notice never downloads");
stale = false;
await downloadResidentNotice({
  ...args,
  loadPdf: async () => {
    current = false;
    return { jsPDF: ExportPDF };
  },
});
eq(saved, 1, "Scope change during lazy loading fences download");
current = true;
deny = true;
await assert.rejects(() => downloadResidentNotice(args), /Tilgang tilbakekalt/);
checks++;
eq(saved, 1, "Revoked access fences download");
current = true;
deny = false;
stale = false;
const member2 = {
  ...groupNotice,
  id: "n2",
  basis: "b2",
  unit_number: "H0202",
  address: "Demoparken 101",
  current: true,
};
registerAppSupabaseClient({
  rpc: async () => ({
    data: {
      context,
      root_id: "root",
      unit_id: null,
      tasks: [],
      notices: [{ ...groupNotice, current: true }, member2],
    },
  }),
});
await downloadResidentNotice({
  ...args,
  notice: { ...groupNotice, current: true },
  notices: [{ ...groupNotice, current: true }, member2],
});
eq(saved, 2, "General notice PDF validates full audience without fake task");
await assert.rejects(
  () =>
    downloadResidentNotice({
      ...args,
      notice: { ...groupNotice, current: true },
      notices: [
        { ...groupNotice, current: true },
        { ...member2, basis: "stale" },
      ],
    }),
  /endret/,
);
checks++;
eq(saved, 2, "Changed member prevents download of entire common notice");
const sheetPath = "/tmp/bolig-pilot-valgark.pdf";
const baseOffer = {id:"base", title:"Grunnpakke", goods:[
  {key:"wall",name:"Prosjektflis vegg",quantity:1,unit:"post"},
  {key:"sink",name:"Servant",quantity:1,unit:"stk"},
]};
const installationOption = (id, title) => ({id, title, total_cents:0,
  goods:[{key:id,name:title,quantity:1,unit:"jobb",section_name:"Speil og speilskap"}]});
const remountTitle = "Remontering av eksisterende speil";
const ownTitle = "Montering av egeninnkjøpt speil";
const newTitle = "Nytt speil med lys";
const paper = buildResidentChoiceSheet(JsPDF, {
  profile: {companyName:"QA Rørlegger"},
  logo: `data:image/png;base64,${fs.readFileSync("public/expo-logo.png").toString("base64")}`,
  sheet: {project:"QA Boligprosjekt",number:"H0101",address:"QA 2",deadline:"2027-07-18T10:00:00Z",
    combine_base_id:"base", offers:[baseOffer,
      {id:"wall-choice",title:"Grå grunnflis",goods:[],included_choice_key:"wall",total_cents:0},
      installationOption("new-mirror",newTitle), installationOption("own-mirror",ownTitle),
      installationOption("remount-mirror",remountTitle),
      ...Array.from({length:53}, (_,x)=>({id:`opt-${x}`,title:`Yacht flis alternativ ${x}`,total_cents:185800,
        goods:[{key:`good-${x}`,name:`Yacht flis alternativ ${x}`,sku:"91601",quantity:3,unit:"m²",section_name:"Expo / Fliser"}]}))]},
});
fs.writeFileSync(sheetPath, Buffer.from(paper.output("arraybuffer")));
const printText = execFileSync("pdftotext", ["-layout",sheetPath,"-"], {encoding:"utf8"});
for (const phrase of ["H0101","QA Boligprosjekt","Grå grunnflis","Servant","18.07.2027","12:00","91601","1 858,00","Yacht flis alternativ 52"]) {
  eq(printText.replace(/\s/g," ").includes(phrase), true, phrase);
}
eq(paper.getNumberOfPages()>1,true,"Choice sheet flows across A4 pages");
const plainSheet = printText.replace(/\s+/g," ");
const mountPositions = [remountTitle,ownTitle,newTitle].map(title => plainSheet.indexOf(title));
eq(mountPositions[0]>=0 && mountPositions[0]<mountPositions[1] && mountPositions[1]<mountPositions[2],true,
  "Printed options show refitting before installing resident-purchased equipment, followed by the other choices");
eq(String(paper.output()).includes("/Subtype /Image"),true,"Choice sheet embeds the company logo");
eq((printText.match(/Valgark for gjennomgang/g)||[]).length,paper.getNumberOfPages());
console.log(
  `PASS resident notice PDF: ${checks} assertions; actual text/privacy/pagination/draft, fresh read, changed plan, scope and revoked access. ${path}`,
);
