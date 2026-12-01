import { expect, test, type Page } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';
import {
  toPublicQuestion,
  type AttemptSnapshot,
  type TheoryResult,
  type TheoryTicket,
} from '@zdaj/shared';
import { studySequence } from '../../apps/web/src/study-progress';
import { examStudyGuides } from '../../packages/content/src/index';
import { officialQuestions } from '../../packages/content/src/official-questions';

async function restoreAttempts(page: Page, attempts: AttemptSnapshot[]) {
  const backup = {
    format: 'zdaj-egzamin-inf',
    version: 2,
    exportedAt: new Date().toISOString(),
    attempts,
    level: 'beginner',
    completedLessons: [],
    learning: {},
  };
  await page.goto('/moje-prace');
  await page.locator('input[type=file]').setInputFiles({
    name: 'postep.zip',
    mimeType: 'application/zip',
    buffer: Buffer.from(zipSync({ 'postep.json': strToU8(JSON.stringify(backup)) })),
  });
  await expect(page.getByRole('status')).toContainText('Wczytano kopię');
}

test('a learner restores a mistake, corrects it and passes the recheck two local days later', async ({
  page,
}) => {
  const source = officialQuestions[0]!;
  const question = toPublicQuestion(source);
  const selectedOptionId = question.options.find(({ id }) => id !== source.correctOptionId)!.id;
  const date = new Date(Date.now() - 60_000).toISOString();
  const snapshot: AttemptSnapshot = {
    id: 'theory-review-e2e',
    kind: 'theory',
    title: 'Poprzednia seria CKE',
    mode: 'trening',
    level: 'beginner',
    createdAt: date,
    updatedAt: date,
    submittedAt: date,
    deadlineAt: null,
    ticket: { id: 'theory-review-e2e', token: 'local-theory-review-ticket', deadlineAt: null },
    questions: [question],
    answers: { [question.id]: selectedOptionId },
    hintCount: 0,
    theoryResult: {
      correct: 0,
      total: 1,
      percentage: 0,
      passed: false,
      submittedAt: date,
      results: [
        {
          question,
          selectedOptionId,
          correctOptionId: source.correctOptionId,
          correct: false,
          explanation: source.explanation,
          optionExplanations: Object.fromEntries(
            source.options.map(({ id, explanation }) => [id, explanation]),
          ),
        },
      ],
    },
  };
  await restoreAttempts(page, [snapshot]);
  const review = page.getByRole('button', { name: 'Powtórz błędy', exact: true });
  await page.goto('/teoria');
  await expect(review).toBeVisible();
  await page.goto('/moje-prace');
  const started = page.waitForResponse((response) =>
    response.url().endsWith('/api/v1/theory/start'),
  );
  await review.click();
  const payload = (await (await started).json()) as TheoryTicket;
  expect(payload.questions.map(({ id }) => id)).toEqual([question.id]);
  await expect(page.getByRole('heading', { name: 'Powtórka błędów CKE' })).toBeVisible();
  const correctIndex = question.options.findIndex(({ id }) => id === source.correctOptionId);
  const correctAnswer = page.getByRole('radio', { name: `Odpowiedź ${'ABCD'[correctIndex]}` });
  await correctAnswer.check();
  const submitted = page.waitForResponse((response) => response.url().endsWith('/submit'));
  await page.getByRole('button', { name: 'Oddaj i zobacz wynik' }).click();
  const result = (await (await submitted).json()) as TheoryResult;
  await expect(page.getByRole('heading', { name: 'Omówienie odpowiedzi' })).toBeVisible();
  await page.goto('/moje-prace');
  await expect(page.getByText('Poprzednia seria CKE', { exact: true })).toBeVisible();
  await expect(review).toHaveCount(0);

  const due = await page.evaluate((submittedAt) => {
    const date = new Date(submittedAt);
    date.setDate(date.getDate() + 2);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }, result.submittedAt);
  await page.clock.install({ time: due - 60_000 });
  await page.goto('/nauka');
  const plan = page.getByRole('region', { name: 'Plan nauki' });
  await expect(plan.getByRole('link', { name: 'Otwórz krótkie ćwiczenie' })).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(review).toBeVisible();

  // The browser clock is now two days ahead. Align the submission date with it.
  await page.route('**/api/v1/theory/*/submit', async (route) => {
    const response = await route.fetch();
    const result = (await response.json()) as TheoryResult;
    await route.fulfill({
      response,
      json: { ...result, submittedAt: new Date(due + 1_000).toISOString() },
    });
  });
  await page.goto('/teoria');
  await expect(review).toBeVisible();
  await review.click();
  await correctAnswer.check();
  await page.getByRole('button', { name: 'Oddaj i zobacz wynik' }).click();
  await expect(page.getByRole('heading', { name: 'Omówienie odpowiedzi' })).toBeVisible();
  await page.goto('/moje-prace');
  await expect(page.locator('.attempt-row')).toHaveCount(3);
  await expect(review).toHaveCount(0);
});

