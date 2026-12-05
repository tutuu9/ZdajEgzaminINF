import { firmaContactForm } from './html-css';
import type { TopicCourse } from './types';

const source = {
  taskId: 'inf03-01-24-01-sg',
  taskVersion: 1,
  guideVersion: 1,
  page: 5,
  step: 'javascript',
};

const form = (linked: boolean) => ({
  path: 'kontakt.html',
  content: `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>Firma IT</title>
  ${linked ? '<script src="kontakt.js" defer></script>' : ''}
</head>
<body><main>${firmaContactForm}</main></body>
</html>`,
});

const handler = (code: string) => ({
  path: 'kontakt.js',
  content: `function obsluzFormularz() {
${code}
}
document.querySelector('#przeslij').addEventListener('click', obsluzFormularz);
`,
});

const fields = `  const zgoda = document.querySelector('#regulamin').checked;
  const wynik = document.querySelector('#wynik');`;

export const javascriptCourse: TopicCourse = {
  id: 'javascript',
  title: 'JavaScript',
  description: 'Obsłuż kliknięcie, odczytaj wartości z formularza i zbuduj komunikat na stronie.',
  lessons: [
    {
      id: 'skrypt',
      title: 'Podłącz skrypt do strony',
      explanation:
        'Atrybut defer pozwala przeglądarce zbudować dokument przed wykonaniem skryptu. W gotowym formularzu połącz HTML z osobnym plikiem kontakt.js.',
      reading: { book: 'javascript', chapter: 'zdarzenia', label: 'Kliknięcia i zdarzenia' },
      paper: { ...source, activity: 'connect' },
      starter: [form(false)],
      preview: 'kontakt.html',
    },
    {
      id: 'pola',
      title: 'Odczytaj tekst i stan zgody',
      explanation:
        'Wartość tekstową znajdziesz w value, a stan pola wyboru w checked. Odczytaj pola dopiero po kliknięciu, żeby reagować na bieżące dane.',
      reading: { book: 'javascript', chapter: 'formularz', label: 'Wartości pól i checkbox' },
      paper: { ...source, activity: 'read-controls' },
      starter: [form(true), handler('  // Odczytaj bieżące wartości kontrolek.')],
      preview: 'kontakt.html',
    },
    {
      id: 'warunek',
      title: 'Pokaż komunikat przy braku zgody',
      explanation:
        'Sprawdź stan pola zgody przed budowaniem komunikatu. Otwórz podgląd, pozostaw pole puste i upewnij się, że kliknięcie pokazuje czerwony tekst.',
      reading: { book: 'javascript', chapter: 'zmiana-strony', label: 'Zmiana tekstu i stylu' },
      paper: { ...source, activity: 'no-consent' },
      starter: [form(true), handler(fields + '\n  // Dodaj reakcję na brak zgody.')],
      preview: 'kontakt.html',
    },
    {
      id: 'komunikat',
      title: 'Wyświetl wynik w dwóch wierszach',
      explanation:
        'Dane wpisane przez użytkownika dodaj jako tekst. Element br rozdzieli nazwisko i treść wiadomości. Wpisz nowe dane i sprawdź, czy zastąpiły poprzedni wynik.',
      reading: { book: 'javascript', chapter: 'nowe-elementy', label: 'Tworzenie elementów DOM' },
      paper: { ...source, activity: 'result' },
      starter: [
        form(true),
        handler(`${fields}
  if (!zgoda) return;
  const osoba = [document.querySelector('#imie').value, document.querySelector('#nazwisko').value].join(' ').toUpperCase();
  const zgloszenie = document.querySelector('#zgloszenie').value;
  // Zbuduj komunikat z aktualnych danych.`),
      ],
      preview: 'kontakt.html',
    },
  ],
  project: {
    id: 'projekt',
    title: 'Uruchom formularz kontaktowy Firma IT',
    explanation:
      'Dostajesz gotowy HTML. Podłącz własny skrypt i obsłuż oba stany zgody. Sprawdź zmianę danych, zapis polskich liter wielkimi literami, kolor komunikatu i reset formularza w podglądzie.',
    reading: { book: 'javascript', chapter: 'formularz', label: 'Obsługa formularza' },
    paper: source,
    starter: [form(false)],
    preview: 'kontakt.html',
  },
};
