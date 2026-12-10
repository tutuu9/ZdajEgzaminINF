import { describe, expect, it } from 'vitest';
import {
  comparePractice,
  compareSingleSelect,
  lintQueries,
  parseDump,
  practiceSteps,
} from '../apps/web/src/sql-practice';
import { examStudyGuides } from '../packages/content/src/exam-study.js';
import {
  sqlAliasPractice,
  sqlJoinPractice,
  sqlOrderByPractice,
} from '../packages/content/src/short-practice.js';

const steps = examStudyGuides.flatMap((guide) =>
  practiceSteps(guide).map((step) => ({ taskId: guide.taskId, ...step })),
);
const reference = (taskId: string, id: string) => {
  const step = steps.find((item) => item.taskId === taskId && item.id === id);
  expect(step?.reference).toBeTruthy();
  return step!.reference!;
};
const messages = (sql: string, ref: string) =>
  comparePractice(sql, ref)
    .findings.map((finding) => finding.message)
    .join('\n');

describe('short ORDER BY and alias practice', () => {
  it('uses query 3 of Systemy liczbowe and Gry and leaves sorting out of the starter', () => {
    const { example, exercise } = sqlOrderByPractice;
    const check = (sql: string) => compareSingleSelect(sql, exercise.exampleSql);
    expect(example.source).toEqual({ catalogId: 'inf03-06-25-01-sg', page: 2, queryNumber: 3 });
    expect(example.sql).toBe(reference(example.source.catalogId, 'queries/ranking'));
    expect(exercise.source).toEqual({ catalogId: 'inf03-01-25-06-sg', page: 2, queryNumber: 3 });
    expect(exercise.exampleSql).toBe(reference(exercise.source.catalogId, 'queries/query-three'));
    expect(exercise.starterSql).not.toMatch(/\bORDER\b|\bLIMIT\b/i);
    expect(check(exercise.starterSql).status).toBe('different');
    expect(check('select g.nazwa, g.punkty from gry g order by g.punkty desc limit 5').status).toBe(
      'match',
    );
    expect(
      check('SELECT nazwa, punkty FROM gry ORDER BY punkty LIMIT 5;').findings.map(
        ({ message }) => message,
      ),
    ).toEqual(['Posortuj: ORDER BY punkty DESC.']);
  });

  it('uses Atlas drzew and Islandia and asks for the printed alias and grouping', () => {
    const { example, exercise } = sqlAliasPractice;
    const check = (sql: string) => compareSingleSelect(sql, exercise.exampleSql);
    expect(example.source).toEqual({ catalogId: 'inf03-11-26-06-sg', page: 2, queryNumber: 3 });
    expect(example.sql).toBe(reference(example.source.catalogId, 'queries/kinds'));
    expect(exercise.source).toEqual({ catalogId: 'inf03-01-26-06-sg', page: 2, queryNumber: 4 });
    expect(exercise.exampleSql).toBe(reference(exercise.source.catalogId, 'queries/query-four'));
    expect(exercise.starterSql).not.toMatch(/\bAS\b|\bGROUP\b/i);
    expect(exercise.starterSql).toMatch(/\bJOIN\b/);
    expect(check(exercise.starterSql).status).toBe('different');
    expect(
      check(
        'SELECT r.rodzaj, COUNT(o.idObiekt) AS "Liczba obiektów" FROM rodzaje r INNER JOIN obiekty o ON o.idRodzaj = r.idRodzaj GROUP BY r.rodzaj;',
      ).status,
    ).toBe('match');
    const noAlias = exercise.exampleSql.replace(" AS 'Liczba obiektów'", '');
    expect(
      check(noAlias)
        .findings.map(({ message }) => message)
        .join('\n'),
    ).toMatch(/alias/);
  });
});

