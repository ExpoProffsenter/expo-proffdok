import { useLayoutEffect, useRef } from 'react';
import { registerAiWorkspaceTarget } from './aiWorkspaceTarget.js';

export default function OfferAiTarget({ companyId, userId, onApply, onQuestion }) {
  const callbacks = useRef({ onApply, onQuestion });
  const canApply = Boolean(onApply);
  useLayoutEffect(() => { callbacks.current = { onApply, onQuestion }; }, [onApply, onQuestion]);

  useLayoutEffect(() => registerAiWorkspaceTarget({
    workspace: 'sales', companyId, userId,
    applyTemplate: canApply ? proposal => callbacks.current.onApply?.(proposal) : null,
    onQuestion: question => callbacks.current.onQuestion?.(question),
  }), [companyId, userId, canApply]);
  return null;
}
