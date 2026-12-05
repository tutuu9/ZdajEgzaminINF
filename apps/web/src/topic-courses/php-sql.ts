import { XAMPP_START } from '../xampp-help';
import type { TopicCourse } from './types';

const rzeki = { taskId: 'inf03-03-24-06-sg', taskVersion: 1, guideVersion: 1 };

const page = (before: string, rows: string) => ({
  path: 'poziomRzek.php',
  content: `${before}<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>Poziomy rzek</title>
  <link rel="stylesheet" href="styl.css">
</head>
<body>
  <main>
    <h1>Poziomy rzek</h1>
    <form method="post" action="poziomRzek.php">
      <fieldset><legend>Filtr pomiarów</legend>
        <label><input type="radio" name="poziom" value="wszystkie" checked> Wszystkie</label>
        <label><input type="radio" name="poziom" value="ostrzegawczy"> Ostrzegawczy</label>
        <label><input type="radio" name="poziom" value="alarmowy"> Alarmowy</label>
      </fieldset>
      <button type="submit">Pokaż</button>
    </form>
    <table>
      <thead><tr><th>Wodowskaz</th><th>Rzeka</th><th>Ostrzegawczy</th><th>Alarmowy</th><th>Aktualny</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </main>
</body>
</html>`,
});

const select = `<?php
$polaczenie = mysqli_connect('localhost', 'root', '', 'rzeki');
mysqli_set_charset($polaczenie, 'utf8mb4');
$pomiary = mysqli_query($polaczenie,
    "SELECT w.nazwa, w.rzeka, w.stanOstrzegawczy, w.stanAlarmowy, p.stanWody
    FROM wodowskazy w JOIN pomiary p ON w.id = p.wodowskazy_id
    WHERE p.dataPomiaru = '2022-05-05'"
);
?>
`;

const render = `        <?php if (isset($pomiary) && $pomiary instanceof mysqli_result): ?>
          <?php while ($pomiar = mysqli_fetch_assoc($pomiary)): ?>
            <tr>
              <td><?= htmlspecialchars($pomiar['nazwa'], ENT_QUOTES, 'UTF-8') ?></td>
              <td><?= htmlspecialchars($pomiar['rzeka'], ENT_QUOTES, 'UTF-8') ?></td>
              <td><?= (int) $pomiar['stanOstrzegawczy'] ?></td>
              <td><?= (int) $pomiar['stanAlarmowy'] ?></td>
              <td><?= (int) $pomiar['stanWody'] ?></td>
            </tr>
          <?php endwhile; ?>
        <?php endif; ?>`;

export const phpSqlCourse: TopicCourse = {
  id: 'php-sql',
  title: 'PHP z SQL',
  description: 'Zaimportuj bazę, przygotuj zapytania i połącz formularz PHP z wynikami.',
  help: { href: XAMPP_START, label: 'Uruchom PHP i MariaDB w XAMPP' },
  lessons: [
    {
      id: 'baza',
      title: 'Przygotuj lokalną bazę rzeki',
      explanation:
        'Uruchom Apache i MariaDB w XAMPP. Pobierz materiały z karty arkusza, wypakuj baza.sql i zaimportuj plik w phpMyAdmin. Sprawdź liczbę rekordów i polskie znaki.',
      reading: { book: 'php', chapter: 'xampp', label: 'PHP i MariaDB w XAMPP' },
      paper: { ...rzeki, page: 2, step: 'database' },
    },
    {
      id: 'zapytania',
      title: 'Wybierz, połącz i pogrupuj dane',
      explanation:
        'Zacznij od SELECT i warunku WHERE. Połącz pomiary z wodowskazami po kluczu, a do zestawienia średnich użyj GROUP BY. Wykonaj zapytania w phpMyAdmin i zachowaj je w pliku.',
      reading: { book: 'sql', chapter: 'relacje', label: 'Klucze i łączenie tabel' },
      paper: { ...rzeki, page: 2, step: 'queries' },
    },
    {
      id: 'post',
      title: 'Odczytaj filtr z formularza POST',
      explanation:
        'Nazwa pola w formularzu jest kluczem w tablicy $_POST. Dopuść tylko trzy wartości z formularza. Sprawdź przypadek pierwszej wizyty, gdy użytkownik niczego jeszcze nie wysłał.',
      reading: { book: 'php', chapter: 'formularze', label: 'Przesyłanie formularza metodą POST' },
      paper: { ...rzeki, page: 4, step: 'php-form', activity: 'read-option' },
    },
    {
      id: 'wyniki',
      title: 'Zacznij tabelę wyników',
      explanation:
        'Połączenie oraz zapytanie są gotowe. Dodaj pętlę w tbody, żeby każdy rekord tworzył jeden wiersz. Podręcznik pokazuje też, jak bezpiecznie wypełniać komórki tekstem z bazy.',
      reading: { book: 'php', chapter: 'wyniki', label: 'Wyświetlanie wyników w PHP' },
      paper: { ...rzeki, page: 4, step: 'php-rows', activity: 'row-loop' },
      starter: [page(select, '        <!-- Dodaj pętlę oraz wiersze z danymi. -->')],
    },
  ],
  project: {
    id: 'projekt',
    title: 'Połącz filtr formularza z bazą w Poziomach rzek',
    explanation:
      'Formularz i tabela są gotowe. Dodaj połączenie z lokalną bazą i przygotuj zapytanie zależne od filtra POST. W XAMPP sprawdź kolejno 17, 5 i 1 wiersz oraz powrót do 17 po zmianie na Wszystkie.',
    reading: { book: 'php', chapter: 'polaczenie', label: 'Połączenie PHP z MariaDB' },
    paper: { ...rzeki, page: 4, step: 'php-form' },
    starter: [page('', render)],
  },
};
