import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-22.06-SG, the sheet whose task matches the official Wędkowanie
 * example, read on 2026-12-09 from the scanned archive copy whose SHA-256 is recorded in the
 * catalogue. Summaries are the platform's own paraphrase; the original PDF is authoritative. The
 * printed row R.2.10 is empty and is left out. The criteria call result 2 "Zawartość witryny
 * internetowej"; the record keeps the name printed on the hand-in page. Probes read the PHP
 * source as served in the browser, so rows built from database rows stay with the learner.
 */
const page = 'wedkuj.php';
const style = 'styl_1.css';
const queries = 'kwerendy.txt';
const { html, source, file, css, document, stylesheet } = criteriaProbes(page, style);

const column = (name: string) => `(?:\\w+\\.)?[\`"]?${name}[\`"]?`;
const table = (name: string) => `[\`"]?${name}[\`"]?`;
const query1 = `\\bselect\\s+${column('id')}\\s*,\\s*${column('nazwa')}\\s*,\\s*${column('wystepowanie')}\\s+from\\s+${table('ryby')}[^;]*\\bwhere\\s+${column('styl_zycia')}\\s*=\\s*['"]?1\\b`;
const query2 = `\\bselect\\s+${column('ryby_id')}\\s*,\\s*${column('wymiar_ochronny')}\\s+from\\s+${table('okres_ochronny')}[^;]*\\bwhere\\s+${column('wymiar_ochronny')}\\s*<\\s*30\\b`;
const query3 = `\\bselect\\s+${column('nazwa')}\\s*,\\s*${column('akwen')}\\s*,\\s*${column('wojewodztwo')}\\s+from\\b[^;]*\\bryby\\b[^;]*\\blowisko\\b[^;]*\\b${column('rodzaj')}\\s*=\\s*['"]?3\\b`;
const query4 = `\\balter\\s+table\\s+${table('ryby')}\\s+add\\s+(?:column\\s+)?[\`"]?dobowy_limit[\`"]?\\s+tinyint(?:\\s*\\(\\s*\\d+\\s*\\))?\\s+unsigned\\b`;

