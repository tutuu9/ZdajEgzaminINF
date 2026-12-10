import type { StudyProjectFixture } from './projects.js';

/** Private independent code examples; real images and evidence are intentionally absent. */
const manualAssets = [
  'dettifoss.jpg',
  'godafoss.jpg',
  'hekla.jpg',
  'husavik.jpg',
  'import.jpg',
  'kirkjuffel.jpg',
  'kw1.png',
  'kw2.png',
  'kw3.png',
  'kw4.png',
  'maskonur.jpg',
  'Seljalandsfoss.jpg',
  'Skogafoss.jpg',
  'Strokkur.jpg',
];

const queries = `SELECT idObiekt, plik, nazwa FROM obiekty WHERE panstwo = 'Islandia';
SELECT plik, nazwa, nazwaCechy, wartoscCechy, opis, rodzaj FROM obiekty JOIN rodzaje ON obiekty.idRodzaj = rodzaje.idRodzaj WHERE idObiekt = 46;
SELECT nazwa FROM obiekty WHERE idRodzaj = 10 AND panstwo = 'Islandia';
SELECT rodzaj, COUNT(obiekty.idObiekt) AS 'Liczba obiektów' FROM rodzaje JOIN obiekty ON rodzaje.idRodzaj = obiekty.idRodzaj GROUP BY rodzaj;`;

const mysqliHead = `<?php
$polaczenie = mysqli_connect('localhost', 'root', '', 'islandia');
mysqli_set_charset($polaczenie, 'utf8mb4');
?>
<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<title>Islandia</title>
<link rel="stylesheet" href="styl.css">
</head>
<body>
<header><h1><a href="islandia.php">Zwiedzaj Islandię</a></h1></header>
<aside>
<h3>Do zwiedzania</h3>
<ul>
<li>Wodospady:
<ol>
<?php
$wodospady = mysqli_query($polaczenie, "SELECT nazwa FROM obiekty WHERE idRodzaj = 10 AND panstwo = 'Islandia'");
while ($obiekt = mysqli_fetch_assoc($wodospady)) {
    echo '<li>' . htmlspecialchars($obiekt['nazwa']) . '</li>';
}
?>
</ol>
</li>
<li>Siedliska zwierząt:
<ol>
<?php
$siedliska = mysqli_query($polaczenie, "SELECT nazwa FROM obiekty WHERE idRodzaj = 14 AND panstwo = 'Islandia'");
while ($obiekt = mysqli_fetch_assoc($siedliska)) {
    echo '<li>' . htmlspecialchars($obiekt['nazwa']) . '</li>';
}
?>
</ol>
</li>
</ul>
</aside>
`;

const mysqliFooter = `<footer>
<hr>
<p>Autor: 00000000000</p>
</footer>
<?php mysqli_close($polaczenie); ?>
</body>
</html>`;

const mysqliGallery = `${mysqliHead}<main>
<h2>Galeria</h2>
<section>
<?php
$galeria = mysqli_query($polaczenie, "SELECT idObiekt, plik, nazwa FROM obiekty WHERE panstwo = 'Islandia'");
while ($obiekt = mysqli_fetch_assoc($galeria)) {
    $nazwa = htmlspecialchars($obiekt['nazwa']);
    echo '<a href="obiekty.php?id=' . (int) $obiekt['idObiekt'] . '">';
    echo '<img class="miniatury" src="' . htmlspecialchars($obiekt['plik']) . '" alt="' . $nazwa . '" title="' . $nazwa . '">';
    echo '</a>';
}
?>
</section>
</main>
${mysqliFooter}`;