describe('short JOIN practice', () => {
  const { example, exercise } = sqlJoinPractice;
  const check = (sql: string) => compareSingleSelect(sql, exercise.exampleSql);

  it('uses query 3 on page 2 of each paper and leaves the joins out of the starter', () => {
    expect(example.source).toEqual({ catalogId: 'inf03-02-24-06-sg', page: 2, queryNumber: 3 });
    expect(example.sql).toBe(`${reference(example.source.catalogId, 'queries/prefix')};`);
    expect(exercise.source).toEqual({ catalogId: 'inf03-08-25-06-sg', page: 2, queryNumber: 3 });
    expect(exercise.exampleSql).toBe(reference(exercise.source.catalogId, 'sql/group-years'));
    expect(exercise.starterSql).not.toMatch(/\bJOIN\b/);
    expect(check(exercise.starterSql).status).toBe('different');
  });

  it.each([
    exercise.exampleSql,
    "SELECT p.rok, AVG(s.dlugosc) AS 'Średnia długość' FROM parada p INNER JOIN udzial u ON p.id = u.id_parada INNER JOIN smok s ON s.id = u.id_smok WHERE p.rok > 2005 GROUP BY p.rok;",
    "SELECT rok, AVG(dlugosc) 'Średnia długość' FROM parada, udzial, smok WHERE parada.id = id_parada AND id_smok = smok.id AND rok > 2005 GROUP BY rok;",
  ])('accepts the course example and equivalent relationships (%#)', (sql) => {
    expect(check(sql).status).toBe('match');
  });

  it('identifies missing conditions when the key points to the wrong table column', () => {
    const wrongKey = exercise.exampleSql.replace(
      'udzial.id_smok = smok.id',
      'udzial.id_parada = smok.id',
    );
    const comparison = check(wrongKey);
    expect(comparison.status).toBe('different');
    expect(comparison.findings).toContainEqual(
      expect.objectContaining({ code: 'missing-condition' }),
    );
  });

  it.each(['', 'SHOW TABLES;', `SELECT 1;\n${exercise.exampleSql}`])(
    'requires one SELECT statement (%#)',
    (sql) => {
      expect(check(sql)).toMatchObject({
        status: 'different',
        findings: [{ message: 'Wpisz jedno zapytanie SELECT.' }],
      });
    },
  );
});

describe('SQL practice references', () => {
  it('assembles a statement for every SQL step of the seventeen courses and matches itself', () => {
    const withSql = steps.filter((step) => step.reference);
    expect(withSql.length).toBeGreaterThanOrEqual(45);
    for (const step of withSql) {
      expect(comparePractice(step.reference!, step.reference!).status, step.id).toBe('match');
      // Layout and the closing semicolon do not matter; quoted text keeps its own spacing.
      const loose = step
        .reference!.split(/('(?:[^']|'')*')/)
        .map((part, index) =>
          index % 2 ? part : part.replace(/\n/g, '\n\n  ').replace(/, /g, ' ,\n '),
        )
        .join('')
        .replace(/;\s*$/, '');
      expect(comparePractice(loose, step.reference!).status, step.id).toBe('match');
    }
  });
  it('builds incremental queries and names the database', () => {
    expect(reference('cke-wedkowanie', 'join/river')).toMatch(
      /FROM ryby\s+JOIN lowisko ON lowisko\.Ryby_id = ryby\.id\s+WHERE lowisko\.rodzaj = 3/,
    );
    expect(reference('inf03-02-24-06-sg', 'queries/floor-alias')).toBe(
      'SELECT FLOOR(AVG(rokUr)) AS `Średni rok urodzenia` FROM uczestnicy;',
    );
    expect(
      steps.find((step) => step.taskId === 'inf03-01-24-06-sg' && step.id === 'queries/query-one')
        ?.database,
    ).toBe('motory');
    expect(
      steps.find((step) => step.taskId === 'cke-wedkowanie' && step.id === 'database/archive')
        ?.reference,
    ).toBeNull();
  });
  it('assembles the four Moje zadania queries from their cumulative steps', () => {
    const taskId = 'inf03-02-25-06-sg';
    expect(reference(taskId, 'queries/person')).toMatch(
      /^SELECT MIN\(priorytet\) FROM notatki\s+WHERE Osoby_id = 3;$/,
    );
    expect(reference(taskId, 'queries/priority')).toMatch(
      /JOIN osoby ON notatki\.Osoby_id = osoby\.id\s+WHERE priorytet = 5;$/,
    );
    expect(reference(taskId, 'queries/group')).toMatch(
      /^SELECT imie, COUNT\(notatki\.id\) FROM notatki JOIN osoby .*\s+GROUP BY imie;$/,
    );
    expect(
      steps.find((step) => step.taskId === taskId && step.id === 'queries/group')?.database,
    ).toBe('notatki');
    expect(
      comparePractice(
        'select osoby.imie, count(notatki.id) from osoby inner join notatki on notatki.Osoby_id = osoby.id group by osoby.imie',
        reference(taskId, 'queries/group'),
      ).status,
    ).toBe('match');
  });
});

