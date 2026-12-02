import React, {useLayoutEffect, useState} from "react";
import {createPortal} from "react-dom";
import residentCss from "./boligResident.css?inline";
import presentationCss from "./boligPortalPresentation.css?inline";
import choicesCss from "./boligPortalChoices.css?inline";

const page = '<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body></body></html>';

export default function BoligResidentFrame({title, onEscape, children}) {
  const [target, setTarget] = useState(null);
  useLayoutEffect(() => {
    if (!target) return;
    const style = target.ownerDocument.createElement("style");
    style.textContent = [residentCss, presentationCss, choicesCss].join("\n");
    target.ownerDocument.head.append(style);
    return () => style.remove();
  }, [target]);

  return <>
    <iframe className="bolig-resident-frame" title={title} srcDoc={page}
      onLoad={event => setTarget(event.currentTarget.contentDocument?.body ?? null)}/>
    {target && createPortal(<div onKeyDown={event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onEscape();
      }
    }}>{children}</div>, target)}
  </>;
}
