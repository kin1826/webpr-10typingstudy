import { afterEach, expect, it } from 'vitest'
import type { Language } from '../../src/contracts'
import { createSession } from '../../src/core/typing'
import { bindTypingInput } from '../../src/services/input'
import { enFixture, fakeClock, viFixture } from './fixtures'

function setup(language: Language = 'vi') {
  const time = fakeClock()
  const fixture = language === 'vi' ? viFixture : enFixture
  const session = createSession(
    { mode: 'test', language },
    {
      clock: time.clock,
      random: fixture.random,
      wordBank: fixture.bank,
    },
  )
  const element = document.createElement('textarea')
  document.body.append(element)
  const cleanup = bindTypingInput(element, session)
  return {
    ...time,
    session,
    element,
    cleanup,
    compose(type: string, data = '') {
      element.dispatchEvent(new CompositionEvent(type, { data }))
    },
    input(value: string, init: InputEventInit = {}) {
      element.value = value
      element.dispatchEvent(
        new InputEvent('input', { inputType: 'insertText', ...init }),
      )
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

it('commits Telex-style previews once and counts no physical s as an error', () => {
  const { session, element, compose, input } = setup()
  element.focus()
  compose('compositionstart')
  input('a', {
    inputType: 'insertCompositionText',
    data: 'a',
    isComposing: true,
  })
  compose('compositionupdate', 'a')
  element.dispatchEvent(new KeyboardEvent('keydown', { key: 's' }))
  input('a\u0301', { inputType: 'insertCompositionText', isComposing: true })
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    focused: true,
    preview: 'á',
    metrics: { entered: 0, incorrect: 0 },
  })
  compose('compositionend', 'á')
  const committed = session.getSnapshot()
  input('á', { data: 'á' })
  expect(session.getSnapshot()).toBe(committed)
  expect(committed).toMatchObject({
    phase: 'running',
    committed: 'á',
    caret: 1,
    metrics: { entered: 0, correct: 0, incorrect: 0, correctedErrors: 0 },
  })
})

it('accepts VNI-style DOM previews with backspace, a changed tone and cancellation', () => {
  const { session, compose, input } = setup()
  compose('compositionstart')
  input('a', { isComposing: true })
  input('à', { isComposing: true })
  input('a', { inputType: 'deleteCompositionText', isComposing: true })
  input('', { inputType: 'deleteCompositionText', isComposing: true })
  compose('compositionend')
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    committed: '',
    preview: null,
  })
  compose('compositionstart')
  input('à', { isComposing: true })
  input('á', { isComposing: true })
  compose('compositionend', 'á')
  expect(session.getSnapshot().metrics).toMatchObject({
    entered: 0,
    correct: 0,
    incorrect: 0,
  })
  input('á ', { data: ' ' })
  expect(session.getSnapshot().metrics).toMatchObject({
    entered: 2,
    correct: 2,
    accuracy: 100,
  })
})

it('compares non-composition suffix rewrites and does not count unchanged glyphs again', () => {
  const { session, input } = setup()
  input('á ba truong', { data: 'truong' })
  input('á ba trường', { inputType: 'insertReplacementText', data: 'trường' })
  expect(session.getSnapshot()).toMatchObject({
    committed: 'á ba trường',
    metrics: { entered: 5, incorrect: 0, correctedErrors: 0 },
  })
  input('á ba trườn', { inputType: 'deleteContentBackward' })
  expect(session.getSnapshot().metrics.entered).toBe(5)
  input('á ba trường ', { data: 'g ' })
  expect(session.getSnapshot().metrics).toMatchObject({
    entered: 12,
    correct: 12,
    accuracy: 100,
  })
})

it('drops an active composition on timeout and repairs the DOM', () => {
  const { session, element, compose, input, setTime, runTimers } = setup()
  input('á ')
  compose('compositionstart')
  input('á b', { isComposing: true })
  setTime(60_000)
  runTimers()
  expect(element.value).toBe('á ')
  compose('compositionend', 'ba')
  input('á ba', { data: 'ba' })
  expect(element.value).toBe('á ')
  expect(session.getSnapshot()).toMatchObject({
    phase: 'finished',
    committed: 'á ',
    preview: null,
    result: { elapsedMs: 60_000 },
  })
})

