import { describe, expect, it } from 'vitest';
import type { AttemptSnapshot, QuestionFeedback } from '@zdaj/shared';
import { catalog } from '../packages/content/src/catalog';
import { evaluateCriteria } from '../apps/web/src/exam-criteria';
import type { ExamReview } from '../apps/web/src/exam-report';
import { examReadiness, THEORY_SAMPLE } from '../apps/web/src/readiness';
import { rzekiFixtures } from '../fixtures/study/rzeki';
import { chatFixtures } from '../fixtures/study/chat';

const rzeki = catalog.find((entry) => entry.id === 'inf03-03-24-06-sg')!;
const chat = catalog.find((entry) => entry.id === 'inf03-02-24-06-sg')!;

const exam = (
  id: string,
  taskId: string,
  files: AttemptSnapshot['files'],
  submittedAt?: string,
  mode: AttemptSnapshot['mode'] = 'egzamin',
): AttemptSnapshot => ({
  id,
  kind: 'practice',
  taskId,
  taskVersion: 1,
  title: `${taskId} — symulacja`,
  mode,
  level: 'beginner',
  createdAt: '2026-12-01T08:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  deadlineAt: '2026-12-01T10:30:00.000Z',
  ...(submittedAt ? { submittedAt } : {}),
  ticket: { id, token: 'a'.repeat(43), deadlineAt: null },
  files,
  hintCount: 0,
});

/** Every open row decided: rows of the named groups not met, all others met. */
function decide(entry: typeof rzeki, files: AttemptSnapshot['files'], failing: string[]) {
  const criteria: Record<string, 'yes' | 'no'> = {};
  for (const item of evaluateCriteria(entry.criteria!, files ?? []))
    if (!item.confirmed) criteria[item.row.id] = failing.includes(item.group.id) ? 'no' : 'yes';
  return { confirmedFiles: [], results: {}, criteria } satisfies ExamReview;
}

const feedback = (correct: boolean): QuestionFeedback =>
  ({ correct }) as unknown as QuestionFeedback;
const theory = (id: string, submittedAt: string, correct: number, total: number) =>
  ({
    ...exam(id, '', []),
    kind: 'theory',
    mode: 'trening',
    theoryResult: {
      correct,
      total,
      percentage: (correct / total) * 100,
      passed: correct / total >= 0.5,
      submittedAt,
      results: Array.from({ length: total }, (_, index) => feedback(index < correct)),
    },
  }) as AttemptSnapshot;

describe('readiness map', () => {
  const files = rzekiFixtures[0]!.files;
  it('reads the latest handed-in simulation of each paper only', () => {
    const latest = exam('new', rzeki.id, files, '2026-12-05T10:00:00.000Z');
    const attempts = [
      exam('old', rzeki.id, files, '2026-12-01T10:00:00.000Z'),
      latest,
      exam('open', rzeki.id, files),
      exam('training', rzeki.id, files, '2026-12-08T10:00:00.000Z', 'trening'),
    ];
    const reviews: Record<string, ExamReview> = {
      old: decide(rzeki, files, []),
      new: decide(rzeki, files, ['R.5']),
    };
    const readiness = examReadiness(attempts, catalog, [], (id) => {
      return reviews[id] ?? { confirmedFiles: [], results: {} };
    });
    expect(readiness.papers.map((paper) => paper.attempt.id)).toEqual(['new']);
    expect(readiness.practical).toEqual({ met: 31, assessed: 39, total: 39 });
    const script = readiness.areas.find((area) => area.area === 'script')!;
    expect(script).toMatchObject({ met: 0, assessed: 8, total: 8 });
    expect(readiness.weakest).toMatchObject({
      area: { area: 'script' },
      attempt: { id: 'new' },
      result: rzeki.criteria!.groups[4]!.result,
    });
    expect(readiness.theory).toBeUndefined();
  });
  it('counts confirmed rows without a decision and names no weak area above the threshold', () => {
    const attempts = [exam('only', rzeki.id, files, '2026-12-05T10:00:00.000Z')];
    const untouched = examReadiness(attempts, catalog, [], () => ({
      confirmedFiles: [],
      results: {},
    }));
    expect(untouched.practical).toEqual({ met: 10, assessed: 10, total: 39 });
    expect(untouched.weakest).toBeUndefined();
    const passing = examReadiness(attempts, catalog, [], () => decide(rzeki, files, []));
    expect(passing.practical).toEqual({ met: 39, assessed: 39, total: 39 });
    expect(passing.weakest).toBeUndefined();
  });
  it('adds papers together by area and keeps the lowest share as the weakest', () => {
    const chatFiles = chatFixtures[0]!.files;
    const attempts = [
      exam('rzeki', rzeki.id, files, '2026-12-05T10:00:00.000Z'),
      exam('chat', chat.id, chatFiles, '2026-12-06T10:00:00.000Z'),
    ];
    const reviews: Record<string, ExamReview> = {
      rzeki: decide(rzeki, files, ['R.4']),
      chat: decide(chat, chatFiles, ['R.4', 'R.5']),
    };
    const readiness = examReadiness(attempts, catalog, [], (id) => reviews[id]!);
    expect(readiness.papers.map((paper) => paper.attempt.id)).toEqual(['chat', 'rzeki']);
    const style = readiness.areas.find((area) => area.area === 'style')!;
    // Confirmed CSS rows still count as met: rzeki R.4.1, R.4.8, R.4.10; chat R.4.1, R.4.8.
    expect(style).toMatchObject({ met: 5, assessed: 20, total: 20 });
    // Scripts: 8 of 8 in rzeki and 0 of 9 in chat (47%) is above the CSS share (25%).
    expect(readiness.areas.find((area) => area.area === 'script')).toMatchObject({
      met: 8,
      assessed: 17,
    });
    // The newest paper with a failed CSS row is the one to practise.
    expect(readiness.weakest).toMatchObject({ area: { area: 'style' }, attempt: { id: 'chat' } });
  });
  it('reads the most recent theory answers up to the length of the written part', () => {
    const attempts = [
      theory('t1', '2026-12-01T10:00:00.000Z', 40, 40),
      theory('t2', '2026-12-07T10:00:00.000Z', 10, 30),
      theory('t3', '2026-12-08T10:00:00.000Z', 5, 5),
    ];
    const readiness = examReadiness(attempts, catalog, []);
    expect(THEORY_SAMPLE).toBe(40);
    // 5 of 5 newest, then 10 of 30, then the first 5 answers of the oldest series.
    expect(readiness.theory).toEqual({ correct: 20, total: 40 });
    expect(readiness.papers).toEqual([]);
  });
});
