/**
 * The readiness map: a summary of the learner's own criteria reviews after simulated exams
 * and of recent theory answers, against the two printed thresholds. It is an estimate from
 * this browser's data, never a CKE result.
 */
import type { AttemptSnapshot, CatalogEntry, PublicTask } from '@zdaj/shared';
import { evaluateCriteria, PRACTICAL_THRESHOLD } from './exam-criteria';
import { loadReview, type ExamReview } from './exam-report';
import { resultCategory, type ResultCategory } from './practice-results';

/** Share of points the written part requires (CKE general informator). */
export const THEORY_THRESHOLD = 0.5;
/** The written part has 40 tasks; the map reads that many of the most recent answers. */
export const THEORY_SAMPLE = 40;
/** An area needs this many reviewed rows before it can be named the weakest. */
const MIN_ROWS_FOR_WEAKEST = 3;

export const READINESS_AREAS: { id: ResultCategory; label: string }[] = [
  { id: 'database', label: 'Operacje na bazie danych' },
  { id: 'content', label: 'Zawartość i wygląd witryny' },
  { id: 'behaviour', label: 'Działanie witryny' },
  { id: 'style', label: 'Styl CSS' },
  { id: 'script', label: 'Skrypt (JavaScript lub PHP)' },
  { id: 'graphics', label: 'Grafika i animacja' },
];

export interface Tally {
  /** Rows confirmed by the platform or marked met by the learner. */
  met: number;
  /** Rows with a decision: confirmed, met or not met. */
  assessed: number;
  total: number;
}
export interface AreaReadiness extends Tally {
  area: ResultCategory;
  label: string;
}
export interface PaperReadiness extends Tally {
  attempt: AttemptSnapshot;
  entry: CatalogEntry;
}
export interface Readiness {
  practical: Tally;
  areas: AreaReadiness[];
  papers: PaperReadiness[];
  theory?: { correct: number; total: number };
  /** The area with the lowest share of met rows among those below the practical threshold. */
  weakest?: { area: AreaReadiness; attempt: AttemptSnapshot; result: string };
}

const empty = (): Tally => ({ met: 0, assessed: 0, total: 0 });
const time = (value?: string) => (value ? Date.parse(value) || 0 : 0);
export const share = ({ met, assessed }: Tally) => (assessed ? met / assessed : 0);

export function examReadiness(
  attempts: AttemptSnapshot[],
  catalog: CatalogEntry[],
  tasks: PublicTask[],
  review: (attemptId: string) => ExamReview = loadReview,
): Readiness {
  const entryFor = (attempt: AttemptSnapshot) => {
    const task = tasks.find((item) => item.id === attempt.taskId);
    const id = task?.sourceCatalogId ?? attempt.taskId;
    return catalog.find((entry) => entry.id === id && entry.criteria);
  };
  // The latest handed-in simulation of each paper describes the learner's current state.
  const latest = new Map<string, { attempt: AttemptSnapshot; entry: CatalogEntry }>();
  for (const attempt of attempts) {
    if (attempt.kind !== 'practice' || attempt.mode !== 'egzamin' || !attempt.submittedAt) continue;
    const entry = entryFor(attempt);
    if (!entry) continue;
    const known = latest.get(entry.id);
    if (!known || time(attempt.submittedAt) > time(known.attempt.submittedAt))
      latest.set(entry.id, { attempt, entry });
  }

  const practical = empty();
  const areas = new Map(READINESS_AREAS.map((area) => [area.id, { ...area, ...empty() }]));
  const papers: PaperReadiness[] = [];
  const failed = new Map<ResultCategory, { attempt: AttemptSnapshot; result: string }>();
  const ordered = [...latest.values()].sort(
    (left, right) => time(right.attempt.submittedAt) - time(left.attempt.submittedAt),
  );
  for (const { attempt, entry } of ordered) {
    const decisions = review(attempt.id).criteria ?? {};
    const paper: PaperReadiness = { attempt, entry, ...empty() };
    for (const item of evaluateCriteria(entry.criteria!, attempt.files ?? [])) {
      const decision = item.confirmed ? 'yes' : decisions[item.row.id];
      const category = resultCategory(item.group.result);
      const area = category ? areas.get(category) : undefined;
      for (const tally of [practical, paper, ...(area ? [area] : [])]) {
        tally.total++;
        if (decision) tally.assessed++;
        if (decision === 'yes') tally.met++;
      }
      if (decision === 'no' && category && !failed.has(category))
        failed.set(category, { attempt, result: item.group.result });
    }
    papers.push(paper);
  }

  const theoryResults = attempts
    .filter((attempt) => attempt.theoryResult)
    .sort(
      (left, right) => time(right.theoryResult!.submittedAt) - time(left.theoryResult!.submittedAt),
    )
    .flatMap((attempt) => attempt.theoryResult!.results)
    .slice(0, THEORY_SAMPLE);
  const theory = theoryResults.length
    ? {
        correct: theoryResults.filter((result) => result.correct).length,
        total: theoryResults.length,
      }
    : undefined;

  const reviewed = [...areas.values()].filter((area) => area.total > 0);
  const weakArea = reviewed
    .filter(
      (area) =>
        area.assessed >= MIN_ROWS_FOR_WEAKEST &&
        share(area) < PRACTICAL_THRESHOLD &&
        failed.has(area.id),
    )
    .sort(
      (left, right) =>
        share(left) - share(right) || right.assessed - right.met - (left.assessed - left.met),
    )[0];
  return {
    practical,
    areas: reviewed.map(({ id, label, met, assessed, total }) => ({
      area: id,
      label,
      met,
      assessed,
      total,
    })),
    papers,
    ...(theory ? { theory } : {}),
    ...(weakArea
      ? {
          weakest: {
            area: {
              area: weakArea.id,
              label: weakArea.label,
              met: weakArea.met,
              assessed: weakArea.assessed,
              total: weakArea.total,
            },
            ...failed.get(weakArea.id)!,
          },
        }
      : {}),
  };
}
