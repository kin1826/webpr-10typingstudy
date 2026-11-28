import { describe, expect, it } from 'vitest'
import type { TypingSession } from '../../src/contracts'
import { buildDisplayWords } from '../../src/features/test'

describe('buildDisplayWords', () => {
  it('segments NFC Vietnamese words and spaces cleanly', () => {
    const target = 'trường Nguyễn'.normalize('NFC')
    const marks: TypingSession['marks'] = Array.from(
      new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(target),
      () => 'pending',
    )
    const result = buildDisplayWords(target, '', marks, 'vi')
    expect(result.words).toHaveLength(2)
    expect(result.words[0].chars.map((c) => c.char).join('')).toBe('trường')
    expect(result.words[0].spaceAfter?.char).toBe(' ')
    expect(result.words[1].chars.map((c) => c.char).join('')).toBe('Nguyễn')
    expect(result.words[1].spaceAfter).toBeNull()
  })

  it('places extra typed graphemes at the end of the active word', () => {
    const target = 'ba má'.normalize('NFC')
    const committed = 'baxy '.normalize('NFC')
    const marks: TypingSession['marks'] = [
      'correct',
      'correct',
      'extra',
      'extra',
      'correct',
      'pending',
      'pending',
    ]
    const result = buildDisplayWords(target, committed, marks, 'vi')
    expect(result.words[0].chars.map((c) => `${c.char}:${c.mark}`)).toEqual([
      'b:correct',
      'a:correct',
      'x:extra',
      'y:extra',
    ])
    expect(result.words[0].spaceAfter?.mark).toBe('correct')
    expect(result.words[1].chars.map((c) => `${c.char}:${c.mark}`)).toEqual([
      'm:pending',
      'á:pending',
    ])
  })
})

