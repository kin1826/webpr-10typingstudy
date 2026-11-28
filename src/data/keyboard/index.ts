import type { KeyboardMapping } from '../../contracts'

export const keyboard: readonly KeyboardMapping[] = [
  {
    code: 'Backquote',
    label: '`',
    shifted: '~',
    hand: 'left',
    finger: 'pinky',
  },
  { code: 'Digit1', label: '1', shifted: '!', hand: 'left', finger: 'pinky' },
  { code: 'Digit2', label: '2', shifted: '@', hand: 'left', finger: 'ring' },
  { code: 'Digit3', label: '3', shifted: '#', hand: 'left', finger: 'middle' },
  { code: 'Digit4', label: '4', shifted: '$', hand: 'left', finger: 'index' },
  { code: 'Digit5', label: '5', shifted: '%', hand: 'left', finger: 'index' },
  { code: 'Digit6', label: '6', shifted: '^', hand: 'right', finger: 'index' },
  { code: 'Digit7', label: '7', shifted: '&', hand: 'right', finger: 'index' },
  { code: 'Digit8', label: '8', shifted: '*', hand: 'right', finger: 'middle' },
  { code: 'Digit9', label: '9', shifted: '(', hand: 'right', finger: 'ring' },
  { code: 'Digit0', label: '0', shifted: ')', hand: 'right', finger: 'pinky' },
  { code: 'Minus', label: '-', shifted: '_', hand: 'right', finger: 'pinky' },
  { code: 'Equal', label: '=', shifted: '+', hand: 'right', finger: 'pinky' },
  {
    code: 'Backspace',
    label: 'Backspace',
    shifted: 'Backspace',
    hand: 'right',
    finger: 'pinky',
  },
  { code: 'Tab', label: 'Tab', shifted: 'Tab', hand: 'left', finger: 'pinky' },
  ...letterRow('qwertyuiop'),
  {
    code: 'BracketLeft',
    label: '[',
    shifted: '{',
    hand: 'right',
    finger: 'pinky',
  },
  {
    code: 'BracketRight',
    label: ']',
    shifted: '}',
    hand: 'right',
    finger: 'pinky',
  },
  {
    code: 'Backslash',
    label: '\\',
    shifted: '|',
    hand: 'right',
    finger: 'pinky',
  },
  {
    code: 'CapsLock',
    label: 'Caps Lock',
    shifted: 'Caps Lock',
    hand: 'left',
    finger: 'pinky',
  },
  ...letterRow('asdfghjkl'),
  {
    code: 'Semicolon',
    label: ';',
    shifted: ':',
    hand: 'right',
    finger: 'pinky',
  },
  { code: 'Quote', label: "'", shifted: '"', hand: 'right', finger: 'pinky' },
  {
    code: 'Enter',
    label: 'Enter',
    shifted: 'Enter',
    hand: 'right',
    finger: 'pinky',
  },
  {
    code: 'ShiftLeft',
    label: 'Shift',
    shifted: 'Shift',
    hand: 'left',
    finger: 'pinky',
  },
  ...letterRow('zxcvbnm'),
  { code: 'Comma', label: ',', shifted: '<', hand: 'right', finger: 'middle' },
  { code: 'Period', label: '.', shifted: '>', hand: 'right', finger: 'ring' },
  { code: 'Slash', label: '/', shifted: '?', hand: 'right', finger: 'pinky' },
  {
    code: 'ShiftRight',
    label: 'Shift',
    shifted: 'Shift',
    hand: 'right',
    finger: 'pinky',
  },
  {
    code: 'Space',
    label: 'Space',
    shifted: 'Space',
    hand: 'either',
    finger: 'thumb',
  },
]

function letterRow(row: string): KeyboardMapping[] {
  const fingers: KeyboardMapping['finger'][] = [
    'pinky',
    'ring',
    'middle',
    'index',
    'index',
    'index',
    'index',
    'middle',
    'ring',
    'pinky',
  ]
  return Array.from(row, (label, index) => {
    const shifted = label.toUpperCase()
    return {
      code: 'Key' + shifted,
      label,
      shifted,
      hand: index < 5 ? 'left' : 'right',
      finger: fingers[index],
    }
  })
}
