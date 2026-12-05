import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const popup = 'dialog[open], [role="dialog"][aria-modal="true"]';
const openedEvent = 'expo-proffdok-ai-panel-opened';
const panelControls = 'textarea, input, select, button, a[href], summary, [tabindex="0"]';

export default function AiSidePanel({ open, onClose, triggerRef, title = 'Spør KI', returnLabel = 'Tilbake til skjema', children }) {
  const [host, setHost] = useState(null);
  const panel = useRef(null);
  const closeButton = useRef(null);
  const headingId = useId();
  const close = useRef(onClose);
  close.current = onClose;

  const hidePanel = useCallback(() => {
    close.current();
    const trigger = triggerRef.current;
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected && trigger.getClientRects().length) trigger.focus({ preventScroll: true });
    });
  }, [triggerRef]);

  useEffect(() => {
    setHost(open ? triggerRef.current?.closest(popup) || document.body : null);
  }, [open, triggerRef]);

  useEffect(() => {
    if (!open || !host || !panel.current) return;
    const surface = panel.current;
    const media = window.matchMedia('(max-width: 960px)');
    const updatePresentation = () => {
      surface.setAttribute('role', media.matches ? 'dialog' : 'complementary');
      if (media.matches) surface.setAttribute('aria-modal', 'true');
      else surface.removeAttribute('aria-modal');
    };
    const keydown = event => {
      const focused = document.activeElement;
      if ((focused?.closest(popup) ?? document.body) !== host && !surface.contains(focused)) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        hidePanel();
      } else if (event.key === 'Tab' && media.matches) {
        const controls = [...surface.querySelectorAll(panelControls)]
          .filter(node => !node.matches(':disabled') && node.getClientRects().length);
        const first = controls[0], last = controls.at(-1);
        if (!surface.contains(focused) || (event.shiftKey ? focused === first : focused === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    };
    const hideOtherPanel = event => {
      if (event.detail !== surface) close.current();
    };
    document.dispatchEvent(new CustomEvent(openedEvent, { detail: surface }));
    document.addEventListener(openedEvent, hideOtherPanel);
    updatePresentation();
    closeButton.current?.focus({ preventScroll: true });
    media.addEventListener('change', updatePresentation);
    document.addEventListener('keydown', keydown, true);
    return () => {
      document.removeEventListener('keydown', keydown, true);
      document.removeEventListener(openedEvent, hideOtherPanel);
      media.removeEventListener('change', updatePresentation);
    };
  }, [open, host, hidePanel]);

  if (!open || !host) return null;
  return createPortal(
    <aside ref={panel} className="pd-ai-side-panel" aria-labelledby={headingId}
      onClick={event => event.stopPropagation()}>
      <header className="pd-ai-side-header">
        <h2 id={headingId}>{title}</h2>
        <button ref={closeButton} type="button" className="secondary" aria-label="Skjul KI" onClick={hidePanel}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="pd-ai-side-content">{children}</div>
      <footer className="pd-ai-side-footer">
        <button type="button" className="secondary" onClick={hidePanel}>{returnLabel}</button>
      </footer>
    </aside>,
    host,
  );
}
