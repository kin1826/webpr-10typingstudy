import { expect, it, vi } from 'vitest'
import type {} from 'vitest/jsdom'
import type { LessonChapter, TypingResult } from '../../src/contracts'
import { indexLessons } from '../../src/core/lessons'
import { createStudySession } from '../../src/core/typing'
import { createTypePX } from '../../src/services/createTypePX'
import { bindTypingInput } from '../../src/services/input'
import { progressKey } from '../../src/services/progress'
import { fakeClock } from './fixtures'

function studyService() {
  const time = fakeClock()
  const persisted = jsdom.window.localStorage
  persisted.removeItem(progressKey)
  const options = { clock: time.clock, storage: persisted }
  return {
    ...time,
    service: createTypePX(options),
    persisted,
    reload: () => createTypePX(options),
  }
}

it('preserves the three pilot lessons and maps the ANSI QWERTY practice keys', () => {
  const { service } = studyService()
  const [chapter] = service.getLessons()
  expect(chapter.id).toBe('home')
  expect(chapter.lessons.map(({ id }) => id)).toEqual([
    'home-fj',
    'home-alternate',
    'home-space',
  ])
  const keyboard = service.getKeyboard()
  const keys = new Map(keyboard.map((key) => [key.code, key]))
  expect(keys.size).toBe(54)
  expect(keys.get('KeyF')).toMatchObject({
    label: 'f',
    shifted: 'F',
    hand: 'left',
    finger: 'index',
  })
  expect(keys.get('KeyJ')).toMatchObject({
    label: 'j',
    shifted: 'J',
    hand: 'right',
    finger: 'index',
  })
  expect(keys.get('Space')).toMatchObject({ hand: 'either', finger: 'thumb' })
  expect(keys.get('ShiftRight')).toMatchObject({
    hand: 'right',
    finger: 'pinky',
  })
  expect(keys.get('ShiftLeft')).toMatchObject({ hand: 'left', finger: 'pinky' })
  expect(keys.get('Digit6')).toMatchObject({
    label: '6',
    shifted: '^',
    hand: 'right',
    finger: 'index',
  })
  expect(keys.get('Semicolon')).toMatchObject({
    label: ';',
    shifted: ':',
    hand: 'right',
    finger: 'pinky',
  })
  expect(keys.get('Backslash')).toMatchObject({ label: '\\', shifted: '|' })
  for (const lesson of chapter.lessons) {
    const session = service.createSession({
      mode: 'study',
      lessonId: lesson.id,
    })
    expect(session.getSnapshot().target).toBe(lesson.stages.join(' ') + ' ')
    expect(lesson.keys.every((code) => keys.has(code))).toBe(true)
    const labels = lesson.keys.map((code) => keys.get(code)!.label)
    expect(
      [...session.getSnapshot().target].every(
        (letter) => letter === ' ' || labels.includes(letter),
      ),
    ).toBe(true)
    session.dispose()
  }
})

it('validates lesson references and canonical stages', () => {
  const { service } = studyService()
  const [chapter] = service.getLessons()
  const [lesson] = chapter.lessons
  const keyboard = service.getKeyboard()
  const replace = (patch: Partial<typeof lesson>): LessonChapter[] => [
    { ...chapter, lessons: [{ ...lesson, ...patch }] },
  ]
  expect(() =>
    indexLessons(replace({ chapterId: 'unknown' }), keyboard),
  ).toThrow('Invalid lesson ID or chapter')
  expect(() =>
    indexLessons(replace({ keys: ['MissingKey'] }), keyboard),
  ).toThrow('Invalid lesson keys')
  expect(() => indexLessons(replace({ stages: ['f  j'] }), keyboard)).toThrow(
    'Invalid lesson stages',
  )
  expect(() =>
    indexLessons(replace({ stages: ['a\u0301'] }), keyboard),
  ).toThrow('Invalid lesson stages')
  expect(() =>
    indexLessons([{ ...chapter, lessons: [lesson, lesson] }], keyboard),
  ).toThrow('Invalid lesson ID or chapter')
  expect(() => indexLessons([chapter], [...keyboard, keyboard[0]])).toThrow(
    'Duplicate keyboard code',
  )
})

