export const companyAiHistoryTurns = 4;

export function recentCompanyAiHistory(turns) {
  if (!Array.isArray(turns)) return [];
  return turns.slice(-companyAiHistoryTurns)
    .filter(turn => typeof turn?.question === 'string' && typeof turn?.answer === 'string')
    .map(({ question, answer }) => ({ question: question.trim().slice(0, 1000), answer: answer.trim().slice(0, 1600) }))
    .filter(turn => turn.question && turn.answer);
}
