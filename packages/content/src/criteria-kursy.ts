import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-25.01-SG (Kursy komputerowe), read on 2026-12-09 from the scanned
 * archive copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own
 * paraphrase; the original PDF is authoritative. Probes run in the learner's browser and only
 * confirm. Where the criteria accept either page, probes read index.html or raty.html, so a row
 * met only on the other page stays with the learner.
 */
const style = 'style.css';
const queries = 'kwerendy.txt';
const home = criteriaProbes('index.html', style);
const rates = criteriaProbes('raty.html', style);
const { source, file, css } = home;

const account = '[`\'"]?marek[`\'"]?\\s*@\\s*[`\'"]?localhost[`\'"]?';
const query1 =
  '\\bselect\\b[^;]*\\bkolor\\b[^;]*\\bmaterial\\b[^;]*\\bfrom\\s+[`"]?produkt\\b[^;]*(?:\\bwysokosc_buta[`"]?\\s*>\\s*10\\b|\\b10\\s*<\\s*[`"]?wysokosc_buta\\b)';
const query2 =
  '\\bselect\\b(?=[^;]*\\bnazwa\\b)(?=[^;]*\\bcena\\b)(?=[^;]*\\bnazwa_kat\\b)(?=[^;]*\\bbuty\\b)(?=[^;]*\\bkategorie\\b)[^;]*\\bid_kat\\b';
const query3 = `\\bcreate\\s+user\\s+${account}\\s+identified\\s+by\\s+['"]M@reK['"]`;
const query4 = `\\bgrant\\s+(?=[^;]*\\bselect\\b)(?=[^;]*\\bupdate\\b)[^;]*\\bon\\s+[\`"]?obuwie[\`"]?\\.[\`"]?produkt[\`"]?\\s+to\\s+${account}`;
const menuLinks = ['nav a', 'nav ul li a', 'nav li a', '#menu a', '.menu a'];

