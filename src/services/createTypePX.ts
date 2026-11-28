import type { TypePX } from '../contracts'
import { createSession, type SessionClock } from '../core/typing'
import { createHistory } from './history'
import { createSettings } from './settings'
import type { BrowserStorage } from './storage'

interface TypePXOptions {
  storage?: BrowserStorage | null
  clock?: SessionClock
  random?: () => number
}

export function createTypePX(options: TypePXOptions = {}): TypePX {
  const getStorage = () => {
    const storage =
      options.storage === undefined ? globalThis.localStorage : options.storage
    if (!storage) throw new Error('Storage unavailable')
    return storage
  }
  const settings = createSettings(getStorage)
  const history = createHistory(getStorage)
  return {
    createSession(config) {
      if (config.mode === 'study')
        throw new Error(`Unknown lesson: ${config.lessonId}`)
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
    getStorageIssue: () => history.getIssue() ?? settings.getIssue(),
    getLessons: () => [],
    getKeyboard: () => [],
    getProgress: () => [],
    saveProgress() {},
  }
}
