import { describe, expect, it, vi } from 'vitest';
import {
  toPublicQuestion,
  toPublicTask,
  type AttemptSnapshot,
  type QuestionRevision,
} from '@zdaj/shared';
import { planBackupMerge, readProgressBackup } from '../apps/web/src/backup-merge';
import { practiceStepForResult } from '../apps/web/src/practice-results';
import {
  dailyStudyAction,
  readPlanState,
  validStudyMinutes,
  validExamDate,
  recommendations,
  daysUntilExam,
  examPracticeSuggestion,
} from '../apps/web/src/study-plan';
import { studySequence } from '../apps/web/src/study-progress';
import { theoryReview } from '../apps/web/src/theory-review';
import {
  catalog,
  examStudyGuides,
  officialQuestions,
  officialTasks,
  questions,
  riverPostPractice,
  sqlGroupByPractice,
  sqlJoinPractice,
  sqlAliasPractice,
  sqlOrderByPractice,
  topics,
} from '../packages/content/src/index';

const paper = toPublicTask(officialTasks.find(({ id }) => id === 'inf03-08-25-06-sg')!);
const guide = examStudyGuides.find(({ taskId }) => taskId === paper.id)!;
const today = '2027-01-12';
const time = `${today}T12:00:00.000Z`;
const ticket = { id: 'local-attempt', token: 'local-attempt-token-000000000', deadlineAt: null };

function theory(
  id: string,
  submittedAt: string,
  results: [QuestionRevision, boolean | null][],
): AttemptSnapshot {
  const correct = results.filter(([, answer]) => answer === true).length;
  return {
    id,
    kind: 'theory',
    title: 'Przykłady CKE',
    mode: 'trening',
    level: 'beginner',
    createdAt: submittedAt,
    updatedAt: submittedAt,
    submittedAt,
    deadlineAt: null,
    ticket: { ...ticket, id },
    questions: results.map(([question]) => toPublicQuestion(question)),
    hintCount: 0,
    theoryResult: {
      correct,
      total: results.length,
      percentage: 0,
      passed: false,
      submittedAt,
      results: results.map(([question, answer]) => ({
        question: toPublicQuestion(question),
        selectedOptionId:
          answer === null
            ? null
            : answer
              ? question.correctOptionId
              : question.options.find((option) => option.id !== question.correctOptionId)!.id,
        correct: answer === true,
        correctOptionId: question.correctOptionId,
        explanation: question.explanation,
        optionExplanations: Object.fromEntries(
          question.options.map(({ id, explanation }) => [id, explanation]),
        ),
      })),
    },
  };
}

