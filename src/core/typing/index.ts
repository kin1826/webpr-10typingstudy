import type {
  Language,
  Lesson,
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
type SessionContent =
  | { mode: 'test'; bank: WordBank; random: () => number }
  | { mode: 'study'; target: string }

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
  const bank = options.wordBank ?? wordBanks[language]
  if (bank.language !== language)
    throw new Error('Word bank language must match the session')
  return createController(config, language, options.clock ?? browserClock, {
    mode: 'test',
    bank,
    random: options.random ?? Math.random,
  })
}

export function createStudySession(
  lesson: Lesson,
  clock: SessionClock = browserClock,
): SessionController {
  return createController(
    { mode: 'study', lessonId: lesson.id },
    lesson.language,
    clock,
    {
      mode: 'study',
      target: lesson.stages.join(' '),
    },
  )
}

function createController(
  config: SessionConfig,
  language: Language,
  clock: SessionClock,
  content: SessionContent,
): SessionController {
  const sessionConfig = { ...config }
  const listeners = new Set<() => void>()
  let snapshot: TypingSession
  let startedAt: number | null = null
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
    words = []
    if (content.mode === 'test') {
      nextEntry = createWordStream(content.bank, content.random)
      const first = nextEntry()
      // A deterministic shuffle can start with the same entry after reset.
      firstEntry = first === firstEntry ? nextEntry() : first
      append(firstEntry)
      fillBuffer(bufferWords)
    } else {
      append(content.target)
    }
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
      remainingMs: content.mode === 'test' ? durationMs : null,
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

  function finish(next: TypingSession, elapsedMs: number, endedAt: number) {
    cancelTick?.()
    cancelTick = undefined
    deadline = null
    publish({
      ...next,
      phase: 'finished',
      preview: null,
      remainingMs: content.mode === 'test' ? 0 : null,
      result: {
        id: next.id,
        config: sessionConfig,
        language,
        endedAt: new Date(endedAt).toISOString(),
        elapsedMs,
        metrics: next.metrics,
        samples: tracker.sample(elapsedMs, content.mode === 'study'),
        errorsByCharacter: tracker.getErrorsByCharacter(),
      },
    })
  }

  function expire(now: number, focused = snapshot.focused): boolean {
    if (deadline === null || now < deadline) return false
    finish(
      {
        ...snapshot,
        focused,
        metrics: tracker.summarize(durationMs, snapshot.metrics),
      },
      durationMs,
      clock.wallNow() - (now - deadline),
    )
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
        compareText(
          input,
          words,
          content.mode === 'test' ? () => append(nextEntry()) : undefined,
        )
      const caret = accepted.length
      const nextValue = accepted.join('')
      if (nextValue === snapshot.committed) {
        if (snapshot.preview !== null) publish({ ...snapshot, preview: null })
        return
      }

      if (content.mode === 'test') fillBuffer(word + bufferWords)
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
      if (startedAt === null) {
        startedAt = now
        if (content.mode === 'test') {
          deadline = now + durationMs
          scheduleTick(snapshot.id, durationMs)
        }
      }
      const remainingMs = deadline === null ? null : deadline - now
      const elapsed = now - startedAt
      tracker.record(elapsed, addedCorrect, mistakes, corrected)
      const lessonFinished = content.mode === 'study' && pending === 0
      const metrics = tracker.summarize(
        elapsed,
        { correct, incorrect, extra },
        lessonFinished,
      )
      const next: TypingSession = {
        ...snapshot,
        phase: 'running',
        preview: null,
        committed: nextValue,
        caret,
        target: words.length !== oldWordCount ? targetText() : snapshot.target,
        marks,
        remainingMs,
        metrics,
      }
      if (lessonFinished) {
        finish(next, elapsed, clock.wallNow())
      } else {
        publish(next)
      }
    },
    reset() {
      if (disposed) return
      cancelTick?.()
      cancelTick = undefined
      deadline = null
      startedAt = null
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