describe('equivalent solutions are accepted', () => {
  it.each([
    [
      'cke-wedkowanie',
      'join/river',
      'select r.NAZWA, l.akwen, l.wojewodztwo from ryby r, lowisko l where r.id = l.Ryby_id and l.rodzaj = 3',
    ],
    [
      'inf03-01-24-06-sg',
      'queries/query-one',
      "SELECT nazwa FROM wycieczki WHERE poczatek = 'Wieliczka' OR poczatek = 'Muszyna';",
    ],
    [
      'inf03-03-24-06-sg',
      'queries/query-three',
      'SELECT wodowskazy.nazwa, rzeka, stanOstrzegawczy, stanAlarmowy, stanWody FROM pomiary INNER JOIN wodowskazy ON pomiary.wodowskazy_id = wodowskazy.id WHERE stanOstrzegawczy < stanWody AND dataPomiaru = "2022-05-05";',
    ],
    [
      'inf03-08-25-06-sg',
      'sql/group-years',
      'SELECT parada.rok, AVG(smok.dlugosc) AS `Średnia długość` FROM parada JOIN udzial ON parada.id = udzial.id_parada JOIN smok ON smok.id = udzial.id_smok WHERE parada.rok > 2005 GROUP BY parada.rok;',
    ],
    [
      'inf03-01-25-01-sg',
      'sql-permissions/grant',
      "grant update, select on obuwie.produkt to 'Marek'@'localhost';",
    ],
    [
      'inf03-01-25-01-sg',
      'database/import',
      'create database obuwie charset utf8 collate utf8_unicode_ci;',
    ],
    [
      'inf03-02-24-06-sg',
      'queries/insert',
      "INSERT INTO logowanie (nick, id, haslo) VALUES ('Jeremi', 3, 'Jer123');",
    ],
    ['inf03-01-24-06-sg', 'queries/query-four', 'alter table wycieczki add ocena integer;'],
    [
      'inf03-08-25-06-sg',
      'sql/distinct',
      'SELECT DISTINCT pochodzenie FROM smok ORDER BY pochodzenie;',
    ],
  ])('%s %s', (taskId, id, sql) => {
    const result = comparePractice(sql, reference(taskId, id));
    expect(result.findings.filter((finding) => finding.level !== 'info')).toEqual([]);
    expect(result.status).toBe('match');
  });
});

