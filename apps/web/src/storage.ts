import { openDB } from 'idb';
import { strFromU8, strToU8, zipSync } from 'fflate';
import {
  MAX_EXTRACTED_BYTES,
  MAX_PROJECT_FILES,
  MAX_UPLOAD_BYTES,
  type AttemptSnapshot,
  type Level,
  type ProjectFile,
} from '@zdaj/shared';
import { extractBrowserZip, safePath } from './safe-zip';
import { planBackupMerge, readProgressBackup, type LearningValue } from './backup-merge';
import { restoreReview, storedReview, type ExamReview } from './exam-report';
export { safePath } from './safe-zip';

const database = () =>
  openDB('zdaj-egzamin-inf', 1, {
    upgrade(db) {
      db.createObjectStore('attempts', { keyPath: 'id' });
      db.createObjectStore('preferences');
      db.createObjectStore('learning');
    },
  });

export async function listAttempts(): Promise<AttemptSnapshot[]> {
  const db = await database();
  return ((await db.getAll('attempts')) as AttemptSnapshot[]).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}
export async function readAttempt(id: string): Promise<AttemptSnapshot | undefined> {
  return (await database()).get('attempts', id);
}
export async function saveAttempt(attempt: AttemptSnapshot): Promise<void> {
  try {
    await (await database()).put('attempts', structuredClone(attempt));
  } catch {
    throw new Error(
      'Nie udało się zapisać próby w przeglądarce. Sprawdź wolne miejsce i wyeksportuj postęp przed zamknięciem strony.',
    );
  }
}
/**
 * Applies a change to the stored attempt inside one transaction. A theory series open in two
 * tabs then adds each tab's answers to the latest saved state instead of overwriting it.
 */
export async function updateAttempt(
  id: string,
  change: (stored: AttemptSnapshot) => AttemptSnapshot,
): Promise<AttemptSnapshot> {
  try {
    const tx = (await database()).transaction('attempts', 'readwrite');
    const stored = (await tx.store.get(id)) as AttemptSnapshot | undefined;
    if (!stored) {
      await tx.done;
      throw new Error('missing');
    }
    const next = structuredClone(change(stored));
    await tx.store.put(next);
    await tx.done;
    return next;
  } catch {
    throw new Error(
      'Nie udało się zapisać próby w przeglądarce. Sprawdź wolne miejsce i wyeksportuj postęp przed zamknięciem strony.',
    );
  }
}
/** Compare-and-swap prevents another tab or an older queued update from erasing code. */
export async function saveProjectRevision(
  attempt: AttemptSnapshot,
  expectedRevision: number,
): Promise<void> {
  const db = await database();
  const tx = db.transaction('attempts', 'readwrite');
  const old = (await tx.store.get(attempt.id)) as AttemptSnapshot | undefined;
  if ((old?.revision ?? 0) !== expectedRevision) {
    await tx.done;
    throw new Error(
      'Projekt zmienił się w innej karcie. Zachowaliśmy Twój tekst na tej stronie. Pobierz kopię przed wczytaniem nowszego zapisu.',
    );
  }
  await tx.store.put(structuredClone(attempt));
  await tx.done;
}
/** Preserve the current project as a separate copy and restore its files in one commit. */
export async function saveStudyCheckpointRestore(
  restored: AttemptSnapshot,
  copy: AttemptSnapshot,
  expectedRevision: number,
  signal: AbortSignal,
): Promise<void> {
  const cancelled = () =>
    new Error('Projekt zmienił się podczas przywracania. Zachowano bieżący kod. Spróbuj ponownie.');
  const db = await database();
  if (signal.aborted) throw cancelled();
  if (restored.id === copy.id) throw new Error('Kopia musi mieć oddzielny identyfikator.');
  const tx = db.transaction('attempts', 'readwrite');
  // Attach a rejection handler immediately, including when a pending read is aborted.
  void tx.done.catch(() => undefined);
  const abort = () => {
    try {
      tx.abort();
    } catch {
      /* A failed request may have already ended this transaction. */
    }
  };
  signal.addEventListener('abort', abort, { once: true });
  try {
    const saved = (await tx.store.get(restored.id)) as AttemptSnapshot | undefined;
    if (!saved || (saved.revision ?? 0) !== expectedRevision)
      throw new Error(
        'Projekt zmienił się w innej karcie. Nie przywrócono plików. Pobierz bieżący kod przed wczytaniem nowszego zapisu.',
      );
    if (await tx.store.get(copy.id))
      throw new Error('Nie udało się utworzyć oddzielnej kopii pracy.');
    if (signal.aborted) throw cancelled();
    await tx.store.add(structuredClone(copy));
    await tx.store.put(structuredClone(restored));
    await tx.done;
  } catch (cause) {
    abort();
    await tx.done.catch(() => undefined);
    if (signal.aborted) throw cancelled();
    if (!(cause instanceof Error) || cause instanceof DOMException)
      throw new Error(
        'Nie udało się zapisać kopii przed przywróceniem. Bieżące pliki nie zostały zmienione. Sprawdź wolne miejsce i pobierz swoją pracę.',
      );
    throw cause;
  } finally {
    signal.removeEventListener('abort', abort);
  }
}
export async function removeAttempt(id: string): Promise<void> {
  await (await database()).delete('attempts', id);
}
export async function getLevel(): Promise<Level> {
  return ((await (await database()).get('preferences', 'level')) as Level) || 'beginner';
}
export async function storeLevel(level: Level): Promise<void> {
  await (await database()).put('preferences', level, 'level');
}
export async function completedLessons(): Promise<string[]> {
  return ((await (await database()).getAllKeys('learning')) as string[]).filter(
    (key) => !key.startsWith('exercise:'),
  );
}
export async function readExercise(id: string): Promise<string | undefined> {
  return (await database()).get('learning', `exercise:${id}`);
}
export async function saveExercise(id: string, code: string): Promise<void> {
  await (await database()).put('learning', code, `exercise:${id}`);
}
export async function readStudyArchive(
  projectId: string,
): Promise<{ key: string; content: string }[]> {
  const db = await database();
  const keys = (await db.getAllKeys('learning'))
    .map(String)
    .filter(
      (key) =>
        key.startsWith(`exercise:study-${projectId}-`) ||
        key.startsWith(`exercise:study-flow-${projectId}-`),
    );
  return Promise.all(
    keys.map(async (key) => ({ key, content: String(await db.get('learning', key)) })),
  );
}
export async function markLesson(id: string, completed: boolean): Promise<void> {
  const db = await database();
  if (completed) await db.put('learning', { completedAt: new Date().toISOString() }, id);
  else await db.delete('learning', id);
}

