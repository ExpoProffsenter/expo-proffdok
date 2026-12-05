import React, {useState} from "react";
import CompanyAiHelp from "../help/CompanyAiHelp.jsx";
import {assistedManualProductQuestion, assistedProductQuestion} from './boligAssistedProductQuestion.mjs';
import {assistedOrderHelp} from "../../../supabase/functions/_shared/product-help.mjs";

export default function BoligAssistedHelp({userId, choosingUnit = false, readOnly = false, onProductQuestion, children}) {
  const [open, setOpen] = useState(false);

  return <details className="bolig-assisted-help" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Hjelp</summary>
    {readOnly ? <p>Denne visningen er skrivebeskyttet. Logg inn med prosjekttilgang for å hjelpe beboeren med valg og bestilling.</p> : <>
      {choosingUnit ? <>
        <p>Søk etter boligen eller velg den fra listen. Åpne «Hjelp beboeren med bestilling» for å gå gjennom grunnpakke og tilvalg sammen.</p>
        <p>For å bruke «Spør KI» må du ha fått AI-tilgang i firmaet du representerer.</p>
      </> : <ol>{assistedOrderHelp.steps.map(step => <li key={step}>{step}</li>)}</ol>}
      <CompanyAiHelp userId={userId} visible={open}
        workspace={assistedOrderHelp.workspace} workspaceLabel={assistedOrderHelp.label}
        onWorkspaceQuestion={onProductQuestion && (question => {
          const request = assistedManualProductQuestion(question) || assistedProductQuestion(question);
          return request && onProductQuestion(request);
        })}/>
      {children}
    </>}
  </details>;
}
