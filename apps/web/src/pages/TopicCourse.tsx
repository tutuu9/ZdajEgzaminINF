import { ArrowLeft, ArrowRight, BookOpen, Check, FileText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, Loading, PageHeading, usePageTitle } from '../components/common';
import { CourseArt } from '../components/CourseArt';
import { useApp } from '../context';
import {
  courseModuleHref,
  courseModuleProgress,
  isCourseTask,
  modulesOf,
  topicCourses,
} from '../topic-courses';
import type { CourseModule, TopicCourse as Course } from '../topic-courses/types';
import '../topic-courses.css';

function Lesson({ course, module }: { course: Course; module: CourseModule }) {
  const { attempts, data } = useApp();
  const task = data?.tasks.find((item) => isCourseTask(item, module));
  // Catalogue import status describes how the archive is stored. The API publishes this
  // checksum only for sources its reviewed PDF endpoint checks against the original bytes.
  const paper = data?.catalog.find(
    (item) =>
      item.id === task?.sourceCatalogId &&
      item.qualification === 'INF.03' &&
      Boolean(
        item.checkedAt &&
        item.sourcePdf?.sha256 &&
        item.attachments.some(
          ({ type, url, sha256 }) =>
            type === 'pdf' && url === item.sourcePdf?.url && sha256 === item.sourcePdf.sha256,
        ),
      ),
  );
  const { done, draft } = courseModuleProgress(module, attempts);
  return (
    <article
      className="topic-lesson surface-panel"
      data-state={done ? 'done' : draft ? 'draft' : 'open'}
    >
      <div className="topic-lesson-heading">
        <h3>{module.title}</h3>
        {done && (
          <span className="topic-lesson-done">
            <Check size={16} aria-hidden="true" /> Ukończono
          </span>
        )}
      </div>
      <p>{module.explanation}</p>
      <div className="topic-lesson-links">
        <Link
          className="text-link"
          to={`/nauka/podrecznik/${module.reading.book}/${module.reading.chapter}`}
        >
          <BookOpen size={17} aria-hidden="true" /> {module.reading.label}
        </Link>
        {paper?.sourcePdf && (
          <a
            className="text-link"
            href={`/api/v1/catalog/${encodeURIComponent(paper.id)}/sheet.pdf#page=${module.paper.page}`}
            target="_blank"
            rel="noopener"
          >
            <FileText size={17} aria-hidden="true" /> PDF CKE {paper.identifier ?? paper.title},
            str. {module.paper.page}
            {paper.sourcePdf.sourceKind === 'archive-copy' && ' (kopia archiwalna)'}
          </a>
        )}
      </div>
      {draft || paper?.sourcePdf ? (
        <Link className="button secondary" to={courseModuleHref(course, module, draft)}>
          {draft ? 'Kontynuuj' : 'Otwórz ćwiczenie'} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      ) : (
        <p>Ćwiczenie jest chwilowo niedostępne. Możesz otworzyć rozdział podręcznika.</p>
      )}
    </article>
  );
}

export function TopicCourse() {
  const { courseId } = useParams();
  const { attempts, loading, progressLoaded, progressError } = useApp();
  const course = topicCourses.find(({ id }) => id === courseId);
  usePageTitle(course?.title);
  if (!course)
    return (
      <EmptyState title="Nie znaleziono kursu" to="/nauka/kursy" label="Wróć do kursów">
        Wybierz dostępny kurs z katalogu.
      </EmptyState>
    );
  if (loading || !progressLoaded) return <Loading label="Wczytywanie postępu kursu…" />;
  const modules = modulesOf(course);
  const current = progressError
    ? undefined
    : (modules.find(
        (module) =>
          courseModuleProgress(module, attempts).draft &&
          !courseModuleProgress(module, attempts).done,
      ) ?? modules.find((module) => !courseModuleProgress(module, attempts).done));
  const completed = modules.filter((module) => courseModuleProgress(module, attempts).done).length;
  return (
    <div className="topic-course-page">
      <Link className="text-link" to="/nauka/kursy">
        <ArrowLeft size={16} aria-hidden="true" /> Kursy
      </Link>
      <div className="course-intro">
        <PageHeading title={course.title}>{course.description}</PageHeading>
        <CourseArt id={course.id} />
      </div>
      {!progressError && (
        <>
          <p className="topic-course-progress">
            Ukończono {completed} z {modules.length} części kursu.
          </p>
          <progress
            className="course-progress-meter"
            aria-label="Postęp kursu"
            max={modules.length}
            value={completed}
          />
        </>
      )}
      {course.help && (
        <Link className="text-link" to={course.help.href}>
          {course.help.label}
        </Link>
      )}
      <section aria-labelledby="course-lessons">
        <h2 id="course-lessons">Lekcje i praktyka</h2>
        <ol className="topic-lessons">
          {course.lessons.map((module) => (
            <li key={module.id} aria-current={current === module ? 'step' : undefined}>
              {current === module && <strong className="route-here">Twój kolejny krok</strong>}
              <Lesson course={course} module={module} />
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="course-project">
        <h2 id="course-project">Praca końcowa</h2>
        {current === course.project && <strong className="route-here">Twój kolejny krok</strong>}
        <Lesson course={course} module={course.project} />
      </section>
    </div>
  );
}
