import type { Lesson, LessonProgress, TypingResult } from '../../contracts'
import { createStore, isRecord, type GetStorage } from '../storage'

export const progressKey = 'typepx:progress'

interface Attempt {
  id: string
  accuracy: number
}

interface ProgressEntry {
  lessonId: string
  attempts: Attempt[]
}

function isAccuracy(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  )
}

function readProgress(value: unknown, invalid: () => void): ProgressEntry[] {
  if (!Array.isArray(value)) {
    invalid()
    return []
  }
  const lessonIds = new Set<string>()
  const resultIds = new Set<string>()
  const entries: ProgressEntry[] = []
  for (const entry of value) {
    if (
      !isRecord(entry) ||
      typeof entry.lessonId !== 'string' ||
      !entry.lessonId ||
      lessonIds.has(entry.lessonId) ||
      !Array.isArray(entry.attempts)
    ) {
      invalid()
      continue
    }
    lessonIds.add(entry.lessonId)
    const attempts: Attempt[] = []
    for (const attempt of entry.attempts) {
      if (
        !isRecord(attempt) ||
        typeof attempt.id !== 'string' ||
        !attempt.id ||
        resultIds.has(attempt.id) ||
        !isAccuracy(attempt.accuracy)
      ) {
        invalid()
        continue
      }
      resultIds.add(attempt.id)
      attempts.push({ id: attempt.id, accuracy: attempt.accuracy })
    }
    entries.push({ lessonId: entry.lessonId, attempts })
  }
  return entries
}

export function createProgress(
  getStorage: GetStorage,
  lessons: ReadonlyMap<string, Lesson>,
) {
  const store = createStore(getStorage, progressKey, [], readProgress)
  return {
    openLesson(lessonId: string) {
      store.update((entries) =>
        entries.some((entry) => entry.lessonId === lessonId)
          ? entries
          : [...entries, { lessonId, attempts: [] }],
      )
    },
    getProgress(): readonly LessonProgress[] {
      return store
        .read()
        .filter(({ lessonId }) => lessons.has(lessonId))
        .map(({ lessonId, attempts }) => {
          const bestAccuracy = attempts.reduce(
            (best, attempt) => Math.max(best, attempt.accuracy),
            0,
          )
          return {
            lessonId,
            attempts: attempts.length,
            bestAccuracy,
            status: bestAccuracy >= 95 ? 'completed' : 'in-progress',
          }
        })
    },
    saveProgress(result: TypingResult) {
      const { config, id, language, metrics } = result
      if (
        config.mode !== 'study' ||
        !id ||
        lessons.get(config.lessonId)?.language !== language ||
        !isAccuracy(metrics.accuracy)
      )
        return
      const { lessonId } = config
      const attempt = { id, accuracy: metrics.accuracy }
      store.update((entries) => {
        if (
          entries.some((entry) =>
            entry.attempts.some((saved) => saved.id === id),
          )
        )
          return entries
        if (!entries.some((entry) => entry.lessonId === lessonId)) {
          return [...entries, { lessonId, attempts: [attempt] }]
        }
        return entries.map((entry) =>
          entry.lessonId === lessonId
            ? { lessonId, attempts: [...entry.attempts, attempt] }
            : entry,
        )
      })
    },
    getIssue: store.getIssue,
  }
}
