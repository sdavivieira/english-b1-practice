import { describe, expect, it } from 'vitest';
import { gradeAnswer, normalizeAnswer, sessionScore } from '../src/engine';
import { validateBank } from '../src/schema';
import type { Question } from '../src/types';

const q: Question = {
  id: 'q',
  type: 'text',
  prompt: 'Complete the gap.',
  answers: ['has not arrived', "hasn't arrived"],
  explanation: 'Resultado no presente.',
  rule: 'have/has + particípio',
  example: 'He has not arrived.',
  maxWords: 3,
};
describe('Correção determinística', () => {
  it('normaliza espaços, caixa e apóstrofo tipográfico', () => {
    expect(normalizeAnswer('  HASN’T   arrived  ')).toBe("hasn't arrived");
    expect(gradeAnswer(q, '  HAS NOT   ARRIVED ')).toBe(true);
  });
  it('aceita apenas alternativas cadastradas, sem aproximar grafia ou significado', () => {
    expect(gradeAnswer(q, "hasn't arrived")).toBe(true);
    for (const input of [
      'has arrived',
      'has not arived',
      'had not arrived',
      '',
      ' ',
    ])
      expect(gradeAnswer(q, input)).toBe(false);
  });
  it('aplica limite de palavras e palavra obrigatória', () => {
    expect(
      gradeAnswer(
        { ...q, answers: ['he has not arrived'] },
        'he has not arrived',
      ),
    ).toBe(false);
    expect(gradeAnswer({ ...q, requiredWord: 'not' }, "hasn't arrived")).toBe(
      false,
    );
    expect(gradeAnswer({ ...q, requiredWord: 'not' }, 'has not arrived')).toBe(
      true,
    );
  });
  it('não atribui nota automática a produção livre', () => {
    expect(gradeAnswer({ ...q, type: 'self' }, 'has not arrived')).toBe(false);
  });
  it('calcula resultado sem divisão por zero', () => {
    expect(sessionScore([])).toEqual({ correct: 0, total: 0, percent: 0 });
    expect(sessionScore([true, false, true])).toEqual({
      correct: 2,
      total: 3,
      percent: 67,
    });
  });
});
const fixture = () => [
  {
    id: 'unit',
    title: 'Unit',
    description: 'Review',
    sections: [
      {
        id: 'part',
        title: 'Part',
        topic: 'Grammar',
        summary: 'Summary',
        formula: 'Rule',
        examples: ['Example'],
        sourceParts: 'Part V',
        variations: {
          A: [{ ...q, id: 'a' }],
          B: [{ ...q, id: 'b' }],
          C: [{ ...q, id: 'c' }],
        },
      },
    ],
  },
];
describe('Validação de conteúdo', () => {
  it('rejeita IDs duplicados', () => {
    const bank = fixture();
    bank[0].sections[0].variations.B[0].id = 'a';
    expect(() => validateBank(bank)).toThrow();
  });
  it('rejeita respostas ausentes e explicações vazias', () => {
    const bank = fixture();
    bank[0].sections[0].variations.A[0].answers = [];
    expect(() => validateBank(bank)).toThrow();
    const empty = fixture();
    empty[0].sections[0].variations.A[0].explanation = '';
    expect(() => validateBank(empty)).toThrow();
  });
  it('rejeita alternativas duplicadas ou sem gabarito', () => {
    const bank = fixture();
    bank[0].sections[0].variations.A[0] = {
      ...q,
      id: 'a',
      type: 'choice',
      options: ['a', ' A '],
    };
    expect(() => validateBank(bank)).toThrow();
    bank[0].sections[0].variations.A[0].options = ['a', 'b'];
    expect(() => validateBank(bank)).toThrow();
  });
  it('rejeita gabaritos que excedem o limite de palavras', () => {
    const bank = fixture();
    bank[0].sections[0].variations.A[0].maxWords = 1;
    expect(() => validateBank(bank)).toThrow();
  });
});
