import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CatalogEntry, CriterionProbe, ProjectFile } from '@zdaj/shared';
import { catalog } from '../packages/content/src/catalog';
import { validateContent } from '../apps/api/src/validation';
import {
  canonicalCssToken,
  evaluateCriteria,
  evaluateProbe,
  normalizeText,
  resultsFromCriteria,
  splitSelectors,
  summarizeCriteria,
  withDecision,
} from '../apps/web/src/exam-criteria';
import { loadReview } from '../apps/web/src/exam-report';
import { rzekiFixtures, rzekiHtmlMistakes } from '../fixtures/study/rzeki';
import { chatFixtures, chatHtmlMistakes } from '../fixtures/study/chat';
import { firmaFixtures, firmaHtmlMistakes } from '../fixtures/study/firma';
import { salonFixtures, salonHtmlMistakes } from '../fixtures/study/salon';
import { motocykleFixtures, motocykleHtmlMistakes } from '../fixtures/study/motocykle';
import { systemyFixtures, systemyHtmlMistakes } from '../fixtures/study/systemy';
import { paneleFixtures, paneleHtmlMistakes } from '../fixtures/study/panele';
import { gryFixtures } from '../fixtures/study/gry';
import { islandiaFixtures } from '../fixtures/study/islandia';
import { validStudyProjects } from '../fixtures/study/projects';

const rzeki = catalog.find((entry) => entry.id === 'inf03-03-24-06-sg')!;
const criteria = rzeki.criteria!;
// 1 × 1 PNG.
const png =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const correctPage = `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Poziomy rzek</title>
  <link rel="stylesheet" href="styl.css">
</head>
<body>
  <header>
    <section id="baner1"><img src="obraz1.png" alt="Mapa Polski"></section>
    <section id="baner2"><h1>Rzeki w województwie dolnośląskim</h1></section>
  </header>
  <nav>
    <form method="post" action="poziomRzek.php">
      <input type="radio" name="opcja" value="1" id="o1"><label for="o1" class="opis">Wszystkie</label>
      <input type="radio" name="opcja" value="2" id="o2"><label for="o2" class="opis">Ponad stan ostrzegawczy</label>
      <input type="radio" name="opcja" value="3" id="o3"><label for="o3" class="opis">Ponad stan alarmowy</label>
      <button type="submit">Pokaż</button>
    </form>
  </nav>
  <main id="lewy">
    <h3>Stany na dzień 2022-05-05</h3>
    <table>
      <tr><th>Wodomierz</th><th>Rzeka</th><th>Ostrzegawczy</th><th>Alarmowy</th><th>Aktualny</th></tr>
      <?php
        $polaczenie = mysqli_connect('localhost', 'root', '', 'rzeki');
        $zapytanie = "SELECT nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody FROM wodowskazy JOIN pomiary ON wodowskazy.id = wodowskazy_id WHERE dataPomiaru = '2022-05-05'";
        if (isset($_POST['opcja']) && $_POST['opcja'] == 2) $zapytanie .= " AND stanWody > stanOstrzegawczy";
        if (isset($_POST['opcja']) && $_POST['opcja'] == 3) $zapytanie .= " AND stanWody > stanAlarmowy";
        $wynik = mysqli_query($polaczenie, $zapytanie);
        while ($wiersz = mysqli_fetch_row($wynik)) {
          echo "<tr><td>$wiersz[0]</td><td>$wiersz[1]</td><td>$wiersz[2]</td><td>$wiersz[3]</td><td>$wiersz[4]</td></tr>";
        }
      ?>
    </table>
  </main>
  <aside id="prawy">
    <h3>Informacje</h3>
    <ul><li>Brak ostrzeżeń o burzach z gradem</li><li>Smog w mieście Wrocław</li><li>Silny wiatr w Karkonoszach</li></ul>
    <h3>Średnie stany wód</h3>
    <?php
      $wynik = mysqli_query($polaczenie, "SELECT dataPomiaru, AVG(stanWody) FROM pomiary GROUP BY dataPomiaru");
      while ($wiersz = mysqli_fetch_row($wynik)) echo "<p>$wiersz[0]: $wiersz[1]</p>";
      mysqli_close($polaczenie);
    ?>
    <a href="https://komunikaty.pl">Dowiedz się więcej</a>
    <img src="obraz2.jpg" alt="rzeka">
  </aside>
  <footer><p>Stronę wykonał: 00000000000</p></footer>
</body>
</html>
`;

const correctStyle = `* { font-family: Georgia; }
#baner1, #baner2 { background-color: Navy; color: white; height: 100px; width: 50%; text-align: center; float: left; }
nav { background-color: Navy; padding: 20px; }
#lewy { background-color: Azure; width: 70%; height: 550px; float: left; }
#prawy { background-color: Azure; width: 30%; height: 550px; float: left; }
#prawy img { width: 90%; }
footer { background-color: Navy; color: white; clear: both; }
.opis { color: Silver; margin: 50px; }
.opis:hover { color: white; text-decoration: underline; }
table { width: 70%; margin: auto; border: 1px solid Navy; }
tr:hover { background-color: SkyBlue; }
`;

const correctQueries = `SELECT nazwa, rzeka, stanAlarmowy FROM wodowskazy;
SELECT nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody FROM wodowskazy JOIN pomiary ON wodowskazy.id = wodowskazy_id WHERE dataPomiaru='2022-05-05';
SELECT nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody FROM wodowskazy JOIN pomiary ON wodowskazy.id = wodowskazy_id WHERE dataPomiaru='2022-05-05' AND stanWody > stanOstrzegawczy;
SELECT dataPomiaru, AVG(stanWody) FROM pomiary GROUP BY dataPomiaru;
`;

const project = (overrides: Record<string, string> = {}): ProjectFile[] => [
  { path: 'poziomRzek.php', content: correctPage },
  { path: 'styl.css', content: correctStyle },
  { path: 'kwerendy.txt', content: correctQueries },
  { path: 'import.png', content: png, encoding: 'base64' },
  { path: 'obraz1.png', content: png, encoding: 'base64' },
  ...Object.entries(overrides).map(([path, content]) => ({ path, content })),
];
const replace = (files: ProjectFile[], path: string, content: string) =>
  files.map((file) => (file.path === path ? { ...file, content } : file));
const confirmedIds = (files: ProjectFile[]) =>
  evaluateCriteria(criteria, files)
    .filter((item) => item.confirmed)
    .map((item) => item.row.id);

const ALWAYS_CONFIRMED = [
  'R.1.2',
  'R.2.2',
  'R.2.3',
  'R.2.7',
  'R.3.2',
  'R.3.3',
  'R.3.4',
  'R.4.1',
  'R.4.8',
  'R.4.10',
];

