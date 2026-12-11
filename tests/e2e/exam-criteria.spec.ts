import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';
import type { AttemptSnapshot } from '@zdaj/shared';
import { examStudyGuides } from '../../packages/content/src/exam-study.js';
import { rzekiFixtures } from '../../fixtures/study/rzeki.js';

// Seeded local exams keep this test out of the shared attempt-creation rate budget.
async function seedRzekiExam(page: Page) {
  await page.goto('/moje-prace');
  await expect(page.getByRole('heading', { name: 'Twoje prace są tutaj.' })).toBeVisible();
  const guide = examStudyGuides.find((item) => item.taskId === 'inf03-03-24-06-sg')!;
  const now = Date.now();
  const deadline = now - 5 * 60_000;
  const start = deadline - 150 * 60_000;
  const deadlineAt = new Date(deadline).toISOString();
  const project: AttemptSnapshot = {
    id: randomUUID(),
    taskId: guide.taskId,
    taskVersion: guide.taskVersion,
    title: `${guide.title} — symulacja`,
    kind: 'practice',
    mode: 'egzamin',
    level: 'beginner',
    createdAt: new Date(start).toISOString(),
    updatedAt: new Date(now).toISOString(),
    deadlineAt,
    submittedAt: new Date(start + 140 * 60_000).toISOString(),
    ticket: { id: randomUUID(), token: randomUUID(), deadlineAt },
    hintCount: 0,
    revision: 1,
    files: structuredClone(rzekiFixtures[0]!.files),
    workspace: {
      view: 'code',
      activeFile: 'poziomRzek.php',
      previewEntry: 'poziomRzek.php',
      editors: {},
    },
  };
  await page.evaluate(
    (value) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('zdaj-egzamin-inf', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const transaction = db.transaction('attempts', 'readwrite');
          transaction.objectStore('attempts').put(value);
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onerror = () => reject(transaction.error);
        };
      }),
    project,
  );
  await page.goto(`/praktyka/${project.taskId}?proba=${project.id}&widok=report`);
  return project;
}

const decide = (page: Page, id: string, label: 'Spełnione' | 'Niespełnione') =>
  page
    .getByRole('radiogroup', { name: `Ocena kryterium ${id}`, exact: true })
    .getByLabel(label, { exact: true })
    .check();

test('the report reviews official criteria row by row against the 75% threshold', async ({
  page,
}) => {
  await seedRzekiExam(page);
  const report = page.getByRole('region', { name: 'Podsumowanie próby' });
  await expect(
    report.getByRole('heading', { name: 'Kryteria oceniania — wiersz po wierszu' }),
  ).toBeVisible();
  // Five printed groups with 39 rows; ten are confirmed from the saved files.
  for (const group of ['R.1', 'R.2', 'R.3', 'R.4', 'R.5'])
    await expect(report.getByRole('heading', { name: new RegExp(`^${group} · `) })).toBeVisible();
  await expect(report.getByText('Potwierdzone automatycznie', { exact: false })).toHaveCount(11);
  await expect(report.getByRole('radiogroup', { name: /^Ocena kryterium / })).toHaveCount(29);
  await expect(report.getByRole('radiogroup', { name: 'Ocena kryterium R.2.3' })).toHaveCount(0);
  const status = report.getByRole('status');
  await expect(status).toHaveText('Oceń jeszcze 29 kryteriów. Próg 75% to 30 z 39.');

  // A confirmed row explains what was checked.
  const confirmedTitle = report.locator('.criteria-row', { hasText: 'R.2.3' });
  await confirmedTitle.getByText('Potwierdzone automatycznie').click();
  await expect(confirmedTitle).toContainText('title z tekstem „Poziomy rzek”');

  // Hints for an open row never decide it.
  const tableRow = report.locator('.criteria-row', { hasText: 'R.2.6' });
  await tableRow.getByText(/Podpowiedzi platformy/).click();
  await expect(tableRow).toContainText('Sprawdź sam:');

  const open = await report.getByRole('radiogroup', { name: /^Ocena kryterium / }).all();
  const ids: string[] = [];
  for (const group of open)
    ids.push((await group.getAttribute('aria-label'))!.replace('Ocena kryterium ', ''));
  const scriptRows = ids.filter((id) => id.startsWith('R.5.'));
  expect(scriptRows).toHaveLength(8);
  for (const id of ids)
    await decide(page, id, scriptRows.includes(id) ? 'Niespełnione' : 'Spełnione');
  // 10 confirmed + 21 learner-confirmed = 31 of 39, above the 30 needed.
  await expect(status).toHaveText('Szacunek: 31 z 39 (79%) — powyżej progu 75%.');
  await expect(report).toContainText('To nie jest wynik CKE.');
  await expect(
    report.getByRole('button', { name: 'Przećwicz ten etap – skrypt połączenia z bazą' }),
  ).toBeVisible();

  await decide(page, 'R.3.1', 'Niespełnione');
  await decide(page, 'R.2.4', 'Niespełnione');
  await expect(status).toHaveText('Szacunek: 29 z 39 (74%) — do progu 75% brakuje 1 kryterium.');

  // Decisions stay with the attempt in this browser.
  await page.reload();
  await expect(page.getByRole('status')).toHaveText(
    'Szacunek: 29 z 39 (74%) — do progu 75% brakuje 1 kryterium.',
  );
  await expect(
    page
      .getByRole('radiogroup', { name: 'Ocena kryterium R.3.1', exact: true })
      .getByLabel('Niespełnione'),
  ).toBeChecked();
});

