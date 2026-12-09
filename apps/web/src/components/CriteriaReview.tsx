import { useMemo } from 'react';
import { ArrowRight, Check, CircleDashed, Info, ShieldCheck } from 'lucide-react';
import type { CatalogCriteria, ProjectFile } from '@zdaj/shared';
import {
  evaluateCriteria,
  summarizeCriteria,
  withDecision,
  type CriterionDecision,
  type CriterionEvaluation,
  type ProbeOutcome,
} from '../exam-criteria';
import type { ExamReview } from '../exam-report';
import { practiceStepForResult } from '../practice-results';

const DECISIONS: { value: CriterionDecision; label: string }[] = [
  { value: 'yes', label: 'Spełnione' },
  { value: 'no', label: 'Niespełnione' },
];

const plural = (count: number, one: string, few: string, many: string) => {
  const rule = new Intl.PluralRules('pl').select(count);
  return `${count} ${rule === 'one' ? one : rule === 'few' ? few : many}`;
};
const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

function ProbeList({ probes }: { probes: ProbeOutcome[] }) {
  return (
    <ul className="criteria-probes">
      {probes.map((probe, index) => (
        <li key={index} className={`probe-${probe.status}`}>
          {probe.status === 'passed' ? (
            <Check size={14} aria-label="Znaleziono" />
          ) : (
            <CircleDashed size={14} aria-label="Nie potwierdzono" />
          )}
          <span>{probe.evidence}</span>
        </li>
      ))}
    </ul>
  );
}

