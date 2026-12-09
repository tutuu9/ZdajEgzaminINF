import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-02-25.01-SG (Panele podłogowe), read on 2026-12-09 from the scanned
 * archive copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own
 * paraphrase; the original PDF is authoritative. Probes run in the learner's browser and only
 * confirm. Where the criteria accept any of the three pages, probes read index.html, so another
 * page that meets the row is left to the learner's review.
 */
const style = 'style.css';
const queries = 'kwerendy.txt';
const home = criteriaProbes('index.html', style);
const offer = criteriaProbes('oferta.html', style);
const costs = criteriaProbes('koszty.html', style);
const { source, file, css } = home;

const quote = '[`"\']';
const persons = '[`"]?osoby[`"]?';
const tasks = '[`"]?zadania[`"]?';
const column = (name: string) => `(?:\\w+\\.)?[\`"]?${name}[\`"]?`;
const query1 = `\\bselect\\b[^;]*\\bimie\\b[^;]*\\bnazwisko\\b[^;]*\\bfrom\\s+${persons}[^;]*\\bwhere\\s+${column('imie')}\\s+like\\s+${quote}A%${quote}`;
const query2 = `\\bselect\\b[^;]*\\bzadanie\\b[^;]*\\bdata\\b[^;]*\\bfrom\\s+${tasks}[^;]*\\b${column('zadanie')}\\s+like\\s+${quote}%mebli%${quote}[^;]*\\border\\s+by\\s+${column('data')}(?!\\s*desc)`;
const query3 = `\\bselect\\b[^;]*\\bnazwisko\\b[^;]*\\bcount\\s*\\([^;]*?\\)\\s*(?:as\\s+)?${quote}liczba zada[nń]${quote}[^;]*\\bfrom\\b[^;]*\\bgroup\\s+by\\s+${column('nazwisko')}`;
const query4 = `\\balter\\s+table\\s+${persons}\\s+drop\\s+(?:column\\s+)?[\`"]?telefon\\b`;

const links = [
  ['index.html', 'Strona Główna'],
  ['oferta.html', 'Oferta'],
  ['koszty.html', 'Kalkulator kosztów'],
] as const;