describe('Poziomy rzek criteria record', () => {
  it('validates, pins the reviewed criteria copy and keeps the printed row numbering', () => {
    expect(() => validateContent('catalog', rzeki)).not.toThrow();
    expect(rzeki.attachments.map((attachment) => attachment.sha256)).toContain(criteria.sha256);
    expect(criteria.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 6],
      ['R.2', 10],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 8],
    ]);
    for (const group of criteria.groups) {
      expect(rzeki.handIn!.results).toContain(group.result);
      group.rows.forEach((row, index) => expect(row.id).toBe(`${group.id}.${index + 1}`));
    }
  });
  it('rejects records that do not match the entry or the contract', () => {
    const variant = (change: (entry: CatalogEntry) => void) => {
      const copy = structuredClone(rzeki);
      change(copy);
      return () => validateContent('catalog', copy);
    };
    expect(variant((entry) => (entry.criteria!.sha256 = 'a'.repeat(64)))).toThrow(/skrót/);
    expect(variant((entry) => (entry.criteria!.groups[0]!.result = 'inny rezultat'))).toThrow(
      /handIn/,
    );
    expect(variant((entry) => (entry.criteria!.groups[1]!.rows[1]!.id = 'R.2.1'))).toThrow(
      /Powtórzony/,
    );
    expect(variant((entry) => (entry.criteria!.groups[0]!.rows[0]!.id = 'R.2.11'))).toThrow(
      /nie należy/,
    );
    expect(variant((entry) => (entry.criteria!.groups[2]!.rows[0]!.confirms = true))).toThrow(
      /kontroli/,
    );
    expect(
      variant((entry) => {
        entry.criteria!.groups[0]!.rows[1]!.probes = [
          { kind: 'source', path: 'kwerendy.txt', pattern: '(', label: 'x' },
        ];
      }),
    ).toThrow(/wyrażenie/);
  });
});

