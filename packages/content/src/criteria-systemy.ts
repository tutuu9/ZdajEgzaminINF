import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-06-25.01-SG (Systemy liczbowe), read on 2026-12-09 from the scanned
 * archive copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own
 * paraphrase; the original PDF is authoritative. The criteria call result 2 "Wygląd witryny
 * internetowej"; the record keeps the name printed on the paper's hand-in page. Probes run in
 * the learner's browser and only confirm.
 */
const page = 'systemy.html';
const style = 'styl.css';
const queries = 'kwerendy.txt';
const { html, source, file, css, script, document, stylesheet } = criteriaProbes(page, style);

const players = '[`"]?zawodnicy[`"]?';
const query1 = `\\bselect\\b[^;]*\\bpseudonim\\b[^;]*\\bfrom\\s+${players}[^;]*\\bdata_zdobycia\\b[^;]*2020`;
const query2 = `\\bselect\\b[^;]*\\bpseudonim\\b[^;]*\\btytul\\b[^;]*\\bfrom\\s+${players}(?=[^;]*\\bklasa[\`"]?\\s*=\\s*['"]3A['"])[^;]*\\btytul[\`"]?\\s*(?:!=|<>)\\s*(?:''|"")`;
const query3 = `\\bselect\\b(?=[^;]*\\bklasa\\b)[^;]*\\bpseudonim\\b[^;]*\\bfrom\\s+${players}[^;]*\\border\\s+by\\s+[\`"]?ranking\\b[^;]*\\blimit\\s+10\\b`;
const query4 = `\\bselect\\b(?=[^;]*\\bdatediff\\s*\\(\\s*(?:current_date(?:\\s*\\(\\s*\\))?|curdate\\s*\\(\\s*\\)|now\\s*\\(\\s*\\))\\s*,\\s*[\`"]?data_zdobycia)[^;]*\\bdni\\b[^;]*\\bfrom\\s+${players}`;

