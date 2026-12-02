import { expect, it, vi } from 'vitest'
import type { WordBank } from '../../src/contracts'
import { createSession } from '../../src/core/typing'
import { fakeClock, viFixture } from './fixtures'

const enBank: WordBank = {
  language: 'en',
  entries: ['extraordinary', 'congratulations'],
}

function setup(bank: WordBank = viFixture.bank) {
  const time = fakeClock()
  const session = createSession(
    { mode: 'test', language: bank.language },
    { clock: time.clock, wordBank: bank, random: () => 0.99 },
  )
  const commit = (value: string) => session.dispatch({ type: 'commit', value })
  return { ...time, session, commit }
}

it('scores only sealed groups and finalizes once after a delayed tick', () => {
  const { session, commit, setTime, runTimers } = setup(enBank)
  const finished = vi.fn()
  session.subscribe(() => {
    if (session.getSnapshot().phase === 'finished')
      finished(session.getSnapshot().result)
  })
  const expected = session.getSnapshot().target.slice(0, 250)
  commit('xxxxx')
  setTime(1_000)
  commit(expected)
  expect(session.getSnapshot().committed).toBe(expected)
  session.dispatch({ type: 'focus', focused: false })
  session.dispatch({ type: 'composition', value: expected + 'z' })
  setTime(60_000)
  runTimers()

  const result = session.getSnapshot().result!
  expect(result.elapsedMs).toBe(60_000)
  expect(result.metrics).toMatchObject({
    wpm: 48,
    rawWpm: 48,
    cpm: 240,
    entered: 240,
    correct: 240,
    incorrect: 0,
    extra: 0,
    skipped: 0,
    correctedErrors: 0,
  })
  expect(result.metrics.accuracy).toBe(100)
  expect(result.errorsByCharacter).toEqual({})
  expect(result.samples).toHaveLength(60)
  expect(result.samples.slice(0, 3)).toEqual([
    { elapsedMs: 1_000, wpm: 0, rawWpm: 0, errors: 0 },
    { elapsedMs: 2_000, wpm: 2880, rawWpm: 2880, errors: 0 },
    { elapsedMs: 3_000, wpm: 0, rawWpm: 0, errors: 0 },
  ])
  expect(result.samples.at(-1)).toEqual({
    elapsedMs: 60_000,
    wpm: 0,
    rawWpm: 0,
    errors: 0,
  })
  setTime(90_000)
  runTimers()
  commit(expected + 'z')
  expect(session.getSnapshot().result).toBe(result)
  expect(finished).toHaveBeenCalledExactlyOnceWith(result)
})

it('calculates population consistency from sealed groups, including quiet seconds', () => {
  const { session, commit, setTime, runTimers } = setup({
    language: 'en',
    entries: ['a', 'b'],
  })
  for (let second = 0; second < 30; second += 1) {
    setTime(second * 1_000)
    commit(session.getSnapshot().target.slice(0, second * 2 + 2))
  }
  setTime(60_000)
  runTimers()
  const { samples, metrics } = session.getSnapshot().result!
  expect(samples.map((sample) => sample.rawWpm)).toEqual([
    ...Array<number>(30).fill(24),
    ...Array<number>(30).fill(0),
  ])
  expect(metrics.consistency).toBe(0)
  expect(metrics.entered).toBe(60)

  session.reset()
  const text = session.getSnapshot().target
  commit(text.slice(0, 2))
  setTime(62_000)
  commit(text.slice(0, 4))
  setTime(120_000)
  commit(text.slice(0, 6))
  const resetResult = session.getSnapshot().result!
  expect(
    resetResult.samples.slice(0, 4).map((sample) => sample.rawWpm),
  ).toEqual([24, 0, 24, 0])
  expect(resetResult.metrics).toMatchObject({ entered: 4, consistency: 0 })
})

it('scores NFC commits once, excludes IME previews and preserves locked mistakes', () => {
  const { session, commit, setTime, runTimers } = setup()
  for (const value of ['a', 'as', 'a\u0301']) {
    session.dispatch({ type: 'composition', value })
  }
  commit('a\u0301')
  commit('á')
  setTime(999)
  commit('áx ')
  const locked = session.getSnapshot()
  commit('á ')
  expect(session.getSnapshot()).toBe(locked)
  setTime(2_000)
  commit('áx z')
  commit('áx ')
  commit('áx ba ')
  setTime(60_000)
  runTimers()
  expect(session.getSnapshot().result).toMatchObject({
    metrics: {
      entered: 6,
      correct: 5,
      incorrect: 0,
      extra: 1,
      correctedErrors: 0,
    },
    errorsByCharacter: { x: 1 },
  })
  expect(session.getSnapshot().result?.samples.slice(0, 3)).toEqual([
    { elapsedMs: 1_000, wpm: 24, rawWpm: 36, errors: 1 },
    { elapsedMs: 2_000, wpm: 0, rawWpm: 0, errors: 0 },
    { elapsedMs: 3_000, wpm: 36, rawWpm: 36, errors: 0 },
  ])
})

it('ignores a multi-vowel replacement until the group is sealed', () => {
  const { session: editing, commit: type } = setup({
    language: 'vi',
    entries: ['công nghệ', 'bờnờ'],
  })
  type('bono')
  type('bờnờ')
  expect(editing.getSnapshot().metrics.entered).toBe(0)
  type('bờnờ ')
  expect(editing.getSnapshot().metrics).toMatchObject({
    correct: 5,
    entered: 5,
    incorrect: 0,
    correctedErrors: 0,
  })
})

it('keeps a locked space when an isolated tone follows it', () => {
  const { session, commit } = setup()
  commit('x ')
  const locked = session.getSnapshot()
  commit('x \u0301')
  expect(session.getSnapshot()).toBe(locked)
  commit('á ')
  expect(session.getSnapshot()).toBe(locked)
})