describe('criteria probes on a learner project', () => {
  it('confirms the fully checkable rows of a correct solution, reading HTML outside PHP', () => {
    expect(confirmedIds(project())).toEqual(ALWAYS_CONFIRMED);
  });
  it('accepts an alternative correct solution', () => {
    const page = correctPage
      .replace('<!DOCTYPE html>', '<!doctype HTML>')
      .replace('<html lang="pl">', '<html lang="pl-PL">')
      .replace('<meta charset="UTF-8">', '<meta charset="utf-8" />')
      .replace('<form method="post" action="poziomRzek.php">', '<form method="POST">')
      .replace('<button type="submit">Pokaż</button>', '<button>Pokaż</button>')
      .replace('<a href="https://komunikaty.pl">', '<a href="https://komunikaty.pl/">')
      .replace(/<label for="(o\d)" class="opis">([^<]+)<\/label>/g, '<span class="opis">$2</span>')
      .replace('<tr><th>Wodomierz</th>', '<thead><tr><th>Wodomierz</th>')
      .replace('<th>Aktualny</th></tr>', '<th>Aktualny</th></tr></thead><tbody>')
      .replace('</table>', '</tbody></table>')
      .replace(
        "mysqli_connect('localhost', 'root', '', 'rzeki')",
        "new PDO('mysql:host=localhost;dbname=rzeki', 'root', '')",
      );
    const style = correctStyle
      .replace('* { font-family: Georgia; }', '*{font:16px "Georgia", serif}')
      .replace(
        'table { width: 70%; margin: auto; border: 1px solid Navy; }',
        'table{width:70%;margin:0 auto;border:navy solid 1px}',
      )
      .replace(
        'tr:hover { background-color: SkyBlue; }',
        'table tr:hover td { background: skyblue }',
      );
    const queries = `select nazwa, rzeka, stanAlarmowy from wodowskazy;
select nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody from wodowskazy, pomiary where wodowskazy.id = pomiary.wodowskazy_id and dataPomiaru = "2022-05-05";
select nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody from wodowskazy inner join pomiary on wodowskazy.id = pomiary.wodowskazy_id where dataPomiaru = "2022-05-05" and pomiary.stanWody > wodowskazy.stanOstrzegawczy;
select dataPomiaru, avg(stanWody) as srednia from pomiary group by dataPomiaru;
`;
    let files = replace(project(), 'poziomRzek.php', page);
    files = replace(files, 'styl.css', style);
    files = replace(files, 'kwerendy.txt', queries);
    expect(confirmedIds(files)).toEqual(ALWAYS_CONFIRMED);
    const hints = Object.fromEntries(
      evaluateCriteria(criteria, files).map((item) => [
        item.row.id,
        item.probes.map((probe) => probe.status),
      ]),
    );
    // Query hints recognise comma joins and qualified columns; PDO counts as a connection.
    expect(hints['R.1.3']![0]).toBe('passed');
    expect(hints['R.1.4']![0]).toBe('passed');
    expect(hints['R.1.5']![0]).toBe('passed');
    expect(hints['R.1.6']![0]).toBe('passed');
    expect(hints['R.5.1']).toEqual(['passed', 'passed']);
  });
  it('confirms the same rows for the independently written study fixtures', () => {
    expect(rzekiFixtures).toHaveLength(2);
    for (const fixture of rzekiFixtures)
      expect(confirmedIds(fixture.files), fixture.variant).toEqual(ALWAYS_CONFIRMED);
  });
  it('keeps mistakes from the study fixtures out of the confirmed rows', () => {
    const affected: Record<string, string | undefined> = {
      'wrong language': 'R.2.2',
      'wrong stylesheet filename': undefined,
      'GET instead of POST': 'R.3.3',
      'missing radio option': 'R.3.4',
      'ordinary cell instead of header': 'R.2.7',
      'wrong observation date': undefined,
      'missing map alternative text': undefined,
      'wrong communication URL': 'R.3.2',
    };
    const base = rzekiFixtures[0]!.files;
    for (const mistake of rzekiHtmlMistakes) {
      expect(mistake.name in affected, mistake.name).toBe(true);
      const row = affected[mistake.name];
      const files = replace(base, 'poziomRzek.php', mistake.content);
      expect(confirmedIds(files), mistake.name).toEqual(
        ALWAYS_CONFIRMED.filter((id) => id !== row),
      );
    }
  });
  it('does not confirm rows with targeted mistakes, and explains what is missing', () => {
    const mistakes: [string, string, string, string][] = [
      ['poziomRzek.php', '<title>Poziomy rzek</title>', '<title>Rzeki</title>', 'R.2.3'],
      ['poziomRzek.php', '<html lang="pl">', '<html lang="en">', 'R.2.2'],
      ['poziomRzek.php', '<!DOCTYPE html>\n', '', 'R.2.2'],
      ['poziomRzek.php', '<th>Alarmowy</th>', '<td>Alarmowy</td>', 'R.2.7'],
      ['poziomRzek.php', 'href="https://komunikaty.pl"', 'href="komunikaty.pl"', 'R.3.2'],
      ['poziomRzek.php', 'method="post"', 'method="get"', 'R.3.3'],
      ['poziomRzek.php', 'action="poziomRzek.php"', 'action="wyniki.php"', 'R.3.3'],
      ['poziomRzek.php', 'name="opcja" value="2"', 'name="opcja2" value="2"', 'R.3.4'],
      ['poziomRzek.php', '<button type="submit">', '<button type="button">', 'R.3.4'],
      ['styl.css', '* { font-family: Georgia; }', 'body { font-family: Georgia; }', 'R.4.1'],
      ['styl.css', 'border: 1px solid Navy;', 'border: 2px solid Navy;', 'R.4.8'],
      [
        'styl.css',
        'tr:hover { background-color: SkyBlue; }',
        'tr { background-color: SkyBlue; }',
        'R.4.10',
      ],
      ['kwerendy.txt', correctQueries, 'SELECT * FROM rzeki;', 'R.1.2'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = project().find((file) => file.path === path)!.content;
      expect(original, row).toContain(search);
      const files = replace(project(), path, original.replace(search, replacement));
      const evaluation = evaluateCriteria(criteria, files).find((item) => item.row.id === row)!;
      expect(evaluation.confirmed, `${row}: ${replacement}`).toBe(false);
      expect(
        evaluation.probes.some((probe) => probe.status !== 'passed'),
        row,
      ).toBe(true);
      // Every other always-confirmed row stays confirmed.
      expect(confirmedIds(files), row).toEqual(ALWAYS_CONFIRMED.filter((id) => id !== row));
    }
  });
  it('honours conditions, overrides and the table selector rule for CSS', () => {
    const probe = criteria.groups[3]!.rows[0]!.probes![0]!;
    const css = (content: string) => evaluateProbe(probe, [{ path: 'styl.css', content }]).status;
    expect(css('* { font-family: Georgia }')).toBe('passed');
    expect(css('*, body { font-family: Georgia }')).toBe('passed');
    expect(css('* { font-family: Georgia } * { font-family: Arial }')).toBe('not-found');
    expect(css('@media (min-width: 1px) { * { font-family: Georgia } }')).toBe('not-found');
    const width = criteria.groups[3]!.rows[4]!.probes![0]!;
    expect(
      evaluateProbe(width, [{ path: 'styl.css', content: '.tabela { width: 70% }' }]).status,
    ).toBe('not-found');
  });
  it('reports missing, renamed and binary files without failing the row', () => {
    const files = project().filter((file) => file.path !== 'styl.css');
    const evaluation = evaluateCriteria(criteria, [
      ...files,
      { path: 'Styl.css', content: correctStyle },
    ]);
    const r41 = evaluation.find((item) => item.row.id === 'R.4.1')!;
    expect(r41.confirmed).toBe(false);
    expect(r41.probes[0]!.evidence).toContain('„Styl.css”');
    const import1 = evaluateProbe({ kind: 'file', name: 'import.png', format: 'png' }, [
      { path: 'wyniki/import.png', content: 'not an image' },
    ]);
    expect(import1.status).toBe('not-found');
    expect(
      evaluateProbe({ kind: 'html', path: 'import.png', selector: 'p' }, project()).status,
    ).toBe('unavailable');
    expect(
      evaluateProbe({ kind: 'html', path: 'poziomRzek.php', selector: 'p[' }, project()).status,
    ).toBe('unavailable');
  });
  it('ignores tags printed by PHP when looking for literal HTML', () => {
    const probe = { kind: 'html', path: 'p.php', selector: 'td', minCount: 1 } as const;
    expect(
      evaluateProbe(probe, [
        { path: 'p.php', content: '<table><?php echo "<td>x</td>"; ?></table>' },
      ]).status,
    ).toBe('not-found');
  });
});

describe('criteria summary', () => {
  const evaluation = evaluateCriteria(criteria, project());
  it('separates platform confirmation, learner decisions and open rows', () => {
    const summary = summarizeCriteria(evaluation, { 'R.1.1': 'yes', 'R.1.3': 'no', 'R.1.2': 'no' });
    expect(summary).toEqual({
      total: 39,
      confirmed: 10,
      selfMet: 1,
      selfNotMet: 1,
      open: 27,
      threshold: 30,
    });
  });
  it('derives result reviews only for fully decided groups', () => {
    const decisions = Object.fromEntries(
      evaluation
        .filter((item) => item.group.id === 'R.1' && !item.confirmed)
        .map((item) => [item.row.id, 'yes' as const]),
    );
    expect(resultsFromCriteria(evaluation, decisions)).toEqual({
      'operacje na bazie danych': 'done',
    });
    const one = withDecision({ confirmedFiles: [], results: {} }, evaluation, 'R.1.1', 'no');
    expect(one.criteria).toEqual({ 'R.1.1': 'no' });
    expect(one.results).toEqual({});
    const groupNo = Object.fromEntries(
      evaluation
        .filter((item) => item.group.id === 'R.5')
        .map((item) => [item.row.id, 'no' as const]),
    );
    expect(resultsFromCriteria(evaluation, groupNo)['skrypt połączenia z bazą']).toBe('missing');
    expect(
      resultsFromCriteria(evaluation, { ...groupNo, 'R.5.8': 'yes' })['skrypt połączenia z bazą'],
    ).toBe('partial');
  });
});

describe('criteria helpers', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('normalises text the way the criteria allow', () => {
    expect(normalizeText('  „Średnie   STANY wód” ')).toBe('srednie stany wod');
    expect(normalizeText('Łazany')).toBe('lazany');
  });
  it('compares CSS colours by value, not by spelling', () => {
    expect(canonicalCssToken('White')).toBe('#ffffff');
    expect(canonicalCssToken('#FFF')).toBe('#ffffff');
    expect(canonicalCssToken('#FFFFFF')).toBe('#ffffff');
    expect(canonicalCssToken('DimGrey')).toBe(canonicalCssToken('dimgray'));
    expect(canonicalCssToken('10px')).toBe('10px');
    const style = (rule: string): ProjectFile[] => [{ path: 'styl.css', content: rule }];
    const probe: CriterionProbe = {
      kind: 'css',
      path: 'styl.css',
      selectors: ['body'],
      properties: ['color'],
      tokens: ['white'],
    };
    for (const rule of ['body{color:#FFF}', 'body{color:#ffffff}', 'body{color:WHITE}'])
      expect(evaluateProbe(probe, style(rule)).status, rule).toBe('passed');
    expect(evaluateProbe(probe, style('body{color:#fffffe}')).status).toBe('not-found');
  });
  it('splits grouped selectors outside brackets', () => {
    expect(splitSelectors('table tr:hover, a[title="x, y"] > b ,  *')).toEqual([
      'table tr:hover',
      'a[title="x, y"]>b',
      '*',
    ]);
  });
  it('reads reviews saved before row decisions and drops malformed decisions', () => {
    const store = new Map<string, string>([
      ['zdaj:exam-review:old', JSON.stringify({ confirmedFiles: ['kw1.jpg'], results: {} })],
      [
        'zdaj:exam-review:new',
        JSON.stringify({
          confirmedFiles: [],
          results: {},
          criteria: { 'R.1.1': 'yes', 'R.1.2': 'maybe' },
        }),
      ],
    ]);
    vi.stubGlobal('localStorage', { getItem: (key: string) => store.get(key) ?? null });
    expect(loadReview('old')).toEqual({ confirmedFiles: ['kw1.jpg'], results: {} });
    expect(loadReview('new').criteria).toEqual({ 'R.1.1': 'yes' });
  });
});

