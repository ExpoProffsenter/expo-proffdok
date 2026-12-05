import React, { createContext, useContext, useState } from 'react';

const HelpContext = createContext(null);

export function useWorkspaceHelpScope() {
  return useContext(HelpContext);
}

export function WorkspaceHelpScope({ help, ...props }) {
  return <HelpContext.Provider value={help}><div {...props} /></HelpContext.Provider>;
}

export default function WorkspacePopupHelp({ workspace, label, assistantProps }) {
  const scope = useWorkspaceHelpScope();
  if (!scope?.userId || !scope.Assistant) return null;
  return <PopupHelp key={scope.key} Assistant={scope.Assistant} userId={scope.userId}
    workspace={workspace ?? scope.workspace} label={label ?? scope.label} assistantProps={assistantProps} />;
}

function PopupHelp({ Assistant, userId, workspace, label, assistantProps }) {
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
      <Assistant {...assistantProps} userId={userId} visible={open} workspace={workspace}
        workspaceLabel={label} embedded />
    </div>
  </details>;
}