const mysqliPlace = `${mysqliHead}<main>
<h2>Opis miejsca</h2>
<section>
<?php
if (isset($_GET['id'])) {
    $id = (int) $_GET['id'];
    $miejsce = mysqli_query($polaczenie, "SELECT plik, nazwa, nazwaCechy, wartoscCechy, opis, rodzaj FROM obiekty JOIN rodzaje ON obiekty.idRodzaj = rodzaje.idRodzaj WHERE idObiekt = $id");
    $obiekt = mysqli_fetch_assoc($miejsce);
    if ($obiekt) {
        echo '<img src="' . htmlspecialchars($obiekt['plik']) . '" alt="' . htmlspecialchars($obiekt['nazwa']) . '">';
        echo '<h2>' . htmlspecialchars($obiekt['nazwa']) . '</h2>';
        echo '<h3>' . htmlspecialchars($obiekt['rodzaj']) . '</h3>';
        echo '<p>' . htmlspecialchars($obiekt['nazwaCechy']) . ': ' . (int) $obiekt['wartoscCechy'] . '</p>';
        echo '<p>' . htmlspecialchars($obiekt['opis']) . '</p>';
    }
}
?>
</section>
</main>
${mysqliFooter}`;

const floatCss = `* { font-family: 'Comic Sans MS', sans-serif; }
header, main { width: 70%; text-align: center; float: left; }
header, aside { background-color: PaleTurquoise; border-radius: 20px; }
header { height: 100px; padding: 2%; }
aside { float: right; width: 25%; height: 700px; line-height: 2; }
footer { clear: both; padding-top: 10px; }
section { border: 1px dashed DimGray; margin: 10px 50px; height: 400px; overflow: auto; }
.miniatury { height: 200px; padding: 10px; opacity: 0.8; transition: opacity 1s; }
.miniatury:hover { opacity: 1; }`;

// A separately authored implementation: PDO with all queries before the markup, a grid
// layout with the side block last in the source and a different GET parameter name.
const pdoTop = `<?php
$db = new PDO('mysql:host=localhost;dbname=islandia;charset=utf8mb4', 'root', '', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
function escaped($value) { return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8'); }
$waterfalls = $db->query("SELECT nazwa FROM obiekty WHERE panstwo = 'Islandia' AND idRodzaj = 10")->fetchAll(PDO::FETCH_COLUMN);
$habitats = $db->query("SELECT nazwa FROM obiekty WHERE panstwo = 'Islandia' AND idRodzaj = 14")->fetchAll(PDO::FETCH_COLUMN);
`;

const pdoHead = `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><title>Islandia</title><link href="styl.css" rel="stylesheet"></head>
<body>
<header><h1><a href="islandia.php">Zwiedzaj Islandię</a></h1></header>
`;

const pdoSide = `<aside><h3>Do zwiedzania</h3><ul>
<li>Wodospady:<ol><?php foreach ($waterfalls as $name) { ?><li><?= escaped($name) ?></li><?php } ?></ol></li>
<li>Siedliska zwierząt:<ol><?php foreach ($habitats as $name) { ?><li><?= escaped($name) ?></li><?php } ?></ol></li>
</ul></aside>
<footer><hr><p>Autor: 11111111111</p></footer>
</body></html>`;

const pdoGallery = `${pdoTop}$gallery = $db->query("SELECT idObiekt, plik, nazwa FROM obiekty WHERE panstwo = 'Islandia'")->fetchAll(PDO::FETCH_ASSOC);
$db = null;
?>
${pdoHead}<main><h2>Galeria</h2><section>
<?php foreach ($gallery as $place) { ?><a href="obiekty.php?obiekt=<?= escaped($place['idObiekt']) ?>"><img src="<?= escaped($place['plik']) ?>" alt="<?= escaped($place['nazwa']) ?>" title="<?= escaped($place['nazwa']) ?>" class="miniatury"></a><?php } ?>
</section></main>
${pdoSide}`;

