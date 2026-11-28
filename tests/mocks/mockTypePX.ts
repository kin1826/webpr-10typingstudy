import {
  compareText,
  graphemes,
  preservesLockedWords,
} from '../../src/core/typing/text'
import type {
  InputAction,
  KeyboardMapping,
  Language,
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
  let settings: UserSettings = {
    ...DEFAULT_MOCK_SETTINGS,
    ...options.settings,
  }
  const progressMap = new Map<string, LessonProgress>(
    (options.progress ?? []).map((item) => [item.lessonId, item]),
  )
  const historyMap: Record<Language, TypingResult[]> = {
    vi: [...(options.history?.vi ?? [])],
    en: [...(options.history?.en ?? [])],
  }
  const storageIssue: StorageIssue | null = options.storageIssue ?? null
  let sessionCounter = 0

  function buildSessionController(config: SessionConfig): SessionController {
    const language: Language = config.mode === 'test' ? config.language : 'en'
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
      (config.mode !== 'test' ||
        (options.initialSession.config.mode === 'test' &&
          options.initialSession.config.language === config.language))
        ? options.initialSession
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

    function finishSession() {
      stopTimer()
      const minutes = durationMs / 60_000
      const wpm = minutes > 0 ? snapshot.metrics.correct / (5 * minutes) : 0
      const rawWpm = minutes > 0 ? snapshot.metrics.entered / (5 * minutes) : 0
      const cpm = minutes > 0 ? snapshot.metrics.correct / minutes : 0
      const accuracy =
        snapshot.metrics.entered === 0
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
        elapsedMs: durationMs,
        metrics,
        samples: [...samples],
        errorsByCharacter: { ...errorsByCharacter },
      }
      snapshot = {
        ...snapshot,
        phase: 'finished',
        preview: null,
        remainingMs: 0,
        metrics,
        result,
      }
      notify()
    }

    function startTimerIfNeeded() {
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
        const { accepted, marks, word, position, correct, incorrect, extra } =
          compareText(input, targetWords, () => {})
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

        const prevLen = graphemes(snapshot.committed).length
        const deltaEntered = Math.max(0, accepted.length - prevLen)
        const entered = snapshot.metrics.entered + deltaEntered
        for (let i = prevLen; i < accepted.length; i += 1) {
          if (marks[i] === 'incorrect' || marks[i] === 'extra') {
            errorCount += 1
            const ch = accepted[i]
            errorsByCharacter[ch] = (errorsByCharacter[ch] ?? 0) + 1
          }
        }

        snapshot = {
          ...snapshot,
          phase: accepted.length > 0 ? 'running' : snapshot.phase,
          committed: nextCommitted,
          preview: null,
          caret: accepted.length,
          marks,
          metrics: {
            ...snapshot.metrics,
            entered,
            correct,
            incorrect,
            extra,
            accuracy:
              entered === 0
                ? 0
                : Math.max(0, (100 * (entered - errorCount)) / entered),
          },
        }
        if (accepted.length > 0) {
          startTimerIfNeeded()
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
    getLessons: (): readonly LessonChapter[] => MOCK_CHAPTERS,
    getKeyboard: (): readonly KeyboardMapping[] => MOCK_KEYBOARD,
    getProgress: (): readonly LessonProgress[] =>
      Array.from(progressMap.values()),
    saveProgress: (result) => {
      if (result.config.mode !== 'study') return
      const prev = progressMap.get(result.config.lessonId)
      const bestAccuracy = Math.max(
        prev?.bestAccuracy ?? 0,
        result.metrics.accuracy,
      )
      progressMap.set(result.config.lessonId, {
        lessonId: result.config.lessonId,
        attempts: (prev?.attempts ?? 0) + 1,
        bestAccuracy,
        status: bestAccuracy >= 95 ? 'completed' : 'in-progress',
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
