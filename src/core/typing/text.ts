import type { TypingSession } from '../../contracts'

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function graphemes(value: string): string[] {
  return Array.from(segmenter.segment(value), ({ segment }) => segment)
}

export function compareText(
  input: string[],
  target: string[][],
  appendWord?: () => void,
) {
  const accepted: string[] = []
  const marks: TypingSession['marks'] = []
  let word = 0
  let position = 0
  let correct = 0
  let incorrect = 0
  let extra = 0

  for (const character of input) {
    const expected = target[word]
    // A finite lesson stops as soon as the last target glyph is attempted.
    if (
      !appendWord &&
      word + 1 === target.length &&
      position >= expected.length
    )
      break
    if (character === ' ') {
      if (position < expected.length) continue
      if (word + 1 === target.length) appendWord?.()
      word += 1
      position = 0
      correct += 1
      marks.push('correct')
    } else {
      if (position >= expected.length) {
        extra += 1
        marks.push('extra')
      } else if (character === expected[position]) {
        correct += 1
        marks.push('correct')
      } else {
        incorrect += 1
        marks.push('incorrect')
      }
      position += 1
    }
    accepted.push(character)
  }

  return { accepted, marks, word, position, correct, incorrect, extra }
}

// The textarea supplies its full value even when an IME changes a single vowel
// inside the current word. Keep both unchanged edges when counting that edit.
export function changedRange(before: string[], after: string[]) {
  let start = 0
  let beforeEnd = before.length
  let afterEnd = after.length
  while (
    start < beforeEnd &&
    start < afterEnd &&
    before[start] === after[start]
  ) {
    start += 1
  }
  while (
    beforeEnd > start &&
    afterEnd > start &&
    before[beforeEnd - 1] === after[afterEnd - 1]
  ) {
    beforeEnd -= 1
    afterEnd -= 1
  }
  return { start, beforeEnd, afterEnd }
}

// A committed space seals the preceding text, including its mistakes.
export function lockedWordPrefix(committed: string) {
  return committed.slice(0, committed.lastIndexOf(' ') + 1)
}

export function preservesLockedWords(committed: string, next: string) {
  return next.startsWith(lockedWordPrefix(committed))
}
