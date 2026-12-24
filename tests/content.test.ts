import { describe, expect, it } from 'vitest';
import {
  catalog,
  exercises,
  lessons,
  questions,
  tasks,
  topics,
  officialTasks,
  officialQuestions,
} from '@zdaj/content';
import { toPublicQuestion, toPublicTask } from '@zdaj/shared';

describe('legacy authored fixtures and lesson integrity', () => {
  it('contains a connected learning path for all six topics', () => {
    expect(topics).toHaveLength(6);
    expect(tasks).toHaveLength(3);
    expect(exercises).toHaveLength(12);
    expect(lessons.length).toBeGreaterThanOrEqual(12);
    const topicIds = new Set(topics.map((topic) => topic.id));
    const exerciseIds = new Set(exercises.map((exercise) => exercise.id));
    for (const lesson of lessons) {
      expect(topicIds.has(lesson.topicId)).toBe(true);
      expect(lesson.body.length).toBeGreaterThan(600);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      for (const id of lesson.exerciseIds) expect(exerciseIds.has(id)).toBe(true);
    }
    for (const topic of topics) {
      expect(questions.filter((q) => q.topicId === topic.id).length).toBeGreaterThanOrEqual(8);
      expect(lessons.filter((l) => l.topicId === topic.id).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('has at least 80 distinct, fully explained questions with an unambiguous key', () => {
    expect(questions.length).toBeGreaterThanOrEqual(80);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(new Set(questions.map((q) => q.prompt)).size).toBe(questions.length);
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map((o) => o.text)).size).toBe(4);
      expect(question.options.filter((o) => o.id === question.correctOptionId)).toHaveLength(1);
      expect(question.explanation.length).toBeGreaterThan(20);
      expect(new URL(question.reference).protocol).toBe('https:');
      for (const option of question.options) expect(option.explanation.length).toBeGreaterThan(20);
    }
  });

  it('does not leak answer keys or grading probes into public DTOs', () => {
    for (const question of questions) {
      const publicQuestion = toPublicQuestion(question);
      expect(publicQuestion).not.toHaveProperty('correctOptionId');
      expect(publicQuestion).not.toHaveProperty('explanation');
      expect(publicQuestion.options.every((o) => !('explanation' in o))).toBe(true);
    }
    for (const task of tasks) {
      const publicTask = toPublicTask(task);
      expect(publicTask).not.toHaveProperty('hints');
      expect(publicTask.criteria.every((c) => !('check' in c))).toBe(true);
    }
  });

  it('keeps unsupported original examinations clearly separate from original projects', () => {
    expect(catalog).toHaveLength(officialTasks.length);
    expect(catalog.every((entry) => entry.supportStatus === 'catalog-only')).toBe(true);
    expect(catalog.every((entry) => entry.rightsStatus === 'unknown')).toBe(true);
    expect(tasks.every((task) => task.origin === 'original')).toBe(true);
    expect(catalog.find((entry) => entry.id === 'cke-wedkowanie')?.year).toBeNull();
  });

  it('defines all learning levels and manual limits for each project', () => {
    for (const task of tasks) {
      for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
        expect(task.guidance[level].length).toBeGreaterThan(0);
      }
      expect(task.hints).toHaveLength(3);
      expect(task.criteria.some((criterion) => criterion.method === 'manual')).toBe(true);
      expect(new Set(task.criteria.map((criterion) => criterion.id)).size).toBe(
        task.criteria.length,
      );
      expect(new Set(task.starterFiles.map((file) => file.path)).size).toBe(
        task.starterFiles.length,
      );
      expect(task.followUp.length).toBeGreaterThan(30);
    }
  });
});

