import { test, expect } from '@playwright/test';

test('a learner explores a sourced example and can set a date later', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const unexpected: string[] = [];
  page.on('request', (request) => {
    if (
      /\/api\/v1\/(attempts|theory\/start)|codemirror|\/Editor\.tsx|\/Workspace\.tsx/.test(
        request.url(),
      )
    )
      unexpected.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Zdaj egzamin/ })).toBeVisible();
  await page.getByRole('button', { name: 'Pokaż omówienie' }).click();
  await page.getByRole('button', { name: 'Pokaż kod' }).click();
  await expect(page.locator('.query-sample code')).toContainText(/JOIN/i);
  await page.getByRole('link', { name: 'Zacznij naukę' }).click();
  expect(unexpected).toEqual([]);
  const level = page.getByRole('button', { name: /^Zaawansowany/ });
  await level.click();
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Dalej' }).click();
  await page.getByLabel('Jeszcze nie wiem').check();
  await page.getByRole('button', { name: 'Dalej' }).click();
  await page.getByRole('button', { name: 'Wstecz' }).click();
  await expect(page.getByLabel('Jeszcze nie wiem')).toBeChecked();
  await page.getByRole('button', { name: 'Dalej' }).click();
  const minutes = page.getByLabel('Minuty nauki dziennie');
  await minutes.fill('0');
  await page.getByRole('button', { name: 'Zapisz plan' }).click();
  await expect(page.getByRole('alert')).toContainText('1440');
  await page.getByRole('button', { name: '30 min' }).click();
  await page.getByRole('button', { name: 'Zapisz plan' }).click();
  await expect(page).toHaveURL(/\/nauka$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/nauka$/);
  await expect(page.getByText('30 min dziennie · bez terminu egzaminu')).toBeVisible();
  await page.getByRole('button', { name: 'Dodaj termin egzaminu' }).click();
  await page.getByLabel('Jeszcze nie wiem').uncheck();
  await page.getByLabel('Data egzaminu').fill('2099-01-01');
  await page.getByRole('button', { name: 'Zapisz plan' }).click();
  await page.reload();
  await expect(page.getByText(/dni do egzaminu · 30 min/)).toBeVisible();
  await page.getByRole('button', { name: 'Zmień plan' }).click();
  await page.getByLabel('Jeszcze nie wiem').check();
  await page.getByRole('button', { name: 'Zapisz plan' }).click();
  await page.reload();
  await expect(page.getByText('30 min dziennie · bez terminu egzaminu')).toBeVisible();
  await page.getByLabel('Ustawienia nauki').click();
  await expect(page.getByRole('button', { name: /^Zaawansowany/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('skip retains the previous plan and blocked storage never looks like an empty profile', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'zdaj:study-plan',
      JSON.stringify({ examDate: '2099-02-01', minutesPerDay: 37 }),
    ),
  );
  for (const step of [1, 2, 3]) {
    await page.goto('/plan');
    if (step > 1) {
      await page.getByRole('button', { name: 'Dalej' }).click();
      await page.getByLabel('Jeszcze nie wiem').check();
    }
    if (step === 3) {
      await page.getByRole('button', { name: 'Dalej' }).click();
      await page.getByLabel('Minuty nauki dziennie').fill('24');
    }
    await page.getByRole('link', { name: 'Pomiń' }).click();
    await expect(page.getByText(/37 min dziennie/)).toBeVisible();
  }
  await page.addInitScript(() => {
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === 'zdaj:study-plan') throw new Error('blocked');
      return read.call(this, key);
    };
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('odczytać planu');
  await expect(page.getByRole('main').getByRole('link', { name: 'Moje prace' })).toHaveAttribute(
    'href',
    '/moje-prace',
  );
  await page.goto('/nauka/kursy');
  await expect(page.getByRole('heading', { name: 'Kursy', exact: true })).toBeVisible();
});

test('failed plan write leaves the form open with answers for a retry', async ({ page }) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'zdaj:study-plan') {
        Storage.prototype.setItem = write;
        throw new DOMException('blocked', 'QuotaExceededError');
      }
      write.call(this, key, value);
    };
  });
  await page.goto('/plan');
  await page.getByRole('button', { name: 'Dalej' }).press('Enter');
  await page.getByLabel('Data egzaminu').fill('2020-01-01');
  await page.getByRole('button', { name: 'Dalej' }).press('Enter');
  await expect(page.getByRole('alert')).toContainText('dzisiejszą');
  await page.getByLabel('Jeszcze nie wiem').check();
  await page.getByRole('button', { name: 'Dalej' }).press('Enter');
  await page.getByLabel('Minuty nauki dziennie').fill('47');
  const save = page.getByRole('button', { name: 'Zapisz plan' });
  await save.click();
  await expect(page.getByRole('alert')).toContainText('Poziom zapisany');
  await expect(page.getByLabel('Minuty nauki dziennie')).toHaveValue('47');
  await save.click();
  await expect(page.getByText('47 min dziennie · bez terminu egzaminu')).toBeVisible();
});

test('blocked IndexedDB offers a retry without claiming there are no attempts', async ({
  page,
}) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('odczytać postępu');
  await page.getByRole('main').getByRole('link', { name: 'Moje prace' }).click();
  await expect(page.getByText(/Lista prac jest chwilowo niedostępna/)).toBeVisible();
  await expect(page.getByText(/Tutaj pojawi się/)).toHaveCount(0);
  await expect(page.getByRole('alert').getByRole('button')).toBeVisible();
});

test('the recommendation changes after local midnight without a reload', async ({ page }) => {
  await page.clock.install({ time: new Date(2030, 0, 1, 23, 59, 40) });
  await page.addInitScript(() =>
    localStorage.setItem(
      'zdaj:study-plan',
      JSON.stringify({ examDate: '2030-01-09', minutesPerDay: 45 }),
    ),
  );
  await page.goto('/');
  const plan = page.getByRole('region', { name: 'Plan nauki' });
  await expect(plan).toContainText('8 dni do egzaminu');
  await expect(plan.getByRole('link', { name: 'Otwórz trening' })).toHaveCount(0);
  await page.clock.fastForward(30000);
  await expect(plan).toContainText('7 dni do egzaminu');
  await expect(plan.getByRole('link', { name: 'Otwórz trening' })).toBeVisible();
});
