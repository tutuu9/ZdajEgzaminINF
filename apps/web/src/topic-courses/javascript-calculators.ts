import type { TopicCourse } from './types';

const source = {
  taskId: 'inf03-02-25-01-sg',
  taskVersion: 1,
  guideVersion: 1,
  page: 5,
  step: 'script',
};

const calculator = (linked: boolean, action = '') => ({
  path: 'koszty.html',
  content: `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<title>Koszt montażu paneli</title>
${linked ? '<script src="skrypt.js" defer></script>' : ''}
<body>
<main>
<h1>Kalkulator montażu</h1>
<label>Szerokość <input id="szerokosc" type="number" step="any"></label>
<label>Długość <input id="dlugosc" type="number" step="any"></label>
<fieldset>
<legend>Typ panelu</legend>
<label><input name="panel" type="radio" value="12"> Panele laminowane</label>
<label><input name="panel" type="radio" value="14"> Panele winylowe</label>
<label><input name="panel" type="radio" value="18"> Deska podłogowa</label>
</fieldset>
<button type="button"${action}>Oblicz</button>
<p id="wynik"></p>
</main>
</body>
</html>`,
});

const draftPage = calculator(true, ' onclick="obliczKoszt()"');
const partialScript = (body: string) => ({
  path: 'skrypt.js',
  content: `function obliczKoszt() {
${body}
}`,
});
const dimensions = `  const szerokosc = document.getElementById('szerokosc').value;
  const dlugosc = document.getElementById('dlugosc').value;`;

export const javascriptCalculatorsCourse: TopicCourse = {
  id: 'kalkulatory-js',
  title: 'Kalkulatory w JavaScript',
  description: 'Odczytaj dane formularza, sprawdź je i oblicz koszt montażu paneli.',
  lessons: [
    {
      id: 'liczby',
      title: 'Odczytaj wymiary po każdym kliknięciu',
      explanation:
        'Pole liczbowe wciąż udostępnia value jako tekst. Odczytaj oba wymiary w funkcji, żeby ponowne kliknięcie używało aktualnych wartości, także ułamków.',
      reading: { book: 'javascript', chapter: 'formularz', label: 'Odczyt pól formularza' },
      paper: { ...source, activity: 'read' },
      starter: [draftPage, partialScript('  // Odczytaj wymiary w tym miejscu.')],
      preview: draftPage.path,
    },
    {
      id: 'opcje',
      title: 'Pobierz stawkę z zaznaczonej opcji',
      explanation:
        'Opcje mają wspólną nazwę, ale tylko jedna jest checked. Odczytaj jej stawkę i przetestuj różne typy paneli na tym samym formularzu.',
      reading: { book: 'html', chapter: 'formularze', label: 'Grupy przycisków wyboru' },
      paper: { ...source, activity: 'type' },
      starter: [
        draftPage,
        partialScript(dimensions + '\n  // Ustal stawkę według zaznaczonej opcji.'),
      ],
      preview: draftPage.path,
    },
    {
      id: 'walidacja',
      title: 'Zatrzymaj obliczenie przy pustych danych',
      explanation:
        'Sprawdź wartość pustego pola przed przeliczeniem tekstu. Wyświetl komunikat w akapicie wyniku i przerwij funkcję. Przetestuj pustą szerokość i pustą długość osobno.',
      reading: { book: 'javascript', chapter: 'formularz', label: 'Warunki przed użyciem danych' },
      paper: { ...source, activity: 'validate' },
      starter: [
        draftPage,
        partialScript(`${dimensions}
  const opcja = document.querySelector('input[name="panel"]:checked');
  const stawka = Number(opcja?.value ?? 0);
  // Obsłuż brak wymaganych danych.`),
      ],
      preview: draftPage.path,
    },
  ],
  project: {
    id: 'projekt',
    title: 'Zaprogramuj kalkulator z arkusza Panele podłogowe',
    explanation:
      'Dostajesz gotowe pola i miejsce na wynik. Podłącz własny skrypt, sprawdź dane, pomnóż wymiary i oblicz koszt według stawki. Porównaj pusty formularz oraz wyniki dla kilku typów paneli z arkuszem.',
    reading: { book: 'javascript', chapter: 'obliczenia-data', label: 'Obliczenia w JavaScript' },
    paper: source,
    starter: [calculator(false)],
    preview: draftPage.path,
  },
};