export const paneleCriteria: CatalogCriteria = {
  sha256: '0630886c6e54d54fc46756a9388fe86cfad160e8699ffdc9daed4787cc5b02d5',
  reviewedAt: '2026-12-09',
  groups: [
    {
      id: 'R.1',
      result: 'operacje na bazie danych',
      note: 'Zrzut musi pokazywać cały ekran z paskiem zadań, a zapytanie ma działać dla każdego zestawu danych. Wykadrowanych zrzutów egzaminator nie ocenia.',
      rows: [
        {
          id: 'R.1.1',
          page: 1,
          summary:
            'Tabele zaimportowano do bazy przewozy, a import udokumentowano plikiem import.png.',
          manual: 'Na zrzucie import.png widać zaimportowane tabele.',
          probes: [file('import.png', 'png')],
        },
        {
          id: 'R.1.2',
          page: 1,
          summary:
            'Plik kwerendy.txt zawiera co najmniej jedno zapytanie SQL wynikające z zadania.',
          confirms: true,
          probes: [
            source(
              queries,
              `\\b(?:select\\b[\\s\\S]*?\\bfrom\\s+(?:${persons}|${tasks})|alter\\s+table\\s+${persons})`,
              'zapytanie do tabeli osoby lub zadania',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko imiona i nazwiska osób, których imię zaczyna się na A, a zrzut pokazuje dokładnie 2 wiersze: Anna A. i Arkadiusz G.',
          manual: 'Na zrzucie kw1 są dokładnie dwa wymienione wiersze.',
          probes: [source(queries, query1, 'zapytanie 1 (imię na literę A)'), file('kw1.png')],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko nazwy zadań i daty zadań zawierających słowo „mebli”, posortowane rosnąco według daty (ASC opcjonalne), a zrzut pokazuje dokładnie 2 rekordy z datami 2019-11-06 i 2021-01-26.',
          manual: 'Na zrzucie kw2 są dokładnie dwa rekordy z tymi datami.',
          probes: [
            source(queries, query2, 'zapytanie 2 (zadania z „mebli” według daty)'),
            file('kw2.png'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera tylko nazwiska i liczbę zadań każdej osoby w kolumnie o aliasie „Liczba zadań”, z grupowaniem po nazwisku (JOIN, LEFT JOIN albo porównanie kluczy w WHERE), a zrzut pokazuje 4 rekordy (A. 2, G. 2, K. 1, W. 2) albo 6 rekordów z zerami dla C. i L.',
          manual: 'Na zrzucie kw3 jest 4 albo 6 wymienionych rekordów.',
          probes: [
            source(queries, query3, 'zapytanie 3 (COUNT jako „Liczba zadań” z GROUP BY)'),
            file('kw3.png'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 usuwa kolumnę telefon z tabeli osoby (ALTER TABLE … DROP), a zrzut pokazuje komunikat o wykonaniu albo tabelę osoby bez tej kolumny.',
          manual: 'Na zrzucie kw4 widać komunikat albo strukturę tabeli.',
          probes: [source(queries, query4, 'zapytanie 4 (DROP telefon)'), file('kw4.png')],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `${PRINTED_NOTES.texts} W R.2.4–R.2.7 wystarczy jedna ze stron.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary: 'Grafika montaz_paneli.png ma dokładnie 400 × 50 px i przezroczyste tło.',
          manual: 'Wymiary i przezroczystość pokazuje panel „Grafika z arkusza”.',
          probes: [file('montaz_paneli.png', 'png')],
        },
        {
          id: 'R.2.2',
          page: 1,
          summary:
            'Na grafice jest napis „Montaż paneli podłogowych” bezszeryfową czcionką w dowolnym odcieniu brązu.',
          manual: 'Porównaj napis z arkuszem.',
          probes: [file('montaz_paneli.png', 'png')],
        },
        {
          id: 'R.2.3',
          page: 1,
          summary: 'Grafiki laminowane.png, winylowe.png i deska.png mają dokładnie 500 × 70 px.',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”.',
          probes: ['laminowane.png', 'winylowe.png', 'deska.png'].map((name) => file(name, 'png')),
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Witryna jest w plikach index.html, oferta.html i koszty.html, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html>, język polski, tytuł „Montaż paneli podłogowych” oraz sekcje head i body.',
          confirms: true,
          probes: [
            ...home.document(),
            home.html('title', { text: 'Montaż paneli podłogowych' }),
            file('oferta.html'),
            file('koszty.html'),
          ],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Strona ma blok nagłówkowy, menu, główny i stopkę zapisane semantycznymi znacznikami HTML5, co najmniej header i footer (div lub section są dozwolone dodatkowo).',
          manual: 'Porównaj bloki z ilustracją w arkuszu.',
          probes: [home.html('header'), home.html('footer')],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Blok główny ma h1 („Panele podłogowe”, „Koszt montażu paneli podłogowych” albo „Kalkulator kosztów montażu”), stopka h5 z numerem zdającego, a blok główny strony głównej 3 akapity.',
          manual: 'Sprawdź, że h1 i akapity stoją w bloku głównym.',
          probes: [
            home.html('h1', { text: 'Panele podłogowe' }),
            home.html('footer h5'),
            home.html('p', { minCount: 3 }),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Blok nagłówkowy zawiera obraz montaz_paneli.png z tekstem alternatywnym „firma usługowa”.',
          confirms: true,
          probes: [
            home.html('header img[alt="firma usługowa" i]', {
              attribute: 'src',
              equals: 'montaz_paneli.png',
            }),
          ],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Blok główny strony głównej zawiera obrazy laminowane.png, winylowe.png i deska.png, każdy z tekstem alternatywnym.',
          manual: 'Sprawdź, że obrazy stoją w bloku głównym.',
          probes: ['laminowane.png', 'winylowe.png', 'deska.png'].map((name) =>
            home.html(`img[src$="${name}" i][alt]:not([alt=""])`),
          ),
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Blok główny strony z ofertą zawiera tabelę o 4 kolumnach i 5 wierszach (table, tr, td) w układzie z ilustracji 4, z atrybutami rowspan i colspan.',
          manual: 'Porównaj układ komórek z ilustracją 4 w arkuszu.',
          probes: [
            offer.html('table tr', { minCount: 5, maxCount: 5 }),
            offer.html('td[rowspan]'),
            offer.html('td[colspan]'),
          ],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary:
            'Blok główny strony z kosztami zawiera dwa pola edycyjne, trzy pola opcji i przycisk „Oblicz”, a co najmniej jedno pole ma powiązaną etykietę <label>.',
          manual: 'Sprawdź, że kontrolki stoją w bloku głównym.',
          probes: [
            costs.html('input[type="radio" i]', { minCount: 3, maxCount: 3 }),
            costs.html('input:not([type="radio" i])', { minCount: 2, maxCount: 2 }),
            costs.html('button, input[type="button" i], input[type="submit" i]', {
              text: 'Oblicz',
            }),
            costs.html('label'),
          ],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'W R.3.1, R.3.2 i R.3.5 wystarczy jedna ze stron.',
      rows: [
        {
          id: 'R.3.1',
          page: 2,
          summary: 'Układ bloków w przeglądarce jest zgodny z ilustracją 3 w arkuszu.',
          manual: 'Porównaj podgląd z ilustracją 3 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Odnośnik „Strona Główna” otwiera index.html, „Oferta” oferta.html, a „Kalkulator kosztów” koszty.html.',
          confirms: true,
          probes: links.map(([target, text]) =>
            home.html('a[href]', { attribute: 'href', equals: target, text }),
          ),
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Na stronie z kosztami przycisk uruchamia funkcję skryptu (np. onclick, addEventListener("click", …) albo element.onclick).',
          manual: 'Kliknij przycisk w podglądzie strony z kosztami.',
          probes: [
            costs.script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Na stronie z kosztami pola edycyjne mają typ number, a pola opcji typ radio i naraz można zaznaczyć tylko jedno (np. wspólny atrybut name).',
          confirms: true,
          probes: [
            costs.html('input[type="number" i]', { minCount: 2 }),
            costs.html('input:not([type]), input[type="text" i]', { minCount: 0, maxCount: 0 }),
            { kind: 'radio-group', path: 'koszty.html', count: 3 },
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem style.css i formatowanie pochodzi tylko z niego. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w style.css trafia w swój blok.',
          probes: home.stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: `${PRINTED_NOTES.css} R.4.2, R.4.4, R.4.6 i R.4.8 liczą się tylko przy selektorach znaczników (nie klasy ani innym).`,
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary: 'Styl domyślny dla wszystkich selektorów (*) ma krój Georgia.',
          confirms: true,
          probes: [css(['*'], ['font-family', 'font'], ['georgia'])],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary:
            'Blok menu i główny mają tło Wheat, a selektor a tło Sienna i biały kolor czcionki.',
          manual: 'Sprawdź, czy tło Wheat trafia w menu i blok główny.',
          probes: [
            source(style, 'background(?:-color)?\\s*:\\s*(?:wheat|#f5deb3)\\b', 'tło Wheat'),
            css(['a'], ['background-color', 'background'], ['sienna']),
            css(['a'], ['color'], ['white']),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary:
            'Blok nagłówkowy ma pionowy gradient liniowy od #A0522D do #F5DEB3, a stopka od #F5DEB3 do #A0522D.',
          manual: 'Sprawdź, czy gradienty trafiają w nagłówek i stopkę.',
          probes: [
            source(
              style,
              'linear-gradient\\s*\\((?:\\s*to\\s+bottom\\s*,|\\s*180deg\\s*,)?\\s*#a0522d\\s*,\\s*#f5deb3\\s*\\)',
              'gradient #A0522D → #F5DEB3',
            ),
            source(
              style,
              'linear-gradient\\s*\\((?:\\s*to\\s+bottom\\s*,|\\s*180deg\\s*,)?\\s*#f5deb3\\s*,\\s*#a0522d\\s*\\)',
              'gradient #F5DEB3 → #A0522D',
            ),
          ],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary: 'Selektor table ma szerokość 70%.',
          confirms: true,
          probes: [css(['table'], ['width'], ['70%'])],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary: 'Odnośnik ma czcionkę pogrubioną i nie jest podkreślony.',
          manual: 'Sprawdź pogrubienie odnośnika w podglądzie.',
          probes: [
            source(style, 'font-weight\\s*:\\s*(?:bold|bolder|[6-9]00)\\b', 'pogrubienie'),
            css(['a'], ['text-decoration', 'text-decoration-line'], ['none']),
          ],
        },
        {
          id: 'R.4.6',
          page: 2,
          summary:
            'Padding: 30px dla bloku nagłówkowego i stopki, 14px dla menu, 50px dla bloku głównego, 10px dla odnośnika i 5px dla selektora td.',
          manual: 'Sprawdź, czy wartości 30px, 14px i 50px trafiają we właściwe bloki.',
          probes: [
            ...['30px', '14px', '50px'].map((value) =>
              source(style, `${notProperty}padding\\s*:\\s*${value}\\s*[;}]`, `padding ${value}`),
            ),
            css(['a'], ['padding'], ['10px']),
            css(['td'], ['padding'], ['5px']),
          ],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary: 'Tabela ma margines zewnętrzny auto, a odnośnik 20px.',
          confirms: true,
          probes: [css(['table'], ['margin'], ['auto']), css(['a'], ['margin'], ['20px'])],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Selektor body ma tekst wyśrodkowany.',
          confirms: true,
          probes: [css(['body'], ['text-align'], ['center'])],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Tabela i komórki tabeli mają obramowanie 1px solid Sienna, a tabela border-collapse: collapse.',
          confirms: true,
          probes: [
            css(['table'], ['border'], ['1px', 'solid', 'sienna']),
            css(['td'], ['border'], ['1px', 'solid', 'sienna']),
            css(['table'], ['border-collapse'], ['collapse']),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary: 'Po najechaniu kursorem na odnośnik tekst jest podkreślony.',
          confirms: true,
          probes: [css(['a:hover'], ['text-decoration', 'text-decoration-line'], ['underline'])],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Kryteria 5.1–5.5 i 5.9 egzaminator sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w JavaScript i zawiera co najmniej jedną poprawną instrukcję wynikającą z zadania.',
          manual: 'Sprawdź, czy konsola przeglądarki nie pokazuje błędów.',
          probes: [costs.html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Skrypt pobiera dane z co najmniej jednego pola edycyjnego przez pole .value.',
          manual: 'Sprawdź, czy odczyt dotyczy pola edycyjnego.',
          probes: [costs.script('\\.value\\b', 'odczyt pola .value')],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary: 'Skrypt pobiera dane z co najmniej jednego pola opcji przez pole .checked.',
          manual: 'Sprawdź, czy odczyt dotyczy pola opcji.',
          probes: [costs.script('\\.checked\\b', 'odczyt pola .checked')],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary: 'Pole powierzchni to iloczyn szerokości i długości podanych w kontrolkach.',
          manual: 'Sprawdź wynik dla przykładowych wymiarów w podglądzie.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Koszt montażu to pole powierzchni razy 12 dla paneli laminowanych, 14 dla winylowych albo 18 dla deski podłogowej.',
          manual: 'Sprawdź koszt dla każdego rodzaju paneli.',
        },
        {
          id: 'R.5.6',
          page: 3,
          summary:
            'Gdy jedno z pól edycyjnych jest puste, skrypt wyświetla „Wprowadź poprawne dane.”.',
          manual: 'Zostaw jedno pole puste i kliknij „Oblicz”.',
          probes: [
            costs.script('Wprowad[źz] poprawne dane', 'komunikat „Wprowadź poprawne dane.”'),
          ],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary:
            'Gdy oba pola są wypełnione, skrypt wyświetla „Pole powierzchni pomieszczenia: <pole>, koszt montażu <koszt>” z obliczonymi wartościami.',
          manual: 'Wypełnij oba pola, wybierz panel i porównaj komunikat.',
          probes: [costs.script('Pole powierzchni pomieszczenia', 'komunikat z polem i kosztem')],
        },
        {
          id: 'R.5.8',
          page: 3,
          summary: 'Co najmniej jeden tekst jest wyświetlany w akapicie pod przyciskiem.',
          manual: 'Kliknij przycisk i sprawdź, gdzie pojawia się tekst.',
        },
        {
          id: 'R.5.9',
          page: 3,
          summary:
            'Skrypt używa co najmniej jednej zmiennej lub funkcji, a wszystkie nazwy są po polsku albo po angielsku i odzwierciedlają cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
