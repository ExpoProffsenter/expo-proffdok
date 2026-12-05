export function readProjectTaskExcerpt(excerpt) {
  return excerpt.split(/\r?\n/).flatMap((text, index) => {
    const match = text.match(/^\s*(?:(?:[-*•]|\d{1,3}[.)])\s+)?(?:oppgave|tiltak|aksjon)\s*:\s*(.+)$/iu);
    if (!match) return [];
    const [, task, deadline] = match[1].match(/^(.*?)(?:\s*;\s*frist\s*:\s*(.*))?$/isu);
    return [{line:index+1, text:text.trim(), title:task.trim(), deadline:deadline?.trim() || ''}];
  });
}

export function readProjectTaskPdfPages(pages, filename) {
  return pages.flatMap(({number,text}) => readProjectTaskExcerpt(text)
    .map(candidate => ({...candidate, page:number, filename})));
}

export function projectTaskSourceLabel(source) {
  return source.page
    ? `${source.filename}, side ${source.page}`
    : `Referatutdrag, linje ${source.line}`;
}