test('the readiness map sums the review by area and travels with the progress backup', async ({
  page,
  browser,
}, testInfo) => {
  const project = await seedRzekiExam(page);
  const report = page.getByRole('region', { name: 'Podsumowanie próby' });
  await expect(report.getByRole('status')).toHaveText(
    'Oceń jeszcze 29 kryteriów. Próg 75% to 30 z 39.',
  );
  const open = await report.getByRole('radiogroup', { name: /^Ocena kryterium / }).all();
  for (const group of open) {
    const id = (await group.getAttribute('aria-label'))!.replace('Ocena kryterium ', '');
    await decide(page, id, id.startsWith('R.5.') ? 'Niespełnione' : 'Spełnione');
  }
  await expect(report.getByRole('status')).toHaveText(
    'Szacunek: 31 z 39 (79%) — powyżej progu 75%.',
  );

  const expectMap = async (target: Page) => {
    await target.goto('/nauka');
    const map = target.getByRole('region', { name: 'Mapa gotowości' });
    await expect(map).toContainText('Praktyka · próg 75%31 z 39 (79%)');
    const areas = map.getByRole('list', { name: 'Obszary części praktycznej' });
    await expect(areas.getByRole('listitem')).toHaveCount(5);
    await expect(areas.getByRole('listitem').filter({ hasText: 'Skrypt' })).toContainText(
      '0 z 8 (0%)',
    );
    await expect(map).toContainText('Najsłabszy obszar: Skrypt (JavaScript lub PHP)');
    await expect(map).toContainText('To szacunek z Twoich ocen i kontroli platformy');
    return map;
  };
  const map = await expectMap(page);
  await map.getByRole('link', { name: 'Otwórz raport próby' }).click();
  await expect(page).toHaveURL(new RegExp(`proba=${project.id}`));
  await expect(page.getByRole('status')).toHaveText('Szacunek: 31 z 39 (79%) — powyżej progu 75%.');

  // A backup carries the row decisions to another browser.
  await page.goto('/moje-prace');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Eksportuj postęp', exact: true }).click();
  const archive = await readFile((await (await download).path())!);
  const restored = await browser.newPage({ baseURL: testInfo.project.use.baseURL });
  try {
    await restored.goto('/moje-prace');
    await restored.locator('input[type=file]').setInputFiles({
      name: 'postep.zip',
      mimeType: 'application/zip',
      buffer: archive,
    });
    await expect(restored.getByRole('status')).toContainText('Wczytano kopię');
    await expectMap(restored);
  } finally {
    await restored.close();
  }
});
