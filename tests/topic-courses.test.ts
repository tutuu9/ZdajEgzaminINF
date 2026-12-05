import { describe, expect, it } from 'vitest';
import { catalog, examStudyGuides, officialTasks } from '@zdaj/content';
import { REVIEWED_EXAM_PDFS } from '../apps/api/src/exam-pdf';
import { handbookBooks } from '../apps/web/src/handbook';
import {
  findCourseModule,
  isCourseGuide,
  modulesOf,
  topicCourses,
} from '../apps/web/src/topic-courses';
import { studySequence } from '../apps/web/src/study-progress';

describe('thematic courses', () => {
  for (const course of topicCourses) {
    it(`${course.title}: points to verified CKE practice, real reading and existing starter paths`, () => {
      const modules = modulesOf(course);
      expect(course.lessons.length).toBeGreaterThanOrEqual(3);
      expect(new Set(modules.map(({ id }) => id)).size).toBe(modules.length);
      for (const module of modules) {
        const { taskId, taskVersion, page, step, activity } = module.paper;
        const task = officialTasks.find(
          (item) => item.id === taskId && item.version === taskVersion,
        )!;
        expect(task.origin).toBe('exam');
        const paper = catalog.find(({ id }) => id === task.sourceCatalogId)!;
        expect(paper.qualification).toBe('INF.03');
        expect(paper.checkedAt).toBeTruthy();
        const pdf = REVIEWED_EXAM_PDFS[paper.id]!;
        expect(pdf.theory).toBeUndefined();
        expect(pdf.sha256).toMatch(/^[a-f0-9]{64}$/);
        expect(paper.attachments).toContainEqual(
          expect.objectContaining({ type: 'pdf', url: pdf.url, sha256: pdf.sha256 }),
        );
        const guide = examStudyGuides.find((item) => isCourseGuide(item, module))!;
        expect(guide.steps.find(({ id }) => id === step)?.page).toBe(page);
        expect(studySequence(guide, step, activity).length).toBeGreaterThan(0);
        const paths = guide.project?.starterFiles.map(({ path }) => path);
        for (const starter of module.starter ?? []) expect(paths).toContain(starter.path);
        if (module.preview) expect(paths).toContain(module.preview);
        const book = handbookBooks.find(({ id }) => id === module.reading.book);
        expect(book?.chapters.some(({ id }) => id === module.reading.chapter)).toBe(true);
        expect(findCourseModule(`${course.id}/${module.id}`, taskId)?.module).toBe(module);
        expect(findCourseModule(`${course.id}/${module.id}`, 'another-paper')).toBeUndefined();
      }
    });
  }
});
