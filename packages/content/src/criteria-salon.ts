import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-05-24.01-SG (Salon kosmetyczny), read on 2026-12-09 from the
 * scanned archive copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's
 * own paraphrase; the original PDF is authoritative. Probes run in the learner's browser and
 * only confirm. Every R.2 row also requires tags closed as HTML5 allows, which the probes do not
 * judge, so no R.2 row is confirmed automatically.
 */
const style = 'styl7.css';
const queries = 'kwerendy.txt';
const index = criteriaProbes('index.html', style);
const face = criteriaProbes('twarz.html', style);
const { source, file, css } = index;

const table = '[`"]?uslugi[`"]?';
const query1 = `\\bselect\\b[^;]*\\bnazwa\\b[^;]*\\bfrom\\s+(?:[\`"]?salon[\`"]?\\.)?${table}[^;]*\\bwhere\\b[^;]*(?:\\bcena[\`"]?\\s*>=\\s*50\\b|\\b50\\s*<=\\s*[\`"]?cena\\b)`;
const query2 = `\\bselect\\b(?=[^;]*\\bavg\\s*\\(\\s*[\`"]?cena)(?=[^;]*\\bcount\\s*\\()[^;]*\\bfrom\\s+(?:[\`"]?salon[\`"]?\\.)?${table}[^;]*\\brodzaj[\`"]?\\s*=\\s*['"]?1\\b`;
const account = '[`\'"]?kosmetyczka[`\'"]?\\s*@\\s*[`\'"]?localhost[`\'"]?';
const query3 = `\\bcreate\\s+user\\s+${account}\\s+identified\\s+by\\s+['"]Kosmet34['"]`;
const query4 = `\\bgrant\\s+(?=[^;]*\\bselect\\b)(?=[^;]*\\bupdate\\b)[^;]*\\bon\\s+(?:[\`"]?salon[\`"]?\\.)?${table}\\s+to\\s+${account}`;
const prices = '^(?=[\\s\\S]*\\b45\\b)(?=[\\s\\S]*\\b30\\b)(?=[\\s\\S]*\\b20\\b)[\\s\\S]*\\b50\\b';
const columns = (value: string) =>
  source(
    style,
    `(?:${notProperty}width|grid-template-columns|flex(?:-basis)?)\\s*:[^;}]*?\\b${value}%`,
    `szerokość ${value}%`,
  );

