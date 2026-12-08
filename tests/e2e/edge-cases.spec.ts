import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from './fixture';
import type { PracticeTest } from '../../src/types';

const unit: PracticeTest = JSON.parse(
  readFileSync('src/data/unit03.json', 'utf8'),
);
const textPart = unit.sections[2];
const choicePart = unit.sections[1];
const route = (partId: string, variation = 'A') =>
  `/#/practice/${unit.id}/${partId}/${variation}`;

test('respostas longas e marcação HTML são exibidas como texto sem quebrar o layout', async ({
  page,
}) => {
  await page.goto(route(textPart.id));
  const input = `${'x'.repeat(1000)}<img src=x onerror=alert(1)>`;
  await page.getByLabel('Sua resposta', { exact: true }).fill(input);
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(
    page.getByRole('heading', { name: 'Vamos entender a resposta' }),
  ).toBeVisible();
  await expect(page.locator('.answer-comparison strong').first()).toHaveText(
    input,
  );
  await expect(page.locator('.answer-comparison img')).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test('retorna à unidade, parte e variação selecionadas', async ({ page }) => {
  await page.goto(route(unit.sections[4].id, 'C'));
  await page.getByRole('link', { name: 'Voltar às partes' }).click();
  await expect(page.getByLabel('O que você quer praticar?')).toHaveValue(
    unit.id,
  );
  await expect(
    page.locator('.section-toggle[aria-expanded="true"]'),
  ).toContainText(unit.sections[4].title);
  await expect(
    page.getByRole('button', { name: 'Prática C', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Começar exercícios' }).click();
  await expect(page).toHaveURL(new RegExp(`/${unit.sections[4].id}/C$`));
});

test('revisões repetidas mantêm somente erros pendentes e refazer reinicia tudo', async ({
  page,
}) => {
  const questions = choicePart.variations.A;
  await page.goto(route(choicePart.id));
  for (const round of [0, 1, 2]) {
    const roundQuestions = round === 2 ? [questions[1]] : questions;
    for (const [i, q] of roundQuestions.entries()) {
      const correct = round === 2 || (round === 1 && i === 0);
      const value = correct
        ? q.answers[0]
        : q.options!.find((o) => !q.answers.includes(o))!;
      await page.getByRole('radio', { name: value, exact: true }).check();
      await page.getByRole('button', { name: 'Conferir resposta' }).click();
      await page
        .getByRole('button', {
          name:
            i === roundQuestions.length - 1
              ? 'Concluir prática'
              : 'Próxima questão',
        })
        .click();
    }
    if (round < 2) {
      await expect(page.locator('.completion-card')).toContainText(
        `Há ${2 - round}`,
      );
      await page
        .getByRole('button', { name: 'Revisar erros da sessão' })
        .click();
      await expect(page.locator('.question-prompt')).toBeFocused();
    }
  }
  await expect(
    page.getByRole('heading', { name: 'Prática concluída!' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Revisar erros da sessão' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Refazer esta prática' }).click();
  await expect(page.locator('.question-prompt')).toHaveText(
    questions[0].prompt,
  );
  await expect(page.locator('.question-prompt')).toBeFocused();
  await expect(page.locator('.progress-row')).toContainText('Questão 1 de 2');
});

test('armazenamento bloqueado não impede tema nem exercícios', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('Storage disabled');
    };
    Storage.prototype.setItem = () => {
      throw new Error('Storage disabled');
    };
  });
  await page.goto(route(textPart.id));
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page
    .getByLabel('Sua resposta', { exact: true })
    .fill(textPart.variations.A[0].answers[0]);
  await page.getByLabel('Sua resposta', { exact: true }).press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Isso mesmo!' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('sem síntese de voz mantém transcrição disponível', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'speechSynthesis');
  });
  await page.goto(route(unit.sections[0].id));
  await expect(
    page.getByRole('button', { name: 'Ouvir texto' }),
  ).toBeDisabled();
  await expect(page.getByRole('status')).toContainText(
    'A voz não está disponível',
  );
  await page.getByText('Ver transcrição', { exact: true }).click();
  await expect(
    page.getByText(unit.sections[0].variations.A[0].audioText!, {
      exact: true,
    }),
  ).toBeVisible();
});

