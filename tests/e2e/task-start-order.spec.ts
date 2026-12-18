import { test, expect, type Page } from '@playwright/test';
import type { Bootstrap } from '@zdaj/shared';

async function setRunnerAvailability(
  page: Page,
  runsAvailable: boolean,
  runScope?: Bootstrap['features']['runScope'],
) {
  await page.route('**/api/v1/bootstrap', async (route) => {
    const response = await route.fetch();
    const data: Bootstrap = await response.json();
    data.features.runsAvailable = runsAvailable;
    data.features.runScope = runScope;
    await route.fulfill({ response, json: data });
  });
}

// Opening a task page does not create an attempt, so this stays out of the attempt budget.
test('the start choice comes before the requirement notes on phones and stays beside them on desktop', async ({
  page,
}) => {
  const start = page.getByRole('button', { name: 'Rozpocznij naukę', exact: true });
  const requirements = page.getByRole('heading', { name: 'Co zbudujesz?', exact: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/praktyka/inf03-02-24-06-sg?tryb=nauka&widok=nauka');
  await expect(start).toBeVisible();
  // Document order (reading and focus order) matches the visual order.
  expect(
    await page.evaluate(() => {
      const panel = document.querySelector('.task-setup > .start-panel')!;
      const section = document.querySelector('.task-setup > section')!;
      return !!(panel.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING);
    }),
  ).toBe(true);
  const startBox = (await start.boundingBox())!;
  const requirementsBox = (await requirements.boundingBox())!;
  expect(startBox.y).toBeLessThan(requirementsBox.y);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect
    .poll(async () => {
      const panel = (await page.locator('.task-setup > .start-panel').boundingBox())!;
      const section = (await page.locator('.task-setup > section').boundingBox())!;
      return panel.x > section.x + section.width - 1 && Math.abs(panel.y - section.y) < 2;
    })
    .toBe(true);
});

test('a learner can open XAMPP help and find the paper materials before the reading clock starts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setRunnerAvailability(page, false);
  await page.goto('/praktyka/inf03-01-24-06-sg?tryb=egzamin');
  const readiness = page.getByRole('region', { name: 'Kontrola stanowiska przed egzaminem' });
  const start = page.getByRole('button', { name: 'Rozpocznij egzamin', exact: true });
  const clock = page.getByLabel('Czas na zapoznanie się z zadaniem');
  await expect(readiness).toBeVisible();
  await expect(readiness).toContainText('SQL i PHP');
  await expect(readiness).toContainText('Uruchamianie w przeglądarce jest niedostępne');
  await expect(readiness.getByRole('link', { name: /Dane wejściowe/ })).toBeVisible();
  await expect(clock).toHaveCount(0);

  const help = readiness.getByRole('link', { name: /Pomoc z XAMPP/ });
  await expect(help).toHaveAttribute('href', '/faq?category=xampp#xampp-start');
  const popup = page.waitForEvent('popup');
  await help.click();
  const guide = await popup;
  await expect(guide.locator('#xampp-start summary')).toBeVisible();
  await guide.close();
  await expect(clock).toHaveCount(0);
  await expect(start).toBeEnabled();
  await start.click();
  await expect(clock).toHaveText(/^0:(09|10):\d\d$/);
  await expect(readiness).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Pomoc z XAMPP/ })).toHaveCount(0);
});

test('exam readiness shows browser SQL only when the runner is available for that mode', async ({
  page,
}) => {
  const taskId = 'inf03-02-24-06-sg';
  const url = '/praktyka/' + taskId + '?tryb=egzamin';
  const readiness = page.getByRole('region', { name: 'Kontrola stanowiska przed egzaminem' });
  await setRunnerAvailability(page, true, { taskId, mode: 'nauka' });
  await page.goto(url);
  await expect(readiness).toContainText('Uruchamianie w przeglądarce jest niedostępne');

  await page.unroute('**/api/v1/bootstrap');
  await setRunnerAvailability(page, true);
  await page.reload();
  await expect(readiness.getByRole('heading', { name: 'SQL', exact: true })).toBeVisible();
  await expect(readiness).toContainText('Uruchamianie w przeglądarce jest dostępne');
  await expect(readiness.getByRole('link', { name: /Pomoc z XAMPP/ })).toBeVisible();
});

test('exam readiness lists graphics and materials for a paper without a database', async ({
  page,
}) => {
  const path = '/praktyka/inf03-01-24-01-sg';
  const readiness = page.getByRole('region', { name: 'Kontrola stanowiska przed egzaminem' });
  await page.goto(path + '?tryb=egzamin');
  await expect(readiness.getByRole('heading', { name: 'Edytor i podgląd' })).toBeVisible();
  await expect(readiness.getByRole('heading', { name: 'Grafika i zrzuty ekranu' })).toBeVisible();
  await expect(readiness.getByRole('link', { name: /materialy1\.7z/ })).toBeVisible();
  await expect(readiness.getByRole('link', { name: /XAMPP/ })).toHaveCount(0);

  await page.goto(path + '?tryb=nauka');
  await expect(page.getByRole('button', { name: 'Rozpocznij naukę', exact: true })).toBeVisible();
  await expect(readiness).toHaveCount(0);
});
