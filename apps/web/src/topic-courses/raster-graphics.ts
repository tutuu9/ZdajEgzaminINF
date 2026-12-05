import type { TopicCourse } from './types';

const atlas = { taskId: 'inf03-11-26-06-sg', taskVersion: 1, guideVersion: 1 };
const rivers = { taskId: 'inf03-03-24-06-sg', taskVersion: 1, guideVersion: 1 };
const bicycles = { taskId: 'inf03-12-26-06-sg', taskVersion: 1, guideVersion: 1 };
const product = { taskId: 'inf03-03-26-06-sg', taskVersion: 1, guideVersion: 1 };
const images = {
  book: 'html',
  chapter: 'obrazy-tabele',
  label: 'Pliki obrazów na stronie',
} as const;

export const rasterGraphicsCourse: TopicCourse = {
  id: 'grafika-rastrowa',
  title: 'Grafika rastrowa',
  description: 'Przygotuj obrazy w lokalnym edytorze grafiki i porównaj rezultaty z arkuszami.',
  lessons: [
    {
      id: 'proporcje',
      title: 'Skaluj obraz z zachowaniem proporcji',
      explanation:
        'Otwórz kopię materiału z Atlasu drzew. Zablokuj proporcje i ustaw wymiar z polecenia. Po eksporcie sprawdź rozmiar i nazwę pliku w jego właściwościach.',
      reading: images,
      paper: { ...atlas, page: 3, step: 'graphics', activity: 'resize' },
    },
    {
      id: 'przezroczystosc',
      title: 'Usuń tło i zachowaj przezroczystość',
      explanation:
        'Na kopii mapy z Poziomów rzek dodaj kanał alfa i zaznacz tło. Wyeksportuj PNG i otwórz go ponownie. Szachownica edytora oznacza przezroczystość, a białe piksele zasłonią tło strony.',
      reading: images,
      paper: { ...rivers, page: 3, step: 'graphics', activity: 'transparent' },
    },
    {
      id: 'odbicie',
      title: 'Sprawdź kierunek odbicia obrazu',
      explanation:
        'Rozpakuj materiały Salonu rowerowego i otwórz obraz wskazany w arkuszu. Wybierz odbicie poziome albo pionowe zgodnie z poleceniem i porównaj oba brzegi obrazu z oryginałem.',
      reading: images,
      paper: { ...bicycles, page: 3, step: 'graphics', activity: 'mirror' },
    },
  ],
  project: {
    id: 'projekt',
    title: 'Wytnij i zapisz trzy fotele z Karty produktu',
    explanation:
      'Pobierz materiały z arkusza i pracuj na kopii fotele.png. Przytnij każdy z trzech foteli z pierwszej kolumny bez skalowania. Wczytaj trzy PNG i samodzielnie sprawdź krawędzie, przezroczystość i zgodność z oryginałem.',
    reading: images,
    paper: { ...product, page: 4, step: 'graphics' },
  },
};
