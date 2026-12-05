import type { AttemptSnapshot, ExamStudyGuide, PublicTask } from '@zdaj/shared';
import { resumeHref, studyStageHref } from '../resume';
import { studySequence } from '../study-progress';
import { cssLayoutsCourse } from './css-layouts';
import { htmlCssCourse } from './html-css';
import { javascriptCourse } from './javascript';
import { javascriptCalculatorsCourse } from './javascript-calculators';
import { javascriptGalleriesCourse } from './javascript-galleries';
import { phpSqlCourse } from './php-sql';
import { rasterGraphicsCourse } from './raster-graphics';
import { relationalSqlCourse } from './relational-sql';
import type { CourseModule, TopicCourse } from './types';

export const topicCourses: TopicCourse[] = [
  htmlCssCourse,
  javascriptCourse,
  phpSqlCourse,
  relationalSqlCourse,
  rasterGraphicsCourse,
  cssLayoutsCourse,
  javascriptCalculatorsCourse,
  javascriptGalleriesCourse,
];
export const courseHref = (course: TopicCourse) => `/nauka/kursy/${course.id}`;
export const modulesOf = (course: TopicCourse) => [...course.lessons, course.project];
const moduleKey = (course: TopicCourse, module: CourseModule) => `${course.id}/${module.id}`;

export function findCourseModule(key: string | null, taskId: string) {
  const course = topicCourses.find(({ id }) => key?.startsWith(id + '/'));
  const module = course && modulesOf(course).find((item) => moduleKey(course, item) === key);
  return course && module?.paper.taskId === taskId ? { course, module } : undefined;
}

export function isCourseTask(task: PublicTask, module: CourseModule) {
  return (
    task.id === module.paper.taskId &&
    task.version === module.paper.taskVersion &&
    task.origin === 'exam' &&
    !!task.sourceCatalogId
  );
}

export function isCourseGuide(guide: ExamStudyGuide, module: CourseModule) {
  return (
    guide.taskId === module.paper.taskId &&
    guide.taskVersion === module.paper.taskVersion &&
    guide.version === module.paper.guideVersion
  );
}

export function courseModuleProgress(module: CourseModule, attempts: AttemptSnapshot[]) {
  const { step, activity } = module.paper;
  const matching = attempts.filter(
    (attempt) =>
      attempt.kind === 'practice' &&
      attempt.mode === 'nauka' &&
      attempt.study &&
      isCourseGuide(attempt.study.guide, module),
  );
  const done = matching.some(({ study }) => {
    if (!study) return false;
    const steps = studySequence(study.guide, step, activity);
    return steps.length > 0 && steps.every(({ id }) => Boolean(study.completed[id]));
  });
  const draft = matching.find(
    (attempt) =>
      !attempt.submittedAt &&
      attempt.study?.focusStepId === step &&
      attempt.study.focusActivityId === activity,
  );
  return { done, draft };
}

export function courseModuleHref(
  course: TopicCourse,
  module: CourseModule,
  draft?: AttemptSnapshot,
) {
  const { taskId, step, activity } = module.paper;
  const href = draft ? resumeHref(draft, 'study') : studyStageHref(taskId, step, activity);
  return `${href}&kurs=${encodeURIComponent(moduleKey(course, module))}`;
}
