import { expect, test } from '@playwright/test';

test('short practice cards stay separated on phones and desktops', async ({ page }) => {
  await page.goto('/nauka/15-minut');
  const cards = page.locator('.short-practice-panel');
  await expect(cards.nth(1)).toBeVisible();
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 840 });
    const gaps = await cards.evaluateAll((items) =>
      items
        .slice(1)
        .map(
          (item, index) =>
            item.getBoundingClientRect().top - items[index]!.getBoundingClientRect().bottom,
        ),
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(12);
  }
});

test('handbook tables stay inside the chapter and the header clears the reading menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/nauka/podrecznik/sql/select');
  await expect(page.locator('.handbook-result').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const chapter = page.locator('.handbook-chapter');
  expect
    .soft(await chapter.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1024, height: 740 });
  await page.evaluate(() => window.scrollTo(0, 460));
  const menu = await page.locator('.handbook-toc').boundingBox();
  const header = await page.locator('.site-header').boundingBox();
  expect(menu!.y).toBeGreaterThan(header!.y + header!.height);
});

test('long FAQ questions leave room for their disclosure arrows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/faq');
  const questions = page.locator('.faq-item > summary');
  await expect(questions.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await questions.evaluateAll((items) =>
      items
        .filter((item) => item.scrollWidth > item.clientWidth + 1)
        .map((item) => item.textContent),
    ),
  ).toEqual([]);
});
