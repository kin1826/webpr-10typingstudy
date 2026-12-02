import type { Language, PersonalBest, TypingResult } from '../../contracts'
import { isLanguage } from '../settings'
import { createStore, isRecord, type GetStorage } from '../storage'

export const historyKey = 'typepx:history'

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function count(value: unknown): value is number {
  return finiteNumber(value) && Number.isSafeInteger(value)
}

function percent(value: unknown): value is number {
  return finiteNumber(value) && value <= 100
}

function isTestResult(value: unknown): value is TypingResult {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    !isLanguage(value.language) ||
    !isRecord(value.config) ||
    value.config.mode !== 'test' ||
    value.config.language !== value.language ||
    typeof value.endedAt !== 'string' ||
    !Number.isFinite(Date.parse(value.endedAt)) ||
    !finiteNumber(value.elapsedMs) ||
    (value.config.format !== 'words' &&
      (value.config.format !== undefined || value.elapsedMs !== 60_000)) ||
    !isRecord(value.metrics)
  )
    return false

  const { elapsedMs, metrics, samples, errorsByCharacter } = value
  if (
    !finiteNumber(metrics.wpm) ||
    !finiteNumber(metrics.rawWpm) ||
    !finiteNumber(metrics.cpm) ||
    !percent(metrics.accuracy) ||
    !percent(metrics.consistency) ||
    ![
      metrics.entered,
      metrics.correct,
      metrics.incorrect,
      metrics.extra,
      metrics.skipped,
      metrics.correctedErrors,
    ].every(count)
  )
    return false

  if (!Array.isArray(samples) || !isRecord(errorsByCharacter)) return false

  return (
    samples.every(
      (sample: unknown) =>
        isRecord(sample) &&
        finiteNumber(sample.elapsedMs) &&
        sample.elapsedMs > 0 &&
        sample.elapsedMs <= elapsedMs &&
        finiteNumber(sample.wpm) &&
        finiteNumber(sample.rawWpm) &&
        count(sample.errors),
    ) &&
    Object.entries(errorsByCharacter).every(
      ([character, errors]) => character.length > 0 && count(errors),
    )
  )
}

function readHistory(value: unknown, invalid: () => void): TypingResult[] {
  if (!Array.isArray(value)) {
    invalid()
    return []
  }
  const seen = new Set<string>()
  const results: TypingResult[] = []
  for (const result of value) {
    if (isTestResult(result) && !seen.has(result.id)) {
      seen.add(result.id)
      results.push(result)
    } else {
      invalid()
    }
  }
  return results
}

function comparePersonalBest(a: TypingResult, b: TypingResult): number {
  return (
    b.metrics.wpm - a.metrics.wpm ||
    b.metrics.accuracy - a.metrics.accuracy ||
    Date.parse(a.endedAt) - Date.parse(b.endedAt)
  )
}

export function createHistory(getStorage: GetStorage) {
  const store = createStore(getStorage, historyKey, [], readHistory)
  return {
    getHistory(language: Language): readonly TypingResult[] {
      const results = store
        .read()
        .filter((result) => result.language === language)
      results.sort((a, b) => Date.parse(b.endedAt) - Date.parse(a.endedAt))
      return structuredClone(results)
    },
    saveResult(result: TypingResult) {
      if (!isTestResult(result)) return
      const copy = structuredClone(result)
      store.update((results) =>
        results.some(({ id }) => id === copy.id) ? results : [copy, ...results],
      )
    },
    getPersonalBest(
      language: Language,
      excludeId?: string,
    ): PersonalBest | null {
      let best: TypingResult | undefined
      for (const result of store.read()) {
        if (result.language !== language || result.id === excludeId) continue
        if (!best || comparePersonalBest(result, best) < 0) best = result
      }
      if (!best) return null
      const { id, endedAt, metrics } = best
      return { id, language, endedAt, metrics: { ...metrics } }
    },
    clearHistory(language: Language) {
      store.update((results) => {
        const remaining = results.filter(
          (result) => result.language !== language,
        )
        return remaining.length === results.length ? results : remaining
      })
    },
    getIssue: store.getIssue,
  }
}
