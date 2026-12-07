import { z } from 'zod';
import { normalizeAnswer, gradeAnswer } from './engine';
import type { PracticeTest } from './types';

const nonempty = z.string().trim().min(1);
export const questionSchema = z
  .object({
    id: nonempty,
    type: z.enum(['choice', 'text', 'self']),
    prompt: nonempty,
    options: z.array(nonempty).min(2).optional(),
    answers: z.array(nonempty),
    explanation: nonempty,
    rule: nonempty,
    example: nonempty,
    passage: nonempty.optional(),
    audioText: nonempty.optional(),
    rubric: z.array(nonempty).optional(),
    maxWords: z.number().int().positive().optional(),
    requiredWord: nonempty.optional(),
  })
  .superRefine((q, ctx) => {
    const error = (message: string) =>
      ctx.addIssue({ code: 'custom', message });
    if (q.type !== 'self' && !q.answers.length) error('Questão sem resposta.');
    if (q.type === 'self' && !q.rubric?.length)
      error('Autoavaliação sem critérios.');
    if (q.type === 'choice') {
      if (!q.options) error('Alternativas ausentes.');
      else {
        if (new Set(q.options.map(normalizeAnswer)).size !== q.options.length)
          error('Alternativas duplicadas.');
        if (q.answers.length !== 1 || !q.options.includes(q.answers[0]))
          error('Gabarito incompatível com alternativas.');
      }
    }
    if (q.type !== 'self' && q.answers.some((a) => !gradeAnswer(q, a)))
      error('Gabarito viola as regras da questão.');
  });
const sectionSchema = z.object({
  id: nonempty,
  title: nonempty,
  topic: nonempty,
  summary: nonempty,
  formula: nonempty,
  examples: z.array(nonempty).min(1),
  sourceParts: nonempty,
  variations: z.object({
    A: z.array(questionSchema).min(1),
    B: z.array(questionSchema).min(1),
    C: z.array(questionSchema).min(1),
  }),
});
export const bankSchema = z
  .array(
    z.object({
      id: nonempty,
      title: nonempty,
      description: nonempty,
      sections: z.array(sectionSchema).min(1),
    }),
  )
  .min(1)
  .superRefine((bank, ctx) => {
    const ids = new Set<string>();
    const add = (id: string) => {
      if (ids.has(id))
        ctx.addIssue({ code: 'custom', message: `ID duplicado: ${id}` });
      ids.add(id);
    };
    for (const test of bank) {
      add(test.id);
      const sections = new Set<string>();
      for (const section of test.sections) {
        if (sections.has(section.id))
          ctx.addIssue({
            code: 'custom',
            message: `Parte duplicada: ${test.id}/${section.id}`,
          });
        sections.add(section.id);
        for (const questions of Object.values(section.variations))
          for (const question of questions) add(question.id);
      }
    }
  });

export function validateBank(input: unknown): PracticeTest[] {
  return bankSchema.parse(input);
}