const FIRMA_CONFIRMED = ['R.2.1', 'R.2.2', 'R.2.3', 'R.2.10', 'R.3.3', 'R.4.1', 'R.4.9', 'R.4.10'];

// Salon's R.2 rows also need closed tags, which the probes do not judge.
const SALON_CONFIRMED = ['R.1.2', 'R.3.2', 'R.3.3', 'R.4.1', 'R.4.9', 'R.4.10'];

const MOTOCYKLE_CONFIRMED = ['R.1.2', 'R.2.2', 'R.2.3', 'R.2.8', 'R.4.1', 'R.4.5', 'R.4.10'];

const KURSY_CONFIRMED = [
  'R.1.2',
  'R.2.3',
  'R.2.6',
  'R.3.2',
  'R.3.3',
  'R.3.5',
  'R.4.1',
  'R.4.4',
  'R.4.5',
  'R.4.8',
  'R.4.9',
  'R.4.10',
];
const SYSTEMY_CONFIRMED = [
  'R.1.2',
  'R.2.3',
  'R.2.7',
  'R.2.9',
  'R.3.3',
  'R.3.4',
  'R.3.5',
  'R.3.7',
  'R.4.1',
  'R.4.6',
  'R.4.8',
];
const PANELE_CONFIRMED = [
  'R.1.2',
  'R.2.4',
  'R.2.7',
  'R.3.2',
  'R.3.4',
  'R.4.1',
  'R.4.4',
  'R.4.7',
  'R.4.8',
  'R.4.9',
  'R.4.10',
];
const WEDKOWANIE_CONFIRMED = [
  'R.1.2',
  'R.2.2',
  'R.2.3',
  'R.2.8',
  'R.3.2',
  'R.4.1',
  'R.4.8',
  'R.4.10',
];
const GRY_CONFIRMED = [
  'R.1.2',
  'R.2.2',
  'R.2.3',
  'R.2.4',
  'R.2.8',
  'R.3.3',
  'R.3.4',
  'R.3.5',
  'R.4.1',
  'R.4.3',
  'R.4.6',
  'R.4.7',
];
const ISLANDIA_CONFIRMED = [
  'R.1.2',
  'R.2.1',
  'R.2.2',
  'R.2.3',
  'R.2.4',
  'R.2.5',
  'R.2.6',
  'R.2.9',
  'R.3.3',
  'R.4.1',
  'R.4.2',
  'R.4.5',
  'R.4.6',
  'R.4.7',
  'R.4.8',
  'R.4.9',
  'R.4.10',
];
const kursyFixtures = validStudyProjects.filter((item) => item.taskId === 'inf03-01-25-01-sg');
const wedkowanieFixtures = validStudyProjects.filter((item) => item.taskId === 'cke-wedkowanie');

describe('criteria records on independent correct solutions', () => {
  const papers = [
    { id: 'inf03-03-24-06-sg', fixtures: rzekiFixtures, confirmed: ALWAYS_CONFIRMED },
    {
      id: 'inf03-02-24-06-sg',
      fixtures: chatFixtures,
      confirmed: ['R.1.2', 'R.2.2', 'R.2.3', 'R.4.1', 'R.4.8'],
    },
    // R.1.7 needs animacja.gif, which the code fixtures leave to the learner.
    { id: 'inf03-01-24-01-sg', fixtures: firmaFixtures, confirmed: FIRMA_CONFIRMED },
    { id: 'inf03-05-24-01-sg', fixtures: salonFixtures, confirmed: SALON_CONFIRMED },
    { id: 'inf03-01-24-06-sg', fixtures: motocykleFixtures, confirmed: MOTOCYKLE_CONFIRMED },
    { id: 'inf03-01-25-01-sg', fixtures: kursyFixtures, confirmed: KURSY_CONFIRMED },
    { id: 'inf03-06-25-01-sg', fixtures: systemyFixtures, confirmed: SYSTEMY_CONFIRMED },
    { id: 'inf03-02-25-01-sg', fixtures: paneleFixtures, confirmed: PANELE_CONFIRMED },
    { id: 'cke-wedkowanie', fixtures: wedkowanieFixtures, confirmed: WEDKOWANIE_CONFIRMED },
    { id: 'inf03-01-25-06-sg', fixtures: gryFixtures, confirmed: GRY_CONFIRMED },
    { id: 'inf03-01-26-06-sg', fixtures: islandiaFixtures, confirmed: ISLANDIA_CONFIRMED },
  ];
  it('covers every catalogue entry that has criteria', () => {
    expect(
      catalog
        .filter((entry) => entry.criteria)
        .map((entry) => entry.id)
        .sort(),
    ).toEqual(papers.map((paper) => paper.id).sort());
  });
  for (const paper of papers)
    it(`${paper.id}: confirms the expected rows and gives no misleading code hint`, () => {
      const entry = catalog.find((item) => item.id === paper.id)!;
      expect(() => validateContent('catalog', entry)).not.toThrow();
      const total = entry.criteria!.groups.flatMap((group) => group.rows).length;
      expect(total).toBeGreaterThan(30);
      expect(paper.fixtures.length).toBeGreaterThanOrEqual(2);
      for (const fixture of paper.fixtures) {
        const evaluation = evaluateCriteria(entry.criteria!, fixture.files);
        expect(
          evaluation.filter((item) => item.confirmed).map((item) => item.row.id),
          fixture.variant,
        ).toEqual(paper.confirmed);
        // Screenshots and edited images are intentionally absent from code fixtures.
        const misleading = evaluation.flatMap((item) =>
          item.probes
            .filter(
              (probe) => probe.status !== 'passed' && !probe.evidence.startsWith('Brak pliku'),
            )
            .map((probe) => `${item.row.id}: ${probe.evidence}`),
        );
        expect(misleading, fixture.variant).toEqual([]);
      }
    });
});

