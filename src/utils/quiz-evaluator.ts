import type { Question, UserAnswer } from '../types/snbt';

export function isAnswerComplete(
  question: Question,
  answer: UserAnswer | null,
): boolean {
  if (!answer) return false;

  switch (question.type) {
    case 'single_choice':
      return answer.type === 'single_choice' && Boolean(answer.selectedKey);
    case 'complex_table':
      return (
        answer.type === 'complex_table' &&
        question.rows.every(
          (row) =>
            answer.selections[row.id] === 0 || answer.selections[row.id] === 1,
        )
      );
    case 'short_answer':
      return answer.type === 'short_answer' && answer.value.trim().length > 0;
  }
}

export function evaluateQuestionAnswer(
  question: Question,
  answer: UserAnswer | null,
): boolean {
  if (!answer) return false;

  switch (question.type) {
    case 'single_choice':
      return (
        answer.type === 'single_choice' &&
        answer.selectedKey === question.correctKey
      );
    case 'complex_table':
      return (
        answer.type === 'complex_table' &&
        question.rows.every(
          (row) => answer.selections[row.id] === row.correctColumnIndex,
        )
      );
    case 'short_answer': {
      if (answer.type !== 'short_answer') return false;
      const normalized = answer.value.trim().toLowerCase();
      return question.acceptedAnswers.some(
        (acc) => acc.trim().toLowerCase() === normalized,
      );
    }
  }
}
