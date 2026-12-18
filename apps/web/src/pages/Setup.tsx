import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { Level } from '@zdaj/shared';
import { useApp } from '../context';
import { ErrorNotice, LevelPicker, Loading } from '../components/common';
import { useLocalStudyDay } from '../study-day';
import { readPlanState, saveStudyPlan, validExamDate, validStudyMinutes } from '../study-plan';
import { storeLevel } from '../storage';

const prompts = ['Jaki jest Twój poziom?', 'Kiedy masz egzamin?', 'Ile czasu masz dziennie?'];

export function Setup() {
  const { level, progressLoaded, progressError } = useApp();
  if (!progressLoaded) return <Loading />;
  if (progressError)
    return (
      <Link className="button secondary" to="/nauka">
        Przejdź do nauki bez zapisu
      </Link>
    );
  return <Wizard initialLevel={level} />;
}

function Wizard({ initialLevel }: { initialLevel: Level }) {
  const [saved] = useState(readPlanState);
  const [level, setLevel] = useState(initialLevel);
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(saved.plan?.examDate ?? '');
  const [unknown, setUnknown] = useState(saved.plan?.examDate === null);
  const [minutes, setMinutes] = useState(String(saved.plan?.minutesPerDay ?? 30));
  const [error, setError] = useState(saved.error);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const today = useLocalStudyDay();
  const navigate = useNavigate();
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  function move(next: number) {
    setError('');
    setStep(next);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (step > 0 && !unknown && !validExamDate(date, today)) {
      setStep(1);
      setError('Wybierz dzisiejszą lub przyszłą datę albo zaznacz „Jeszcze nie wiem”.');
      return;
    }
    if (step < 2) {
      move(step + 1);
      return;
    }
    if (!validStudyMinutes(Number(minutes))) {
      setError('Wpisz pełną liczbę minut od 1 do 1440.');
      return;
    }
    setBusy(true);
    try {
      await storeLevel(level);
    } catch {
      setBusy(false);
      setError('Nie zapisano poziomu pomocy. Sprawdź ustawienia przeglądarki i spróbuj ponownie.');
      return;
    }
    try {
      saveStudyPlan({ examDate: unknown ? null : date, minutesPerDay: Number(minutes) });
    } catch {
      setBusy(false);
      setError('Poziom zapisany. Nie udało się zapisać terminu i czasu nauki. Spróbuj ponownie.');
      return;
    }
    navigate('/nauka', { replace: true });
  }
  return (
    <form className="wizard surface-panel" onSubmit={(e) => void submit(e)} noValidate>
      <div className="wizard-top">
        <strong>Plan nauki · {step + 1} z 3</strong>
        {!busy && (
          <Link className="text-link" to="/nauka" replace>
            Pomiń
          </Link>
        )}
      </div>
      <progress max={3} value={step + 1} aria-label="Etap konfiguracji" />
      <div key={step} className="wizard-step">
        <h1 ref={heading} tabIndex={-1}>
          {prompts[step]}
        </h1>
        {step === 0 && (
          <>
            <p>Dobierz ilość podpowiedzi. Wymagania egzaminacyjne pozostają takie same.</p>
            <LevelPicker value={level} onChange={setLevel} />
          </>
        )}
        {step === 1 && (
          <>
            <p>Przed egzaminem zaproponujemy Ci dodatkową praktykę. Termin możesz dodać później.</p>
            <label className="field">
              Data egzaminu
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={unknown}
              />
            </label>
            <label className="unknown-date">
              <input
                type="checkbox"
                checked={unknown}
                onChange={(e) => setUnknown(e.target.checked)}
              />
              Jeszcze nie wiem
            </label>
          </>
        )}
        {step === 2 && (
          <>
            <p>Na tej podstawie dobierzemy liczbę pytań do powtórki.</p>
            <div className="time-picks">
              {[15, 30, 60, 90].map((n) => (
                <button
                  type="button"
                  disabled={busy}
                  key={n}
                  aria-pressed={Number(minutes) === n}
                  onClick={() => setMinutes(String(n))}
                >
                  {n} min
                </button>
              ))}
            </div>
            <label className="field">
              Minuty nauki dziennie
              <input
                type="number"
                disabled={busy}
                min={1}
                max={1440}
                inputMode="numeric"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
            </label>
            <small>Twój plan zapisze się w tej przeglądarce.</small>
          </>
        )}
      </div>
      <ErrorNotice message={error} />
      <div className="wizard-bottom">
        {step === 0 ? (
          <Link className="text-link" to="/start">
            <ArrowLeft size={17} /> Wstecz
          </Link>
        ) : (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={() => move(step - 1)}
          >
            <ArrowLeft size={17} /> Wstecz
          </button>
        )}
        <button type="submit" className="button primary" disabled={busy}>
          {step === 2 ? (
            <>
              Zapisz plan <Check size={18} />
            </>
          ) : (
            <>
              Dalej <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