export const systemyCriteria: CatalogCriteria = {
  sha256: '7cd4d89f6cfdfc4d1111f9ec3b7b9c330a407787e011cd18023669ea62fae273',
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
            'Tabelę zaimportowano do bazy szachy, a import udokumentowano plikiem import.png.',
          manual: 'Na zrzucie import.png widać zaimportowaną tabelę.',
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
              `\\bselect\\b[\\s\\S]*?\\bfrom\\s+${players}`,
              'zapytanie do tabeli zawodnicy',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko pseudonimy zawodników, którzy zdobyli tytuł w lipcu 2020 (LIKE albo zakres dat), a zrzut pokazuje dokładnie 3 rekordy: Hiikar, BananD, WanHao.',
          manual: 'Na zrzucie kw1 są dokładnie trzy wymienione pseudonimy.',
          probes: [
            source(queries, query1, 'zapytanie 1 (tytuł zdobyty w lipcu 2020)'),
            file('kw1.png'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko pseudonimy i tytuły zawodników z klasy 3A z niepustym tytułem (warunek z NULL jest błędem), a zrzut pokazuje dokładnie 4 rekordy: Botas Bross, BananD, DavNav, JanNie.',
          manual: 'Na zrzucie kw2 są dokładnie cztery wymienione rekordy.',
          probes: [
            source(queries, query2, 'zapytanie 2 (klasa 3A i niepusty tytuł)'),
            file('kw2.png'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera tylko pseudonim, klasę i ranking 10 zawodników o najniższej pozycji, posortowanych według rankingu (ASC albo DESC), a zrzut pokazuje dokładnie 10 rekordów.',
          manual: 'Na zrzucie kw3 jest dokładnie 10 rekordów.',
          probes: [
            source(queries, query3, 'zapytanie 3 (ORDER BY ranking LIMIT 10)'),
            file('kw3.png'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 wybiera dla zawodników z niepustym tytułem pseudonim, datę zdobycia i liczbę dni od tej daty do dziś pod nazwą kolumny dni (DATEDIFF z CURRENT_DATE, CURDATE() albo NOW(), AS opcjonalne), a zrzut pokazuje komunikat o 30 rekordach i pierwszy rekord Hikar, 2020-07-12.',
          manual: 'Na zrzucie kw4 widać komunikat o 30 rekordach i pierwszy rekord.',
          probes: [source(queries, query4, 'zapytanie 4 (DATEDIFF jako dni)'), file('kw4.png')],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: PRINTED_NOTES.texts,
      rows: [
        {
          id: 'R.2.1',
          page: 2,
          summary:
            'Plik cyfry.gif ma 200 × 200 px i przezroczystość, zawiera animację kolejnych cyfr szesnastkowych 0–F (jedna klatka na warstwę) z czasem wyświetlania 750 ms, co dokumentuje zrzut parametry_animacji.png.',
          manual:
            'Wymiary, przezroczystość i opóźnienie klatek pokazuje panel „Grafika z arkusza”; kolejność cyfr i zrzut sprawdź sam.',
          probes: [file('cyfry.gif', 'gif'), file('parametry_animacji.png', 'png')],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Cyfra 2 w pliku 2.png jest niebieska, odwrócona w poprawną stronę i zapisana z przezroczystym tłem.',
          manual:
            'Kolor i kierunek cyfry porównaj sam; przezroczystość pokazuje panel „Grafika z arkusza”.',
          probes: [file('2.png', 'png')],
        },
        {
          id: 'R.2.3',
          page: 2,
          summary:
            'Strona jest w pliku systemy.html, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">), tytuł „Systemy liczbowe” oraz sekcje head i body.',
          confirms: true,
          probes: [...document(), html('title', { text: 'Systemy liczbowe' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona ma blok nagłówkowy, lewy, środkowy, prawy i stopkę zapisane semantycznymi znacznikami HTML5, co najmniej header i footer (div lub section są dozwolone dodatkowo).',
          manual: 'Porównaj bloki z ilustracją w arkuszu.',
          probes: [html('header'), html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Blok nagłówkowy ma h1 „Pozycyjne systemy liczbowe”, blok prawy h2 „Słowniczek”, a stopka akapit z numerem zdającego.',
          manual: 'Sprawdź, że nagłówek h2 stoi w bloku prawym.',
          probes: [
            html('header h1', { text: 'Pozycyjne systemy liczbowe' }),
            html('h2', { text: 'Słowniczek' }),
            html('footer p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Blok lewy zawiera tabelę o 3 kolumnach i 7 wierszach z cyframi A–F oraz ich odpowiednikami binarnymi i dziesiętnymi (table, tr, td).',
          manual: 'Sprawdź, że tabela stoi w bloku lewym, a wartości zgadzają się z arkuszem.',
          probes: [
            html('table tr', { minCount: 7, maxCount: 7 }),
            html('table tr > :nth-child(4)', { minCount: 0, maxCount: 0 }),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary: 'Pierwszy wiersz tabeli zawiera komórki nagłówkowe (th).',
          confirms: true,
          probes: [html('table tr:first-child > th')],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Blok prawy zawiera jedną listę definicji (dl) z terminami Binarny, Decymalny i Heksadecymalny w dt oraz ich znaczeniem w dd.',
          manual: 'Sprawdź, że lista stoi w bloku prawym.',
          probes: [
            html('dl', { minCount: 1, maxCount: 1 }),
            html('dt', { minCount: 3, maxCount: 3 }),
            ...['Binarny', 'Decymalny', 'Heksadecymalny'].map((text) => html('dt', { text })),
            html('dd', { minCount: 3 }),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary: 'Blok nagłówkowy zawiera animację z tekstem alternatywnym „Cyfry szesnastkowe”.',
          confirms: true,
          probes: [
            html('header img[alt="Cyfry szesnastkowe" i]', {
              attribute: 'src',
              equals: 'cyfry.gif',
            }),
          ],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary: 'Blok środkowy zawiera pole edycyjne i przycisk „Przelicz na binarny”.',
          manual: 'Sprawdź, że pole i przycisk stoją w bloku środkowym.',
          probes: [html('input'), html('button', { text: 'Przelicz na binarny' })],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      rows: [
        {
          id: 'R.3.1',
          page: 2,
          summary:
            'Układ bloków w przeglądarce jest zgodny z ilustracją 3 w arkuszu (float i clear, flex, grid albo position).',
          manual: 'Porównaj podgląd z ilustracją 3 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i formatowanie pochodzi tylko z niego. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl.css trafia w swój blok.',
          probes: stylesheet(),
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Kliknięcie napisu „Heksadecymalny” otwiera stronę https://szesnastkowy_system_liczbowy.pl.',
          confirms: true,
          probes: [
            html('a[href]', {
              attribute: 'href',
              equals: 'https://szesnastkowy_system_liczbowy.pl',
              text: 'Heksadecymalny',
            }),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary: 'Pole edycyjne ma typ numeryczny.',
          confirms: true,
          probes: [
            html('input[type="number" i]', { minCount: 1 }),
            html('input[type="text" i], input:not([type])', { minCount: 0, maxCount: 0 }),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary: 'Pole edycyjne ma atrybut placeholder „Wpisz liczbę dziesiętną”.',
          confirms: true,
          probes: [html('input[placeholder="Wpisz liczbę dziesiętną" i]')],
        },
        {
          id: 'R.3.6',
          page: 2,
          summary:
            'Przycisk uruchamia funkcję skryptu (np. onclick, addEventListener("click", …) albo element.onclick).',
          manual: 'Kliknij przycisk w podglądzie.',
          probes: [
            script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.7',
          page: 2,
          summary: 'Numer zdającego zapisano w znaczniku <em>.',
          confirms: true,
          probes: [html('footer em')],
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Gdy R.3.2 nie jest spełnione, egzaminator ocenia R.4 w samym pliku CSS. Składnia musi być zgodna ze specyfikacją CSS. R.4.6 liczy się tylko przy selektorach znaczników (nie klasy ani innym).',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Ciało strony albo kontener całej strony ma krój Georgia i biały kolor czcionki.',
          confirms: true,
          probes: [
            css(['body', 'html'], ['font-family', 'font'], ['georgia']),
            css(['body', 'html'], ['color'], ['white']),
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary:
            'Blok nagłówkowy i stopka mają tło #824555, blok lewy #A26475, środkowy #824555, a prawy #A26470.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: ['#824555', '#a26475', '#a26470'].map((color) =>
            source(
              style,
              `background(?:-color)?\\s*:\\s*${color}\\b`,
              `tło ${color.toUpperCase()}`,
            ),
          ),
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Blok lewy, środkowy i prawy mają wysokość 350px.',
          manual: 'Sprawdź, czy wysokość dotyczy trzech bloków.',
          probes: [source(style, `${notProperty}height\\s*:\\s*350px`, 'wysokość 350px')],
        },
        {
          id: 'R.4.4',
          page: 3,
          summary:
            'Blok lewy i środkowy mają szerokość 30%, prawy 40% (width, grid-template-columns lub flex), a obraz 50px.',
          manual: 'Sprawdź, czy szerokości trafiają we właściwe bloki i w obraz.',
          probes: [
            ...['30', '40'].map((value) =>
              source(
                style,
                `(?:${notProperty}width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
                `szerokość ${value}%`,
              ),
            ),
            source(style, `${notProperty}width\\s*:\\s*50px`, 'szerokość obrazu 50px'),
          ],
        },
        {
          id: 'R.4.5',
          page: 3,
          summary:
            'Blok nagłówkowy i stopka mają padding 20px, komórki i komórki nagłówkowe tabeli 5px, a termin listy definicji tylko górny padding 20px.',
          manual: 'Sprawdź, czy marginesy trafiają we właściwe elementy.',
          probes: [
            source(style, 'padding\\s*:\\s*20px\\s*[;}]', 'padding 20px'),
            css(['td'], ['padding'], ['5px']),
            css(['th'], ['padding'], ['5px']),
            css(['dt'], ['padding-top'], ['20px']),
          ],
        },
        {
          id: 'R.4.6',
          page: 3,
          summary: 'Selektory table, p i dt mają margines zewnętrzny 10px.',
          confirms: true,
          probes: ['table', 'p', 'dt'].map((selector) => css([selector], ['margin'], ['10px'])),
        },
        {
          id: 'R.4.7',
          page: 3,
          summary: 'Obraz ma opływanie tekstem z prawej strony (float: left).',
          manual: 'Sprawdź, czy float dotyczy obrazu.',
          probes: [source(style, 'float\\s*:\\s*left', 'float: left')],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Komórki i komórki nagłówkowe tabeli mają obramowanie 3px solid #824555.',
          confirms: true,
          probes: [
            css(['td'], ['border'], ['3px', 'solid', '#824555']),
            css(['th'], ['border'], ['3px', 'solid', '#824555']),
          ],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary: 'Blok nagłówkowy i stopka mają tekst wyśrodkowany.',
          manual: 'Sprawdź, czy wyrównanie dotyczy nagłówka i stopki.',
          probes: [source(style, 'text-align\\s*:\\s*center', 'wyśrodkowanie')],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary: 'Blok prawy ma paski przewijania ustawione na auto.',
          manual: 'Sprawdź, czy przewijanie dotyczy bloku prawego.',
          probes: [source(style, 'overflow(?:-y)?\\s*:\\s*auto', 'overflow: auto')],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Gdy skrypt nie działa, kryteria 5.1–5.3 i 5.7 egzaminator sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w JavaScript i zawiera co najmniej jedną poprawną instrukcję wynikającą z zadania.',
          manual: 'Sprawdź, czy konsola przeglądarki nie pokazuje błędów.',
          probes: [html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Skrypt pobiera dane z pola edycyjnego, np. document.getElementById z jego id.',
          manual: 'Sprawdź, czy odczyt dotyczy pola edycyjnego.',
          probes: [script('\\.value(?:AsNumber)?\\b', 'odczyt wartości pola (.value)')],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary: 'Skrypt przelicza liczbę dziesiętną na binarną.',
          manual: 'Sprawdź wynik dla kilku liczb w podglądzie.',
        },
        {
          id: 'R.5.4',
          page: 3,
          summary: 'Skrypt wyświetla wynik pod przyciskiem w akapicie.',
          manual: 'Kliknij przycisk i sprawdź, gdzie pojawia się wynik.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Liczba binarna jest wyświetlana w 4-cyfrowych blokach oddzielonych spacją, licząc od prawej strony.',
          manual: 'Sprawdź podział na bloki dla liczby, która nie ma wielokrotności 4 cyfr.',
        },
        {
          id: 'R.5.6',
          page: 3,
          summary: 'Na końcu liczby binarnej w indeksie dolnym jest wypisane „(2)”.',
          manual: 'Sprawdź indeks dolny w podglądzie.',
          probes: [script('sub\\b[\\s\\S]{0,80}\\(2\\)', 'indeks dolny „(2)”')],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary:
            'Skrypt używa co najmniej jednej zmiennej lub funkcji, a wszystkie nazwy są po polsku albo po angielsku i odzwierciedlają cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
