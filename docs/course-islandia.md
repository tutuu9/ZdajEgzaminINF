# Islandia cumulative course

This course adapts **INF.03-01-26.06-SG**, June 2026, Formuła 2019, 150 minutes. Guide `islandia-study`, task `inf03-01-26-06-sg`, task version 1, guide version 1. The explanations are independent teaching material; the original paper remains the specification and no official grading is implied.

The initial files are a minimal HTML scaffold in **`islandia.php`**, plus empty `obiekty.php`, `styl.css`, `kwerendy.txt` and `przeglądarka.txt`. The learner builds the shared blocks in `islandia.php` first and creates `obiekty.php` from a copy of it, because both pages share the head, header, side block with scripts 1 and 2, footer and connection. Every action edits the same project. Examples indicate their insertion location, never reinitialize files and never insert themselves. All activity-to-PDF references are recorded by `project.coverage`.

## Requirement map

| PDF page | Sections                  | Requirements covered                                                                                                                                                                                                                                            |
| -------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3        | `html`, `content`         | HTML5, Polish language/encoding, exact filenames, title, external CSS, semantic header/aside/main→section/footer, h1 linking to islandia.php, the bulleted list with two nested ol, Galeria and the footer line and signature                                   |
| 4        | `layout`, `section`       | Comic Sans MS with sans-serif fallback, PaleTurquoise and 20 px corners, 70%/25% widths, heights, header padding, footer padding-top only, block layout of illustration 4, dashed DimGray section with overflow auto, class miniatury with transition and hover |
| 2        | `database`, `queries`     | Unpacking, database/collation, import and JPEG evidence, the four cumulative SQL queries (filter, relation, two conditions, COUNT with alias and GROUP BY) and separate full-screen PNG screenshots                                                             |
| 4–5      | `php-side`, `php-gallery` | Connection, scripts 1 and 2 as list items, script 3 as image links with a GET parameter equal to idObiekt, final connection close and manual behavioural checks                                                                                                 |
| 3–5      | `place`                   | obiekty.php from the shared blocks, Opis miejsca, reading the id from `$_GET` and script 4 output                                                                                                                                                               |
| 6        | `delivery`                | Actual browser name, all nineteen deliverables, own screenshots, readable local/exported copy                                                                                                                                                                   |

The tables used are `kontynenty(idKontynent, nazwa)`, `rodzaje(idRodzaj, rodzaj)` and `obiekty(idObiekt, idKontynent, idRodzaj, nazwa, opis, plik, nazwaCechy, wartoscCechy, panstwo)`; `baza1.sql` also holds `osiagniecia` and `turysci`, which the paper does not use. The relation is `obiekty.idRodzaj = rodzaje.idRodzaj`. Query 1 returns nine Icelandic objects (ids 46–54); query 2 returns Strokkur (gorące źródło); query 3 returns Skogafoss, Seljalandsfoss, Godafoss and Dettifoss; query 4 returns eight kinds, for example wodospad 12 and szczyt 4 (rzeka has no objects, so an inner join leaves it out). Script 2 is query 3 with `idRodzaj = 14` (Fuglaskoðunarhús and Siedlisko wielorybów). The code examples cast the GET id to an integer before it reaches SQL and escape database values with `htmlspecialchars`. There is no image-editing task: the nine photographs are handed in unchanged.

## Source verification

Verified **2026-12-10** against the actual downloaded paper, criteria and archive contents. Cover and criteria codes were checked in the text layers. Files are third-party archive copies with unknown republication rights; both PDFs carry an arkusze.pl footer. No authoritative CKE byte hashes were found; byte identity with an official-hosted original is not claimed.

- [Source catalogue](https://arkusze.pl/egzamin-zawodowy-inf-03-2026-czerwiec/)
- [Task paper copy](https://arkusze.pl/zawodowy/inf03-2026-czerwiec-egzamin-zawodowy-praktyczny.pdf)
- [Input archive copy](https://arkusze.pl/zawodowy/inf03-2026-czerwiec-egzamin-zawodowy-praktyczny-zalaczniki.zip), holding the files already extracted from `pliki1.7z`; public exam password `isLandi@`.
- [Criteria copy](https://arkusze.pl/zawodowy/inf03-2026-czerwiec-egzamin-zawodowy-praktyczny-zasady-oceniania.pdf)

| Artifact                | SHA-256                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| Paper                   | `8cb2e1fe35fcf4c82946375da9df6903414d35e3fd9bff494f986f8640c1a7b0` |
| Archive (713,877 bytes) | `452de047385bc6a732fb56b043fed2c5ff7a92e68bbb38e2f7fdf4c76a980630` |
| Criteria                | `a485a7d0e4003d509fbdbf87d159a1705a3a7be3fe20ad865959065852646942` |

Archive inspection found ten regular files (11 entries with the directory), 725,258 expanded bytes, no traversal/link/nested archive or duplicate/case-colliding paths. Per-file hashes are in the [source inventory](sources/islandia-2026.json); for example `baza1.sql` is `8c17673145575b5b679f9ced69ddf0d0b697d3e136e64fef1897efabbe1e40a3` and `Strokkur.jpg` `70e984eb2fc5b12d665f7e32a9dd40fb0f8472c5b49082d8527974d56c2090e0`. Seven photographs are 640×427; `Seljalandsfoss.jpg` is 450×640 and `Skogafoss.jpg` 427×640. Originals and research renders stay in ignored temporary storage. No input SQL or code was executed as part of source inspection.

## Marking criteria

The catalogue record holds the 37 criteria rows (R.1 6, R.2 9, R.3 5, R.4 10, R.5 7) as short paraphrases with page references. Seventeen rows can be confirmed by browser-local probes from the static HTML of `islandia.php`, the stylesheet rules and the query file; the rest are manual. Rows 2.1–2.7 may be met on either page; a row met only on `obiekty.php` stays with the learner. See [checking](checking.md#marking-criteria-in-the-exam-report).

## Validation boundary

PHP, SQL, screenshot authenticity and layout interpretation are manual checks. The HTML and selected CSS checks apply before PHP is added; the client then intentionally requires local inspection rather than executing templates. A manual confirmation is not an automatic pass or CKE score.

The private fixtures provide independent MySQLi/float and PDO/grid implementations with different GET parameter names. Original images and screenshots are explicitly absent manual assets. Content tests parse both pages' PHP syntax without execution, accept both static HTML structures, check cumulative coverage/minimal starter files, and reject targeted wrong-language, wrong-stylesheet, missing home link, non-semantic side block, numbered outer list and missing footer line mistakes. They do not prove live PHP/database behaviour. Run `npx vitest run tests/new-php-study-content.test.ts tests/exam-criteria.test.ts` for these checks.