describe('Chat criteria', () => {
  const chat = catalog.find((entry) => entry.id === 'inf03-02-24-06-sg')!;
  const base = chatFixtures[0]!.files;
  const confirmed = (files: ProjectFile[]) =>
    evaluateCriteria(chat.criteria!, files)
      .filter((item) => item.confirmed)
      .map((item) => item.row.id);
  const all = ['R.1.2', 'R.2.2', 'R.2.3', 'R.4.1', 'R.4.8'];
  it('keeps the 2024 sample count and pins the reviewed copy', () => {
    expect(chat.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 7],
      ['R.2', 9],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 9],
    ]);
    expect(chat.attachments.map((attachment) => attachment.sha256)).toContain(
      chat.criteria!.sha256,
    );
  });
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['chat.html', '<title>Chat</title>', '<title>Rozmowa</title>', 'R.2.3'],
      ['chat.html', 'lang="pl"', 'lang="en"', 'R.2.2'],
      ['styl.css', '*{font-family:Garamond,serif}', '*{font-family:Arial}', 'R.4.1'],
      ['styl.css', 'img{border-radius:50%;', '.avatar{border-radius:50%}img{', 'R.4.8'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = base.find((file) => file.path === path)!.content;
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(all.filter((id) => id !== row));
    }
    // The course fixtures' structural mistakes concern rows the platform never confirms.
    for (const mistake of chatHtmlMistakes) {
      const original = base.find((file) => file.path === mistake.path)!.content;
      const files = replace(
        base,
        mistake.path,
        original.replace(mistake.source, mistake.replacement),
      );
      expect(confirmed(files), mistake.activityId).toEqual(all);
    }
  });
  it('finds the reply array and click handling in a separate script file', () => {
    const evaluation = evaluateCriteria(chat.criteria!, base);
    const statuses = (id: string) =>
      evaluation.find((item) => item.row.id === id)!.probes.map((probe) => probe.status);
    expect(statuses('R.5.6')).toEqual(['passed']);
    expect(statuses('R.3.4')).toEqual(['passed']);
    const shortArray = replace(
      base,
      'chat.js',
      base
        .find((file) => file.path === 'chat.js')!
        .content.replace(/\[[^\]]*\]/, '["Świetnie!", "Ja funduję bilety"]'),
    );
    expect(
      evaluateCriteria(chat.criteria!, shortArray).find((item) => item.row.id === 'R.5.6')!
        .probes[0]!.status,
    ).toBe('not-found');
  });
});

describe('Firma IT criteria', () => {
  const firma = catalog.find((entry) => entry.id === 'inf03-01-24-01-sg')!;
  const base = firmaFixtures[0]!.files;
  const confirmed = (files: ProjectFile[]) =>
    evaluateCriteria(firma.criteria!, files)
      .filter((item) => item.confirmed)
      .map((item) => item.row.id);
  it('keeps the 2024 sample count and pins the reviewed copy', () => {
    expect(firma.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 9],
      ['R.2', 10],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 8],
    ]);
    expect(firma.attachments.map((attachment) => attachment.sha256)).toContain(
      firma.criteria!.sha256,
    );
  });
  it('confirms the animation file only when a GIF is handed in', () => {
    // A 1×1 GIF89a.
    const gif = 'R0lGODlhAQABAAAAACwAAAAAAQABAAACAkQBADs=';
    const withGif = (path: string): ProjectFile[] => [
      ...base,
      { path, content: gif, encoding: 'base64' },
    ];
    expect(confirmed(withGif('animacja.gif'))).toEqual(['R.1.7', ...FIRMA_CONFIRMED]);
    expect(confirmed(withGif('animacja.png'))).toEqual(FIRMA_CONFIRMED);
  });
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['index.html', '<title>Firma IT</title>', '<title>Firma</title>', 'R.2.2'],
      ['index.html', '<link rel="icon" href="logo.png">', '', 'R.2.3'],
      ['kontakt.html', 'rows="10"', 'rows="2"', 'R.3.3'],
      ['kontakt.html', 'type="checkbox"', 'type="radio"', 'R.2.10'],
      ['styl.css', 'font-family:Helvetica', 'font-family:Arial', 'R.4.1'],
      ['styl.css', 'button{background:LightBlue', '.przycisk{background:LightBlue', 'R.4.9'],
      ['styl.css', 'border:1px solid Navy', 'border:1px dashed Navy', 'R.4.10'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = base.find((file) => file.path === path)!.content;
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(FIRMA_CONFIRMED.filter((id) => id !== row));
    }
  });
  it('maps the course fixture mistakes to their rows', () => {
    const expected: Record<string, string[]> = {
      'contact/message': FIRMA_CONFIRMED.filter((id) => id !== 'R.3.3'),
      // <b> concerns R.2.7, a row the platform never confirms.
      'common/signature': FIRMA_CONFIRMED,
      // A text field still counts as one of the three edit fields of R.2.10.
      'contact/email': FIRMA_CONFIRMED.filter((id) => id !== 'R.3.3'),
    };
    for (const mistake of firmaHtmlMistakes) {
      const original = base.find((file) => file.path === mistake.path)!.content;
      const files = replace(
        base,
        mistake.path,
        original.replace(mistake.source, mistake.replacement),
      );
      expect(confirmed(files), mistake.activityId).toEqual(expected[mistake.activityId]);
    }
    const signature = replace(
      base,
      'index.html',
      base
        .find((file) => file.path === 'index.html')!
        .content.replace('<strong>00000000000</strong>', '<b>00000000000</b>'),
    );
    const hint = evaluateCriteria(firma.criteria!, signature).find(
      (item) => item.row.id === 'R.2.7',
    )!;
    expect(hint.probes[0]!.status).toBe('not-found');
  });
});

