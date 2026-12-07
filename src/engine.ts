import type { Question } from './types';

/** Preserve spelling and internal punctuation: never use fuzzy matching to grade. */
export function normalizeAnswer(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[‘’]/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('en');
}

export function gradeAnswer(question: Question, input: string): boolean {
  if (question.type === 'self') return false;
  const answer = normalizeAnswer(input);
  if (!answer) return false;
  if (question.maxWords && answer.split(' ').length > question.maxWords)
    return false;
  if (
    question.requiredWord &&
    !answer.split(' ').includes(normalizeAnswer(question.requiredWord))
  )
    return false;
  return question.answers.some((valid) => normalizeAnswer(valid) === answer);
}

export function sessionScore(results: boolean[]): {
  correct: number;
  total: number;
  percent: number;
} {
  const correct = results.filter(Boolean).length;
  return {
    correct,
    total: results.length,
    percent: results.length ? Math.round((correct / results.length) * 100) : 0,
  };
}