test('arquivo independente funciona sem requisições externas e navega após reload', async ({
  page,
}) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().startsWith('http')) requests.push(r.url());
  });
  const url = pathToFileURL(resolve('dist/revisao-offline.html')).href;
  await page.goto(`${url}#/practice/${unit.id}/${textPart.id}/B`);
  await page
    .getByLabel('Sua resposta', { exact: true })
    .fill(textPart.variations.B[0].answers[0]);
  await page.getByRole('button', { name: 'Conferir resposta' }).click();
  await expect(
    page.getByRole('heading', { name: 'Isso mesmo!' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Sua resposta', { exact: true })).toHaveValue(
    '',
  );
  await page.getByRole('link', { name: 'Voltar às partes' }).click();
  await expect(
    page.getByRole('heading', { name: 'Vamos revisar?' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});

test('layout em 320 pixels com texto ampliado continua acessível', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = '32px';
      // Exercise the fallback font used when Segoe UI is unavailable (Linux CI).
      document.documentElement.style.fontFamily = 'Arial, sans-serif';
    });
  });
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).not.toBeInViewport();
  await skip.focus();
  await expect(skip).toBeInViewport();
  await page.getByLabel('O que você quer praticar?').focus();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.goto(route(unit.sections[4].id));
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('variantes linguísticas válidas são aceitas pela interface', async ({
  page,
}) => {
  for (const [file, id, answer] of [
    ['unit04.json', 'u4-p3-C-1', 'theater'],
    ['unit08.json', 'u8-p3-B-1', 'painting'],
    ['unit09.json', 'u9-p3-B-2', 'review'],
  ]) {
    const item: PracticeTest = JSON.parse(
      readFileSync(`src/data/${file}`, 'utf8'),
    );
    const section = item.sections[2];
    const variation = id.split('-')[2] as 'A' | 'B' | 'C';
    await page.goto(`/#/practice/${item.id}/${section.id}/${variation}`);
    for (const q of section.variations[variation]) {
      await page
        .getByLabel('Sua resposta', { exact: true })
        .fill(q.id === id ? answer : q.answers[0]);
      await page.getByRole('button', { name: 'Conferir resposta' }).click();
      await expect(
        page.getByRole('heading', { name: 'Isso mesmo!' }),
      ).toBeVisible();
      if (q.id === id) break;
      await page.getByRole('button', { name: 'Próxima questão' }).click();
    }
  }
});

test('síntese usa inglês e trata cancelamento, falha e nova tentativa', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = { calls: 0, text: '', lang: '', rate: 0 };
    Object.defineProperty(window, 'ttsTest', { value: state });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel: () => {},
        speak: (utterance: SpeechSynthesisUtterance) => {
          state.calls += 1;
          state.text = utterance.text;
          state.lang = utterance.lang;
          state.rate = utterance.rate;
          const error =
            state.calls === 1
              ? 'interrupted'
              : state.calls === 2
                ? 'synthesis-failed'
                : null;
          if (error && utterance.onerror)
            utterance.onerror.call(utterance, {
              error,
            } as SpeechSynthesisErrorEvent);
        },
      },
    });
  });
  await page.goto(route(unit.sections[0].id));
  const button = page.getByRole('button', { name: 'Ouvir texto' });
  await button.click();
  await expect(page.getByRole('status')).toHaveCount(0);
  const state = await page.evaluate(
    () =>
      (
        window as unknown as {
          ttsTest: { text: string; lang: string; rate: number };
        }
      ).ttsTest,
  );
  expect(state.text).toBe(unit.sections[0].variations.A[0].audioText);
  expect(state.lang).toBe('en-GB');
  expect(state.rate).toBeGreaterThan(0);
  await button.click();
  await expect(page.getByRole('status')).toContainText(
    'A voz não está disponível',
  );
  await button.click();
  await expect(page.getByRole('status')).toHaveCount(0);
});
