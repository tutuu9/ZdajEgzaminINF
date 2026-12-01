import {
  THEORY_REVIEW_LIMIT,
  type AttemptSnapshot,
  type TheoryStartRequest,
  type TheoryTicket,
} from '@zdaj/shared';
import { api } from './api';
import { saveAttempt } from './storage';
import { localStudyDay, studyDayNumber } from './study-day';

export const theoryReviewTitle = 'Powtórka błędów CKE';
const recheckDays = 2;

export function theoryReview(
  attempts: AttemptSnapshot[],
  availableQuestionIds: string[] | undefined,
  today: string,
): { hasHistory: boolean; questionIds: string[] } {
  const available = new Set(availableQuestionIds);
  if (!available.size) return { hasHistory: false, questionIds: [] };

  // An unresolved mistake has no scheduled day until the first correct answer.
  const reviews = new Map<string, number | null>();
  const submitted = attempts
    .flatMap((attempt) => {
      const time = Date.parse(attempt.submittedAt ?? '');
      return attempt.kind === 'theory' && attempt.theoryResult && Number.isFinite(time)
        ? [{ id: attempt.id, time, results: attempt.theoryResult.results }]
        : [];
    })
    .sort((left, right) => left.time - right.time || left.id.localeCompare(right.id));

  let hasHistory = false;
  for (const { time, results } of submitted) {
    const day = studyDayNumber(localStudyDay(new Date(time)));
    for (const {
      question: { id, source },
      selectedOptionId,
      correct,
    } of results) {
      if (!source || !selectedOptionId || !available.has(id)) continue;
      hasHistory = true;
      const scheduledDay = reviews.get(id);
      if (!correct) {
        reviews.delete(id);
        reviews.set(id, null);
      } else if (scheduledDay === null) {
        reviews.set(id, day + recheckDays);
      } else if (scheduledDay !== undefined && day >= scheduledDay) {
        reviews.delete(id);
      }
    }
  }
  const currentDay = studyDayNumber(today);
  const questionIds = [...reviews]
    .filter(([, day]) => day === null || day <= currentDay)
    .slice(0, THEORY_REVIEW_LIMIT)
    .map(([id]) => id);
  return { hasHistory, questionIds };
}

export async function createTheoryAttempt(
  body: TheoryStartRequest,
  title: string,
): Promise<AttemptSnapshot> {
  const { questions, ...ticket } = await api<TheoryTicket>('/theory/start', {
    method: 'POST',
    body,
  });
  const now = new Date().toISOString();
  const snapshot: AttemptSnapshot = {
    id: ticket.id,
    kind: 'theory',
    title,
    mode: body.mode,
    level: body.level,
    createdAt: now,
    updatedAt: now,
    deadlineAt: ticket.deadlineAt,
    ticket,
    questions,
    answers: {},
    hintCount: 0,
  };
  await saveAttempt(snapshot);
  return snapshot;
}
