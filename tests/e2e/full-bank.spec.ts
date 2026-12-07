import { expect, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import type { PracticeTest, Question } from '../../src/types';
import { test } from './fixture';

const units: PracticeTest[] = readdirSync('src/data')
  .filter((name) => /^unit\d+\.json$/.test(name))
  .sort()
  .map((name) => JSON.parse(readFileSync(`src/data/${name}`, 'utf8')));

async function expectNoHorizontalOverflow(page: Page, context: string) {
  const dimensions = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(dimensions.content, context).toBeLessThanOrEqual(dimensions.viewport);
}

async function completeQuestion(page: Page, question: Question) {
  await expect(page.locator('.question-prompt')).toHaveText(question.prompt);
  await expect(page.getByRole('heading', { name: 'Isso mesmo!' })).toHaveCount(
    0,
  );
  await expect(page.getByText('Resposta correta', { exact: true })).toHaveCount(
    0,
  );
  const check = page.getByRole('button', {
    name: 'Conferir resposta',
    exact: true,
  });
  await expect(check).toBeDisabled();
  await expectNoHorizontalOverflow(page, `${question.id}: antes da correção`);

  if (question.type === 'choice') {
    await expect(page.getByRole('radio')).toHaveCount(question.options!.length);
    await page
      .getByRole('radio', { name: question.answers[0], exact: true })
      .check();
  } else {
    expect(
      question.type,
      'O banco inicial contém apenas escolha e texto.',
    ).toBe('text');
    await page
      .getByLabel('Sua resposta', { exact: true })
      .fill(question.answers[0]);
  }

  await expect(check).toBeEnabled();
  await check.click();
  await expect(
    page.getByRole('heading', { name: 'Isso mesmo!' }),
  ).toBeVisible();
  await expect(
    page.locator('.feedback').getByText(question.explanation, { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Conferir resposta' }),
  ).toHaveCount(0);
  if (question.type === 'choice') {
    for (const radio of await page.getByRole('radio').all()) {
      await expect(radio).toBeDisabled();
    }
    await expect(
      page.getByText('Resposta correta', { exact: true }),
    ).toBeVisible();
  } else {
    await expect(
      page.getByLabel('Sua resposta', { exact: true }),
    ).toHaveAttribute('readonly', '');
    await expect(
      page.getByText('Resposta esperada', { exact: true }),
    ).toBeVisible();
  }
  await expectNoHorizontalOverflow(page, `${question.id}: depois da correção`);
}

for (const unit of units) {
  test(`${unit.title}: conclui as 15 sessões e corrige as 30 questões`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(120_000);
    const runtimeErrors: string[] = [];
    page.on('pageerror', (error) => runtimeErrors.push(error.message));
    const completedQuestions: string[] = [];
    let completedSessions = 0;

    for (const section of unit.sections) {
      for (const variation of ['A', 'B', 'C'] as const) {
        await test.step(`${section.title} / Prática ${variation}`, async () => {
          const questions = section.variations[variation];
          await page.goto(`/#/practice/${unit.id}/${section.id}/${variation}`);
          for (const [index, question] of questions.entries()) {
            await expect(page.locator('.progress-row')).toContainText(
              `Questão ${index + 1} de ${questions.length}`,
            );
            await completeQuestion(page, question);
            completedQuestions.push(question.id);
            await page
              .getByRole('button', {
                name:
                  index + 1 === questions.length
                    ? 'Concluir prática'
                    : 'Próxima questão',
                exact: true,
              })
              .click();
          }

          await expect(
            page.getByRole('heading', {
              name: 'Prática concluída!',
              exact: true,
            }),
          ).toBeVisible();
          await expect(page.locator('.completion-card')).toContainText(
            `Você concluiu ${questions.length} exercícios.`,
          );
          await expect(
            page.getByRole('button', { name: 'Revisar erros da sessão' }),
          ).toHaveCount(0);
          const next = variation === 'A' ? 'B' : variation === 'B' ? 'C' : 'A';
          await expect(
            page.getByRole('link', { name: `Experimentar prática ${next}` }),
          ).toHaveAttribute(
            'href',
            `#/practice/${unit.id}/${section.id}/${next}`,
          );
          await expectNoHorizontalOverflow(
            page,
            `${section.id}/${variation}: fim`,
          );
          completedSessions += 1;
        });
      }
    }

    expect(completedSessions).toBe(15);
    expect(completedQuestions).toHaveLength(30);
    expect(new Set(completedQuestions).size).toBe(30);
    expect(runtimeErrors).toEqual([]);
    await testInfo.attach('cobertura-da-unidade.json', {
      body: JSON.stringify({
        unit: unit.id,
        completedSessions,
        completedQuestions,
      }),
      contentType: 'application/json',
    });
  });
}
