import type { CriterionProbe, GraphicFormat } from '@zdaj/shared';

type HtmlDetails = Omit<Extract<CriterionProbe, { kind: 'html' }>, 'kind' | 'path' | 'selector'>;

/** Probe builders bound to one paper's page and stylesheet. */
export function criteriaProbes(page: string, style: string) {
  const html = (selector: string, details: HtmlDetails = {}): CriterionProbe => ({
    kind: 'html',
    path: page,
    selector,
    ...details,
  });
  const source = (path: string, pattern: string, label: string): CriterionProbe => ({
    kind: 'source',
    path,
    pattern,
    label,
  });
  const file = (name: string, format?: GraphicFormat): CriterionProbe =>
    format ? { kind: 'file', name, format } : { kind: 'file', name };
  const css = (selectors: string[], properties: string[], tokens: string[]): CriterionProbe => ({
    kind: 'css',
    path: style,
    selectors,
    properties,
    tokens,
  });
  const script = (pattern: string, label: string): CriterionProbe => ({
    kind: 'script',
    page,
    pattern,
    label,
  });
  return {
    html,
    source,
    file,
    css,
    script,
    /** The HTML5 document row common to INF.03 papers: doctype, charset, Polish, head and body. */
    document: (): CriterionProbe[] => [
      source(page, '<!doctype\\s+html\\s*>', 'deklaracja <!DOCTYPE html>'),
      html('html[lang|="pl" i]'),
      html(
        'meta[charset="utf-8" i], meta[charset="utf8" i], meta[charset="iso-8859-2" i], meta[http-equiv="content-type" i][content*="charset=utf-8" i]',
      ),
      source(page, '<head[\\s>]', 'sekcja <head>'),
      source(page, '<body[\\s>]', 'sekcja <body>'),
    ],
    /** External stylesheet as the only source of formatting. */
    stylesheet: (): CriterionProbe[] => [
      html('link[rel="stylesheet" i]', { attribute: 'href', equals: style }),
      file(style),
      html('style, [style]', { minCount: 0, maxCount: 0 }),
    ],
  };
}

/** A CSS property set to a value, not a longer property ending with the same name. */
export const notProperty = '(?<![-\\w])';

export const PRINTED_NOTES = {
  screenshots:
    'Zrzut musi pokazywać cały ekran z paskiem zadań, a zapytanie ma działać dla każdego zestawu danych. Wykadrowanych zrzutów egzaminator nie ocenia; gdy nie widać wszystkich rekordów, sprawdza w phpMyAdmin.',
  texts:
    'W napisach dopuszczalne są drobne literówki, inna wielkość liter, brak polskich znaków i cudzysłowy.',
  css: 'Gdy R.3.5 nie jest spełnione, egzaminator ocenia R.4 w samym pliku CSS. Składnia musi być zgodna ze specyfikacją CSS.',
} as const;
