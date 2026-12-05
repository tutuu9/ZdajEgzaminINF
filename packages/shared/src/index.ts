export type Mode = 'nauka' | 'trening' | 'egzamin';
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Qualification = 'INF.03' | 'INF.04';
export type CriterionStatus = 'passed' | 'failed' | 'manual' | 'unchecked' | 'error';
export type CheckMethod =
  'file' | 'dom' | 'style' | 'javascript' | 'php' | 'sql' | 'image' | 'manual';
export type RuntimeProfile = 'web' | 'php-mariadb';
export interface ProjectFile {
  path: string;
  content: string;
  encoding?: 'utf8' | 'base64';
}
export interface Topic {
  id: string;
  title: string;
  description: string;
  icon: string;
}
export interface GuidanceStep {
  title: string;
  body: string;
  checkpoint: string;
}
export interface CheckSpec {
  type: string;
  [key: string]: unknown;
}
export interface Criterion {
  id: string;
  title: string;
  description: string;
  method: CheckMethod;
  source: 'educational' | 'official';
  points: number;
  check?: CheckSpec;
}
export interface TaskVersion {
  id: string;
  version: number;
  title: string;
  summary: string;
  qualification: Qualification;
  topicIds: string[];
  technologies: string[];
  durationMinutes: number;
  difficulty: Level;
  runtimeProfile: RuntimeProfile;
  requirements: string[];
  starterFiles: ProjectFile[];
  guidance: Record<Level, GuidanceStep[]>;
  hints: string[];
  criteria: Criterion[];
  followUp: string;
  origin: 'original' | 'exam';
  sourceCatalogId?: string;
  supportStatus?: 'full' | 'partial' | 'catalog-only';
}
export type PublicTask = Omit<TaskVersion, 'criteria' | 'hints'> & {
  criteria: Omit<Criterion, 'check'>[];
};
export interface Lesson {
  id: string;
  version: number;
  topicId: string;
  title: string;
  summary: string;
  minutes: number;
  level: Level;
  body: string;
  objectives: string[];
  exerciseIds: string[];
  order?: number;
}
export interface Exercise {
  id: string;
  topicId: string;
  title: string;
  prompt: string;
  starter: string;
  language: string;
  hints: string[];
  solution: string;
  explanation: string;
}
export type PublicExercise = Omit<Exercise, 'solution' | 'explanation'>;
export interface QuestionOption {
  id: string;
  text: string;
  explanation: string;
}
export interface QuestionRevision {
  id: string;
  version: number;
  topicId: string;
  level: Level;
  prompt: string;
  options: QuestionOption[];
  correctOptionId: string;
  explanation: string;
  reference: string;
  source?: QuestionSource;
}
export interface QuestionSource {
  catalogId: string;
  url: string;
  page: number;
  questionNumber: number;
  top?: number;
  bottom?: number;
}
export interface PublicQuestion {
  id: string;
  version: number;
  topicId: string;
  level: Level;
  prompt: string;
  options: { id: string; text: string }[];
  source?: QuestionSource;
}
export interface StudyActivity {
  id: string;
  title: string;
  explanation: string;
  instruction: string;
  /** Legacy isolated exercises only. Cumulative activities edit the project directly. */
  starterCode?: string;
  exampleCode: string;
  why: string[];
  check: { type: 'self-check'; prompt: string };
  targetFiles?: string[];
  placement?: string;
  checks?: StudyCheckSpec[];
}
export type StudyCheckStatus = 'passed' | 'failed' | 'manual' | 'unsupported' | 'error';
export type StudyCheckSpec = { id: string; title: string } & (
  | { kind: 'file'; path: string; nonEmpty?: boolean }
  | {
      kind: 'html';
      path: string;
      selector: string;
      attribute?: string;
      equals?: string;
      text?: string;
      minCount?: number;
    }
  | {
      kind: 'css';
      path: string;
      entry: string;
      selector: string;
      property: string;
      expected: string[];
    }
  | {
      kind: 'runtime';
      adapter:
        'kursy-calculator' | 'smoki-tabs' | 'firma-contact' | 'salon-calculator' | 'chat-messages';
      entry: string;
    }
  | { kind: 'manual'; prompt: string }
);
export interface StudyCheckRequest {
  token: string;
  guideVersion: number;
  activityId: string;
  projectRevision: number;
  files: ProjectFile[];
}
export interface StudyCheckResult {
  id: string;
  title: string;
  status: StudyCheckStatus;
  evidence: string;
  recommendation: string;
}
export interface StudyCheckReport {
  guideId: string;
  guideVersion: number;
  activityId: string;
  projectRevision: number;
  inputHash: string;
  createdAt: string;
  status: StudyCheckStatus;
  results: StudyCheckResult[];
  disclaimer: string;
}
export interface StudyCheckResponse {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  report?: StudyCheckReport;
  error?: string;
}
export interface ExamStudyStep {
  id: string;
  title: string;
  requirement: string;
  page?: number;
  explanation: string;
  starterCode?: string;
  code: string;
  language: string;
  fileName: string;
  why: string[];
  commonMistakes: string[];
  checkpoint: string;
  activities?: StudyActivity[];
}
export interface ExamStudyResource {
  id: string;
  title: string;
  url: string;
  kind: 'starter-archive' | 'solution-archive' | 'walkthrough' | 'criteria';
  publisher: string;
  provenance: 'cke' | 'third-party';
  description: string;
  checkedAt: string;
}
export interface ExamSolutionVariant {
  id: string;
  title: string;
  description: string;
  approach: string;
  url: string;
  downloadUrl?: string;
}
/** Supplemental teaching material; never part of the original CKE task or public bootstrap. */
export interface ExamStudyGuide {
  id: string;
  taskId: string;
  taskVersion: number;
  version: number;
  title: string;
  introduction: string;
  prerequisites: string[];
  steps: ExamStudyStep[];
  resources: ExamStudyResource[];
  variants: ExamSolutionVariant[];
  project?: {
    starterFiles: ProjectFile[];
    requiredFiles: string[];
    coverage: { requirement: string; page: number; activityIds: string[] }[];
  };
}
export interface ExamStudyResponse {
  guide: ExamStudyGuide;
  hintCount: number;
}
export interface QuestionFeedback {
  question: PublicQuestion;
  selectedOptionId: string | null;
  correctOptionId: string;
  correct: boolean;
  explanation: string;
  optionExplanations: Record<string, string>;
}
/** Feedback for one question of a learning series, given before the series is submitted. */
export interface QuestionCheck {
  selectedOptionId: string;
  correctOptionId: string;
  correct: boolean;
  explanation: string;
  optionExplanations: Record<string, string>;
}
export interface TheoryResult {
  correct: number;
  total: number;
  percentage: number;
  passed: boolean;
  results: QuestionFeedback[];
  submittedAt: string;
  timedOut?: boolean;
}
export interface CatalogEntry {
  sourcePdf?: {
    url: string;
    sourceLabel: string;
    sourceKind: 'official-source' | 'archive-copy';
    /** Present when the public PDF endpoint verifies the download against a reviewed checksum. */
    sha256?: string;
  };
  id: string;
  title: string;
  qualification: Qualification;
  formula: string;
  year: number | null;
  session: string | null;
  identifier: string | null;
  variant: string | null;
  topics: string[];
  technologies: string[];
  sourceUrl: string;
  sourceName: string;
  attachments: { title: string; url: string; type: string; sha256?: string }[];
  criteriaAvailability: 'available' | 'missing' | 'unverified';
  rightsStatus: 'original' | 'unknown' | 'permission-confirmed';
  importStatus: 'metadata-only' | 'verified' | 'incomplete';
  supportStatus: 'full' | 'partial' | 'catalog-only';
  checkedAt: string | null;
  notes: string;
  /**
   * What the paper's final page asks to hand in (catalogue revision 4): the files of the
   * results folder, as printed, and the assessed results. A file printed without an
   * extension (e.g. "baner1") may have any extension.
   */
  handIn?: CatalogHandIn;
  /** Image files the paper asks the learner to prepare, with their measurable properties. */
  graphics?: CatalogGraphic[];
}
export type GraphicFormat = 'jpeg' | 'png' | 'gif';
/**
 * One image requirement from the paper. Only measurable properties are recorded; what the
 * image shows (text, colour, crop) stays a visual comparison with the paper's illustration.
 */
