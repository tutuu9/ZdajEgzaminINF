/**
 * Row-by-row review of a paper's official marking criteria after a simulated exam.
 *
 * Probes are fixed, data-only checks evaluated on the learner's saved files in this browser.
 * They can only confirm: a probe that does not pass is a hint, never a failed criterion,
 * because another correct solution may exist. A row counts as met when the platform confirms
 * it completely or when the learner marks it as met. Nothing here is a CKE score.
 */
import type {
  CatalogCriteria,
  CatalogCriteriaGroup,
  CatalogCriterion,
  CriterionProbe,
  ProjectFile,
} from '@zdaj/shared';
import { htmlSource } from './course-diagnostics-html';
import type { ExamReview, ResultReview } from './exam-report';
import { fileBytes, readImageFacts } from './graphics-check';
import { CSS_NAMED_COLORS } from './css-colors';
import { indexInspectorCss } from './inspector/css-index';
import { attributeMatches, readableSelector } from './project-checks';

/** Share of points the practical part requires (CKE general informator). */
export const PRACTICAL_THRESHOLD = 0.75;
const MAX_SOURCE = 1_000_000;

export type ProbeStatus = 'passed' | 'not-found' | 'unavailable';
export interface ProbeOutcome {
  status: ProbeStatus;
  evidence: string;
}
export interface CriterionEvaluation {
  row: CatalogCriterion;
  group: CatalogCriteriaGroup;
  probes: ProbeOutcome[];
  /** The platform confirms the whole row: `confirms` is set and every probe passed. */
  confirmed: boolean;
}
export type CriterionDecision = 'yes' | 'no';