describe('targeted mistakes are explained', () => {
  it('SELECT * instead of the required columns', () => {
    const ref = reference('cke-wedkowanie', 'select/columns');
    expect(comparePractice('SELECT * FROM ryby;', ref).status).toBe('different');
    expect(messages('SELECT * FROM ryby;', ref)).toContain('SELECT * zwraca wszystkie kolumny');
  });
  it('a missing filter and a non-strict comparison', () => {
    expect(
      messages(
        'SELECT id, nazwa, wystepowanie FROM ryby;',
        reference('cke-wedkowanie', 'select/predators'),
      ),
    ).toContain('Brakuje warunków: „styl_zycia = 1”');
    const three = reference('inf03-03-24-06-sg', 'queries/query-three');
    const wrong = three.replace(
      'p.stanWody > w.stanOstrzegawczy',
      'p.stanWody >= w.stanOstrzegawczy',
    );
    expect(comparePractice(wrong, three).status).toBe('different');
  });
  it('tables without a join condition and a join on the wrong columns', () => {
    const ref = reference('inf03-01-25-01-sg', 'sql-permissions/join-relation');
    expect(
      messages('SELECT buty.nazwa, buty.cena, kategorie.nazwa_kat FROM buty, kategorie;', ref),
    ).toContain('Tabele nie są połączone warunkiem');
    expect(
      comparePractice(
        'SELECT buty.nazwa, buty.cena, kategorie.nazwa_kat FROM buty JOIN kategorie ON buty.id_kat = buty.id_kat;',
        ref,
      ).status,
    ).toBe('different');
    expect(
      comparePractice(
        'SELECT buty.nazwa, buty.cena, kategorie.nazwa_kat FROM buty LEFT JOIN kategorie ON buty.id_kat = kategorie.id_kat;',
        ref,
      ).status,
    ).toBe('different');
  });
  it('a missing alias, extra column, wrong privileges and a changed password', () => {
    expect(
      messages(
        'SELECT FLOOR(AVG(rokUr)) FROM uczestnicy;',
        reference('inf03-02-24-06-sg', 'queries/floor-alias'),
      ),
    ).toContain('alias');
    expect(
      messages(
        'SELECT nazwa, cena, rodzaj FROM uslugi;',
        reference('inf03-05-24-01-sg', 'queries/select-columns'),
      ),
    ).toContain('Dodatkowe kolumny');
    expect(
      comparePractice(
        "GRANT ALL PRIVILEGES ON salon.uslugi TO 'kosmetyczka'@'localhost';",
        reference('inf03-05-24-01-sg', 'queries/permissions'),
      ).status,
    ).toBe('different');
    expect(
      comparePractice(
        "CREATE USER 'Marek'@'localhost' IDENTIFIED BY 'm@rek';",
        reference('inf03-01-25-01-sg', 'sql-permissions/create-user'),
      ).status,
    ).toBe('different');
    expect(
      messages(
        "INSERT INTO logowanie VALUES (3, 'Jeremi', 'Jer123');",
        reference('inf03-02-24-06-sg', 'queries/insert'),
      ),
    ).toContain('Brakuje części');
  });
  it('a different statement kind and a missing GROUP BY', () => {
    expect(
      messages(
        'UPDATE uslugi SET cena = 1;',
        reference('inf03-05-24-01-sg', 'queries/select-columns'),
      ),
    ).toContain('inny rodzaj instrukcji');
    expect(
      messages(
        'SELECT dataPomiaru, AVG(stanWody) AS srednia FROM pomiary;',
        reference('inf03-03-24-06-sg', 'queries/query-four'),
      ),
    ).toContain('GROUP BY');
  });
});

describe('kwerendy.txt lint', () => {
  it('flags common mistakes without a reference', () => {
    const text = [
      'SELECT * FROM ryby',
      "SELECT nazwa FROM ryby WHERE opis = NULL AND nazwa LIKE 'Szczupak';",
      'SELECT a.x, b.y FROM a, b;',
    ].join('\n');
    const result = lintQueries(text)
      .map((finding) => finding.message)
      .join('\n');
    expect(result).toContain('brakuje średnika');
    expect(result).toContain('IS NULL');
    expect(result).toContain('LIKE bez %');
    expect(result).toContain('nie są połączone');
    expect(lintQueries("SELECT nazwa FROM ryby WHERE nazwa LIKE 'S%';\n")).toEqual([]);
  });
});

describe('dump structure', () => {
  it('reads tables, primary keys and rows from a phpMyAdmin-style dump without executing it', () => {
    const tables = parseDump(`-- phpMyAdmin SQL Dump
CREATE TABLE \`ryby\` (
  \`id\` int(10) UNSIGNED NOT NULL,
  \`nazwa\` text COLLATE utf8_unicode_ci DEFAULT NULL,
  \`styl_zycia\` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
INSERT INTO \`ryby\` (\`id\`, \`nazwa\`, \`styl_zycia\`) VALUES
(1, 'Szczupak', 1),
(2, 'Karp, \\'król\\'', 2);
ALTER TABLE \`ryby\` ADD PRIMARY KEY (\`id\`);
CREATE TABLE IF NOT EXISTS lowisko (id INT PRIMARY KEY, akwen VARCHAR(50));`);
    expect(tables.map((table) => table.name)).toEqual(['ryby', 'lowisko']);
    expect(tables[0]!.columns).toEqual([
      { name: 'id', type: 'int(10) UNSIGNED', primary: true },
      { name: 'nazwa', type: 'text', primary: false },
      { name: 'styl_zycia', type: 'int(10) UNSIGNED', primary: false },
    ]);
    expect(tables[0]!.rowCount).toBe(2);
    expect(tables[0]!.rows[1]).toEqual(['2', "Karp, 'król'", '2']);
    expect(tables[1]!.columns[0]).toEqual({ name: 'id', type: 'INT', primary: true });
  });
});
