import type { Language, TypingSession } from '../../contracts'

export type DisplayMark = TypingSession['marks'][number]

export interface DisplayChar {
  displayIndex: number
  char: string
  mark: DisplayMark
}

export interface DisplayWord {
  wordIndex: number
  chars: DisplayChar[]
  spaceAfter: DisplayChar | null
  startIndex: number
  endIndex: number
}

function toGraphemes(text: string, language: Language): string[] {
  const segmenter = new Intl.Segmenter(language, { granularity: 'grapheme' })
  return Array.from(segmenter.segment(text.normalize('NFC')), (s) => s.segment)
}

export function buildDisplayWords(
  target: string,
  committed: string,
  marks: TypingSession['marks'],
  language: Language,
): { words: DisplayWord[]; totalCount: number } {
  const targetGraphemes = toGraphemes(target, language)
  const committedGraphemes = toGraphemes(committed, language)

  const stream: DisplayChar[] = []
  let targetIdx = 0
  let committedIdx = 0

  for (let i = 0; i < marks.length; i += 1) {
    const mark = marks[i]
    if (mark === 'extra') {
      const extraChar = committedGraphemes[committedIdx] ?? ''
      committedIdx += 1
      if (extraChar !== '') {
        stream.push({ displayIndex: i, char: extraChar, mark: 'extra' })
      }
      continue
    }

    const targetChar = targetGraphemes[targetIdx] ?? ''
    targetIdx += 1
    if (mark !== 'pending' && mark !== 'skipped') {
      committedIdx += 1
    }
    if (targetChar !== '') {
      stream.push({ displayIndex: i, char: targetChar, mark })
    }
  }

  while (targetIdx < targetGraphemes.length) {
    stream.push({
      displayIndex: stream.length,
      char: targetGraphemes[targetIdx],
      mark: 'pending',
    })
    targetIdx += 1
  }

  const words: DisplayWord[] = []
  let currentChars: DisplayChar[] = []

  for (const item of stream) {
    if (item.char === ' ') {
      const startIndex = currentChars[0]?.displayIndex ?? item.displayIndex
      words.push({
        wordIndex: words.length,
        chars: currentChars,
        spaceAfter: item,
        startIndex,
        endIndex: item.displayIndex,
      })
      currentChars = []
    } else {
      currentChars.push(item)
    }
  }

  if (currentChars.length > 0) {
    words.push({
      wordIndex: words.length,
      chars: currentChars,
      spaceAfter: null,
      startIndex: currentChars[0].displayIndex,
      endIndex: currentChars[currentChars.length - 1].displayIndex,
    })
  }

  return { words, totalCount: stream.length }
}
