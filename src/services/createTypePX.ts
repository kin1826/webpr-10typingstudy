import type { TypePX } from '../contracts'
import { indexLessons } from '../core/lessons'
import {
  createSession,
  createStudySession,
  type SessionClock,
} from '../core/typing'
import { keyboard } from '../data/keyboard'
import { chapters } from '../data/lessons'
import { createHistory } from './history'
import { createProgress } from './progress'
import { createSettings } from './settings'
import type { BrowserStorage } from './storage'

interface TypePXOptions {
  storage?: BrowserStorage | null
  clock?: SessionClock
  random?: () => number
}

const lessons = indexLessons(chapters, keyboard)

export function createTypePX(options: TypePXOptions = {}): TypePX {
  const getStorage = () => {
    const storage =
      options.storage === undefined ? globalThis.localStorage : options.storage
    if (!storage) throw new Error('Storage unavailable')
    return storage
  }
  const settings = createSettings(getStorage)
  const history = createHistory(getStorage)
  const progress = createProgress(getStorage, lessons)
  return {
    createSession(config) {
      if (config.mode === 'study') {
        const lesson = lessons.get(config.lessonId)
        if (!lesson) throw new Error(`Unknown lesson: ${config.lessonId}`)
        const session = createStudySession(lesson, options.clock)
        progress.openLesson(lesson.id)
        return session
      }
      return createSession(config, {
        clock: options.clock,
        random: options.random,
      })
    },
    getSettings: settings.getSettings,
    updateSettings: settings.updateSettings,
    getHistory: history.getHistory,
    saveResult: history.saveResult,
    getPersonalBest: history.getPersonalBest,
    clearHistory: history.clearHistory,
    getStorageIssue: () =>
      history.getIssue() ?? settings.getIssue() ?? progress.getIssue(),
    getLessons: () => structuredClone(chapters),
    getKeyboard: () => structuredClone(keyboard),
    getProgress: progress.getProgress,
    saveProgress: progress.saveProgress,
  }
}
