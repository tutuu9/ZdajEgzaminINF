import type { CatalogCriteria, CriterionProbe } from '@zdaj/shared';

/**
 * Marking criteria of INF.03-03-24.06-SG (Poziomy rzek), read on 2026-12-09 from the scanned
 * archive copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own
 * paraphrase; the original PDF is authoritative. Probes run in the learner's browser and can
 * only confirm a row, never fail it.
 */
const page = 'poziomRzek.php';
const style = 'styl.css';
const queries = 'kwerendy.txt';

const html = (
  selector: string,
  details: Omit<Extract<CriterionProbe, { kind: 'html' }>, 'kind' | 'path' | 'selector'> = {},
): CriterionProbe => ({ kind: 'html', path: page, selector, ...details });
const source = (path: string, pattern: string, label: string): CriterionProbe => ({
  kind: 'source',
  path,
  pattern,
  label,
});
const file = (name: string, format?: 'jpeg' | 'png'): CriterionProbe =>
  format ? { kind: 'file', name, format } : { kind: 'file', name };

// One statement is approximated by the text up to the next semicolon.
const query1 =
  '\\bselect\\b(?=[^;]*\\bstanAlarmowy\\b)(?![^;]*\\bpomiary\\b)[^;]*\\bfrom\\s+[`"]?wodowskazy\\b';
const joined = '\\bselect\\b(?=[^;]*\\bwodowskazy\\b)(?=[^;]*\\bpomiary\\b)(?=[^;]*2022-05-05)';
const warningComparison =
  '(?:\\bstanWody[`"]?\\s*>\\s*[\\w.`"]*stanOstrzegawczy|\\bstanOstrzegawczy[`"]?\\s*<\\s*[\\w.`"]*stanWody)';
const query2 = `${joined}(?![^;]*${warningComparison})[^;]*\\bstanWody\\b`;
const query3 = `${joined}(?=[^;]*${warningComparison})`;
const query4 =
  '\\bselect\\b(?=[^;]*\\bavg\\s*\\(\\s*[\\w.`]*stanWody)(?=[^;]*\\bgroup\\s+by\\b[^;]*\\bdataPomiaru\\b)[^;]*\\bpomiary\\b';
const notProperty = '(?<![-\\w])';

