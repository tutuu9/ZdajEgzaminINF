# Gry komputerowe cumulative course

This course adapts **INF.03-01-25.06-SG**, June 2025, Formuła 2019, 150 minutes. Guide `gry-komputerowe-study`, task `inf03-01-25-06-sg`, task version 1, guide version 1. The explanations are independent teaching material; the original paper remains the specification and no official grading is implied.

The initial files are a minimal HTML scaffold in **`gry.php`**, plus empty `styl.css`, `kwerendy.txt` and `przeglądarka.txt`. Every action edits the same project. Examples indicate their insertion location, never reinitialize files and never insert themselves. All activity-to-PDF references are recorded by `project.coverage`.

## Requirement map

| PDF page | Sections                 | Requirements covered                                                                                                                                                                                  |
| -------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3        | `html`                   | HTML5, Polish language/encoding, exact filename, title, external CSS, header, three sections and footer                                                                                               |
| 3        | `left`, `forms`          | Top 5 heading and list, shop link `http://sklep.gry.pl`, author paragraph; the add form (four labelled fields, DODAJ, same-page POST); the footer form with one field and Pokaż opis                  |
| 4        | `layout`, `details`      | Garamond/white, Indigo header/side sections/footer, black scrolling middle, 20/60/20 split above 800 px and stacked below, Tomato points mark, list padding, game blocks side by side and field style |
| 3        | `graphics`               | Unpacking the input and scaling `zamczysko.jpg` (640 × 360) to width 550 with proportions kept                                                                                                        |
| 2        | `database`, `queries`    | Database/collation, import and PNG evidence, the four cumulative SQL queries and separate full-screen JPEG screenshots                                                                                |
| 4        | `php-lists`, `php-forms` | Connection, Top 5 list items, game blocks, description by entered id, adding a game with 0 points, final connection close and manual behavioural checks                                               |
| 5        | `delivery`               | Actual browser name, all eighteen deliverables, own screenshots, readable local/exported copy                                                                                                         |

The input schema is `gry(id, nazwa, opis, punkty, cena, zdjecie)` with eight rows and an AUTO_INCREMENT key. Query 1 lists id, name and image; query 2 returns the name, the first 100 characters of the description (`LEFT(opis, 100)`), points and price for id 1 (Czarodziejka, 45 points, 100 zł); query 3 is the five games with the most points (Mag, 357 first); query 4 inserts the `rekord.txt` record (Zamczysko, 200 zł, 50 points, `zamczysko.jpg`) without an explicit id. `rekord.txt` is Windows-1250 encoded, so the Polish description must be read with that encoding. The add form stores 0 points as the paper requires; the code example uses a prepared statement and the description example casts the entered id to an integer rather than appending raw POST values to SQL.

## Source verification

Verified **2026-12-10** against the actual downloaded paper, criteria and archive contents. Cover and criteria codes were checked in the text layers. Files are third-party archive copies with unknown republication rights; both PDFs carry an arkusze.pl footer and the paper ends with an added arkusze.pl page. No authoritative CKE byte hashes were found; byte identity with an official-hosted original is not claimed.

- [Source catalogue](https://arkusze.pl/egzamin-zawodowy-inf-03-2025-czerwiec/)
- [Task paper copy](https://arkusze.pl/zawodowy/inf03-2025-czerwiec-egzamin-zawodowy-praktyczny.pdf)
- [Input archive copy](https://arkusze.pl/zawodowy/inf03-2025-czerwiec-egzamin-zawodowy-praktyczny-zalaczniki.zip), holding the files already extracted from `pliki1.7z`; public exam password `Gry&KomputErowE`.
- [Criteria copy](https://arkusze.pl/zawodowy/inf03-2025-czerwiec-egzamin-zawodowy-praktyczny-zasady-oceniania.pdf)

| Artifact                | SHA-256                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| Paper                   | `c6120aa960e608621cd90a512c7d94d590531f065005ca2c3b4042e49b1ee2a2` |
| Archive (471,459 bytes) | `0dee1fe34b66a5defee8441e6518903119fdc7ad307e3db1075f89fa97c2e84d` |
| Criteria                | `8edf988c86e910bd8e6ac7fe0f04f939f77b04a7456ceb2bd1ba424f2aaabcd0` |

Archive inspection found eleven regular files (14 entries with directories), 474,347 expanded bytes, no traversal/link/nested archive or duplicate/case-colliding paths. Per-file hashes are in the [source inventory](sources/gry-2025.json); for example `baza.sql` is `140d44ff0d49a4a955960da09c8ce4ba3fd37785f68b1777790452c16b2609d6`, `rekord.txt` `cfc28ab434e8031a5aa06d363981b61525a86e9d0a8fdc98f0213913d124623d` and `zamczysko.jpg` `d79a11a59b89954efe42d34d545eb667c50e726f7c0e38a6891cab28daf38b67`. Original image sizes are 300×423 (`Czarodziejka.jpg`), 300×169 (`kalipso.jpg`), 300×220 (`katedra.jpg`), 500×395 (`krokodyl.jpg`), 300×206 (`Mag.jpg`), 450×253 (`NieznanyLad.jpg`), 308×200 (`Persja.jpg`), 200×282 (`WyprawaNaKsiezyc.jpg`) and 640×360 (`zamczysko.jpg`). Originals and research renders stay in ignored temporary storage. No input SQL or code was executed as part of source inspection.

## Marking criteria

The catalogue record holds the 41 criteria rows (R.1 6, R.2 10, R.3 5, R.4 10, R.5 10) as short paraphrases with page references. Twelve rows have browser-local probes that can confirm them from the static HTML and measured CSS; the rest are manual. See [checking](checking.md#marking-criteria-in-the-exam-report).

## Validation boundary

PHP, SQL, image scaling, screenshot authenticity and layout interpretation are manual checks. The HTML and selected CSS checks apply before PHP is added; the client then intentionally requires local inspection rather than executing templates. A manual confirmation is not an automatic pass or CKE score.

The private fixtures provide independent MySQLi/float/wide-media and PDO/flex/narrow-media implementations. Original images and screenshots are explicitly absent manual assets. Content tests parse PHP syntax without execution, accept both static HTML structures, check cumulative coverage/minimal starter files, and reject targeted missing-doctype, missing-stylesheet, missing-header, wrong-link, GET footer form and wrong-heading mistakes. They do not prove live PHP/database behaviour or perform raster edits. Run `npx vitest run tests/new-php-study-content.test.ts tests/exam-criteria.test.ts` for these checks.
