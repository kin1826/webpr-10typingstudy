import type {
  Finger,
  KeyboardMapping,
  Language,
  TypingSession,
} from '../../contracts'
import { buildDisplayWords } from '../../features/test'

export interface KeyboardSlot {
  code: string
  fallbackLabel: string
  widthUnits: number
  tactileBump?: boolean
  isModifier?: boolean
}

export const QWERTY_ROWS: readonly (readonly KeyboardSlot[])[] = [
  [
    { code: 'Backquote', fallbackLabel: '`', widthUnits: 1 },
    { code: 'Digit1', fallbackLabel: '1', widthUnits: 1 },
    { code: 'Digit2', fallbackLabel: '2', widthUnits: 1 },
    { code: 'Digit3', fallbackLabel: '3', widthUnits: 1 },
    { code: 'Digit4', fallbackLabel: '4', widthUnits: 1 },
    { code: 'Digit5', fallbackLabel: '5', widthUnits: 1 },
    { code: 'Digit6', fallbackLabel: '6', widthUnits: 1 },
    { code: 'Digit7', fallbackLabel: '7', widthUnits: 1 },
    { code: 'Digit8', fallbackLabel: '8', widthUnits: 1 },
    { code: 'Digit9', fallbackLabel: '9', widthUnits: 1 },
    { code: 'Digit0', fallbackLabel: '0', widthUnits: 1 },
    { code: 'Minus', fallbackLabel: '-', widthUnits: 1 },
    { code: 'Equal', fallbackLabel: '=', widthUnits: 1 },
    {
      code: 'Backspace',
      fallbackLabel: '⌫',
      widthUnits: 2,
      isModifier: true,
    },
  ],
  [
    { code: 'Tab', fallbackLabel: 'Tab', widthUnits: 1.5, isModifier: true },
    { code: 'KeyQ', fallbackLabel: 'Q', widthUnits: 1 },
    { code: 'KeyW', fallbackLabel: 'W', widthUnits: 1 },
    { code: 'KeyE', fallbackLabel: 'E', widthUnits: 1 },
    { code: 'KeyR', fallbackLabel: 'R', widthUnits: 1 },
    { code: 'KeyT', fallbackLabel: 'T', widthUnits: 1 },
    { code: 'KeyY', fallbackLabel: 'Y', widthUnits: 1 },
    { code: 'KeyU', fallbackLabel: 'U', widthUnits: 1 },
    { code: 'KeyI', fallbackLabel: 'I', widthUnits: 1 },
    { code: 'KeyO', fallbackLabel: 'O', widthUnits: 1 },
    { code: 'KeyP', fallbackLabel: 'P', widthUnits: 1 },
    { code: 'BracketLeft', fallbackLabel: '[', widthUnits: 1 },
    { code: 'BracketRight', fallbackLabel: ']', widthUnits: 1 },
    { code: 'Backslash', fallbackLabel: '\\', widthUnits: 1.5 },
  ],
  [
    {
      code: 'CapsLock',
      fallbackLabel: 'Caps',
      widthUnits: 1.75,
      isModifier: true,
    },
    { code: 'KeyA', fallbackLabel: 'A', widthUnits: 1 },
    { code: 'KeyS', fallbackLabel: 'S', widthUnits: 1 },
    { code: 'KeyD', fallbackLabel: 'D', widthUnits: 1 },
    { code: 'KeyF', fallbackLabel: 'F', widthUnits: 1, tactileBump: true },
    { code: 'KeyG', fallbackLabel: 'G', widthUnits: 1 },
    { code: 'KeyH', fallbackLabel: 'H', widthUnits: 1 },
    { code: 'KeyJ', fallbackLabel: 'J', widthUnits: 1, tactileBump: true },
    { code: 'KeyK', fallbackLabel: 'K', widthUnits: 1 },
    { code: 'KeyL', fallbackLabel: 'L', widthUnits: 1 },
    { code: 'Semicolon', fallbackLabel: ';', widthUnits: 1 },
    { code: 'Quote', fallbackLabel: "'", widthUnits: 1 },
    {
      code: 'Enter',
      fallbackLabel: 'Enter',
      widthUnits: 2.25,
      isModifier: true,
    },
  ],
  [
    {
      code: 'ShiftLeft',
      fallbackLabel: 'Shift',
      widthUnits: 2.25,
      isModifier: true,
    },
    { code: 'KeyZ', fallbackLabel: 'Z', widthUnits: 1 },
    { code: 'KeyX', fallbackLabel: 'X', widthUnits: 1 },
    { code: 'KeyC', fallbackLabel: 'C', widthUnits: 1 },
    { code: 'KeyV', fallbackLabel: 'V', widthUnits: 1 },
    { code: 'KeyB', fallbackLabel: 'B', widthUnits: 1 },
    { code: 'KeyN', fallbackLabel: 'N', widthUnits: 1 },
    { code: 'KeyM', fallbackLabel: 'M', widthUnits: 1 },
    { code: 'Comma', fallbackLabel: ',', widthUnits: 1 },
    { code: 'Period', fallbackLabel: '.', widthUnits: 1 },
    { code: 'Slash', fallbackLabel: '/', widthUnits: 1 },
    {
      code: 'ShiftRight',
      fallbackLabel: 'Shift',
      widthUnits: 2.75,
      isModifier: true,
    },
  ],
  [{ code: 'Space', fallbackLabel: 'Space', widthUnits: 6.5 }],
]

