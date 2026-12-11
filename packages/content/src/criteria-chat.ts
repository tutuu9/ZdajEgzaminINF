import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-02-24.06-SG (Chat), read on 2026-12-09 from the scanned archive
 * copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own paraphrase;
 * the original PDF is authoritative. Probes run in the learner's browser and only confirm.
 */
const page = 'chat.html';
const style = 'styl.css';
const queries = 'kwerendy.txt';
const { html, source, file, css, script, document, stylesheet } = criteriaProbes(page, style);
// A JavaScript string literal in single, double or back quotes.
const literal =
  '(?:\'(?:[^\'\\\\]|\\\\[\\s\\S])*\'|"(?:[^"\\\\]|\\\\[\\s\\S])*"|`(?:[^`\\\\]|\\\\[\\s\\S])*`)';
const nineLiterals = `\\[\\s*(?:${literal}\\s*,\\s*){8}${literal}\\s*,?\\s*\\]`;

export const chatCriteria: CatalogCriteria = {
  sha256: '268344cbccec3c92a3dec6134951998c8a5fb58bb5218aee40d55b72228162b6',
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
            'Tabele zaimportowano do bazy chat, a import udokumentowano plikiem PNG o nazwie import.',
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
              '\\b(?:select|insert|create\\s+user|grant)\\b[^;]*\\b(?:logowanie|uczestnicy|uczestnik)\\b',
              'zapytanie SQL do tabel logowanie, uczestnicy albo dla użytkownika uczestnik',
            ),
          ],
        },
        {
          id: 'R.1.3',
          page: 1,
          summary:
            'Zapytanie 1 wstawia do tabeli logowanie nick „Jeremi” z hasłem „Jer123” o id=3. Zrzut pokazuje poprawnie wykonane zapytanie albo tabelę z tym wierszem.',
          manual: 'Na zrzucie kw1 widać wykonane zapytanie albo wiersz o id=3.',
          probes: [
            source(
              queries,
              '\\binsert\\s+into\\s+[`"]?logowanie\\b(?=[^;]*Jeremi)(?=[^;]*Jer123)',
              'zapytanie 1 (INSERT do logowanie z Jeremi i Jer123)',
            ),
            file('kw1.jpg'),
          ],
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Zapytanie 2 liczy średni rok urodzenia uczestników zaokrąglony w dół do liczby całkowitej, w kolumnie o nazwie „Średni rok urodzenia”. Zrzut pokazuje wartość 2001 i ten alias.',
          manual: 'Na zrzucie kw2 widać 2001 i nazwę kolumny.',
          probes: [
            source(
              queries,
              '\\bfloor\\s*\\(\\s*avg\\s*\\(\\s*[\\w.`]*rokUr\\b[^;]*\\bas\\s*[`"\']?Średni rok urodzenia',
              'zapytanie 2 (FLOOR(AVG(rokUr)) z aliasem)',
            ),
            file('kw2.jpg'),
          ],
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'Zapytanie 3 wybiera tylko imię i nazwisko uczestnika z jego nickiem i hasłem dla imion zaczynających się na J (JOIN, INNER JOIN albo złączenie w WHERE). Zrzut pokazuje dokładnie 2 rekordy: Jolanta Nowak Jolka Jol123 i Jeremi Kowalski Jeremi Jer123 (bez R.1.3 — tylko rekord Jolanty).',
          manual: 'Na zrzucie kw3 widać dokładnie te rekordy.',
          probes: [
            source(
              queries,
              '\\bselect\\b(?=[^;]*\\bnick\\b)(?=[^;]*\\bhaslo\\b)(?=[^;]*\\blike\\s*[\'"]J%[\'"])[^;]*\\buczestnicy\\b',
              'zapytanie 3 (nick i hasło dla imion na J)',
            ),
            file('kw3.jpg'),
          ],
        },
        {
          id: 'R.1.6',
          page: 1,
          summary:
            'Zapytanie 4 tworzy użytkownika uczestnik na localhost z hasłem Ucz123&. Zrzut pokazuje poprawnie wykonane zapytanie.',
          manual: 'Na zrzucie kw4 widać wykonane zapytanie.',
          probes: [
            source(
              queries,
              '\\bcreate\\s+user\\s+[\'`"]?uczestnik[\'`"]?\\s*@\\s*[\'`"]?localhost[\'`"]?\\s+identified\\s+by\\s+[\'"]Ucz123&[\'"]',
              'zapytanie 4 (CREATE USER uczestnik@localhost z hasłem Ucz123&)',
            ),
            file('kw4.jpg'),
          ],
        },
        {
          id: 'R.1.7',
          page: 1,
          summary:
            'Zapytanie 5 nadaje temu użytkownikowi tylko prawa SELECT i UPDATE do tabeli uczestnicy. Zrzut pokazuje wykonane zapytanie albo użytkownika z tymi prawami.',
          manual: 'Na zrzucie kw5 widać wykonane zapytanie albo przydzielone prawa.',
          probes: [
            source(
              queries,
              '\\bgrant\\s+(?:select\\s*,\\s*update|update\\s*,\\s*select)\\s+on\\s+(?:[`"]?chat[`"]?\\.)?[`"]?uczestnicy\\b[^;]*\\bto\\s+[\'`"]?uczestnik\\b',
              'zapytanie 5 (GRANT SELECT, UPDATE na uczestnicy)',
            ),
            file('kw5.jpg'),
          ],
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
            'Obraz Jolka.jpg wykadrowano do kwadratu z widoczną całą twarzą; ma wymiary 70 × 70 px.',
          manual:
            'Wymiary pokazuje panel „Grafika z arkusza” w zakładce Projekt; kadr twarzy porównaj sam.',
          probes: [file('Jolka.jpg', 'jpeg')],
        },
        {
          id: 'R.2.2',
          page: 2,
          summary:
            'Strona jest w pliku chat.html, ma jawnie zapisane kodowanie polskich znaków, deklarację <!DOCTYPE html>, język polski w <html lang="pl"> oraz sekcje head i body.',
          confirms: true,
          probes: document(),
        },
        {
          id: 'R.2.3',
          page: 2,
          summary: 'Tytuł strony to „Chat”.',
          confirms: true,
          probes: [html('title', { text: 'Chat' })],
        },
        {
          id: 'R.2.4',
          page: 2,
          summary:
            'Strona ma blok banera, boczny, główny i stopkę. Użyto semantycznych znaczników HTML5 zgodnie z przeznaczeniem, co najmniej header dla części nagłówkowej i footer dla stopki (div wewnątrz jest dozwolony).',
          manual: 'Liczbę i kolejność bloków porównaj z obrazem w arkuszu.',
          probes: [html('header'), html('footer')],
        },
        {
          id: 'R.2.5',
          page: 2,
          summary:
            'Baner ma nagłówek h2 „Chat”; blok boczny h3 „Chaty” i „Uczestnicy”, a pod nimi dwa akapity; stopka nagłówek h5 „Chat wykonał: ” z numerem zdającego. W oknie chatu są dwa akapity.',
          manual: 'Sprawdź akapity w bloku bocznym i w oknie chatu oraz swój numer w stopce.',
          probes: [
            html('header h2', { text: 'Chat' }),
            html('h3', { text: 'Chaty' }),
            html('h3', { text: 'Uczestnicy' }),
            html('footer h5', { text: 'Chat wykonał' }),
          ],
        },
        {
          id: 'R.2.6',
          page: 2,
          summary:
            'Zarówno okno chatu, jak i blok boczny zawierają obrazy Jolka.jpg i Krzysiek.jpg.',
          manual: 'Sprawdź, czy oba obrazy są w oknie chatu i w bloku bocznym.',
          probes: [
            html('img[src="Jolka.jpg"]', { minCount: 2 }),
            html('img[src="Krzysiek.jpg"]', { minCount: 2 }),
          ],
        },
        {
          id: 'R.2.7',
          page: 2,
          summary:
            'W bloku bocznym obraz Jolka.jpg ma tekst alternatywny „Jolanta Nowak”, a Krzysiek.jpg — „Krzysztof Łukasiński”.',
          manual: 'Sprawdź, że te teksty mają obrazy w bloku bocznym.',
          probes: [
            html('img[src="Jolka.jpg"]', { attribute: 'alt', equals: 'Jolanta Nowak' }),
            html('img[src="Krzysiek.jpg"]', { attribute: 'alt', equals: 'Krzysztof Łukasiński' }),
          ],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Blok boczny zawiera jedną listę punktowaną z dwoma elementami; drugi z nich zawiera listę numerowaną z czterema elementami (ul, ol i li, zagnieżdżenie wewnątrz li).',
          manual: 'Położenie listy w bloku bocznym porównaj z obrazem.',
          probes: [
            html('ul', { maxCount: 1 }),
            html('ul > li', { minCount: 2, maxCount: 2 }),
            html('ul > li:nth-child(2) > ol > li', { minCount: 4, maxCount: 4 }),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Blok główny zawiera pole edycyjne oraz przyciski „Wyślij” i „Generuj losową odpowiedź”.',
          manual: 'Położenie pola i przycisków w bloku głównym porównaj z obrazem.',
          probes: [
            html('input[type="text" i], input:not([type]), textarea'),
            html('button', { text: 'Wyślij' }),
            html('button', { text: 'Generuj losową odpowiedź' }),
          ],
        },
      ],
    },
    {
      id: 'R.3',
      result: 'działanie witryny internetowej',
      note: 'W R.3.4 wystarczy funkcja o znaczącej nazwie; może być pusta albo jej treść może wskazywać działanie z zadania.',
      rows: [
        {
          id: 'R.3.1',
          page: 2,
          summary:
            'Układ bloków w przeglądarce jest zgodny z obrazem 2 w arkuszu, bez oceny zawartości bloku głównego (właściwości układu, np. float i clear, flex albo grid).',
          manual: 'Porównaj podgląd z obrazem 2 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary: 'W bloku głównym zdefiniowano blok okna chatu, który zawiera dwa bloki.',
          manual: 'Sprawdź w kodzie blok okna chatu i dwa bloki wypowiedzi w nim.',
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'W wypowiedzi Jolanty tekst opływa obraz z prawej strony, a w wypowiedzi Krzysztofa — z lewej.',
          manual: 'Porównaj obie wypowiedzi w podglądzie.',
          probes: [
            source(style, 'float\\s*:\\s*left', 'float: left'),
            source(style, 'float\\s*:\\s*right', 'float: right'),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Dla co najmniej jednego przycisku zdefiniowano zdarzenie kliknięcia odwołujące się do funkcji w skrypcie (atrybut onclick, nasłuchiwanie click albo właściwość onclick).',
          manual: 'Sprawdź, czy zdarzenie jest przypisane do przycisku.',
          probes: [
            script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i całe formatowanie pochodzi z tego arkusza. Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl.css trafia w swój blok.',
          probes: stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: `${PRINTED_NOTES.css} R.4.6 dla obrazu liczy się tylko przy selektorze img, nie przy klasie ani innym selektorze.`,
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary: 'Dla wszystkich elementów (selektor *) ustawiono krój czcionki Garamond.',
          confirms: true,
          probes: [css(['*'], ['font-family', 'font'], ['garamond'])],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary:
            'Tło Tomato mają baner, stopka i przyciski, tło Coral blok boczny, a baner i stopka mają biały kolor czcionki.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            css(['button'], ['background-color', 'background'], ['tomato']),
            source(style, 'background(?:-color)?\\s*:\\s*coral\\b', 'tło Coral'),
            source(
              style,
              `${notProperty}color\\s*:\\s*(?:white\\b|#fff(?:fff)?\\b)`,
              'biały kolor czcionki',
            ),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Wysokość: baner 80px, blok główny 600px, blok boczny 680px, blok chatu 470px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: ['80px', '600px', '680px', '470px'].map((value) =>
            source(style, `${notProperty}height\\s*:\\s*${value}`, `wysokość ${value}`),
          ),
        },
        {
          id: 'R.4.4',
          page: 2,
          summary:
            'Szerokość: baner i blok główny 80%, blok boczny 20% (width, grid-template-columns lub flex), pole edycyjne 500px.',
          manual: 'Szerokości bloków porównaj w kodzie i podglądzie.',
          probes: [source(style, `${notProperty}width\\s*:\\s*500px`, 'szerokość 500px')],
        },
        {
          id: 'R.4.5',
          page: 3,
          summary: 'Tekst banera i stopki jest wyśrodkowany, a przyciski mają pogrubioną czcionkę.',
          manual: 'Sprawdź wyrównanie w banerze i stopce.',
          probes: [
            source(style, 'text-align\\s*:\\s*center', 'wyrównanie text-align: center'),
            css(['button'], ['font-weight'], ['bold']),
          ],
        },
        {
          id: 'R.4.6',
          page: 3,
          summary:
            'Selektor img ma lewy i prawy padding 10px, przyciski padding 5px, a blok chatu margines 15px.',
          manual: 'Sprawdź margines bloku chatu i zapis paddingu obrazu.',
          probes: [
            css(['img'], ['padding-left'], ['10px']),
            css(['img'], ['padding-right'], ['10px']),
            css(['button'], ['padding'], ['5px']),
            source(style, `${notProperty}margin\\s*:\\s*15px`, 'margines 15px'),
          ],
        },
        {
          id: 'R.4.7',
          page: 3,
          summary:
            'Blok chatu ma ciągłe obramowanie 1px Tomato i stale widoczne paski przewijania (overflow: scroll), a przyciski obramowanie 1px DarkRed.',
          manual: 'Sprawdź obramowanie i przewijanie bloku chatu.',
          probes: [
            css(['button'], ['border'], ['1px', 'solid', 'darkred']),
            source(style, 'border\\s*:[^;}]*\\btomato\\b', 'obramowanie Tomato'),
            source(style, 'overflow\\s*:\\s*scroll', 'overflow: scroll'),
          ],
        },
        {
          id: 'R.4.8',
          page: 3,
          summary: 'Obraz ma zaokrąglenie rogów 50%.',
          confirms: true,
          probes: [css(['img'], ['border-radius'], ['50%'])],
        },
        {
          id: 'R.4.9',
          page: 3,
          summary:
            'Oba bloki wypowiedzi mają zaokrąglenie rogów 5px, szerokość 90%, wysokość 70px, margines 2% i padding 3px (np. przez klasę; id jest błędem).',
          manual: 'Sprawdź, że style wypowiedzi są przypisane klasą, nie przez id.',
          probes: [
            source(style, 'border-radius\\s*:\\s*5px', 'zaokrąglenie 5px'),
            source(style, `${notProperty}width\\s*:\\s*90%`, 'szerokość 90%'),
            source(style, `${notProperty}height\\s*:\\s*70px`, 'wysokość 70px'),
            source(style, `${notProperty}margin\\s*:\\s*2%`, 'margines 2%'),
            source(style, 'padding\\s*:\\s*3px', 'padding 3px'),
          ],
        },
        {
          id: 'R.4.10',
          page: 3,
          summary:
            'Wypowiedź Jolanty ma tło #EEE, wypowiedź Krzysztofa tło #CCC i wyrównanie do prawej.',
          manual: 'Sprawdź, które wypowiedzi mają te kolory.',
          probes: [
            source(style, '#eee\\b', 'kolor #EEE'),
            source(style, '#ccc\\b', 'kolor #CCC'),
            source(style, 'text-align\\s*:\\s*right', 'wyrównanie do prawej'),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Kryteria 5.1, 5.2, 5.5, 5.6 i 5.9 egzaminator sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania. Nazw przycisków nie bierze się pod uwagę.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w JavaScript i zawiera co najmniej jedną poprawną składniowo instrukcję.',
          manual: 'Sprawdź w konsoli przeglądarki, czy skrypt nie zgłasza błędów składni.',
          probes: [html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Funkcja wywoływana przyciskiem Wyślij pobiera dane z pola edycyjnego.',
          manual: 'Sprawdź, czy ta funkcja odczytuje wartość pola.',
          probes: [script('\\.value\\b', 'odczyt wartości pola (.value)')],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary: 'Dane z pola edycyjnego pojawiają się w oknie chatu.',
          manual: 'Wpisz tekst w podglądzie i kliknij Wyślij.',
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Dane z funkcji przycisku Wyślij mają formatowanie wypowiedzi Jolanty (jak pierwsza wypowiedź w chacie).',
          manual: 'Porównaj nową wypowiedź z pierwszą w podglądzie.',
        },
        {
          id: 'R.5.5',
          page: 3,
          summary:
            'Gdy blok chatu się zapełni, co najmniej jedna funkcja przewija go do nowo wstawionej wypowiedzi.',
          manual: 'Dodaj kilka wypowiedzi i sprawdź przewijanie.',
          probes: [
            script(
              'scrollIntoView|scrollTop|scrollTo\\s*\\(|scrollBy\\s*\\(',
              'przewijanie (scrollIntoView, scrollTop lub scrollTo)',
            ),
          ],
        },
        {
          id: 'R.5.6',
          page: 3,
          summary: 'W kodzie zdefiniowano tablicę z dziewięcioma wypowiedziami Krzysztofa.',
          manual: 'Porównaj wypowiedzi w tablicy z plikiem z arkusza.',
          probes: [script(nineLiterals, 'tablica dziewięciu tekstów')],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary:
            'Funkcja przycisku „Generuj…” losuje indeks tablicy wypowiedzi Krzysztofa (od 0 do 8), a wypowiedź o tym indeksie pojawia się w oknie chatu.',
          manual: 'Kliknij przycisk kilka razy i sprawdź losowanie w kodzie.',
          probes: [script('Math\\.random\\s*\\(', 'losowanie (Math.random)')],
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Dane z funkcji przycisku „Generuj…” mają formatowanie wypowiedzi Krzysztofa (jak druga wypowiedź w chacie).',
          manual: 'Porównaj nową wypowiedź z drugą w podglądzie.',
        },
        {
          id: 'R.5.9',
          page: 3,
          summary:
            'Wszystkie zmienne i funkcje mają znaczące nazwy po polsku albo po angielsku, odzwierciedlające ich cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