const pdoPlace = `${pdoTop}$place = null;
if (isset($_GET['obiekt'])) {
    $details = $db->prepare('SELECT plik, nazwa, nazwaCechy, wartoscCechy, opis, rodzaj FROM obiekty INNER JOIN rodzaje USING (idRodzaj) WHERE idObiekt = :id');
    $details->execute(['id' => (int) $_GET['obiekt']]);
    $place = $details->fetch(PDO::FETCH_ASSOC);
}
$db = null;
?>
${pdoHead}<main><h2>Opis miejsca</h2><section>
<?php if ($place) { ?><img src="<?= escaped($place['plik']) ?>" alt="<?= escaped($place['nazwa']) ?>"><h2><?= escaped($place['nazwa']) ?></h2><h3><?= escaped($place['rodzaj']) ?></h3><p><?= escaped($place['nazwaCechy']) ?>: <?= escaped($place['wartoscCechy']) ?></p><p><?= escaped($place['opis']) ?></p><?php } ?>
</section></main>
${pdoSide}`;

const gridCss = `* { font-family: "Comic Sans MS", sans-serif; }
body { display: grid; grid-template-columns: 70% 25%; column-gap: 5%; margin: 0; }
header { grid-column: 1; grid-row: 1; height: 100px; padding: 2%; }
main { grid-column: 1; grid-row: 2; }
header, main { text-align: center; }
header, aside { background-color: #AFEEEE; border-radius: 20px; }
aside { grid-column: 2; grid-row: 1 / 3; height: 700px; line-height: 2; }
footer { grid-column: 1 / -1; padding-top: 10px; }
main section { border: 1px dashed dimgray; margin: 10px 50px 10px 50px; height: 400px; overflow: auto; }
img.miniatury { height: 200px; padding: 10px; opacity: 0.8; transition: 1s; }
img.miniatury:hover { opacity: 1; }`;

export const islandiaFixtures: StudyProjectFixture[] = [
  {
    taskId: 'inf03-01-26-06-sg',
    variant: 'mysqli-float',
    manualAssets,
    files: [
      { path: 'islandia.php', content: mysqliGallery },
      { path: 'obiekty.php', content: mysqliPlace },
      { path: 'styl.css', content: floatCss },
      { path: 'kwerendy.txt', content: queries },
      { path: 'przeglądarka.txt', content: 'Mozilla Firefox' },
    ],
  },
  {
    taskId: 'inf03-01-26-06-sg',
    variant: 'pdo-grid',
    manualAssets,
    files: [
      { path: 'islandia.php', content: pdoGallery },
      { path: 'obiekty.php', content: pdoPlace },
      { path: 'styl.css', content: gridCss },
      {
        path: 'kwerendy.txt',
        content: queries
          .replace(
            'JOIN rodzaje ON obiekty.idRodzaj = rodzaje.idRodzaj WHERE idObiekt = 46',
            'INNER JOIN rodzaje USING (idRodzaj) WHERE idObiekt = 46',
          )
          .replace("AS 'Liczba obiektów'", '"Liczba obiektów"')
          .replace('COUNT(obiekty.idObiekt)', 'COUNT(nazwa)'),
      },
      { path: 'przeglądarka.txt', content: 'Chromium' },
    ],
  },
];

export const islandiaHtmlMistakes = [
  {
    name: 'wrong language',
    activityId: 'html/document',
    content: mysqliGallery.replace('lang="pl"', 'lang="en"'),
  },
  {
    name: 'wrong stylesheet filename',
    activityId: 'html/stylesheet',
    content: mysqliGallery.replace('href="styl.css"', 'href="style.css"'),
  },
  {
    name: 'heading without the home link',
    activityId: 'content/heading',
    content: mysqliGallery.replace(
      '<h1><a href="islandia.php">Zwiedzaj Islandię</a></h1>',
      '<h1>Zwiedzaj Islandię</h1>',
    ),
  },
  {
    name: 'side block as a div',
    activityId: 'html/blocks',
    content: mysqliGallery.replace('<aside>', '<div>').replace('</aside>', '</div>'),
  },
  {
    name: 'numbered list instead of a bulleted one',
    activityId: 'content/side-list',
    content: mysqliGallery.replace('<ul>', '<ol>').replace('</ul>', '</ol>'),
  },
  {
    name: 'footer without a horizontal line',
    activityId: 'content/author',
    content: mysqliGallery.replace('<footer>\n<hr>', '<footer>'),
  },
];
