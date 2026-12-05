import type { TopicCourse } from './types';

const game = { taskId: 'inf03-07-26-06-sg', taskVersion: 1, guideVersion: 1 };
const atlas = { taskId: 'inf03-11-26-06-sg', taskVersion: 1, guideVersion: 1 };
const bicycles = { taskId: 'inf03-12-26-06-sg', taskVersion: 1, guideVersion: 1 };

const board = {
  path: 'gra.html',
  content: `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<title>Gra</title>
<link rel="stylesheet" href="styl.css">
<body>
<header><h1>Kółko i krzyżyk</h1></header>
<main>
<section id="lewa"><h2>Gracz 1</h2></section>
<section id="srodek"><h2>Plansza</h2></section>
<section id="prawa"><h2>Gracz 2</h2></section>
</main>
<footer>Autor</footer>
</body>
</html>`,
};

const treeImages = [
  'buk',
  'lipa',
  'wierzba',
  'brzoza',
  'dab',
  'kasztanowiec',
  'jarzebina',
  'klon',
  'magnolia',
];
const trees = {
  path: 'lisciaste.html',
  content: `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<title>Atlas drzew</title>
<link rel="stylesheet" href="styl.css">
<body>
<header><h1>Atlas drzew</h1></header>
<aside><h3>Drzewa liściaste</h3><div class="obrazy">
${treeImages.map((name) => `<img src="${name}.jpg" alt="${name}" width="150" height="100">`).join('\n')}
</div></aside>
<main id="opis"><p class="opis">Opis drzewa</p></main><footer>Atlas drzew</footer>
</body>
</html>`,
};

const treeStyles = {
  path: 'styl.css',
  content: `aside { width: 180px; }
aside img {
  display: block;
  border-right: 4px solid Crimson;
  border-bottom: 4px solid Crimson;
  border-radius: 25px;
}`,
};

const bicyclePage = {
  path: 'index.html',
  content: `<!doctype html>
<html lang="pl">
<meta charset="utf-8">
<title>Salon rowerowy</title>
<link rel="stylesheet" href="styl.css">
<body>
<header><h1>Salon rowerowy</h1></header>
<main><h2>Wybierz rower</h2></main>
<aside><h2>Producenci</h2></aside>
<footer>Oferta</footer><footer>Kontakt</footer>
</body>
</html>`,
};

export const cssLayoutsCourse: TopicCourse = {
  id: 'uklady-css',
  title: 'Układy i stany w CSS',
  description: 'Przećwicz kolumny, przewijanie, widoczność i przypięty nagłówek.',
  lessons: [
    {
      id: 'widocznosc',
      title: 'Ukryj blok, zachowując jego miejsce',
      explanation:
        'Zacznij z trzema gotowymi sekcjami gry. Porównaj visibility: hidden i display: none, a potem wybierz właściwość, która zachowuje miejsce prawego bloku.',
      reading: { book: 'css', chapter: 'uklad', label: 'Przepływ i układ bloków' },
      paper: { ...game, page: 4, step: 'layout', activity: 'hidden' },
      starter: [board],
      preview: board.path,
    },
    {
      id: 'przewijanie',
      title: 'Kontroluj przewijanie bloku',
      explanation:
        'W Atlasie drzew ustaw wysokość i przewijanie dla bloku obrazów oraz treści głównej. Porównaj długą listę miniatur z krótkim opisem. Wczytaj pliki JPG z materiałów arkusza, żeby zobaczyć zdjęcia.',
      reading: { book: 'css', chapter: 'pudelko', label: 'Rozmiar elementu i treść' },
      paper: { ...atlas, page: 3, step: 'layout', activity: 'scroll' },
      starter: [trees, treeStyles],
      preview: trees.path,
    },
    {
      id: 'stany',
      title: 'Dodaj stan po najechaniu',
      explanation:
        'Dodaj :hover do obrazów w bloku bocznym Atlasu drzew. Sprawdź, czy czerwona ramka staje się morska pod kursorem, a po jego odsunięciu wraca do poprzedniego koloru.',
      reading: { book: 'css', chapter: 'selektory', label: 'Selektory i pseudoklasy' },
      paper: { ...atlas, page: 3, step: 'details', activity: 'hover' },
      starter: [trees, treeStyles],
      preview: trees.path,
    },
  ],
  project: {
    id: 'projekt',
    title: 'Rozmieść bloki Salonu rowerowego',
    explanation:
      'Na przygotowanej strukturze ustaw nagłówek, blok główny, blok boczny oraz dwie stopki. Porównaj układ z ilustracją CKE, a po przewinięciu sprawdź nagłówek i pozycje bloków.',
    reading: { book: 'css', chapter: 'tla-pozycja', label: 'Pozycjonowanie i warstwy' },
    paper: { ...bicycles, page: 4, step: 'layout' },
    starter: [bicyclePage],
    preview: bicyclePage.path,
  },
};