test('a learner starts with a chosen topic and continues a saved practical lesson without a date', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/nauka');
  const plan = page.getByRole('region', { name: 'Plan nauki' });
  const topic = plan.getByLabel('Temat teorii');
  const start = plan.getByRole('button', { name: 'Rozpocznij trening' });
  await expect(start).toBeDisabled();
  await expect(topic).toHaveValue('');
  await expect(await plan.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await topic.selectOption('sql');
  const started = page.waitForResponse((response) => response.url().endsWith('/theory/start'));
  await start.click();
  const response = await started;
  expect(response.request().postDataJSON()).toMatchObject({ topicId: 'sql', mode: 'trening' });
  const { questions } = (await response.json()) as TheoryTicket;
  expect(questions.length).toBeGreaterThan(0);
  expect(questions.every(({ topicId }) => topicId === 'sql')).toBe(true);
  for (const [index, question] of questions.entries()) {
    const official = officialQuestions.find(({ id }) => id === question.id)!;
    const answerIndex = question.options.findIndex(({ id }) => id === official.correctOptionId);
    await page.getByRole('radio', { name: `Odpowiedź ${'ABCD'[answerIndex]}` }).check();
    if (index < questions.length - 1)
      await page.getByRole('button', { name: 'Następne', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Oddaj i zobacz wynik' }).click();
  await expect(page.getByRole('heading', { name: 'Omówienie odpowiedzi' })).toBeVisible();
  await page.goto('/nauka');
  await expect(plan.getByRole('link', { name: 'Otwórz krótkie ćwiczenie' })).toHaveAttribute(
    'href',
    '/nauka/15-minut/join',
  );

  const guide = examStudyGuides.find(({ taskId }) => taskId === 'inf03-01-25-01-sg')!;
  const savedAt = new Date().toISOString();
  await restoreAttempts(page, [
    {
      id: 'saved-course',
      kind: 'practice',
      mode: 'nauka',
      level: 'beginner',
      title: 'Kursy komputerowe',
      createdAt: savedAt,
      updatedAt: savedAt,
      taskId: guide.taskId,
      taskVersion: guide.taskVersion,
      deadlineAt: null,
      ticket: { id: 'saved-course', token: 'local-practice-ticket', deadlineAt: null },
      hintCount: 0,
      files: guide.project!.starterFiles,
      study: { guide, current: studySequence(guide)[0]!.id, completed: {}, viewedExamples: [] },
    },
  ]);
  await page.goto('/nauka');
  const resume = plan.getByRole('link', { name: 'Kontynuuj praktykę' });
  await expect(resume).toHaveAttribute(
    'href',
    '/praktyka/inf03-01-25-01-sg?proba=saved-course&widok=nauka',
  );
  await resume.click();
  await expect(page.locator('.course-step-select select')).toBeVisible();
});

test('optional plan settings survive reload and add advice near the exam', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/nauka');
  const plan = page.getByRole('region', { name: 'Plan nauki' });
  await plan.getByRole('button', { name: 'Ułóż plan' }).click();
  await expect(plan.getByLabel('Data egzaminu')).toBeFocused();
  await plan.getByRole('button', { name: 'Zapisz plan' }).click();
  await expect(plan.getByRole('alert')).toContainText('datę egzaminu');
  await plan.getByLabel('Data egzaminu').fill('2099-01-01');
  await plan.getByRole('button', { name: 'Zapisz plan' }).click();
  await expect(plan.getByLabel('Temat teorii')).toBeVisible();
  await expect(plan.getByRole('button', { name: 'Zmień plan' })).toBeFocused();
  await page.reload();
  await expect(plan.getByRole('heading', { name: 'Na dziś' })).toBeVisible();
  await expect(plan).toContainText('20 min dziennie');
  await plan.getByRole('button', { name: 'Zmień plan' }).click();
  const near = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');
  });
  await plan.getByLabel('Data egzaminu').fill(near);
  await plan.getByLabel('Minuty nauki dziennie').fill('45');
  await plan.getByRole('button', { name: 'Zapisz plan' }).click();
  await expect(plan).toContainText('2 dni do egzaminu');
  await expect(plan.getByLabel('Temat teorii')).toBeVisible();
  await expect(await plan.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await plan.getByRole('link', { name: 'Otwórz trening' }).click();
  await expect(page.getByRole('button', { name: 'Rozpocznij trening' })).toBeVisible();
});
