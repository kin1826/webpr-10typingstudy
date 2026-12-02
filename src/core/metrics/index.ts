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
  let skipped = 0
  let errors = 0
  let correctedErrors = 0
  const buckets = new Map<number, Bucket>()
  const errorsByCharacter: Record<string, number> = Object.create(null)

  function sample(
    elapsedMs: number,
    includeEndingWindow = false,
  ): MetricsSample[] {
    const seconds = elapsedMs / secondMs
    const windowCount = includeEndingWindow
      ? Math.ceil(seconds)
      : Math.floor(seconds)
    return Array.from({ length: windowCount }, (_, index) => {
      const bucket = buckets.get(index)
      const elapsed = Math.min((index + 1) * secondMs, elapsedMs)
      const scale = (sampleWpm * secondMs) / (elapsed - index * secondMs)
      // Study can finish on an inclusive boundary, whereas Test rejects the deadline.
      const endpoint =
        includeEndingWindow &&
        elapsed === elapsedMs &&
        Number.isInteger(seconds)
          ? buckets.get(index + 1)
          : undefined
      return {
        elapsedMs: elapsed,
        wpm: ((bucket?.correct ?? 0) + (endpoint?.correct ?? 0)) * scale,
        rawWpm: ((bucket?.entered ?? 0) + (endpoint?.entered ?? 0)) * scale,
        errors: (bucket?.errors ?? 0) + (endpoint?.errors ?? 0),
      }
    })
  }

  return {
    record(
      elapsedMs: number,
      correct: number,
      mistakes: readonly string[],
      corrected: number,
      omissions: readonly string[] = [],
    ) {
      correctedErrors += corrected
      const newEntries = correct + mistakes.length
      if (newEntries === 0 && omissions.length === 0) return
      entered += newEntries
      skipped += omissions.length
      const newErrors = mistakes.length + omissions.length
      errors += newErrors
      for (const character of [...mistakes, ...omissions]) {
        errorsByCharacter[character] = (errorsByCharacter[character] ?? 0) + 1
      }
      const index = Math.floor(elapsedMs / secondMs)
      const bucket = buckets.get(index) ?? { entered: 0, correct: 0, errors: 0 }
      buckets.set(index, bucket)
      bucket.entered += newEntries
      bucket.correct += correct
      bucket.errors += newErrors
    },
    summarize(
      elapsedMs: number,
      { correct, incorrect, extra }: Counts,
      includeEndingWindow = false,
    ): TypingMetrics {
      const minutes = elapsedMs / minuteMs
      const seconds = elapsedMs / secondMs
      const cpm = minutes > 0 ? correct / minutes : 0
      const attempts = entered + skipped
      return {
        correct,
        incorrect,
        extra,
        wpm: cpm / charactersPerWord,
        rawWpm: minutes > 0 ? entered / (charactersPerWord * minutes) : 0,
        cpm,
        accuracy: attempts > 0 ? (100 * (attempts - errors)) / attempts : 0,
        consistency: consistency(
          buckets,
          Math.floor(seconds),
          includeEndingWindow && Number.isInteger(seconds),
        ),
        entered,
        skipped,
        correctedErrors,
      }
    },
    sample,
    getErrorsByCharacter: () => ({ ...errorsByCharacter }),
  }
}

function consistency(
  buckets: Map<number, Bucket>,
  seconds: number,
  includeEndpoint: boolean,
): number {
  if (seconds === 0) return 0
  let total = 0
  let squaredTotal = 0
  for (const [index, { entered }] of buckets) {
    if (index >= seconds) continue
    total += entered
    squaredTotal += entered ** 2
  }
  if (includeEndpoint) {
    const endpoint = buckets.get(seconds)?.entered ?? 0
    const last = buckets.get(seconds - 1)?.entered ?? 0
    total += endpoint
    squaredTotal += (last + endpoint) ** 2 - last ** 2
  }
  if (total === 0) return 0
  const mean = total / seconds
  const variance = Math.max(0, squaredTotal / seconds - mean ** 2)
  return Math.max(0, 100 * (1 - Math.sqrt(variance) / mean))
}
