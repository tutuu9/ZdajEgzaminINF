import { ArrowLeft, ChevronRight, FileCode2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, Loading, PageHeading } from '../components/common';
import { useApp } from '../context';
import { resumeHref } from '../resume';
import { LEARNING_FAQ } from '../faq-help';
import { CourseArt } from '../components/CourseArt';
import { courseModuleProgress, modulesOf, courseHref, topicCourses } from '../topic-courses';
import '../topic-courses.css';

export function Courses() {
  const { attempts, data, loading, progressLoaded, progressError } = useApp();
  if (loading && !data) return <Loading />;
  if (!data)
    return (
      <EmptyState failed title="Nie udało się wczytać kursów" to="/moje-prace" label="Moje prace">
        Zapisane prace są dostępne w tej przeglądarce.
      </EmptyState>
    );

  return (
    <div className="courses-page">
      <Link className="text-link" to="/nauka">
        <ArrowLeft size={16} aria-hidden="true" /> Nauka
      </Link>
      <PageHeading title="Kursy">Wybierz temat albo przejdź przez cały arkusz INF.03.</PageHeading>
      <section className="topic-course-catalogue surface-panel" aria-labelledby="topic-courses">
        <div>
          <h2 id="topic-courses">Kursy tematyczne</h2>
          <p>
            Możesz wybrać dowolny kurs. Od podstaw zacznij od HTML i CSS, potem przejdź do
            JavaScript i PHP z SQL.
          </p>
        </div>
        <div className="learning-project-list">
          {topicCourses.map((course) => {
            const modules = modulesOf(course);
            const completed = modules.filter(
              (module) => courseModuleProgress(module, attempts).done,
            ).length;
            return (
              <Link className="learning-project-row" key={course.id} to={courseHref(course)}>
                <CourseArt id={course.id} />
                <div>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  {progressLoaded && !progressError && (
                    <span className="course-count">
                      Ukończono {completed} z {modules.length}
                      <progress aria-label={course.title} max={modules.length} value={completed} />
                    </span>
                  )}
                </div>
                <span className="learning-row-action">
                  Otwórz kurs <ChevronRight size={18} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="learning-projects surface-panel" aria-labelledby="paper-courses">
        <div className="section-heading">
          <div>
            <h2 id="paper-courses">Kursy z arkuszami CKE</h2>
            <Link className="text-link" to={LEARNING_FAQ}>
              Jak uczyć się z arkusza?
            </Link>
          </div>
          <Link className="text-link" to="/arkusze">
            Wyszukaj arkusz <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="learning-project-list">
          {data.tasks.map((task, index) => {
            const draft = attempts.find(
              (attempt) =>
                attempt.taskId === task.id &&
                attempt.mode === 'nauka' &&
                attempt.study &&
                !attempt.study.focusStepId &&
                !attempt.submittedAt,
            );
            return (
              <Link
                className="learning-project-row"
                key={task.id}
                to={
                  draft ? resumeHref(draft, 'study') : `/praktyka/${task.id}?tryb=nauka&widok=nauka`
                }
              >
                <span className={`exam-app-icon exam-color-${index % 3}`}>
                  <FileCode2 size={27} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.technologies.join(' / ')}</p>
                </div>
                <span className="learning-row-action">
                  {draft ? 'Kontynuuj' : 'Ucz się'}
                  <ChevronRight size={18} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
