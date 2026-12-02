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
import { compareText, graphemes, lockedWordPrefix } from './text'

const durationMs = 60_000
const tickMs = 250
const upcomingTestWords = 60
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
      target: lesson.stages.join(' ') + ' ',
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
  const isTimed = content.mode === 'test'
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
      fillBuffer(upcomingTestWords)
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
      remainingMs: isTimed ? durationMs : null,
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
      remainingMs: isTimed ? 0 : null,
      result: {
        id: next.id,
        config: sessionConfig,
        language,
        endedAt: new Date(endedAt).toISOString(),
        elapsedMs,
        metrics: next.metrics,
        samples: tracker.sample(elapsedMs, !isTimed),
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
      const { accepted, marks, word, position, skipped } = compareText(
        input,
        words,
        isTimed ? () => append(nextEntry()) : undefined,
      )
      const caret = marks.length
      const nextValue = accepted.join('')
      if (nextValue === snapshot.committed) {
        if (snapshot.preview !== null) publish({ ...snapshot, preview: null })
        return
      }

      if (isTimed) fillBuffer(word + upcomingTestWords)
      const pending =
        Math.max(0, words[word].length - position) +
        words
          .slice(word + 1)
          .reduce((length, next) => length + 1 + next.length, 0)
      for (let index = 0; index < pending; index += 1) marks.push('pending')

      if (startedAt === null) {
        startedAt = now
        if (isTimed) {
          deadline = now + durationMs
          scheduleTick(snapshot.id, durationMs)
        }
      }
      const remainingMs = deadline === null ? null : deadline - now
      const elapsed = now - startedAt
      // A group only contributes to the score once its Space is accepted.
      const start = committed.lastIndexOf(' ') + 1
      const end = accepted.lastIndexOf(' ') + 1
      const previouslySkipped = snapshot.metrics.skipped
      const newMarks = marks.slice(
        start + previouslySkipped,
        end + skipped.length,
      )
      const mistakes: string[] = []
      let inputIndex = start
      let addedCorrect = 0
      const counts = {
        correct: snapshot.metrics.correct,
        incorrect: snapshot.metrics.incorrect,
        extra: snapshot.metrics.extra,
      }
      for (const mark of newMarks) {
        if (mark === 'skipped') continue
        const character = accepted[inputIndex++]
        if (mark === 'correct') {
          addedCorrect += 1
        } else if (mark === 'incorrect' || mark === 'extra') {
          counts[mark] += 1
          mistakes.push(character)
        }
      }
      counts.correct += addedCorrect
      tracker.record(
        elapsed,
        addedCorrect,
        mistakes,
        0,
        skipped.slice(previouslySkipped),
      )
      committed = accepted
      const completed = !isTimed && pending === 0
      const metrics = tracker.summarize(elapsed, counts, completed)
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
      if (completed) {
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
