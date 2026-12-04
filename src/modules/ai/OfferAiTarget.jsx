import { useLayoutEffect, useRef } from 'react';
import { registerAiWorkspaceTarget } from './aiWorkspaceTarget.js';

export default function OfferAiTarget({ companyId, userId, onApply }) {
  const apply = useRef(onApply);
  useLayoutEffect(() => { apply.current = onApply; }, [onApply]);

  useLayoutEffect(() => registerAiWorkspaceTarget({
    workspace: 'sales', companyId, userId, applyTemplate: proposal => apply.current(proposal),
  }), [companyId, userId]);
  return null;
}
