import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronRight, BookOpen, Clock3, Layers3 } from 'lucide-react';
import { useApp } from '../context';
import { readPlanState } from '../study-plan';
import { ErrorNotice, ExternalLink, Loading } from '../components/common';
import { courseHref, topicCourses } from '../topic-courses';
import { CourseArt } from '../components/CourseArt';
import workstation from '../workstation.svg';

export function Entry() {
  const { attempts, completed, progressLoaded, progressError } = useApp();
  const location = useLocation();
  const [state, check] = useState(readPlanState);
  if (new URLSearchParams(location.search).has('temat'))
    return <Navigate to={'/nauka' + location.search + location.hash} replace />;
  if (!progressLoaded) return <Loading />;
  if (attempts.length || completed.length || state.plan)
    return <Navigate to={'/nauka' + location.search + location.hash} replace />;
  if (progressError || state.error)
    return (
      <div className="surface-panel wizard">
        <h1>Wróć do nauki</h1>
        <ErrorNotice message={state.error} onRetry={() => check(readPlanState())} />
        <div className="button-row">
          <Link className="button primary" to="/moje-prace">
            Moje prace
          </Link>
          <Link className="text-link" to="/nauka">
            Otwórz panel nauki
          </Link>
        </div>
      </div>
    );
  return <Landing />;
}

const paths = [
  {
    icon: BookOpen,
    label: 'Kursy krok po kroku',
    href: '/nauka/kursy',
    text: 'Od pierwszej strony po projekt z bazą danych.',
  },
  {
    icon: Clock3,
    label: 'Mam 15 minut',
    href: '/nauka/15-minut',
    text: 'Przećwicz jedno zapytanie SQL lub formularz PHP.',
  },
  {
    icon: Layers3,
    label: 'Arkusze CKE',
    href: '/arkusze',
    text: 'Rozwiąż całe zadanie w warunkach egzaminu.',
  },
];

export function Landing() {
  const { data } = useApp();
  const [explain, setExplain] = useState(false);
  const demo = data?.shortPractice?.example;
  const paper = data?.catalog.find((p) => p.id === demo?.source.catalogId);
  return (
    <div className="academy">
      <section className="intro">
        <div>
          <h1>
            Zdaj egzamin
            <br />
            INF.03
          </h1>
          <p>
            Twórz strony, pisz zapytania SQL i rozwiązuj prawdziwe arkusze CKE. Ćwicz we własnym
            tempie, prosto w przeglądarce.
          </p>
          <div className="button-row">
            <Link className="button primary" to="/plan">
              Zacznij naukę <ArrowRight size={20} />
            </Link>
            <Link className="intro-link" to="/arkusze">
              Zobacz arkusze <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <img src={workstation} width="530" height="420" alt="" />
      </section>
      <section className="entry-paths" aria-label="Sposoby nauki">
        {paths.map(({ icon: Icon, label, href, text }) => (
          <Link key={href} to={href}>
            <Icon aria-hidden size={24} />
            <div>
              <h2>{label}</h2>
              <p>{text}</p>
            </div>
            <ChevronRight size={17} aria-hidden />
          </Link>
        ))}
      </section>
      {demo && paper?.sourcePdf && (
        <section className="demo">
          <div>
            <h2>Jak połączyć dwie tabele?</h2>
            <p>
              Przyjrzyj się zapytaniu z arkusza „{paper.title}”. Zobacz, jak działa JOIN, a potem
              napisz własne zapytanie.
            </p>
            <ExternalLink href={paper.sourcePdf.url + '#page=' + demo.source.page}>
              {paper.sourcePdf.sourceLabel}, str. {demo.source.page}, zapytanie{' '}
              {demo.source.queryNumber}
            </ExternalLink>
          </div>
          <div className="query-sample">
            <div>
              <span>Przykład SQL</span>
              <button aria-pressed={explain} onClick={() => setExplain(!explain)}>
                {explain ? 'Pokaż kod' : 'Pokaż omówienie'}
              </button>
            </div>
            <div aria-live="polite">
              {explain ? (
                <p>{demo.explanation}</p>
              ) : (
                <pre>
                  <code>{demo.sql}</code>
                </pre>
              )}
            </div>
            <Link to="/nauka/15-minut/join">
              Przećwicz JOIN <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}
      <section>
        <div className="section-heading">
          <h2>Wybierz kurs</h2>
          <Link className="text-link" to="/nauka/kursy">
            Wszystkie kursy <ChevronRight size={17} />
          </Link>
        </div>
        <div className="course-shelf">
          {topicCourses.slice(0, 4).map((course) => (
            <Link key={course.id} to={courseHref(course)}>
              <CourseArt id={course.id} />
              <strong>{course.title}</strong>
            </Link>
          ))}
        </div>
      </section>
      <section className="starter-faq">
        <h2>Przed startem</h2>
        <details>
          <summary>Jak pracować z arkuszem?</summary>
          <p>
            Otwórz oryginalny PDF i pobierz materiały. W trybie nauki wskazówki prowadzą przez
            kolejne wymagania. W symulacji egzaminu pracujesz samodzielnie.
          </p>
        </details>
        <details>
          <summary>Co zobaczę po oddaniu pracy?</summary>
          <p>
            W arkuszach z opracowanymi kryteriami zobaczysz potwierdzone elementy i te, które trzeba
            ocenić samodzielnie. Szacunek pomaga zaplanować powtórkę. Oficjalny wynik ustala
            egzaminator.
          </p>
        </details>
        <details>
          <summary>Gdzie zapisuje się mój postęp?</summary>
          <p>W tej przeglądarce. Przed zmianą urządzenia pobierz kopię w sekcji „Moje prace”.</p>
        </details>
        <div className="button-row">
          <Link className="text-link" to="/jak-wyglada-egzamin">
            Jak wygląda egzamin?
          </Link>
          <Link className="text-link" to="/faq">
            Więcej odpowiedzi
          </Link>
        </div>
      </section>
    </div>
  );
}
