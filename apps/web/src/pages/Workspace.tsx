import { courseHref, findCourseModule, isCourseGuide, isCourseTask } from '../topic-courses';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Code2,
  Database,
  MousePointer2,
  Download,
  File,
  FilePlus2,
  FileText,
  FolderOpen,
  Lightbulb,
  Loader2,
  Play,
  Send,
  ShieldCheck,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Markdown from 'react-markdown';
import '../pdf-sheet.css';
import '../studio.css';
import type {
  AttemptSnapshot,
  AttemptTicket,
  CheckResponse,
  ExamStudyResponse,
  Mode,
  ProjectFile,
  PublicTask,
  SandboxRunResult,
} from '@zdaj/shared';
import { MAX_PROJECT_FILES, matchesRunScope, riverJoinPractice } from '@zdaj/shared';
import { useApp } from '../context';
import { api, errorMessage } from '../api';
import { AiAssistant } from '../components/AiAssistant';
import { DatabaseRunner } from '../components/DatabaseRunner';
import { ExamChecklist, ExamPlan } from '../components/ExamPlan';
import { ExamReport } from '../components/ExamReport';
import {
  ExamFolder,
  ExamReadiness,
  ExamReading,
  HandInDialog,
  StationClock,
  WallClock,
} from '../components/ExamStation';
import {
  clearReading,
  folderFiles,
  practiceCandidate,
  readReading,
  readStation,
  saveReading,
  saveStation,
  type ReadingPhase,
} from '../exam-station';
import { studySequence } from '../study-progress';
import { matchHandInFiles } from '../exam-report';
import { SqlPractice } from '../components/SqlPractice';
import { downloadProject, importProject, readAttempt, safePath, saveAttempt } from '../storage';
import { useProjectPreview } from '../inspector/use-project-preview';
import { MissingAssets } from '../components/MissingAssets';
import { GraphicsCheck } from '../components/GraphicsCheck';
import { PreviewConsole } from '../components/PreviewConsole';
import { InspectorOverlay, PageInspector } from '../components/PageInspector';
import '../inspector.css';
import { Editor, type EditorReveal } from '../components/Editor';
import { ProjectStore, projectStore, recoverySnapshot, type ProjectPatch } from '../project-store';
import '../cumulative.css';
import { ThemePicker } from '../components/ThemePicker';
import { Report } from '../components/Report';
import { PdfReadingGuide } from '../components/PdfReadingGuide';
import {
  EmptyState,
  ErrorNotice,
  Loading,
  ModePicker,
  Notice,
  PageHeading,
  Tags,
  Timer,
  levelLabel,
  modeLabel,
  plural,
  usePageTitle,
} from '../components/common';

const PdfSheet = lazy(() =>
  import('../components/PdfSheet').then((module) => ({ default: module.PdfSheet })),
);
const OriginalPdfReader = lazy(() =>
  import('../components/PdfSheet').then((module) => ({ default: module.PdfReader })),
);
const ExamStudy = lazy(() =>
  import('../components/ExamStudy').then((module) => ({ default: module.ExamStudy })),
);
function TaskPdfPanel({
  task,
  requestedPage,
  onPageChange,
  offline = false,
}: {
  task: PublicTask;
  requestedPage?: number;
  onPageChange?: (page: number) => void;
  /** An open exam has no internet: the external source link is left out. */
  offline?: boolean;
}) {
  const { data } = useApp();
  const entry = data?.catalog.find((item) => item.id === task.sourceCatalogId);
  if (entry?.sourcePdf)
    return (
      <OriginalPdfReader
        url={`/api/v1/catalog/${encodeURIComponent(entry.id)}/sheet.pdf`}
        title={entry.title}
        label={
          entry.sourcePdf.sourceKind === 'official-source'
            ? 'Oryginalny dokument CKE'
            : 'Oryginalny arkusz CKE · kopia w zewnętrznym archiwum'
        }
        sourceUrl={offline ? undefined : entry.sourcePdf.url}
        sourceLabel={entry.sourcePdf.sourceLabel}
        downloadName={`${entry.id}.pdf`}
        requestedPage={requestedPage}
        onPageChange={onPageChange}
      />
    );
  if (task.origin === 'exam')
    return (
      <Notice>
        Oryginalny PDF jest chwilowo niedostępny. <Link to="/arkusze">Otwórz katalog źródeł.</Link>
      </Notice>
    );
  return <PdfSheet task={task} requestedPage={requestedPage} onPageChange={onPageChange} />;
}

const usesDatabase = (task: PublicTask) =>
  task.technologies.some((technology) => technology === 'SQL' || technology === 'PHP');

const EDITOR_FONT_KEY = 'zdaj-editor-font';
function storedEditorFont() {
  try {
    const size = Number(localStorage.getItem(EDITOR_FONT_KEY));
    return Number.isInteger(size) && size >= 12 && size <= 18 ? size : 13;
  } catch {
    return 13;
  }
}

