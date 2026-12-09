import type { CatalogCriteria } from '@zdaj/shared';
import { criteriaProbes, notProperty, PRINTED_NOTES } from './criteria-helpers.js';

/**
 * Marking criteria of INF.03-01-24.01-SG (Firma IT), read on 2026-12-09 from the scanned archive
 * copy whose SHA-256 is recorded in the catalogue. Summaries are the platform's own paraphrase;
 * the original PDF is authoritative. Probes run in the learner's browser and only confirm. Where
 * the criteria accept any of the three pages, probes read index.html, so another page that
 * meets the row is left to the learner's review.
 */
const style = 'styl.css';
const index = criteriaProbes('index.html', style);
const services = criteriaProbes('uslugi.html', style);
const contact = criteriaProbes('kontakt.html', style);
const { source, file, css } = index;

export const firmaCriteria: CatalogCriteria = {
  sha256: 'f517b0bf6e221ed479733d72144a19484c7341ffa0f14acbdc9fcc604662325d',
  reviewedAt: '2026-12-09',
  groups: [
    {
      id: 'R.1',
      result: 'grafika i animacja',
      note: 'W R.1.2 i R.1.5 każdy odcień niebieskiego jest poprawny. Wymiary i przezroczystość pokazuje panel „Grafika z arkusza” w zakładce Projekt.',
      rows: [
        {
          id: 'R.1.1',
          page: 1,
          summary:
            'Co najmniej jeden z obrazów logo, baner1 lub baner2 zapisano w formacie z przezroczystością (np. PNG), a tło co najmniej jednego obrazu jest przezroczyste.',
          manual: 'Sprawdź przezroczystość w panelu „Grafika z arkusza”.',
        },
        {
          id: 'R.1.2',
          page: 1,
          summary: 'Logo zawiera niebieski napis „IT” wypełniający całą grafikę.',
          manual: 'Porównaj logo z arkuszem.',
        },
        {
          id: 'R.1.3',
          page: 1,
          summary: 'Logo ma wysokość i szerokość 100 px (± 2 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”.',
        },
        {
          id: 'R.1.4',
          page: 1,
          summary:
            'Co najmniej jeden z banerów zawiera obraz z pliku grafika.jpg, wyrównany do lewej i umieszczony w całości (widać obie myszy).',
          manual: 'Porównaj banery z arkuszem.',
        },
        {
          id: 'R.1.5',
          page: 1,
          summary:
            'baner1 ma napis „Usługi informatyczne”, a baner2 napis „doświadczenie, niezawodność, konkurencyjne ceny” w trzech liniach; co najmniej na jednej grafice czcionka jest szeryfowa, pochylona i niebieska.',
          manual: 'Porównaj napisy na banerach z arkuszem.',
        },
        {
          id: 'R.1.6',
          page: 1,
          summary: 'baner1 i baner2 mają wysokość 200 px (± 2 px) i szerokość 1000 px (± 2 px).',
          manual: 'Wymiary pokazuje panel „Grafika z arkusza”.',
        },
        {
          id: 'R.1.7',
          page: 1,
          summary: 'Animację zapisano jako animacja.gif.',
          confirms: true,
          probes: [file('animacja.gif', 'gif')],
        },
        {
          id: 'R.1.8',
          page: 1,
          summary: 'Animacja wyświetla na zmianę obrazy obu banerów.',
          manual: 'Otwórz animację i sprawdź obie klatki.',
        },
        {
          id: 'R.1.9',
          page: 1,
          summary:
            'Opóźnienie między klatkami to 3000 ms, co dokumentuje zrzut klatki.jpg z oknem wpisanego opóźnienia i całym ekranem z paskiem zadań.',
          manual:
            'Opóźnienie klatek pokazuje panel „Grafika z arkusza”; zrzut klatki.jpg sprawdź sam.',
          probes: [file('klatki.jpg')],
        },
      ],
    },
    {
      id: 'R.2',
      result: 'wygląd witryny internetowej',
      note: `${PRINTED_NOTES.texts} W R.2.1–R.2.7 wystarczy, że wymaganie spełnia jedna ze stron.`,
      rows: [
        {
          id: 'R.2.1',
          page: 1,
          summary:
            'Witrynę zapisano w plikach index.html, uslugi.html i kontakt.html; strona ma deklarację <!DOCTYPE html>, język polski (np. <html lang="pl">) i jawnie zapisane kodowanie polskich znaków.',
          confirms: true,
          probes: [...index.document(), file('uslugi.html'), file('kontakt.html')],
        },
        {
          id: 'R.2.2',
          page: 1,
          summary: 'Tytuł strony to „Firma IT”.',
          confirms: true,
          probes: [index.html('title', { text: 'Firma IT' })],
        },
        {
          id: 'R.2.3',
          page: 1,
          summary: 'Na karcie przeglądarki jest ikona z obrazem logo.',
          confirms: true,
          probes: [index.html('link[rel~="icon" i][href^="logo" i]')],
        },
        {
          id: 'R.2.4',
          page: 1,
          summary:
            'Strona jest podzielona na kontener, w którym są: blok logo i menu, baner, blok główny i stopka; użyto znaczników sekcji.',
          manual: 'Porównaj bloki z obrazem w arkuszu.',
        },
        {
          id: 'R.2.5',
          page: 1,
          summary:
            'Blok logo zawiera obraz logo z tekstem alternatywnym „firma it” albo baner zawiera animacja.gif z tekstem alternatywnym „Usługi informatyczne”.',
          manual: 'Sprawdź położenie obrazu w bloku logo albo w banerze.',
          probes: [
            index.html(
              'img[src^="logo" i][alt="firma it" i], img[src="animacja.gif" i][alt="Usługi informatyczne" i]',
            ),
          ],
        },
        {
          id: 'R.2.6',
          page: 1,
          summary:
            'Blok główny ma nagłówek h2 „Firma IT” (index.html), „Oferta” (uslugi.html) albo „Kontakt” (kontakt.html).',
          manual: 'Sprawdź, że nagłówek stoi w bloku głównym.',
          probes: [index.html('h2', { text: 'Firma IT' })],
        },
        {
          id: 'R.2.7',
          page: 1,
          summary:
            'Stopka zawiera numer zdającego w znaczniku <strong> (<b> jest błędem), blok główny linię poziomą <hr>, a strona główna akapit „Jesteśmy firmą z wieloletnim doświadczeniem w zakresie IT.”',
          manual: 'Sprawdź swój numer w stopce i położenie linii w bloku głównym.',
          probes: [
            index.html('footer strong'),
            index.html('hr'),
            index.html('p', { text: 'Jesteśmy firmą z wieloletnim doświadczeniem w zakresie IT' }),
          ],
        },
        {
          id: 'R.2.8',
          page: 2,
          summary:
            'Na stronie uslugi.html blok główny zawiera jedną listę numerowaną (ol, li): Outsourcing IT, Konfiguracja komputerów, Sprzęt komputerowy, Strony internetowe.',
          manual: 'Sprawdź, że lista stoi w bloku głównym.',
          probes: [
            services.html('ol', { maxCount: 1 }),
            services.html('ol > li', { minCount: 4, maxCount: 4 }),
            ...[
              'Outsourcing IT',
              'Konfiguracja komputerów',
              'Sprzęt komputerowy',
              'Strony internetowe',
            ].map((text) => services.html('ol > li', { text })),
          ],
        },
        {
          id: 'R.2.9',
          page: 2,
          summary:
            'Na stronie kontakt.html blok główny zawiera tabelę o 2 kolumnach i 6 wierszach (table, tr, td).',
          manual: 'Sprawdź, że tabela stoi w bloku głównym.',
          probes: [
            contact.html('table tr', { minCount: 6, maxCount: 6 }),
            contact.html('table tr > td:nth-child(3)', { minCount: 0, maxCount: 0 }),
          ],
        },
        {
          id: 'R.2.10',
          page: 2,
          summary:
            'Strona zawiera trzy pola edycyjne, jedno pole wielowierszowe, jedno pole wyboru i dwa przyciski.',
          confirms: true,
          probes: [
            contact.html(
              'input[type="text" i], input[type="email" i], input[type="tel" i], input:not([type])',
              { minCount: 3, maxCount: 3 },
            ),
            contact.html('textarea', { minCount: 1, maxCount: 1 }),
            contact.html('input[type="checkbox" i]', { minCount: 1, maxCount: 1 }),
            contact.html(
              'button, input[type="button" i], input[type="submit" i], input[type="reset" i]',
              { minCount: 2, maxCount: 2 },
            ),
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
            'Na co najmniej jednej stronie układ bloków w przeglądarce jest zgodny z obrazem 3 w arkuszu (float i clear, flex, grid albo position).',
          manual: 'Porównaj podgląd z obrazem 3 w arkuszu.',
        },
        {
          id: 'R.3.2',
          page: 2,
          summary:
            'Na co najmniej jednej stronie blok menu zawiera odnośniki: „Strona główna” do index.html, „Usługi” do uslugi.html i „Kontakt” do kontakt.html.',
          manual: 'Sprawdź, że odnośniki stoją w bloku menu.',
          probes: [
            index.html('a[href]', {
              attribute: 'href',
              equals: 'index.html',
              text: 'Strona główna',
            }),
            index.html('a[href]', { attribute: 'href', equals: 'uslugi.html', text: 'Usługi' }),
            index.html('a[href]', { attribute: 'href', equals: 'kontakt.html', text: 'Kontakt' }),
          ],
        },
        {
          id: 'R.3.3',
          page: 2,
          summary:
            'Na stronie kontakt.html jedno pole edycyjne ma typ email, a pole wielowierszowe 10 wierszy i 40 kolumn.',
          confirms: true,
          probes: [
            contact.html('input[type="email" i]', { minCount: 1, maxCount: 1 }),
            contact.html('textarea[rows="10"][cols="40"]'),
          ],
        },
        {
          id: 'R.3.4',
          page: 2,
          summary:
            'Jeden przycisk czyści pola, a drugi uruchamia skrypt (np. atrybut onclick, addEventListener("click", …) albo element.onclick).',
          manual: 'Kliknij oba przyciski w podglądzie.',
          probes: [
            contact.html('button[type="reset" i], input[type="reset" i]'),
            contact.script(
              'onclick\\s*=|addEventListener\\s*\\(\\s*[\'"]click[\'"]',
              'obsługa kliknięcia (onclick lub addEventListener)',
            ),
          ],
        },
        {
          id: 'R.3.5',
          page: 2,
          summary:
            'Strona ma działające połączenie z zewnętrznym arkuszem styl.css i formatowanie pochodzi tylko z niego (poza skryptem). Kryterium nie jest spełnione, gdy choć jeden selektor nie trafia w swój blok (np. kropka zamiast #).',
          manual: 'Sprawdź, czy każdy selektor w styl.css trafia w swój blok.',
          probes: index.stylesheet(),
        },
      ],
    },
    {
      id: 'R.4',
      result: 'styl CSS witryny internetowej',
      note: `${PRINTED_NOTES.css} R.4.9 liczy się tylko przy selektorze elementu (nie klasy), a R.4.8 tylko dla odnośników z bloku menu.`,
      rows: [
        {
          id: 'R.4.1',
          page: 2,
          summary:
            'Dla całej strony (body lub html) ustawiono krój czcionki Helvetica i kolor tła #EEEEEE.',
          confirms: true,
          probes: [
            css(['body', 'html'], ['font-family', 'font'], ['helvetica']),
            css(['body', 'html'], ['background-color', 'background'], ['#eeeeee']),
          ],
        },
        {
          id: 'R.4.2',
          page: 2,
          summary: 'Tło LightBlue mają bloki logo, menu i stopka, a baner tło #DDDDDD.',
          manual: 'Sprawdź, czy kolory trafiają we właściwe bloki.',
          probes: [
            source(style, 'background(?:-color)?\\s*:\\s*lightblue\\b', 'tło LightBlue'),
            source(style, 'background(?:-color)?\\s*:\\s*#ddd(?:ddd)?\\b', 'tło #DDDDDD'),
          ],
        },
        {
          id: 'R.4.3',
          page: 2,
          summary: 'Blok główny ma kolor czcionki Navy.',
          manual: 'Sprawdź, czy kolor dotyczy bloku głównego.',
          probes: [source(style, `${notProperty}color\\s*:\\s*navy\\b`, 'kolor Navy')],
        },
        {
          id: 'R.4.4',
          page: 2,
          summary:
            'Szerokość kontenera to 90%, a bloków logo i menu 50% (width, grid-template-columns lub flex).',
          manual: 'Szerokości bloków porównaj w kodzie i podglądzie.',
          probes: [
            source(style, `${notProperty}width\\s*:\\s*90%`, 'szerokość 90%'),
            source(style, `${notProperty}width\\s*:\\s*50%`, 'szerokość 50%'),
          ],
        },
        {
          id: 'R.4.5',
          page: 2,
          summary: 'Wysokość bloków logo i menu to 100px, banera 200px, a bloku głównego 400px.',
          manual: 'Sprawdź, czy wysokości trafiają we właściwe bloki.',
          probes: ['100px', '200px', '400px'].map((value) =>
            source(style, `${notProperty}height\\s*:\\s*${value}`, `wysokość ${value}`),
          ),
        },
        {
          id: 'R.4.6',
          page: 2,
          summary: 'Tekst stopki jest wyrównany do prawej.',
          manual: 'Sprawdź, czy wyrównanie dotyczy stopki.',
          probes: [source(style, 'text-align\\s*:\\s*right', 'wyrównanie do prawej')],
        },
        {
          id: 'R.4.7',
          page: 2,
          summary:
            'Kontener ma margines auto, blok główny margines 50px, bloki logo i menu padding górny i dolny 10px, a stopka padding 10px ze wszystkich stron.',
          manual: 'Sprawdź, czy marginesy trafiają we właściwe bloki.',
          probes: [
            source(style, `${notProperty}margin\\s*:\\s*(?:0\\s+)?auto`, 'margines auto'),
            source(style, `${notProperty}margin\\s*:\\s*50px`, 'margines 50px'),
            source(style, 'padding\\s*:\\s*10px(?:\\s+0(?:px)?)?\\s*[;}]', 'padding 10px'),
          ],
        },
        {
          id: 'R.4.8',
          page: 2,
          summary:
            'Odnośniki w bloku menu mają co najmniej 4 z 6 cech: kolor Navy, rozmiar 150%, pogrubienie, brak podkreślenia, margines 10px, padding 5px.',
          manual: 'Policz cechy reguły dla odnośników menu — wystarczą 4 z 6.',
          probes: [
            source(style, 'font-size\\s*:\\s*150%', 'rozmiar 150%'),
            source(style, 'font-weight\\s*:\\s*(?:bold|700)', 'pogrubienie'),
            source(style, 'text-decoration\\s*:\\s*none', 'brak podkreślenia'),
            source(style, 'padding\\s*:\\s*5px', 'padding 5px'),
          ],
        },
        {
          id: 'R.4.9',
          page: 2,
          summary: 'Selektor przycisków ma tło LightBlue i kolor czcionki Navy.',
          confirms: true,
          probes: [
            css(['button'], ['background-color', 'background'], ['lightblue']),
            css(['button'], ['color'], ['navy']),
          ],
        },
        {
          id: 'R.4.10',
          page: 2,
          summary: 'Po najechaniu kursorem na odnośnik pojawia się ciągłe obramowanie 1px Navy.',
          confirms: true,
          probes: [
            css(
              [
                'a:hover',
                'nav a:hover',
                'nav ul li a:hover',
                'nav li a:hover',
                '#menu a:hover',
                '.menu a:hover',
              ],
              ['border'],
              ['1px', 'solid', 'navy'],
            ),
          ],
        },
      ],
    },
    {
      id: 'R.5',
      result: 'skrypt',
      note: 'Gdy skrypt nie działa, kryteria 5.1, 5.2, 5.7 i 5.8 egzaminator sprawdza w kodzie. Instrukcje muszą mieć poprawną składnię i dane z zadania.',
      rows: [
        {
          id: 'R.5.1',
          page: 3,
          summary:
            'Skrypt jest napisany w języku uruchamianym w przeglądarce i definiuje funkcję wywoływaną po kliknięciu „Prześlij”.',
          manual: 'Sprawdź, że funkcja jest przypisana do przycisku Prześlij.',
          probes: [contact.html('script')],
        },
        {
          id: 'R.5.2',
          page: 3,
          summary: 'Skrypt pobiera wartość z co najmniej jednej kontrolki.',
          manual: 'Sprawdź, czy odczyt dotyczy pól formularza.',
          probes: [
            contact.script('\\.(?:value|checked)\\b', 'odczyt kontrolki (.value lub .checked)'),
          ],
        },
        {
          id: 'R.5.3',
          page: 3,
          summary:
            'Gdy pole wyboru nie jest zaznaczone, skrypt wyświetla komunikat „Musisz zapoznać się z regulaminem”.',
          manual: 'Kliknij Prześlij bez zaznaczenia pola wyboru.',
          probes: [
            contact.script('Musisz zapoznać się z regulaminem', 'tekst komunikatu o regulaminie'),
          ],
        },
        {
          id: 'R.5.4',
          page: 3,
          summary:
            'Gdy pole wyboru jest zaznaczone, skrypt wyświetla w pierwszej linii imię i nazwisko, poniżej tekst „Treść Twojej sprawy:”, a potem treść zgłoszenia.',
          manual: 'Wypełnij formularz w podglądzie i sprawdź komunikat.',
          probes: [contact.script('Treść Twojej sprawy:', 'tekst „Treść Twojej sprawy:”')],
        },
        {
          id: 'R.5.5',
          page: 3,
          summary: 'Komunikat pojawia się w bloku głównym, w akapicie.',
          manual: 'Sprawdź, gdzie pojawia się komunikat.',
        },
        {
          id: 'R.5.6',
          page: 3,
          summary:
            'Bez zaznaczonego pola wyboru komunikat jest czerwony, w przeciwnym razie granatowy (Navy).',
          manual: 'Sprawdź kolor obu komunikatów w podglądzie.',
          probes: [
            contact.script(
              '\\bred\\b|#f00(?:00)?\\b|rgb\\(\\s*255\\s*,\\s*0\\s*,\\s*0\\s*\\)',
              'kolor czerwony',
            ),
            contact.script(
              '\\bnavy\\b|#000080\\b|rgb\\(\\s*0\\s*,\\s*0\\s*,\\s*128\\s*\\)',
              'kolor Navy',
            ),
          ],
        },
        {
          id: 'R.5.7',
          page: 3,
          summary: 'Imię i nazwisko są zamieniane na wielkie litery.',
          manual: 'Sprawdź, że zamiana dotyczy imienia i nazwiska.',
          probes: [contact.script('to(?:Locale)?UpperCase\\s*\\(', 'zamiana na wielkie litery')],
        },
        {
          id: 'R.5.8',
          page: 3,
          summary:
            'Wszystkie zmienne i funkcje mają znaczące nazwy po polsku albo po angielsku, odzwierciedlające ich cel.',
          manual: 'Przejrzyj nazwy zmiennych i funkcji w swoim skrypcie.',
        },
      ],
    },
  ],
};
