import { describe, expect, it } from 'vitest';
import { tests } from '../src/data';
import { validateBank } from '../src/schema';
import { gradeAnswer } from '../src/engine';

describe('Banco completo', () => {
  it('valida as unidades 1–12 e as 180 séries curtas', () => {
    expect(() => validateBank(tests)).not.toThrow();
    expect(tests.map((unit) => unit.id)).toEqual(
      Array.from({ length: 12 }, (_, index) => `unit-${index + 1}`),
    );
    expect(tests.flatMap((t) => t.sections)).toHaveLength(60);
    expect(
      tests.flatMap((t) =>
        t.sections.flatMap((s) => Object.values(s.variations).flat()),
      ),
    ).toHaveLength(360);
  });
  for (const unit of tests)
    for (const section of unit.sections) {
      it(`${unit.title} / ${section.title}: gabaritos consistentes e variações diferentes`, () => {
        const all = Object.values(section.variations).flat();
        expect(all).toHaveLength(6);
        expect(
          new Set(
            all.map(
              (q) => `${q.prompt}\n${q.audioText || ''}\n${q.passage || ''}`,
            ),
          ).size,
        ).toBe(6);
        for (const question of all) {
          for (const answer of question.answers)
            expect(gradeAnswer(question, answer), question.id).toBe(true);
          for (const option of question.options || [])
            expect(gradeAnswer(question, option)).toBe(
              question.answers.includes(option),
            );
          expect(question.explanation.length).toBeGreaterThan(20);
        }
      });
    }
});
