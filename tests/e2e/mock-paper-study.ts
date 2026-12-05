import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { examStudyGuides } from '@zdaj/content';

/** UI journeys use an isolated ticket so they do not consume the shared API rate limit. */
export async function mockPaperStudy(page: Page, taskId: string) {
  const guide = examStudyGuides.find((candidate) => candidate.taskId === taskId);
  if (!guide) throw new Error('Missing published study guide: ' + taskId);
  const ticket = { id: randomUUID(), token: randomUUID(), deadlineAt: null };
  await page.route('**/api/v1/attempts', (route) => route.fulfill({ status: 201, json: ticket }));
  await page.route(`**/api/v1/attempts/${ticket.id}/study`, (route) =>
    route.fulfill({ status: 201, json: { guide, hintCount: 1 } }),
  );
}