const unsupportedImages = /\.(bmp|jfif|avif|tiff?|heic)$/i;
const binaryExtensions = /\.(png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf)$/i;
const textExtensions = /\.(html?|css|js|php|txt|sql|json|xml|svg|md|csv)$/i;
/** Entries an operating system or archiver adds on its own; the server refuses them too. */
const systemEntry = (path: string) =>
  path
    .split('/')
    .some(
      (part) =>
        part === '__MACOSX' || part.startsWith('.') || /^(?:thumbs\.db|desktop\.ini)$/i.test(part),
    );

function readProjectFile(path: string, bytes: Uint8Array): { file: ProjectFile; recoded: boolean } {
  safePath(path);
  if (unsupportedImages.test(path))
    throw new Error(
      `Plik ${path} ma format, którego projekt nie obsługuje. Zapisz obraz jako JPG lub PNG i wczytaj go ponownie.`,
    );
  if (binaryExtensions.test(path)) {
    let content = '';
    for (let i = 0; i < bytes.length; i += 16384)
      content += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return { file: { path, content: btoa(content), encoding: 'base64' }, recoded: false };
  }
  try {
    const content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { file: { path, content, encoding: 'utf8' }, recoded: false };
  } catch {
    // Files from older Windows editors are often saved as Windows-1250.
    if (!textExtensions.test(path))
      throw new Error(`Plik ${path} nie jest plikiem tekstowym ani obsługiwanym obrazem.`);
    const content = new TextDecoder('windows-1250').decode(bytes);
    return { file: { path, content, encoding: 'utf8' }, recoded: true };
  }
}
export function bytesToFile(path: string, bytes: Uint8Array): ProjectFile {
  return readProjectFile(path, bytes).file;
}

export interface ImportedProject {
  files: ProjectFile[];
  /** Archive entries left out because the project cannot hold them. */
  skipped: string[];
  /** Text files read as Windows-1250 and stored as UTF-8. */
  recoded: string[];
}

/**
 * Turns an unpacked archive into project files the way the checking server reads the same
 * archive: system entries are dropped and a single enclosing folder is removed, so a page
 * finds its images where the learner expects them.
 */
