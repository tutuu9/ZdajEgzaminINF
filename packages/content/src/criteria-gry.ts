import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-25.06-SG (Gry komputerowe), read on 2026-12-10 from the
 * arkusze.pl copy whose SHA-256 is recorded in the catalogue (it has a text layer). Summaries are
 * the platform's own paraphrase; the original PDF is authoritative. Probes read the PHP source as
 * served in the browser, so rows built from database rows stay with the learner.
 */
const page = 'gry.php';
const style = 'styl.css';
const queries = 'kwerendy.txt';
const { html, source, file, css, document, stylesheet } = criteriaProbes(page, style);

const games = '[`"]?gry[`"]?';
const column = (name: string) => `(?:\\w+\\.)?[\`"]?${name}[\`"]?`;
const query1 = `\\bselect\\s+${column('id')}\\s*,\\s*${column('nazwa')}\\s*,\\s*${column('zdjecie')}\\s+from\\s+${games}\\s*(?:;|$)`;
const query2 = `\\bselect\\s+${column('nazwa')}\\s*,\\s*(?:left\\s*\\(\\s*${column('opis')}\\s*,\\s*100\\s*\\)|substr(?:ing)?\\s*\\(\\s*${column('opis')}\\s*,\\s*1\\s*,\\s*100\\s*\\))[^;]*?,\\s*${column('punkty')}\\s*,\\s*${column('cena')}\\s+from\\s+${games}\\s+where\\s+${column('id')}\\s*=\\s*['"]?1\\b`;
const query3 = `\\bselect\\s+${column('nazwa')}\\s*,\\s*${column('punkty')}\\s+from\\s+${games}\\s+order\\s+by\\s+${column('punkty')}\\s+desc\\s+limit\\s+5\\b`;
const query4 = `\\binsert\\s+into\\s+${games}[\\s\\S]*?\\bvalues\\s*\\(\\s*['"]Zamczysko['"][^;]*?\\b200\\b[^;]*?\\b50\\b[^;]*?['"]zamczysko\\.jpg['"]`;
const samePage = [':not([action])', '[action=""]', '[action="gry.php" i]', '[action="./gry.php" i]']
  .map((action) => `form[method="post" i]${action}`)
  .join(', ');

