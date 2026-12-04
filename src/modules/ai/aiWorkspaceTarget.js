let target = null;
const listeners = new Set();

function publish(next) {
  target = next;
  listeners.forEach(listener => listener());
}

export function registerAiWorkspaceTarget(next) {
  publish(next);
  return () => { if (target === next) publish(null); };
}

export function getAiWorkspaceTarget() {
  return target;
}

export function subscribeAiWorkspaceTarget(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