export function projectFromArchive(unpacked: Record<string, Uint8Array>): ImportedProject {
  let entries = Object.entries(unpacked).filter(([path]) => !systemEntry(path));
  const first = entries[0]?.[0].split('/')[0];
  if (first && entries.every(([path]) => path.startsWith(`${first}/`)))
    entries = entries.map(([path, bytes]) => [path.slice(first.length + 1), bytes]);
  const result: ImportedProject = { files: [], skipped: [], recoded: [] };
  for (const [path, bytes] of entries) {
    try {
      const { file, recoded } = readProjectFile(path, bytes);
      result.files.push(file);
      if (recoded) result.recoded.push(path);
    } catch {
      result.skipped.push(path);
    }
  }
  if (!result.files.length)
    throw new Error('Archiwum nie zawiera plików, które można wczytać do projektu.');
  return result;
}
export function fileBytes(file: ProjectFile): Uint8Array {
  return file.encoding === 'base64'
    ? Uint8Array.from(atob(file.content), (c) => c.charCodeAt(0))
    : strToU8(file.content);
}
export async function importProject(files: FileList | File[]): Promise<ImportedProject> {
  const list = Array.from(files);
  if (list.reduce((n, file) => n + file.size, 0) > MAX_UPLOAD_BYTES)
    throw new Error('Przesyłane pliki mogą zajmować maksymalnie 10 MiB.');
  if (list.length === 1 && /\.zip$/i.test(list[0]!.name))
    return projectFromArchive(
      await extractBrowserZip(new Uint8Array(await list[0]!.arrayBuffer())),
    );
  if (list.length > MAX_PROJECT_FILES)
    throw new Error('Projekt może zawierać maksymalnie 500 plików.');
  if (list.some((file) => /\.(zip|7z|rar|tar|gz)$/i.test(file.name)))
    throw new Error('Wybierz pojedynczy plik ZIP albo pliki projektu.');
  const result = await Promise.all(
    list.map(async (file) => readProjectFile(file.name, new Uint8Array(await file.arrayBuffer()))),
  );
  if (new Set(result.map((item) => item.file.path.toLocaleLowerCase('pl'))).size !== result.length)
    throw new Error('Nazwy plików nie mogą się powtarzać.');
  return {
    files: result.map((item) => item.file),
    skipped: [],
    recoded: result.filter((item) => item.recoded).map((item) => item.file.path),
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function downloadProject(files: ProjectFile[], filename: string): void {
  const zip = zipSync(
    Object.fromEntries(files.map((file) => [safePath(file.path), fileBytes(file)])),
  );
  downloadBlob(new Blob([zip as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), filename);
}

export async function exportProgress(): Promise<void> {
  const db = await database();
  const learningKeys = await db.getAllKeys('learning');
  const learning = Object.fromEntries(
    await Promise.all(
      learningKeys.map(async (key) => [String(key), await db.get('learning', key)]),
    ),
  );
  const attempts = await listAttempts();
  const examReviews: Record<string, ExamReview> = {};
  for (const attempt of attempts) {
    const review = storedReview(attempt.id);
    if (review) examReviews[attempt.id] = review;
  }
  const payload = {
    format: 'zdaj-egzamin-inf',
    version: 2,
    exportedAt: new Date().toISOString(),
    attempts,
    level: await getLevel(),
    completedLessons: await completedLessons(),
    learning,
    examReviews,
  };
  const bytes = strToU8(JSON.stringify(payload));
  if (bytes.length > MAX_EXTRACTED_BYTES)
    throw new Error(
      'Postęp przekracza limit 50 MiB jednej kopii. Pobierz duże projekty osobno przed usunięciem ich starych prób.',
    );
  const zip = zipSync({ 'postep.json': bytes });
  downloadBlob(
    new Blob([zip as Uint8Array<ArrayBuffer>], { type: 'application/zip' }),
    `zdaj-inf-postep-${new Date().toISOString().slice(0, 10)}.zip`,
  );
}
/**
 * Restores report reviews after an import, never over a review this browser already has. An
 * attempt stored under a new id gets the review of its backup id; an attempt already present
 * under the same id (a skipped duplicate) gets its own.
 */
function restoreReviews(
  reviews: Record<string, ExamReview>,
  sources: Record<string, string>,
  existing: Set<string>,
) {
  const imported = new Set(Object.values(sources));
  for (const [id, source] of Object.entries(sources)) {
    const review = reviews[source];
    if (review) restoreReview(id, review);
  }
  for (const [id, review] of Object.entries(reviews))
    if (!imported.has(id) && existing.has(id)) restoreReview(id, review);
}

export async function importProgress(file: File): Promise<number> {
  if (file.size > MAX_EXTRACTED_BYTES)
    throw new Error('Kopia postępu jest zbyt duża (limit 50 MiB).');
  const unzipped = await extractBrowserZip(new Uint8Array(await file.arrayBuffer()));
  if (!unzipped['postep.json'] || Object.keys(unzipped).length !== 1)
    throw new Error('To nie jest kopia postępu Zdaj Egzamin INF.');
  const data = readProgressBackup(JSON.parse(strFromU8(unzipped['postep.json'])));
  const db = await database();
  const tx = db.transaction(['attempts', 'preferences', 'learning'], 'readwrite');
  try {
    const existing = (await tx.objectStore('attempts').getAll()) as AttemptSnapshot[];
    const keys = await tx.objectStore('learning').getAllKeys();
    const values = await tx.objectStore('learning').getAll();
    const existingLearning = Object.fromEntries(
      keys.map((key, index) => [String(key), values[index]]),
    ) as Record<string, LearningValue>;
    const additions = planBackupMerge(existing, existingLearning, data);
    for (const attempt of additions.attempts) await tx.objectStore('attempts').put(attempt);
    for (const [key, value] of Object.entries(additions.learning))
      await tx.objectStore('learning').put(value, key);
    if ((await tx.objectStore('preferences').get('level')) === undefined)
      await tx.objectStore('preferences').put(data.level, 'level');
    await tx.done;
    restoreReviews(data.examReviews, additions.sources, new Set(existing.map(({ id }) => id)));
  } catch (cause) {
    try {
      tx.abort();
    } catch {
      /* A failed request may have already aborted the transaction. */
    }
    await tx.done.catch(() => undefined);
    throw cause;
  }
  return data.attempts.length;
}
