import React, { useState } from "react";
import { useWorkspaceHelpScope } from "../help/WorkspacePopupHelp.jsx";

export default function BoligWorkspaceAiHelp({ workspace, label, onQuestion }) {
  const [open, setOpen] = useState(false);
  const help = useWorkspaceHelpScope();
  if (!help?.userId || !help.Assistant) return null;
  const Assistant = help.Assistant;
  return <details className="workspace-popup-help" onToggle={event => setOpen(event.currentTarget.open)}
    onClick={event => event.stopPropagation()} onKeyDownCapture={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary").focus();
    }}>
    <summary>Hjelp</summary>
    <div className="workspace-popup-help-content">
      <Assistant key={help.key} userId={help.userId} visible={open} workspace={workspace}
        workspaceLabel={label} embedded onWorkspaceQuestion={onQuestion} />
    </div>
  </details>;
}
