import type { Question, UserAnswer } from '../types/snbt';

const FRACTION_RE = /^([+-]?\d+(?:[.,]\d+)?)\s*\/\s*([+-]?\d+(?:[.,]\d+)?)$/;
const ID_THOUSAND_DEC_RE = /^[+-]?[1-9]\d{0,2}(?:\.\d{3})+,\d+$/;
const DOT_THOUSAND_INT_RE = /^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/;
const SIMPLE_NUMBER_RE = /^[+-]?\d+(?:[.,]\d+)?$/;
const FLOAT_EPSILON = 1e-6;

export function normalizeShortText(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function parseNumericToken(
  raw: string,
  allowDotThousands = false,
): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fracMatch = FRACTION_RE.exec(trimmed);
  if (fracMatch) {
    const num = Number(fracMatch[1].replace(',', '.'));
    const den = Number(fracMatch[2].replace(',', '.'));
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    const val = num / den;
    return Number.isFinite(val) ? val : null;
  }

  if (/\s/.test(trimmed)) return null;

  if (ID_THOUSAND_DEC_RE.test(trimmed)) {
    const val = Number(trimmed.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(val) ? val : null;
  }

  if (allowDotThousands && DOT_THOUSAND_INT_RE.test(trimmed)) {
    const val = Number(trimmed.replace(/\./g, ''));
    return Number.isFinite(val) ? val : null;
  }

  if (SIMPLE_NUMBER_RE.test(trimmed)) {
    const val = Number(trimmed.replace(',', '.'));
    return Number.isFinite(val) ? val : null;
  }

  return null;
}

export function isShortAnswerMatch(
  userInput: string,
  acceptedAnswer: string,
): boolean {
  const userNorm = normalizeShortText(userInput);
  const acceptedNorm = normalizeShortText(acceptedAnswer);
  if (!userNorm || !acceptedNorm) return false;
  if (userNorm === acceptedNorm) return true;

  const acceptedNum = parseNumericToken(acceptedAnswer, false);
  if (acceptedNum === null) return false;

  const allowDotThousands =
    Number.isInteger(acceptedNum) && Math.abs(acceptedNum) >= 1000;
  const userNum = parseNumericToken(userInput, allowDotThousands);
  if (userNum === null) return false;

  return Math.abs(userNum - acceptedNum) <= FLOAT_EPSILON;
}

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
      return question.acceptedAnswers.some((acc) =>
        isShortAnswerMatch(answer.value, acc),
      );
    }
  }
}
