import { createSession } from '../../src/core/typing'
import { bindTypingInput } from '../../src/services/input'
import { viFixture } from './fixtures'

const input = document.querySelector<HTMLTextAreaElement>('#typing')!
const output = document.querySelector<HTMLDivElement>('#trace')!
const state = document.querySelector<HTMLOutputElement>('#state')!
const reset = document.querySelector<HTMLButtonElement>('#reset')!

function createProbeSession() {
  return createSession(
    { mode: 'test', language: 'vi' },
    {
      random: viFixture.random,
      wordBank: viFixture.bank,
    },
  )
}

let session = createProbeSession()
let cleanup: () => void
let unsubscribe: () => void

function append(entry: object) {
  const line = document.createElement('pre')
  line.textContent = JSON.stringify(entry)
  output.append(line)
}

for (const type of [
  'keydown',
  'beforeinput',
  'input',
  'compositionstart',
  'compositionupdate',
  'compositionend',
  'focus',
  'blur',
]) {
  input.addEventListener(type, (event) => {
    const text = event as InputEvent & CompositionEvent & KeyboardEvent
    append({
      type,
      key: text.key,
      inputType: text.inputType,
      data: text.data,
      composing: text.isComposing,
      value: input.value,
    })
  })
}

function connect() {
  const render = () => {
    const { phase, committed, preview, caret, remainingMs, metrics, result } =
      session.getSnapshot()
    state.textContent = JSON.stringify({
      phase,
      committed,
      preview,
      caret,
      remainingMs,
      entered: metrics.entered,
      incorrect: metrics.incorrect,
      correctedErrors: metrics.correctedErrors,
      errors: result?.errorsByCharacter,
    })
  }
  cleanup = bindTypingInput(input, session)
  unsubscribe = session.subscribe(render)
  render()
}

reset.addEventListener('click', () => {
  cleanup()
  unsubscribe()
  session.dispose()
  session = createProbeSession()
  output.replaceChildren()
  connect()
  input.focus()
})

connect()
