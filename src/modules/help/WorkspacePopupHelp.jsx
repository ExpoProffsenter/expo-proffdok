import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';

const HelpContext = createContext(null);
const AiEntryContext = createContext(null);
const emptyGuides = [];

export function useWorkspaceAiEntry() {
  return useContext(AiEntryContext)?.entry;
}

export function useWorkspaceAiGuides() {
  return useContext(AiEntryContext)?.guides ?? emptyGuides;
}

export function WorkspaceAiSpot({ scopeKey, suggestion, companyId, userId, workspace }) {
  const scope = useWorkspaceHelpScope();
  const setEntry = useContext(AiEntryContext)?.setEntry;
  const host = useRef(null);
  useLayoutEffect(() => {
    if (!scope?.userId || (userId && userId !== scope.userId) || !setEntry || !host.current) return;
    const entry = { host: host.current, suggestion, scopeKey, companyId, workspace };
    setEntry(entry);
    return () => setEntry(current => current === entry ? null : current);
  }, [scope?.userId, setEntry, scopeKey, suggestion, companyId, userId, workspace]);
  return scope?.userId && <div ref={host} className="workspace-ai-spot" />;
}

export function useWorkspaceHelpScope() {
  return useContext(HelpContext);
}

export function WorkspaceHelpScope({ help, ...props }) {
  const [entry, setEntry] = useState(null);
  const [guides, setGuides] = useState(emptyGuides);
  return <HelpContext.Provider value={help}>
    <AiEntryContext.Provider value={{entry, setEntry, guides, setGuides}}><div {...props} /></AiEntryContext.Provider>
  </HelpContext.Provider>;
}

export default function WorkspacePopupHelp({ workspace, label, assistantProps, guideKey, guideCompanyId, guideWorkspace, registerOnly = false }) {
  const scope = useWorkspaceHelpScope();
  const setGuides = useContext(AiEntryContext)?.setGuides;
  const suggestion = assistantProps?.suggestion;
  useLayoutEffect(() => {
    if (!scope?.userId || !scope.Assistant || !guideKey || !suggestion?.guide || !setGuides ||
        (guideWorkspace && scope.workspace !== guideWorkspace)) return;
    const guide = { key: guideKey, suggestion, label, companyId: guideCompanyId };
    setGuides(current => [...current.filter(item => item.key !== guideKey), guide]);
    return () => setGuides(current => current.filter(item => item !== guide));
  }, [scope?.userId, scope?.Assistant, scope?.workspace, guideKey, suggestion, label, guideCompanyId, guideWorkspace, setGuides]);
  if (registerOnly || !scope?.userId || !scope.Assistant) return null;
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