export const FINGER_COLOR_VAR: Record<Finger, string> = {
  pinky: 'var(--finger-pinky)',
  ring: 'var(--finger-ring)',
  middle: 'var(--finger-middle)',
  index: 'var(--finger-index)',
  thumb: 'var(--finger-thumb)',
}

export const FINGER_CODE_NUMBER: Record<Finger, string> = {
  thumb: '1',
  index: '2',
  middle: '3',
  ring: '4',
  pinky: '5',
}

export interface ExpectedKeyTarget {
  character: string
  mapping: KeyboardMapping | null
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null
}

export function getNextTargetCharacter(
  session: TypingSession,
  language: Language,
): string | null {
  if (session.phase === 'finished') return null
  const { words } = buildDisplayWords(
    session.target,
    session.committed,
    session.marks,
    language,
  )
  for (const word of words) {
    for (const ch of word.chars) {
      if (ch.mark === 'pending') return ch.char
    }
    if (word.spaceAfter?.mark === 'pending') return ' '
  }
  return null
}

export function resolveExpectedKey(
  expectedChar: string | null,
  keyboard: readonly KeyboardMapping[],
): ExpectedKeyTarget | null {
  if (expectedChar === null) return null

  if (expectedChar === ' ') {
    const spaceMap = keyboard.find((m) => m.code === 'Space') ?? null
    return { character: ' ', mapping: spaceMap, shiftCode: null }
  }

  for (const item of keyboard) {
    if (item.code === 'Space' || item.code.startsWith('Shift')) continue
    const isLetter = /^Key[A-Z]$/.test(item.code)
    if (isLetter) {
      if (expectedChar === item.label.toLowerCase()) {
        return { character: expectedChar, mapping: item, shiftCode: null }
      }
      if (expectedChar === item.shifted) {
        return {
          character: expectedChar,
          mapping: item,
          shiftCode: item.hand === 'left' ? 'ShiftRight' : 'ShiftLeft',
        }
      }
    } else {
      if (expectedChar === item.label) {
        return { character: expectedChar, mapping: item, shiftCode: null }
      }
      if (expectedChar === item.shifted && item.shifted !== item.label) {
        return {
          character: expectedChar,
          mapping: item,
          shiftCode: item.hand === 'left' ? 'ShiftRight' : 'ShiftLeft',
        }
      }
    }
  }

  return { character: expectedChar, mapping: null, shiftCode: null }
}
