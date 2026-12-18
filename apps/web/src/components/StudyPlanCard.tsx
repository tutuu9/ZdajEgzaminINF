import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import type { Topic } from '@zdaj/shared';
import { errorMessage } from '../api';
import { useApp } from '../context';
import { resumeHref } from '../resume';
import { useLocalStudyDay } from '../study-day';
import {
  recommendations,
  validExamDate,
  type DailyAction,
  type ExamAction,
  daysUntilExam,
  readPlanState,
  saveStudyPlan,
  validStudyMinutes,
  type StudyPlan,
} from '../study-plan';
import { createTheoryAttempt } from '../theory-review';
import { ErrorNotice, plural } from './common';
import { TheoryReviewButton } from './TheoryReviewButton';
import '../study-plan.css';

export function StudyPlanCard() {
  const { data, attempts, progressLoaded, progressError } = useApp();
  const headingId = useId();
  const [initial] = useState(readPlanState);
  const [plan, setPlan] = useState(initial.plan);
  const [editing, setEditing] = useState(false);
  const today = useLocalStudyDay();
  const [error, setError] = useState(initial.error);
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (!editing && wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const days = plan?.examDate ? daysUntilExam(plan.examDate, today) : null;
  const choices =
    data && progressLoaded && !progressError ? recommendations(plan, today, attempts, data) : [];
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
              ? plan
                ? `${plan.minutesPerDay} min dziennie · bez terminu egzaminu`
                : 'Możesz dodać termin egzaminu i ustawić dzienny czas nauki.'
              : days < 0
                ? 'Termin minął. Możesz ustawić nową datę egzaminu.'
                : days === 0
                  ? 'Egzamin jest dziś.'
                  : `${days} ${days === 1 ? 'dzień' : 'dni'} do egzaminu · ${plan!.minutesPerDay} min dziennie`}
          </p>
        </div>
        {!editing && (
          <button ref={editButton} className="button secondary" onClick={() => setEditing(true)}>
            {plan?.examDate === null ? 'Dodaj termin egzaminu' : plan ? 'Zmień plan' : 'Ułóż plan'}
          </button>
        )}
      </div>
      {editing && <StudyPlanForm plan={plan} today={today} onSave={update} onCancel={cancel} />}
      <ErrorNotice message={error} />
      {!editing &&
        choices.map((action, i) => <Suggestion key={action.kind} action={action} main={i === 0} />)}
    </section>
  );
}

function Suggestion({ action, main }: { action: DailyAction | ExamAction; main: boolean }) {
  const messages = {
    topic: 'Wybierz temat krótkiej serii pytań CKE.',
    continue: 'Wróć do miejsca, w którym przerwano pracę.',
    'short-practice': 'Wystarczy kwadrans, żeby przećwiczyć jeden krok.',
    course: 'Przejdź do kolejnego arkusza.',
    practice: 'Do egzaminu został najwyżej tydzień. W planie masz czas na trening SQL.',
    'follow-up': 'Ten krok pomoże Ci poprawić pracę po próbnym egzaminie.',
    review: 'Czas na powtórkę pytań CKE.',
  };
  const practice = action.kind === 'continue' && action.href.startsWith('/praktyka');
  return (
    <div className={`study-plan-action ${main ? 'today-focus' : 'today-other'}`}>
      <div>
        {main && <h3>Na dziś</h3>}
        {'title' in action && <strong>{action.title}</strong>}
        <p>
          {messages[action.kind]}{' '}
          {action.kind === 'review' &&
            plural(action.questionIds.length, 'pytanie', 'pytania', 'pytań')}
        </p>
      </div>
      {action.kind === 'review' ? (
        <TheoryReviewButton questionIds={action.questionIds} primary={main} />
      ) : action.kind === 'topic' ? (
        <StudyPlanTopicForm topics={action.topics} count={action.count} primary={main} />
      ) : (
        <Link className={`button ${main ? 'primary' : 'secondary'}`} to={action.href}>
          {action.kind === 'continue'
            ? practice
              ? 'Kontynuuj praktykę'
              : 'Kontynuuj'
            : action.kind === 'short-practice'
              ? 'Otwórz krótkie ćwiczenie'
              : action.kind === 'course'
                ? 'Przejdź do nauki'
                : 'Otwórz trening'}
          <ArrowRight size={17} aria-hidden />
        </Link>
      )}
    </div>
  );
}

function StudyPlanTopicForm({
  topics,
  count,
  primary,
}: {
  topics: Topic[];
  count: number;
  primary: boolean;
}) {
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
        <button
          className={primary ? 'button primary' : 'button secondary'}
          disabled={!topic || busy}
        >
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
  const [unknown, setUnknown] = useState(plan?.examDate === null);
  const [minutes, setMinutes] = useState(String(plan?.minutesPerDay ?? 20));
  const [invalid, setInvalid] = useState<'date' | 'minutes'>();
  const errorId = useId();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const minutesPerDay = Number(minutes);
    if (!unknown && !validExamDate(examDate, today)) setInvalid('date');
    else if (!validStudyMinutes(minutesPerDay)) setInvalid('minutes');
    else {
      setInvalid(undefined);
      onSave({ examDate: unknown ? null : examDate, minutesPerDay });
    }
  };
  return (
    <form className="study-plan-form" onSubmit={submit} noValidate>
      <div className="study-plan-fields">
        <label className="field">
          <span>Data egzaminu</span>
          <input
            type="date"
            autoFocus={!unknown}
            disabled={unknown}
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
      <label className="unknown-date">
        <input
          type="checkbox"
          checked={unknown}
          onChange={(event) => {
            setUnknown(event.target.checked);
            setInvalid(undefined);
          }}
        />
        Jeszcze nie wiem
      </label>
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
