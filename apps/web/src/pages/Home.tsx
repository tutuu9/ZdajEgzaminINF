import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Code2,
  GraduationCap,
  Settings2,
  Timer,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { courseHref, courseModuleProgress, modulesOf, topicCourses } from '../topic-courses';
import { useApp } from '../context';
import { EmptyState, LevelPicker, Loading, TopicIcon } from '../components/common';
import { StudyPlanCard } from '../components/StudyPlanCard';
import { ReadinessMap } from '../components/ReadinessMap';

export function Home() {
  const { data, loading, level, setLevel, completed, attempts, progressLoaded, progressError } =
    useApp();
  if (loading && !data) return <Loading />;
  if (!data)
    return (
      <EmptyState
        failed
        title="Nie udało się wczytać nauki"
        to="/moje-prace"
        label="Otwórz zapisane prace"
      >
        Sprawdź połączenie z serwerem. Twoje zapisane pliki nadal są w tej przeglądarce.
      </EmptyState>
    );
  const active =
    progressLoaded && !progressError && attempts.find((a) => !a.submittedAt && a.study);
  const course =
    active &&
    topicCourses.find((c) => modulesOf(c).some((m) => courseModuleProgress(m, [active]).draft));
  const modules = course ? modulesOf(course) : [];
  const doneCount = modules.filter((m) => courseModuleProgress(m, attempts).done).length;
  return (
    <div className="learning-home">
      <header className="learning-heading">
        <div>
          <p className="qualification-label">Przygotowanie do INF.03</p>
          <h1>Ucz się. Po swojemu.</h1>
          <p>Wróć do swojej pracy lub wybierz temat na dziś.</p>
        </div>
        <details className="learning-preferences">
          <summary aria-label="Ustawienia nauki">
            <Settings2 size={20} />
            <span>Poziom pomocy</span>
          </summary>
          <div className="preference-popover glass-panel">
            <h2>Ile objaśnień potrzebujesz?</h2>
            <LevelPicker value={level} onChange={setLevel} />
            <p>Poziom zmienia ilość pomocy. Wymagania arkusza pozostają takie same.</p>
          </div>
        </details>
      </header>
      <StudyPlanCard />
      {course && (
        <Link className="course-resume" to={courseHref(course)}>
          <BookOpen size={20} />
          <strong>{course.title}</strong>
          <progress value={doneCount} max={modules.length} aria-label="Postęp kursu" />
          <span>
            Ukończono {doneCount} z {modules.length}
          </span>
          <ChevronRight size={17} />
        </Link>
      )}
      <div className="dashboard-links">
        <Link className="learning-callout glass-panel" to="/nauka/kursy">
          <BookOpen size={24} aria-hidden="true" />
          <span>
            <strong>Kursy</strong>
            Wybierz, czego chcesz się nauczyć, i pracuj krok po kroku.
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>

        {(data.shortPractice ||
          data.groupByPractice ||
          data.orderByPractice ||
          data.aliasPractice ||
          data.postPractice) && (
          <Link className="learning-callout glass-panel" to="/nauka/15-minut">
            <Clock3 size={24} aria-hidden="true" />
            <span>
              <strong>Mam 15 minut</strong>
              Przećwicz jeden krok SQL albo PHP z arkusza CKE.
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        )}
        <Link className="learning-callout glass-panel" to="/nauka/podrecznik">
          <BookMarked size={24} />
          <span>
            <strong>Podręcznik: HTML, CSS, JavaScript, SQL i PHP</strong>
            Wyjaśnienia i krótkie przykłady powiązane z arkuszami CKE.
          </span>
          <ChevronRight size={18} />
        </Link>
      </div>
      <ReadinessMap />
      <div className="learning-secondary">
        <section className="foundation-section">
          <div className="section-heading">
            <div>
              <h2>Potrzebujesz podstaw?</h2>
              <p>Wróć do jednego tematu, kiedy go potrzebujesz.</p>
            </div>
            <Link
              className="icon-button"
              aria-label="Wszystkie lekcje podstaw"
              to="/nauka/podstawy"
            >
              <ArrowRight size={19} />
            </Link>
          </div>
          <div className="foundation-list">
            {data.topics.map((topic) => {
              const lessons = data.lessons.filter((lesson) => lesson.topicId === topic.id);
              const done =
                lessons.length > 0 && lessons.every((lesson) => completed.includes(lesson.id));
              return (
                <Link key={topic.id} to={`/nauka/podstawy?temat=${topic.id}`}>
                  <span className="foundation-icon">
                    <TopicIcon id={topic.id} size={19} />
                  </span>
                  <span>{topic.title}</span>
                  {done ? <Check size={17} className="text-green" /> : <ChevronRight size={16} />}
                </Link>
              );
            })}
          </div>
        </section>
        <aside className="theory-shortcut glass-panel">
          <span className="shortcut-icon">
            <GraduationCap size={32} strokeWidth={1.5} />
          </span>
          <h2>Chwila na teorię.</h2>
          <p>Krótka seria pytań CKE. Po oddaniu serii zobaczysz, co warto powtórzyć.</p>
          <Link className="button secondary" to="/teoria">
            Otwórz teorię
            <ArrowRight size={17} />
          </Link>
          <small>{data.questionCount} opublikowanych przykładów CKE</small>
          <div className="shortcut-foot">
            <BookOpen size={16} />
            <span>Spokojnie, we własnym tempie.</span>
          </div>
        </aside>
      </div>
      <Link className="learning-callout glass-panel" to="/jak-wyglada-egzamin">
        <Timer size={24} />
        <span>
          <strong>Jak wygląda egzamin?</strong>
          Stanowisko, 150 minut pracy i oddanie płyty — krok po kroku.
        </span>
        <ChevronRight size={18} />
      </Link>
      <div className="learning-footnote">
        <Code2 size={18} />
        <p>Omówienia pomagają w nauce. Oryginalne wymagania zawsze znajdziesz w arkuszu CKE.</p>
      </div>
    </div>
  );
}
