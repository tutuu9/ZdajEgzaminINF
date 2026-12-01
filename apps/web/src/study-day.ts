import { useEffect, useState } from 'react';

const dayMs = 86_400_000;

export function localStudyDay(date = new Date()): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

export function studyDayNumber(date: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
  const time = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
    ? time / dayMs
    : NaN;
}

export function useLocalStudyDay(): string {
  const [day, setDay] = useState(localStudyDay);
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      const now = new Date();
      setDay(localStudyDay(now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    };
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return day;
}