export interface CatalogGraphic {
  /** File name as printed; a name without an extension may have any extension. */
  file: string;
  /** Page of the original PDF that describes the image. */
  page: number;
  /** Accepted formats, e.g. ['png', 'gif'] for "a format that keeps transparency". */
  formats: GraphicFormat[];
  /** Exact size required by the paper, in pixels. */
  width?: number;
  height?: number;
  /**
   * Size of the archive original when only one side is given and proportions must be kept.
   * The other side is then expected within ±5 px, as the marking criteria allow.
   */
  original?: { width: number; height: number };
  /** The paper asks for a transparent background. */
  transparent?: boolean;
  /** Animation: number of frames and the delay of each frame. */
  frames?: number;
  frameDelayMs?: number;
}
export interface CatalogHandIn {
  /** Page of the original PDF that lists the files and results. */
  page: number;
  files: string[];
  results: string[];
}
export interface CriterionResult {
  criterionId: string;
  title: string;
  method: CheckMethod;
  source: 'educational' | 'official';
  points: number;
  status: CriterionStatus;
  evidence: string;
  recommendation: string;
}
export interface CheckReport {
  taskId: string;
  taskVersion: number;
  createdAt: string;
  results: CriterionResult[];
  confirmedPoints: number;
  checkedPoints: number;
  totalPoints: number;
  complete: boolean;
  percentage: number | null;
  runtimeMs: number;
  disclaimer: string;
  timedOut?: boolean;
}
export interface CheckResponse {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  report?: CheckReport;
  error?: string;
}
export interface SiteSettings {
  aiEnabled: boolean;
  checkingEnabled: boolean;
  /** Learner-initiated SQL/PHP runs; additionally requires checkingEnabled and a live worker. */
  runtimeRunsEnabled: boolean;
  aiBudgetUsd: number;
  aiDailyLimit: number;
  aiInputTokenLimit: number;
  aiOutputTokenLimit: number;
  aiInputPricePerMillion: number;
  aiOutputPricePerMillion: number;
  queueLimit: number;
}
export const DEFAULT_SETTINGS: SiteSettings = {
  aiEnabled: false,
  checkingEnabled: true,
  runtimeRunsEnabled: false,
  aiBudgetUsd: 2,
  aiDailyLimit: 30,
  aiInputTokenLimit: 48000,
  aiOutputTokenLimit: 1500,
  aiInputPricePerMillion: 0.3,
  aiOutputPricePerMillion: 1.2,
  queueLimit: 20,
};
export interface ShortPracticeSource {
  catalogId: string;
  page: number;
  queryNumber: number;
}