export const rzekiCriteria: CatalogCriteria = {
  sha256: '004833b11a11af23bb2ea63c6bdd3af8cd5e4e7d8fbde844042bb8604221d35e',
  reviewedAt: '2026-12-09',
  groups: [
    {
      id: 'R.1',
      result: 'operacje na bazie danych',
      note: 'Zrzut musi pokazywać cały ekran z paskiem zadań, a zapytanie ma działać dla każdego zestawu danych. Wykadrowanych zrzutów egzaminator nie ocenia; gdy nie widać wszystkich rekordów, sprawdza w phpMyAdmin.',
      rows: [
        {
          id: 'R.1.1',
          page: 1,
          summary:
            'Tabele zaimportowano do bazy rzeki, a import udokumentowano plikiem PNG o nazwie import.',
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
              '\\bselect\\b[\\s\\S]*?\\bfrom\\s+[`"]?(?:wodowskazy|pomiary)\\b',
              'zapytanie SELECT do tabeli wodowskazy lub pomiary',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko pola nazwa, rzeka i stanAlarmowy z tabeli wodowskazy, a zrzut pokazuje dokładnie 17 wierszy z tymi polami.',
          manual: 'Na zrzucie kw1 jest dokładnie 17 wierszy i tylko te trzy pola.',
          probes: [
            source(queries, query1, 'zapytanie 1 (stanAlarmowy z tabeli wodowskazy)'),
            file('kw1.jpg'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera nazwa, rzeka, stanOstrzegawczy i stanAlarmowy z wodowskazy oraz odpowiadające im stanWody z pomiary dla daty 2022-05-05 (JOIN, INNER JOIN lub złączenie w WHERE). Zrzut pokazuje dokładnie 17 wierszy z tymi pięcioma polami.',
          manual: 'Na zrzucie kw2 jest dokładnie 17 wierszy i pięć wymienionych pól.',
          probes: [
            source(queries, query2, 'zapytanie 2 (złączenie z pomiary dla 2022-05-05)'),
            file('kw2.jpg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 jest jak zapytanie 2, ale zwraca tylko rekordy, w których stanWody jest wyższy niż stanOstrzegawczy. Zrzut pokazuje dokładnie 5 wierszy: Jarnołtów, Łazany, Jelenia Góra, Nowogrodziec i Bardo.',
          manual: 'Na zrzucie kw3 jest dokładnie 5 wymienionych wodowskazów.',
          probes: [
            source(queries, query3, 'zapytanie 3 (warunek stanWody > stanOstrzegawczy)'),
            file('kw3.jpg'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 wybiera datę pomiaru i średni stanWody z tabeli pomiary, grupując po dacie. Zrzut pokazuje 2022-05-05 ≈ 167,6471 i 2022-05-06 ≈ 179,5882 (dowolna dokładność).',
          manual: 'Na zrzucie kw4 są obie daty i ich średnie.',
          probes: [
            source(queries, query4, 'zapytanie 4 (AVG ze stanWody, GROUP BY dataPomiaru)'),
            file('kw4.jpg'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: 'W napisach dopuszczalne są drobne literówki, inna wielkość liter, brak polskich znaków i cudzysłowy. Gdy strona nie działa z powodu błędu PHP, egzaminator sprawdza te kryteria w kodzie źródłowym.',
      rows: [
        {
          id: 'R.2.1',
          page: 2,
          summary:
            'Obraz obraz1.png ma przezroczyste tło, a województwo dolnośląskie jest wypełnione dowolnym odcieniem niebieskiego.',
          manual:
            'Przezroczystość pokazuje panel „Grafika z arkusza” w zakładce Projekt; kolor województwa porównaj sam.',
          probes: [file('obraz1.png', 'png')],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Strona jest w pliku poziomRzek.php, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html>, język polski w <html lang="pl"> oraz sekcje head i body.',
          confirms: true,
          probes: [
            source(page, '<!doctype\\s+html\\s*>', 'deklaracja <!DOCTYPE html>'),
            html('html[lang|="pl" i]'),
            html(
              'meta[charset="utf-8" i], meta[charset="utf8" i], meta[charset="iso-8859-2" i], meta[http-equiv="content-type" i][content*="charset=utf-8" i]',
            ),
            source(page, '<head[\\s>]', 'sekcja <head>'),
            source(page, '<body[\\s>]', 'sekcja <body>'),
          ],
        },
        {
          id: 'R.2.3',
          page: 2,
          summary: 'Tytuł strony to „Poziomy rzek”.',
          confirms: true,
          probes: [html('title', { text: 'Poziomy rzek' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona ma dwa bloki banera, blok menu, blok lewy, blok prawy i stopkę. Użyto semantycznych znaczników HTML5 zgodnie z przeznaczeniem, co najmniej header dla części nagłówkowej i footer dla stopki (div wewnątrz jest dozwolony).',
          manual: 'Liczbę i kolejność bloków porównaj z obrazem w arkuszu.',
          probes: [html('header'), html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Drugi baner ma nagłówek h1 „Rzeki w województwie dolnośląskim”, blok lewy h3 „Stany na dzień 2022-05-05”, blok prawy h3 „Informacje” i „Średnie stany wód”, a stopka akapit z numerem zdającego.',
          manual: 'Sprawdź, w których blokach stoją nagłówki i czy w stopce jest Twój numer.',
          probes: [
            html('h1', { text: 'Rzeki w województwie dolnośląskim' }),
            html('h3', { text: 'Stany na dzień 2022-05-05' }),
            html('h3', { text: 'Informacje' }),
            html('h3', { text: 'Średnie stany wód' }),
            html('footer p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Blok lewy zawiera tabelę o 5 kolumnach zbudowaną ze znaczników table, tr i td (zapisaną w HTML albo generowaną skryptem).',
          manual: 'Liczbę kolumn i wiersze generowane przez PHP sprawdź w działającej stronie.',
          probes: [html('table')],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Pierwszy wiersz tabeli składa się z komórek nagłówkowych th: „Wodomierz”, „Rzeka”, „Ostrzegawczy”, „Alarmowy”, „Aktualny”.',
          confirms: true,
          probes: ['Wodomierz', 'Rzeka', 'Ostrzegawczy', 'Alarmowy', 'Aktualny'].map((text) =>
            html('table tr:first-of-type > th', { text }),
          ),
        },
        {
          id: 'R.2.8',
          page: 2,
          summary: 'Blok prawy zawiera jedną listę punktowaną (ul, li) o trzech elementach.',
          manual: 'Położenie listy w bloku prawym porównaj z obrazem.',
          probes: [html('ul', { maxCount: 1 }), html('ul > li', { minCount: 3, maxCount: 3 })],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Blok menu zawiera formularz z trzema polami opcji i przyciskiem. Pola są podpisane etykietami (label; dopuszczalnie span lub div): „Wszystkie”, „Ponad stan ostrzegawczy”, „Ponad stan alarmowy”.',
          manual: 'Położenie formularza w bloku menu porównaj z obrazem.',
          probes: [
            html('form input[type="radio" i]', { minCount: 3, maxCount: 3 }),
            html('form button, form input[type="submit" i]'),
            ...['Wszystkie', 'Ponad stan ostrzegawczy', 'Ponad stan alarmowy'].map((text) =>
              html('form label, form span, form div', { text }),
            ),
          ],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary:
            'Pierwszy baner zawiera obraz mapy z tekstem alternatywnym „Mapa Polski”, a blok prawy obraz rzeki z tekstem alternatywnym „rzeka”.',
          manual: 'Położenie obrazów w banerze i w bloku prawym porównaj z obrazem.',
          probes: [
            html('img[src="obraz1.png" i]', { attribute: 'alt', equals: 'Mapa Polski' }),
            html('img[src="obraz2.jpg" i]', { attribute: 'alt', equals: 'rzeka' }),
          ],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'Gdy strona nie uruchamia się z powodu błędu PHP, egzaminator otwiera plik lokalnie albo sprawdza kryteria w kodzie źródłowym.',
      rows: [
        {
          id: 'R.3.1',
          page: 2,
          summary:
            'Układ bloków w przeglądarce jest zgodny z obrazem 2 w arkuszu (właściwości układu, np. float i clear, flex albo grid).',
          manual: 'Porównaj podgląd z obrazem 2 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary: 'Odnośnik „Dowiedz się więcej” otwiera stronę https://komunikaty.pl.',
          confirms: true,
          probes: [
            html('a', {
              attribute: 'href',
              equals: 'https://komunikaty.pl',
              text: 'Dowiedz się więcej',
            }),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Formularz wysyła dane metodą POST do tego samego pliku (brak atrybutu action też jest poprawny).',
          confirms: true,
          probes: [
            html(
              'form[method="post" i]:not([action]), form[method="post" i][action=""], form[method="post" i][action="poziomRzek.php"]',
            ),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Jednocześnie można zaznaczyć tylko jedno pole opcji, a przycisk wysyła dane do skryptu (typ submit albo button bez typu).',
          confirms: true,
          probes: [
            { kind: 'radio-group', path: page, count: 3 },
            html(
              'form button:not([type]), form button[type="submit" i], form input[type="submit" i]',
            ),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i całe formatowanie pochodzi z tego arkusza. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl.css trafia w swój blok.',
          probes: [
            html('link[rel="stylesheet" i]', { attribute: 'href', equals: style }),
            file(style),
            html('style, [style]', { minCount: 0, maxCount: 0 }),
          ],
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Gdy R.3.5 nie jest spełnione, egzaminator ocenia R.4 w samym pliku CSS. Składnia musi być zgodna ze specyfikacją CSS. W R.4.5 szerokość tabeli liczy się tylko dla selektora table, nie dla klasy.',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary: 'Dla wszystkich elementów (selektor *) ustawiono krój czcionki Georgia.',
          confirms: true,
          probes: [
            {
              kind: 'css',
              path: style,
              selectors: ['*'],
              properties: ['font-family', 'font'],
              tokens: ['georgia'],
            },
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Tło Navy mają oba banery, menu i stopka, a tło Azure bloki lewy i prawy.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            source(style, 'background(?:-color)?\\s*:\\s*navy\\b', 'tło Navy'),
            source(style, 'background(?:-color)?\\s*:\\s*azure\\b', 'tło Azure'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary:
            'Biały kolor czcionki mają oba banery i stopka, a kolor Silver klasa formatująca teksty przy polach opcji.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki i w klasę tekstów formularza.',
          probes: [
            source(
              style,
              `${notProperty}color\\s*:\\s*(?:white\\b|#fff(?:fff)?\\b)`,
              'biały kolor czcionki',
            ),
            source(style, `${notProperty}color\\s*:\\s*silver\\b`, 'kolor Silver'),
          ],
        },
        {
          id: 'R.4.4',
          page: 3,
          summary: 'Wysokość obu banerów to 100px, a bloków lewego i prawego 550px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: [
            source(style, `${notProperty}height\\s*:\\s*100px`, 'wysokość 100px'),
            source(style, `${notProperty}height\\s*:\\s*550px`, 'wysokość 550px'),
          ],
        },
        {
          id: 'R.4.5',
          page: 3,
          summary:
            'Szerokość: oba banery 50%, blok lewy 70%, blok prawy 30% (width, grid-template-columns lub flex), selektor table 70%, obraz w bloku prawym 90%.',
          manual: 'Szerokości banerów, bloków i obrazu porównaj w kodzie i podglądzie.',
          probes: [
            {
              kind: 'css',
              path: style,
              selectors: ['table'],
              properties: ['width'],
              tokens: ['70%'],
            },
            source(style, `${notProperty}width\\s*:\\s*90%`, 'szerokość 90%'),
          ],
        },
        {
          id: 'R.4.6',
          page: 3,
          summary: 'Tekst w obu banerach jest wyrównany do środka.',
          manual: 'Sprawdź, czy wyrównanie dotyczy obu banerów.',
          probes: [source(style, 'text-align\\s*:\\s*center', 'wyrównanie text-align: center')],
        },
        {
          id: 'R.4.7',
          page: 3,
          summary:
            'Menu ma padding 20px, klasa tekstów przy polach opcji margines 50px, a tabela margines auto.',
          manual: 'Sprawdź, czy padding i margines 50px trafiają w menu i w klasę tekstów.',
          probes: [
            source(style, 'padding\\s*:\\s*20px', 'padding 20px'),
            source(style, `${notProperty}margin\\s*:\\s*50px`, 'margines 50px'),
            {
              kind: 'css',
              path: style,
              selectors: ['table'],
              properties: ['margin', 'margin-left', 'margin-right', 'margin-inline'],
              tokens: ['auto'],
            },
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Tabela ma obramowanie 1px solid Navy.',
          confirms: true,
          probes: [
            {
              kind: 'css',
              path: style,
              selectors: ['table'],
              properties: ['border'],
              tokens: ['1px', 'solid', 'navy'],
            },
          ],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Po najechaniu kursorem na tekst przy polu opcji tekst zmienia kolor na biały i zostaje podkreślony.',
          manual: 'Najedź na tekst w podglądzie i sprawdź kolor oraz podkreślenie.',
          probes: [
            source(
              style,
              ':hover\\s*\\{[^}]*text-decoration\\s*:\\s*underline',
              'reguła :hover z podkreśleniem',
            ),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary: 'Po najechaniu kursorem na wiersz tabeli jego tło zmienia się na SkyBlue.',
          confirms: true,
          probes: [
            {
              kind: 'css',
              path: style,
              selectors: [
                'tr:hover',
                'table tr:hover',
                'tbody tr:hover',
                'table tbody tr:hover',
                'table>tr:hover',
                'tr:hover td',
                'table tr:hover td',
              ],
              properties: ['background-color', 'background'],
              tokens: ['skyblue'],
            },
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
          summary: 'Skrypt łączy się z serwerem bazy danych i wybiera bazę rzeki.',
          manual: 'Uruchom stronę w XAMPP i sprawdź, czy łączy się bez błędów.',
          probes: [
            source(
              page,
              'mysqli_connect\\s*\\(|new\\s+mysqli\\s*\\(|new\\s+PDO\\s*\\(',
              'połączenie z bazą (mysqli_connect, new mysqli lub PDO)',
            ),
            source(page, '[\'"]rzeki[\'"]|dbname\\s*=\\s*rzeki', 'nazwa bazy rzeki'),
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
              'mysqli_close\\s*\\(|->\\s*close\\s*\\(\\s*\\)',
              'zamknięcie połączenia (mysqli_close lub ->close())',
            ),
          ],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary:
            'Skrypt powiązany z formularzem wysyła do bazy zapytanie 2, a skrypt 2 zapytanie 4.',
          manual: 'Porównaj zapytania w skrypcie z zapytaniami 2 i 4 z treści zadania.',
          probes: [
            source(
              page,
              'mysqli_query\\s*\\(|->\\s*(?:query|prepare)\\s*\\(',
              'wysłanie zapytania do bazy',
            ),
            source(page, '\\bavg\\s*\\(', 'zapytanie 4 ze średnią (AVG)'),
          ],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Skrypt formularza wyświetla wyniki zapytania w tabeli zgodnie z obrazem 2 arkusza.',
          manual: 'Porównaj tabelę w działającej stronie z obrazem 2.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Po wybraniu „Ponad stan ostrzegawczy” i zatwierdzeniu widać tylko rekordy, w których stan aktualny jest wyższy niż ostrzegawczy.',
          manual: 'Wypróbuj tę opcję w XAMPP i porównaj wiersze z danymi.',
          probes: [source(page, '\\$_POST\\b', 'odczyt danych formularza ($_POST)')],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary:
            'Po wybraniu „Ponad stan alarmowy” i zatwierdzeniu widać tylko rekordy, w których stan aktualny jest wyższy niż alarmowy.',
          manual: 'Wypróbuj tę opcję w XAMPP i porównaj wiersze z danymi.',
          probes: [source(page, '\\$_POST\\b', 'odczyt danych formularza ($_POST)')],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary:
            'Skrypt 2 wyświetla każdy zwrócony wiersz w postaci „<data>: <średnia>”, z danymi pobranymi z bazy.',
          manual: 'Sprawdź w działającej stronie listę dat i średnich.',
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Wszystkie zmienne i funkcje mają znaczące nazwy po polsku albo po angielsku, odzwierciedlające ich cel.',
          manual: 'Przejrzyj nazwy zmiennych w swoim skrypcie.',
        },
      ],
    },
  ],
};