export function Workspace() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const attemptId = params.get('proba');
  const courseKey = params.get('kurs');
  const courseModule = findCourseModule(courseKey, id);
  const requestedStudy = params.get('widok') === 'nauka';
  const requestedMode = params.get('tryb');
  const requestedStage = !attemptId && requestedMode === 'nauka' ? params.get('etap') : null;
  const requestedActivity = requestedStage ? (params.get('krok') ?? undefined) : undefined;
  const { data, level, refreshProgress } = useApp();
  const [task, setTask] = useState<PublicTask | null>(null),
    [attempt, setAttempt] = useState<AttemptSnapshot | null>(null),
    [mode, setMode] = useState<Mode>('nauka');
  const courseBack =
    courseModule &&
    (attempt
      ? attempt.mode === 'nauka' &&
        attempt.study &&
        isCourseGuide(attempt.study.guide, courseModule.module)
      : requestedStage === courseModule.module.paper.step &&
        requestedActivity === courseModule.module.paper.activity)
      ? courseModule.course
      : undefined;
  usePageTitle(task?.title);
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [importNote, setImportNote] = useState(''),
    [saved, setSaved] = useState(true);
  const [layout, setLayout] = useState<'both' | 'editor' | 'preview'>('both');
  const [requirements, setRequirements] = useState(false);
  const [selected, setSelectedState] = useState(''),
    [editorReveal, setEditorReveal] = useState<EditorReveal>(),
    [newPath, setNewPath] = useState(''),
    [adding, setAdding] = useState(false),
    [tab, setTabState] = useState<
      'code' | 'preview' | 'report' | 'sheet' | 'study' | 'database' | 'folder'
    >('code'),
    [reading, setReading] = useState<ReadingPhase | null>(null),
    [handInOpen, setHandInOpen] = useState(false),
    [showSheet, setShowSheet] = useState(false),
    [sheetPage, setSheetPageState] = useState(1);
  const [previewEntry, setPreviewEntryState] = useState(''),
    [inspectSpacing, setInspectSpacing] = useState(false),
    [previewWidth, setPreviewWidth] = useState(0),
    [editorFont, setEditorFont] = useState(storedEditorFont),
    [inspectChoice, setInspectChoice] = useState<{ generation: string; id: string }>(),
    [checkStatus, setCheckStatus] = useState(''),
    [hintBusy, setHintBusy] = useState(false),
    [databaseVisited, setDatabaseVisited] = useState(false),
    [databasePage, setDatabasePage] = useState<{ path: string } | null>(null),
    [lastRun, setLastRun] = useState<SandboxRunResult | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null),
    iframeRef = useRef<HTMLIFrameElement>(null),
    inspectorToggleRef = useRef<HTMLButtonElement>(null),
    attemptRef = useRef<AttemptSnapshot | null>(null),
    autoSubmitted = useRef<string | null>(null);
  const storeRef = useRef<ProjectStore | null>(null);
  const [store, setStore] = useState<ProjectStore | null>(null);
  attemptRef.current = attempt;
  const currentReveal = editorReveal?.valid() ? editorReveal : undefined;
  useEffect(() => {
    if (editorReveal && !currentReveal) setEditorReveal(undefined);
  }, [editorReveal, currentReveal]);
  useEffect(() => {
    if (!store) return;
    const sync = () => {
      const state = store.get();
      setAttempt(state.project);
      attemptRef.current = state.project;
      setSheetPageState(state.project.workspace?.sheetPage ?? 1);
      setSaved(!state.saving && !state.error);
      if (state.error) setError(state.error);
    };
    sync();
    return store.subscribe(sync);
  }, [store]);
  useEffect(() => {
    if (!attempt?.studyComparison?.restorationId) return;
    setSelectedState(attempt.workspace?.activeFile ?? attempt.files?.[0]?.path ?? '');
    setPreviewEntryState(attempt.workspace?.previewEntry ?? '');
    setEditorReveal(undefined);
    void refreshProgress();
  }, [attempt?.studyComparison?.restorationId]);
  useEffect(() => {
    if (saved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saved]);
  const remember = useCallback((patch: Partial<NonNullable<AttemptSnapshot['workspace']>>) => {
    const controller = storeRef.current;
    if (!controller) return;
    void controller
      .patch((current) => ({
        ...current,
        workspace: {
          view: 'code',
          activeFile: '',
          previewEntry: '',
          editors: {},
          ...current.workspace,
          ...patch,
        },
      }))
      .catch((cause) => setError(errorMessage(cause)));
  }, []);
  const setSelected = (path: string) => {
    setEditorReveal(undefined);
    setSelectedState(path);
    remember({ activeFile: path });
  };
  const setTab = useCallback(
    (view: NonNullable<AttemptSnapshot['workspace']>['view']) => {
      setEditorReveal(undefined);
      setTabState(view);
      setLayout('both');
      remember({ view });
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set('widok', view === 'study' ? 'nauka' : view);
          return next;
        },
        { replace: true },
      );
    },
    [remember, setParams],
  );
  // The database view is a tool, not a place in the paper: it is reachable by URL but is
  // not stored as the project's last view, so older backups stay compatible.
  const openDatabase = (path?: string) => {
    if (path) setDatabasePage({ path });
    setEditorReveal(undefined);
    setTabState('database');
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('widok', 'baza');
        return next;
      },
      { replace: true },
    );
  };
  useEffect(() => {
    if (tab === 'database') setDatabaseVisited(true);
  }, [tab]);
  const setPreviewEntry = (path: string) => {
    setPreviewEntryState(path);
    remember({ previewEntry: path });
  };
  const inspectorEnabled =
    tab === 'study' &&
    attempt?.mode === 'nauka' &&
    !attempt.submittedAt &&
    !!attempt.study?.guide?.project;
  const projectPreview = useProjectPreview({
    project: attempt,
    entry: previewEntry,
    enabled: inspectorEnabled,
    iframe: iframeRef,
    toggleButton: inspectorToggleRef,
    onReveal: (source, valid) => {
      if (!valid()) return;
      const controller = storeRef.current;
      if (!controller) return;
      void controller
        .patch((latest) => ({
          ...latest,
          workspace: {
            view: 'study',
            previewEntry,
            editors: {},
            ...latest.workspace,
            activeFile: source.path,
            studyPanel: 'code',
          },
        }))
        .then(() => {
          if (!valid()) return;
          setInspectChoice(undefined);
          setSelectedState(source.path);
          setEditorReveal({ path: source.path, range: source.range, valid, scrollIntoView: true });
        })
        .catch((cause) => setError(errorMessage(cause)));
    },
    onExit: () => {
      setEditorReveal(undefined);
      remember({ studyPanel: 'preview' });
    },
  });
  const setSheetPage = (page: number) => {
    if (!Number.isSafeInteger(page) || page < 1) return;
    setSheetPageState(page);
    if (storeRef.current?.get().project.workspace?.sheetPage !== page)
      remember({ sheetPage: page });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setBusy(false);
    setError('');
    setAttempt(null);
    setEditorReveal(undefined);
    setDatabaseVisited(false);
    setDatabasePage(null);
    setLastRun(null);
    setTabState('code');
    setReading(null);
    setHandInOpen(false);
    storeRef.current = null;
    setStore(null);
    autoSubmitted.current = null;
    void (async () => {
      try {
        const stored = attemptId ? await readAttempt(attemptId) : undefined;
        if (attemptId && !stored)
          throw new Error(
            'Nie znaleziono tej próby w tej przeglądarce. Otwórz nową próbę lub zaimportuj kopię postępu.',
          );
        if (stored && stored.taskId !== id) throw new Error('Ta próba dotyczy innego projektu.');
        const version = stored?.taskVersion;
        const known = data?.tasks.find(
          (item) => item.id === id && (!version || item.version === version),
        );
        const current =
          known ??
          (await api<PublicTask>(
            `/tasks/${encodeURIComponent(id)}${version ? `?version=${version}` : ''}`,
          ));
        if (cancelled) return;
        setTask(current);
        // A reading phase that was open before a reload continues where it was.
        const phase =
          stored || requestedStage || current.origin !== 'exam'
            ? undefined
            : readReading(current.id, current.version);
        if (phase) setReading(phase);
        const restored = stored ? projectStore(stored) : null;
        storeRef.current = restored;
        setStore(restored);
        const active = restored?.get().project ?? stored;
        const requestedView = params.get('widok');
        const allowedView = ['study', 'code', 'sheet', 'preview', 'report'].includes(
          requestedView ?? '',
        )
          ? (requestedView as NonNullable<AttemptSnapshot['workspace']>['view'])
          : requestedView === 'nauka'
            ? 'study'
            : undefined;
        let initialView =
          allowedView ??
          active?.workspace?.view ??
          (active?.mode === 'nauka' ? 'study' : current.sourceCatalogId ? 'sheet' : 'code');
        if (active?.mode === 'egzamin' && !active.submittedAt && initialView === 'study')
          initialView = 'sheet';
        setTabState(
          requestedView === 'baza' && active && usesDatabase(current) ? 'database' : initialView,
        );
        setAttempt(active ?? null);
        setMode(
          stored?.mode ??
            (phase
              ? 'egzamin'
              : requestedMode === 'trening' || requestedMode === 'egzamin'
                ? requestedMode
                : 'nauka'),
        );
        setSelectedState(active?.workspace?.activeFile ?? active?.files?.[0]?.path ?? '');
        setSheetPageState(active?.workspace?.sheetPage ?? 1);
        setPreviewEntryState(
          active?.workspace?.previewEntry ??
            stored?.files?.find((file) => /\.(?:html?|php)$/i.test(file.path))?.path ??
            current.starterFiles.find((file) => /\.(?:html?|php)$/i.test(file.path))?.path ??
            '',
        );
        if (stored?.submittedAt && !allowedView && !active?.workspace) setTabState('report');
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, attemptId, requestedStage]);
  const update = useCallback(async (patch: ProjectPatch) => {
    if (!storeRef.current) throw new Error('Projekt nie jest jeszcze gotowy.');
    await storeRef.current.patch(patch);
  }, []);
  const changeFiles = (files: ProjectFile[]) => {
    if (!attemptRef.current || attemptRef.current.submittedAt || busy) return;
    void update((current) => ({ ...current, files })).catch(() => undefined);
  };
  const start = async (
    copyFiles?: ProjectFile[],
    focusStepId?: string,
    focusActivityId?: string,
  ) => {
    if (!task || busy) return;
    const studyTask = focusStepId
      ? (data?.tasks.find((item) => item.id === task.id) ?? task)
      : task;
    const startMode = focusStepId ? 'nauka' : mode;
    setBusy(true);
    setError('');
    try {
      const ticket = await api<AttemptTicket>('/attempts', {
        method: 'POST',
        body: { taskId: studyTask.id, taskVersion: studyTask.version, mode: startMode, level },
      });
      const now = new Date().toISOString();
      const next: AttemptSnapshot = {
        id: ticket.id,
        taskId: studyTask.id,
        taskVersion: studyTask.version,
        title: studyTask.title,
        kind: 'practice',
        mode: startMode,
        level,
        createdAt: now,
        updatedAt: now,
        deadlineAt: ticket.deadlineAt,
        ticket,
        files: structuredClone(copyFiles ?? studyTask.starterFiles),
        hintCount: 0,
        revealedHints: [],
      };
      let focusFile: string | undefined;
      let focusPage: number | undefined;
      let focusPreview: string | undefined;
      if (startMode === 'nauka' && (!copyFiles || focusStepId) && studyTask.sourceCatalogId) {
        const selectedModule = courseModule?.module;
        const module =
          selectedModule &&
          isCourseTask(studyTask, selectedModule) &&
          focusStepId === selectedModule.paper.step &&
          focusActivityId === selectedModule.paper.activity
            ? selectedModule
            : undefined;
        const response = await api<ExamStudyResponse>(`/attempts/${ticket.id}/study`, {
          method: 'POST',
          body: {
            token: ticket.token,
            ...(module ? { guideVersion: module.paper.guideVersion } : {}),
          },
        });
        const first = studySequence(response.guide, focusStepId, focusActivityId)[0];
        if (!first) throw new Error('Brakuje tego etapu w dostępnej wersji kursu.');
        if (!copyFiles) {
          const post = data?.postPractice;
          const groupBy = data?.groupByPractice?.exercise;
          const starterFiles = response.guide.project?.starterFiles ?? studyTask.starterFiles;
          const starter = module?.starter;
          if (module && starter && isCourseGuide(response.guide, module)) {
            next.files = structuredClone(
              starterFiles.map((file) => starter.find(({ path }) => path === file.path) ?? file),
            );
            focusPreview = next.files.find(({ path }) => path === module.preview)?.path;
          } else if (
            post &&
            post.source.catalogId === studyTask.sourceCatalogId &&
            post.taskVersion === studyTask.version &&
            post.stepId === focusStepId &&
            post.activityId === focusActivityId
          ) {
            next.files = structuredClone(post.starterFiles);
          } else if (
            groupBy &&
            groupBy.source.catalogId === studyTask.sourceCatalogId &&
            focusStepId === 'queries' &&
            focusActivityId === 'group'
          ) {
            next.files = starterFiles.map((file) =>
              file.path === first.step.fileName
                ? { ...file, content: groupBy.starterSql }
                : { ...file },
            );
          } else next.files = structuredClone(starterFiles);
        }
        if (focusStepId) {
          next.title = `${studyTask.title} · ${focusActivityId ? first.activity.title : first.step.title}`;
          const path = first.activity.targetFiles?.[0] ?? first.step.fileName;
          focusFile = next.files?.find((file) => file.path === path)?.path;
          focusPage = first.step.page;
        }
        next.study = {
          guide: response.guide,
          current: first.id,
          ...(focusStepId ? { focusStepId } : {}),
          ...(focusActivityId ? { focusActivityId } : {}),
          completed: {},
          viewedExamples: [],
        };
        next.hintCount = response.hintCount;
      }
      next.workspace = {
        view: startMode === 'nauka' ? 'study' : 'code',
        studyPanel: 'lesson',
        sheetPage: focusPage ?? sheetPage,
        activeFile: focusFile ?? next.files?.[0]?.path ?? '',
        previewEntry:
          focusPreview ?? next.files?.find((f) => /\.(?:html?|php)$/i.test(f.path))?.path ?? '',
        editors: {},
      };
      next.revision = 0;
      await saveAttempt(next);
      if (startMode === 'egzamin' && reading) {
        saveStation(next.id, {
          candidate: reading.candidate.trim(),
          readingMinutes: Math.max(
            0,
            Math.min(10, Math.ceil((Date.now() - Date.parse(reading.startedAt)) / 60_000)),
          ),
        });
        clearReading(studyTask.id, studyTask.version);
        setReading(null);
      }
      const controller = projectStore(next);
      storeRef.current = controller;
      setStore(controller);
      setAttempt(next);
      setPreviewEntryState(next.workspace.previewEntry);
      setParams({
        proba: next.id,
        ...(startMode === 'nauka' ? { widok: 'nauka' } : {}),
        ...(startMode === 'nauka' && courseBack && courseKey ? { kurs: courseKey } : {}),
      });
      await refreshProgress();
      void navigator.storage?.persist?.().catch(() => false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const submit = useCallback(async () => {
    const controller = storeRef.current;
    const current = controller?.get().project;
    if (!controller || !current || current.submittedAt) return;
    setBusy(true);
    setError('');
    try {
      if (task?.supportStatus === 'catalog-only') {
        const result = await controller.request((latest) =>
          api<{ submittedAt: string }>(`/attempts/${latest.ticket.id}/complete`, {
            method: 'POST',
            body: { token: latest.ticket.token },
          }),
        );
        await controller.patch((latest) => ({ ...latest, submittedAt: result.submittedAt }));
        if (storeRef.current === controller) setTab('report');
        await refreshProgress();
        return;
      }
      const job = await controller.request((latest) =>
        api<{ id: string; token: string; status: string }>('/checks', {
          method: 'POST',
          body: {
            attemptId: latest.ticket.id,
            attemptToken: latest.ticket.token,
            files: latest.files ?? [],
          },
        }),
      );
      await controller.patch((latest) => ({
        ...latest,
        submittedAt: new Date().toISOString(),
        checkJob: { id: job.id, token: job.token },
      }));
      if (storeRef.current === controller) {
        setCheckStatus(job.status);
        setTab('report');
      }
    } catch (e) {
      if (storeRef.current === controller) setError(errorMessage(e));
    } finally {
      if (storeRef.current === controller) setBusy(false);
    }
  }, [task, refreshProgress, setTab]);
  const expire = useCallback(() => {
    const current = attemptRef.current;
    if (current && !current.submittedAt && autoSubmitted.current !== current.id) {
      autoSubmitted.current = current.id;
      void submit();
    }
  }, [submit]);
  useEffect(() => {
    if (!attempt?.checkJob || attempt.report) return;
    const controller = storeRef.current;
    if (!controller) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const job = attempt.checkJob;
    const poll = async () => {
      try {
        const response = await api<CheckResponse>(`/checks/${job.id}`, {
          headers: { 'X-Check-Token': job.token },
        });
        if (cancelled || storeRef.current !== controller) return;
        setCheckStatus(response.status);
        if (response.report && attemptRef.current) {
          await controller.patch((latest) => ({ ...latest, report: response.report }));
          await refreshProgress();
          try {
            await api(`/checks/${job.id}/ack`, { method: 'POST', body: { token: job.token } });
          } catch {
            /* Local report is safely stored; server TTL still cleans it. */
          }
          return;
        }
        if (response.status === 'failed') {
          setError(
            response.error ||
              'Nie udało się przeprowadzić sprawdzania. To nie jest błąd Twojego rozwiązania.',
          );
          return;
        }
        timer = setTimeout(() => void poll(), 2000);
      } catch (e) {
        if (!cancelled) {
          setError(errorMessage(e));
          timer = setTimeout(() => void poll(), 6000);
        }
      }
    };
    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [attempt?.checkJob?.id, attempt?.report, update, refreshProgress]);
  useEffect(() => {
    const navigate = (event: MessageEvent) => {
      if (
        event.source !== iframeRef.current?.contentWindow ||
        event.data?.type !== 'zdaj-preview-navigate' ||
        typeof event.data.path !== 'string'
      )
        return;
      const target = attemptRef.current?.files?.find(
        (file) => file.path === event.data.path && /\.(?:html?|php)$/i.test(file.path),
      );
      if (target) setPreviewEntry(target.path);
    };
    window.addEventListener('message', navigate);
    return () => window.removeEventListener('message', navigate);
  }, []);
  const file = attempt?.files?.find((item) => item.path === selected);
  const htmlFiles = attempt?.files?.filter((item) => /\.(?:html?|php)$/i.test(item.path)) ?? [];
  useEffect(() => {
    if (!attempt?.files?.length || previewEntry) return;
    const path = attempt.files.find((item) => /\.(?:html?|php)$/i.test(item.path))?.path;
    if (path) setPreviewEntry(path);
  }, [attempt?.files, previewEntry]);
  const getHint = async () => {
    if (!attempt) return;
    setHintBusy(true);
    setError('');
    try {
      const result = await storeRef.current!.request((latest) =>
        api<{ hint: string; index: number; remaining: number }>('/hints', {
          method: 'POST',
          body: { attemptId: latest.ticket.id, attemptToken: latest.ticket.token },
        }),
      );
      const current = attemptRef.current;
      if (current?.id === attempt.id)
        await update((latest) => ({
          ...latest,
          hintCount: latest.hintCount + 1,
          revealedHints: [...(latest.revealedHints ?? []), result.hint],
        }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setHintBusy(false);
    }
  };
  const upload = async (list: FileList | null) => {
    if (!list || !attempt || attempt.submittedAt || busy) return;
    setBusy(true);
    setError('');
    setImportNote('');
    try {
      const imported = await importProject(list);
      const incoming = imported.files;
      const current = attemptRef.current;
      if (!current || current.id !== attempt.id || current.submittedAt) return;
      // A ZIP with a page replaces the project. A ZIP of images or other additions (for
      // example the pictures from a CKE package) joins the files already written.
      const replace =
        list.length === 1 &&
        /\.zip$/i.test(list[0]!.name) &&
        incoming.some((item) => /\.(?:html?|php)$/i.test(item.path));
      const files = replace
        ? incoming
        : [
            // The checking server refuses names that differ only in letter case, so a
            // file uploaded again under another spelling replaces the earlier one.
            ...(current.files ?? []).filter(
              (old) =>
                !incoming.some(
                  (item) => item.path.toLocaleLowerCase('pl') === old.path.toLocaleLowerCase('pl'),
                ),
            ),
            ...incoming,
          ];
      if (files.length > MAX_PROJECT_FILES)
        throw new Error(`Projekt może zawierać maksymalnie ${MAX_PROJECT_FILES} plików.`);
      await update((latest) => ({
        ...latest,
        files,
        recovery: recoverySnapshot(latest, 'Import plików'),
      }));
      setSelected(incoming[0]?.path ?? '');
      setImportNote(
        [
          imported.skipped.length &&
            `Pominięto pliki, których projekt nie obsługuje: ${imported.skipped.join(', ')}. Obrazy zapisz jako JPG lub PNG.`,
          imported.recoded.length &&
            `Pliki odczytane w kodowaniu Windows-1250 zostały zapisane jako UTF-8: ${imported.recoded.join(', ')}.`,
        ]
          .filter(Boolean)
          .join(' '),
      );
      // Adding a script or an image must not switch the preview to another page.
      const pages = files.filter((item) => /\.(?:html?|php)$/i.test(item.path));
      const uploadedPage = incoming.find((item) => /\.(?:html?|php)$/i.test(item.path));
      setPreviewEntry(
        uploadedPage?.path ??
          (pages.some((item) => item.path === previewEntry)
            ? previewEntry
            : (pages[0]?.path ?? '')),
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
      if (uploadRef.current) uploadRef.current.value = '';
    }
  };
  const addFile = () => {
    if (busy || attemptRef.current?.submittedAt) return;
    try {
      safePath(newPath);
      if (attempt?.files?.some((item) => item.path === newPath))
        throw new Error('Plik o tej nazwie już istnieje.');
      changeFiles([...(attempt?.files ?? []), { path: newPath, content: '', encoding: 'utf8' }]);
      setSelected(newPath);
      if (/\.(?:html?|php)$/i.test(newPath)) setPreviewEntry(newPath);
      setAdding(false);
      setNewPath('');
    } catch (e) {
      setError(errorMessage(e));
    }
  };
  if (loading) return <Loading label="Otwieranie projektu…" />;
  if (!task)
    return (
      <>
        <ErrorNotice message={error} />
        <EmptyState
          title="Nie udało się otworzyć projektu"
          failed
          to="/arkusze"
          label="Wróć do arkuszy"
        >
          Sprawdź połączenie i wybierz projekt z listy.
        </EmptyState>
      </>
    );
  if (!attempt && task.origin !== 'exam')
    return (
      <EmptyState title="Ten projekt jest w archiwum" to="/arkusze" label="Otwórz arkusze CKE">
        Nowe próby dotyczą wyłącznie arkuszy CKE. Wcześniejsze autorskie próby pozostają w Twoich
        lokalnych postępach.
      </EmptyState>
    );
  const sourceEntry = data?.catalog.find((entry) => entry.id === task.sourceCatalogId);
  const runScope = data?.features.runScope;
  const runsAvailable = Boolean(
    data?.features.runsAvailable &&
    (!runScope || matchesRunScope(runScope, task.id, attempt?.mode ?? mode)),
  );
  const beginReading = () => {
    const phase = { startedAt: new Date().toISOString(), candidate: practiceCandidate() };
    saveReading(task.id, task.version, phase);
    setError('');
    setReading(phase);
  };
  if (!attempt && reading)
    return (
      <ExamReading
        phase={reading}
        title={task.title}
        durationMinutes={task.durationMinutes}
        entry={sourceEntry}
        busy={busy}
        error={<ErrorNotice message={error} />}
        pdf={
          <Suspense fallback={<Loading label="Otwieranie czytnika PDF…" />}>
            <TaskPdfPanel
              task={task}
              requestedPage={sheetPage}
              onPageChange={setSheetPage}
              offline
            />
          </Suspense>
        }
        onCandidate={(candidate) => {
          const phase = { ...reading, candidate };
          saveReading(task.id, task.version, phase);
          setReading(phase);
        }}
        onStart={() => void start()}
        onCancel={() => {
          clearReading(task.id, task.version);
          setReading(null);
        }}
      />
    );
  if (!attempt)
    return (
      <>
        <div className="workspace-entry-navigation">
          <Link className="back-link" to={courseBack ? courseHref(courseBack) : '/arkusze'}>
            <ArrowLeft size={16} aria-hidden="true" />
            {courseBack ? courseBack.title : 'Arkusze'}
          </Link>
          <ThemePicker />
        </div>
        <PageHeading kicker="Arkusz CKE · INF.03" title={task.title}>
          {task.summary}
        </PageHeading>
        <Tags items={task.technologies} />
        {requestedStage ? (
          <Notice>
            Otworzysz osobną próbę w trybie Nauka ze wskazanym krokiem z tego arkusza.
          </Notice>
        ) : (
          requestedStudy && (
            <Notice>
              Rozpocznij próbę w trybie Nauka. W zakładce „Nauka” rozwiniesz jeden projekt małymi
              krokami. Przejście do kolejnej instrukcji zachowa Twój kod.
            </Notice>
          )
        )}
        <p className="authored-sheet-note" hidden>
          Szukasz prawdziwych arkuszy egzaminacyjnych?{' '}
          <Link to="/katalog">
            Otwórz oryginalne PDF-y w katalogu
            <ArrowRight size={15} />
          </Link>
        </p>
        <div className="task-sheet-intro">
          <FileText size={25} />
          <div>
            <strong>Oryginalny arkusz CKE.</strong>
            <p>
              Przeczytaj oryginalne warunki. Pliki zapiszesz lokalnie; cały arkusz wymaga kontroli
              ręcznej. Sprawdzanie wybranych kroków kursu nie jest oceną CKE.
            </p>
          </div>
          <button
            className="button secondary"
            aria-expanded={showSheet}
            onClick={() => setShowSheet((value) => !value)}
          >
            {showSheet ? 'Zwiń arkusz' : 'Przeczytaj oryginalny PDF'}
            <ChevronRight size={17} />
          </button>
        </div>
        {showSheet && (
          <div className="sheet-before-start">
            <Suspense fallback={<Loading label="Otwieranie czytnika PDF…" />}>
              <TaskPdfPanel task={task} requestedPage={sheetPage} onPageChange={setSheetPage} />
            </Suspense>
            {mode !== 'egzamin' && (
              <PdfReadingGuide taskId={task.id} taskVersion={task.version} level={level} />
            )}
          </div>
        )}
        <div className="task-setup">
          <aside className="start-panel">
            <h2>{requestedStage ? 'Przećwicz krok' : 'Wybierz sposób pracy'}</h2>
            {!requestedStage && <ModePicker value={mode} onChange={setMode} />}
            <div className="start-meta">
              <span>
                <Clock3 size={16} />
                {mode === 'egzamin' ? `${task.durationMinutes} minut` : 'Bez limitu czasu'}
              </span>
              <span>{levelLabel(level)}</span>
            </div>
            {mode === 'egzamin' && <ExamChecklist />}
            {mode === 'egzamin' && (
              <p className="fine-print">
                Najpierw otworzy się stanowisko z arkuszem i 10 minutami na zapoznanie się z
                zadaniem. Czas pracy ruszy po kliknięciu „Rozpocznij pracę” lub po upływie czasu na
                czytanie.
              </p>
            )}
            {mode === 'egzamin' && (
              <ExamReadiness
                entry={sourceEntry}
                technologies={task.technologies}
                runsAvailable={runsAvailable}
              />
            )}
            <ErrorNotice message={error} />
            <button
              className="button primary full"
              disabled={busy}
              onClick={() =>
                mode === 'egzamin'
                  ? beginReading()
                  : void start(undefined, requestedStage ?? undefined, requestedActivity)
              }
            >
              {busy ? <Loader2 className="spin" size={18} /> : <Play size={17} />}Rozpocznij{' '}
              {requestedStage ? 'krok' : mode === 'nauka' ? 'naukę' : modeLabel(mode).toLowerCase()}
            </button>
            <p className="fine-print">
              Pliki i wynik tej próby zostaną zapisane w tej przeglądarce.
            </p>
          </aside>
          <section>
            <h2>Co zbudujesz?</h2>
            <ul className="requirements-list">
              {task.requirements.map((requirement) => (
                <li key={requirement}>
                  <CheckCircle2 size={18} />
                  {requirement}
                </li>
              ))}
            </ul>
            <Notice>
              Pracuj w edytorze przeglądarkowym lub w swojej IDE. Możesz przesłać pojedyncze pliki
              albo archiwum ZIP.{' '}
              {mode !== 'egzamin' &&
                (runsAvailable && usesDatabase(task)
                  ? 'SQL i PHP z własną bazą uruchomisz w widoku „Baza i PHP”. '
                  : 'PHP i SQL uruchom we własnym środowisku. ')}
              Zakończenie tej próby zapisuje pracę bez automatycznej oceny.
            </Notice>
          </section>
        </div>
      </>
    );
  const closed = !!attempt.submittedAt;
  const manual = task.supportStatus === 'catalog-only';
  const paperHandIn = data?.catalog.find((entry) => entry.id === task.sourceCatalogId)?.handIn;
  const paperGraphics = data?.catalog.find((entry) => entry.id === task.sourceCatalogId)?.graphics;
  const examHandIn = paperHandIn
    ? matchHandInFiles(paperHandIn.files, attempt.files ?? [])
    : undefined;
  const handInEntry = closed
    ? data?.catalog.find((entry) => entry.id === task.sourceCatalogId && entry.handIn)
    : undefined;
  const overtime = !!attempt.deadlineAt && Date.now() > Date.parse(attempt.deadlineAt);
  // An open exam runs on the simulated workstation: no task summary, criteria or helpers.
  const station = attempt.mode === 'egzamin' && !closed;
  const candidate = attempt.mode === 'egzamin' ? readStation(attempt.id)?.candidate : undefined;
  const downloadZip = () =>
    candidate
      ? downloadProject(folderFiles(attempt.files ?? [], candidate), `${candidate}.zip`)
      : downloadProject(attempt.files ?? [], `${task.id}-rozwiazanie.zip`);
  const inspectionChoice =
    inspectChoice?.generation === projectPreview.index?.generation
      ? (inspectChoice?.id ?? '')
      : (projectPreview.selection?.elementId ?? '');
  const changeEditorFont = (size: number) => {
    setEditorFont(size);
    try {
      localStorage.setItem(EDITOR_FONT_KEY, String(size));
    } catch {
      // The size then lasts for this visit only.
    }
  };
  const editorPanel = (
    <div
      className="editor-shell"
      style={{ '--editor-font-size': `${editorFont}px` } as React.CSSProperties}
    >
      <div className="file-tree">
        <div className="file-tree-heading">
          <span>Projekt</span>
          {!closed && (
            <button
              className="icon-button"
              aria-label="Dodaj plik"
              disabled={busy}
              onClick={() => setAdding((value) => !value)}
            >
              <FilePlus2 size={16} />
            </button>
          )}
        </div>
        {adding && !closed && (
          <form
            className="new-file-form"
            onSubmit={(e) => {
              e.preventDefault();
              addFile();
            }}
          >
            <input
              aria-label="Nazwa nowego pliku"
              disabled={busy}
              placeholder="np. skrypt.js"
              value={newPath}
              onChange={(e) => setNewPath(e.target.value)}
              autoFocus
            />
            <button type="submit" className="icon-button" aria-label="Utwórz plik" disabled={busy}>
              <Check size={16} />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => setAdding(false)}
              aria-label="Anuluj"
            >
              <X size={16} />
            </button>
          </form>
        )}
        <div className="file-list">
          {attempt.files?.map((item) => (
            <button
              className={selected === item.path ? 'active' : ''}
              key={item.path}
              onClick={() => setSelected(item.path)}
              title={item.path}
            >
              <File size={14} />
              <span>{item.path}</span>
            </button>
          ))}
        </div>
        {!closed && (
          <>
            <input
              ref={uploadRef}
              type="file"
              multiple
              accept=".zip,.html,.htm,.css,.js,.php,.sql,.txt,.json,.png,.jpg,.jpeg,.gif,.svg,.webp,.ico"
              className="visually-hidden"
              onChange={(e) => void upload(e.target.files)}
            />
            <button
              className="upload-project"
              disabled={busy}
              onClick={() => uploadRef.current?.click()}
            >
              <Upload size={16} />
              Wczytaj pliki / ZIP
            </button>
            <small className="file-help">
              ZIP ze stroną zastępuje pliki projektu. ZIP z samymi obrazami jest dodawany.
              <br />
              Maksymalnie 10 MiB.
            </small>
          </>
        )}
      </div>
      <div className="editor-pane">
        {projectPreview.index && projectPreview.selection && (
          <PageInspector
            index={projectPreview.index}
            selection={projectPreview.selection}
            spacing={inspectSpacing}
            onSpacing={setInspectSpacing}
            onReveal={projectPreview.reveal}
            onBack={() => remember({ studyPanel: 'preview' })}
            onClose={projectPreview.stop}
          />
        )}
        <div className="editor-filebar">
          <span>{selected || 'Wybierz plik'}</span>
          <span className="editor-font-controls">
            <button
              className="icon-button font-smaller"
              aria-label="Zmniejsz tekst w edytorze"
              disabled={editorFont <= 12}
              onClick={() => changeEditorFont(editorFont - 1)}
            />
            <button
              className="icon-button font-larger"
              aria-label="Powiększ tekst w edytorze"
              disabled={editorFont >= 18}
              onClick={() => changeEditorFont(editorFont + 1)}
            />
          </span>
          {file &&
            file.encoding !== 'base64' &&
            /\.php$/i.test(file.path) &&
            usesDatabase(task) &&
            !closed && (
              <button
                type="button"
                className="icon-button"
                aria-label="Otwórz plik w widoku Baza i PHP"
                title="Otwórz plik w widoku Baza i PHP"
                onClick={() => openDatabase(file.path)}
              >
                <Database size={15} />
              </button>
            )}
          {closed ? (
            <span>Tylko odczyt</span>
          ) : (
            file && (
              <button
                className="icon-button"
                aria-label={`Usuń plik ${file.path}`}
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`Usunąć plik ${file.path}?`)) {
                    const files = attempt.files?.filter((item) => item.path !== file.path) ?? [];
                    void update((latest) => ({
                      ...latest,
                      files,
                      recovery: recoverySnapshot(latest, 'Usunięcie pliku'),
                    })).catch((cause) => setError(errorMessage(cause)));
                    setSelected(files[0]?.path ?? '');
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            )
          )}
        </div>
        {file ? (
          file.encoding === 'base64' ? (
            <div className="binary-file">
              <File size={35} />
              <h3>{file.path}</h3>
              <p>Plik binarny zostanie przesłany razem z projektem.</p>
              {/\.(png|jpe?g|gif|webp|ico)$/i.test(file.path) && (
                <img
                  src={`data:image/${/\.png$/i.test(file.path) ? 'png' : /\.webp$/i.test(file.path) ? 'webp' : /\.gif$/i.test(file.path) ? 'gif' : /\.ico$/i.test(file.path) ? 'x-icon' : 'jpeg'};base64,${file.content}`}
                  alt={`Podgląd pliku ${file.path}`}
                />
              )}
            </div>
          ) : (
            <Editor
              path={file.path}
              reveal={tab === 'study' && !closed ? currentReveal : undefined}
              sessionKey={`${attempt.id}/${attempt.studyComparison?.restorationId ?? 'original'}/${file.path}`}
              initialView={attempt.workspace?.editors[file.path]}
              onViewChange={(view) => {
                const controller = storeRef.current;
                if (!controller || controller.get().project.id !== attempt.id) return;
                if (
                  controller.get().project.studyComparison?.restorationId !==
                  attempt.studyComparison?.restorationId
                )
                  return;
                void controller
                  .patch((latest) =>
                    JSON.stringify(latest.workspace?.editors[file.path]) === JSON.stringify(view)
                      ? latest
                      : {
                          ...latest,
                          workspace: {
                            view: tab === 'database' || tab === 'folder' ? 'code' : tab,
                            activeFile: file.path,
                            previewEntry,
                            ...latest.workspace,
                            editors: { ...latest.workspace?.editors, [file.path]: view },
                          },
                        },
                  )
                  .catch(() => undefined);
              }}
              value={file.content}
              readOnly={closed || busy}
              onChange={(content) =>
                changeFiles(
                  (attemptRef.current?.files ?? []).map((item) =>
                    item.path === file.path ? { ...item, content } : item,
                  ),
                )
              }
            />
          )
        ) : (
          <div className="editor-empty">
            <FolderOpen size={30} />
            <p>
              {selected
                ? `W projekcie nie ma jeszcze pliku ${selected}.`
                : 'Wybierz lub dodaj plik, aby zacząć pisać.'}
            </p>
            {!closed &&
              selected &&
              (/\.(html?|css|js|php|sql|txt|json|svg)$/i.test(selected) ? (
                <button
                  className="button secondary"
                  onClick={() => {
                    safePath(selected);
                    void update((latest) =>
                      latest.files?.some((item) => item.path === selected)
                        ? latest
                        : {
                            ...latest,
                            files: [
                              ...(latest.files ?? []),
                              { path: selected, content: '', encoding: 'utf8' },
                            ],
                          },
                    ).catch((cause) => setError(errorMessage(cause)));
                  }}
                >
                  <FilePlus2 size={16} />
                  Utwórz pusty plik {selected}
                </button>
              ) : (
                <button className="button secondary" onClick={() => uploadRef.current?.click()}>
                  <Upload size={16} />
                  Wczytaj przygotowany plik
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
  const previewPanel = (
    <div className="preview-pane">
      {task.runtimeProfile === 'php-mariadb' && (
        <Notice>
          Podgląd pokazuje statyczny HTML/CSS/JavaScript, także z plików .php. Bloki PHP są
          pomijane; dane z bazy nie pojawią się tutaj.{' '}
          {manual
            ? runsAvailable
              ? 'PHP z własną bazą uruchomisz w widoku „Baza i PHP”.'
              : 'PHP i SQL uruchom we własnym środowisku zgodnie z oryginalnym arkuszem.'
            : 'PHP i SQL zostaną uruchomione po oddaniu pracy. Wynik zobaczysz w raporcie.'}
        </Notice>
      )}
      {htmlFiles.length ? (
        <>
          <div className="preview-toolbar">
            <label>
              Strona
              <select value={previewEntry} onChange={(e) => setPreviewEntry(e.target.value)}>
                {htmlFiles.map((item) => (
                  <option key={item.path}>{item.path}</option>
                ))}
              </select>
            </label>
            <span>
              <ShieldCheck size={14} />
              Izolowany podgląd
            </span>
            <label>
              Szerokość
              <select
                value={previewWidth}
                onChange={(event) => setPreviewWidth(Number(event.target.value))}
              >
                <option value={0}>Pełna</option>
                <option value={768}>Tablet 768 px</option>
                <option value={375}>Telefon 375 px</option>
              </select>
            </label>
            <button
              className="button secondary small"
              onClick={projectPreview.runScripts}
              disabled={projectPreview.scriptsRunning}
            >
              <Play size={14} />
              {projectPreview.scriptsRunning
                ? 'JS uruchomiony'
                : projectPreview.scriptsStale
                  ? 'Uruchom ponownie'
                  : 'Uruchom JS'}
            </button>
            {(projectPreview.scriptsRunning || projectPreview.scriptsStale) && (
              <button className="button secondary small" onClick={projectPreview.stopScripts}>
                <Square size={13} />
                Zatrzymaj JS
              </button>
            )}
            {inspectorEnabled && (
              <button
                ref={inspectorToggleRef}
                className="button secondary small inspector-toggle"
                aria-pressed={projectPreview.inspecting}
                onClick={projectPreview.toggle}
              >
                <MousePointer2 size={16} aria-hidden="true" />
                Zbadaj stronę
              </button>
            )}
          </div>
          {projectPreview.inspecting && projectPreview.index && (
            <div className="inspector-controls">
              <label>
                Element strony
                <select
                  disabled={!projectPreview.ready}
                  value={inspectionChoice}
                  onChange={(event) =>
                    setInspectChoice({
                      generation: projectPreview.index!.generation,
                      id: event.target.value,
                    })
                  }
                >
                  <option value="" disabled>
                    Wybierz element lub kliknij w podglądzie
                  </option>
                  {projectPreview.index.elements.map((element) => (
                    <option value={element.id} key={element.id}>
                      {element.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button secondary small"
                disabled={!projectPreview.ready || !inspectionChoice}
                onClick={() => projectPreview.choose(inspectionChoice)}
              >
                Pokaż element
              </button>
              <p>
                Kliknij element, aby otworzyć jego HTML. JavaScript jest wyłączony podczas badania.
                Escape kończy badanie.
              </p>
            </div>
          )}
          {projectPreview.problem && <Notice>{projectPreview.problem}</Notice>}
          {!station && (
            <MissingAssets missing={projectPreview.missing} inexact={projectPreview.inexact} />
          )}
          <div className="preview-run-options">
            <label>
              <input
                type="checkbox"
                checked={projectPreview.autoRun}
                onChange={(event) => projectPreview.setAutoRun(event.target.checked)}
              />
              Uruchamiaj JS ponownie po zmianie kodu
            </label>
            {projectPreview.scriptsStale && (
              <span role="status">
                {projectPreview.autoRun
                  ? 'Kod zmieniony. JS uruchomi się za chwilę.'
                  : 'Kod zmieniony. JS jest zatrzymany.'}
              </span>
            )}
          </div>
          <div
            className="inspector-frame"
            style={previewWidth ? { maxWidth: previewWidth, marginInline: 'auto' } : undefined}
          >
            <iframe
              ref={iframeRef}
              title="Podgląd projektu"
              sandbox="allow-scripts allow-forms"
              referrerPolicy="no-referrer"
              srcDoc={projectPreview.html}
              onLoad={projectPreview.loaded}
            />
            {projectPreview.selection && (
              <InspectorOverlay box={projectPreview.selection.box} spacing={inspectSpacing} />
            )}
          </div>
          {!projectPreview.inspecting && (
            <PreviewConsole
              entries={projectPreview.console}
              running={projectPreview.scriptsRunning}
              onClear={projectPreview.clearConsole}
            />
          )}
          <p className="fine-print">
            HTML i CSS odświeżają się po zmianie pliku. JavaScript uruchom przyciskiem; po zmianie
            kodu zatrzymuje się, chyba że włączysz ponowne uruchamianie. Zewnętrzne zasoby,
            połączenia sieciowe i wysyłanie formularzy są zablokowane. Moduły z importami wymagają
            własnej IDE.
          </p>
        </>
      ) : (
        <EmptyState title="Brak strony do podglądu">
          Wybierz lub dodaj plik HTML albo PHP zgodnie z bieżącym krokiem. Kod PHP i zapytania SQL
          uruchamiaj w swoim lokalnym środowisku.
        </EmptyState>
      )}
    </div>
  );
  return (
    <div className={station ? 'exam-station working' : 'workspace-root'}>
      {station && (
        <p className="station-simulation station-banner">
          Symulacja stanowiska egzaminacyjnego · nie jest to system CKE · bez dostępu do internetu
        </p>
      )}
      <div className="workspace-heading">
        <div>
          <Link className="back-link" to={courseBack ? courseHref(courseBack) : '/arkusze'}>
            <ArrowLeft size={15} aria-hidden="true" />
            {courseBack ? courseBack.title : 'Arkusze'}
          </Link>
          <h1>{task.title}</h1>
          <div className="workspace-meta">
            <span className="pill">{modeLabel(attempt.mode)}</span>
            <span>{levelLabel(attempt.level)}</span>
            <span>Wersja {attempt.taskVersion}</span>
            <span aria-live="polite" className={`save-state ${saved ? '' : 'saving'}`}>
              {saved ? <Check size={14} /> : <Loader2 size={14} className="spin" />}
              {saved ? 'Zapisano lokalnie' : 'Zapisywanie…'}
            </span>
          </div>
        </div>
        <div className="workspace-heading-actions">
          <ThemePicker />
          {!closed && !station && <Timer deadlineAt={attempt.deadlineAt} onExpire={expire} />}
          <button className="button secondary small" onClick={downloadZip}>
            <Download size={16} />
            Pobierz ZIP
          </button>
          {closed ? (
            <button
              className="button primary small"
              disabled={busy}
              onClick={() => void start(attempt.files)}
            >
              Popraw w nowej próbie
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="button secondary small"
              disabled={busy || (!manual && !data?.features.checkingAvailable)}
              onClick={() => {
                if (station) {
                  setHandInOpen(true);
                  return;
                }
                if (
                  window.confirm(
                    'Zakończyć pracę? Pliki zostaną zachowane do odczytu; dalsze poprawki wykonasz w nowej próbie.',
                  )
                )
                  void submit();
              }}
            >
              {busy ? <Loader2 className="spin" size={16} /> : <Send size={16} />}
              {station ? 'Zakończ egzamin' : manual ? 'Zakończ próbę' : 'Oddaj do sprawdzenia'}
            </button>
          )}
        </div>
      </div>
      <ErrorNotice message={error} />
      {importNote && (
        <div className="import-note" role="status">
          <Notice>{importNote}</Notice>
        </div>
      )}
      {store?.get().error && (
        <div className="button-row">
          <button
            className="button secondary"
            onClick={() => void store.retry().catch((cause) => setError(errorMessage(cause)))}
          >
            Ponów zapis
          </button>
          <button
            className="button quiet"
            onClick={() => {
              if (
                window.confirm(
                  'Wczytać zapis z przeglądarki? Najpierw pobierz ZIP bieżącego kodu, jeśli chcesz go zachować.',
                )
              )
                void store.reload().catch((cause) => setError(errorMessage(cause)));
            }}
          >
            Wczytaj zapis z przeglądarki
          </button>
        </div>
      )}
      {!!attempt.recovery?.length && (
        <details className="project-recovery">
          <summary>Kopie przed zmianami plików</summary>
          {attempt.recovery.map((copy) => (
            <div key={copy.id}>
              {copy.reason} · {new Date(copy.createdAt).toLocaleString('pl-PL')}{' '}
              <button
                className="button quiet small"
                onClick={() => downloadProject(copy.files, 'kopia-projektu.zip')}
              >
                Pobierz kopię ZIP
              </button>
            </div>
          ))}
        </details>
      )}
      {!manual && !data?.features.checkingAvailable && !closed && (
        <Notice>
          Sprawdzanie na serwerze jest teraz wyłączone. Możesz nadal pracować, zapisywać pliki i
          pobrać swoje rozwiązanie.
        </Notice>
      )}
      {overtime && (
        <div className="notice warning">
          <Clock3 size={18} />
          <p>
            Przekroczono czas egzaminu. Zapisane rozwiązanie pozostaje dostępne; wynik ma charakter
            ćwiczeniowy.
          </p>
        </div>
      )}
      <div className={`workspace-columns${tab === 'study' ? ' study-mode' : ''}`}>
        {!station && (
          <aside className="task-instructions">
            <div className="instructions-title">
              <FolderOpen size={18} />
              <h2>Twoje zadanie</h2>
            </div>
            <ul className="task-checklist">
              {task.requirements.map((requirement, index) => (
                <li key={requirement}>
                  <span>{index + 1}</span>
                  {requirement}
                </li>
              ))}
            </ul>
            {!manual && attempt.mode !== 'egzamin' && !closed && (
              <section className="guidance">
                <h3>{attempt.mode === 'nauka' ? 'Krok po kroku' : 'Podpowiedzi na życzenie'}</h3>
                {attempt.mode === 'nauka' &&
                  task.guidance[attempt.level].map((step, index) => (
                    <details key={step.title} open={attempt.mode === 'nauka' && index === 0}>
                      <summary>
                        <span>{index + 1}</span>
                        {step.title}
                      </summary>
                      <div className="prose">
                        <Markdown>{step.body}</Markdown>
                        <p className="checkpoint">
                          <CheckCircle2 size={15} />
                          {step.checkpoint}
                        </p>
                      </div>
                    </details>
                  ))}
                <button
                  className="button secondary full"
                  disabled={hintBusy}
                  onClick={() => void getHint()}
                >
                  <Lightbulb size={16} />
                  {hintBusy ? 'Wczytywanie…' : 'Potrzebuję wskazówki'}
                </button>
                {(attempt.revealedHints ?? []).map((hint, index) => (
                  <div className="hint-note" key={index}>
                    <Lightbulb size={17} />
                    <div>
                      <strong>Wskazówka {index + 1}</strong>
                      <p>{hint}</p>
                    </div>
                  </div>
                ))}
                <p className="fine-print">Użyte wskazówki: {attempt.hintCount}</p>
              </section>
            )}
            {attempt.mode === 'egzamin' && !closed && (
              <Notice>
                Podpowiedzi i AI są wyłączone do oddania pracy. Warunki i wymagania zadania
                pozostają dostępne.
              </Notice>
            )}
            {task.criteria.length > 0 && (
              <details className="criteria-details">
                <summary>
                  Kryteria sprawdzania
                  <ChevronRight size={16} />
                </summary>
                <ul>
                  {task.criteria.map((criterion) => (
                    <li key={criterion.id}>
                      <strong>{criterion.title}</strong>
                      <span>{criterion.description}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </aside>
        )}
        <section className="workspace-work">
          {attempt.mode === 'egzamin' && !closed && attempt.deadlineAt && (
            <ExamPlan
              deadlineAt={attempt.deadlineAt}
              durationMinutes={task.durationMinutes}
              handIn={examHandIn}
            />
          )}
          <div
            className={`workspace-tabs${station ? ' station-taskbar' : ' glass-panel'}`}
            role="tablist"
            aria-label={station ? 'Pasek zadań stanowiska' : 'Widok projektu'}
          >
            {station && (
              <span className="station-start" aria-hidden="true">
                INF.03
              </span>
            )}
            <button role="tab" aria-selected={tab === 'sheet'} onClick={() => setTab('sheet')}>
              <FileText size={17} />
              Arkusz PDF
            </button>
            <button role="tab" aria-selected={tab === 'code'} onClick={() => setTab('code')}>
              <Code2 size={17} />
              Projekt
            </button>
            {usesDatabase(task) && (
              <button role="tab" aria-selected={tab === 'database'} onClick={() => openDatabase()}>
                <Database size={17} />
                Baza i PHP
              </button>
            )}
            {task.sourceCatalogId && (
              <button
                role="tab"
                aria-selected={tab === 'study'}
                disabled={attempt.mode === 'egzamin' && !closed}
                title={
                  attempt.mode === 'egzamin' && !closed
                    ? 'Omówienie będzie dostępne po zakończeniu egzaminu.'
                    : undefined
                }
                onClick={() => setTab('study')}
              >
                <BookOpen size={17} />
                Nauka
              </button>
            )}
            {closed && (
              <button role="tab" aria-selected={tab === 'report'} onClick={() => setTab('report')}>
                <ShieldCheck size={17} />
                Raport
                {!manual && !attempt.report && checkStatus !== 'failed' && (
                  <Loader2 size={13} className="spin" />
                )}
              </button>
            )}
            {station && (
              <button
                role="tab"
                aria-selected={tab === 'folder'}
                onClick={() => {
                  setEditorReveal(undefined);
                  setTabState('folder');
                }}
              >
                <FolderOpen size={17} />
                Folder {candidate ?? 'z wynikami'}
              </button>
            )}
            {station ? (
              <>
                <span className="station-taskbar-spacer" />
                {attempt.deadlineAt && (
                  <StationClock
                    deadlineAt={attempt.deadlineAt}
                    label="Pozostały czas"
                    onExpire={expire}
                  />
                )}
                <WallClock />
              </>
            ) : (
              <span className="workspace-file-count">
                {plural(attempt.files?.length ?? 0, 'plik', 'pliki', 'plików')}
              </span>
            )}
          </div>
          {tab === 'folder' && station && (
            <ExamFolder
              candidate={candidate ?? 'wyniki'}
              files={attempt.files ?? []}
              closed={closed}
              busy={busy}
              onUpload={(list) => void upload(list)}
              onOpen={(path) => {
                setSelected(path);
                setTab('code');
              }}
            />
          )}
          {tab === 'sheet' && (
            <div className="workspace-sheet">
              <Suspense fallback={<Loading label="Otwieranie czytnika PDF…" />}>
                <TaskPdfPanel
                  task={task}
                  requestedPage={sheetPage}
                  onPageChange={setSheetPage}
                  offline={station}
                />
              </Suspense>
              {(attempt.mode !== 'egzamin' || closed) && (
                <PdfReadingGuide
                  taskId={task.id}
                  taskVersion={task.version}
                  level={attempt.level}
                />
              )}
            </div>
          )}
          {tab === 'study' && store && (attempt.mode !== 'egzamin' || closed) && (
            <Suspense fallback={<Loading label="Otwieranie nauki…" />}>
              <ExamStudy
                store={store}
                editor={editorPanel}
                preview={previewPanel}
                onOpenFile={setSelected}
                onCompareStart={projectPreview.pause}
                onRevealCode={(path, range, valid, scrollIntoView) => {
                  if (!valid()) return;
                  setSelected(path);
                  setEditorReveal({ path, range, valid, scrollIntoView });
                }}
                onOpenSheet={(page) => {
                  setSheetPage(page);
                  setTab('sheet');
                }}
              />
            </Suspense>
          )}
          {tab === 'database' &&
            store &&
            attempt.mode === 'nauka' &&
            !closed &&
            attempt.study?.guide && (
              <SqlPractice
                projectId={attempt.id}
                guide={attempt.study.guide}
                currentStep={attempt.study.current}
                files={attempt.files ?? []}
                readOnly={closed}
                onAppendQuery={(statement) =>
                  update((latest) => {
                    const existing = (latest.files ?? []).find(
                      (item) => item.path.toLowerCase() === 'kwerendy.txt',
                    );
                    const before = existing?.content ?? '';
                    const content = `${before}${before && !before.endsWith('\n') ? '\n' : ''}${statement}\n`;
                    const updated = { path: existing?.path ?? 'kwerendy.txt', content };
                    return {
                      ...latest,
                      files: existing
                        ? (latest.files ?? []).map((item) => (item === existing ? updated : item))
                        : [...(latest.files ?? []), updated],
                    };
                  })
                }
                onAddFile={(added) =>
                  update((latest) => ({
                    ...latest,
                    files: [
                      ...(latest.files ?? []).filter((item) => item.path !== added.path),
                      added,
                    ],
                  }))
                }
              />
            )}
          {(tab === 'database' || databaseVisited) && store && (
            <DatabaseRunner
              key={attempt.id}
              store={store}
              files={attempt.files ?? []}
              visible={tab === 'database'}
              available={runsAvailable}
              joinPractice={
                matchesRunScope(riverJoinPractice, task.id, attempt.mode) &&
                task.version === riverJoinPractice.taskVersion
              }
              readOnly={closed || overtime}
              showXamppHelp={attempt.mode !== 'egzamin' || closed}
              pageSelection={databasePage}
              onResult={setLastRun}
              onAddFile={(added) =>
                update((latest) => ({
                  ...latest,
                  files: [
                    ...(latest.files ?? []).filter((item) => item.path !== added.path),
                    added,
                  ],
                }))
              }
            />
          )}
          {(tab === 'code' || tab === 'preview') && (
            <>
              <div className="studio-controls" role="group" aria-label="Układ projektu">
                {!station && task.requirements.length > 0 && (
                  <button
                    aria-expanded={requirements}
                    onClick={() => setRequirements(!requirements)}
                  >
                    <FileText size={16} />
                    Wymagania
                  </button>
                )}
                {(
                  [
                    ['both', 'Oba widoki'],
                    ['editor', 'Edytor'],
                    ['preview', 'Podgląd'],
                  ] as const
                ).map(([id, label]) => (
                  <button key={id} aria-pressed={layout === id} onClick={() => setLayout(id)}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="studio-desk">
                {!station && requirements && task.requirements.length > 0 && (
                  <section className="studio-requirements">
                    <h2>Wymagania arkusza</h2>
                    <ol>
                      {task.requirements.map((requirement, i) => (
                        <li key={i}>{requirement}</li>
                      ))}
                    </ol>
                  </section>
                )}
                <div className="project-workbench" data-layout={layout}>
                  {editorPanel}
                  {previewPanel}
                </div>
              </div>
            </>
          )}
          {(tab === 'code' || tab === 'preview') && paperGraphics && !station && (
            <GraphicsCheck graphics={paperGraphics} files={attempt.files ?? []} />
          )}
          {tab === 'report' && (
            <div className="report-pane">
              {handInEntry && (
                <ExamReport
                  attempt={attempt}
                  entry={handInEntry}
                  limitMinutes={task.durationMinutes}
                  practicing={busy}
                  onPractice={(stepId) => void start(attempt.files ?? [], stepId)}
                />
              )}
              {manual ? (
                <div className="manual-completion">
                  <CheckCircle2 size={32} />
                  <h2>Próba zakończona</h2>
                  <p>
                    Twoje pliki zostały zachowane w przeglądarce. Ten arkusz nie ma adaptera
                    automatycznej oceny, więc nie przypisujemy punktów ani procentu.
                  </p>
                  <h3>Sprawdź pracę z oryginalnym arkuszem</h3>
                  <ul>
                    {task.requirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <button className="button secondary" onClick={() => setTab('sheet')}>
                    <FileText size={17} />
                    Otwórz oryginalny arkusz
                  </button>
                </div>
              ) : attempt.report ? (
                <>
                  <Report report={attempt.report} />
                  <div className="follow-up">
                    <h3>Spróbuj podobnego zadania</h3>
                    <p>{task.followUp}</p>
                    <button
                      className="button primary"
                      onClick={() => void start(attempt.files)}
                      disabled={busy}
                    >
                      Rozpocznij kolejną próbę
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </>
              ) : checkStatus === 'failed' ? (
                <EmptyState title="Sprawdzanie nie zostało ukończone">
                  Twoje pliki są zapisane. Możesz pobrać projekt lub otworzyć nową próbę. Błąd
                  sprawdzania nie jest oceną rozwiązania.
                </EmptyState>
              ) : (
                <div className="checking-state">
                  <Loader2 size={34} className="spin" />
                  <h2>
                    {checkStatus === 'running' ? 'Sprawdzamy Twoją pracę' : 'Praca czeka w kolejce'}
                  </h2>
                  <p>
                    Możesz opuścić tę stronę i wrócić do zapisanej próby. Pobierz raport w ciągu 24
                    godzin.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      {(attempt.mode !== 'egzamin' || closed) && store && (
        <AiAssistant
          key={attempt.id}
          store={store}
          attempt={attempt}
          activePath={selected}
          available={Boolean(data?.features.aiAvailable)}
          hasSheet={Boolean(
            data?.catalog.find((entry) => entry.id === task.sourceCatalogId)?.sourcePdf,
          )}
          manual={manual}
          console={projectPreview.console}
          run={lastRun}
        />
      )}
      {station && handInOpen && (
        <HandInDialog
          candidate={candidate ?? 'wyniki'}
          files={attempt.files ?? []}
          required={paperHandIn?.files}
          busy={busy}
          onCancel={() => setHandInOpen(false)}
          onConfirm={() => {
            setHandInOpen(false);
            void submit();
          }}
        />
      )}
    </div>
  );
}