describe('Salon kosmetyczny criteria', () => {
  const salon = catalog.find((entry) => entry.id === 'inf03-05-24-01-sg')!;
  const base = salonFixtures[0]!.files;
  const confirmed = (files: ProjectFile[]) =>
    evaluateCriteria(salon.criteria!, files)
      .filter((item) => item.confirmed)
      .map((item) => item.row.id);
  it('keeps the 2024 sample count and pins the reviewed copy', () => {
    expect(salon.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 6],
      ['R.2', 8],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 6],
    ]);
    expect(salon.attachments.map((attachment) => attachment.sha256)).toContain(
      salon.criteria!.sha256,
    );
    expect(
      salon.criteria!.groups.find((group) => group.id === 'R.2')!.rows.some((row) => row.confirms),
    ).toBe(false);
  });
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['index.html', 'href="twarz.html"', 'href="twarz.htm"', 'R.3.2'],
      ['index.html', 'class="home">Strona główna', 'class="home">Start', 'R.3.3'],
      ['styl7.css', '*{font-family:Cambria,serif}', '*{font-family:Georgia,serif}', 'R.4.1'],
      ['styl7.css', 'ul{list-style-type:circle}', 'ul{list-style-type:square}', 'R.4.9'],
      ['styl7.css', 'border:1px dashed Indigo', 'border:1px dotted Indigo', 'R.4.10'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = base.find((file) => file.path === path)!.content;
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(SALON_CONFIRMED.filter((id) => id !== row));
    }
    const noQueries = base.filter((file) => file.path !== 'kwerendy.txt');
    expect(confirmed(noQueries)).toEqual(SALON_CONFIRMED.filter((id) => id !== 'R.1.2'));
  });
  it('turns the course fixture mistakes into hints, not confirmations', () => {
    const hints: Record<string, [string, number]> = {
      'offer/nested': ['R.2.6', 2],
      'calculator-html/makeup': ['R.2.8', 0],
      'structure/style-link': ['R.3.5', 0],
    };
    for (const mistake of salonHtmlMistakes) {
      const original = base.find((file) => file.path === mistake.path)!.content;
      const files = replace(
        base,
        mistake.path,
        original.replace(mistake.source, mistake.replacement),
      );
      expect(confirmed(files), mistake.activityId).toEqual(SALON_CONFIRMED);
      const [row, probe] = hints[mistake.activityId]!;
      const evaluation = evaluateCriteria(salon.criteria!, files).find(
        (item) => item.row.id === row,
      )!;
      expect(evaluation.probes[probe]!.status, mistake.activityId).toBe('not-found');
    }
  });
  it('reads the four queries in both fixture spellings', () => {
    for (const fixture of salonFixtures) {
      const evaluation = evaluateCriteria(salon.criteria!, fixture.files);
      for (const row of ['R.1.3', 'R.1.4', 'R.1.5', 'R.1.6'])
        expect(
          evaluation.find((item) => item.row.id === row)!.probes[0]!.status,
          `${fixture.variant} ${row}`,
        ).toBe('passed');
    }
    const wrong = replace(
      base,
      'kwerendy.txt',
      base
        .find((file) => file.path === 'kwerendy.txt')!
        .content.replace('cena >= 50', 'cena > 50')
        .replace('GRANT SELECT,UPDATE', 'GRANT SELECT'),
    );
    const evaluation = evaluateCriteria(salon.criteria!, wrong);
    for (const row of ['R.1.3', 'R.1.6'])
      expect(evaluation.find((item) => item.row.id === row)!.probes[0]!.status, row).toBe(
        'not-found',
      );
  });
});

describe('Motocykle criteria', () => {
  const moto = catalog.find((entry) => entry.id === 'inf03-01-24-06-sg')!;
  const base = motocykleFixtures[0]!.files;
  const confirmed = (files: ProjectFile[]) =>
    evaluateCriteria(moto.criteria!, files)
      .filter((item) => item.confirmed)
      .map((item) => item.row.id);
  it('keeps the 2024 sample count and pins the reviewed copy', () => {
    expect(moto.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 6],
      ['R.2', 8],
      ['R.3', 3],
      ['R.4', 10],
      ['R.5', 8],
    ]);
    expect(moto.attachments.map((attachment) => attachment.sha256)).toContain(
      moto.criteria!.sha256,
    );
  });
  it('maps the course fixture mistakes to their rows', () => {
    const removed: Record<string, string | undefined> = {
      'html/document': 'R.2.2',
      'html/title': 'R.2.3',
      'content/motor-image': 'R.2.8',
      // Stylesheet, list placement and the description list are never confirmed.
      'html/stylesheet': undefined,
      'content/buy-list': undefined,
      'content/description-list': undefined,
    };
    for (const mistake of motocykleHtmlMistakes) {
      expect(Object.keys(removed), mistake.activityId).toContain(mistake.activityId);
      const files = replace(base, 'motor.php', mistake.content);
      const row = removed[mistake.activityId];
      expect(confirmed(files), mistake.name).toEqual(
        MOTOCYKLE_CONFIRMED.filter((id) => id !== row),
      );
    }
  });
  it('removes only the affected row for targeted CSS mistakes', () => {
    const mistakes: [string, string, string][] = [
      ['* {font-family: Verdana, sans-serif}', '* {font-family: Tahoma, sans-serif}', 'R.4.1'],
      ['h1,h2 {text-align:center;font-style:italic}', 'h1,h2 {text-align:center}', 'R.4.5'],
      ['dd:hover {background-color:LightGreen}', 'dd:hover {background-color:Green}', 'R.4.10'],
    ];
    const original = base.find((file) => file.path === 'styl.css')!.content;
    for (const [search, replacement, row] of mistakes) {
      expect(original, row).toContain(search);
      const files = replace(base, 'styl.css', original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(MOTOCYKLE_CONFIRMED.filter((id) => id !== row));
    }
    const nested = replace(
      base,
      'motor.php',
      base
        .find((file) => file.path === 'motor.php')!
        .content.replace(
          '<img src="motor.png" alt="motocykl">\n<header>',
          '<header><img src="motor.png" alt="motocykl">',
        ),
    );
    expect(confirmed(nested)).toEqual(MOTOCYKLE_CONFIRMED.filter((id) => id !== 'R.2.8'));
  });
  it('reads the four queries in both fixture spellings', () => {
    for (const fixture of motocykleFixtures) {
      const evaluation = evaluateCriteria(moto.criteria!, fixture.files);
      for (const row of ['R.1.3', 'R.1.4', 'R.1.5', 'R.1.6'])
        expect(
          evaluation.find((item) => item.row.id === row)!.probes[0]!.status,
          `${fixture.variant} ${row}`,
        ).toBe('passed');
    }
    const wrong = replace(
      base,
      'kwerendy.txt',
      base
        .find((file) => file.path === 'kwerendy.txt')!
        .content.replace("'Muszyna',", '')
        .replace('ocena INT', 'ocena VARCHAR(5)'),
    );
    const evaluation = evaluateCriteria(moto.criteria!, wrong);
    for (const row of ['R.1.3', 'R.1.6'])
      expect(evaluation.find((item) => item.row.id === row)!.probes[0]!.status, row).toBe(
        'not-found',
      );
  });
});

