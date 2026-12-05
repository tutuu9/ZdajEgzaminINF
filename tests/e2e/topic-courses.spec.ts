import { expect, test } from '@playwright/test';
import { mockPaperStudy } from './mock-paper-study';

test('HTML and CSS opens a sourced lesson, tests learner edits and resumes the same work', async ({
  page,
  browser,
}) => {
  await mockPaperStudy(page, 'inf03-01-24-01-sg');
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/nauka/kursy');
  await page.getByRole('link', { name: /^HTML i CSS/ }).click();
  await expect(page.getByRole('heading', { name: 'HTML i CSS', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.getByRole('heading', { name: 'Praca końcowa' })).toBeVisible();
  const lesson = page.locator('.topic-lesson').filter({
    has: page.getByRole('heading', { name: 'Szkielet dokumentu HTML' }),
  });
  await expect(lesson.getByRole('link', { name: /PDF CKE/ })).toHaveAttribute(
    'href',
    /sheet\.pdf#page=3$/,
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  await lesson.getByRole('link', { name: 'Otwórz ćwiczenie' }).click();
  const response = page.waitForResponse((response) =>
    /\/attempts\/[^/]+\/study$/.test(response.url()),
  );
  await page.getByRole('button', { name: /Rozpocznij/ }).click();
  expect((await response).request().postDataJSON().guideVersion).toBe(1);
  await expect(page).toHaveURL(/[?&]proba=/);
  await expect(page.locator('.course-step-select select')).toHaveValue('structure/title');
  const editor = page.locator('.editor-pane .cm-content[contenteditable="true"]');
  const template =
    '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>TITLE</title></head><body></body></html>';
  const waitSaved = () =>
    expect(page.locator('.workspace-meta .save-state')).toHaveText('Zapisano lokalnie');
  const check = page.getByRole('button', { name: 'Sprawdź ten krok' });

  await editor.fill(template.replace('TITLE', 'Próba'));
  await waitSaved();
  await check.click();
  await expect(page.locator('.course-check.failed')).toHaveCount(1);

  await editor.fill(template.replace('TITLE', 'Firma IT'));
  await waitSaved();
  await page.getByRole('button', { name: 'Sprawdź ponownie' }).click();
  await expect(page.locator('.course-check.passed')).toHaveCount(1);
  await page.getByRole('button', { name: 'Potwierdź ukończenie' }).click();
  await waitSaved();
  const attempt = new URL(page.url()).searchParams.get('proba');

  await page.getByRole('link', { name: 'HTML i CSS', exact: true }).click();
  await expect(page.getByText('Ukończono 1 z 5 części kursu.')).toBeVisible();
  await lesson.getByRole('link', { name: 'Kontynuuj' }).click();
  await expect(page.locator('.course-step-select select')).toHaveValue('structure/title');
  expect(new URL(page.url()).searchParams.get('proba')).toBe(attempt);
  await expect(editor).toContainText('Firma IT');

  await page.goto('/moje-prace');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Eksportuj postęp' }).click();
  const archive = await (await download).path();
  expect(archive).toBeTruthy();
  const restoredContext = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const restored = await restoredContext.newPage();
    await restored.goto('/moje-prace');
    await restored.locator('input[type=file]').setInputFiles(archive!);
    await expect(restored.getByRole('status')).toContainText('Wczytano kopię');
    await restored.goto('/nauka/kursy/html-css');
    await expect(restored.getByText('Ukończono 1 z 5 części kursu.')).toBeVisible();
    const restoredLesson = restored.locator('.topic-lesson').filter({
      has: restored.getByRole('heading', { name: 'Szkielet dokumentu HTML' }),
    });
    await restoredLesson.getByRole('link', { name: 'Kontynuuj' }).click();
    expect(new URL(restored.url()).searchParams.get('proba')).toBe(attempt);
    await expect(restored.locator('.editor-pane .cm-content')).toContainText('Firma IT');
  } finally {
    await restoredContext.close();
  }
});

test('a course with an unverified PDF offers its reading without starting practice', async ({
  page,
}) => {
  await page.route('**/api/v1/bootstrap', async (route) => {
    const response = await route.fetch();
    const data = (await response.json()) as import('@zdaj/shared').Bootstrap;
    for (const paper of data.catalog) {
      if (paper.id === 'inf03-01-24-01-sg' && paper.sourcePdf) delete paper.sourcePdf.sha256;
    }
    await route.fulfill({ response, json: data });
  });
  await page.goto('/nauka/kursy/html-css');
  const lesson = page.locator('.topic-lesson').filter({
    has: page.getByRole('heading', { name: 'Szkielet dokumentu HTML' }),
  });
  await expect(lesson.getByRole('link', { name: 'Szkielet dokumentu HTML' })).toBeVisible();
  await expect(
    lesson.getByText('Ćwiczenie jest chwilowo niedostępne.', { exact: false }),
  ).toBeVisible();
  await expect(lesson.getByRole('link', { name: 'Otwórz ćwiczenie' })).toHaveCount(0);
});

test('JavaScript starts independently with a form and runs the learner script in isolation', async ({
  page,
}) => {
  await mockPaperStudy(page, 'inf03-01-24-01-sg');
  await page.setViewportSize({ width: 1700, height: 1000 });
  await page.goto('/nauka/kursy/javascript');
  await expect(page.getByRole('heading', { name: 'JavaScript', exact: true })).toBeVisible();
  await page
    .getByRole('region', { name: 'Praca końcowa' })
    .getByRole('link', { name: 'Otwórz ćwiczenie' })
    .click();
  await page.getByRole('button', { name: 'Rozpocznij krok', exact: true }).click();
  await expect(page.locator('.course-step-select select')).toHaveValue('javascript/connect');
  const preview = page.frameLocator('iframe[title="Podgląd projektu"]');
  await expect(page.getByRole('combobox', { name: 'Strona', exact: true })).toHaveValue(
    'kontakt.html',
  );
  await expect(preview.getByRole('button', { name: 'Prześlij' })).toBeVisible();
  await preview.getByRole('button', { name: 'Prześlij' }).click();
  await expect(preview.locator('#wynik')).toBeEmpty();

  const editor = page.locator('.editor-pane .cm-content[contenteditable="true"]');
  const form = await editor.innerText();
  await editor.fill(form.replace('</head>', '<script src="kontakt.js" defer></script></head>'));
  await page.locator('.file-list').getByRole('button', { name: 'kontakt.js', exact: true }).click();
  await editor.fill(
    [
      "document.querySelector('#przeslij').addEventListener('click', () => {",
      "  const wynik = document.querySelector('#wynik');",
      "  if (!document.querySelector('#regulamin').checked) {",
      "    wynik.textContent = 'Musisz zapoznać się z regulaminem';",
      "    wynik.style.color = 'red';",
      '    return;',
      '  }',
      "  wynik.textContent = document.querySelector('#imie').value.toUpperCase();",
      "  wynik.style.color = 'navy';",
      '});',
    ].join('\n'),
  );
  await expect(page.locator('.workspace-meta .save-state')).toHaveText('Zapisano lokalnie');
  await page.getByRole('button', { name: 'Uruchom JS', exact: true }).click();
  await preview.getByRole('button', { name: 'Prześlij' }).click();
  await expect(preview.locator('#wynik')).toHaveText('Musisz zapoznać się z regulaminem');
  await preview.getByLabel('Imię:').fill('Łukasz');
  await preview.getByRole('checkbox').check();
  await preview.getByRole('button', { name: 'Prześlij' }).click();
  await expect(preview.locator('#wynik')).toHaveText('ŁUKASZ');
  await expect(preview.locator('#wynik')).toHaveCSS('color', 'rgb(0, 0, 128)');
  await preview.getByRole('button', { name: 'Resetuj' }).click();
  await expect(preview.getByLabel('Imię:')).toBeEmpty();
  await expect(page.locator('iframe[title="Podgląd projektu"]')).toHaveAttribute(
    'sandbox',
    'allow-scripts allow-forms',
  );
});

test('PHP with SQL opens independently and points to local XAMPP when server runs are unavailable', async ({
  page,
}) => {
  await mockPaperStudy(page, 'inf03-03-24-06-sg');
  await page.route('**/api/v1/bootstrap', async (route) => {
    const response = await route.fetch();
    const data = (await response.json()) as import('@zdaj/shared').Bootstrap;
    data.features.runsAvailable = false;
    await route.fulfill({ response, json: data });
  });
  await page.goto('/nauka/kursy/php-sql');
  await expect(page.getByRole('heading', { name: 'PHP z SQL', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Uruchom PHP i MariaDB w XAMPP' }).click();
  await expect(page.locator('#xampp-start summary')).toBeFocused();
  await page.goBack();

  const project = page.getByRole('region', { name: 'Praca końcowa' });
  await expect(project.getByRole('link', { name: /PDF CKE/ })).toHaveAttribute(
    'href',
    /sheet\.pdf#page=4$/,
  );
  await project.getByRole('link', { name: 'Otwórz ćwiczenie' }).click();
  await page.getByRole('button', { name: 'Rozpocznij krok', exact: true }).click();
  await expect(page.locator('.course-step-select select')).toHaveValue('php-form/connection');
  const editor = page.locator('.editor-pane .cm-content[contenteditable="true"]');
  await expect(editor).toContainText('name="poziom"');
  await page.getByRole('tab', { name: 'Baza i PHP', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Pomoc z XAMPP' })).toHaveAttribute(
    'href',
    '/faq?category=xampp#xampp-start',
  );
  await expect(page.getByRole('link', { name: 'PHP z SQL', exact: true })).toBeVisible();
});

const newProjects = [
  ['relacyjne-bazy', 'inf03-03-24-06-sg', 2, 'queries/query-one'],
  ['grafika-rastrowa', 'inf03-03-26-06-sg', 4, 'graphics/select'],
  ['uklady-css', 'inf03-12-26-06-sg', 4, 'layout/body'],
  ['kalkulatory-js', 'inf03-02-25-01-sg', 5, 'script/connect'],
  ['galerie-js', 'inf03-03-26-06-sg', 5, 'script/connect'],
] as const;

for (const [slug, task, paperPage, firstActivity] of newProjects) {
  test(`${slug} starts its own CKE project without completing any lesson first`, async ({
    page,
  }) => {
    await mockPaperStudy(page, task);
    await page.goto('/nauka/kursy');
    await page.locator(`a[href="/nauka/kursy/${slug}"]`).click();
    const project = page.getByRole('region', { name: 'Praca końcowa' });
    await expect(project.getByRole('link', { name: /PDF CKE/ })).toHaveAttribute(
      'href',
      new RegExp(`#page=${paperPage}$`),
    );
    await project.getByRole('link', { name: 'Otwórz ćwiczenie' }).click();
    await page.getByRole('button', { name: 'Rozpocznij krok', exact: true }).click();
    await expect(page.locator('.course-step-select select')).toHaveValue(firstActivity);
    await expect(page.locator(`a[href="/nauka/kursy/${slug}"]`)).toBeVisible();
  });
}

test('CSS visibility checks the learner rule against the supplied right panel', async ({
  page,
}) => {
  await mockPaperStudy(page, 'inf03-07-26-06-sg');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/nauka/kursy/uklady-css');
  await page
    .locator('.topic-lesson')
    .filter({ has: page.getByRole('heading', { name: 'Ukryj blok, zachowując jego miejsce' }) })
    .getByRole('link', { name: 'Otwórz ćwiczenie' })
    .click();
  await page.getByRole('button', { name: 'Rozpocznij krok', exact: true }).click();
  const editor = page.locator('.editor-pane .cm-content[contenteditable="true"]');
  const saved = page.locator('.workspace-meta .save-state');
  await editor.fill('#prawa { display: none; }');
  await expect(saved).toHaveText('Zapisano lokalnie');
  await page.getByRole('button', { name: 'Sprawdź ten krok' }).click();
  await expect(page.locator('.course-check.failed')).toHaveCount(1);
  await editor.fill('#prawa { visibility: hidden; }');
  await expect(saved).toHaveText('Zapisano lokalnie');
  await page.getByRole('button', { name: 'Sprawdź ponownie' }).click();
  await expect(page.locator('.course-check.passed')).toHaveCount(1);
});
