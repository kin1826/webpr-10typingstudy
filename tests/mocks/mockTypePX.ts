import { preservesLockedWords } from '../../src/core/typing/text'
import type {
  InputAction,
  KeyboardMapping,
  Language,
  LessonChapter,
  LessonProgress,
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
  history?: Record<Language, TypingResult[]>
  progress?: LessonProgress[]
  storageIssue?: StorageIssue | null
}

function segmentGraphemes(text: string, language: Language): string[] {
  const seg = new Intl.Segmenter(language, { granularity: 'grapheme' })
  return Array.from(seg.segment(text.normalize('NFC')), (item) => item.segment)
}

function rotateWords(words: readonly string[], offset: number): string {
  if (words.length === 0) return ''
  const shift = offset % words.length
  return [...words.slice(shift), ...words.slice(0, shift)]
    .join(' ')
    .normalize('NFC')
}

export function createMockTypePX(options: MockTypePXOptions = {}): TypePX {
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

    let snapshot: TypingSession =
      options.initialSession &&
      options.initialSession.config.mode === config.mode &&
      (config.mode !== 'test' ||
        (options.initialSession.config.mode === 'test' &&
          options.initialSession.config.language === config.language))
        ? options.initialSession
        : createReadySessionSnapshot(
            language,
            `mock-${config.mode}-${++sessionCounter}`,
          )

    function notify() {
      for (const listener of listeners) listener()
    }

    function computeMarks(
      target: string,
      committed: string,
    ): TypingSession['marks'] {
      const targetGraphemes = segmentGraphemes(target, language)
      const committedGraphemes = segmentGraphemes(committed, language)
      return targetGraphemes.map((char, idx) => {
        if (idx >= committedGraphemes.length) return 'pending'
        return committedGraphemes[idx] === char ? 'correct' : 'incorrect'
      })
    }

    function dispatch(action: InputAction) {
      if (action.type === 'focus') {
        if (snapshot.focused === action.focused) return
        snapshot = { ...snapshot, focused: action.focused }
        notify()
        return
      }
      if (snapshot.phase === 'finished') return

      if (
        !preservesLockedWords(snapshot.committed, action.value.normalize('NFC'))
      ) {
        if (snapshot.preview !== null) {
          snapshot = { ...snapshot, preview: null }
          notify()
        }
        return
      }

      if (action.type === 'composition') {
        const nextPreview = action.value.normalize('NFC')
        if (snapshot.preview === nextPreview) return
        snapshot = { ...snapshot, preview: nextPreview || null }
        notify()
        return
      }

      if (action.type === 'commit') {
        const committed = action.value.normalize('NFC')
        if (committed === snapshot.committed && snapshot.preview === null)
          return
        const committedGraphemes = segmentGraphemes(committed, language)
        const marks = computeMarks(snapshot.target, committed)
        const correct = marks.filter((m) => m === 'correct').length
        const incorrect = marks.filter((m) => m === 'incorrect').length
        snapshot = {
          ...snapshot,
          phase: committedGraphemes.length > 0 ? 'running' : snapshot.phase,
          committed,
          preview: null,
          caret: committedGraphemes.length,
          marks,
          metrics: {
            ...snapshot.metrics,
            entered: committedGraphemes.length,
            correct,
            incorrect,
          },
        }
        notify()
      }
    }

    function reset() {
      resetCount += 1
      const pool = language === 'vi' ? MOCK_VI_WORDS : MOCK_EN_WORDS
      const target = rotateWords(pool, resetCount * 3)
      const marks = segmentGraphemes(target, language).map(
        () => 'pending' as const,
      )
      snapshot = {
        ...createReadySessionSnapshot(
          language,
          `mock-${config.mode}-${++sessionCounter}`,
        ),
        target,
        marks,
        focused: snapshot.focused,
      }
      notify()
    }

    function dispose() {
      listeners.clear()
    }

    return {
      getSnapshot: () => snapshot,
      subscribe: (listener) => {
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