const paperCheck = (id: string) => {
  const entry = catalog.find((item) => item.id === id)!;
  const confirmed = (files: ProjectFile[]) =>
    evaluateCriteria(entry.criteria!, files)
      .filter((item) => item.confirmed)
      .map((item) => item.row.id);
  const content = (files: ProjectFile[], path: string) =>
    files.find((file) => file.path === path)!.content;
  return { entry, confirmed, content };
};

describe('criteria read from technikinformatyk.pl copies', () => {
  const counts: Record<string, [string, number][]> = {
    'inf03-01-25-01-sg': [
      ['R.1', 6],
      ['R.2', 10],
      ['R.3', 6],
      ['R.4', 10],
      ['R.5', 8],
    ],
    'inf03-06-25-01-sg': [
      ['R.1', 6],
      ['R.2', 10],
      ['R.3', 7],
      ['R.4', 10],
      ['R.5', 7],
    ],
    'inf03-02-25-01-sg': [
      ['R.1', 6],
      ['R.2', 10],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 9],
    ],
    // The printed R.2.10 row is empty.
    'cke-wedkowanie': [
      ['R.1', 6],
      ['R.2', 9],
      ['R.3', 3],
      ['R.4', 10],
      ['R.5', 6],
    ],
  };
  for (const [id, expected] of Object.entries(counts))
    it(`${id}: keeps the printed row count and links the reviewed copy`, () => {
      const { entry } = paperCheck(id);
      expect(entry.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual(
        expected,
      );
      const copy = entry.attachments.find(
        (attachment) => attachment.sha256 === entry.criteria!.sha256,
      )!;
      expect(copy.url).toMatch(/^https:\/\/technikinformatyk\.pl\//);
      expect(copy.type).toBe('pdf');
      expect(entry.criteria!.groups.map((group) => group.result)).toEqual(entry.handIn!.results);
    });
});

describe('Kursy komputerowe criteria', () => {
  const { confirmed, content } = paperCheck('inf03-01-25-01-sg');
  const base = kursyFixtures[0]!.files;
  it('removes only the affected row for targeted mistakes', () => {
    const style = content(base, 'style.css');
    const mistakes: [string, string, string, string][] = [
      ['style.css', 'list-style-type:circle', 'list-style-type:square', 'R.4.5'],
      ['style.css', 'width:60%', 'width:70%', 'R.4.4'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      expect(style, row).toContain(search);
      const files = replace(base, path, style.replace(search, replacement));
      expect(confirmed(files), row).toEqual(KURSY_CONFIRMED.filter((id) => id !== row));
    }
  });
});

describe('Systemy liczbowe criteria', () => {
  const { confirmed, content } = paperCheck('inf03-06-25-01-sg');
  const base = systemyFixtures[0]!.files;
  it('maps the course fixture mistakes to their rows', () => {
    const removed: Record<string, string> = {
      'structure/footer': 'R.3.7',
      'table/header-row': 'R.2.7',
      'converter/input': 'R.3.4',
      'glossary/link': 'R.3.3',
    };
    for (const mistake of systemyHtmlMistakes) {
      const row = removed[mistake.activityId];
      expect(row, mistake.activityId).toBeDefined();
      const page = content(base, mistake.path);
      expect(page, mistake.activityId).toContain(mistake.source);
      const files = replace(base, mistake.path, page.replace(mistake.source, mistake.replacement));
      expect(confirmed(files), mistake.activityId).toEqual(
        SYSTEMY_CONFIRMED.filter((id) => id !== row),
      );
    }
  });
  it('accepts the white colour in any spelling and rejects another colour', () => {
    const style = content(base, 'styl.css');
    for (const colour of ['#FFF', '#ffffff', 'White'])
      expect(
        confirmed(replace(base, 'styl.css', style.replace('color: white', `color: ${colour}`))),
        colour,
      ).toEqual(SYSTEMY_CONFIRMED);
    expect(
      confirmed(replace(base, 'styl.css', style.replace('color: white', 'color: ivory'))),
    ).toEqual(SYSTEMY_CONFIRMED.filter((id) => id !== 'R.4.1'));
  });
});

describe('Panele podłogowe criteria', () => {
  const { confirmed, content } = paperCheck('inf03-02-25-01-sg');
  const base = paneleFixtures[0]!.files;
  it('maps the course fixture mistakes to their rows', () => {
    const removed: Record<string, string | undefined> = {
      // h5 placement and the table layout are left to the learner.
      'structure/footer': undefined,
      'offer/merged-header': undefined,
      'calculator-page/sizes': 'R.3.4',
      'structure/menu': 'R.3.2',
    };
    for (const mistake of paneleHtmlMistakes) {
      expect(Object.keys(removed), mistake.activityId).toContain(mistake.activityId);
      const page = content(base, mistake.path);
      expect(page, mistake.activityId).toContain(mistake.source);
      const files = replace(base, mistake.path, page.replace(mistake.source, mistake.replacement));
      const row = removed[mistake.activityId];
      expect(confirmed(files), mistake.activityId).toEqual(
        PANELE_CONFIRMED.filter((id) => id !== row),
      );
    }
  });
  it('needs one shared name for the three radio buttons', () => {
    const page = content(base, 'koszty.html');
    const split = page.replace('name="panel" id="deska"', 'name="deska" id="deska"');
    expect(split).not.toBe(page);
    expect(confirmed(replace(base, 'koszty.html', split))).toEqual(
      PANELE_CONFIRMED.filter((id) => id !== 'R.3.4'),
    );
  });
});

describe('Wędkowanie criteria', () => {
  const { confirmed, content } = paperCheck('cke-wedkowanie');
  const base = wedkowanieFixtures[0]!.files;
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['wedkuj.php', '<th>Gatunek</th>', '<td>Gatunek</td>', 'R.2.8'],
      ['wedkuj.php', 'href="kwerendy.txt"', 'href="kwerendy.sql"', 'R.3.2'],
      ['styl_1.css', '7px DimGray', '7px Gray', 'R.4.8'],
      [
        'styl_1.css',
        'tr:hover{background-color:#4FB3BF}',
        'tr:hover{background-color:#4FB3BE}',
        'R.4.10',
      ],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = content(base, path);
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(WEDKOWANIE_CONFIRMED.filter((id) => id !== row));
    }
    const grey = content(base, 'styl_1.css').replace('7px DimGray', '7px dimgrey');
    expect(confirmed(replace(base, 'styl_1.css', grey))).toEqual(WEDKOWANIE_CONFIRMED);
  });
  it('rejects UNSIGNED before the type in query 4', () => {
    const queries = content(base, 'kwerendy.txt');
    const row = (files: ProjectFile[]) =>
      evaluateCriteria(paperCheck('cke-wedkowanie').entry.criteria!, files).find(
        (item) => item.row.id === 'R.1.6',
      )!.probes[0]!.status;
    expect(row(base)).toBe('passed');
    const wrong = queries.replace('TINYINT UNSIGNED', 'UNSIGNED TINYINT');
    expect(row(replace(base, 'kwerendy.txt', wrong))).toBe('not-found');
  });
});

