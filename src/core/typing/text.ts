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
  const skipped: string[] = []

  for (const character of input) {
    const expected = target[word]
    // Finite targets have an empty sentinel after their final required Space.
    if (!appendWord && word + 1 === target.length) break
    if (character === ' ') {
      if (position < expected.length) {
        if (position === 0) continue
        for (const missing of expected.slice(position)) {
          skipped.push(missing)
          marks.push('skipped')
        }
      }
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

  return { accepted, marks, word, position, correct, incorrect, extra, skipped }
}

// A committed space seals the preceding text, including its mistakes.
export function lockedWordPrefix(committed: string) {
  return committed.slice(0, committed.lastIndexOf(' ') + 1)
}

export function preservesLockedWords(committed: string, next: string) {
  return next.startsWith(lockedWordPrefix(committed))
}
