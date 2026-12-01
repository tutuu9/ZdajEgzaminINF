import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import type { Topic } from '@zdaj/shared';
import { errorMessage } from '../api';
import { useApp } from '../context';
import { resumeHref } from '../resume';
import { useLocalStudyDay } from '../study-day';
import {
  dailyStudyAction,
  daysUntilExam,
  examPracticeSuggestion,
  readStudyPlan,
  saveStudyPlan,
  validStudyMinutes,
  type StudyPlan,
} from '../study-plan';
import { createTheoryAttempt } from '../theory-review';
import { ErrorNotice, plural } from './common';
import { TheoryReviewButton } from './TheoryReviewButton';
import '../study-plan.css';

export function StudyPlanCard() {
  const { data, attempts, progressLoaded } = useApp();
  const headingId = useId();
  const [plan, setPlan] = useState(readStudyPlan);
  const [editing, setEditing] = useState(false);
  const today = useLocalStudyDay();
  const [error, setError] = useState('');
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (!editing && wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const days = plan ? daysUntilExam(plan.examDate, today) : null;
  const action = data && progressLoaded ? dailyStudyAction(plan, today, attempts, data) : undefined;
  const examSuggestion =
    plan && data && progressLoaded
      ? examPracticeSuggestion(plan, today, attempts, data)
      : undefined;
  const showExamSuggestion =
    examSuggestion && (!action || !('href' in action) || action.href !== examSuggestion.href);
  const update = (value: StudyPlan | null) => {
    try {
      saveStudyPlan(value);
      setPlan(value);
      setEditing(false);
      setError('');
    } catch {
      setError('Nie udało się zapisać planu w tej przeglądarce.');
    }
  };
  const cancel = () => {
    setEditing(false);
    setError('');
  };

  return (
    <section className="study-plan surface-panel" aria-labelledby={headingId}>
      <div className="study-plan-heading">
        <div>
          <h2 id={headingId}>Plan nauki</h2>
          <p>
            {days === null
              ? 'Możesz dodać termin egzaminu i ustawić dzienny czas nauki.'
              : days < 0
                ? 'Termin minął. Możesz ustawić nową datę egzaminu.'
                : days === 0
                  ? 'Egzamin jest dziś.'
                  : `${days} ${days === 1 ? 'dzień' : 'dni'} do egzaminu · ${plan!.minutesPerDay} min dziennie`}
          </p>
        </div>
        {!editing && (
          <button ref={editButton} className="button secondary" onClick={() => setEditing(true)}>
            {plan ? 'Zmień plan' : 'Ułóż plan'}
          </button>
        )}
      </div>
      {editing && <StudyPlanForm plan={plan} today={today} onSave={update} onCancel={cancel} />}
      <ErrorNotice message={error} />
      {!editing && action && (
        <div className="study-plan-action">
          <div>
            <h3>Na dziś</h3>
            {action.kind === 'review' ? (
              <p>
                Wróć do pytań CKE, które wymagają powtórki ·{' '}
                {plural(action.questionIds.length, 'pytanie', 'pytania', 'pytań')}
              </p>
            ) : action.kind === 'topic' ? (
              <p>Wybierz temat krótkiej serii pytań CKE.</p>
            ) : (
              <p>
                <strong>{action.title}</strong>
              </p>
            )}
          </div>
          {action.kind === 'review' ? (
            <TheoryReviewButton questionIds={action.questionIds} />
          ) : action.kind === 'topic' ? (
            <StudyPlanTopicForm topics={action.topics} count={action.count} />
          ) : (
            <Link className="button primary" to={action.href}>
              {action.kind === 'continue'
                ? 'Kontynuuj praktykę'
                : action.kind === 'short-practice'
                  ? 'Otwórz krótkie ćwiczenie'
                  : 'Przejdź do nauki'}
              <ArrowRight size={17} aria-hidden />
            </Link>
          )}
        </div>
      )}
      {!editing && showExamSuggestion && (
        <div className="study-plan-action">
          <div>
            <h3>
              {examSuggestion.kind === 'follow-up' ? 'Po próbnym egzaminie' : 'Przed egzaminem'}
            </h3>
            <p>{examSuggestion.title}</p>
          </div>
          <Link className="button secondary" to={examSuggestion.href}>
            Otwórz trening <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      )}
    </section>
  );
}

function StudyPlanTopicForm({ topics, count }: { topics: Topic[]; count: number }) {
  const { level } = useApp();
  const navigate = useNavigate();
  const [topicId, setTopicId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const topic = topics.find(({ id }) => id === topicId);
  const start = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!topic || busy) return;
    setBusy(true);
    setError('');
    try {
      const attempt = await createTheoryAttempt(
        { mode: 'trening', topicId: topic.id, count, level },
        `Przykłady CKE: ${topic.title}`,
      );
      navigate(resumeHref(attempt));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <form className="study-plan-topic" onSubmit={(event) => void start(event)}>
        <label className="field">
          <span>Temat teorii</span>
          <select
            value={topic ? topicId : ''}
            disabled={busy}
            onChange={(event) => setTopicId(event.target.value)}
          >
            <option value="">Wybierz temat</option>
            {topics.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <button className="button primary" disabled={!topic || busy}>
          Rozpocznij trening
          {busy ? (
            <Loader2 className="spin" size={17} aria-hidden />
          ) : (
            <ArrowRight size={17} aria-hidden />
          )}
        </button>
      </form>
      <ErrorNotice message={error} />
    </div>
  );
}

function StudyPlanForm({
  plan,
  today,
  onSave,
  onCancel,
}: {
  plan: StudyPlan | null;
  today: string;
  onSave: (plan: StudyPlan | null) => void;
  onCancel: () => void;
}) {
  const [examDate, setExamDate] = useState(plan?.examDate ?? '');
  const [minutes, setMinutes] = useState(String(plan?.minutesPerDay ?? 20));
  const [invalid, setInvalid] = useState<'date' | 'minutes'>();
  const errorId = useId();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const days = daysUntilExam(examDate, today);
    const minutesPerDay = Number(minutes);
    if (!Number.isFinite(days) || days < 0) setInvalid('date');
    else if (!validStudyMinutes(minutesPerDay)) setInvalid('minutes');
    else {
      setInvalid(undefined);
      onSave({ examDate, minutesPerDay });
    }
  };
  return (
    <form className="study-plan-form" onSubmit={submit} noValidate>
      <div className="study-plan-fields">
        <label className="field">
          <span>Data egzaminu</span>
          <input
            type="date"
            autoFocus
            min={today}
            value={examDate}
            aria-invalid={invalid === 'date'}
            aria-describedby={invalid === 'date' ? errorId : undefined}
            onChange={(event) => setExamDate(event.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Minuty nauki dziennie</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={1440}
            value={minutes}
            aria-invalid={invalid === 'minutes'}
            aria-describedby={invalid === 'minutes' ? errorId : undefined}
            onChange={(event) => setMinutes(event.target.value)}
            required
          />
        </label>
      </div>
      {invalid && (
        <p id={errorId} className="study-plan-error" role="alert">
          {invalid === 'date'
            ? 'Wybierz dzisiejszą lub przyszłą datę egzaminu.'
            : 'Wpisz pełną liczbę minut od 1 do 1440.'}
        </p>
      )}
      <div className="button-row">
        <button type="submit" className="button primary">
          Zapisz plan
        </button>
        <button type="button" className="button secondary" onClick={onCancel}>
          Anuluj
        </button>
        {plan && (
          <button type="button" className="button quiet" onClick={() => onSave(null)}>
            Usuń plan
          </button>
        )}
      </div>
    </form>
  );
}
