import type { TopicCourse } from './types';

const firma = { taskId: 'inf03-01-24-01-sg', taskVersion: 1, guideVersion: 1 };
const karta = { taskId: 'inf03-03-26-06-sg', taskVersion: 1, guideVersion: 1 };

const page = (title: string, body: string) => `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <link rel="stylesheet" href="styl.css">
</head>
<body>
${body}
</body>
</html>`;

const firmaLayout = (content: string) => `<section class="strona">
  <header class="logo">Firma IT</header>
  <nav class="menu"><a href="index.html">Strona główna</a> <a href="uslugi.html">Usługi</a> <a href="kontakt.html">Kontakt</a></nav>
  <section class="baner">Usługi informatyczne</section>
  <main>${content}</main>
  <footer>Firma IT</footer>
</section>`;

export const firmaContactForm = `<h2>Kontakt</h2>
<form>
  <table>
    <tr><td><label for="imie">Imię:</label></td><td><input id="imie" type="text"></td></tr>
    <tr><td><label for="nazwisko">Nazwisko:</label></td><td><input id="nazwisko" type="text"></td></tr>
    <tr><td><label for="email">E-mail:</label></td><td><input id="email" type="email"></td></tr>
    <tr><td><label for="zgloszenie">Zgłoszenie:</label></td><td><textarea id="zgloszenie" rows="10" cols="40"></textarea></td></tr>
    <tr><td></td><td><label><input id="regulamin" type="checkbox"> Zapoznałam/em się z regulaminem</label></td></tr>
    <tr><td></td><td><button type="reset">Resetuj</button> <button id="przeslij" type="button">Prześlij</button></td></tr>
  </table>
</form>
<hr>
<p id="wynik"></p>`;

export const htmlCssCourse: TopicCourse = {
  id: 'html-css',
  title: 'HTML i CSS',
  description: 'Zbuduj strukturę strony, przygotuj formularz i zastosuj style z arkusza CKE.',
  lessons: [
    {
      id: 'dokument',
      title: 'Szkielet dokumentu HTML',
      explanation:
        'Znacznik title opisuje kartę przeglądarki. Widoczny nagłówek należy do treści strony w body. Ustaw tytuł karty według arkusza Firma IT.',
      reading: { book: 'html', chapter: 'szkielet', label: 'Szkielet dokumentu HTML' },
      paper: { ...firma, page: 3, step: 'structure', activity: 'title' },
    },
    {
      id: 'sekcje',
      title: 'Podziel stronę na sekcje',
      explanation:
        'Użyj elementów, które opisują rolę treści. Nawigację umieść w nav, główną część w main, a stopkę w footer. Gotowy kontener posłuży do rozmieszczenia bloków.',
      reading: { book: 'html', chapter: 'bloki', label: 'Bloki i układ strony' },
      paper: { ...firma, page: 3, step: 'structure', activity: 'blocks' },
      starter: [
        { path: 'index.html', content: page('Firma IT', '<section class="strona"></section>') },
      ],
    },
    {
      id: 'uklad',
      title: 'Ustaw wygląd i dwie kolumny',
      explanation:
        'Selektory wskazują elementy, a właściwości określają ich wygląd. Ustaw rozmiary i porównaj układ galerii oraz opisu z ilustracją w arkuszu Karta produktu.',
      reading: { book: 'css', chapter: 'uklad', label: 'Układ elementów CSS' },
      paper: { ...karta, page: 5, step: 'layout' },
      starter: [
        {
          path: 'kartaProduktu.html',
          content: page(
            'Fotel',
            '<header><h1>Fotel</h1></header>\n<main><section><h2>Galeria</h2></section><article><h2>Żółty Fotel</h2></article></main>\n<footer>Karta produktu</footer>',
          ),
        },
      ],
    },
    {
      id: 'formularz',
      title: 'Zbuduj formularz kontaktowy',
      explanation:
        'Powiąż etykiety z polami, dobierz typy kontrolek i sprawdź reset. Z gotowej strony skopiuj wspólną część witryny. Treść formularza dodaj w kontakt.html.',
      reading: { book: 'html', chapter: 'formularze', label: 'Formularze i etykiety' },
      paper: { ...firma, page: 4, step: 'contact' },
      starter: [{ path: 'index.html', content: page('Firma IT', firmaLayout('<h2>O nas</h2>')) }],
    },
  ],
  project: {
    id: 'projekt',
    title: 'Opracuj wygląd witryny Firma IT',
    explanation:
      'Dostajesz gotowe bloki i formularz. Napisz styl.css według wymagań z arkusza. Zobacz, czy logo i menu stoją obok siebie, a baner, treść i stopka układają się niżej. Sprawdź tła, odstępy i wygląd przycisków.',
    reading: { book: 'css', chapter: 'pudelko', label: 'Wymiary, marginesy i odstępy' },
    paper: { ...firma, page: 4, step: 'appearance' },
    preview: 'kontakt.html',
    starter: [
      { path: 'index.html', content: page('Firma IT', firmaLayout('<h2>O nas</h2>')) },
      { path: 'uslugi.html', content: page('Firma IT', firmaLayout('<h2>Usługi</h2>')) },
      { path: 'kontakt.html', content: page('Firma IT', firmaLayout(firmaContactForm)) },
    ],
  },
};