it('ignores late composition events from before reset and permits the next real key', () => {
  const { session, element, compose, input } = setup()
  compose('compositionstart')
  input('a', { isComposing: true })
  session.reset()
  input('á', {
    inputType: 'insertCompositionText',
    data: 'á',
    isComposing: true,
  })
  compose('compositionend', 'á')
  input('á', { data: 'á' })
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    committed: '',
    preview: null,
  })
  expect(element.value).toBe('')
  element.dispatchEvent(new KeyboardEvent('keydown', { key: 't' }))
  input('t', { data: 't' })
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    committed: 't',
  })
})

it('blocks paste, drop, and line breaks, and syncs rejected spaces', () => {
  const { session, element, input } = setup()
  for (const type of ['paste', 'drop']) {
    const event = new Event(type, { cancelable: true })
    element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  }
  const before = new InputEvent('beforeinput', {
    cancelable: true,
    inputType: 'insertLineBreak',
  })
  element.dispatchEvent(before)
  expect(before.defaultPrevented).toBe(true)
  input('á', { inputType: 'insertFromPaste' })
  input('á', { inputType: 'insertFromDrop' })
  input(' ')
  expect(element.value).toBe('')
  expect(session.getSnapshot().phase).toBe('ready')
})

it('cleans up its listeners, subscription and pending preview', () => {
  const { cleanup, session, element, compose, input } = setup()
  element.focus()
  compose('compositionstart')
  input('a', { isComposing: true })
  cleanup()
  const snapshot = session.getSnapshot()
  expect(snapshot).toMatchObject({
    focused: false,
    preview: null,
    phase: 'ready',
  })
  compose('compositionend', 'á')
  input('á')
  expect(session.getSnapshot()).toBe(snapshot)
  session.reset()
  expect(element.value).toBe('á')
})

it('replays macOS Telex where Space is included in the first composition commit', () => {
  const { session, compose, input, setTime } = setup()
  compose('compositionstart')
  for (const value of ['a', 'á', 'á ']) {
    compose('compositionupdate', value)
    input(value, {
      data: value,
      inputType: 'insertCompositionText',
      isComposing: true,
    })
  }
  expect(session.getSnapshot()).toMatchObject({
    phase: 'ready',
    committed: '',
    preview: 'á ',
    metrics: { entered: 0 },
  })
  setTime(2000)
  compose('compositionend', 'á ')
  expect(session.getSnapshot()).toMatchObject({
    phase: 'running',
    committed: 'á ',
    preview: null,
    remainingMs: 60_000,
    metrics: { entered: 2, correct: 2, incorrect: 0 },
  })
})

it.each(['cancelable', 'non-cancelable', 'missing'] as const)(
  'rejects typing after Home with %s beforeinput and restores the end caret',
  (beforeInput) => {
    const { session, element, input } = setup('en')
    element.focus()
    input('ab')
    const snapshot = session.getSnapshot()
    element.setSelectionRange(0, 0)
    const before = new InputEvent('beforeinput', {
      inputType: 'insertText',
      data: 'x',
      cancelable: beforeInput === 'cancelable',
    })
    if (beforeInput !== 'missing') element.dispatchEvent(before)
    if (!before.defaultPrevented) {
      element.setRangeText('x', 0, 0, 'end')
      element.dispatchEvent(
        new InputEvent('input', { inputType: 'insertText', data: 'x' }),
      )
    }

    expect(before.defaultPrevented).toBe(beforeInput === 'cancelable')
    expect(session.getSnapshot()).toBe(snapshot)
    expect(element.value).toBe('ab')
    expect(element.selectionStart).toBe(2)
    expect(element.selectionEnd).toBe(2)

    input('abx', { data: 'x' })
    expect(session.getSnapshot()).toMatchObject({ committed: 'abx', caret: 3 })
  },
)

