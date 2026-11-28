import type {
  SessionConfig,
  SessionController,
  TypingMetrics,
  TypingSession,
  WordBank,
} from '../../contracts'
import { createWordStream, wordBanks } from '../../data/wordbanks'
import {
  changedRange,
  compareText,
  graphemes,
  preservesLockedWords,
} from './text'

const durationMs = 60_000
const tickMs = 250
const bufferWords = 30
type TestConfig = Extract<SessionConfig, { mode: 'test' }>

export interface SessionClock {
  now(): number
  wallNow(): number
  schedule(callback: () => void, delayMs: number): () => void
}

interface SessionOptions {
  clock?: SessionClock
  random?: () => number
  wordBank?: WordBank
}

const browserClock: SessionClock = {
  now: () => performance.now(),
  wallNow: () => Date.now(),
  schedule(callback, delayMs) {
    const id = setTimeout(callback, delayMs)
    return () => clearTimeout(id)
  },
}

function initialMetrics(): TypingMetrics {
  return {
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
  }
}

export function createSession(
  config: TestConfig,
  options: SessionOptions = {},
): SessionController {
  const { language } = config
  const clock = options.clock ?? browserClock
  const random = options.random ?? Math.random
  const bank = options.wordBank ?? wordBanks[language]
  if (bank.language !== language)
    throw new Error('Word bank language must match the session')
  const sessionConfig = { ...config }
  const listeners = new Set<() => void>()
  let snapshot: TypingSession
  let deadline: number | null = null
  let cancelTick: (() => void) | undefined
  let disposed = false
  let nextEntry: () => string
  let firstEntry: string | undefined
  let words: string[][] = []
  let committed: string[] = []
  let errorCount = 0
  let errorsByCharacter: Record<string, number> = Object.create(null)

  function append(entry: string) {
    words.push(...entry.split(' ').map(graphemes))
  }

  function fillBuffer(minimumWords: number) {
    while (words.length < minimumWords) append(nextEntry())
  }

  function targetText() {
    return words.map((word) => word.join('')).join(' ')
  }

  function newSnapshot(focused: boolean): TypingSession {
    nextEntry = createWordStream(bank, random)
    const first = nextEntry()
    // A deterministic shuffle can start with the same entry after reset.
    firstEntry = first === firstEntry ? nextEntry() : first
    words = []
    append(firstEntry)
    fillBuffer(bufferWords)
    const target = targetText()
    return {
      id: crypto.randomUUID(),
      config: sessionConfig,
      phase: 'ready',
      target,
      committed: '',
      preview: null,
      caret: 0,
      focused,
      remainingMs: durationMs,
      metrics: initialMetrics(),
      marks: Array.from(
        {
          length: words.reduce((n, word) => n + word.length, words.length - 1),
        },
        () => 'pending',
      ),
      result: null,
    }
  }

  function publish(next: TypingSession) {
    snapshot = next
    for (const listener of [...listeners]) {
      if (snapshot !== next) break
      if (listeners.has(listener)) listener()
    }
  }

  function withRates(metrics: TypingMetrics, elapsed: number): TypingMetrics {
    const minutes = elapsed / durationMs
    if (minutes <= 0) return metrics
    const cpm = metrics.correct / minutes
    return {
      ...metrics,
      cpm,
      wpm: cpm / 5,
      rawWpm: metrics.entered / (5 * minutes),
    }
  }

  function expire(now: number, focused = snapshot.focused): boolean {
    if (deadline === null || now < deadline) return false
    cancelTick?.()
    cancelTick = undefined
    const endedAt = new Date(clock.wallNow() - (now - deadline)).toISOString()
    deadline = null
    const metrics = withRates(snapshot.metrics, durationMs)
    publish({
      ...snapshot,
      phase: 'finished',
      preview: null,
      focused,
      remainingMs: 0,
      metrics,
      result: {
        id: snapshot.id,
        config: sessionConfig,
        language,
        endedAt,
        elapsedMs: durationMs,
        metrics,
        samples: [],
        errorsByCharacter: { ...errorsByCharacter },
      },
    })
    return true
  }

  function scheduleTick(id: string, remaining: number) {
    cancelTick = clock.schedule(
      () => {
        if (disposed || snapshot.id !== id || snapshot.phase !== 'running')
          return
        const now = clock.now()
        if (expire(now)) return
        const remainingMs = deadline! - now
        scheduleTick(id, remainingMs)
        if (remainingMs !== snapshot.remainingMs) {
          publish({
            ...snapshot,
            remainingMs,
            metrics: withRates(snapshot.metrics, durationMs - remainingMs),
          })
        }
      },
      Math.min(tickMs, remaining),
    )
  }

  snapshot = newSnapshot(false)
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      if (disposed) return () => {}
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    dispatch(action) {
      if (disposed) return
      const now = clock.now()
      const focused =
        action.type === 'focus' ? action.focused : snapshot.focused
      if (expire(now, focused)) return

      if (action.type === 'focus') {
        if (focused !== snapshot.focused) publish({ ...snapshot, focused })
        return
      }
      if (snapshot.phase === 'finished') return

      const value = action.value.normalize('NFC')
      if (!preservesLockedWords(snapshot.committed, value)) {
        if (snapshot.preview !== null) publish({ ...snapshot, preview: null })
        return
      }
      if (action.type === 'composition') {
        if (snapshot.preview !== value) publish({ ...snapshot, preview: value })
        return
      }

      const input = graphemes(value).filter(
        (character) => character === ' ' || !/\s/u.test(character),
      )
      const oldWordCount = words.length
      const { accepted, marks, word, position, correct, incorrect, extra } =
        compareText(input, words, () => append(nextEntry()))
      const caret = accepted.length
      const nextValue = accepted.join('')
      if (nextValue === snapshot.committed) {
        if (snapshot.preview !== null) publish({ ...snapshot, preview: null })
        return
      }

      fillBuffer(word + bufferWords)
      const pending =
        Math.max(0, words[word].length - position) +
        words
          .slice(word + 1)
          .reduce((length, next) => length + 1 + next.length, 0)
      for (let index = 0; index < pending; index += 1) marks.push('pending')

      const { start, beforeEnd, afterEnd } = changedRange(committed, accepted)
      let correctedErrors = snapshot.metrics.correctedErrors
      for (let index = start; index < beforeEnd; index += 1) {
        const mark = snapshot.marks[index]
        if (mark === 'incorrect' || mark === 'extra') correctedErrors += 1
      }
      for (let index = start; index < afterEnd; index += 1) {
        const mark = marks[index]
        if (mark === 'incorrect' || mark === 'extra') {
          errorCount += 1
          const character = accepted[index]
          errorsByCharacter[character] = (errorsByCharacter[character] ?? 0) + 1
        }
      }
      committed = accepted
      const entered = snapshot.metrics.entered + afterEnd - start
      if (deadline === null) {
        deadline = now + durationMs
        scheduleTick(snapshot.id, durationMs)
      }
      const remainingMs = deadline - now
      const metrics = withRates(
        {
          ...snapshot.metrics,
          correct,
          incorrect,
          extra,
          correctedErrors,
          entered,
          accuracy:
            entered === 0 ? 0 : (100 * (entered - errorCount)) / entered,
        },
        durationMs - remainingMs,
      )
      publish({
        ...snapshot,
        phase: 'running',
        preview: null,
        committed: nextValue,
        caret,
        target: words.length !== oldWordCount ? targetText() : snapshot.target,
        marks,
        remainingMs,
        metrics,
      })
    },
    reset() {
      if (disposed) return
      cancelTick?.()
      cancelTick = undefined
      deadline = null
      committed = []
      errorCount = 0
      errorsByCharacter = Object.create(null)
      publish(newSnapshot(snapshot.focused))
    },
    dispose() {
      disposed = true
      cancelTick?.()
      cancelTick = undefined
      listeners.clear()
    },
  }
}
