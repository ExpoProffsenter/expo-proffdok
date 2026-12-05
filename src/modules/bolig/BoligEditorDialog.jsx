import WorkspacePopupHelp from "../help/WorkspacePopupHelp.jsx";
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function BoligEditorDialog({
  title,
  busy,
  onClose,
  children,
  className = "",
  suspended = false,
  help = true,
  helpWorkspace = "bolig",
  helpLabel = "Boligprosjekter",
  helpAssistantProps,
}) {
  const dialog = useRef(null);
  // A removed native dialog cannot reliably restore focus itself. Capture the
  // actual opener before showModal, and restore only after React removes it.
  useLayoutEffect(() => {
    const opener = document.activeElement;
    return () => queueMicrotask(() => {
      if (!opener?.isConnected || opener.disabled || !opener.getClientRects().length) return;
      // A deliberate navigation or a newly opened dialog wins over this return.
      if (document.activeElement !== document.body && document.activeElement !== opener) return;
      if ([...document.querySelectorAll('dialog[open]')].some(node => !node.contains(opener))) return;
      opener.focus({ preventScroll: true });
    });
  }, []);
  useEffect(() => {
    const node = dialog.current;
    if (suspended) node.close?.();
    else node.showModal?.();
    return () => node.close?.();
  }, [suspended]);
  return createPortal(
    <dialog
      ref={dialog}
      className={`bolig-dialog bolig-catalog-dialog ${className}`}
      aria-label={title}
      hidden={suspended}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!busy) onClose();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button
          type="button"
          aria-label={`Lukk ${title.toLocaleLowerCase("nb")}`}
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </header>
      {help && <WorkspacePopupHelp workspace={helpWorkspace} label={helpLabel} assistantProps={helpAssistantProps} />}
      {children}
    </dialog>,
    document.body,
  );
}
