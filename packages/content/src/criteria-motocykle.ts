import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-24.06-SG (Motocykle), read on 2026-12-09 from the archive copy
 * whose SHA-256 is recorded in the catalogue. Summaries are the platform's own paraphrase; the
 * original PDF is authoritative. Probes run in the learner's browser and can only confirm a
 * row, never fail it. Markup printed by PHP is invisible to them, so rows about generated
 * content stay with the learner.
 */
const page = 'motor.php';
const style = 'styl.css';
const queries = 'kwerendy.txt';
const { html, source, file, css, document, stylesheet } = criteriaProbes(page, style);

const trips = '[`"]?wycieczki[`"]?';
const query1 = `\\bselect\\b[^;]*\\bnazwa\\b[^;]*\\bfrom\\s+${trips}[^;]*\\bwhere\\b(?=[^;]*\\bmuszyna\\b)(?=[^;]*\\bwieliczka\\b)`;
const query2 =
  '\\bselect\\b(?=[^;]*\\bopis\\b)(?=[^;]*\\bpoczatek\\b)(?=[^;]*\\bzrodlo\\b)(?=[^;]*\\bwycieczki\\b)(?=[^;]*\\bzdjecia\\b)[^;]*\\bzdjecia_id\\b';
const query3 = `\\bselect\\s+count\\s*\\([^)]*\\)[^;]*\\bfrom\\s+${trips}`;
const query4 = `\\balter\\s+table\\s+${trips}\\s+add\\s+(?:column\\s+)?[\`"]?ocena[\`"]?\\s+(?:tiny|small|medium|big)?int(?:eger)?\\b`;
const width = (value: string) =>
  source(
    style,
    `(?:${notProperty}width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
    `szerokość ${value}%`,
  );

export const motocykleCriteria: CatalogCriteria = {
  sha256: '5dcd9cdb448f72ff1c68d3ff00d629c35b13e97c73cb5d642cc667ac1479d546',
  reviewedAt: '2026-12-09',
  groups: [
    {
      id: 'R.1',
      result: 'operacje na bazie danych',
      note: PRINTED_NOTES.screenshots,
      rows: [
        {
          id: 'R.1.1',
          page: 1,
          summary:
            'Tabele zaimportowano do bazy motory, a import udokumentowano plikiem PNG o nazwie import.',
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
              `\\bselect\\b[\\s\\S]*?\\bfrom\\s+[\`"]?(?:wycieczki|zdjecia)\\b|\\balter\\s+table\\s+${trips}`,
              'zapytanie do tabeli wycieczki lub zdjecia',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko nazwy wycieczek zaczynających się w Muszynie i Wieliczce, a zrzut pokazuje dokładnie dwa rekordy: Dolina Popradu i Alter-Zakopianka.',
          manual: 'Na zrzucie kw1 są dokładnie dwie wymienione wycieczki.',
          probes: [source(queries, query1, 'zapytanie 1 (Muszyna i Wieliczka)'), file('kw1.jpg')],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko nazwa, opis i poczatek z tabeli wycieczki oraz odpowiadające im zrodlo z tabeli zdjecia (JOIN, INNER JOIN lub złączenie w WHERE), a zrzut pokazuje dokładnie 10 rekordów z tymi czterema polami.',
          manual: 'Na zrzucie kw2 jest dokładnie 10 rekordów i cztery wymienione pola.',
          probes: [
            source(queries, query2, 'zapytanie 2 (złączenie wycieczki i zdjecia)'),
            file('kw2.jpg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 liczy wycieczki w tabeli wycieczki (COUNT z * albo dowolnym polem), a zrzut pokazuje wartość 10.',
          manual: 'Na zrzucie kw3 widać wartość 10.',
          probes: [
            source(queries, query3, 'zapytanie 3 (COUNT z tabeli wycieczki)'),
            file('kw3.jpg'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 dodaje do tabeli wycieczki kolumnę ocena dowolnego typu całkowitego (COLUMN jest opcjonalne), a zrzut pokazuje komunikat o powodzeniu albo strukturę tabeli z nowym polem.',
          manual: 'Na zrzucie kw4 widać komunikat albo strukturę tabeli z polem ocena.',
          probes: [
            source(queries, query4, 'zapytanie 4 (ALTER TABLE … ADD ocena INT)'),
            file('kw4.jpg'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `${PRINTED_NOTES.texts} Gdy strona nie działa z powodu błędu PHP, egzaminator sprawdza te kryteria w kodzie źródłowym.`,
      rows: [
        {
          id: 'R.2.1',
          page: 2,
          summary:
            'Plik droga1.jpg przeskalowano z zachowaniem proporcji do szerokości 640 px (wysokość 480 px ± 5 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza” w zakładce Projekt.',
          probes: [file('droga1.jpg')],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Strona jest w pliku motor.php, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">) oraz sekcje head i body.',
          confirms: true,
          probes: document(),
        },
        {
          id: 'R.2.3',
          page: 2,
          summary: 'Tytuł strony to „Motocykle”.',
          confirms: true,
          probes: [html('title', { text: 'Motocykle' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona ma baner, blok lewy, dwa bloki prawe i stopkę. Użyto semantycznych znaczników HTML5 zgodnie z przeznaczeniem, co najmniej header dla części nagłówkowej i footer dla stopki (div wewnątrz jest dozwolony).',
          manual: 'Liczbę i kolejność bloków porównaj z obrazem w arkuszu.',
          probes: [html('header'), html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Baner ma nagłówek h1 „Motocykle - moja pasja”, blok lewy h2 „Gdzie pojechać?”, bloki prawe h2 „Co kupić?” i „Statystyki”; drugi blok prawy ma trzy akapity, a stopka akapit z numerem zdającego.',
          manual: 'Sprawdź, że nagłówki i akapity stoją we właściwych blokach.',
          probes: [
            html('h1', { text: 'Motocykle - moja pasja' }),
            html('h2', { text: 'Gdzie pojechać?' }),
            html('h2', { text: 'Co kupić?' }),
            html('h2', { text: 'Statystyki' }),
            html('footer p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Blok lewy zawiera listę definicji: znacznik <dl> i w nim co najmniej jeden <dt> albo <dd> (zapisany w HTML albo wypisany skryptem).',
          manual: 'Sprawdź, że lista stoi w bloku lewym.',
          probes: [html('dl')],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Pierwszy blok prawy zawiera jedną listę numerowaną z pięcioma elementami (ol, li).',
          manual: 'Sprawdź, że lista stoi w pierwszym bloku prawym.',
          probes: [html('ol', { maxCount: 1 }), html('ol > li', { minCount: 5, maxCount: 5 })],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'W sekcji body, poza blokami, jest obraz motor.png z tekstem alternatywnym „motocykl”.',
          confirms: true,
          probes: [html('body > img[src="motor.png" i][alt="motocykl" i]')],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'Gdy strona nie działa z powodu błędu PHP, egzaminator uruchamia plik z dysku albo sprawdza kryteria w kodzie źródłowym.',
      rows: [
        {
          id: 'R.3.1',
          page: 2,
          summary:
            'Układ bloków w przeglądarce jest zgodny z obrazem 2 w arkuszu (float i clear, flex albo grid).',
          manual: 'Porównaj podgląd z obrazem 2 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Na stronie jest co najmniej jeden odnośnik „zobacz zdjęcie” do jednego ze zdjęć droga1.jpg–droga5.jpg.',
          manual: 'Kliknij odnośnik w działającej stronie i sprawdź, czy otwiera zdjęcie.',
          probes: [html('a', { text: 'zobacz zdjęcie' })],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i formatowanie pochodzi tylko z niego. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl.css trafia w swój blok.',
          probes: stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Gdy R.3.3 nie jest spełnione, egzaminator ocenia R.4 w samym pliku CSS. Składnia musi być zgodna ze specyfikacją CSS. R.4.5 liczy się tylko przy selektorach h1 i h2 (nie klasie ani innym).',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary: 'Domyślne formatowanie wszystkich elementów (selektor *) ustawia krój Verdana.',
          confirms: true,
          probes: [css(['*'], ['font-family', 'font'], ['verdana'])],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary:
            'Baner i stopka mają tło rgba(60, 120, 160, 0.9), blok lewy i oba prawe rgba(0, 100, 0, 0.6) (albo rgb z opacity), a baner, stopka i odnośniki biały kolor czcionki.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            source(
              style,
              'rgba\\(\\s*60\\s*,\\s*120\\s*,\\s*160\\s*,\\s*0?\\.9\\s*\\)',
              'tło rgba(60, 120, 160, 0.9)',
            ),
            source(
              style,
              'rgba\\(\\s*0\\s*,\\s*100\\s*,\\s*0\\s*,\\s*0?\\.6\\s*\\)',
              'tło rgba(0, 100, 0, 0.6)',
            ),
            source(style, `${notProperty}color\\s*:\\s*(?:white|#fff(?:fff)?)\\b`, 'kolor biały'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Blok lewy ma wysokość 600px, a oba prawe 300px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: ['600px', '300px'].map((value) =>
            source(style, `${notProperty}height\\s*:\\s*${value}`, `wysokość ${value}`),
          ),
        },
        {
          id: 'R.4.4',
          page: 2,
          summary:
            'Blok lewy ma szerokość 75%, oba prawe 15% (width, grid-template-columns lub flex), a tylko obraz motor.png 70%.',
          manual: 'Sprawdź, czy szerokości trafiają we właściwe bloki i w obraz.',
          probes: [width('75'), width('15'), width('70')],
        },
        {
          id: 'R.4.5',
          page: 3,
          summary: 'Selektory h1 i h2 mają tekst wyrównany do środka i czcionkę pochyloną.',
          confirms: true,
          probes: [
            css(['h1'], ['text-align'], ['center']),
            css(['h2'], ['text-align'], ['center']),
            css(['h1'], ['font-style', 'font'], ['italic']),
            css(['h2'], ['font-style', 'font'], ['italic']),
          ],
        },
        {
          id: 'R.4.6',
          page: 3,
          summary:
            'Baner i stopka mają padding 10px, blok lewy margines 2%, a oba prawe margines 1%.',
          manual: 'Sprawdź, czy marginesy trafiają we właściwe bloki.',
          probes: [
            source(style, 'padding\\s*:\\s*10px\\s*[;}]', 'padding 10px'),
            source(style, `${notProperty}margin\\s*:\\s*2%`, 'margines 2%'),
            source(style, `${notProperty}margin\\s*:\\s*1%`, 'margines 1%'),
          ],
        },
        {
          id: 'R.4.7',
          page: 3,
          summary:
            'Blok lewy ma automatyczne paski przewijania (overflow: auto lub scroll) i rozmiar czcionki 120%, a baner 150%.',
          manual: 'Sprawdź, czy przewijanie i rozmiary trafiają we właściwe bloki.',
          probes: [
            source(style, 'overflow(?:-y)?\\s*:\\s*(?:auto|scroll)', 'przewijanie (overflow)'),
            source(style, 'font-size\\s*:\\s*150%', 'rozmiar 150%'),
            source(style, 'font-size\\s*:\\s*120%', 'rozmiar 120%'),
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary:
            'Obraz ma display: block, position: absolute i left: 15% oraz leży za blokami strony.',
          manual: 'Sprawdź w podglądzie, czy obraz leży za blokami.',
          probes: [
            source(style, 'display\\s*:\\s*block', 'display: block'),
            source(style, 'position\\s*:\\s*absolute', 'position: absolute'),
            source(style, `${notProperty}left\\s*:\\s*15%`, 'left: 15%'),
          ],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Co najmniej jeden blok (lewy lub prawy) ma cień przesunięty o 10px w obu osiach, z rozmyciem 7px i kolorem DimGray.',
          manual: 'Sprawdź, czy cień dotyczy bloku lewego albo prawego.',
          probes: [
            source(
              style,
              'box-shadow\\s*:\\s*10px\\s+10px\\s+7px\\s+dimgr[ae]y\\b',
              'cień 10px 10px 7px DimGray',
            ),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Termin listy definicji ma biały kolor czcionki, element definicji padding 1%, a po najechaniu kursorem na element definicji jego tło zmienia się na LightGreen.',
          confirms: true,
          probes: [
            css(['dt', 'dl dt', 'dl > dt'], ['color'], ['white']),
            css(['dd', 'dl dd', 'dl > dd'], ['padding'], ['1%']),
            css(
              ['dd:hover', 'dl dd:hover', 'dl > dd:hover'],
              ['background-color', 'background'],
              ['lightgreen'],
            ),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt połączenia z bazą',
      note: 'Egzaminator uruchamia skrypt w XAMPP 8.1.2; dopuszczalne są MySQLi i PDO. Gdy strona nie działa z powodu błędu PHP, kryteria 5.1–5.3 i 5.8 sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary: 'Skrypt łączy się z serwerem bazy danych i wybiera bazę motory.',
          manual: 'Uruchom stronę w XAMPP i sprawdź, czy łączy się bez błędów.',
          probes: [
            source(
              page,
              'mysqli_connect\\s*\\(|new\\s+mysqli\\s*\\(|new\\s+PDO\\s*\\(',
              'połączenie z bazą (mysqli_connect, new mysqli lub PDO)',
            ),
            source(page, '[\'"]motory[\'"]|dbname\\s*=\\s*motory', 'nazwa bazy motory'),
          ],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Ostatnią operacją na bazie jest zamknięcie połączenia.',
          manual: 'Upewnij się, że zamknięcie stoi po ostatnim zapytaniu.',
          probes: [
            source(
              page,
              'mysqli_close\\s*\\(|->\\s*close\\s*\\(\\s*\\)|\\$\\w+\\s*=\\s*null\\s*;',
              'zamknięcie połączenia (mysqli_close, ->close() albo null dla PDO)',
            ),
          ],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary: 'Skrypt 1 wysyła do bazy zapytanie 2 albo skrypt 2 zapytanie 3.',
          manual: 'Porównaj zapytania w skrypcie z zapytaniami 2 i 3 z treści zadania.',
          probes: [
            source(
              page,
              'mysqli_query\\s*\\(|->\\s*(?:query|prepare)\\s*\\(',
              'wysłanie zapytania do bazy',
            ),
            source(
              page,
              '\\bzdjecia_id\\b|\\bcount\\s*\\(',
              'zapytanie 2 (złączenie) albo 3 (COUNT)',
            ),
          ],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Skrypt 1 wyświetla tekst „<nazwa>, rozpoczyna się w <poczatek>,” z wartościami pobranymi z bazy.',
          manual: 'Sprawdź tekst w działającej stronie.',
          probes: [source(page, 'rozpoczyna się w', 'tekst „rozpoczyna się w”')],
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Skrypt 1 wyświetla odnośnik otwierający zdjęcie: nazwa zdjęcia pochodzi z bazy, a skrypt dopisuje rozszerzenie .jpg.',
          manual: 'Kliknij odnośnik w działającej stronie.',
          probes: [source(page, 'zrodlo[\\s\\S]{0,80}\\.jpg', 'pole zrodlo z dopisanym .jpg')],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary: 'Skrypt 1 wyświetla opis pobrany z bazy.',
          manual: 'Sprawdź opisy w działającej stronie.',
          probes: [
            source(page, '\\[\\s*[\'"]opis[\'"]\\s*\\]|->\\s*opis\\b', 'wypisanie pola opis'),
          ],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary: 'Skrypt 2 wyświetla napis „Wpisanych wycieczek:” i wartość pobraną zapytaniem.',
          manual: 'Sprawdź napis i liczbę w działającej stronie.',
          probes: [source(page, 'Wpisanych wycieczek:', 'napis „Wpisanych wycieczek:”')],
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Wszystkie zmienne lub funkcje mają znaczące nazwy po polsku albo po angielsku, odzwierciedlające ich cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
