import { expect, test } from '@playwright/test';
import { mockPaperStudy } from './mock-paper-study';

test('a learner finds the course catalogue on a phone and returns to a saved paper', async ({
  page,
}) => {
  await mockPaperStudy(page, 'inf03-01-24-01-sg');
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/nauka');
  await page.getByRole('link', { name: /^Kursy/ }).click();
  await expect(page.getByRole('heading', { name: 'Kursy', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  const paper = page.getByRole('link', { name: /^Firma IT/ });
  await expect(paper).toContainText('Ucz się');
  await paper.click();
  await page.getByRole('button', { name: 'Rozpocznij naukę', exact: true }).click();
  await expect(page.locator('.course-step-select select')).toBeVisible();
  await expect(page).toHaveURL(/[?&]proba=/);
  const attempt = new URL(page.url()).searchParams.get('proba');

  await page.goto('/nauka/kursy');
  await expect(paper).toContainText('Kontynuuj');
  await paper.click();
  await expect(page.locator('.course-step-select select')).toBeVisible();
  expect(new URL(page.url()).searchParams.get('proba')).toBe(attempt);
});
