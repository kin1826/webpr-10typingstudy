import {
  compareText,
  graphemes,
  lockedWordPrefix,
  preservesLockedWords,
} from '../../src/core/typing/text'
import type {
  InputAction,
  KeyboardMapping,
  Language,
  Lesson,
  LessonChapter,
  LessonProgress,
  MetricsSample,
  PersonalBest,
  SessionConfig,
  SessionController,
  StorageIssue,
  TypePX,
  TypingResult,
  TypingSession,
  UserSettings,
} from '../../src/contracts'
import {
  DEFAULT_MOCK_SETTINGS,
  MOCK_CHAPTERS,
  MOCK_EN_WORDS,
  MOCK_KEYBOARD,
  MOCK_VI_WORDS,
  createReadySessionSnapshot,
} from './fixtures'

export interface MockTypePXOptions {
  settings?: Partial<UserSettings>
  initialSession?: TypingSession
  history?: Partial<Record<Language, TypingResult[]>>
  chapters?: readonly LessonChapter[]
  keyboard?: readonly KeyboardMapping[]
  progress?: LessonProgress[]
  storageIssue?: StorageIssue | null
  durationMs?: number
}

function rotateWords(words: readonly string[], offset: number): string {
  if (words.length === 0) return ''
  const shift = offset % words.length
  return [...words.slice(shift), ...words.slice(0, shift)]
    .join(' ')
    .normalize('NFC')
}

