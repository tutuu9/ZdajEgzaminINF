import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-26.06-SG (Islandia), read on 2026-12-10 from the arkusze.pl copy
 * whose SHA-256 is recorded in the catalogue (it has a text layer). Summaries are the platform's
 * own paraphrase; the original PDF is authoritative. Rows 2.1–2.7 may be met on either page; the
 * probes read islandia.php, so a row met only on obiekty.php stays with the learner.
 */
const gallery = 'islandia.php';
const place = 'obiekty.php';
const style = 'styl.css';
const queries = 'kwerendy.txt';
const { html, source, file, css } = criteriaProbes(gallery, style);

const objects = '[`"]?obiekty[`"]?';
const kinds = '[`"]?rodzaje[`"]?';
const column = (name: string) => `(?:[\`"]?\\w+[\`"]?\\.)?[\`"]?${name}[\`"]?`;
const iceland = `(?=[^;]*\\b${column('panstwo')}\\s*=\\s*['"]Islandia['"])`;
const query1 = `\\bselect\\s+${column('idObiekt')}\\s*,\\s*${column('plik')}\\s*,\\s*${column('nazwa')}\\s+from\\s+${objects}${iceland}[^;]*\\bwhere\\b`;
const query2 = `\\bselect\\b${['plik', 'nazwaCechy', 'wartoscCechy', 'opis', 'rodzaj']
  .map((name) => `(?=[^;]*\\b${name}\\b)`)
  .join('')}[^;]*\\bfrom\\b(?=[^;]*\\b${kinds})[^;]*\\b${column('idObiekt')}\\s*=\\s*['"]?46\\b`;
const query3 = `\\bselect\\s+${column('nazwa')}\\s+from\\s+${objects}${iceland}[^;]*\\b${column('idRodzaj')}\\s*=\\s*['"]?10\\b`;
const query4 = `\\bselect\\s+${column('rodzaj')}\\s*,\\s*count\\s*\\([^)]*\\)\\s*(?:as\\s+)?['"\`]Liczba obiekt[óo]w['"\`][^;]*\\bgroup\\s+by\\b`;
const image = (attribute: string) => `<img\\b(?:\\?>|[^>])*?\\b${attribute}=`;
const thumbnail = ['.miniatury', 'img.miniatury'];

