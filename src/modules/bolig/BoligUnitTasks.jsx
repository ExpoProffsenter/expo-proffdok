import WorkspacePopupHelp from "../help/WorkspacePopupHelp.jsx";
import React, { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Package,
  Truck,
  ClipboardCheck,
  FileCheck2,
  ChevronRight,
  X,
  FileSignature,
  UserRound,
} from "lucide-react";
import "./boligUnitMessageIndicator.css";
import AssistedOrder from "./BoligAssistedOrder.jsx";
export default function BoligUnitTasks({
  unit,
  active,
  rooms,
  order,
  completion,
  quality,
  commerce,
  portal,
  portalIndicator,
  progress,
  inspection,
  assistance,
}) {
  const [assisting, setAssisting] = useState(false);
  const [panel, setPanel] = useState(null),
    dialog = useRef(null),
    opener = useRef(null);
  useEffect(() => {
    if (!active) {
      setPanel(null);
      setAssisting(false);
    }
  }, [active]);
  useEffect(() => {
    const node = dialog.current;
    if (panel) node?.showModal();
    else if (node?.open) {
      node.close();
      opener.current?.focus({ preventScroll: true });
    }
  }, [panel]);
  const titles = {
    inspection: "Befaring",
    rooms: "Rom, grunnpakke og tilvalgspakker",
    order: "Bestilling og levering",
    quality: "Sjekklister og dokumentasjon",
    finish: "Ferdigstilling",
    commerce: "Endringer og beboeraksept",
    portal: "Beboerportal",
    progress: "Fremdrift og varsler",
  };
  const open = (id, e) => {
    opener.current = e.currentTarget;
    if (id === "assistance") setAssisting(true);
    else setPanel(id);
  };
  const tile = (id, Icon, title, text) => (
    <button
      type="button"
      className="bolig-unit-task-card"
      aria-label={title}
      aria-describedby={id === "portal" && portalIndicator ? `bolig-unit-messages-${unit.id}` : undefined}
      aria-haspopup="dialog"
      onClick={(e) => open(id, e)}
    >
      <span className="bolig-unit-task-icon">
        <Icon size={23} />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
        {id === "portal" && portalIndicator}
      </span>
      <ChevronRight size={19} />
    </button>
  );
  return (
    <div className="bolig-unit-task-grid">
      {active && assistance && tile("assistance", UserRound, "Hjelp beboeren", "Se valgene, legg til varer og hjelp med bestilling")}
      {active && assistance && assisting && <AssistedOrder
        context={assistance.context} root={assistance.root} unit={unit}
        onClose={() => setAssisting(false)} onConfirmed={assistance.onConfirmed}/>}
      {inspection && tile("inspection", ClipboardList, "Befaring", "Notat, bilder og Badskisse")}
      {tile(
        "rooms",
        Package,
        "Rom, grunnpakke og tilvalgspakker",
        "Velg pakker og tilpass varer bare for denne boligen",
      )}
      {tile(
        "order",
        Truck,
        "Bestilling og levering",
        "Vareutvalg, send bestilling og registrer varemottak",
      )}
      {tile(
        "quality",
        ClipboardCheck,
        "Sjekklister og dokumentasjon",
        "Egne sjekklister, filer, FDV og ekstern protokoll",
      )}
      {progress &&
        tile(
          "progress",
          CalendarDays,
          "Fremdrift og varsler",
          "Planlagte datoer, faktisk utførelse og godkjente beboervarsler",
        )}
      {portal &&
        tile(
          "portal",
          UserRound,
          "Beboerportal",
          "Valgmuligheter, invitasjon, dokumentlenker og meldinger",
        )}
      {commerce &&
        tile(
          "commerce",
          FileSignature,
          "Endringer og beboeraksept",
          "Før og etter, avtalt pris og beboerens bekreftelse",
        )}
      {tile(
        "finish",
        FileCheck2,
        "Ferdigstilling",
        "Overtagelse og kontroll av boligens dokumentasjon",
      )}
      <dialog
        ref={dialog}
        className="bolig-dialog bolig-unit-work-dialog"
        aria-label={titles[panel] || "Arbeid med boligen"}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPanel(null);
        }}
      >
        <header>
          <div>
            <small>{unit.number} · Boligens arbeidsområde</small>
            <h2>{titles[panel]}</h2>
          </div>
          <button
            type="button"
            aria-label="Lukk boligens arbeidsområde"
            onClick={() => setPanel(null)}
          >
            <X size={20} />
          </button>
        </header>
        <WorkspacePopupHelp workspace="bolig" label="Boligprosjekter" />
        <div hidden={panel !== "rooms"}>{rooms}</div>
        <div hidden={panel !== "order"}>{order}</div>
        {panel === "inspection" && inspection}
        {panel === "quality" && quality}
        {panel === "commerce" && commerce}
        {panel === "portal" && portal}
        {panel === "progress" && progress}
        {panel === "finish" &&
          (completion || (
            <p>Åpne dokumentert ferdigstilling fra boligens arbeidsområde.</p>
          ))}
        <footer>
          <button type="button" onClick={() => setPanel(null)}>
            Tilbake til boligen
          </button>
        </footer>
      </dialog>
    </div>
  );
}
