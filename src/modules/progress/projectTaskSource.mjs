export function readProjectTaskExcerpt(excerpt) {
  return excerpt.split(/\r?\n/).flatMap((text, index) => {
    const match = text.match(/^\s*(?:(?:[-*•]|\d{1,3}[.)])\s+)?(?:oppgave|tiltak|aksjon)\s*:\s*(.+)$/iu);
    if (!match) return [];
    const [, task, deadline] = match[1].match(/^(.*?)(?:\s*;\s*frist\s*:\s*(.*))?$/isu);
    return [{line:index+1, text:text.trim(), title:task.trim(), deadline:deadline?.trim() || ''}];
  });
}