describe('published CKE INF.03 learning set', () => {
  it('offers only original papers with explicit manual-check boundaries', () => {
    expect(officialTasks).toHaveLength(17);
    for (const task of officialTasks) {
      expect(task.origin).toBe('exam');
      expect(task.qualification).toBe('INF.03');
      expect(catalog.some((entry) => entry.id === task.sourceCatalogId)).toBe(true);
      expect(task.supportStatus).toBe('catalog-only');
      expect(task.criteria).toHaveLength(0);
      expect(task.starterFiles).toHaveLength(0);
      expect(tasks.some((legacy) => legacy.id === task.id)).toBe(false);
    }
  });
  it('preserves exact published example identity, fixed A–D letters and reviewed crop bounds', () => {
    expect(officialQuestions).toHaveLength(67);
    expect(new Set(officialQuestions.map((question) => question.id)).size).toBe(67);
    const sources = [
      {
        id: 'cke-inf03-informator-2022',
        url: 'https://bip.cke.gov.pl/attachments/download/8580',
        firstPage: 6,
        lastPage: 17,
        numbers: Array.from({ length: 26 }, (_, index) => index + 1),
      },
      {
        id: 'cke-inf03-written-2024',
        url: 'https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Przykladowe_zadania/Pisemny/inf_03_pisemny.pdf',
        firstPage: 2,
        lastPage: 13,
        numbers: Array.from({ length: 40 }, (_, index) => index + 1),
      },
      {
        id: 'cke-inf03-informatyk-2022',
        url: 'https://bip.cke.gov.pl/attachments/download/8553',
        firstPage: 34,
        lastPage: 34,
        numbers: [23],
      },
    ];
    for (const source of sources) {
      const included = officialQuestions.filter(
        (question) => question.source?.catalogId === source.id,
      );
      expect(included.map((question) => question.source?.questionNumber)).toEqual(source.numbers);
      for (const { source: excerpt } of included) {
        expect(excerpt?.url).toBe(source.url);
        expect(excerpt?.page).toBeGreaterThanOrEqual(source.firstPage);
        expect(excerpt?.page).toBeLessThanOrEqual(source.lastPage);
      }
    }
    for (const question of officialQuestions) {
      expect(question.source?.top).toBeGreaterThanOrEqual(0);
      expect(question.source?.bottom).toBeLessThanOrEqual(1);
      expect(question.source!.top!).toBeLessThan(question.source!.bottom!);
      expect(question.options.map((option) => option.text)).toEqual(['A', 'B', 'C', 'D']);
      expect(
        question.options.filter((option) => option.id === question.correctOptionId),
      ).toHaveLength(1);
      expect(toPublicQuestion(question)).not.toHaveProperty('correctOptionId');
      expect(toPublicQuestion(question)).not.toHaveProperty('explanation');
    }
  });

  it('files every question under a topic that learners can choose', () => {
    const topicIds = new Set(topics.map((topic) => topic.id));
    for (const question of officialQuestions)
      expect(topicIds.has(question.topicId), question.id).toBe(true);
    // Version 1 of these is already published with another topic and must stay as it was.
    const corrected = officialQuestions.filter(
      ({ id, version }) => id.startsWith('cke-inf03-2024-') && version === 2,
    );
    expect(corrected.map(({ source }) => source!.questionNumber)).toEqual([
      2, 3, 4, 5, 7, 8, 11, 32,
    ]);
  });

  it('discloses what the two harder-to-show source questions need', () => {
    const video = officialQuestions.find(({ id }) => id === 'cke-inf03-2022-q12')!;
    expect(video.correctOptionId).toBe('b');
    expect(toPublicQuestion(video).source?.mediaDescription).toContain('Ilustracja wprowadzenia');
    expect(officialQuestions.filter(({ source }) => source?.mediaDescription)).toEqual([video]);
    const thumbnail = officialQuestions.find(({ id }) => id === 'cke-inf03-2024-q06')!;
    expect(thumbnail.correctOptionId).toBe('b');
    expect(thumbnail.explanation).toContain('rysunek.jpg');
    expect(thumbnail.explanation).toContain('rysunek.png');
  });

  it('explains why the router example uses an editorial answer', () => {
    const example = officialQuestions.find(({ id }) => id === 'cke-inf03-informatyk-2022-q23');
    expect(example?.correctOptionId).toBe('b');
    expect(example?.explanation).toContain('w kluczu wydrukowano D');
    expect(example?.explanation).toContain('RFC 1812');
  });
});