export function createMockTypePX(options: MockTypePXOptions = {}): TypePX {
  const durationMs = options.durationMs ?? 60_000
  const chapters = options.chapters ?? MOCK_CHAPTERS
  const keyboard = options.keyboard ?? MOCK_KEYBOARD
  let settings: UserSettings = {
    ...DEFAULT_MOCK_SETTINGS,
    ...options.settings,
  }
  const progressMap = new Map<string, LessonProgress>(
    (options.progress ?? []).map((item) => [item.lessonId, item]),
  )
  const savedProgressResultIds = new Set<string>()
  const historyMap: Record<Language, TypingResult[]> = {
    vi: [...(options.history?.vi ?? [])],
    en: [...(options.history?.en ?? [])],
  }
  const storageIssue: StorageIssue | null = options.storageIssue ?? null
  let sessionCounter = 0

  function findLesson(lessonId: string): Lesson | undefined {
    for (const chapter of chapters) {
      const found = chapter.lessons.find((lesson) => lesson.id === lessonId)
      if (found) return found
    }
    return undefined
  }

  function createStudySnapshot(lesson: Lesson, id: string): TypingSession {
    const target = (lesson.stages.join(' ') + ' ').normalize('NFC')
    return {
      id,
      phase: 'ready',
      config: { mode: 'study', lessonId: lesson.id },
      target,
      committed: '',
      preview: null,
      caret: 0,
      focused: false,
      remainingMs: null,
      metrics: {
        wpm: 0,
        rawWpm: 0,
        cpm: 0,
        accuracy: 0,
        consistency: 0,
        entered: 0,
        correct: 0,
        incorrect: 0,
        extra: 0,
        skipped: 0,
        correctedErrors: 0,
      },
      marks: graphemes(target).map(() => 'pending'),
      result: null,
    }
  }

  function buildSessionController(config: SessionConfig): SessionController {
    const isStudy = config.mode === 'study'
    const studyLesson = isStudy ? findLesson(config.lessonId) : undefined
    if (isStudy && !studyLesson) {
      throw new Error(`Unknown lesson: ${config.lessonId}`)
    }
    if (studyLesson) {
      const prev = progressMap.get(studyLesson.id)
      if (!prev) {
        progressMap.set(studyLesson.id, {
          lessonId: studyLesson.id,
          attempts: 0,
          bestAccuracy: 0,
          status: 'in-progress',
        })
      }
    }

    const language: Language = studyLesson
      ? studyLesson.language
      : config.mode === 'test'
        ? config.language
        : 'en'

    const listeners = new Set<() => void>()
    let resetCount = 0
    let disposed = false
    let timerId: ReturnType<typeof setInterval> | null = null
    let startedAtMs: number | null = null
    let errorCount = 0
    const errorsByCharacter: Record<string, number> = Object.create(null)
    const samples: MetricsSample[] = []
    let lastSampledSecond = 0

    let snapshot: TypingSession =
      options.initialSession &&
      options.initialSession.config.mode === config.mode &&
      (config.mode === 'test'
        ? options.initialSession.config.mode === 'test' &&
          options.initialSession.config.language === config.language
        : options.initialSession.config.mode === 'study' &&
          options.initialSession.config.lessonId === config.lessonId)
        ? options.initialSession
        : studyLesson
          ? createStudySnapshot(studyLesson, `mock-study-${++sessionCounter}`)
          : {
              ...createReadySessionSnapshot(
                language,
                `mock-${config.mode}-${++sessionCounter}`,
              ),
              remainingMs: durationMs,
            }

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
    }

    function notify() {
      for (const listener of [...listeners]) {
        if (listeners.has(listener)) listener()
      }
    }

    function finishSession(elapsedOverrideMs?: number) {
      stopTimer()
      const elapsedMs = isStudy
        ? Math.max(1000, elapsedOverrideMs ?? 15_000)
        : durationMs
      const minutes = elapsedMs / 60_000
      const wpm = minutes > 0 ? snapshot.metrics.correct / (5 * minutes) : 0
      const rawWpm = minutes > 0 ? snapshot.metrics.entered / (5 * minutes) : 0
      const cpm = minutes > 0 ? snapshot.metrics.correct / minutes : 0
      const accuracy = isStudy
        ? snapshot.metrics.accuracy
        : snapshot.metrics.entered === 0
          ? 0
          : Math.max(
              0,
              (100 * (snapshot.metrics.entered - errorCount)) /
                snapshot.metrics.entered,
            )
      const consistency =
        samples.length > 0 ? 90 : snapshot.metrics.entered > 0 ? 88 : 0
      const metrics = {
        ...snapshot.metrics,
        wpm,
        rawWpm,
        cpm,
        accuracy,
        consistency,
      }
      const result: TypingResult = {
        id: snapshot.id,
        config: snapshot.config,
        language,
        endedAt: new Date().toISOString(),
        elapsedMs,
        metrics,
        samples: [...samples],
        errorsByCharacter: { ...errorsByCharacter },
      }
      snapshot = {
        ...snapshot,
        phase: 'finished',
        preview: null,
        remainingMs: isStudy ? null : 0,
        metrics,
        result,
      }
      notify()
    }

    function startTimerIfNeeded() {
      if (isStudy) {
        if (startedAtMs === null) startedAtMs = Date.now()
        return
      }
      if (timerId !== null || disposed || snapshot.phase === 'finished') return
      startedAtMs = Date.now()
      timerId = setInterval(() => {
        if (disposed || snapshot.phase !== 'running' || startedAtMs === null) {
          stopTimer()
          return
        }
        const elapsed = Date.now() - startedAtMs
        const currentSecond = Math.floor(elapsed / 1000)
        while (
          lastSampledSecond < currentSecond &&
          lastSampledSecond * 1000 < durationMs
        ) {
          lastSampledSecond += 1
          const windowMinutes = (lastSampledSecond * 1000) / 60_000
          samples.push({
            elapsedMs: lastSampledSecond * 1000,
            wpm:
              windowMinutes > 0
                ? snapshot.metrics.correct / (5 * windowMinutes)
                : 0,
            rawWpm:
              windowMinutes > 0
                ? snapshot.metrics.entered / (5 * windowMinutes)
                : 0,
            errors: lastSampledSecond === 1 ? errorCount : 0,
          })
        }

        if (elapsed >= durationMs) {
          finishSession()
          return
        }

        const remainingMs = Math.max(0, durationMs - elapsed)
        snapshot = { ...snapshot, remainingMs }
        notify()
      }, 250)
    }

    function dispatch(action: InputAction) {
      if (disposed) return
      if (action.type === 'focus') {
        if (snapshot.focused === action.focused) return
        snapshot = { ...snapshot, focused: action.focused }
        notify()
        return
      }
      if (snapshot.phase === 'finished') return

      const normalized = action.value.normalize('NFC')
      if (!preservesLockedWords(snapshot.committed, normalized)) {
        if (snapshot.preview !== null) {
          snapshot = { ...snapshot, preview: null }
          notify()
        }
        return
      }

      if (action.type === 'composition') {
        if (snapshot.preview === normalized) return
        snapshot = { ...snapshot, preview: normalized || null }
        notify()
        return
      }

      if (action.type === 'commit') {
        const targetWords = snapshot.target.split(' ').map(graphemes)
        const input = graphemes(normalized).filter(
          (ch) => ch === ' ' || !/\s/u.test(ch),
        )
        const comparison = compareText(
          input,
          targetWords,
          isStudy ? undefined : () => {},
        )
        const { accepted, marks, word, position } = comparison
        const caret = marks.length
        const inputMarks = marks.filter((mark) => mark !== 'skipped')
        const nextCommitted = accepted.join('')
        if (nextCommitted === snapshot.committed && snapshot.preview === null) {
          return
        }

        const pending =
          Math.max(0, (targetWords[word]?.length ?? 0) - position) +
          targetWords
            .slice(word + 1)
            .reduce((sum, next) => sum + 1 + next.length, 0)
        for (let i = 0; i < pending; i += 1) marks.push('pending')

        const score = compareText(
          graphemes(lockedWordPrefix(nextCommitted)),
          targetWords,
          isStudy ? undefined : () => {},
        )
        const { correct, incorrect, extra, skipped } = score
        const previous = lockedWordPrefix(snapshot.committed)
        const prevLen = graphemes(previous).length
        const deltaEntered = Math.max(0, score.accepted.length - prevLen)
        const entered = snapshot.metrics.entered + deltaEntered
        for (const missing of skipped.slice(snapshot.metrics.skipped)) {
          errorCount += 1
          errorsByCharacter[missing] = (errorsByCharacter[missing] ?? 0) + 1
        }
        for (let i = prevLen; i < score.accepted.length; i += 1) {
          if (inputMarks[i] === 'incorrect' || inputMarks[i] === 'extra') {
            errorCount += 1
            const ch = accepted[i]
            errorsByCharacter[ch] = (errorsByCharacter[ch] ?? 0) + 1
          }
        }

        if (accepted.length > 0) {
          startTimerIfNeeded()
        }

        const elapsedMinutes =
          startedAtMs !== null
            ? Math.max(1000, Date.now() - startedAtMs) / 60_000
            : 15_000 / 60_000

        snapshot = {
          ...snapshot,
          phase: accepted.length > 0 ? 'running' : snapshot.phase,
          committed: nextCommitted,
          preview: null,
          caret,
          marks,
          metrics: {
            ...snapshot.metrics,
            wpm: isStudy
              ? correct / (5 * elapsedMinutes)
              : snapshot.metrics.wpm,
            rawWpm: isStudy
              ? entered / (5 * elapsedMinutes)
              : snapshot.metrics.rawWpm,
            cpm: isStudy ? correct / elapsedMinutes : snapshot.metrics.cpm,
            entered,
            correct,
            incorrect,
            extra,
            skipped: skipped.length,
            accuracy:
              entered === 0
                ? 0
                : Math.max(
                    0,
                    (100 * (entered + skipped.length - errorCount)) /
                      (entered + skipped.length),
                  ),
          },
        }

        if (
          isStudy &&
          word === targetWords.length - 1 &&
          position === (targetWords[word]?.length ?? 0) &&
          pending === 0
        ) {
          finishSession(
            startedAtMs !== null ? Date.now() - startedAtMs : 15_000,
          )
          return
        }

        notify()
      }
    }

    function reset() {
      if (disposed) return
      stopTimer()
      startedAtMs = null
      errorCount = 0
      samples.length = 0
      lastSampledSecond = 0
      for (const key of Object.keys(errorsByCharacter)) {
        delete errorsByCharacter[key]
      }
      resetCount += 1

      if (studyLesson) {
        snapshot = {
          ...createStudySnapshot(studyLesson, `mock-study-${++sessionCounter}`),
          focused: snapshot.focused,
        }
        notify()
        return
      }

      const pool = language === 'vi' ? MOCK_VI_WORDS : MOCK_EN_WORDS
      const target = rotateWords(pool, resetCount * 3)
      const marks = graphemes(target).map(() => 'pending' as const)
      snapshot = {
        ...createReadySessionSnapshot(
          language,
          `mock-${config.mode}-${++sessionCounter}`,
        ),
        remainingMs: durationMs,
        target,
        marks,
        focused: snapshot.focused,
      }
      notify()
    }

    function dispose() {
      disposed = true
      stopTimer()
      listeners.clear()
    }

    return {
      getSnapshot: () => snapshot,
      subscribe: (listener) => {
        if (disposed) return () => {}
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
      dispatch,
      reset,
      dispose,
    }
  }

  return {
    createSession: buildSessionController,
    getSettings: () => settings,
    updateSettings: (patch) => {
      settings = { ...settings, ...patch }
    },
    getLessons: (): readonly LessonChapter[] => chapters,
    getKeyboard: (): readonly KeyboardMapping[] => keyboard,
    getProgress: (): readonly LessonProgress[] =>
      Array.from(progressMap.values()),
    saveProgress: (result) => {
      if (result.config.mode !== 'study') return
      if (savedProgressResultIds.has(result.id)) return
      savedProgressResultIds.add(result.id)
      const prev = progressMap.get(result.config.lessonId)
      const bestAccuracy = Math.max(
        prev?.bestAccuracy ?? 0,
        result.metrics.accuracy,
      )
      const status =
        prev?.status === 'completed' || bestAccuracy >= 95
          ? 'completed'
          : 'in-progress'
      progressMap.set(result.config.lessonId, {
        lessonId: result.config.lessonId,
        attempts: (prev?.attempts ?? 0) + 1,
        bestAccuracy,
        status,
      })
    },
    getHistory: (language) => historyMap[language],
    saveResult: (result) => {
      const list = historyMap[result.language]
      if (list.some((item) => item.id === result.id)) return
      historyMap[result.language] = [result, ...list]
    },
    getPersonalBest: (language, excludeId): PersonalBest | null => {
      const candidates = historyMap[language].filter(
        (item) => item.config.mode === 'test' && item.id !== excludeId,
      )
      if (candidates.length === 0) return null
      const best = [...candidates].sort((a, b) => {
        if (b.metrics.wpm !== a.metrics.wpm) {
          return b.metrics.wpm - a.metrics.wpm
        }
        if (b.metrics.accuracy !== a.metrics.accuracy) {
          return b.metrics.accuracy - a.metrics.accuracy
        }
        return a.endedAt.localeCompare(b.endedAt)
      })[0]
      return {
        id: best.id,
        language: best.language,
        metrics: best.metrics,
        endedAt: best.endedAt,
      }
    },
    clearHistory: (language) => {
      historyMap[language] = []
    },
    getStorageIssue: () => storageIssue,
  }
}
