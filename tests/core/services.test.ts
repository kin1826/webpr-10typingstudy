import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type {} from 'vitest/jsdom'
import type {
  Language,
  Stored,
  TypingResult,
  UserSettings,
} from '../../src/contracts'
import { createTypePX } from '../../src/services/createTypePX'
import { historyKey } from '../../src/services/history'
import { bindTypingInput } from '../../src/services/input'
import { settingsKey } from '../../src/services/settings'
import { fakeClock } from './fixtures'

function makeResult(id: string, language: Language = 'vi'): TypingResult {
  return {
    id,
    config: { mode: 'test', language },
    language,
    endedAt: '2026-11-28T12:00:00.000Z',
    elapsedMs: 60_000,
    metrics: {
      wpm: 50,
      rawWpm: 51,
      cpm: 250,
      accuracy: (100 * 250) / 255,
      consistency: 80,
      entered: 255,
      correct: 250,
      incorrect: 0,
      extra: 0,
      skipped: 0,
      correctedErrors: 5,
    },
    samples: [{ elapsedMs: 1_000, wpm: 48, rawWpm: 60, errors: 1 }],
    errorsByCharacter: { á: 5 },
  }
}

function store<T>(key: string, data: T) {
  const envelope: Stored<T> = { schemaVersion: 1, data }
  localStorage.setItem(key, JSON.stringify(envelope))
}

beforeEach(() => {
  // Vitest's global inherits Node's localStorage getter on Node 26.
  vi.stubGlobal('localStorage', jsdom.window.localStorage)
})

afterEach(() => {
  localStorage.removeItem(settingsKey)
  localStorage.removeItem(historyKey)
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})

it('loads settings after reload, validates fields and merges independent changes', () => {
  const service = createTypePX()
  const other = createTypePX()
  expect(service.getSettings()).toEqual({
    language: 'vi',
    theme: 'light',
    sound: false,
    soundProfile: 'blue',
    fontSize: 3,
    lines: 3,
    showInput: false,
  })
  service.updateSettings({ language: 'en', theme: 'dark', fontSize: 5 })
  other.updateSettings({
    lines: 1,
    showInput: true,
    sound: true,
    soundProfile: 'red',
  })
  other.updateSettings({
    lines: 6,
    language: 'fr',
  } as unknown as Partial<UserSettings>)
  const reloaded = createTypePX()
  expect(reloaded.getSettings()).toEqual({
    language: 'en',
    theme: 'dark',
    fontSize: 5,
    lines: 1,
    showInput: true,
    sound: true,
    soundProfile: 'red',
  })
  expect(JSON.parse(localStorage.getItem(settingsKey)!)).toEqual({
    schemaVersion: 1,
    data: reloaded.getSettings(),
  })
  expect(reloaded.getStorageIssue()).toBeNull()
})

it('defaults legacy settings without a sound profile to Blue', () => {
  store(settingsKey, {
    language: 'en',
    theme: 'dark',
    sound: true,
    fontSize: 3,
    lines: 3,
    showInput: false,
  })
  const service = createTypePX()
  expect(service.getSettings()).toMatchObject({
    language: 'en',
    sound: true,
    soundProfile: 'blue',
  })
  expect(service.getStorageIssue()).toBeNull()
})

it('keeps existing 100-word Test results after returning to timed sessions', () => {
  const previous: TypingResult = {
    ...makeResult('word-mode'),
    config: { mode: 'test', language: 'vi', format: 'words' },
    elapsedMs: 27_000.5,
  }
  store(historyKey, [previous])
  const service = createTypePX()
  expect(service.getHistory('vi')).toEqual([previous])
  expect(service.getStorageIssue()).toBeNull()
})

it('stores a finished Test via the factory, saves the ID once and restores samples on reload', () => {
  const { clock, setTime, runTimers } = fakeClock()
  const setItem = vi.fn((key: string, value: string) =>
    localStorage.setItem(key, value),
  )
  const service = createTypePX({
    storage: { getItem: (key) => localStorage.getItem(key), setItem },
    clock,
    random: () => 0.99,
  })
  const session = service.createSession({ mode: 'test', language: 'vi' })
  const textarea = document.createElement('textarea')
  document.body.append(textarea)
  const unbind = bindTypingInput(textarea, session)
  const unsubscribe = session.subscribe(() => {
    const { result } = session.getSnapshot()
    if (result) service.saveResult(result)
  })
  textarea.focus()
  const firstWord = session.getSnapshot().target.split(' ')[0]
  textarea.value = firstWord + ' '
  textarea.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
  textarea.blur()
  setTime(60_000)
  runTimers()
  const result = session.getSnapshot().result!
  expect(result.metrics.correct).toBe(firstWord.length + 1)
  service.saveResult(result)
  service.saveResult({
    ...result,
    language: 'en',
    config: { mode: 'test', language: 'en' },
  })
  expect(setItem).toHaveBeenCalledTimes(1)
  expect(JSON.parse(localStorage.getItem(historyKey)!)).toEqual({
    schemaVersion: 1,
    data: [result],
  })
  const reloaded = createTypePX()
  expect(reloaded.getHistory('vi')).toEqual([result])
  expect(reloaded.getHistory('vi')[0].samples).toHaveLength(60)
  expect(reloaded.getHistory('en')).toEqual([])
  expect(reloaded.getPersonalBest('vi')).toMatchObject({ id: result.id })
  unsubscribe()
  unbind()
  session.dispose()
})