/** Public teaching material based on two reviewed CKE paper fragments. */
export interface SqlShortPractice {
  id: string;
  example: {
    source: ShortPracticeSource;
    sql: string;
    explanation: string;
  };
  exercise: {
    source: ShortPracticeSource;
    prompt: string;
    tables: { name: string; columns: string[] }[];
    starterSql: string;
    exampleSql: string;
    hint: string;
  };
}
export type SqlJoinPractice = SqlShortPractice;

export interface PostShortPractice {
  source: Omit<ShortPracticeSource, 'queryNumber'>;
  taskVersion: number;
  stepId: string;
  activityId: string;
  starterFiles: ProjectFile[];
}

export interface Bootstrap {
  topics: Topic[];
  tasks: PublicTask[];
  lessons: Lesson[];
  exercises: PublicExercise[];
  catalog: CatalogEntry[];
  features: {
    aiAvailable: boolean;
    checkingAvailable: boolean;
    runsAvailable: boolean;
    runScope?: RuntimeRunScope;
  };
  questionCount: number;
  /** IDs of the current CKE questions. Answers and revisions are served through theory tickets. */
  reviewQuestionIds: string[];
  /** Topics with current published CKE theory questions. */
  theoryTopicIds?: string[];
  shortPractice?: SqlJoinPractice;
  groupByPractice?: SqlShortPractice;
  postPractice?: PostShortPractice;
}
export interface AttemptTicket {
  id: string;
  token: string;
  deadlineAt: string | null;
}
export interface TheoryTicket extends AttemptTicket {
  questions: PublicQuestion[];
}
export const THEORY_REVIEW_LIMIT = 5;
export const MAX_THEORY_SERIES_QUESTIONS = 100;
export type TheoryStartRequest = { mode: 'nauka' | 'trening'; level: Level } & (
  | { count?: number; topicId?: string; questionIds?: never }
  | { questionIds: string[]; count?: never; topicId?: never }
);
export interface AttemptSnapshot {
  id: string;
  taskId?: string;
  taskVersion?: number;
  mode: Mode;
  level: Level;
  kind: 'practice' | 'theory';
  title: string;
  createdAt: string;
  updatedAt: string;
  deadlineAt: string | null;
  submittedAt?: string;
  ticket: AttemptTicket;
  files?: ProjectFile[];
  questions?: PublicQuestion[];
  answers?: Record<string, string>;
  /** Learning mode only: questions already checked one by one; their answers are final. */
  checked?: Record<string, QuestionCheck>;
  hintCount: number;
  revealedHints?: string[];
  report?: CheckReport;
  theoryResult?: TheoryResult;
  checkJob?: { id: string; token: string };
  revision?: number;
  hintOffset?: number;
  legacyProjectId?: string;
  workspace?: {
    view: 'study' | 'code' | 'sheet' | 'preview' | 'report';
    studyPanel?: 'lesson' | 'code' | 'preview';
    sheetPage?: number;
    activeFile: string;
    previewEntry: string;
    editors: Record<string, { anchor: number; head: number; scrollTop: number }>;
  };
  study?: {
    guide: ExamStudyGuide;
    current: string;
    /** A separate practice attempt for one stage of the pinned course. */
    focusStepId?: string;
    /** Restricts a short practice attempt to one activity within its stage. */
    focusActivityId?: string;
    completed: Record<
      string,
      {
        status: 'passed' | 'manual';
        revision: number;
        filesHash: string;
        checkedAt: string;
        evidence: string;
      }
    >;
    viewedExamples: string[];
  };
  recovery?: { id: string; createdAt: string; reason: string; files: ProjectFile[] }[];
  /** Browser-local teaching checkpoints, separate from submitted solutions and scores. */
  studyComparison?: {
    checkpoints: StudyComparisonCheckpoint[];
    /** Changes only after an explicit restore; editors start a fresh undo session. */
    restorationId?: string;
  };
}
export interface StudyComparisonCheckpoint {
  id: string;
  guideId: string;
  guideVersion: number;
  activityId: string;
  createdAt: string;
  files: ProjectFile[];
  activeFile: string;
  previewEntry: string;
  prediction?: { questionId: string; choiceId: string };
}
export const MAX_STUDY_CHECKPOINTS = 8;
export const MAX_STUDY_CHECKPOINT_BYTES = 20 * 1024 * 1024;
export interface ContentDraft {
  id: string;
  kind: string;
  key: string;
  version: number;
  status: string;
  payload: unknown;
  createdAt: string;
}
export interface AdminDashboard {
  settings: SiteSettings;
  budget: { spentUsd: number; reservedUsd: number; limitUsd: number };
  stats: Record<string, number>;
  events: { id: string; type: string; detail: unknown; createdAt: string }[];
  jobs: { id: string; status: string; taskId: string; createdAt: string }[];
  balance?: unknown;
}
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_EXTRACTED_BYTES = 50 * 1024 * 1024;
export const MAX_PROJECT_FILES = 500;
/** Limits of a learner-initiated SQL/PHP run. The sandbox enforces its own copies. */
export const MAX_RUN_DUMP_BYTES = 2 * 1024 * 1024;
export const MAX_RUN_SQL_CHARACTERS = 64 * 1024;
export const MAX_RUN_FIELDS = 20;
export const MAX_RUN_FIELD_CHARACTERS = 2000;
export function isRunParameterList(value: unknown): value is [string, string][] {
  return (
    Array.isArray(value) &&
    value.length <= MAX_RUN_FIELDS &&
    value.every(
      (pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair[0] !== '' &&
        pair.every((part) => typeof part === 'string' && part.length <= MAX_RUN_FIELD_CHARACTERS),
    )
  );
}
/** Text files of one run. Stored in the job row, so it stays far below the project limit. */
export const MAX_RUN_INPUT_BYTES = 4 * 1024 * 1024;
export interface RuntimeRunScope {
  taskId: string;
  mode: Mode;
}

export const riverJoinPractice = {
  id: 'river-warning-join',
  taskId: 'inf03-03-24-06-sg',
  taskVersion: 1,
  mode: 'nauka',
} as const;

export function matchesRunScope(scope: RuntimeRunScope, taskId: string, mode: string): boolean {
  return scope.taskId === taskId && scope.mode === mode;
}

export interface SandboxRunSubmission {
  token: string;
  projectRevision: number;
  run: SandboxRunRequest;
  files: ProjectFile[];
}
export interface SandboxRunResponse {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  result?: SandboxRunResult;
  error?: string;
}
/** One execution of the learner's own database and code. It carries no assessment. */
export interface SandboxRunRequest {
  /** Database created for this run; chosen by the learner as the paper instructs. */
  database: string;
  /** Project path of the learner's own `.sql` file, imported before anything else. */
  dumpPath: string | null;
  /** Statements executed in order after the import. */
  sql: string;
  /** Optional educational comparison available in the pinned learning course. */
  practice?: typeof riverJoinPractice.id;
  /** One page request made after the statements. */
  php: {
    entry: string;
    method: 'GET' | 'POST';
    fields: [string, string][];
    /** Query string on a POST target. GET requests place all parameters in fields. */
    query?: [string, string][];
  } | null;
}
export interface SandboxRunStatement {
  index: number;
  text: string;
  status: 'rows' | 'ok' | 'error' | 'skipped';
  columns?: string[];
  rows?: (string | null)[][];
  rowCount?: number;
  truncated?: boolean;
  affectedRows?: number | null;
  error?: { code: number | null; sqlState: string | null; message: string };
}
export type SqlResultFeedback =
  | { status: 'match' }
  | { status: 'columns'; expected: string[]; actualCount: number; missing?: string[] }
  | { status: 'rows'; missing: (string | null)[][]; extra: (string | null)[][] }
  | { status: 'unavailable'; reason: 'reference' | 'statement' | 'truncated' };

export interface SandboxRunResult {
  database: string;
  import: {
    ok: boolean;
    error?: string;
    tables: { name: string; rows: number | null }[] | null;
  } | null;
  statements: SandboxRunStatement[];
  practice?: SqlResultFeedback;
  omittedStatements: number;
  php: {
    status: number | null;
    contentType: string | null;
    html: string;
    truncated: boolean;
    finalPath: string | null;
    redirect?: string;
    error?: 'timeout' | 'unavailable';
    messages: string;
  } | null;
  /** The learner's statements stopped the database server of this run. */
  serverStopped: boolean;
  runtimeMs: number;
  disclaimer: string;
}
export const toPublicQuestion = (q: QuestionRevision): PublicQuestion => ({
  id: q.id,
  version: q.version,
  topicId: q.topicId,
  level: q.level,
  prompt: q.prompt,
  options: q.options.map(({ id, text }) => ({ id, text })),
  ...(q.source ? { source: q.source } : {}),
});
export const toPublicTask = ({ criteria, hints: _hints, ...task }: TaskVersion): PublicTask => ({
  ...task,
  criteria: criteria.map(({ check: _check, ...criterion }) => criterion),
});
export * from './faq.js';
