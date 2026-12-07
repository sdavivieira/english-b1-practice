import { expect, type Page } from '@playwright/test';
import { test } from './fixture';
import { readFileSync, readdirSync } from 'node:fs';
import type { PracticeTest, Question, Section } from '../../src/types';

const units: PracticeTest[] = readdirSync('src/data')
  .filter((n) => /^unit\d+\.json$/.test(n))
  .sort()
  .map((n) => JSON.parse(readFileSync(`src/data/${n}`, 'utf8')));
const unit = () => units[0];
const part = (type: 'choice' | 'text') =>
  unit().sections.find((s) => s.variations.A[0].type === type)!;
const path = (section: Section, variation = 'A') =>
  `/#/practice/${unit().id}/${section.id}/${variation}`;
async function answer(page: Page, q: Question, value = q.answers[0]) {
  if (q.type === 'choice')
    await page.getByRole('radio', { name: value, exact: true }).check();
  else await page.getByLabel('Sua resposta', { exact: true }).fill(value);
  await page
    .getByRole('button', { name: 'Conferir resposta', exact: true })
    .click();
}

test('seleciona unidade, parte, resumo e variação', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Vamos revisar?' }),
  ).toBeVisible();
  await page
    .getByLabel('O que você quer praticar?')
    .selectOption(units[units.length - 1].id);
  await expect(
    page.getByText(units[units.length - 1].description, { exact: true }),
  ).toBeVisible();
  await page.getByText('Ver resumo do conteúdo', { exact: true }).click();
  await expect(page.locator('.study-content')).toBeVisible();
  await page.getByRole('button', { name: 'Prática C', exact: true }).click();
  await page.getByRole('link', { name: 'Começar exercícios' }).click();
  await expect(page).toHaveURL(/\/C$/);
  await expect(
    page.getByRole('button', { name: 'Conferir resposta' }),
  ).toBeDisabled();
});

test('corrige, conclui, revisa erros e começa outra variação', async ({
  page,
}) => {
  const section = part('choice');
  const questions = section.variations.A;
  await page.goto(path(section));
  const wrong = questions[0].options!.find(
    (o) => !questions[0].answers.includes(o),
  )!;
  await answer(page, questions[0], wrong);
  await expect(
    page.getByRole('heading', { name: 'Vamos entender a resposta' }),
  ).toBeVisible();
  await expect(
    page.getByText(questions[0].explanation, { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('radio').first()).toBeDisabled();
  await page.getByRole('button', { name: 'Próxima questão' }).click();
  await answer(page, questions[1]);
  await expect(
    page.getByRole('heading', { name: 'Isso mesmo!' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Concluir prática' }).click();
  await expect(
    page.getByText('Há 1 questão para revisar.', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Revisar erros da sessão' }).click();
  await expect(
    page.getByRole('heading', { name: questions[0].prompt, exact: true }),
  ).toBeVisible();
  await answer(page, questions[0]);
  await page.getByRole('button', { name: 'Concluir prática' }).click();
  await expect(
    page.getByRole('heading', { name: 'Prática concluída!' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Revisar erros da sessão' }),
  ).toHaveCount(0);
  await page.getByRole('link', { name: 'Experimentar prática B' }).click();
  await expect(
    page.getByRole('heading', {
      name: section.variations.B[0].prompt,
      exact: true,
    }),
  ).toBeVisible();
});

test('resposta textual normalizada e sessão reiniciada no reload', async ({
  page,
}) => {
  const section = part('text');
  const question = section.variations.A[0];
  await page.goto(path(section));
  await answer(page, question, `  ${question.answers[0].toUpperCase()}  `);
  await expect(
    page.getByRole('heading', { name: 'Isso mesmo!' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Sua resposta', { exact: true })).toHaveValue(
    '',
  );
  await expect(
    page.getByRole('button', { name: 'Conferir resposta' }),
  ).toBeDisabled();
});

test('listening identificado e transcrição acessível', async ({ page }) => {
  const section = unit().sections.find((s) => s.variations.A[0].audioText)!;
  await page.goto(path(section));
  await expect(
    page.getByText('Voz sintética do navegador', { exact: true }),
  ).toBeVisible();
  await page.getByText('Ver transcrição', { exact: true }).click();
  await expect(
    page.getByText(section.variations.A[0].audioText!, { exact: true }),
  ).toBeVisible();
});

test('tema, teclado, rota inválida e layout sem rolagem horizontal', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Pular para o conteúdo' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.goto('/#/practice/missing/part/A');
  await expect(
    page.getByRole('heading', { name: 'Não encontramos esta prática.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(
    page.getByRole('heading', { name: 'Vamos revisar?' }),
  ).toBeVisible();
});

test('todas as unidades e partes abrem uma sessão válida', async ({ page }) => {
  for (const item of units)
    for (const section of item.sections) {
      await page.goto(`/#/practice/${item.id}/${section.id}/C`);
      await expect(
        page.getByRole('heading', {
          name: section.variations.C[0].prompt,
          exact: true,
        }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
});
