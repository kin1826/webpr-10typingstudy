import type { WordBank } from '../../src/contracts'
import type { SessionClock } from '../../src/core/typing'

export const viFixture = {
  bank: {
    language: 'vi',
    entries: ['đường phố', 'trường Nguyễn', 'á ba'],
  } satisfies WordBank,
  random: () => 0.99,
  prefix: 'á ba trường Nguyễn đường phố',
}

export const enFixture = {
  bank: {
    language: 'en',
    entries: ['green field', 'cat dog'],
  } satisfies WordBank,
  random: () => 0.99,
  prefix: 'cat dog green field',
}

export function fakeClock() {
  let now = 0
  const scheduled = new Map<() => void, number>()
  const clock: SessionClock = {
    now: () => now,
    wallNow: () => Date.UTC(2026, 0, 1) + now,
    schedule(callback, delay) {
      scheduled.set(callback, now + delay)
      return () => {
        scheduled.delete(callback)
      }
    },
  }
  return {
    clock,
    scheduled,
    setTime(value: number) {
      now = value
    },
    runTimers() {
      for (const [callback, time] of [...scheduled]) {
        if (time > now) continue
        scheduled.delete(callback)
        callback()
      }
    },
  }
}