function CriterionRow({
  item,
  decision,
  onDecide,
}: {
  item: CriterionEvaluation;
  decision: CriterionDecision | undefined;
  onDecide: (decision: CriterionDecision) => void;
}) {
  const { row, probes, confirmed } = item;
  const passed = probes.filter((probe) => probe.status === 'passed').length;
  return (
    <li
      className={`criteria-row${confirmed ? ' confirmed' : decision ? ` decided-${decision}` : ''}`}
    >
      <div className="criteria-row-text">
        <span className="criteria-id">
          {row.id}
          <small>str. {row.page}</small>
        </span>
        <p>{row.summary}</p>
      </div>
      {confirmed ? (
        <details className="criteria-auto">
          <summary>
            <ShieldCheck size={16} aria-hidden /> Potwierdzone automatycznie
          </summary>
          <ProbeList probes={probes} />
        </details>
      ) : (
        <div className="criteria-decide">
          <div role="radiogroup" aria-label={`Ocena kryterium ${row.id}`}>
            {DECISIONS.map((option) => (
              <label key={option.value} className={`decision-${option.value}`}>
                <input
                  type="radio"
                  name={`criterion-${row.id}`}
                  checked={decision === option.value}
                  onChange={() => onDecide(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {(probes.length > 0 || row.manual) && (
            <details className="criteria-hints">
              <summary>
                <Info size={15} aria-hidden />
                {probes.length
                  ? `Podpowiedzi platformy: ${passed} z ${probes.length}`
                  : 'Jak to sprawdzić'}
              </summary>
              {probes.length > 0 && <ProbeList probes={probes} />}
              {row.confirms && probes.length > 0 && (
                <p className="criteria-hint-note">
                  Nie wszystko udało się potwierdzić. Inne poprawne rozwiązanie też jest możliwe —
                  porównaj z arkuszem i zdecyduj sam.
                </p>
              )}
              {row.manual && <p className="criteria-hint-note">Sprawdź sam: {row.manual}</p>}
            </details>
          )}
        </div>
      )}
    </li>
  );
}

/**
 * The paper's marking criteria row by row: rows the platform confirms from the saved files,
 * the learner's own decision for the rest, and an estimate against the 75% threshold that is
 * explicitly not a CKE result.
 */
export function CriteriaReview({
  criteria,
  files,
  paperId,
  review,
  onChange,
  practicing,
  onPractice,
}: {
  criteria: CatalogCriteria;
  files: ProjectFile[];
  paperId: string;
  review: ExamReview;
  onChange: (next: ExamReview) => void;
  practicing: boolean;
  onPractice: (stepId: string) => void;
}) {
  const evaluation = useMemo(() => evaluateCriteria(criteria, files), [criteria, files]);
  const decisions = review.criteria ?? {};
  const summary = summarizeCriteria(evaluation, decisions);
  const met = summary.confirmed + summary.selfMet;
  const missing = Math.max(0, summary.threshold - met);
  const thresholdPercent = (summary.threshold / summary.total) * 100;

  return (
    <div className="exam-report-block criteria-review">
      <h3>Kryteria oceniania — wiersz po wierszu</h3>
      <p className="exam-report-note">
        Arkusz ocenia {plural(summary.total, 'kryterium', 'kryteria', 'kryteriów')}. Platforma
        potwierdza z Twoich plików tylko to, co da się sprawdzić bez uruchamiania PHP. Resztę oceń
        sam, porównując pracę z arkuszem. Opisy to skrót platformy — rozstrzyga oryginalny dokument
        zasad oceniania.
      </p>

      <div className="criteria-score">
        <div
          className="criteria-bar"
          role="img"
          aria-label={`Potwierdzone automatycznie ${summary.confirmed}, według Twojej oceny ${summary.selfMet}, próg ${summary.threshold} z ${summary.total}`}
        >
          <span
            className="criteria-bar-confirmed"
            style={{ width: `${(summary.confirmed / summary.total) * 100}%` }}
          />
          <span
            className="criteria-bar-self"
            style={{ width: `${(summary.selfMet / summary.total) * 100}%` }}
          />
          <span className="criteria-bar-threshold" style={{ left: `${thresholdPercent}%` }} />
        </div>
        <dl className="criteria-counts">
          <div>
            <dt>Potwierdzone automatycznie</dt>
            <dd>{summary.confirmed}</dd>
          </div>
          <div>
            <dt>Spełnione według Ciebie</dt>
            <dd>{summary.selfMet}</dd>
          </div>
          <div>
            <dt>Niespełnione</dt>
            <dd>{summary.selfNotMet}</dd>
          </div>
          <div>
            <dt>Do oceny</dt>
            <dd>{summary.open}</dd>
          </div>
        </dl>
        <p className="exam-report-summary" role="status">
          {summary.open > 0
            ? `Oceń jeszcze ${plural(summary.open, 'kryterium', 'kryteria', 'kryteriów')}. Próg 75% to ${summary.threshold} z ${summary.total}.`
            : met >= summary.threshold
              ? `Szacunek: ${met} z ${summary.total} (${percent(met, summary.total)}%) — powyżej progu 75%.`
              : `Szacunek: ${met} z ${summary.total} (${percent(met, summary.total)}%) — do progu 75% brakuje ${plural(missing, 'kryterium', 'kryteriów', 'kryteriów')}.`}
        </p>
        <p className="exam-report-note">
          To nie jest wynik CKE. Szacunek łączy kontrole platformy z Twoją oceną; egzaminator ocenia
          każde kryterium samodzielnie.
        </p>
      </div>

      {criteria.groups.map((group) => {
        const items = evaluation.filter((item) => item.group === group);
        const groupMet = items.filter(
          (item) => item.confirmed || decisions[item.row.id] === 'yes',
        ).length;
        const needsPractice = items.some((item) => decisions[item.row.id] === 'no');
        const stepId = needsPractice ? practiceStepForResult(paperId, group.result) : undefined;
        return (
          <section
            key={group.id}
            className="criteria-group"
            aria-labelledby={`criteria-${group.id}`}
          >
            <h4 id={`criteria-${group.id}`}>
              <span>
                {group.id} · {group.result}
              </span>
              <small>
                {groupMet}/{items.length}
              </small>
            </h4>
            {group.note && (
              <details className="criteria-group-note">
                <summary>Uwagi do oceniania</summary>
                <p>{group.note}</p>
              </details>
            )}
            <ul className="criteria-rows">
              {items.map((item) => (
                <CriterionRow
                  key={item.row.id}
                  item={item}
                  decision={decisions[item.row.id]}
                  onDecide={(decision) =>
                    onChange(withDecision(review, evaluation, item.row.id, decision))
                  }
                />
              ))}
            </ul>
            {stepId && (
              <div className="exam-result-practice">
                <button
                  className="button secondary"
                  type="button"
                  disabled={practicing}
                  onClick={() => onPractice(stepId)}
                  aria-label={`Przećwicz ten etap – ${group.result}`}
                >
                  Przećwicz ten etap
                  <ArrowRight size={17} aria-hidden />
                </button>
                <small>Otworzysz naukę z kopią swoich plików.</small>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
