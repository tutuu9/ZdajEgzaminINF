import type { StudyProjectFixture } from './projects.js';

/** Private independent code examples; real graphic edits and evidence are intentionally absent. */
const manualAssets = [
  'Czarodziejka.jpg',
  'import.png',
  'kalipso.jpg',
  'katedra.jpg',
  'krokodyl.jpg',
  'kw1.jpg',
  'kw2.jpg',
  'kw3.jpg',
  'kw4.jpg',
  'Mag.jpg',
  'NieznanyLad.jpg',
  'Persja.jpg',
  'WyprawaNaKsiezyc.jpg',
  'zamczysko.jpg',
];

const queries = `SELECT id, nazwa, zdjecie FROM gry;
SELECT nazwa, LEFT(opis, 100), punkty, cena FROM gry WHERE id = 1;
SELECT nazwa, punkty FROM gry ORDER BY punkty DESC LIMIT 5;
INSERT INTO gry (nazwa, opis, punkty, cena, zdjecie) VALUES ('Zamczysko', 'Na odludziu stoi opuszczone zamczysko, w którym znajduje się skarb strzeżony przez złowrogie demony i duchy', 200, 50, 'zamczysko.jpg');`;

const mysqliPage = `<?php
$polaczenie = mysqli_connect('localhost', 'root', '', 'gry');
mysqli_set_charset($polaczenie, 'utf8mb4');
if (!empty($_POST['nazwa'])) {
    $dodawanie = mysqli_prepare($polaczenie, 'INSERT INTO gry (nazwa, opis, punkty, cena, zdjecie) VALUES (?, ?, 0, ?, ?)');
    $cena = (float) ($_POST['cena'] ?? 0);
    mysqli_stmt_bind_param($dodawanie, 'ssds', $_POST['nazwa'], $_POST['opis'], $cena, $_POST['zdjecie']);
    mysqli_stmt_execute($dodawanie);
}
?>
<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<title>Gry komputerowe</title>
<link rel="stylesheet" href="styl.css">
</head>
<body>
<header><h1>Ranking gier komputerowych</h1></header>
<section id="lewa">
<h3>Top 5 gier w tym miesiącu</h3>
<ul>
<?php
$ranking = mysqli_query($polaczenie, 'SELECT nazwa, punkty FROM gry ORDER BY punkty DESC LIMIT 5');
while ($gra = mysqli_fetch_assoc($ranking)) {
    echo '<li>' . htmlspecialchars($gra['nazwa']) . ' <span class="punkty">' . (int) $gra['punkty'] . '</span></li>';
}
?>
</ul>
<h3>Nasz sklep</h3>
<a href="http://sklep.gry.pl">Tu kupisz gry</a>
<h3>Stronę wykonał</h3>
<p>00000000000</p>
</section>
<section id="srodek">
<?php
$listaGier = mysqli_query($polaczenie, 'SELECT id, nazwa, zdjecie FROM gry');
while ($gra = mysqli_fetch_assoc($listaGier)) {
    $nazwa = htmlspecialchars($gra['nazwa']);
    echo '<div class="gra"><img src="' . htmlspecialchars($gra['zdjecie']) . '" alt="' . $nazwa . '" title="' . (int) $gra['id'] . '"><p>' . $nazwa . '</p></div>';
}
?>
</section>
<section id="prawa">
<h3>Dodaj nową grę</h3>
<form method="post" action="gry.php">
<label for="nazwa">nazwa</label><br><input type="text" id="nazwa" name="nazwa"><br>
<label for="opis">opis</label><br><input type="text" id="opis" name="opis"><br>
<label for="cena">cena</label><br><input type="text" id="cena" name="cena"><br>
<label for="zdjecie">zdjęcie</label><br><input type="text" id="zdjecie" name="zdjecie"><br>
<button type="submit">DODAJ</button>
</form>
</section>
<footer>
<form method="post" action="gry.php">
<input type="text" name="id">
<button type="submit">Pokaż opis</button>
</form>
<?php
if (!empty($_POST['id'])) {
    $id = (int) $_POST['id'];
    $wynik = mysqli_query($polaczenie, "SELECT nazwa, LEFT(opis, 100) AS opis, punkty, cena FROM gry WHERE id = $id");
    $gra = mysqli_fetch_assoc($wynik);
    if ($gra) {
        echo '<h2>' . htmlspecialchars($gra['nazwa']) . ', ' . (int) $gra['punkty'] . ' punktów, ' . $gra['cena'] . ' zł</h2>';
        echo '<p>' . htmlspecialchars($gra['opis']) . '</p>';
    }
}
?>
</footer>
<?php mysqli_close($polaczenie); ?>
</body>
</html>`;

const floatCss = `* { font-family: Garamond, serif; color: white; }
header { background-color: Indigo; text-align: center; padding: 2px; }
#lewa, #prawa { background-color: Indigo; height: 600px; }
#srodek { background-color: black; height: 600px; overflow: scroll; }
footer { background-color: Indigo; height: 150px; clear: both; }
.punkty { background-color: Tomato; border-radius: 50%; padding: 5px; }
li { padding: 5px; }
.gra { display: inline-block; text-align: center; padding: 3px; }
input { margin: 10px; color: Indigo; }
@media (min-width: 801px) {
  section { float: left; }
  #lewa, #prawa { width: 20%; }
  #srodek { width: 60%; }
}`;

