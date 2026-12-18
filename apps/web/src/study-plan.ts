import {
  THEORY_REVIEW_LIMIT,
  type AttemptSnapshot,
  type Bootstrap,
  type Topic,
} from '@zdaj/shared';
import { loadReview } from './exam-report';
import { practiceSkillForResult } from './practice-results';
import { resumeHref, resumeStep, studyStageHref } from './resume';
import { studyDayNumber } from './study-day';
import { studySequence } from './study-progress';
import { theoryReview } from './theory-review';

export interface StudyPlan {
  examDate: string | null;
  minutesPerDay: number;
}

export type DailyAction =
  | { kind: 'review'; questionIds: string[] }
  | { kind: 'topic'; topics: Topic[]; count: number }
  | { kind: 'continue' | 'course' | 'short-practice'; title: string; href: string };

export type ExamAction = { kind: 'follow-up' | 'practice'; title: string; href: string };

type DailyStudyContent = Pick<
  Bootstrap,
  | 'tasks'
  | 'reviewQuestionIds'
  | 'topics'
  | 'theoryTopicIds'
  | 'shortPractice'
  | 'groupByPractice'
  | 'orderByPractice'
  | 'aliasPractice'
  | 'postPractice'
>;
type ExamStudyContent = Pick<Bootstrap, 'tasks' | 'catalog' | 'groupByPractice' | 'postPractice'>;

const storageKey = 'zdaj:study-plan';

export function daysUntilExam(examDate: string, today: string): number {
  return studyDayNumber(examDate) - studyDayNumber(today);
}

export function validStudyMinutes(minutes: number): boolean {
  return Number.isInteger(minutes) && minutes > 0 && minutes <= 1440;
}

export function validExamDate(value: string, today: string) {
  return daysUntilExam(value, today) >= 0;
}

export type PlanState = { plan: StudyPlan | null; error: string };

export function readPlanState(): PlanState {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === null) return { plan: null, error: '' };
    const plan: unknown = JSON.parse(stored);
    if (
      plan &&
      typeof plan === 'object' &&
      'examDate' in plan &&
      (plan.examDate === null ||
        (typeof plan.examDate === 'string' && Number.isFinite(studyDayNumber(plan.examDate)))) &&
      'minutesPerDay' in plan &&
      typeof plan.minutesPerDay === 'number' &&
      validStudyMinutes(plan.minutesPerDay)
    )
      return { plan: { examDate: plan.examDate, minutesPerDay: plan.minutesPerDay }, error: '' };
    return { plan: null, error: 'Nie udało się odczytać planu. Możesz ustawić go ponownie.' };
  } catch {
    return { plan: null, error: 'Ta przeglądarka nie pozwala odczytać planu nauki.' };
  }
}

export function saveStudyPlan(plan: StudyPlan | null) {
  if (plan) localStorage.setItem(storageKey, JSON.stringify(plan));
  else localStorage.removeItem(storageKey);
}

function hasUnfinishedStep(study: NonNullable<AttemptSnapshot['study']>) {
  return studySequence(study.guide, study.focusStepId, study.focusActivityId).some(
    ({ id }) => !study.completed[id],
  );
}

function examFollowUp(attempts: AttemptSnapshot[], data: ExamStudyContent): ExamAction | undefined {
  const exam = attempts
    .filter(
      (attempt) => attempt.kind === 'practice' && attempt.mode === 'egzamin' && attempt.submittedAt,
    )
    .sort((a, b) => Date.parse(b.submittedAt!) - Date.parse(a.submittedAt!))[0];
  if (!exam?.submittedAt) return;
  const examTime = Date.parse(exam.submittedAt);
  const source = data.tasks.find((task) => task.id === exam.taskId);
  const paper = data.catalog.find(({ id }) => id === source?.sourceCatalogId);
  if (!paper?.handIn || !source) return;

  const { results } = loadReview(exam.id);
  const skills = new Set(
    paper.handIn.results
      .filter((result) => results[result] === 'partial' || results[result] === 'missing')
      .map((result) => practiceSkillForResult(paper.id, result, source.technologies)),
  );
  const options = [
    {
      skill: 'sql',
      catalogId: data.groupByPractice?.exercise.source.catalogId,
      stepId: 'queries',
      activityId: 'group',
      title: 'Pogrupuj notatki za pomocą GROUP BY',
    },
    {
      skill: 'sql',
      catalogId: 'inf03-03-24-06-sg',
      stepId: 'queries',
      activityId: 'query-two',
      title: 'Połącz pomiary z wodowskazami za pomocą JOIN',
    },
    {
      skill: 'php',
      catalogId: data.postPractice?.source.catalogId,
      stepId: 'php-form',
      activityId: 'read-option',
      title: 'Odczytaj wybór przesłany przez POST',
    },
    {
      skill: 'php',
      catalogId: 'inf03-08-25-06-sg',
      stepId: 'php-filter',
      activityId: 'guard',
      title: 'Sprawdź, czy formularz przesłał pole w POST',
    },
  ] as const;
  for (const { skill, catalogId, stepId, activityId, title } of options) {
    if (!skills.has(skill) || !catalogId || catalogId === paper.id) continue;
    const course = data.tasks.find((task) => task.sourceCatalogId === catalogId);
    if (!course) continue;
    const code = `${stepId}/${activityId}`;
    if (
      attempts.some((attempt) => {
        const completed = attempt.study?.completed[code]?.checkedAt;
        return attempt.taskId === course.id && completed && Date.parse(completed) >= examTime;
      })
    ) {
      skills.delete(skill);
      continue;
    }
    const draft = attempts.find(
      (attempt) =>
        attempt.taskId === course.id &&
        !attempt.submittedAt &&
        attempt.study?.focusStepId === stepId &&
        attempt.study.focusActivityId === activityId,
    );
    return {
      kind: 'follow-up',
      title: `${title} · ${course.title}`,
      href: draft ? resumeHref(draft, 'study') : studyStageHref(course.id, stepId, activityId),
    };
  }
}

