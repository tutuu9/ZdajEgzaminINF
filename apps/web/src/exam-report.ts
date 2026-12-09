/**
 * Facts for the report after a simulated exam: time used and which of the paper's
 * required files exist in the project. Nothing here is a score; the learner's own
 * review of the assessed results is kept separately in this browser.
 */
import type { ProjectFile } from '@zdaj/shared';

export type HandInStatus = 'present' | 'wrong-case' | 'missing';
export interface HandInFile {
  /** As printed in the paper. */
  name: string;
  status: HandInStatus;
  /** The project file that matched, when its name differs from the printed one. */
  actual?: string;
}

const baseName = (path: string) => path.split('/').pop() ?? path;
const withoutExtension = (name: string) => name.replace(/\.[^.]+$/, '');

/**
 * Compares printed names with the project. A name printed without an extension (as in
 * INF.03-01-24.01-SG) matches any extension. Letter case matters on the examiner's side,
 * so a case-only difference is reported separately.
 */
export function matchHandInFiles(required: string[], files: ProjectFile[]): HandInFile[] {
  const names = files.map((file) => baseName(file.path));
  return required.map((name) => {
    const comparable = (candidate: string) =>
      name.includes('.') ? candidate : withoutExtension(candidate);
    const exact = names.find((candidate) => comparable(candidate) === name);
    if (exact)
      return exact === name
        ? { name, status: 'present' }
        : { name, status: 'present', actual: exact };
    const loose = names.find(
      (candidate) => comparable(candidate).toLowerCase() === name.toLowerCase(),
    );
    return loose ? { name, status: 'wrong-case', actual: loose } : { name, status: 'missing' };
  });
}

export interface ExamTiming {
  limitMinutes: number;
  usedMinutes: number;
  overtime: boolean;
}

/** Time from the start of the timed attempt (deadline minus duration) to hand-in. */
export function examTiming(
  deadlineAt: string,
  submittedAt: string,
  limitMinutes: number,
): ExamTiming {
  const start = Date.parse(deadlineAt) - limitMinutes * 60_000;
  const used = Math.max(0, Date.parse(submittedAt) - start);
  return {
    limitMinutes,
    usedMinutes: Math.ceil(used / 60_000),
    overtime: Date.parse(submittedAt) > Date.parse(deadlineAt),
  };
}

export type ResultReview = 'done' | 'partial' | 'missing';
export interface ExamReview {
  /** Files the learner confirms having outside this project (e.g. screenshots). */
  confirmedFiles: string[];
  results: Record<string, ResultReview>;
  /** Row decisions for papers with recorded marking criteria (catalogue revision 6). */
  criteria?: Record<string, 'yes' | 'no'>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

const reviewKey = (attemptId: string) => `zdaj:exam-review:${attemptId}`;

/** A stored or imported review, with malformed parts dropped; undefined when unusable. */
export function parseReview(value: unknown): ExamReview | undefined {
  if (!isRecord(value) || !Array.isArray(value.confirmedFiles) || !isRecord(value.results))
    return undefined;
  const confirmedFiles = value.confirmedFiles.filter(
    (file): file is string => typeof file === 'string',
  );
  const results = Object.fromEntries(
    Object.entries(value.results).filter(
      (entry): entry is [string, ResultReview] =>
        entry[1] === 'done' || entry[1] === 'partial' || entry[1] === 'missing',
    ),
  );
  // Reviews saved before revision 6 have no row decisions; drop anything malformed.
  const criteria = isRecord(value.criteria)
    ? Object.fromEntries(
        Object.entries(value.criteria).filter(
          (entry): entry is [string, 'yes' | 'no'] => entry[1] === 'yes' || entry[1] === 'no',
        ),
      )
    : undefined;
  return { confirmedFiles, results, ...(criteria ? { criteria } : {}) };
}

/** The saved review, or undefined when this browser has none for the attempt. */
export function storedReview(attemptId: string): ExamReview | undefined {
  try {
    return parseReview(JSON.parse(localStorage.getItem(reviewKey(attemptId)) ?? 'null'));
  } catch {
    return undefined;
  }
}

export function loadReview(attemptId: string): ExamReview {
  return storedReview(attemptId) ?? { confirmedFiles: [], results: {} };
}

export function saveReview(attemptId: string, review: ExamReview) {
  try {
    localStorage.setItem(reviewKey(attemptId), JSON.stringify(review));
  } catch {
    /* The review still works for this visit without storage. */
  }
}

/** Restores a review from a backup without replacing one this browser already has. */
export function restoreReview(attemptId: string, review: ExamReview) {
  try {
    if (localStorage.getItem(reviewKey(attemptId)) === null)
      localStorage.setItem(reviewKey(attemptId), JSON.stringify(review));
  } catch {
    /* Without storage the imported attempts still open with an empty review. */
  }
}
