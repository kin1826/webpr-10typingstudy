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

it('matches the 255-entry contract fixture and finalizes once after a delayed tick', () => {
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
    wpm: 50,
    rawWpm: 51,
    cpm: 250,
    entered: 255,
    correct: 250,
    incorrect: 0,
    extra: 0,
    skipped: 0,
    correctedErrors: 5,
  })
  expect(result.metrics.accuracy).toBeCloseTo((100 * 250) / 255, 10)
  expect(result.errorsByCharacter).toEqual({ x: 5 })
  expect(result.samples).toHaveLength(60)
  expect(result.samples.slice(0, 3)).toEqual([
    { elapsedMs: 1_000, wpm: 0, rawWpm: 60, errors: 5 },
    { elapsedMs: 2_000, wpm: 3000, rawWpm: 3000, errors: 0 },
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

it('calculates population consistency including quiet seconds and edits just before expiry', () => {
  const { session, commit, setTime } = setup(enBank)
  const target = session.getSnapshot().target
  let offset = 0
  for (let second = 0; second < 60; second += 1) {
    setTime(second === 59 ? 60_998 : second * 1_000 + 999)
    offset += second < 30 ? 2 : 1
    commit(target.slice(0, offset))
  }
  setTime(60_999)
  commit(target.slice(0, offset + 1))
  const { samples, metrics } = session.getSnapshot().result!
  expect(samples.map((sample) => sample.rawWpm)).toEqual([
    ...Array<number>(30).fill(24),
    ...Array<number>(30).fill(12),
  ])
  expect(metrics.consistency).toBeCloseTo(100 * (1 - 0.5 / 1.5), 10)
  expect(metrics.entered).toBe(90)

  session.reset()
  const text = session.getSnapshot().target
  commit(text.slice(0, 1))
  setTime(62_999)
  commit(text.slice(0, 2))
  setTime(120_999)
  commit(text.slice(0, 3))
  const resetResult = session.getSnapshot().result!
  expect(
    resetResult.samples.slice(0, 4).map((sample) => sample.rawWpm),
  ).toEqual([12, 0, 12, 0])
  expect(resetResult.metrics).toMatchObject({ entered: 2, consistency: 0 })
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
  commit('áx ba')
  setTime(60_000)
  runTimers()
  expect(session.getSnapshot().result).toMatchObject({
    metrics: {
      entered: 6,
      correct: 4,
      incorrect: 0,
      extra: 1,
      correctedErrors: 1,
    },
    errorsByCharacter: { x: 1, z: 1 },
  })
  expect(session.getSnapshot().result?.samples.slice(0, 3)).toEqual([
    { elapsedMs: 1_000, wpm: 24, rawWpm: 36, errors: 1 },
    { elapsedMs: 2_000, wpm: 0, rawWpm: 0, errors: 0 },
    { elapsedMs: 3_000, wpm: 24, rawWpm: 36, errors: 1 },
  ])
})

it('counts only the changed graphemes inside a multi-vowel replacement', () => {
  const { session: editing, commit: type } = setup({
    language: 'vi',
    entries: ['công nghệ', 'bờnờ'],
  })
  type('bono')
  type('bờnờ')
  expect(editing.getSnapshot().metrics).toMatchObject({
    correct: 4,
    entered: 6,
    incorrect: 0,
    correctedErrors: 2,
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