export const wedkowanieCriteria: CatalogCriteria = {
  sha256: '66085ba02695219925f8e0c14f7afef005df0c54b3ee3cf29b5d728a191bb6d5',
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
            'Tabele zaimportowano do bazy wedkowanie, a import udokumentowano plikiem import w formacie PNG.',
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
              `\\b(?:select\\b[\\s\\S]*?\\bfrom\\s+(?:${table('ryby')}|${table('okres_ochronny')}|${table('lowisko')})|alter\\s+table\\s+${table('ryby')})`,
              'zapytanie do tabel ryby, okres_ochronny lub lowisko',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko pola id, nazwa i wystepowanie z tabeli ryby dla ryb drapieżnych (styl_zycia = 1), a zrzut pokazuje dokładnie 5 wierszy dla id 1, 3, 4, 5 i 6 i tylko te kolumny.',
          manual: 'Na zrzucie kw1 jest dokładnie 5 wymienionych wierszy.',
          probes: [source(queries, query1, 'zapytanie 1 (ryby drapieżne)'), file('kw1.jpg')],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko pola Ryby_id i wymiar_ochronny z tabeli okres_ochronny dla wymiaru mniejszego niż 30 cm, a zrzut pokazuje dokładnie 4 wiersze: 4 15, 6 0, 7 0, 8 25.',
          manual: 'Na zrzucie kw2 są dokładnie cztery wymienione wiersze.',
          probes: [
            source(queries, query2, 'zapytanie 2 (wymiar ochronny poniżej 30)'),
            file('kw2.jpg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera nazwę ryby oraz akwen i województwo łowisk będących rzekami (rodzaj = 3; JOIN, INNER JOIN albo porównanie kluczy w WHERE), a zrzut pokazuje dokładnie 2 rekordy: Szczupak Warta-Obrzycko Wielkopolskie oraz Leszcz Przemsza k.Okradzionowa Śląskie.',
          manual: 'Na zrzucie kw3 są dokładnie dwa wymienione rekordy.',
          probes: [source(queries, query3, 'zapytanie 3 (łowiska na rzekach)'), file('kw3.jpg')],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 dodaje do tabeli ryby kolumnę dobowy_limit typu TINYINT UNSIGNED (tylko liczby 0–255; UNSIGNED przed typem jest błędem), a zrzut pokazuje wykonane zapytanie z komunikatem albo strukturę tabeli z nowym polem.',
          manual: 'Na zrzucie kw4 widać komunikat albo strukturę tabeli.',
          probes: [
            source(queries, query4, 'zapytanie 4 (dobowy_limit TINYINT UNSIGNED)'),
            file('kw4.jpg'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'wygląd witryny internetowej',
      note: `${PRINTED_NOTES.texts} Gdy witryna nie uruchamia się z powodu błędów PHP, egzaminator ocenia kod źródłowy.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary:
            'Grafikę ryba1.jpg przeskalowano z zachowaniem proporcji do szerokości 400 px, a jej wysokość to 320 px (± 2 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”.',
          probes: [file('ryba1.jpg', 'jpeg')],
        },
        {
          id: 'R.2.2',
          page: 1,
          summary:
            'Witryna jest w pliku wedkuj.php, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html> i język polski.',
          confirms: true,
          probes: document(),
        },
        {
          id: 'R.2.3',
          page: 1,
          summary: 'Strona ma tytuł „Wędkowanie”.',
          confirms: true,
          probes: [html('title', { text: 'Wędkowanie' })],
        },
        {
          id: 'R.2.4',
          page: 1,
          summary:
            'Strona ma baner, dwa bloki lewe, blok prawy i stopkę zapisane znacznikami sekcji.',
          manual: 'Porównaj bloki z obrazem 2 w arkuszu.',
        },
        {
          id: 'R.2.5',
          page: 1,
          summary:
            'Baner ma h1 „Portal dla wędkarzy”, bloki lewe co najmniej jeden h3 („Ryby zamieszkujące rzeki” albo „Ryby drapieżne naszych wód”), a stopka akapit „Stronę wykonał:” z numerem zdającego.',
          manual: 'Sprawdź, że nagłówki stoją we właściwych blokach.',
          probes: [
            html('h1', { text: 'Portal dla wędkarzy' }),
            html('h3'),
            source(page, 'Stron[ęe] wykona[łl]', 'stopka „Stronę wykonał:”'),
          ],
        },
        {
          id: 'R.2.6',
          page: 1,
          summary:
            'Pierwszy blok lewy zawiera listę numerowaną z dwoma elementami (ol, li), wygenerowaną skryptem albo w HTML.',
          manual: 'Sprawdź w uruchomionej stronie, że lista ma dwa elementy.',
          probes: [
            source(page, '<ol[\\s>]', 'lista <ol>'),
            source(page, '<li[\\s>]', 'element <li>'),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Drugi blok lewy zawiera tabelę o trzech kolumnach (table, tr, td), wygenerowaną skryptem albo w HTML.',
          manual: 'Sprawdź w uruchomionej stronie, że tabela ma trzy kolumny.',
          probes: [html('table'), source(page, '<td[\\s>]', 'komórka <td>')],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Pierwszy wiersz tabeli zawiera komórki nagłówkowe th o treści kolejno: L.p., Gatunek, Występowanie.',
          confirms: true,
          probes: [
            html('table tr:first-child > th', { minCount: 3, maxCount: 3 }),
            html('table tr:first-child > th:nth-child(1)', { text: 'L.p.' }),
            html('table tr:first-child > th:nth-child(2)', { text: 'Gatunek' }),
            html('table tr:first-child > th:nth-child(3)', { text: 'Występowanie' }),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary: 'Blok prawy zawiera obraz ryba1.jpg z tekstem alternatywnym „Sum”.',
          manual: 'Sprawdź, że obraz stoi w bloku prawym.',
          probes: [html('img[alt="Sum" i]', { attribute: 'src', equals: 'ryba1.jpg' })],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'Gdy witryna nie uruchamia się z powodu błędów PHP, egzaminator uruchamia plik lokalnie z dysku albo ocenia kod źródłowy.',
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
          summary: 'Odnośnik „Pobierz kwerendy” otwiera albo pobiera plik kwerendy.txt.',
          confirms: true,
          probes: [
            html('a[href]', {
              attribute: 'href',
              equals: 'kwerendy.txt',
              text: 'Pobierz kwerendy',
            }),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl_1.css i formatowanie pochodzi tylko z niego. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl_1.css trafia w swój blok.',
          probes: stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Gdy R.3.3 nie jest spełnione, egzaminator ocenia R.4 w pliku CSS albo w znaczniku <style>. Składnia musi być zgodna ze specyfikacją CSS. R.4.5 i R.4.7 liczą się tylko przy selektorach table, td, th i img (nie klasy ani innym).',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Domyślne formatowanie wszystkich selektorów (*) ma krój Helvetica (przy kilku krojach Helvetica jest pierwsza).',
          confirms: true,
          probes: [
            css(['*'], ['font-family', 'font'], ['helvetica']),
            source(
              style,
              `${notProperty}font-family\\s*:\\s*['"]?helvetica\\b`,
              'Helvetica jako pierwszy krój',
            ),
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Baner i stopka mają tło #00838F, oba bloki lewe #EFEFEF, a blok prawy #4FB3BF.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: ['#00838f', '#efefef', '#4fb3bf'].map((color) =>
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
          summary: 'Baner i stopka mają biały kolor czcionki i rozmiar czcionki 130%.',
          manual: 'Sprawdź, czy kolor i rozmiar trafiają w baner i stopkę.',
          probes: [
            source(
              style,
              `${notProperty}color\\s*:\\s*(?:white|#fff(?:fff)?)\\b`,
              'biały kolor czcionki',
            ),
            source(style, 'font-size\\s*:\\s*130%', 'rozmiar czcionki 130%'),
          ],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary: 'Pierwszy blok lewy ma wysokość 150px, drugi 300px, a blok prawy 450px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: ['150px', '300px', '450px'].map((value) =>
            source(
              style,
              `(?:${notProperty}height|grid-template-rows)\\s*:[^;}]*?\\b${value}`,
              `wysokość ${value}`,
            ),
          ),
        },
        {
          id: 'R.4.5',
          page: 2,
          summary:
            'Oba bloki lewe mają szerokość 55%, blok prawy 45% (width, grid-template-columns lub flex), a selektor table 80%.',
          manual: 'Sprawdź, czy szerokości 55% i 45% trafiają we właściwe bloki.',
          probes: [
            ...['55', '45'].map((value) =>
              source(
                style,
                `(?:${notProperty}width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
                `szerokość ${value}%`,
              ),
            ),
            css(['table'], ['width'], ['80%']),
          ],
        },
        {
          id: 'R.4.6',
          page: 2,
          summary: 'Baner, stopka i blok prawy mają tekst wyśrodkowany.',
          manual: 'Sprawdź, czy wyrównanie trafia we właściwe bloki.',
          probes: [source(style, 'text-align\\s*:\\s*center', 'wyśrodkowanie')],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary:
            'Padding: 5px dla banera i stopki, 4px dla selektorów td i th; margines zewnętrzny 20px dla selektora img i auto dla tabeli.',
          manual: 'Sprawdź, czy padding 5px trafia w baner i stopkę.',
          probes: [
            source(style, `${notProperty}padding\\s*:\\s*5px\\s*[;}]`, 'padding 5px'),
            css(['td'], ['padding'], ['4px']),
            css(['th'], ['padding'], ['4px']),
            css(['img'], ['margin'], ['20px']),
            css(['table'], ['margin'], ['auto']),
          ],
        },
        {
          id: 'R.4.8',
          page: 2,
          summary: 'Obraz ma cień box-shadow: 10px 10px 7px DimGray (albo DimGrey).',
          confirms: true,
          probes: [css(['img'], ['box-shadow'], ['10px', '7px', 'dimgray'])],
        },
        {
          id: 'R.4.9',
          page: 2,
          summary:
            'Tabela i komórki tabeli mają obramowanie 1px solid #4FB3BF, połączone przez border-collapse: collapse albo border-spacing: 0px (styl th nie jest wymagany).',
          manual: 'Sprawdź w podglądzie, że obramowania są połączone.',
          probes: [
            css(['table'], ['border'], ['1px', 'solid', '#4fb3bf']),
            css(['td'], ['border'], ['1px', 'solid', '#4fb3bf']),
            source(
              style,
              'border-collapse\\s*:\\s*collapse|border-spacing\\s*:\\s*0(?:px)?\\s*[;}]',
              'połączone obramowanie',
            ),
          ],
        },
        {
          id: 'R.4.10',
          page: 2,
          summary:
            'Po najechaniu kursorem na wiersz tabeli jego tło zmienia się na #4FB3BF (tr:hover).',
          confirms: true,
          probes: [css(['tr:hover'], ['background-color', 'background'], ['#4fb3bf'])],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt połączenia z bazą',
      note: 'R.5 sprawdza się w XAMPP 8.1.2 z biblioteką MySQLi albo PDO. Gdy witryna nie uruchamia się z powodu błędów PHP, kryteria 5.1–5.3 egzaminator ocenia w kodzie źródłowym.',
      rows: [
        {
          id: 'R.5.1',
          page: 2,
          summary:
            'Skrypt ma działające połączenie z serwerem bazy danych i wybiera bazę wedkowanie.',
          manual: 'Uruchom stronę w XAMPP i sprawdź, że dane się wczytują.',
          probes: [
            source(
              page,
              '(?:mysqli_connect|new\\s+mysqli|new\\s+PDO)\\s*\\([^)]*wedkowanie',
              'połączenie z bazą wedkowanie',
            ),
          ],
        },
        {
          id: 'R.5.2',
          page: 2,
          summary: 'Ostatnią operacją na bazie jest jej zamknięcie z poprawną składnią.',
          manual: 'Sprawdź, czy zamknięcie stoi po ostatnim zapytaniu.',
          probes: [
            source(
              page,
              'mysqli_close\\s*\\(|->\\s*close\\s*\\(|\\$\\w+\\s*=\\s*null\\s*;',
              'zamknięcie połączenia',
            ),
          ],
        },
        {
          id: 'R.5.3',
          page: 2,
          summary: 'Skrypt 1 wysyła do bazy zapytanie 3, a skrypt 2 zapytanie 1.',
          manual: 'Porównaj zapytania w skryptach z kwerendami 1 i 3.',
        },
        {
          id: 'R.5.4',
          page: 2,
          summary:
            'Skrypt 1 wyświetla każdy zwrócony wiersz według wzoru „<nazwa gatunku> pływa w rzece <nazwa akwenu>, <województwo>” z danymi z bazy.',
          manual: 'Porównaj wypisane wiersze z wzorem w uruchomionej stronie.',
          probes: [source(page, 'p[łl]ywa w rzece', 'tekst „pływa w rzece”')],
        },
        {
          id: 'R.5.5',
          page: 2,
          summary: 'Skrypt 1 wyświetla każdy zwrócony wiersz jako element listy.',
          manual: 'Sprawdź w uruchomionej stronie, że każdy wiersz jest elementem listy.',
        },
        {
          id: 'R.5.6',
          page: 2,
          summary:
            'Skrypt 2 wyświetla każdy zwrócony wiersz jako osobny wiersz tabeli zgodnie z obrazem 2 w arkuszu.',
          manual: 'Porównaj tabelę z obrazem 2 w arkuszu.',
        },
      ],
    },
  ],
};