describe('Gry komputerowe criteria', () => {
  const { entry, confirmed, content } = paperCheck('inf03-01-25-06-sg');
  const base = gryFixtures[0]!.files;
  it('keeps the printed row count and links the reviewed arkusze.pl copy', () => {
    expect(entry.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 6],
      ['R.2', 10],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 10],
    ]);
    const copy = entry.attachments.find(
      (attachment) => attachment.sha256 === entry.criteria!.sha256,
    )!;
    expect(copy.url).toMatch(/^https:\/\/arkusze\.pl\/zawodowy\/.+zasady-oceniania\.pdf$/);
    expect(entry.criteria!.groups.map((group) => group.result)).toEqual(entry.handIn!.results);
  });
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['gry.php', '<title>Gry komputerowe</title>', '<title>Gry</title>', 'R.2.3'],
      ['gry.php', 'href="http://sklep.gry.pl"', 'href="http://gry.pl"', 'R.3.3'],
      [
        'gry.php',
        '<button type="submit">Pokaż opis</button>',
        '<button type="submit">Pokaż</button>',
        'R.2.8',
      ],
      [
        'styl.css',
        'input { margin: 10px; color: Indigo; }',
        'input { margin: 10px; color: Navy; }',
        'R.4.3',
      ],
      ['styl.css', 'li { padding: 5px; }', 'li { padding: 3px; }', 'R.4.7'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = content(base, path);
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      expect(confirmed(files), row).toEqual(GRY_CONFIRMED.filter((id) => id !== row));
    }
    const fourSections = content(base, 'gry.php').replace(
      '<section id="prawa">',
      '<section></section><section id="prawa">',
    );
    expect(confirmed(replace(base, 'gry.php', fourSections))).toEqual(
      GRY_CONFIRMED.filter((id) => id !== 'R.2.4'),
    );
    const getOnly = content(base, 'gry.php').replaceAll('method="post"', 'method="get"');
    expect(confirmed(replace(base, 'gry.php', getOnly))).toEqual(
      GRY_CONFIRMED.filter((id) => id !== 'R.3.4'),
    );
  });
  it('reads the four queries and rejects an ascending ranking', () => {
    const row = (files: ProjectFile[], id: string) =>
      evaluateCriteria(entry.criteria!, files).find((item) => item.row.id === id)!.probes[0]!
        .status;
    for (const fixture of gryFixtures)
      for (const id of ['R.1.3', 'R.1.4', 'R.1.5', 'R.1.6'])
        expect(row(fixture.files, id), `${fixture.variant} ${id}`).toBe('passed');
    const ascending = content(base, 'kwerendy.txt').replace('punkty DESC', 'punkty ASC');
    expect(row(replace(base, 'kwerendy.txt', ascending), 'R.1.5')).toBe('not-found');
  });
});

describe('Islandia criteria', () => {
  const { entry, confirmed, content } = paperCheck('inf03-01-26-06-sg');
  const base = islandiaFixtures[0]!.files;
  it('keeps the printed row count and links the reviewed arkusze.pl copy', () => {
    expect(entry.criteria!.groups.map((group) => [group.id, group.rows.length])).toEqual([
      ['R.1', 6],
      ['R.2', 9],
      ['R.3', 5],
      ['R.4', 10],
      ['R.5', 7],
    ]);
    const copy = entry.attachments.find(
      (attachment) => attachment.sha256 === entry.criteria!.sha256,
    )!;
    expect(copy.url).toMatch(/^https:\/\/arkusze\.pl\/zawodowy\/.+zasady-oceniania\.pdf$/);
    expect(entry.criteria!.groups.map((group) => group.result)).toEqual(entry.handIn!.results);
  });
  it('removes only the affected row for targeted mistakes', () => {
    const mistakes: [string, string, string, string][] = [
      ['islandia.php', '<title>Islandia</title>', '<title>Turystyka</title>', 'R.2.2'],
      ['islandia.php', '<aside>', '<div class="aside">', 'R.2.3'],
      ['islandia.php', '<hr>', '', 'R.2.9'],
      ['islandia.php', '<a href="islandia.php">', '<a href="index.php">', 'R.3.3'],
      [
        'styl.css',
        "font-family: 'Comic Sans MS', sans-serif;",
        'font-family: sans-serif, "Comic Sans MS";',
        'R.4.1',
      ],
      ['styl.css', 'overflow: auto;', 'overflow: scroll;', 'R.4.6'],
      ['styl.css', 'line-height: 2;', 'line-height: 20px;', 'R.4.8'],
      ['styl.css', 'transition: opacity 1s;', 'transition: opacity 2s;', 'R.4.9'],
      ['styl.css', '.miniatury:hover { opacity: 1; }', '', 'R.4.10'],
    ];
    for (const [path, search, replacement, row] of mistakes) {
      const original = content(base, path);
      expect(original, row).toContain(search);
      const files = replace(base, path, original.replace(search, replacement));
      const expected = ISLANDIA_CONFIRMED.filter(
        (id) => id !== row && !(row === 'R.2.3' && ['R.2.4', 'R.2.5', 'R.2.6'].includes(id)),
      );
      expect(confirmed(files), row).toEqual(expected);
    }
  });
  it('reads the four queries and rejects a query without the relation or the alias', () => {
    const row = (files: ProjectFile[], id: string) =>
      evaluateCriteria(entry.criteria!, files).find((item) => item.row.id === id)!.probes[0]!
        .status;
    for (const fixture of islandiaFixtures)
      for (const id of ['R.1.3', 'R.1.4', 'R.1.5', 'R.1.6'])
        expect(row(fixture.files, id), `${fixture.variant} ${id}`).toBe('passed');
    const queries = content(base, 'kwerendy.txt');
    const noRelation = queries.replace(
      'FROM obiekty JOIN rodzaje ON obiekty.idRodzaj = rodzaje.idRodzaj WHERE idObiekt = 46',
      'FROM obiekty WHERE idObiekt = 46',
    );
    expect(row(replace(base, 'kwerendy.txt', noRelation), 'R.1.4')).toBe('not-found');
    const noAlias = queries.replace(" AS 'Liczba obiektów'", '');
    expect(row(replace(base, 'kwerendy.txt', noAlias), 'R.1.6')).toBe('not-found');
    const anyCountry = queries.replace(" AND panstwo = 'Islandia'", '');
    expect(row(replace(base, 'kwerendy.txt', anyCountry), 'R.1.5')).toBe('not-found');
  });
});