describe('repeat incorrect CKE answers', () => {
  it('uses the last answered result, excludes unavailable or legacy questions and caps the round', () => {
    const [fixed, omitted, unavailable, ...remaining] = officialQuestions.slice(0, 9);
    const original = theory('older', '2027-01-11T12:00:00Z', [
      ...[fixed!, omitted!, unavailable!, ...remaining].map(
        (question): [QuestionRevision, false] => [question, false],
      ),
      [questions[0]!, false],
    ]);
    const newer = theory('newer', time, [
      [fixed!, true],
      [omitted!, null],
    ]);
    const available = [fixed!, omitted!, ...remaining, questions[0]!].map(({ id }) => id);
    const { hasHistory, questionIds: queue } = theoryReview([newer, original], available, today);
    expect(hasHistory).toBe(true);
    expect(queue).toHaveLength(5);
    expect(queue).toContain(omitted!.id);
    expect(queue).not.toContain(fixed!.id);
    expect(queue).not.toContain(unavailable!.id);
    expect(queue).not.toContain(questions[0]!.id);
    expect(new Set(queue).size).toBe(queue.length);
    expect(theoryReview([newer], available, today).questionIds).toEqual([]);
    expect(theoryReview([original, newer], [questions[0]!.id], today)).toEqual({
      hasHistory: false,
      questionIds: [],
    });
  });

  it('schedules a corrected mistake for the second local day and restarts it after another error', () => {
    const question = officialQuestions[0]!;
    const available = [question.id];
    const attempts = [
      theory('mistake', new Date('2027-03-26T14:00:00').toISOString(), [[question, false]]),
      theory('correction', new Date('2027-03-27T23:50:00').toISOString(), [[question, true]]),
      theory('early-correct', new Date('2027-03-28T15:00:00').toISOString(), [[question, true]]),
    ];
    expect(theoryReview(attempts, available, '2027-03-28').questionIds).toEqual([]);
    expect(theoryReview(attempts, available, '2027-03-29').questionIds).toEqual(available);
    expect(theoryReview(attempts, available, '2027-03-30').questionIds).toEqual(available);

    attempts.push(
      theory('ordinary-series', new Date('2027-03-30T12:00:00').toISOString(), [[question, true]]),
    );
    expect(theoryReview(attempts, available, '2027-03-30').questionIds).toEqual([]);
    attempts.push(
      theory('new-error', new Date('2027-03-30T14:00:00').toISOString(), [[question, false]]),
    );
    expect(theoryReview(attempts, available, '2027-03-30').questionIds).toEqual(available);
    attempts.push(
      theory('new-correction', new Date('2027-03-30T15:00:00').toISOString(), [[question, true]]),
    );
    expect(theoryReview(attempts, available, '2027-03-31').questionIds).toEqual([]);
    expect(theoryReview(attempts, available, '2027-04-01').questionIds).toEqual(available);
  });

  it('reconstructs the schedule from a restored backup and ignores incomplete series', () => {
    const question = officialQuestions[0]!;
    const available = [question.id];
    const wrong = theory('wrong', new Date('2027-01-11T12:00:00').toISOString(), [
      [question, false],
    ]);
    const fixed = theory('fixed', new Date('2027-01-12T12:00:00').toISOString(), [
      [question, true],
    ]);
    const draft: AttemptSnapshot = {
      ...fixed,
      id: 'draft',
      submittedAt: undefined,
      theoryResult: undefined,
    };
    const backup = readProgressBackup(
      JSON.parse(
        JSON.stringify({
          format: 'zdaj-egzamin-inf',
          version: 2,
          exportedAt: time,
          attempts: [fixed, wrong, draft],
          level: 'beginner',
          completedLessons: [],
          learning: {},
        }),
      ),
    );
    const imported = planBackupMerge([], {}, backup).attempts;
    expect(theoryReview(imported, available, '2027-01-13').questionIds).toEqual([]);
    expect(theoryReview(imported, available, '2027-01-14').questionIds).toEqual(available);
    expect(planBackupMerge(imported, {}, backup).attempts).toEqual([]);
    expect(theoryReview([draft], available, today).hasHistory).toBe(false);
  });
});

describe('practice from a self-review', () => {
  it('points every printed result to an existing course stage', () => {
    for (const { taskId, steps } of examStudyGuides) {
      const handIn = catalog.find((entry) => entry.id === taskId)!.handIn!;
      for (const result of handIn.results) {
        const stepId = practiceStepForResult(taskId, result);
        expect(
          steps.find(({ id }) => id === stepId)?.activities?.length,
          `${taskId}: ${result}`,
        ).toBeGreaterThan(0);
      }
    }
    expect(practiceStepForResult(paper.id, 'skrypty')).toBe('php-filter');
    expect(practiceStepForResult(paper.id, 'niesklasyfikowany rezultat')).toBeUndefined();
  });

  it('round-trips a focused course stage and rejects a step outside the stage', () => {
    const focusStepId = 'php-filter';
    const [step] = studySequence(guide, focusStepId);
    const attempt: AttemptSnapshot = {
      id: ticket.id,
      ticket,
      title: paper.title,
      taskId: paper.id,
      taskVersion: guide.taskVersion,
      kind: 'practice',
      mode: 'nauka',
      level: 'beginner',
      createdAt: time,
      updatedAt: time,
      deadlineAt: null,
      hintCount: 0,
      files: guide.project!.starterFiles,
      study: { guide, current: step!.id, focusStepId, completed: {}, viewedExamples: [] },
    };
    const backup = {
      format: 'zdaj-egzamin-inf',
      version: 2,
      exportedAt: time,
      attempts: [attempt],
      level: 'beginner',
      completedLessons: [],
      learning: {},
    };
    expect(readProgressBackup(JSON.parse(JSON.stringify(backup))).attempts[0]?.study).toEqual(
      attempt.study,
    );
    attempt.study!.current = studySequence(guide)[0]!.id;
    expect(() => readProgressBackup(backup)).toThrow();
    attempt.study!.focusActivityId = step!.activity.id;
    attempt.study!.current = step!.id;
    expect(readProgressBackup(backup).attempts[0]?.study).toEqual(attempt.study);
    attempt.study!.current = studySequence(guide, focusStepId)[1]!.id;
    expect(() => readProgressBackup(backup)).toThrow();
  });
});

