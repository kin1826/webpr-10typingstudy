import { describe, expect, it, vi } from 'vitest'
import { createSession } from '../../src/core/typing'
import { createWordStream, wordBanks } from '../../src/data/wordbanks'
import { enFixture, fakeClock, viFixture } from './fixtures'

function setup() {
  const time = fakeClock()
  const session = createSession(
    { mode: 'test', language: 'vi' },
    {
      clock: time.clock,
      random: viFixture.random,
      wordBank: viFixture.bank,
    },
  )
  return {
    ...time,
    session,
    commit: (value: string) => session.dispatch({ type: 'commit', value }),
  }
}

describe('C01 session', () => {
  it('starts only for accepted input, keeps preview out of scoring and normalizes NFC/NFD', () => {
    const { session, scheduled, setTime, commit } = setup()
    const ready = session.getSnapshot()
    const listener = vi.fn()
    const unsubscribe = session.subscribe(listener)
    expect(ready.target.startsWith(viFixture.prefix)).toBe(true)
    expect(ready).toMatchObject({ phase: 'ready', remainingMs: 60_000 })
    commit('  \n')
    expect(session.getSnapshot()).toBe(ready)
    session.dispatch({ type: 'composition', value: 'a' })
    session.dispatch({ type: 'composition', value: 'a\u0301' })
    expect(session.getSnapshot()).toMatchObject({
      phase: 'ready',
      preview: 'á',
      metrics: ready.metrics,
    })
    expect(scheduled.size).toBe(0)
    setTime(100)
    commit('a\u0301')
    const running = session.getSnapshot()
    expect(running).toMatchObject({
      phase: 'running',
      committed: 'á',
      preview: null,
      caret: 1,
      remainingMs: 60_000,
      metrics: {
        entered: 0,
        correct: 0,
        incorrect: 0,
        correctedErrors: 0,
        accuracy: 0,
      },
    })
    commit('á')
    expect(session.getSnapshot()).toBe(running)
    expect(listener).toHaveBeenCalledTimes(3)
    unsubscribe()
    commit('á ')
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('keeps the deadline through blur, rejects a commit at 60s and finishes once', () => {
    const { session, setTime, scheduled, runTimers, commit } = setup()
    commit('á')
    session.dispatch({ type: 'focus', focused: false })
    setTime(59_999)
    runTimers()
    expect(session.getSnapshot().remainingMs).toBe(1)
    commit('á ')
    session.dispatch({ type: 'composition', value: 'á b' })
    setTime(60_000)
    commit('á ba')
    const done = session.getSnapshot()
    expect(done).toMatchObject({
      phase: 'finished',
      committed: 'á ',
      preview: null,
      remainingMs: 0,
      result: {
        elapsedMs: 60_000,
        endedAt: '2026-01-01T00:01:00.000Z',
        errorsByCharacter: {},
      },
    })
    expect(scheduled.size).toBe(0)
    commit('á ba')
    expect(session.getSnapshot()).toBe(done)
    session.dispatch({ type: 'focus', focused: true })
    expect(session.getSnapshot().result).toBe(done.result)
  })

  it('expires on refocus after a long delay without a running callback', () => {
    const { session, setTime, commit } = setup()
    commit('á')
    setTime(90_000)
    session.dispatch({ type: 'focus', focused: true })
    expect(session.getSnapshot()).toMatchObject({
      phase: 'finished',
      focused: true,
      result: { endedAt: '2026-01-01T00:01:00.000Z' },
    })
  })

  it('resets content and ignores callbacks retained from older sessions and disposal', () => {
    const { session, setTime, scheduled, commit } = setup()
    commit('á')
    const running = session.getSnapshot()
    const [oldTick] = scheduled.keys()
    session.reset()
    const ready = session.getSnapshot()
    expect(ready.id).not.toBe(running.id)
    expect(ready.target).not.toBe(running.target)
    expect(ready).toMatchObject({
      phase: 'ready',
      committed: '',
      remainingMs: 60_000,
    })
    commit('tr')
    const current = session.getSnapshot()
    const [currentTick] = scheduled.keys()
    setTime(60_000)
    oldTick()
    expect(session.getSnapshot()).toBe(current)
    expect(scheduled.size).toBe(1)
    session.dispose()
    currentTick()
    commit('trường')
    session.reset()
    expect(session.getSnapshot()).toBe(current)
    expect(scheduled.size).toBe(0)
  })

  it('keeps positional marks for spaces, errors, extra glyphs and backspace', () => {
    const { session, commit } = setup()
    commit('  ax  b a')
    expect(session.getSnapshot()).toMatchObject({
      committed: 'ax b a',
      caret: 7,
      metrics: { correct: 3, incorrect: 1, extra: 1, skipped: 1, entered: 5 },
    })
    expect(session.getSnapshot().marks.slice(0, 6)).toEqual([
      'incorrect',
      'extra',
      'correct',
      'correct',
      'skipped',
      'correct',
    ])
    const locked = session.getSnapshot()
    commit('á ba')
    expect(session.getSnapshot()).toBe(locked)
    commit('ax b ')
    commit('ax b')
    expect(session.getSnapshot().committed).toBe('ax b ')
    session.dispatch({ type: 'composition', value: 'á ' })
    expect(session.getSnapshot().preview).toBeNull()
    commit('ax b trú')
    expect(session.getSnapshot().metrics).toMatchObject({
      incorrect: 1,
      extra: 1,
      correctedErrors: 0,
    })
  })

  it('appends a stable target even when a commit crosses the old end', () => {
    const time = fakeClock()
    const session = createSession(
      { mode: 'test', language: 'en' },
      {
        clock: time.clock,
        random: enFixture.random,
        wordBank: enFixture.bank,
      },
    )
    const { target } = session.getSnapshot()
    expect(target.startsWith(enFixture.prefix)).toBe(true)
    session.dispatch({ type: 'commit', value: target + ' ' })
    const next = session.getSnapshot()
    expect(next.target.startsWith(target + ' ')).toBe(true)
    expect(next.committed).toBe(target + ' ')
    expect(next.metrics.correct).toBe(next.caret)
    expect(
      next.target.split(' ').length - next.committed.trim().split(' ').length,
    ).toBeGreaterThanOrEqual(60)
  })
})

describe('C01 word banks', () => {
  it.each(Object.values(wordBanks))(
    'uses every $language entry per shuffle without a boundary repeat',
    (bank) => {
      const next = createWordStream(bank, () => 0)
      const draw = () =>
        Array.from({ length: bank.entries.length }, () => next())
      const first = draw()
      const second = draw()
      expect(new Set(first)).toEqual(new Set(bank.entries))
      expect(new Set(second)).toEqual(new Set(bank.entries))
      expect(first.at(-1)).not.toBe(second[0])
    },
  )
})