it('filters personal best by language, breaks ties by accuracy and earliest time, and clears only one language', () => {
  const first = createTypePX()
  const second = createTypePX()
  const viEarly = makeResult('vi-early')
  const viLate = {
    ...viEarly,
    id: 'vi-late',
    endedAt: '2026-11-29T12:00:00.000Z',
  }
  const lowerAccuracy = {
    ...viEarly,
    id: 'lower-accuracy',
    metrics: { ...viEarly.metrics, accuracy: 90 },
  }
  const lowerWpm = {
    ...viEarly,
    id: 'lower-wpm',
    metrics: { ...viEarly.metrics, accuracy: 100, wpm: 49 },
  }
  const english = makeResult('english', 'en')
  const englishFaster = { ...english, metrics: { ...english.metrics, wpm: 55 } }
  first.saveResult(viLate)
  second.saveResult(englishFaster)
  first.saveResult(lowerAccuracy)
  second.saveResult(viEarly)
  first.saveResult(lowerWpm)
  expect(first.getHistory('vi').map((result) => result.id)).toEqual([
    'vi-late',
    'lower-wpm',
    'vi-early',
    'lower-accuracy',
  ])
  expect(first.getPersonalBest('vi')?.id).toBe('vi-early')
  expect(second.getPersonalBest('vi', 'vi-early')?.id).toBe('vi-late')
  expect(second.getPersonalBest('en')?.id).toBe('english')

  second.clearHistory('vi')
  expect(first.getHistory('vi')).toEqual([])
  expect(first.getPersonalBest('vi')).toBeNull()
  expect(createTypePX().getHistory('en')).toEqual([englishFaster])
})

it('salvages valid fields and results, and keeps working after malformed JSON', () => {
  const existing = makeResult('valid')
  store(settingsKey, { theme: 'dark', lines: 0, language: 'jp' })
  store(historyKey, [
    existing,
    { ...existing, id: 'bad-sample', samples: [{ elapsedMs: -1 }] },
    existing,
  ])
  const service = createTypePX()
  expect(service.getSettings()).toMatchObject({
    theme: 'dark',
    lines: 3,
    language: 'vi',
  })
  expect(service.getHistory('vi')).toEqual([existing])
  expect(service.getStorageIssue()).toBe('invalid')
  localStorage.setItem(historyKey, '{ bad json')
  expect(service.getHistory('vi')).toEqual([])
  const result = makeResult('after-corruption')
  service.saveResult(result)
  expect(createTypePX().getHistory('vi')).toEqual([result])
})

it('preserves future versions byte-for-byte while allowing updates in memory', () => {
  const raw = '{ "schemaVersion": 2, "data": { "future": true } }'
  localStorage.setItem(settingsKey, raw)
  localStorage.setItem(historyKey, raw)
  const service = createTypePX()
  service.updateSettings({ theme: 'dark' })
  service.saveResult(makeResult('temporary'))
  expect(service.getSettings().theme).toBe('dark')
  expect(service.getPersonalBest('vi')?.id).toBe('temporary')
  service.clearHistory('vi')
  expect(service.getHistory('vi')).toEqual([])
  expect(service.getStorageIssue()).toBe('unsupported-version')
  expect(localStorage.getItem(settingsKey)).toBe(raw)
  expect(localStorage.getItem(historyKey)).toBe(raw)
})

it('keeps results in RAM after quota failure and merges pending writes when storage recovers', () => {
  let blockWrites = true
  const service = createTypePX({
    storage: {
      getItem: (key) => localStorage.getItem(key),
      setItem(key, value) {
        if (blockWrites) throw new DOMException('Full', 'QuotaExceededError')
        localStorage.setItem(key, value)
      },
    },
  })
  const buffered = makeResult('buffered')
  service.saveResult(buffered)
  service.saveResult(buffered)
  expect(service.getHistory('vi')).toEqual([buffered])
  expect(service.getStorageIssue()).toBe('quota')
  expect(localStorage.getItem(historyKey)).toBeNull()

  const other = createTypePX()
  const anotherTab = makeResult('other-tab', 'en')
  other.saveResult(anotherTab)
  blockWrites = false
  service.saveResult(buffered)
  expect(other.getHistory('vi')).toEqual([buffered])
  expect(other.getHistory('en')).toEqual([anotherTab])
  expect(service.getStorageIssue()).toBeNull()
})

it('uses RAM if storage access is denied and rejects an unknown Study lesson', () => {
  const setItem = vi.fn()
  const service = createTypePX({
    storage: {
      getItem() {
        throw new DOMException('Denied', 'SecurityError')
      },
      setItem,
    },
  })
  service.updateSettings({ lines: 5 })
  service.saveResult(makeResult('ram'))
  expect(service.getSettings().lines).toBe(5)
  expect(service.getHistory('vi')).toHaveLength(1)
  expect(service.getStorageIssue()).toBe('unavailable')
  expect(setItem).not.toHaveBeenCalled()
  expect(() =>
    service.createSession({ mode: 'study', lessonId: 'missing' }),
  ).toThrow('Unknown lesson: missing')
})