export const gryCriteria: CatalogCriteria = {
  sha256: '8edf988c86e910bd8e6ac7fe0f04f939f77b04a7456ceb2bd1ba424f2aaabcd0',
  reviewedAt: '2026-12-10',
  groups: [
    {
      id: 'R.1',
      result: 'operacje na bazie danych',
      note: PRINTED_NOTES.screenshots,
      rows: [
        {
          id: 'R.1.1',
          page: 1,
          summary: 'Tabele zaimportowano do bazy gry, a import udokumentowano plikiem import.png.',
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
              `\\b(?:select\\b[\\s\\S]*?\\bfrom\\s+${games}|insert\\s+into\\s+${games})`,
              'zapytanie do tabeli gry',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko id, nazwę i zdjęcie z tabeli gry, a zrzut pokazuje co najmniej 8 rekordów i tylko te pola.',
          manual: 'Na zrzucie kw1 jest co najmniej 8 rekordów i tylko trzy kolumny.',
          probes: [
            source(queries, query1, 'zapytanie 1 (id, nazwa, zdjecie)'),
            file('kw1.jpg', 'jpeg'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko nazwę, pierwsze 100 znaków opisu (funkcja obcinająca, np. LEFT), punkty i cenę dla id = 1, a zrzut pokazuje dokładnie jeden rekord.',
          manual: 'Na zrzucie kw2 jest dokładnie jeden rekord z obciętym opisem.',
          probes: [
            source(queries, query2, 'zapytanie 2 (LEFT(opis, 100) dla id = 1)'),
            file('kw2.jpg', 'jpeg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera tylko nazwę i punkty pięciu gier o najwyższej punktacji (ORDER BY punkty DESC LIMIT 5), a zrzut pokazuje dokładnie 5 rekordów posortowanych malejąco.',
          manual: 'Na zrzucie kw3 jest dokładnie 5 rekordów posortowanych malejąco.',
          probes: [
            source(queries, query3, 'zapytanie 3 (ORDER BY punkty DESC LIMIT 5)'),
            file('kw3.jpg', 'jpeg'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 wstawia do tabeli gry wiersz z pliku rekord.txt (zgodność opisu można pominąć, klucz nadaje baza), a zrzut pokazuje komunikat o wykonaniu albo tabelę z nowym wierszem.',
          manual: 'Na zrzucie kw4 widać komunikat albo nowy wiersz.',
          probes: [
            source(queries, query4, 'zapytanie 4 (INSERT Zamczysko)'),
            file('kw4.jpg', 'jpeg'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `${PRINTED_NOTES.texts} Gdy witryna nie uruchamia się z powodu błędów PHP, egzaminator ocenia kod źródłowy.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary:
            'Plik zamczysko.jpg przeskalowano z zachowaniem proporcji do szerokości 550 px; wysokość wynosi 309 px (± 5 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”.',
          probes: [file('zamczysko.jpg', 'jpeg')],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Plik gry.php ma deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">) i w head jawnie podane kodowanie polskich znaków.',
          confirms: true,
          probes: document(),
        },
        {
          id: 'R.2.3',
          page: 2,
          summary: 'Strona ma tytuł „Gry komputerowe”.',
          confirms: true,
          probes: [html('title', { text: 'Gry komputerowe' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Body dzieli się na bloki semantycznymi znacznikami HTML5: header, trzy section i footer.',
          confirms: true,
          probes: [html('header'), html('section', { minCount: 3, maxCount: 3 }), html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Blok nagłówkowy ma h1 „Ranking gier komputerowych”, sekcja lewa co najmniej jeden h3 („Top 5 gier w tym miesiącu”, „Nasz sklep” albo „Stronę wykonał”), sekcja prawa h3 „Dodaj nową grę”, a na stronie jest co najmniej jeden akapit.',
          manual: 'Sprawdź, że nagłówki h3 stoją we właściwych sekcjach.',
          probes: [
            html('header h1', { text: 'Ranking gier komputerowych' }),
            html('h3', { text: 'Dodaj nową grę' }),
            html('p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Sekcja lewa zawiera jedną listę punktowaną (ul, li), wygenerowaną skryptem albo w HTML.',
          manual: 'Sprawdź w uruchomionej stronie, że lista stoi w sekcji lewej.',
          probes: [
            html('ul', { minCount: 1, maxCount: 1 }),
            source(page, '<li[\\s>]', 'element <li>'),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Sekcja prawa zawiera formularz (form) z czterema polami edycyjnymi, przyciskiem „DODAJ” i co najmniej jedną etykietą <label>.',
          manual: 'Sprawdź, że formularz stoi w sekcji prawej.',
          probes: [html('form label'), source(page, 'DODAJ', 'przycisk „DODAJ”')],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Stopka zawiera formularz (form) z jednym polem edycyjnym i przyciskiem „Pokaż opis”.',
          confirms: true,
          probes: [
            html('footer form'),
            html(
              'footer form input:not([type="submit" i]):not([type="button" i]):not([type="hidden" i])',
              { minCount: 1, maxCount: 1 },
            ),
            source(page, '<footer[\\s>][\\s\\S]*?Poka[żz] opis', 'przycisk „Pokaż opis” w stopce'),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Liczba punktów w sekcji lewej jest w dodatkowym elemencie, np. <span> (w skrypcie albo w HTML).',
          manual: 'Sprawdź w uruchomionej stronie, że punkty mają własny element.',
          probes: [source(page, '<span[\\s>]', 'element <span>')],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary:
            'Sekcja środkowa zawiera co najmniej jeden obraz z tekstem alternatywnym i atrybutem title (w skrypcie albo w HTML).',
          manual: 'Najedź kursorem na obraz w uruchomionej stronie i sprawdź dymek.',
          probes: [
            source(page, '<img\\b(?:\\?>|[^>])*?\\balt=', 'obraz z atrybutem alt'),
            source(page, '<img\\b(?:\\?>|[^>])*?\\btitle=', 'obraz z atrybutem title'),
          ],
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
            'Na ekranie szerszym niż 800 px układ bloków jest zgodny z ilustracją 3 (float i clear, flex albo grid); sekcja środkowa może być pusta.',
          manual: 'Porównaj podgląd z ilustracją 3 w arkuszu przy szerokim oknie.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i formatowanie pochodzi tylko z niego.',
          manual: 'Sprawdź, czy wszystkie style pochodzą z styl.css.',
          probes: stylesheet(),
        },
        {
          id: 'R.3.3',
          page: 2,
          summary: 'Odnośnik „Tu kupisz gry” otwiera stronę http://sklep.gry.pl (albo https://).',
          confirms: true,
          probes: [
            html('a[href]', {
              attribute: 'href',
              equals: 'http://sklep.gry.pl',
              text: 'Tu kupisz gry',
            }),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Co najmniej jeden formularz wysyła dane do tego samego pliku metodą POST (brak action też jest poprawny).',
          confirms: true,
          probes: [html(samePage)],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Przycisk co najmniej jednego formularza wysyła dane do skryptu (input typu submit albo button).',
          confirms: true,
          probes: [
            html(
              'form button:not([type]), form button[type="submit" i], form input[type="submit" i]',
            ),
          ],
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Kryteria muszą działać na stronie (egzaminator sprawdza w inspektorze). Sam kod CSS ocenia się tylko wtedy, gdy formatowanego elementu nie ma w HTML albo arkusz nie jest połączony, a składnia jest poprawna.',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Domyślne formatowanie wszystkich selektorów (*) to krój Garamond i biały kolor czcionki.',
          confirms: true,
          probes: [
            css(['*'], ['font-family', 'font'], ['garamond']),
            css(['*'], ['color'], ['white']),
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary:
            'Blok nagłówkowy, sekcja lewa, sekcja prawa i stopka mają tło Indigo, a sekcja środkowa czarne.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe sekcje.',
          probes: [
            css(['header'], ['background-color', 'background'], ['indigo']),
            css(['footer'], ['background-color', 'background'], ['indigo']),
            source(style, 'background(?:-color)?\\s*:\\s*(?:black|#000(?:000)?)\\b', 'czarne tło'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Pole edycyjne ma kolor czcionki Indigo.',
          confirms: true,
          probes: [css(['input'], ['color'], ['indigo'])],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary: 'Sekcje lewa, środkowa i prawa mają wysokość 600px, a stopka 150px.',
          manual: 'Sprawdź, czy wysokość 600px dotyczy trzech sekcji.',
          probes: [
            source(style, `${notProperty}height\\s*:\\s*600px`, 'wysokość 600px'),
            css(['footer'], ['height'], ['150px']),
          ],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary:
            'Na ekranie szerszym niż 800px sekcje stoją obok siebie (20%, 60%, 20%), a na węższym jedna pod drugą (np. @media all and (max-width: 800px)).',
          manual: 'Zmień szerokość okna przeglądarki i sprawdź oba układy.',
          probes: [
            source(
              style,
              '@media[^{]*\\(\\s*(?:max|min)-width\\s*:\\s*80[01]px\\s*\\)',
              'reguła @media dla 800px',
            ),
            ...['20', '60'].map((value) =>
              source(
                style,
                `(?:${notProperty}width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
                `szerokość ${value}%`,
              ),
            ),
          ],
        },
        {
          id: 'R.4.6',
          page: 2,
          summary: 'Blok nagłówkowy ma tekst wyśrodkowany.',
          confirms: true,
          probes: [css(['header'], ['text-align'], ['center'])],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary:
            'Padding bloku nagłówkowego to 2px, elementu listy 5px, a margines zewnętrzny pola edycyjnego 10px.',
          confirms: true,
          probes: [
            css(['header'], ['padding'], ['2px']),
            css(['li'], ['padding'], ['5px']),
            css(['input'], ['margin'], ['10px']),
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Sekcja środkowa ma zawsze widoczne paski przewijania (overflow: scroll).',
          manual: 'Sprawdź, czy overflow: scroll dotyczy sekcji środkowej.',
          probes: [source(style, 'overflow(?:-y)?\\s*:\\s*scroll', 'overflow: scroll')],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Styl ma tylko oznaczenie liczby punktów (ilustracja 4): tło Tomato, zaokrąglenie rogów 50% i padding 5px, np. przez klasę; identyfikator jest błędem.',
          manual: 'Sprawdź, czy styl dotyczy tylko oznaczenia punktów.',
          probes: [
            source(
              style,
              '\\.[\\w-]+\\s*\\{[^}]*background(?:-color)?\\s*:\\s*(?:tomato|#ff6347)\\b',
              'klasa z tłem Tomato',
            ),
            source(style, 'border-radius\\s*:\\s*50%', 'zaokrąglenie 50%'),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Bloki gier stoją jeden obok drugiego, z tekstem wyśrodkowanym i paddingiem 3px (klasa, selektor typu albo potomka; identyfikator jest błędem).',
          manual: 'Sprawdź w uruchomionej stronie, że bloki gier stoją obok siebie.',
          probes: [
            source(
              style,
              'display\\s*:\\s*inline-(?:block|flex)|display\\s*:\\s*(?:flex|grid)',
              'bloki obok siebie',
            ),
            source(style, `${notProperty}padding\\s*:\\s*3px\\s*[;}]`, 'padding 3px'),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt połączenia z bazą',
      note: 'R.5 sprawdza się w XAMPP 8.2.12. Gdy witryna nie uruchamia się z powodu błędów PHP, kryteria 5.1–5.5 i 5.10 egzaminator ocenia w kodzie. Kryteria 5.1–5.4 i 5.6–5.9 liczą się tylko z biblioteką MySQLi albo PDO.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary: 'Skrypt ma działające połączenie z serwerem bazy danych i wybiera bazę gry.',
          manual: 'Uruchom stronę w XAMPP i sprawdź, że dane się wczytują.',
          probes: [
            source(
              page,
              '(?:mysqli_connect|new\\s+mysqli|new\\s+PDO)\\s*\\([^)]*\\bgry\\b',
              'połączenie z bazą gry',
            ),
          ],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Ostatnią operacją na bazie jest jej zamknięcie.',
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
          page: 3,
          summary:
            'Skrypt 1 wysyła zapytanie 3, skrypt 2 zapytanie 1 albo skrypt 3 zapytanie 2 dla id z pola edycyjnego.',
          manual: 'Porównaj zapytania w skryptach z kwerendami.',
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Co najmniej jeden skrypt formularza działa tylko wtedy, gdy wypełniono pole nazwa (skrypt 4) albo id (skrypt 3).',
          manual: 'Wyślij pusty formularz i sprawdź, że nic się nie dzieje.',
          probes: [
            source(
              page,
              '(?:empty|isset)\\s*\\(\\s*\\$_(?:POST|GET|REQUEST)\\b',
              'warunek na wysłane pole',
            ),
          ],
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Skrypt pobiera dane z tablicy globalnej zgodnej z metodą formularza ($_POST, $_GET albo $_REQUEST).',
          manual: 'Sprawdź, czy tablica odpowiada metodzie formularza.',
          probes: [source(page, '\\$_(?:POST|GET|REQUEST)\\s*\\[', 'odczyt z $_POST')],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary: 'Skrypt 1 wyświetla nazwy i punkty zwrócone zapytaniem jako elementy listy.',
          manual: 'Sprawdź listę w uruchomionej stronie.',
        },
        {
          id: 'R.5.7',
          page: 3,
          summary: 'Skrypt 2 wyświetla obrazy i ich nazwy zwrócone zapytaniem.',
          manual: 'Sprawdź galerię w uruchomionej stronie.',
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Skrypt 3 wyświetla „<nazwa>, <punkty> punktów, <cena> zł” z danymi z bazy oraz opis.',
          manual: 'Wpisz id i kliknij „Pokaż opis”.',
          probes: [source(page, 'punkt[óo]w', 'tekst „punktów”')],
        },
        {
          id: 'R.5.9',
          page: 3,
          summary:
            'Skrypt 4 wstawia do bazy rekord z danymi z formularza i liczbą punktów 0 (sprawdzane w phpMyAdmin).',
          manual: 'Dodaj grę przez formularz i sprawdź ją w phpMyAdmin.',
        },
        {
          id: 'R.5.10',
          page: 3,
          summary:
            'Skrypty używają co najmniej jednej zmiennej, a wszystkie nazwy zmiennych są po polsku albo po angielsku i odzwierciedlają cel.',
          manual: 'Przejrzyj nazwy zmiennych w swoich skryptach.',
        },
      ],
    },
  ],
};
