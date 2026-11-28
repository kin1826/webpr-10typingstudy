import type {
  SessionConfig,
  SessionController,
  TypingSession,
  WordBank,
} from '../../contracts'
import { createWordStream, wordBanks } from '../../data/wordbanks'
import { createTypingMetrics } from '../metrics'
import { changedRange, compareText, graphemes, lockedWordPrefix } from './text'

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
  let tracker = createTypingMetrics()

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
      metrics: tracker.summarize(0, { correct: 0, incorrect: 0, extra: 0 }),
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

  function expire(now: number, focused = snapshot.focused): boolean {
    if (deadline === null || now < deadline) return false
    cancelTick?.()
    cancelTick = undefined
    const endedAt = new Date(clock.wallNow() - (now - deadline)).toISOString()
    deadline = null
    const metrics = tracker.summarize(durationMs, snapshot.metrics)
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
        samples: tracker.sample(durationMs),
        errorsByCharacter: tracker.getErrorsByCharacter(),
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
            metrics: tracker.summarize(
              durationMs - remainingMs,
              snapshot.metrics,
            ),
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
      const lockedPrefix = lockedWordPrefix(snapshot.committed)
      if (!value.startsWith(lockedPrefix)) {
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
      // A combining mark can attach to a space and make it a discarded grapheme.
      if (!input.join('').startsWith(lockedPrefix)) {
        if (snapshot.preview !== null) publish({ ...snapshot, preview: null })
        return
      }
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
      const sameLengthEdit = beforeEnd === afterEnd
      let corrected = 0
      for (let index = start; index < beforeEnd; index += 1) {
        if (sameLengthEdit && committed[index] === accepted[index]) continue
        const mark = snapshot.marks[index]
        if (mark === 'incorrect' || mark === 'extra') corrected += 1
      }
      let addedCorrect = 0
      const mistakes: string[] = []
      for (let index = start; index < afterEnd; index += 1) {
        if (sameLengthEdit && committed[index] === accepted[index]) continue
        if (marks[index] === 'correct') addedCorrect += 1
        else mistakes.push(accepted[index])
      }
      committed = accepted
      if (deadline === null) {
        deadline = now + durationMs
        scheduleTick(snapshot.id, durationMs)
      }
      const remainingMs = deadline - now
      const elapsed = durationMs - remainingMs
      tracker.record(elapsed, addedCorrect, mistakes, corrected)
      const metrics = tracker.summarize(elapsed, { correct, incorrect, extra })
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
      tracker = createTypingMetrics()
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
