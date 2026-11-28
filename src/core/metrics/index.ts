import type { MetricsSample, TypingMetrics } from '../../contracts'

type Counts = Pick<TypingMetrics, 'correct' | 'incorrect' | 'extra'>

const secondMs = 1_000
const minuteMs = 60_000
const charactersPerWord = 5
const sampleWpm = minuteMs / secondMs / charactersPerWord

interface Bucket {
  entered: number
  correct: number
  errors: number
}

export function createTypingMetrics() {
  let entered = 0
  let errors = 0
  let correctedErrors = 0
  const buckets: Bucket[] = []
  const errorsByCharacter: Record<string, number> = Object.create(null)

  function sample(elapsedMs: number): MetricsSample[] {
    return Array.from(
      { length: Math.floor(elapsedMs / secondMs) },
      (_, index) => {
        const bucket = buckets[index]
        return {
          elapsedMs: (index + 1) * secondMs,
          wpm: (bucket?.correct ?? 0) * sampleWpm,
          rawWpm: (bucket?.entered ?? 0) * sampleWpm,
          errors: bucket?.errors ?? 0,
        }
      },
    )
  }

  return {
    record(
      elapsedMs: number,
      correct: number,
      mistakes: readonly string[],
      corrected: number,
    ) {
      correctedErrors += corrected
      const newEntries = correct + mistakes.length
      if (newEntries === 0) return
      entered += newEntries
      errors += mistakes.length
      for (const character of mistakes) {
        errorsByCharacter[character] = (errorsByCharacter[character] ?? 0) + 1
      }
      const index = Math.floor(elapsedMs / secondMs)
      const bucket = (buckets[index] ??= { entered: 0, correct: 0, errors: 0 })
      bucket.entered += newEntries
      bucket.correct += correct
      bucket.errors += mistakes.length
    },
    summarize(
      elapsedMs: number,
      { correct, incorrect, extra }: Counts,
    ): TypingMetrics {
      const minutes = elapsedMs / minuteMs
      const cpm = minutes > 0 ? correct / minutes : 0
      return {
        correct,
        incorrect,
        extra,
        wpm: cpm / charactersPerWord,
        rawWpm: minutes > 0 ? entered / (charactersPerWord * minutes) : 0,
        cpm,
        accuracy: entered > 0 ? (100 * (entered - errors)) / entered : 0,
        consistency: consistency(buckets, Math.floor(elapsedMs / secondMs)),
        entered,
        skipped: 0,
        correctedErrors,
      }
    },
    sample,
    getErrorsByCharacter: () => ({ ...errorsByCharacter }),
  }
}

function consistency(buckets: Bucket[], seconds: number): number {
  let total = 0
  for (let index = 0; index < seconds; index += 1) {
    total += buckets[index]?.entered ?? 0
  }
  if (total === 0) return 0
  const mean = total / seconds
  let squaredDeviation = 0
  for (let index = 0; index < seconds; index += 1) {
    squaredDeviation += ((buckets[index]?.entered ?? 0) - mean) ** 2
  }
  const deviation = Math.sqrt(squaredDeviation / seconds)
  return Math.max(0, 100 * (1 - deviation / mean))
}
