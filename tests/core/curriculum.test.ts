import { expect, it } from 'vitest'
import type {} from 'vitest/jsdom'
import { indexLessons } from '../../src/core/lessons'
import { graphemes } from '../../src/core/typing/text'
import { createTypePX } from '../../src/services/createTypePX'
import { bindTypingInput } from '../../src/services/input'
import { progressKey } from '../../src/services/progress'

it('validates all 14 groups and completes every lesson through the shared Study controller', () => {
  const service = createTypePX({ storage: null })
  const chapters = service.getLessons()
  const keyboard = service.getKeyboard()
  const catalog = indexLessons(chapters, keyboard)
  expect(chapters.map((chapter) => chapter.id)).toEqual([
    'home',
    'home-row',
    'top-row',
    'home-top',
    'bottom-row',
    'home-bottom',
    'top-bottom',
    'three-rows',
    'number-row',
    'shift-symbols',
    'english-words',
    'vietnamese-accents',
    'sentences',
    'review',
  ])
  expect(catalog.size).toBe(34)
  const typingKeys = new Set(
    keyboard.flatMap(({ label, shifted }) => [label, shifted]),
  )

  for (const chapter of chapters) {
    expect(chapter.lessons.length, chapter.id).toBeGreaterThanOrEqual(2)
    for (const lesson of chapter.lessons) {
      const session = service.createSession({
        mode: 'study',
        lessonId: lesson.id,
      })
      const { target } = session.getSnapshot()
      expect(target, lesson.id).toBe(lesson.stages.join(' ') + ' ')
      expect(target.trim().split(' '), lesson.id).toHaveLength(100)
      expect(lesson.title.trim(), lesson.id).not.toBe('')
      expect(lesson.instruction.trim(), lesson.id).not.toBe('')
      expect(target, lesson.id).toBe(target.normalize('NFC'))
      expect(target, lesson.id).not.toMatch(/[\p{C}]/u)
      if (chapter.id !== 'home') {
        const lengths = lesson.stages.map((stage) => graphemes(stage).length)
        expect(lengths, lesson.id).toEqual([...lengths].sort((a, b) => a - b))
        expect(lengths.at(-1), lesson.id).toBeGreaterThan(lengths[0])
      }
      const characters = graphemes(target).filter((char) => char !== ' ')
      if (lesson.language === 'vi') {
        expect(target, lesson.id).toMatch(/[^\p{ASCII}]/u)
        expect(target, lesson.id).toMatch(/[.!?] $/u)
        // Base letters and ASCII punctuation have keys. Accented targets are
        // produced by the IME and do not need synthetic KeyboardEvent codes.
        const base = target
          .normalize('NFD')
          .replace(/\p{M}/gu, '')
          .replaceAll('đ', 'd')
          .replaceAll('Đ', 'D')
        for (const char of base) {
          if (char !== ' ')
            expect(typingKeys.has(char), lesson.id + ': ' + char).toBe(true)
        }
      } else {
        for (const char of characters) {
          expect(typingKeys.has(char), lesson.id + ': ' + char).toBe(true)
        }
      }
      for (const [index, stage] of lesson.stages.entries()) {
        session.dispatch({
          type: 'commit',
          value: lesson.stages.slice(0, index + 1).join(' '),
        })
        expect(session.getSnapshot().committed, stage).toBe(
          lesson.stages.slice(0, index + 1).join(' '),
        )
      }
      expect(session.getSnapshot().phase, lesson.id).toBe('running')
      session.dispatch({ type: 'commit', value: target })
      const { result, phase, remainingMs } = session.getSnapshot()
      expect(phase, lesson.id).toBe('finished')
      expect(remainingMs).toBeNull()
      expect(result?.metrics).toMatchObject({
        accuracy: 100,
        correct: graphemes(target).length,
      })
      session.dispose()
    }
  }
})

it('accepts uppercase and shifted symbols as committed text through the adapter', () => {
  const service = createTypePX({ storage: null })
  const session = service.createSession({
    mode: 'study',
    lessonId: 'shift-symbols-punctuation',
  })
  const input = document.createElement('textarea')
  const unbind = bindTypingInput(input, session)
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftRight' }),
  )
  expect(session.getSnapshot().phase).toBe('ready')
  const { target } = session.getSnapshot()
  expect(target).toContain('1!')
  expect(target).toContain('25% Ready?')
  input.value = target
  input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
  expect(session.getSnapshot()).toMatchObject({
    phase: 'finished',
    committed: target,
    result: { metrics: { accuracy: 100 } },
  })
  unbind()
  session.dispose()
})

it('commits Vietnamese NFC from composition and leaves room for the last tone before punctuation', () => {
  const service = createTypePX({ storage: null })
  const session = service.createSession({
    mode: 'study',
    lessonId: 'vietnamese-combined',
  })
  const input = document.createElement('textarea')
  const unbind = bindTypingInput(input, session)
  const { target } = session.getSnapshot()
  function type(value: string, isComposing = false) {
    input.value = value
    input.dispatchEvent(
      new InputEvent('input', {
        inputType: isComposing ? 'insertCompositionText' : 'insertText',
        isComposing,
      }),
    )
  }
  input.dispatchEvent(new CompositionEvent('compositionstart'))
  type('quyen', true)
  type('quyển'.normalize('NFD'), true)
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    preview: 'quyển',
    metrics: { entered: 0 },
  })
  input.dispatchEvent(new CompositionEvent('compositionend', { data: 'quyển' }))
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    committed: 'quyển',
    metrics: { correct: 0 },
  })

  type(target.trimEnd().slice(0, -1).replace(/cửa$/u, 'cua'))
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    result: null,
  })
  type(target.trimEnd().normalize('NFD'))
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    result: null,
  })
  type(target)
  expect(session.getSnapshot()).toMatchObject({
    phase: 'finished',
    committed: target,
    result: { language: 'vi', metrics: { incorrect: 0 } },
  })
  unbind()
  session.dispose()
})

it('reads legacy pilot progress and merges it with a new lesson across reload', () => {
  const storage = jsdom.window.localStorage
  const previous = [
    { lessonId: 'home-fj', attempts: [{ id: 'previous-fj', accuracy: 97 }] },
    {
      lessonId: 'home-alternate',
      attempts: [{ id: 'previous-alternate', accuracy: 90 }],
    },
    { lessonId: 'home-space', attempts: [] },
  ]
  storage.setItem(
    progressKey,
    JSON.stringify({ schemaVersion: 1, data: previous }),
  )
  try {
    const service = createTypePX({ storage })
    const oldProgress = service.getProgress()
    expect(oldProgress).toEqual([
      {
        lessonId: 'home-fj',
        attempts: 1,
        bestAccuracy: 97,
        status: 'completed',
      },
      {
        lessonId: 'home-alternate',
        attempts: 1,
        bestAccuracy: 90,
        status: 'in-progress',
      },
      {
        lessonId: 'home-space',
        attempts: 0,
        bestAccuracy: 0,
        status: 'in-progress',
      },
    ])
    const session = service.createSession({
      mode: 'study',
      lessonId: 'review-vietnamese',
    })
    session.dispatch({ type: 'commit', value: session.getSnapshot().target })
    service.saveProgress(session.getSnapshot().result!)
    session.dispose()
    expect(createTypePX({ storage }).getProgress()).toEqual([
      ...oldProgress,
      {
        lessonId: 'review-vietnamese',
        attempts: 1,
        bestAccuracy: 100,
        status: 'completed',
      },
    ])
  } finally {
    storage.removeItem(progressKey)
  }
})