it('preserves the native selection while adding and committing a tone', () => {
  const { session, element, compose, input } = setup()
  input('á ba ')
  const committed = session.getSnapshot()
  compose('compositionstart')
  input('á ba truong', {
    inputType: 'insertCompositionText',
    isComposing: true,
  })
  element.setSelectionRange(7, 9)
  const before = new InputEvent('beforeinput', {
    inputType: 'insertCompositionText',
    data: 'trường',
    isComposing: true,
    cancelable: true,
  })
  element.dispatchEvent(before)
  expect(before.defaultPrevented).toBe(false)
  expect(element.selectionStart).toBe(7)
  element.value = 'á ba trường'
  element.setSelectionRange(9, 9)
  element.dispatchEvent(
    new InputEvent('input', {
      inputType: 'insertCompositionText',
      data: 'trường',
      isComposing: true,
    }),
  )
  expect(session.getSnapshot()).toMatchObject({
    committed: committed.committed,
    preview: 'á ba trường',
    metrics: committed.metrics,
  })
  expect(element.selectionStart).toBe(9)
  compose('compositionend', 'trường')
  expect(session.getSnapshot()).toMatchObject({
    committed: 'á ba trường',
    caret: 11,
  })
  expect(element.selectionStart).toBe(9)
})

it('accepts a native replacement over the current word suffix and keeps its caret', () => {
  const { session, element, input } = setup()
  input('á ba truong')
  element.setSelectionRange(7, element.value.length)
  const before = new InputEvent('beforeinput', {
    inputType: 'insertReplacementText',
    data: 'ường',
    cancelable: true,
  })
  element.dispatchEvent(before)
  expect(before.defaultPrevented).toBe(false)
  element.value = 'á ba trường'
  element.setSelectionRange(9, 9)
  element.dispatchEvent(
    new InputEvent('input', {
      inputType: 'insertReplacementText',
      data: 'ường',
    }),
  )
  expect(session.getSnapshot()).toMatchObject({
    committed: 'á ba trường',
    caret: 11,
  })
  expect(element.selectionEnd).toBe(9)
})

it('discards an English composition that starts away from the end', () => {
  const { session, element, compose, input } = setup('en')
  input('ab')
  const snapshot = session.getSnapshot()
  element.setSelectionRange(0, 0)
  compose('compositionstart')
  input('áab', { inputType: 'insertCompositionText', isComposing: true })
  compose('compositionend', 'á')
  input('áab', { data: 'á' })
  expect(session.getSnapshot()).toBe(snapshot)
  expect(element.value).toBe('ab')
  expect(element.selectionStart).toBe(2)
})

it('accepts a keyboard replacing selected vowels in the active word', () => {
  const { element, session, compose, input } = setup()
  input('á ba truong')
  element.setSelectionRange(7, 9)
  const replace = new InputEvent('beforeinput', {
    inputType: 'insertText',
    data: 'ươ',
    cancelable: true,
  })
  element.dispatchEvent(replace)
  expect(replace.defaultPrevented).toBe(false)
  input('á ba trương')
  element.setSelectionRange(7, 11)
  compose('compositionstart')
  input('á ba trường', { isComposing: true })
  expect(session.getSnapshot().preview).toBe('á ba trường')
  compose('compositionend', 'ường')
  expect(session.getSnapshot().committed).toBe('á ba trường')
})

it('keeps the ViKey marker in the native buffer until the accented replacement arrives', () => {
  const { session, element, input } = setup()
  input('á ba quyê')
  const before = session.getSnapshot()
  input('á ba quyê\u202f', { data: '\u202f' })
  expect(element.value).toBe('á ba quyê\u202f')
  for (const value of ['á ba quyê', 'á ba quy', 'á ba qu']) {
    input(value, { inputType: 'deleteContentBackward' })
    expect(session.getSnapshot()).toBe(before)
    expect(element.value).toBe(value)
  }
  input('á ba quyể', { data: 'yể' })
  expect(session.getSnapshot()).toMatchObject({
    committed: 'á ba quyể',
    metrics: { entered: before.metrics.entered },
  })
})
