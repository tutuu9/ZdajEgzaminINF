import { useId, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context';
import { PRACTICAL_THRESHOLD } from '../exam-criteria';
import { examReadiness, share, THEORY_THRESHOLD, type Tally } from '../readiness';
import { resumeHref } from '../resume';
import { plural } from './common';
import '../readiness.css';

const percent = (value: number) => `${Math.round(value * 100)}%`;

function Bar({ value, threshold }: { value: number; threshold: number }) {
  return (
    <span className="readiness-bar" aria-hidden="true">
      <span className="readiness-bar-fill" style={{ width: percent(value) }} />
      <span className="readiness-bar-threshold" style={{ left: percent(threshold) }} />
    </span>
  );
}

function tallyText(tally: Tally) {
  return tally.assessed
    ? `${tally.met} z ${tally.assessed} (${percent(share(tally))})`
    : 'brak ocen';
}

/** Home page summary of exam criteria reviews and recent theory answers. */
export function ReadinessMap() {
  const { data, attempts, progressLoaded, progressError } = useApp();
  const headingId = useId();
  const readiness = useMemo(
    () => (data && progressLoaded ? examReadiness(attempts, data.catalog, data.tasks) : undefined),
    [attempts, data, progressLoaded],
  );
  if (progressError || !readiness) return null;
  if (!readiness.papers.length && !readiness.theory)
    return (
      <p className="readiness-empty">
        Po pierwszej serii pytań lub próbnym egzaminie z kryteriami zobaczysz tu mapę gotowości.
      </p>
    );
  const { practical, theory, areas, papers, weakest } = readiness;
  const open = practical.total - practical.assessed;

  return (
    <section className="readiness surface-panel" aria-labelledby={headingId}>
      <h2 id={headingId}>Mapa gotowości</h2>
      <p className="readiness-intro">
        {papers.length
          ? `Ostatnia próba z ${plural(papers.length, 'arkusza', 'arkuszy', 'arkuszy')} z kryteriami CKE`
          : 'Brak próbnych egzaminów z kryteriami CKE'}
        {theory
          ? ` i ${plural(theory.total, 'ostatnia odpowiedź', 'ostatnie odpowiedzi', 'ostatnich odpowiedzi')} z teorii.`
          : '.'}
      </p>
      <dl className="readiness-overview">
        <div>
          <dt>Teoria · próg {percent(THEORY_THRESHOLD)}</dt>
          <dd>
            {theory
              ? `${theory.correct} z ${theory.total} (${percent(theory.correct / theory.total)})`
              : 'brak serii'}
          </dd>
          {theory && <Bar value={theory.correct / theory.total} threshold={THEORY_THRESHOLD} />}
        </div>
        <div>
          <dt>Praktyka · próg {percent(PRACTICAL_THRESHOLD)}</dt>
          <dd>{papers.length ? tallyText(practical) : 'brak próby'}</dd>
          {practical.assessed > 0 && (
            <Bar value={share(practical)} threshold={PRACTICAL_THRESHOLD} />
          )}
        </div>
      </dl>
      {open > 0 && (
        <p className="readiness-note">
          Nieocenione kryteria: {open}. Oceń je w raporcie próby, aby szacunek był pełny.
        </p>
      )}
      {areas.length > 0 && (
        <ul className="readiness-areas" aria-label="Obszary części praktycznej">
          {areas.map((area) => (
            <li key={area.area}>
              <span className="readiness-area-label">{area.label}</span>
              <span className="readiness-area-value">{tallyText(area)}</span>
              {area.assessed > 0 && <Bar value={share(area)} threshold={PRACTICAL_THRESHOLD} />}
            </li>
          ))}
        </ul>
      )}
      {weakest && (
        <div className="readiness-weakest">
          <div>
            <h3>Na dziś</h3>
            <p>
              Najsłabszy obszar: <strong>{weakest.area.label}</strong>, spełnione{' '}
              {tallyText(weakest.area)}. W próbie „{weakest.attempt.title}” rezultat „
              {weakest.result}” ma niespełnione kryteria — przećwicz ten etap z raportu.
            </p>
          </div>
          <Link className="button secondary" to={resumeHref(weakest.attempt, 'report')}>
            Otwórz raport próby <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      )}
      <p className="readiness-note">
        To szacunek z Twoich ocen i kontroli platformy, a nie wynik CKE. Dane zostają w tej
        przeglądarce i trafiają do kopii postępu.
      </p>
    </section>
  );
}