it('shares the textarea adapter and metrics, keeps a finite target and finishes after the last Space', () => {
  const { service, setTime, scheduled, runTimers } = studyService()
  const session = service.createSession({ mode: 'study', lessonId: 'home-fj' })
  const initial = session.getSnapshot()
  expect(initial).toMatchObject({
    phase: 'ready',
    remainingMs: null,
    caret: 0,
    result: null,
  })
  const input = document.createElement('textarea')
  const unbind = bindTypingInput(input, session)
  const finished = vi.fn()
  const unsubscribe = session.subscribe(() => {
    if (session.getSnapshot().phase === 'finished')
      finished(session.getSnapshot().result)
  })
  function type(value: string) {
    input.value = value
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
  }

  type(' ')
  expect(session.getSnapshot()).toBe(initial)
  setTime(100)
  type('ffff ')
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    remainingMs: null,
    target: initial.target,
    committed: 'ffff ',
    caret: 5,
  })
  expect(scheduled.size).toBe(0)
  type('ffff')
  expect(input.value).toBe('ffff ')
  setTime(120_100)
  runTimers()
  expect(session.getSnapshot().phase).toBe('running')
  session.dispatch({ type: 'composition', value: initial.target })
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    committed: 'ffff ',
    preview: initial.target,
  })
  const withoutSpace = initial.target.slice(0, -2) + 'x'
  type(withoutSpace)
  expect(session.getSnapshot().phase).toBe('running')
  const committed = withoutSpace + ' '
  type(committed + 'more')
  expect(input.value).toBe(committed)
  const done = session.getSnapshot()
  expect(done).toMatchObject({
    phase: 'finished',
    remainingMs: null,
    preview: null,
    target: initial.target,
    committed,
    caret: initial.target.length,
    result: {
      id: initial.id,
      language: 'en',
      elapsedMs: 120_000,
      config: { mode: 'study', lessonId: 'home-fj' },
      metrics: {
        correct: 499,
        incorrect: 1,
        entered: 500,
        extra: 0,
        wpm: 49.9,
      },
      errorsByCharacter: { x: 1 },
    },
  })
  expect(done.result?.samples.at(-1)).toMatchObject({
    elapsedMs: 120_000,
    errors: 1,
  })
  expect(done.marks.includes('pending')).toBe(false)
  expect(finished).toHaveBeenCalledExactlyOnceWith(done.result)
  type(initial.target)
  expect(session.getSnapshot()).toBe(done)
  unsubscribe()
  unbind()
  session.reset()
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    remainingMs: null,
    target: initial.target,
    committed: '',
    result: null,
  })
  expect(session.getSnapshot().id).not.toBe(initial.id)
  session.dispose()
})

it('persists opening any lesson, records exact 95% once and retains the best on retry and reload', () => {
  const { service, reload, setTime } = studyService()
  service.updateSettings({ language: 'vi' })
  const later = service.createSession({ mode: 'study', lessonId: 'home-space' })
  expect(reload().getProgress()).toEqual([
    {
      lessonId: 'home-space',
      attempts: 0,
      bestAccuracy: 0,
      status: 'in-progress',
    },
  ])
  later.dispose()
  const session = service.createSession({ mode: 'study', lessonId: 'home-fj' })
  const target = session.getSnapshot().target
  const commit = (value: string) => session.dispatch({ type: 'commit', value })
  commit(target.replace(/f/gu, 'x'))
  const below = session.getSnapshot().result!
  expect(below.metrics.accuracy).toBeLessThan(95)
  service.saveProgress(below)
  expect(
    service.getProgress().find(({ lessonId }) => lessonId === 'home-fj'),
  ).toMatchObject({
    attempts: 1,
    status: 'in-progress',
  })

  session.reset()
  setTime(500)
  let mistakesLeft = target.length / 20
  commit(
    target.replace(/\S/gu, (character) =>
      mistakesLeft-- > 0 ? 'x' : character,
    ),
  )
  const passed = session.getSnapshot().result!
  expect(passed.language).toBe('en')
  expect(passed.metrics.accuracy).toBe(95)
  service.saveProgress(passed)
  const reloaded = reload()
  reloaded.saveProgress(passed)
  session.reset()
  commit(target.replace(/f/gu, 'x'))
  service.saveProgress(session.getSnapshot().result!)
  expect(reload().getProgress()).toEqual([
    {
      lessonId: 'home-space',
      attempts: 0,
      bestAccuracy: 0,
      status: 'in-progress',
    },
    { lessonId: 'home-fj', attempts: 3, bestAccuracy: 95, status: 'completed' },
  ])
  expect(reload().getHistory('en')).toEqual([])
  session.dispose()
})