/** Lower case, no diacritics or quotes, single spaces: the criteria allow such differences. */
export function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[łŁ]/g, 'l')
    .replace(/["'„”“«»‘’]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const baseName = (path: string) => path.split('/').pop() ?? path;

function findFile(files: ProjectFile[], name: string) {
  const exact = files.find((file) => baseName(file.path) === name);
  if (exact) return { file: exact };
  const loose = files.find((file) => baseName(file.path).toLowerCase() === name.toLowerCase());
  return { loose };
}

/** Text file for a probe, or the outcome that explains why it cannot be read. */
function textFile(files: ProjectFile[], name: string): ProjectFile | ProbeOutcome {
  const { file, loose } = findFile(files, name);
  if (!file)
    return {
      status: 'not-found',
      evidence: loose
        ? `W projekcie jest „${baseName(loose.path)}”, a arkusz wymaga nazwy ${name}.`
        : `Brak pliku ${name}.`,
    };
  if (file.encoding === 'base64')
    return { status: 'unavailable', evidence: `Plik ${name} nie jest plikiem tekstowym.` };
  if (file.content.length > MAX_SOURCE)
    return { status: 'unavailable', evidence: `Plik ${name} jest zbyt duży do analizy.` };
  return file;
}

type HtmlSource = ReturnType<typeof htmlSource>;
type HtmlElement = ReturnType<HtmlSource['query']>[number];

function elementText(element: HtmlElement) {
  const pending: unknown[] = [element];
  const parts: string[] = [];
  while (pending.length) {
    const node = pending.pop() as { type?: string; data?: string; children?: unknown[] };
    if (node.type === 'text' && node.data) parts.push(node.data);
    if (node.children)
      for (let i = node.children.length - 1; i >= 0; i--) pending.push(node.children[i]);
  }
  return parts.join('');
}

const countWord = (count: number) => {
  const rule = new Intl.PluralRules('pl').select(count);
  return rule === 'one' ? 'element' : rule === 'few' ? 'elementy' : 'elementów';
};

function probeHtml(
  probe: Extract<CriterionProbe, { kind: 'html' }>,
  source: HtmlSource,
): ProbeOutcome {
  let elements: HtmlElement[];
  try {
    elements = source.query(probe.selector);
  } catch {
    return { status: 'unavailable', evidence: 'Tej kontroli nie udało się wykonać.' };
  }
  const expected = probe.text === undefined ? undefined : normalizeText(probe.text);
  const matching = elements.filter(
    (element) =>
      (!probe.attribute ||
        (probe.equals === undefined
          ? element.attribs[probe.attribute] !== undefined
          : attributeMatches(
              probe.attribute,
              element.attribs[probe.attribute] ?? null,
              probe.equals,
            ))) &&
      (expected === undefined || normalizeText(elementText(element)).includes(expected)),
  );
  const min = probe.minCount ?? 1;
  const max = probe.maxCount;
  const passed = matching.length >= min && (max === undefined || matching.length <= max);
  const what = `${readableSelector(probe.selector)}${
    probe.attribute
      ? ` z atrybutem ${probe.attribute}${probe.equals !== undefined ? `="${probe.equals}"` : ''}`
      : ''
  }${probe.text ? ` z tekstem „${probe.text}”` : ''}`;
  if (max === 0)
    return passed
      ? { status: 'passed', evidence: `Brak: ${what}.` }
      : {
          status: 'not-found',
          evidence: `Znaleziono ${matching.length} ${countWord(matching.length)}: ${what}.`,
        };
  const required =
    max === undefined
      ? min > 1
        ? ` (wymagane co najmniej ${min})`
        : ''
      : min === max
        ? ` (wymagane ${min})`
        : ` (wymagane ${min}–${max})`;
  return {
    status: passed ? 'passed' : 'not-found',
    evidence: `${matching.length} ${countWord(matching.length)}: ${what}${required}.`,
  };
}

/** Top-level selectors of a rule, split on commas outside brackets and strings. */
export function splitSelectors(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0,
    quote = '',
    part = '';
  for (const char of selector) {
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth = Math.max(0, depth - 1);
    else if (char === ',' && depth === 0) {
      parts.push(part);
      part = '';
      continue;
    }
    part += char;
  }
  parts.push(part);
  return parts.map(normalizeSelector).filter(Boolean);
}

export function normalizeSelector(selector: string) {
  return selector
    .trim()
    .toLowerCase()
    .replace(/\s*([>+~])\s*/g, '$1')
    .replace(/\s+/g, ' ');
}

/** One spelling per colour: named colours and #rgb become six-digit hex, so White, #fff and #FFFFFF match. */
export function canonicalCssToken(token: string) {
  const lower = token.toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(lower);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  return Object.hasOwn(CSS_NAMED_COLORS, lower) ? CSS_NAMED_COLORS[lower]! : lower;
}

function cssTokens(value: string) {
  return new Set(
    value
      .toLowerCase()
      .replace(/!important/g, '')
      .replace(/["']/g, '')
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(canonicalCssToken),
  );
}

function probeCss(
  probe: Extract<CriterionProbe, { kind: 'css' }>,
  file: ProjectFile,
): ProbeOutcome {
  const accepted = new Set(probe.selectors.map(normalizeSelector));
  const properties = new Set(probe.properties);
  let last: { property: string; value: string; selector: string } | undefined;
  let limited = false;
  const rules = indexInspectorCss({
    path: file.path,
    css: file.content,
    idPrefix: 'criteria',
    onLimit: () => {
      limited = true;
    },
  });
  for (const rule of rules) {
    // Rules inside @media and similar apply only conditionally.
    if (rule.conditions.length) continue;
    if (!splitSelectors(rule.selector).some((selector) => accepted.has(selector))) continue;
    for (const declaration of rule.declarations)
      if (properties.has(declaration.property))
        last = {
          property: declaration.property,
          value: declaration.value,
          selector: rule.selector,
        };
  }
  const where = probe.selectors.join(' lub ');
  if (!last)
    return {
      status: limited ? 'unavailable' : 'not-found',
      evidence: `Nie znaleziono ${probe.properties.join(' ani ')} dla ${where} w ${file.path}.`,
    };
  const tokens = cssTokens(last.value);
  const missing = probe.tokens.filter((token) => !tokens.has(canonicalCssToken(token)));
  return missing.length
    ? {
        status: 'not-found',
        evidence: `${last.selector} { ${last.property}: ${last.value} } — oczekiwano: ${probe.tokens.join(' ')}.`,
      }
    : { status: 'passed', evidence: `${last.selector} { ${last.property}: ${last.value} }` };
}

function probeRadioGroup(
  probe: Extract<CriterionProbe, { kind: 'radio-group' }>,
  source: HtmlSource,
): ProbeOutcome {
  const radios = source.query('input[type="radio" i]');
  const groups = new Map<string, number>();
  for (const radio of radios) {
    const name = radio.attribs.name?.trim();
    if (name) groups.set(name, (groups.get(name) ?? 0) + 1);
  }
  const largest = Math.max(0, ...groups.values());
  return largest >= probe.count
    ? {
        status: 'passed',
        evidence: `${largest} pól opcji ma wspólny atrybut name, więc można zaznaczyć tylko jedno.`,
      }
    : {
        status: 'not-found',
        evidence: radios.length
          ? `Pola opcji (${radios.length}) nie mają jednej wspólnej nazwy — wymagane ${probe.count} w jednej grupie.`
          : 'Nie znaleziono pól opcji (input type="radio") poza kodem PHP.',
      };
}

export function evaluateProbe(probe: CriterionProbe, files: ProjectFile[]): ProbeOutcome {
  try {
    if (probe.kind === 'file') {
      const { file, loose } = findFile(files, probe.name);
      if (!file)
        return {
          status: 'not-found',
          evidence: loose
            ? `W projekcie jest „${baseName(loose.path)}” — inna wielkość liter niż ${probe.name}.`
            : `Brak pliku ${probe.name} w projekcie (jeśli masz go tylko w swoim folderze, oceń sam).`,
        };
      if (!probe.format)
        return { status: 'passed', evidence: `Plik ${probe.name} jest w projekcie.` };
      const bytes = fileBytes(file);
      const facts = bytes ? readImageFacts(bytes) : null;
      if (!facts)
        return {
          status: 'not-found',
          evidence: `Plik ${probe.name} nie jest obrazem PNG, JPEG ani GIF.`,
        };
      return facts.format === probe.format
        ? {
            status: 'passed',
            evidence: `Plik ${probe.name} jest obrazem ${probe.format.toUpperCase()}.`,
          }
        : {
            status: 'not-found',
            evidence: `Plik ${probe.name} zawiera obraz ${facts.format.toUpperCase()}, a nie ${probe.format.toUpperCase()}.`,
          };
    }
    if (probe.kind === 'script') {
      const page = textFile(files, probe.page);
      if (!('path' in page)) return page;
      const scripts = files.filter(
        (file) =>
          /\.m?js$/i.test(file.path) &&
          file.encoding !== 'base64' &&
          file.content.length <= MAX_SOURCE,
      );
      const pattern = new RegExp(probe.pattern, 'iu');
      const found = [page, ...scripts].find((file) => pattern.test(file.content));
      return found
        ? { status: 'passed', evidence: `Jest: ${probe.label} (${found.path}).` }
        : {
            status: 'not-found',
            evidence: `Nie znaleziono: ${probe.label} (${[page, ...scripts].map((file) => file.path).join(', ')}).`,
          };
    }
    const file = textFile(files, probe.path);
    if (!('path' in file)) return file;
    if (probe.kind === 'source') {
      const found = new RegExp(probe.pattern, 'iu').test(file.content);
      return {
        status: found ? 'passed' : 'not-found',
        evidence: `${found ? 'Jest' : 'Nie znaleziono'}: ${probe.label} (${file.path}).`,
      };
    }
    if (probe.kind === 'css') return probeCss(probe, file);
    const source = htmlSource(file.content);
    return probe.kind === 'html' ? probeHtml(probe, source) : probeRadioGroup(probe, source);
  } catch {
    return { status: 'unavailable', evidence: 'Tej kontroli nie udało się wykonać.' };
  }
}

export function evaluateCriteria(
  criteria: CatalogCriteria,
  files: ProjectFile[],
): CriterionEvaluation[] {
  return criteria.groups.flatMap((group) =>
    group.rows.map((row) => {
      const probes = (row.probes ?? []).map((probe) => evaluateProbe(probe, files));
      return {
        row,
        group,
        probes,
        confirmed:
          !!row.confirms && probes.length > 0 && probes.every((probe) => probe.status === 'passed'),
      };
    }),
  );
}

export interface CriteriaSummary {
  total: number;
  /** Confirmed completely by the platform. */
  confirmed: number;
  /** Not confirmed by the platform but marked as met by the learner. */
  selfMet: number;
  selfNotMet: number;
  /** Neither confirmed nor reviewed yet. */
  open: number;
  /** Rows needed for the practical threshold. */
  threshold: number;
}

export function summarizeCriteria(
  evaluation: CriterionEvaluation[],
  decisions: Record<string, CriterionDecision>,
): CriteriaSummary {
  const summary = {
    total: evaluation.length,
    confirmed: 0,
    selfMet: 0,
    selfNotMet: 0,
    open: 0,
    threshold: Math.ceil(evaluation.length * PRACTICAL_THRESHOLD),
  };
  for (const item of evaluation) {
    const decision = decisions[item.row.id];
    if (item.confirmed) summary.confirmed++;
    else if (decision === 'yes') summary.selfMet++;
    else if (decision === 'no') summary.selfNotMet++;
    else summary.open++;
  }
  return summary;
}

/**
 * The existing result review (done/partial/missing per assessed result) derived from rows, so
 * the study plan and practice suggestions keep working. A group still being reviewed is left out.
 */
export function resultsFromCriteria(
  evaluation: CriterionEvaluation[],
  decisions: Record<string, CriterionDecision>,
): Record<string, ResultReview> {
  const results: Record<string, ResultReview> = {};
  const groups = new Map<CatalogCriteriaGroup, CriterionEvaluation[]>();
  for (const item of evaluation) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  for (const [group, items] of groups) {
    const met = items.filter((item) => item.confirmed || decisions[item.row.id] === 'yes').length;
    const decided = items.every((item) => item.confirmed || decisions[item.row.id]);
    if (!decided) continue;
    results[group.result] = met === items.length ? 'done' : met === 0 ? 'missing' : 'partial';
  }
  return results;
}

/** Saves a row decision and keeps the derived result review in step. */
export function withDecision(
  review: ExamReview,
  evaluation: CriterionEvaluation[],
  rowId: string,
  decision: CriterionDecision | undefined,
): ExamReview {
  const criteria = { ...(review.criteria ?? {}) };
  if (decision) criteria[rowId] = decision;
  else delete criteria[rowId];
  return { ...review, criteria, results: resultsFromCriteria(evaluation, criteria) };
}