export const kursyCriteria: CatalogCriteria = {
  sha256: 'b887346c4009e07a7c8f6545bc792c49d308b9e36a885b8b04735a5d680d3a13',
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
            'Tabele zaimportowano do bazy obuwie, a import udokumentowano plikiem JPEG o nazwie import.',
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
              `\\bselect\\b[\\s\\S]*?\\bfrom\\s+[\`"]?(?:produkt|buty|kategorie)\\b|\\bcreate\\s+user\\s+${account}|\\bgrant\\b[^;]*\\bto\\s+${account}`,
              'zapytanie do tabel bazy obuwie albo dla konta Marek',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko kolor i materiał produktów o wysokości buta większej niż 10, a zrzut pokazuje dokładnie 2 wiersze: brązowy i szary.',
          manual: 'Na zrzucie kw1 są dokładnie dwa wiersze.',
          probes: [source(queries, query1, 'zapytanie 1 (wysokosc_buta > 10)'), file('kw1.png')],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 wybiera tylko nazwę i cenę buta oraz nazwę kategorii (JOIN z USING albo ON, lub złączenie w WHERE), a zrzut pokazuje dokładnie 4 rekordy: Półbuty, Trzewiki, Trampki, Obuwie sportowe.',
          manual: 'Na zrzucie kw2 są dokładnie cztery rekordy.',
          probes: [
            source(queries, query2, 'zapytanie 2 (złączenie buty i kategorie)'),
            file('kw2.png'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 tworzy konto Marek na localhost z hasłem M@reK, a zrzut pokazuje komunikat o powodzeniu (dopuszczalny jest błąd o niewybranej bazie).',
          manual: 'Na zrzucie kw3 widać komunikat po wykonaniu zapytania.',
          probes: [source(queries, query3, 'zapytanie 3 (CREATE USER z hasłem)'), file('kw3.png')],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 nadaje kontu Marek tylko prawa SELECT i UPDATE do tabeli produkt w bazie obuwie, a zrzut pokazuje komunikat o powodzeniu.',
          manual: 'Na zrzucie kw4 widać komunikat o poprawnym wykonaniu.',
          probes: [
            source(queries, query4, 'zapytanie 4 (GRANT SELECT, UPDATE ON obuwie.produkt)'),
            file('kw4.png'),
          ],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `${PRINTED_NOTES.texts} W R.2.3–R.2.6 wystarczy, że wymaganie spełnia jedna ze stron.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary:
            'Grafika baner.png ma 1000 × 100 px i jest wykadrowana tak, że po lewej nie widać cyfry 8, a po prawej widać tylko klawisze Insert i Delete.',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”; kadr porównaj z arkuszem.',
        },
        {
          id: 'R.2.2',
          page: 1,
          summary:
            'Na grafice jest napis „Kursy komputerowe” białą, pochyloną czcionką bezszeryfową.',
          manual: 'Porównaj napis na banerze z arkuszem.',
        },
        {
          id: 'R.2.3',
          page: 2,
          summary:
            'Witrynę zapisano w plikach index.html i raty.html; strona ma deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">), jawnie zapisane kodowanie polskich znaków, tytuł „Kursy komputerowe” oraz sekcje head i body.',
          confirms: true,
          probes: [
            ...home.document(),
            file('raty.html'),
            home.html('title', { text: 'Kursy komputerowe' }),
          ],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona ma blok nagłówkowy, menu, główny i stopkę zapisane semantycznymi znacznikami HTML5, co najmniej header i footer (div lub section są dozwolone dodatkowo).',
          manual: 'Porównaj bloki z ilustracją w arkuszu.',
          probes: [home.html('header'), home.html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Blok główny ma co najmniej jeden nagłówek h3: „Kursy komputerowe - programowanie” albo „Adres do korespondencji” (strona główna) albo „Oblicz miesięczną ratę” (raty), a stopka akapit z numerem zdającego.',
          manual: 'Sprawdź, że nagłówek stoi w bloku głównym, a numer w stopce.',
          probes: [
            home.html('h3', { text: 'Kursy komputerowe - programowanie' }),
            home.html('footer p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Blok nagłówkowy zawiera obraz baner.png z tekstem alternatywnym „kursy komputerowe”.',
          confirms: true,
          probes: [
            home.html('header img[alt="kursy komputerowe" i]', {
              attribute: 'src',
              equals: 'baner.png',
            }),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Blok główny strony głównej zawiera tabelę o 3 kolumnach i 3 wierszach; pierwszy wiersz ma komórki nagłówkowe (table, tr, td, th).',
          manual: 'Sprawdź, że tabela stoi w bloku głównym.',
          probes: [
            home.html('table tr', { minCount: 3, maxCount: 3 }),
            home.html('table tr:first-child > th', { minCount: 3, maxCount: 3 }),
          ],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Blok główny strony głównej zawiera jedną listę punktowaną z trzema elementami (ul, li).',
          manual: 'Sprawdź, że lista stoi w bloku głównym i ma trzy elementy.',
          probes: [home.html('ul', { minCount: 1, maxCount: 1 })],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Blok główny strony z ratami zawiera dwa pola wyboru (checkbox), pole edycyjne i przycisk; z co najmniej jednym polem jest powiązana etykieta <label>.',
          manual: 'Sprawdź, że kontrolki stoją w bloku głównym.',
          probes: [
            rates.html('input[type="checkbox" i]', { minCount: 2, maxCount: 2 }),
            rates.html('input[type="number" i], input[type="text" i], input:not([type])', {
              minCount: 1,
            }),
            rates.html('button, input[type="button" i], input[type="submit" i]'),
            rates.html('label'),
          ],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary:
            'Blok główny strony z ratami zawiera jedną listę rozwijaną z 3 elementami (select, option).',
          manual: 'Sprawdź, że lista stoi w bloku głównym.',
          probes: [
            rates.html('select', { minCount: 1, maxCount: 1 }),
            rates.html('select option', { minCount: 3, maxCount: 3 }),
          ],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'W R.3.1–R.3.3 i R.3.6 wystarczy, że wymaganie spełnia jedna ze stron.',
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
            'Odnośnik „Strona główna” otwiera index.html, „Koszt rat” raty.html, a „Nasz partner” https://moje-szkolenia.pl/.',
          confirms: true,
          probes: [
            home.html('a[href]', {
              attribute: 'href',
              equals: 'index.html',
              text: 'Strona główna',
            }),
            home.html('a[href]', { attribute: 'href', equals: 'raty.html', text: 'Koszt rat' }),
            home.html('a[href]', {
              attribute: 'href',
              equals: 'https://moje-szkolenia.pl/',
              text: 'Nasz partner',
            }),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Na stronie jest odnośnik pocztowy „skontaktuj się” do adresu kursy@komputerowe.pl.',
          confirms: true,
          probes: [
            home.html('a[href]', {
              attribute: 'href',
              equals: 'mailto:kursy@komputerowe.pl',
              text: 'skontaktuj się',
            }),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Na stronie z ratami pole edycyjne ma typ number, a przycisk uruchamia funkcję skryptu (np. onclick, addEventListener("click", …) albo element.onclick).',
          manual: 'Kliknij przycisk w podglądzie.',
          probes: [
            rates.html('input[type="number" i]'),
            rates.script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Na stronie z ratami klasa kontrolki jest przypisana do co najmniej jednej kontrolki.',
          confirms: true,
          probes: [
            rates.html('input.kontrolki, select.kontrolki, button.kontrolki, textarea.kontrolki'),
          ],
        },
        {
          id: 'R.3.6',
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
      note: 'Gdy R.3.6 nie jest spełnione, egzaminator ocenia R.4 w samym pliku CSS. Składnia musi być zgodna ze specyfikacją CSS. R.4.2, R.4.4 i R.4.5 liczą się tylko przy selektorze znacznika (nie klasy ani innym).',
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Domyślne formatowanie wszystkich elementów (selektor *) ustawia krój Helvetica.',
          confirms: true,
          probes: [css(['*'], ['font-family', 'font'], ['helvetica'])],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Selektor body ma tło #EAEAEA, a bloki menu i stopki tło #625B5B.',
          manual: 'Sprawdź, czy tło #625B5B dotyczy menu i stopki.',
          probes: [
            css(['body'], ['background-color', 'background'], ['#eaeaea']),
            source(style, 'background(?:-color)?\\s*:\\s*#625b5b\\b', 'tło #625B5B'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Bloki menu i stopki mają biały kolor czcionki.',
          manual: 'Sprawdź, czy kolor dotyczy menu i stopki.',
          probes: [
            source(style, `${notProperty}color\\s*:\\s*(?:white|#fff(?:fff)?)\\b`, 'kolor biały'),
          ],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary: 'Selektor img ma szerokość 100%, a selektor table 60%.',
          confirms: true,
          probes: [css(['img'], ['width'], ['100%']), css(['table'], ['width'], ['60%'])],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary: 'Selektor ul ma punktor circle.',
          confirms: true,
          probes: [css(['ul'], ['list-style-type', 'list-style'], ['circle'])],
        },
        {
          id: 'R.4.6',
          page: 2,
          summary:
            'Bloki menu i stopki mają padding 20px, a lista punktowana i tabela lewy margines 40px.',
          manual: 'Sprawdź, czy marginesy trafiają we właściwe elementy.',
          probes: [
            source(style, 'padding\\s*:\\s*20px\\s*[;}]', 'padding 20px'),
            source(style, 'margin-left\\s*:\\s*40px', 'lewy margines 40px'),
          ],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary:
            'Bloki menu, stopki i tabela mają tekst wyśrodkowany, a tabela obramowanie 1px dashed #625B5B.',
          manual: 'Sprawdź, czy wyrównanie dotyczy menu, stopki i tabeli.',
          probes: [
            source(style, 'text-align\\s*:\\s*center', 'wyśrodkowanie'),
            css(['table'], ['border'], ['1px', 'dashed', '#625b5b']),
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Klasa kontrolki ma margines zewnętrzny 5px.',
          confirms: true,
          probes: [css(['.kontrolki'], ['margin'], ['5px'])],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Tylko odnośniki w bloku menu mają pogrubioną czcionkę, tło #EAEAEA, kolor #625B5B, padding 10px, margines 50px i zaokrąglenie rogów 20px.',
          confirms: true,
          probes: [
            css(menuLinks, ['font-weight', 'font'], ['bold']),
            css(menuLinks, ['background-color', 'background'], ['#eaeaea']),
            css(menuLinks, ['color'], ['#625b5b']),
            css(menuLinks, ['padding'], ['10px']),
            css(menuLinks, ['margin'], ['50px']),
            css(menuLinks, ['border-radius'], ['20px']),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Po najechaniu kursorem na odnośnik w menu jego tło zmienia się na #625B5B, kolor na #EAEAEA i pojawia się obramowanie 1px solid #EAEAEA.',
          confirms: true,
          probes: [
            css(
              menuLinks.map((selector) => `${selector}:hover`),
              ['background-color', 'background'],
              ['#625b5b'],
            ),
            css(
              menuLinks.map((selector) => `${selector}:hover`),
              ['color'],
              ['#eaeaea'],
            ),
            css(
              menuLinks.map((selector) => `${selector}:hover`),
              ['border'],
              ['1px', 'solid', '#eaeaea'],
            ),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Kryteria 5.1–5.4 i 5.8 egzaminator sprawdza w kodzie źródłowym. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w JavaScript i zawiera co najmniej jedną poprawną instrukcję wynikającą z zadania.',
          manual: 'Sprawdź, czy konsola przeglądarki nie pokazuje błędów.',
          probes: [rates.html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary:
            'Skrypt pobiera dane z co najmniej jednej kontrolki, np. document.getElementById z jej id.',
          manual: 'Sprawdź, czy odczyt dotyczy kontrolek formularza.',
          probes: [
            rates.script(
              '\\b(?:getElementById|querySelector(?:All)?|getElementsBy(?:ClassName|TagName|Name))\\s*\\(',
              'wyszukanie kontrolki (getElementById lub querySelector)',
            ),
          ],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary:
            'Skrypt sumuje koszt zaznaczonych kursów (np. sprawdzając checked): React.js 5000, JavaScript 3000.',
          manual: 'Zaznacz w podglądzie różne zestawy kursów i porównaj sumy.',
          probes: [
            rates.script('\\.checked\\b', 'własność checked'),
            rates.script('^(?=[\\s\\S]*\\b5000\\b)[\\s\\S]*\\b3000\\b', 'ceny 5000 i 3000'),
          ],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Skrypt pobiera liczbę rat z pola edycyjnego i oblicza koszt jednej raty, dzieląc koszt kursów przez liczbę rat.',
          manual: 'Sprawdź obliczenie raty dla dwóch różnych liczb rat.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Pod przyciskiem pojawia się wynik, którego fragment o mieście zawiera nazwę wybraną z listy rozwijanej.',
          manual: 'Sprawdź wynik dla dwóch różnych miast.',
        },
        {
          id: 'R.5.6',
          page: 3,
          summary: 'Pod przyciskiem pojawia się koszt całkowity obliczony w skrypcie.',
          manual: 'Sprawdź koszt całkowity w podglądzie.',
        },
        {
          id: 'R.5.7',
          page: 3,
          summary: 'Pod przyciskiem pojawia się liczba rat i koszt jednej raty.',
          manual: 'Sprawdź wynik dla dwóch różnych liczb rat.',
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Skrypt używa co najmniej jednej zmiennej lub funkcji, a wszystkie nazwy są po polsku albo po angielsku i odzwierciedlają cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
