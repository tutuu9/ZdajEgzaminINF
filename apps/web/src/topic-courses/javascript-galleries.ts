import type { TopicCourse } from './types';

const source = {
  taskId: 'inf03-03-26-06-sg',
  taskVersion: 1,
  guideVersion: 1,
  page: 5,
  step: 'script',
};

const gallery = (linked: boolean) => ({
  path: 'kartaProduktu.html',
  content: `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<title>Fotel</title>
${linked ? '<script src="skrypt.js" defer></script>' : ''}
<body>
<main>
<section>
<h1>Galeria foteli</h1>
<button type="button" onclick="otworzOkno()"><img id="glowny" src="fotel1.png" alt="Bieżący fotel"></button>
<button type="button" onclick="zmienObraz(this.firstElementChild)"><img src="fotel1.png" alt="Fotel pierwszy"></button>
<button type="button" onclick="zmienObraz(this.firstElementChild)"><img src="fotel2.png" alt="Fotel drugi"></button>
<button type="button" onclick="zmienObraz(this.firstElementChild)"><img src="fotel3.png" alt="Fotel trzeci"></button>
<div id="okno" style="display: none">
<button type="button" aria-label="Zamknij powiększenie" onclick="zamknijOkno()">×</button>
<img id="obrazOkno" alt="Powiększony fotel">
</div>
</section>
</main>
</body>
</html>`,
});

const draftPage = gallery(true);
const handlers = (code: string) => ({ path: 'skrypt.js', content: code });
const swap = `function zmienObraz(miniatura) {
  document.getElementById('glowny').src = miniatura.src;
}`;

export const javascriptGalleriesCourse: TopicCourse = {
  id: 'galerie-js',
  title: 'Galerie i podglądy w JavaScript',
  description: 'Zmień obraz po kliknięciu i obsłuż otwieranie oraz zamykanie powiększenia.',
  lessons: [
    {
      id: 'miniatury',
      title: 'Zmień obraz główny z miniatury',
      explanation:
        'Każda miniatura przekazuje swój element. Użyj jego src do zmiany głównego obrazu. Po wczytaniu trzech PNG z arkusza kliknij każdą miniaturę.',
      reading: {
        book: 'javascript',
        chapter: 'zmiana-strony',
        label: 'Zmiana atrybutu elementu DOM',
      },
      paper: { ...source, activity: 'swap' },
      starter: [draftPage],
      preview: draftPage.path,
    },
    {
      id: 'otwarcie',
      title: 'Otwórz powiększenie bieżącego obrazu',
      explanation:
        'Główny obraz może się zmienić od ostatniego otwarcia. Odczytaj jego src przy każdym kliknięciu, przepisz do okna i pokaż okno.',
      reading: { book: 'javascript', chapter: 'zdarzenia', label: 'Reakcja na kliknięcie' },
      paper: { ...source, activity: 'open' },
      starter: [draftPage, handlers(swap)],
      preview: draftPage.path,
    },
    {
      id: 'zamkniecie',
      title: 'Zamknij okno i przygotuj ponowne otwarcie',
      explanation:
        'Zapewnij powrót okna do początkowej widoczności. Przetestuj zamknięcie, wybierz inną miniaturę i ponownie otwórz powiększenie.',
      reading: {
        book: 'javascript',
        chapter: 'zmiana-strony',
        label: 'Zmiana stylu z poziomu skryptu',
      },
      paper: { ...source, activity: 'close' },
      starter: [
        draftPage,
        handlers(`${swap}

function otworzOkno() {
  const okno = document.getElementById('okno');
  okno.style.display = 'block';
  document.getElementById('obrazOkno').src = document.getElementById('glowny').src;
}`),
      ],
      preview: draftPage.path,
    },
  ],
  project: {
    id: 'projekt',
    title: 'Uruchom galerię Karty produktu',
    explanation:
      'Wczytaj obrazy fotel1.png, fotel2.png i fotel3.png z przygotowanych materiałów arkusza. Podłącz skrypt do gotowego HTML. Sprawdź zmianę obrazu, powiększenie wybranej miniatury i zamknięcie okna.',
    reading: { book: 'html', chapter: 'obrazy-tabele', label: 'Odnośniki do plików obrazów' },
    paper: source,
    starter: [gallery(false)],
    preview: draftPage.path,
  },
};