describe('the daily study plan', () => {
  it('suggests a different paper from a finished exam review and moves to the next weak skill after practice', () => {
    vi.stubGlobal('localStorage', {
      getItem: () =>
        JSON.stringify({
          confirmedFiles: [],
          results: { 'operacje na bazie danych': 'missing', skrypty: 'partial' },
        }),
    });
    try {
      const exam: AttemptSnapshot = {
        id: ticket.id,
        ticket,
        mode: 'egzamin',
        kind: 'practice',
        level: 'beginner',
        taskId: paper.id,
        taskVersion: paper.version,
        title: paper.title,
        createdAt: time,
        updatedAt: time,
        submittedAt: time,
        deadlineAt: null,
        hintCount: 0,
      };
      const plan = { examDate: '2027-02-01', minutesPerDay: 15 };
      const data = {
        tasks: officialTasks.map(toPublicTask),
        reviewQuestionIds: [],
        catalog,
        groupByPractice: sqlGroupByPractice,
        postPractice: riverPostPractice,
      };
      expect(examPracticeSuggestion(plan, today, [exam], data)).toMatchObject({
        kind: 'follow-up',
        href: '/praktyka/inf03-02-25-06-sg?tryb=nauka&widok=nauka&etap=queries&krok=group',
      });
      const group = examStudyGuides.find(({ taskId }) => taskId === 'inf03-02-25-06-sg')!;
      const fixed: AttemptSnapshot = {
        ...exam,
        id: 'follow-up',
        taskId: group.taskId,
        mode: 'nauka',
        submittedAt: undefined,
        study: {
          guide: group,
          current: 'queries/group',
          focusStepId: 'queries',
          focusActivityId: 'group',
          viewedExamples: [],
          completed: {
            'queries/group': {
              status: 'manual',
              checkedAt: time,
              revision: 0,
              filesHash: '0'.repeat(64),
              evidence: '',
            },
          },
        },
      };
      expect(examPracticeSuggestion(plan, today, [exam, fixed], data)).toMatchObject({
        kind: 'follow-up',
        href: '/praktyka/inf03-03-24-06-sg?tryb=nauka&widok=nauka&etap=php-form&krok=read-option',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('distinguishes an undated plan, legacy date, empty preferences and invalid data', () => {
    try {
      let value: string | null = null;
      vi.stubGlobal('localStorage', { getItem: () => value });
      expect(readPlanState()).toEqual({ plan: null, error: '' });
      for (const examDate of [null, '2027-01-15']) {
        const plan = { examDate, minutesPerDay: 30 };
        value = JSON.stringify(plan);
        expect(readPlanState()).toEqual({ plan, error: '' });
      }
      for (value of [
        '{',
        'null',
        '{}',
        JSON.stringify({ examDate: null, minutesPerDay: 0 }),
        JSON.stringify({ examDate: '2027-02-29', minutesPerDay: 30 }),
      ])
        expect(readPlanState().error).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('accepts a whole daily time budget and dates from today onwards', () => {
    for (const minutes of [1, 15, 1440]) expect(validStudyMinutes(minutes)).toBe(true);
    for (const minutes of [0, -1, 1441, 1.5, NaN, Infinity])
      expect(validStudyMinutes(minutes)).toBe(false);
    expect(validExamDate(today, today)).toBe(true);
    expect(validExamDate('2027-01-11', today)).toBe(false);
    expect(validExamDate('2027-01-13', today)).toBe(true);
  });

  it('counts calendar days across a timezone change and rejects imaginary dates', () => {
    expect(daysUntilExam('2027-03-29', '2027-03-27')).toBe(2);
    expect(daysUntilExam('2027-02-29', '2027-02-28')).toBeNaN();
  });

  it('offers a topic without a date and keeps its repeat action alongside exam advice', () => {
    const question = officialQuestions[0]!;
    const data = {
      tasks: [paper],
      reviewQuestionIds: [question.id],
      topics,
      theoryTopicIds: [question.topicId],
      catalog,
    };
    const history = [theory('older', time, [[question, false]])];
    expect(dailyStudyAction(null, today, [], data)).toEqual({
      kind: 'topic',
      topics: topics.filter(({ id }) => id === question.topicId),
      count: 5,
    });
    expect(
      dailyStudyAction({ examDate: '2027-02-01', minutesPerDay: 10 }, today, history, data),
    ).toEqual({ kind: 'review', questionIds: [question.id] });
    const near = { examDate: '2027-01-15', minutesPerDay: 30 };
    expect(dailyStudyAction(near, today, history, data)?.kind).toBe('review');
    const priority = (examDate: string | null, minutesPerDay: number) =>
      recommendations({ examDate, minutesPerDay }, today, history, data).map((a) => a.kind);
    expect(priority(null, 15)).toEqual(['review']);
    expect(priority('2027-01-19', 30)).toEqual(['practice', 'review']);
    expect(priority('2027-01-19', 29)).toEqual(['review']);
    expect(priority('2027-01-20', 30)).toEqual(['review']);
    expect(priority(today, 30)).toEqual(['review']);
    expect(examPracticeSuggestion(near, today, history, data)).toMatchObject({
      kind: 'practice',
      href: expect.stringContaining('tryb=trening'),
    });
    const past = { examDate: '2027-01-11', minutesPerDay: 30 };
    expect(dailyStudyAction(past, today, history, data)?.kind).toBe('review');
    expect(examPracticeSuggestion(past, today, history, data)).toBeUndefined();
  });

  it('resumes the saved step and advances to another paper after a course is complete', () => {
    const next = toPublicTask(officialTasks.find(({ id }) => id !== paper.id)!);
    const positions = studySequence(guide);
    const study = { guide, current: positions[1]!.id, completed: {}, viewedExamples: [] };
    const attempt: AttemptSnapshot = {
      id: ticket.id,
      ticket,
      title: paper.title,
      taskId: paper.id,
      taskVersion: guide.taskVersion,
      kind: 'practice',
      mode: 'nauka',
      level: 'beginner',
      createdAt: time,
      updatedAt: time,
      deadlineAt: null,
      hintCount: 0,
      files: guide.project!.starterFiles,
      workspace: { view: 'preview', activeFile: '', previewEntry: '', editors: {} },
      study,
    };
    const question = officialQuestions[0]!;
    const answered = theory('answered', time, [[question, true]]);
    const data = {
      tasks: [paper, next],
      topics,
      theoryTopicIds: [question.topicId],
      reviewQuestionIds: [question.id],
    };
    expect(
      dailyStudyAction(null, today, [answered, attempt], {
        ...data,
        shortPractice: sqlJoinPractice,
      }),
    ).toEqual({
      kind: 'continue',
      title: positions[1]!.activity.title,
      href: `/praktyka/${paper.id}?proba=${attempt.id}&widok=nauka`,
    });
    const training: AttemptSnapshot = { ...attempt, mode: 'trening' };
    delete training.study;
    const mistakes = theory('mistakes', time, [[question, false]]);
    const order = (examDate: string | null) =>
      recommendations({ examDate, minutesPerDay: 45 }, today, [training, mistakes], {
        ...data,
        catalog,
      });
    expect(order(null).map((a) => a.kind)).toEqual(['review', 'continue']);
    expect(order('2027-01-15')).toEqual([
      {
        kind: 'practice',
        title: training.title,
        href: `/praktyka/${paper.id}?proba=${attempt.id}&widok=preview`,
      },
      { kind: 'review', questionIds: [question.id] },
    ]);
    attempt.study = {
      ...study,
      completed: Object.fromEntries(
        positions.map(({ id }) => [
          id,
          {
            status: 'manual',
            checkedAt: time,
            revision: 0,
            filesHash: '0'.repeat(64),
            evidence: '',
          },
        ]),
      ),
    };
    expect(
      dailyStudyAction(null, today, [answered, attempt], {
        ...data,
        shortPractice: sqlJoinPractice,
      }),
    ).toEqual({
      kind: 'short-practice',
      title: 'SQL JOIN w 15 minut',
      href: '/nauka/15-minut/join',
    });
    expect(
      recommendations(null, today, [attempt], {
        ...data,
        catalog,
        aliasPractice: sqlAliasPractice,
      }),
    ).toMatchObject([{ kind: 'short-practice', href: '/nauka/15-minut/alias' }]);
    expect(
      recommendations(null, today, [attempt], {
        ...data,
        catalog,
        orderByPractice: sqlOrderByPractice,
      }),
    ).toMatchObject([{ kind: 'short-practice', href: '/nauka/15-minut/order-by' }]);
    expect(dailyStudyAction(null, today, [answered, attempt], data)).toMatchObject({
      kind: 'course',
      title: next.title,
    });
  });
});