export const islandiaCriteria: CatalogCriteria = {
  sha256: 'a485a7d0e4003d509fbdbf87d159a1705a3a7be3fe20ad865959065852646942',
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
          summary:
            'Tabele zaimportowano do bazy islandia, a import udokumentowano plikiem JPEG o nazwie import.',
          manual: 'Na zrzucie import.jpg widać zaimportowane tabele.',
          probes: [file('import.jpg', 'jpeg')],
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
              `\\bselect\\b[\\s\\S]*?\\bfrom\\s+(?:${objects}|${kinds})`,
              'zapytanie do tabeli obiekty albo rodzaje',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko idObiekt, plik i nazwę z tabeli obiekty dla Islandii, a zrzut pokazuje dokładnie 9 rekordów o identyfikatorach 46–54.',
          manual: 'Na zrzucie kw1 jest dokładnie 9 rekordów (46–54) i tylko trzy kolumny.',
          probes: [
            source(queries, query1, 'zapytanie 1 (idObiekt, plik, nazwa dla Islandii)'),
            file('kw1.png', 'png'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko plik, nazwę, nazwaCechy, wartoscCechy, opis i rodzaj z tabeli rodzaje (relacja przez JOIN, ON albo WHERE) dla obiektu 46, a zrzut pokazuje dokładnie 1 rekord: Strokkur.',
          manual: 'Na zrzucie kw2 jest dokładnie jeden rekord Strokkur.',
          probes: [
            source(queries, query2, 'zapytanie 2 (obiekt 46 z rodzajem)'),
            file('kw2.png', 'png'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera tylko nazwy obiektów z Islandii o idRodzaj = 10, a zrzut pokazuje dokładnie 4 rekordy: Skogafoss, Seljalandsfoss, Godafoss i Dettifoss.',
          manual: 'Na zrzucie kw3 są dokładnie 4 wodospady.',
          probes: [
            source(queries, query3, 'zapytanie 3 (idRodzaj = 10 dla Islandii)'),
            file('kw3.png', 'png'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 wybiera rodzaj i liczbę obiektów każdego rodzaju z aliasem „Liczba obiektów” (COUNT, GROUP BY, relacja), a zrzut pokazuje dokładnie 8 rekordów, np. wodospad 12, szczyt 4.',
          manual: 'Na zrzucie kw4 jest dokładnie 8 rodzajów z liczbami.',
          probes: [
            source(queries, query4, 'zapytanie 4 (COUNT z aliasem i GROUP BY)'),
            file('kw4.png', 'png'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `${PRINTED_NOTES.texts} Gdy witryna nie uruchamia się z powodu błędów PHP, egzaminator ocenia kod źródłowy. Kryteria 2.1–2.7 wystarczy spełnić na jednej stronie.`,
      rows: [
        {
          id: 'R.2.1',
          page: 2,
          summary:
            'Plik islandia.php albo obiekty.php ma deklarację <!DOCTYPE html> i język polski (np. <html lang="pl">).',
          confirms: true,
          probes: [
            source(gallery, '<!doctype\\s+html\\s*>', 'deklaracja <!DOCTYPE html>'),
            html('html[lang|="pl" i]'),
          ],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary: 'W head jest jawnie podane kodowanie polskich znaków i tytuł „Islandia”.',
          confirms: true,
          probes: [
            html(
              'head meta[charset="utf-8" i], head meta[charset="utf8" i], head meta[charset="iso-8859-2" i], head meta[http-equiv="content-type" i][content*="charset=utf-8" i]',
            ),
            html('title', { text: 'Islandia' }),
          ],
        },
        {
          id: 'R.2.3',
          page: 2,
          summary:
            'Body dzieli się na bloki semantycznymi znacznikami HTML5: header, aside, main z section w środku i footer (bloki pomocnicze są dozwolone).',
          confirms: true,
          probes: [html('header'), html('aside'), html('main section'), html('footer')],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Blok nagłówkowy ma h1 „Zwiedzaj Islandię”, boczny h3 „Do zwiedzania”, główny h2 „Galeria” albo „Opis miejsca”, a stopka akapit z numerem zdającego.',
          confirms: true,
          probes: [
            html('header h1', { text: 'Zwiedzaj Islandię' }),
            html('aside h3', { text: 'Do zwiedzania' }),
            html('main h2', { text: 'Galeria' }),
            html('footer p'),
          ],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Blok boczny zawiera jedną listę punktowaną (ul, li) z dwoma elementami „Wodospady:” i „Siedliska zwierząt:”.',
          confirms: true,
          probes: [
            html('aside ul', { minCount: 1, maxCount: 1 }),
            html('aside ul > li', { text: 'Wodospady:' }),
            html('aside ul > li', { text: 'Siedliska zwierząt:' }),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Co najmniej jeden element tej listy zawiera zagnieżdżoną listę numerowaną (ol wewnątrz li, w skrypcie albo w HTML).',
          confirms: true,
          probes: [html('aside ul > li > ol')],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Blok główny albo sekcja zawiera co najmniej jeden obraz z tekstem alternatywnym (w skrypcie albo w HTML).',
          manual: 'Sprawdź w uruchomionej stronie, że obrazy mają tekst alternatywny.',
          probes: [source(gallery, image('alt'), 'obraz z atrybutem alt')],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Na stronie obiekty.php blok główny albo sekcja zawiera h2, h3 i co najmniej jeden akapit (w skrypcie albo w HTML).',
          manual: 'Otwórz obiekty.php z parametrem i sprawdź nagłówki i akapity w bloku głównym.',
          probes: [
            source(place, '<main[\\s>][\\s\\S]*?<h2[\\s>]', 'nagłówek h2 w bloku głównym'),
            source(place, '<main[\\s>][\\s\\S]*?<h3[\\s>]', 'nagłówek h3 w bloku głównym'),
            source(place, '<main[\\s>][\\s\\S]*?<p[\\s>]', 'akapit w bloku głównym'),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary: 'Stopka zawiera linię poziomą (hr albo obramowanie w CSS).',
          confirms: true,
          probes: [html('footer hr')],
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
            'Układ bloków w przeglądarce jest zgodny z ilustracją 4 (float i clear, flex, grid albo position); żaden blok nie zachodzi na inny.',
          manual: 'Porównaj podgląd z ilustracją 4 w arkuszu i sprawdź bloki w inspektorze.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i formatowanie pochodzi tylko z niego.',
          manual: 'Sprawdź, czy wszystkie style pochodzą z styl.css.',
          probes: [
            html('link[rel="stylesheet" i]', { attribute: 'href', equals: style }),
            file(style),
            html('style, [style]', { minCount: 0, maxCount: 0 }),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary: 'Odnośnik w bloku nagłówkowym prowadzi do strony islandia.php.',
          confirms: true,
          probes: [html('header a[href]', { attribute: 'href', equals: gallery })],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Na stronie islandia.php co najmniej jeden odnośnik otwiera obiekty.php i wysyła metodą GET jeden parametr.',
          manual: 'Kliknij obraz w galerii i sprawdź adres otwartej strony.',
          probes: [source(gallery, 'obiekty\\.php\\?[\\w-]+=', 'odnośnik obiekty.php?…=')],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Co najmniej jeden obraz na stronie islandia.php ma klasę miniatury i atrybut title.',
          manual: 'Najedź kursorem na obraz i sprawdź dymek oraz klasę w inspektorze.',
          probes: [
            source(
              gallery,
              image('class') + '[\'"]?[^>]*?\\bminiatury\\b',
              'obraz z klasą miniatury',
            ),
            source(gallery, image('title'), 'obraz z atrybutem title'),
          ],
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: 'Kryteria muszą działać na stronie (egzaminator sprawdza w inspektorze). Sam kod CSS ocenia się tylko wtedy, gdy formatowanego elementu nie ma w HTML, a składnia jest poprawna.',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Domyślne formatowanie wszystkich selektorów (*) to krój „Comic Sans MS” jako pierwszy i sans-serif jako ostatni.',
          confirms: true,
          probes: [
            source(
              style,
              '(?:^|[},]\\s*)\\*\\s*\\{[^}]*?\\bfont(?:-family\\s*:|\\s*:[^;}]*?)\\s*[\'"]?comic sans ms[\'"]?\\s*,[^;}]*?\\bsans-serif\\s*(?:!important\\s*)?[;}]',
              'font-family: "Comic Sans MS", …, sans-serif dla *',
            ),
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Blok nagłówkowy i boczny mają tło PaleTurquoise.',
          confirms: true,
          probes: [
            css(['header'], ['background-color', 'background'], ['paleturquoise']),
            css(['aside'], ['background-color', 'background'], ['paleturquoise']),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary:
            'Szerokość bloku nagłówkowego i głównego to 70%, a bocznego 25% (width, grid-template-columns albo flex); wysokość nagłówkowego 100px, bocznego 700px, sekcji 400px.',
          manual: 'Sprawdź w inspektorze, że szerokości 70% i 25% dotyczą właściwych bloków.',
          probes: [
            ...['70', '25'].map((value) =>
              source(
                style,
                `(?:(?<![-\\w])width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
                `szerokość ${value}%`,
              ),
            ),
            css(['header'], ['height'], ['100px']),
            css(['aside'], ['height'], ['700px']),
            css(['section', 'main section', 'main > section'], ['height'], ['400px']),
          ],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary:
            'Padding bloku nagłówkowego to 2%, a stopka ma tylko padding-top 10px; sekcja ma margines górny i dolny 10px, a pozostałe 50px.',
          manual: 'Sprawdź, czy stopka nie ma innych marginesów wewnętrznych niż górny.',
          probes: [
            css(['header'], ['padding'], ['2%']),
            css(['footer'], ['padding-top'], ['10px']),
            css(['section', 'main section', 'main > section'], ['margin'], ['10px', '50px']),
          ],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary: 'Blok nagłówkowy i główny mają tekst wyśrodkowany.',
          confirms: true,
          probes: [
            css(['header'], ['text-align'], ['center']),
            css(['main'], ['text-align'], ['center']),
          ],
        },
        {
          id: 'R.4.6',
          page: 2,
          summary:
            'Sekcja ma obramowanie 1px dashed DimGray i paski przewijania tylko w razie potrzeby (overflow: auto).',
          confirms: true,
          probes: [
            css(
              ['section', 'main section', 'main > section'],
              ['border'],
              ['1px', 'dashed', 'dimgray'],
            ),
            css(['section', 'main section', 'main > section'], ['overflow'], ['auto']),
          ],
        },
        {
          id: 'R.4.7',
          page: 3,
          summary: 'Blok nagłówkowy i boczny mają zaokrąglenie rogów 20px.',
          confirms: true,
          probes: [
            css(['header'], ['border-radius'], ['20px']),
            css(['aside'], ['border-radius'], ['20px']),
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Blok boczny ma wysokość linii (interlinię) 2.',
          confirms: true,
          probes: [css(['aside'], ['line-height'], ['2'])],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Klasa miniatury ma wysokość 200px, padding 10px, przezroczystość 0.8 i tranzycję trwającą 1s.',
          confirms: true,
          probes: [
            css(thumbnail, ['height'], ['200px']),
            css(thumbnail, ['padding'], ['10px']),
            css(thumbnail, ['opacity'], ['0.8']),
            css(thumbnail, ['transition', 'transition-duration'], ['1s']),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Gdy kursor znajdzie się na elemencie z klasą miniatury, jego przezroczystość zmienia się na 1.',
          confirms: true,
          probes: [
            css(
              thumbnail.map((selector) => `${selector}:hover`),
              ['opacity'],
              ['1'],
            ),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypty',
      note: 'R.5 sprawdza się w XAMPP 8.2.12. Kryteria 5.1–5.3 i 5.5 egzaminator ocenia w kodzie źródłowym; liczą się tylko biblioteki MySQLi i PDO. W kryteriach 5.4, 5.6 i 5.7 skrypt z błędem się pomija, a zapytanie musi zwrócić co najmniej jeden rekord.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt łączy się z serwerem bazy danych, wybiera bazę islandia, a ostatnią operacją na bazie jest jej zamknięcie (wystarczy na jednej stronie).',
          manual: 'Sprawdź, czy zamknięcie stoi po ostatnim zapytaniu.',
          probes: [
            source(
              gallery,
              '(?:mysqli_connect|new\\s+mysqli|new\\s+PDO)\\s*\\([^)]*\\bislandia\\b',
              'połączenie z bazą islandia',
            ),
            source(
              gallery,
              'mysqli_close\\s*\\(|->\\s*close\\s*\\(|\\$\\w+\\s*=\\s*null\\s*;',
              'zamknięcie połączenia',
            ),
          ],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary:
            'Skrypty używają co najmniej jednej zmiennej, a nazwy są po polsku albo po angielsku i odzwierciedlają cel.',
          manual: 'Przejrzyj nazwy zmiennych w swoich skryptach.',
        },
        {
          id: 'R.5.3',
          page: 3,
          summary:
            'Co najmniej jeden skrypt wysyła właściwe zapytanie: skrypt 1 zapytanie 3, skrypt 2 zapytanie 3 z idRodzaj = 14, skrypt 3 zapytanie 1 albo skrypt 4 zapytanie 2 z id z tablicy $_GET.',
          manual: 'Porównaj zapytania w skryptach z kwerendami.',
          probes: [
            source(gallery, `\\b${column('idRodzaj')}\\s*=\\s*['"]?14\\b`, 'idRodzaj = 14'),
            source(place, '\\$_GET\\s*\\[', 'odczyt id z $_GET'),
          ],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary: 'Skrypt 1 albo skrypt 2 wyświetla wszystkie zwrócone nazwy jako elementy listy.',
          manual: 'Sprawdź listy w bloku bocznym uruchomionej strony.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Skrypt 3 dla każdego zwróconego wiersza wstawia idObiekt jako wartość parametru przesyłanego metodą GET.',
          manual: 'Sprawdź, że wartość parametru pochodzi z pola idObiekt.',
          probes: [source(gallery, 'obiekty\\.php\\?[\\w-]+=', 'odnośnik obiekty.php?…=')],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary:
            'Skrypt 3 dla każdego zwróconego wiersza wyświetla obraz, którego źródłem jest pole plik.',
          manual: 'Sprawdź galerię w uruchomionej stronie.',
        },
        {
          id: 'R.5.7',
          page: 3,
          summary: 'Skrypt 4 wyświetla obraz i dane obiektu, którego id przesłano metodą GET.',
          manual: 'Kliknij obraz w galerii i sprawdź stronę obiekty.php.',
        },
      ],
    },
  ],
};