export function examPracticeSuggestion(
  plan: StudyPlan,
  today: string,
  attempts: AttemptSnapshot[],
  data: ExamStudyContent,
): ExamAction | undefined {
  if (plan.examDate === null) return undefined;
  const days = daysUntilExam(plan.examDate, today);
  if (days < 0) return undefined;
  const followUp = examFollowUp(attempts, data);
  if (followUp) return followUp;
  if (days > 0 && days <= 7 && plan.minutesPerDay >= 30) {
    const sqlTasks = data.tasks.filter((task) => task.topicIds.includes('sql'));
    const drafts = attempts.filter(
      (attempt) => attempt.kind === 'practice' && !attempt.submittedAt,
    );
    const training = drafts.find(
      (attempt) =>
        attempt.mode === 'trening' && sqlTasks.some((task) => task.id === attempt.taskId),
    );
    if (training) return { kind: 'practice', title: training.title, href: resumeHref(training) };
    const task = sqlTasks.find((item) => item.id === drafts[0]?.taskId) ?? sqlTasks[0];
    if (task)
      return {
        kind: 'practice',
        title: task.title,
        href: `/praktyka/${encodeURIComponent(task.id)}?tryb=trening`,
      };
  }
}

type Suggestion = DailyAction | ExamAction;

function sameDestination(a: Suggestion, b: Suggestion) {
  if (!('href' in a && 'href' in b)) return a.kind === b.kind;
  const id = (href: string) => new URLSearchParams(href.split('?')[1]).get('proba');
  return a.href === b.href || (id(a.href) !== null && id(a.href) === id(b.href));
}

export function recommendations(
  plan: StudyPlan | null,
  today: string,
  attempts: AttemptSnapshot[],
  data: DailyStudyContent & ExamStudyContent,
) {
  const daily = dailyStudyAction(plan, today, attempts, data);
  const exam = plan && examPracticeSuggestion(plan, today, attempts, data);
  const days = plan?.examDate ? daysUntilExam(plan.examDate, today) : 0;
  const urgent = days > 0 && days <= 7 && (plan?.minutesPerDay ?? 0) >= 30;
  const draft = attempts.find(
    (a) =>
      !a.submittedAt &&
      (a.kind === 'theory' || (a.taskId && (!a.study || hasUnfinishedStep(a.study)))),
  );
  const resume: DailyAction | undefined = draft
    ? { kind: 'continue', title: resumeStep(draft) ?? draft.title, href: resumeHref(draft) }
    : undefined;
  const choices = [urgent && exam, daily?.kind === 'review' && daily, resume, daily, exam];
  const result: Suggestion[] = [];
  for (const item of choices) {
    if (!item || result.some((a) => sameDestination(a, item))) continue;
    if (item.kind === 'continue' && result.some((a) => a.kind === 'continue')) continue;
    result.push(item);
  }
  return result;
}

export function dailyStudyAction(
  plan: StudyPlan | null,
  today: string,
  attempts: AttemptSnapshot[],
  data: DailyStudyContent,
): DailyAction | undefined {
  const { tasks, reviewQuestionIds } = data;
  const { questionIds } = theoryReview(attempts, reviewQuestionIds, today);
  const count = plan
    ? Math.min(THEORY_REVIEW_LIMIT, Math.max(1, Math.floor(plan.minutesPerDay / 2)))
    : THEORY_REVIEW_LIMIT;
  if (questionIds.length) return { kind: 'review', questionIds: questionIds.slice(0, count) };

  if (!attempts.length) {
    const topics = data.topics.filter(({ id }) => data.theoryTopicIds?.includes(id));
    if (topics.length) return { kind: 'topic', topics, count };
  }

  const course = attempts.find(
    ({ kind, mode, taskId, study, submittedAt }) =>
      kind === 'practice' &&
      taskId &&
      !submittedAt &&
      (mode === 'trening' || (mode === 'nauka' && study && hasUnfinishedStep(study))),
  );
  if (course)
    return {
      kind: 'continue',
      title: resumeStep(course) ?? course.title,
      href: resumeHref(course, course.mode === 'nauka' ? 'study' : undefined),
    };

  const shortPractice = [
    { available: data.shortPractice, path: 'join', title: 'SQL JOIN w 15 minut' },
    { available: data.groupByPractice, path: 'group-by', title: 'SQL GROUP BY w 15 minut' },
    { available: data.orderByPractice, path: 'order-by', title: 'SQL ORDER BY w 15 minut' },
    { available: data.aliasPractice, path: 'alias', title: 'SQL AS w 15 minut' },
    { available: data.postPractice, path: 'post', title: 'PHP POST w 15 minut' },
  ].find(({ available }) => available);
  if (shortPractice)
    return {
      kind: 'short-practice',
      title: shortPractice.title,
      href: `/nauka/15-minut/${shortPractice.path}`,
    };

  const completedTasks = new Set(
    attempts
      .filter(
        ({ kind, mode, study, submittedAt }) =>
          kind === 'practice' &&
          mode === 'nauka' &&
          !study?.focusStepId &&
          (submittedAt || (study?.guide.project && !hasUnfinishedStep(study))),
      )
      .map((attempt) => attempt.taskId),
  );
  const task = tasks.find((item) => !completedTasks.has(item.id)) ?? tasks[0];
  if (task)
    return {
      kind: 'course',
      title: task.title,
      href: `/praktyka/${encodeURIComponent(task.id)}?tryb=nauka&widok=nauka`,
    };
}
