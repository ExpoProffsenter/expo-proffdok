import React, { createContext, useContext, useState } from 'react';
import CompanyAiHelp from './CompanyAiHelp.jsx';
import './workspacePopupHelp.css';

const HelpContext = createContext(null);

export function WorkspaceHelpScope({ help, ...props }) {
  return <HelpContext.Provider value={help}><div {...props} /></HelpContext.Provider>;
}

export default function WorkspacePopupHelp({ workspace, label }) {
  const scope = useContext(HelpContext);
  if (!scope?.userId) return null;
  return <PopupHelp key={scope.key} userId={scope.userId}
    workspace={workspace ?? scope.workspace} label={label ?? scope.label} />;
}

function PopupHelp({ userId, workspace, label }) {
  const [open, setOpen] = useState(false);
  return <details className="workspace-popup-help" onToggle={event => setOpen(event.currentTarget.open)}
    onClick={event => event.stopPropagation()} onKeyDownCapture={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary').focus();
    }}>
    <summary>Hjelp</summary>
    <div className="workspace-popup-help-content">
      <CompanyAiHelp userId={userId} visible={open} workspace={workspace}
        workspaceLabel={label} embedded />
    </div>
  </details>;
}