export const salonCriteria: CatalogCriteria = {
  sha256: 'c2d6c715383a3e355a0f11f23e9888df54f91d1b93ddaea1c4c33f15ee3e386b',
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
            'Tabele zaimportowano do bazy salon, a import udokumentowano plikiem PNG o nazwie import.',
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
              `\\bselect\\b[\\s\\S]*?\\bfrom\\s+(?:[\`"]?salon[\`"]?\\.)?${table}|\\bcreate\\s+user\\s+${account}|\\bgrant\\b[^;]*\\bto\\s+${account}`,
              'zapytanie do tabeli uslugi albo dla użytkownika kosmetyczka',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wybiera tylko pola nazwa i cena z tabeli uslugi dla usług w cenie co najmniej 50 zł, a zrzut pokazuje tylko: Farbowanie 50, Ustalenie diety 70, Paznokcie 90.',
          manual: 'Na zrzucie kw1 są dokładnie trzy wymienione usługi.',
          probes: [
            source(queries, query1, 'zapytanie 1 (nazwa i cena, cena >= 50)'),
            file('kw1.jpg'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 liczy tylko dla usług kosmetycznych (rodzaj = 1) średnią cenę i liczbę usług, a zrzut pokazuje liczby 36 i 5.',
          manual: 'Na zrzucie kw2 widać 36 i 5.',
          probes: [
            source(queries, query2, 'zapytanie 2 (AVG i COUNT dla rodzaj = 1)'),
            file('kw2.jpg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 tworzy użytkownika kosmetyczka na localhost z hasłem Kosmet34, a zrzut pokazuje komunikat o powodzeniu i zapytanie z jawnie podanym hasłem.',
          manual: 'Na zrzucie kw3 widać komunikat o powodzeniu i hasło w zapytaniu.',
          probes: [source(queries, query3, 'zapytanie 3 (CREATE USER z hasłem)'), file('kw3.jpg')],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 nadaje użytkownikowi kosmetyczka prawa SELECT i UPDATE do tabeli uslugi bazy salon, a zrzut pokazuje komunikat o poprawnym wykonaniu.',
          manual: 'Na zrzucie kw4 widać komunikat o poprawnym wykonaniu.',
          probes: [source(queries, query4, 'zapytanie 4 (GRANT SELECT, UPDATE)'), file('kw4.jpg')],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'zawartość witryny internetowej',
      note: `Kryteria R.2 są spełnione tylko wtedy, gdy znaczniki zamknięto zgodnie ze składnią HTML5 — egzaminator sprawdza to w kodzie. ${PRINTED_NOTES.texts} W R.2.2–R.2.7 wystarczy, że wymaganie spełnia jedna ze stron.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary:
            'Co najmniej jedną grafikę przeskalowano z zachowaniem proporcji: obraz1.jpg do szerokości 240 px (wysokość 300 px ± 5 px) albo obraz2.jpg do szerokości 700 px (wysokość 296 px ± 5 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza” w zakładce Projekt.',
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Witrynę zapisano w plikach index.html i twarz.html; strona ma deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">) i jawnie zapisane kodowanie polskich znaków.',
          manual: 'Sprawdź też, czy wszystkie znaczniki są poprawnie zamknięte.',
          probes: [...index.document(), file('twarz.html')],
        },
        {
          id: 'R.2.3',
          page: 2,
          summary: 'Tytuł strony to „Salon kosmetyczny”.',
          manual: 'Sprawdź też, czy wszystkie znaczniki są poprawnie zamknięte.',
          probes: [index.html('title', { text: 'Salon kosmetyczny' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona jest podzielona na bloki: dwa lewe, dwa prawe i stopkę; użyto znaczników sekcji.',
          manual: 'Porównaj bloki z obrazem w arkuszu.',
          probes: [index.html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Pierwszy blok lewy ma nagłówek h2 „Nasza oferta”, pierwszy prawy h1 „Usługi kosmetyczne”, a drugi prawy h3 „Telefon: 111 222 333” albo „Kalkulator ceny wizyty” i co najmniej jeden akapit.',
          manual: 'Sprawdź, że nagłówki i akapit stoją we właściwych blokach.',
          probes: [
            index.html('h2', { text: 'Nasza oferta' }),
            index.html('h1', { text: 'Usługi kosmetyczne' }),
            index.html('h3', { text: 'Telefon: 111 222 333' }),
            index.html('p'),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Jest jedna trzyelementowa lista numerowana, której pierwszy element zawiera dwuelementową listę punktowaną (ol, ul, li; podlista ul wewnątrz pierwszego li).',
          manual: 'Sprawdź też, czy wszystkie znaczniki są poprawnie zamknięte.',
          probes: [
            index.html('ol', { maxCount: 1 }),
            index.html('ol > li', { minCount: 3, maxCount: 3 }),
            index.html('ol > li:first-child > ul > li', { minCount: 2, maxCount: 2 }),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'Jest co najmniej jedna grafika: obraz1.jpg z tekstem alternatywnym „Personel” w drugim bloku lewym albo obraz2.jpg z tekstem „Zrelaksuj się” w drugim bloku prawym.',
          manual: 'Sprawdź, że obraz stoi we właściwym bloku.',
          probes: [
            index.html(
              'img[src="obraz1.jpg" i][alt="Personel" i], img[src="obraz2.jpg" i][alt="Zrelaksuj się" i]',
            ),
          ],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Strona twarz.html ma cztery pola wyboru (checkbox) z opisami Peeling, Maska, Masaż twarzy, Makijaż i jeden przycisk „Oblicz cenę”.',
          manual: 'Sprawdź opisy pól wyboru i znaczniki w kodzie.',
          probes: [
            face.html('input[type="checkbox" i]', { minCount: 4, maxCount: 4 }),
            face.html('button, input[type="button" i], input[type="submit" i]', {
              minCount: 1,
              maxCount: 1,
            }),
            face.html('button', { text: 'Oblicz cenę' }),
          ],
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
            'Na co najmniej jednej stronie układ bloków w przeglądarce jest zgodny z obrazem 2 w arkuszu (float i clear, flex, grid albo position).',
          manual: 'Porównaj podgląd z obrazem 2 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary: 'Odnośnik „Oczyszczanie twarzy” otwiera stronę twarz.html.',
          confirms: true,
          probes: [
            index.html('a[href]', {
              attribute: 'href',
              equals: 'twarz.html',
              text: 'Oczyszczanie twarzy',
            }),
            file('twarz.html'),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary: 'Odnośnik „Strona główna” otwiera stronę index.html.',
          confirms: true,
          probes: [
            index.html('a[href]', {
              attribute: 'href',
              equals: 'index.html',
              text: 'Strona główna',
            }),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Przycisk uruchamia funkcję skryptu (np. atrybut onclick, addEventListener("click", …) albo element.onclick).',
          manual: 'Kliknij przycisk w podglądzie.',
          probes: [
            face.script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl7.css i formatowanie pochodzi tylko z niego. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl7.css trafia w swój blok.',
          probes: index.stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: `${PRINTED_NOTES.css} R.4.6, R.4.7 i R.4.9 liczą się tylko przy selektorze elementu (nie klasy ani innym).`,
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary: 'Domyślne formatowanie wszystkich elementów (selektor *) ustawia krój Cambria.',
          confirms: true,
          probes: [css(['*'], ['font-family', 'font'], ['cambria'])],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Oba bloki lewe mają tło #E1BEE7, a pierwszy blok prawy i stopka tło #9C64A6.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            source(style, 'background(?:-color)?\\s*:\\s*#e1bee7\\b', 'tło #E1BEE7'),
            source(style, 'background(?:-color)?\\s*:\\s*#9c64a6\\b', 'tło #9C64A6'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary:
            'Pierwszy blok prawy i stopka mają biały kolor czcionki, a drugi blok prawy kolor Indigo.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            source(style, `${notProperty}color\\s*:\\s*(?:white|#fff(?:fff)?)\\b`, 'kolor biały'),
            source(style, `${notProperty}color\\s*:\\s*indigo\\b`, 'kolor Indigo'),
          ],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary:
            'Oba bloki lewe mają szerokość 25%, a oba prawe 75% (width, grid-template-columns lub flex).',
          manual: 'Szerokości bloków porównaj w kodzie i podglądzie.',
          probes: [columns('25'), columns('75')],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary:
            'Wysokości bloków: pierwszy lewy 400px, drugi lewy 330px, pierwszy prawy 150px, drugi prawy 580px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: ['400px', '330px', '150px', '580px'].map((value) =>
            source(style, `${notProperty}height\\s*:\\s*${value}`, `wysokość ${value}`),
          ),
        },
        {
          id: 'R.4.6',
          page: 2,
          summary:
            'Stopka ma padding 10px, selektor img padding 4px, odnośnik do strony głównej padding 25px, a selektor img margines 15px.',
          manual: 'Sprawdź, czy marginesy trafiają we właściwe elementy.',
          probes: [
            source(style, 'padding\\s*:\\s*10px\\s*[;}]', 'padding 10px'),
            css(['img'], ['padding'], ['4px']),
            source(style, 'padding\\s*:\\s*25px\\s*[;}]', 'padding 25px'),
            css(['img'], ['margin'], ['15px']),
          ],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary: 'Oba bloki prawe i selektor h2 mają tekst wyrównany do środka.',
          manual: 'Sprawdź, czy wyrównanie dotyczy obu bloków prawych.',
          probes: [css(['h2'], ['text-align'], ['center'])],
        },
        {
          id: 'R.4.8',
          page: 2,
          summary:
            'Oba bloki prawe mają rozmiar czcionki 170%, a pierwszy prawy odstępy między literami 5px.',
          manual: 'Sprawdź, czy rozmiar i odstępy trafiają we właściwe bloki.',
          probes: [
            source(style, 'font-size\\s*:\\s*170%', 'rozmiar 170%'),
            source(style, 'letter-spacing\\s*:\\s*5px', 'odstęp liter 5px'),
          ],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Selektor ul ma punktor w kształcie okręgu (list-style lub list-style-type: circle).',
          confirms: true,
          probes: [css(['ul'], ['list-style-type', 'list-style'], ['circle'])],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Po najechaniu kursorem na obraz ma on padding 3px i obramowanie 1px dashed Indigo.',
          confirms: true,
          probes: [
            css(['img:hover'], ['padding'], ['3px']),
            css(['img:hover'], ['border'], ['1px', 'dashed', 'indigo']),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Gdy skrypt nie działa, kryteria 5.1–5.4 i 5.6 egzaminator sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w JavaScript i zawiera co najmniej jedną poprawną instrukcję.',
          manual: 'Sprawdź, czy konsola przeglądarki nie pokazuje błędów.',
          probes: [face.html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Skrypt używa co najmniej jednej metody DOM.',
          manual: 'Sprawdź, czy metoda DOM jest wywołana w skrypcie.',
          probes: [
            face.script(
              '\\b(?:getElementById|querySelector(?:All)?|getElementsBy(?:ClassName|TagName|Name)|createElement|createTextNode|appendChild|append|replaceChildren)\\s*\\(',
              'wywołanie metody DOM',
            ),
          ],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary: 'Skrypt używa własności checked dla co najmniej jednego pola wyboru.',
          manual: 'Sprawdź, czy checked dotyczy pola wyboru.',
          probes: [face.script('\\.checked\\b', 'własność checked')],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Skrypt sumuje ceny tylko zaznaczonych pól wyboru, zgodnie z cenami z tabeli w arkuszu.',
          manual: 'Zaznacz w podglądzie różne zestawy pól i porównaj sumy z arkuszem.',
          probes: [face.script(prices, 'ceny 45, 30, 20 i 50')],
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Skrypt wyświetla wynik w akapicie pod przyciskiem według wzoru „Cena zabiegów: <suma>”.',
          manual: 'Kliknij przycisk i sprawdź, gdzie pojawia się wynik.',
          probes: [face.script('Cena zabiegów:', 'tekst „Cena zabiegów:”')],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary:
            'Wszystkie zmienne i funkcje mają znaczące nazwy po polsku albo po angielsku, odzwierciedlające ich cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