it('retains valid progress and future lesson rows while rejecting unusable attempts', () => {
  const { persisted, reload } = studyService()
  persisted.setItem(
    progressKey,
    JSON.stringify({
      schemaVersion: 1,
      data: [
        {
          lessonId: 'future-chapter-lesson',
          attempts: [{ id: 'future-id', accuracy: 99 }],
        },
        {
          lessonId: 'home-fj',
          attempts: [
            { id: 'valid', accuracy: 96 },
            { id: 'bad', accuracy: 101 },
            { id: 'valid', accuracy: 100 },
          ],
        },
      ],
    }),
  )
  const service = reload()
  expect(service.getProgress()).toEqual([
    { lessonId: 'home-fj', attempts: 1, bestAccuracy: 96, status: 'completed' },
  ])
  expect(service.getStorageIssue()).toBe('invalid')
  service.createSession({ mode: 'study', lessonId: 'home-space' }).dispose()
  expect(JSON.parse(persisted.getItem(progressKey)!).data[0]).toMatchObject({
    lessonId: 'future-chapter-lesson',
  })
  expect(() =>
    service.createSession({ mode: 'study', lessonId: 'missing' }),
  ).toThrow('Unknown lesson: missing')
})

it('keeps progress available in RAM and leaves a newer version intact', () => {
  const { persisted, reload } = studyService()
  const future = '{"schemaVersion":2,"data":{}}'
  persisted.setItem(progressKey, future)
  const service = reload()
  const session = service.createSession({
    mode: 'study',
    lessonId: 'home-space',
  })
  session.dispatch({ type: 'commit', value: session.getSnapshot().target })
  const result = session.getSnapshot().result as TypingResult
  service.saveProgress(result)
  service.saveProgress(result)
  expect(service.getProgress()).toEqual([
    {
      lessonId: 'home-space',
      attempts: 1,
      bestAccuracy: 100,
      status: 'completed',
    },
  ])
  expect(service.getStorageIssue()).toBe('unsupported-version')
  expect(persisted.getItem(progressKey)).toBe(future)
  session.dispose()
})

it('includes the final partial window in a short Study result', () => {
  const { service, setTime } = studyService()
  const session = service.createSession({ mode: 'study', lessonId: 'home-fj' })
  const { target } = session.getSnapshot()
  session.dispatch({ type: 'commit', value: 'f' })
  setTime(500)
  session.dispatch({ type: 'commit', value: target })
  expect(session.getSnapshot().result?.samples).toEqual([
    { elapsedMs: 500, wpm: 12000, rawWpm: 12000, errors: 0 },
  ])
  session.dispose()
})

it('scores only the Vietnamese text sealed by Space', () => {
  const { clock, setTime } = fakeClock()
  const session = createStudySession(
    {
      id: 'study-sealed-score',
      chapterId: 'home',
      title: 'Thuyền',
      instruction: 'Nhấn Space để chốt cụm.',
      language: 'vi',
      keys: ['Space'],
      stages: ['thuyền thuyền'],
    },
    clock,
  )
  const commit = (value: string) => session.dispatch({ type: 'commit', value })

  commit('thuỳn')
  expect(session.getSnapshot().marks).toContain('incorrect')
  expect(session.getSnapshot().metrics).toMatchObject({
    entered: 0,
    incorrect: 0,
    skipped: 0,
  })
  setTime(1_000)
  commit('thuyền ')
  expect(session.getSnapshot().metrics).toMatchObject({
    entered: 7,
    accuracy: 100,
    incorrect: 0,
    skipped: 0,
    correctedErrors: 0,
  })

  commit('thuyền thuỳn')
  expect(session.getSnapshot().metrics.accuracy).toBe(100)
  expect(session.getSnapshot().result).toBeNull()
  setTime(2_000)
  commit('thuyền thuỳn ')
  expect(session.getSnapshot().result).toMatchObject({
    metrics: {
      entered: 13,
      correct: 11,
      incorrect: 2,
      skipped: 1,
      accuracy: (100 * 11) / 14,
    },
    errorsByCharacter: { ỳ: 1, n: 2 },
  })
  expect(
    session
      .getSnapshot()
      .result?.samples.reduce((total, sample) => total + sample.errors, 0),
  ).toBe(3)
  session.dispose()
})