// A separately authored implementation: PDO, a flex row, classes on the sections and a
// narrow-screen media query instead of a wide-screen one.
const pdoPage = `<?php
$connection = new PDO('mysql:host=localhost;dbname=gry;charset=utf8mb4', 'root', '', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
if (isset($_POST['title']) && $_POST['title'] !== '') {
    $insert = $connection->prepare('INSERT INTO gry (nazwa, opis, punkty, cena, zdjecie) VALUES (:title, :description, 0, :price, :image)');
    $insert->execute([
        'title' => $_POST['title'],
        'description' => $_POST['description'] ?? '',
        'price' => (float) ($_POST['price'] ?? 0),
        'image' => $_POST['image'] ?? '',
    ]);
}
function escaped($value) { return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8'); }
$topGames = $connection->query('SELECT nazwa, punkty FROM gry ORDER BY punkty DESC LIMIT 5')->fetchAll(PDO::FETCH_ASSOC);
$allGames = $connection->query('SELECT id, nazwa, zdjecie FROM gry')->fetchAll(PDO::FETCH_ASSOC);
$selectedGame = null;
if (isset($_POST['gameId']) && $_POST['gameId'] !== '') {
    $details = $connection->prepare('SELECT nazwa, LEFT(opis, 100) AS opis, punkty, cena FROM gry WHERE id = :id');
    $details->execute(['id' => (int) $_POST['gameId']]);
    $selectedGame = $details->fetch(PDO::FETCH_ASSOC);
}
$connection = null;
?>
<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><title>Gry komputerowe</title><link href="styl.css" rel="stylesheet"></head>
<body>
<header><h1>Ranking gier komputerowych</h1></header>
<div class="row">
<section class="side"><h3>Top 5 gier w tym miesiącu</h3><ul>
<?php foreach ($topGames as $game) { ?><li><?= escaped($game['nazwa']) ?> <span class="score"><?= escaped($game['punkty']) ?></span></li><?php } ?>
</ul><h3>Nasz sklep</h3><a href="http://sklep.gry.pl">Tu kupisz gry</a><h3>Stronę wykonał</h3><p>11111111111</p></section>
<section class="games">
<?php foreach ($allGames as $game) { ?><div class="game"><img src="<?= escaped($game['zdjecie']) ?>" alt="<?= escaped($game['nazwa']) ?>" title="<?= escaped($game['id']) ?>"><p><?= escaped($game['nazwa']) ?></p></div><?php } ?>
</section>
<section class="side"><h3>Dodaj nową grę</h3><form method="POST">
<label>nazwa<br><input name="title"></label><br><label>opis<br><input name="description"></label><br>
<label>cena<br><input name="price"></label><br><label>zdjęcie<br><input name="image"></label><br>
<input type="submit" value="DODAJ"></form></section>
</div>
<footer><form method="POST"><input name="gameId"><input type="submit" value="Pokaż opis"></form>
<?php if ($selectedGame) { ?><h2><?= escaped($selectedGame['nazwa']) ?>, <?= escaped($selectedGame['punkty']) ?> punktów, <?= escaped($selectedGame['cena']) ?> zł</h2><p><?= escaped($selectedGame['opis']) ?></p><?php } ?>
</footer>
</body></html>`;

const flexCss = `* { font-family: Garamond; color: #FFFFFF; }
body { margin: 0; }
header { background: Indigo; text-align: center; padding: 2px; }
.row { display: flex; }
.side { background: Indigo; height: 600px; width: 20%; }
.games { background: #000; height: 600px; width: 60%; overflow: scroll; }
footer { background: Indigo; height: 150px; }
.score { background: Tomato; border-radius: 50%; padding: 5px; }
li { padding: 5px; }
.game { display: inline-block; text-align: center; padding: 3px; }
input { margin: 10px; color: Indigo; }
@media all and (max-width: 800px) {
  .row { display: block; }
  .side, .games { width: auto; }
}`;

export const gryFixtures: StudyProjectFixture[] = [
  {
    taskId: 'inf03-01-25-06-sg',
    variant: 'mysqli-float-wide-media',
    manualAssets,
    files: [
      { path: 'gry.php', content: mysqliPage },
      { path: 'styl.css', content: floatCss },
      { path: 'kwerendy.txt', content: queries },
      { path: 'przeglądarka.txt', content: 'Mozilla Firefox' },
    ],
  },
  {
    taskId: 'inf03-01-25-06-sg',
    variant: 'pdo-flex-narrow-media',
    manualAssets,
    files: [
      { path: 'gry.php', content: pdoPage },
      { path: 'styl.css', content: flexCss },
      {
        path: 'kwerendy.txt',
        content: queries
          .replace('LEFT(opis, 100)', 'SUBSTRING(opis, 1, 100)')
          .replace('INSERT INTO gry (', 'INSERT INTO `gry`('),
      },
      { path: 'przeglądarka.txt', content: 'Chromium' },
    ],
  },
];

export const gryHtmlMistakes = [
  {
    name: 'wrong language',
    activityId: 'html/document',
    content: mysqliPage.replace('lang="pl"', 'lang="en"'),
  },
  {
    name: 'wrong stylesheet filename',
    activityId: 'html/stylesheet',
    content: mysqliPage.replace('href="styl.css"', 'href="style.css"'),
  },
  {
    name: 'wrong page heading',
    activityId: 'html/header',
    content: mysqliPage.replace('Ranking gier komputerowych', 'Gry komputerowe'),
  },
  {
    name: 'wrong shop address',
    activityId: 'left/shop-link',
    content: mysqliPage.replace('href="http://sklep.gry.pl"', 'href="http://gry.pl"'),
  },
  {
    name: 'GET instead of POST in the footer',
    activityId: 'forms/show-form',
    content: mysqliPage.replace(
      '<footer>\n<form method="post"',
      '<footer>\n<form method="get"',
    ),
  },
  {
    name: 'missing title on the add form',
    activityId: 'forms/add-title',
    content: mysqliPage.replace('<h3>Dodaj nową grę</h3>', '<h4>Dodaj nową grę</h4>'),
  },
];
