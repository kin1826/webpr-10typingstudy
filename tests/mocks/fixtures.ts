import type {
  KeyboardMapping,
  Language,
  LessonChapter,
  MetricsSample,
  PersonalBest,
  TypingResult,
  TypingSession,
  UserSettings,
  WordBank,
} from '../../src/contracts'

export const DEFAULT_MOCK_SETTINGS: UserSettings = {
  language: 'vi',
  theme: 'light',
  sound: false,
  fontSize: 3,
  lines: 3,
  showInput: false,
}

export const MOCK_VI_WORDS: readonly string[] = [
  'trường',
  'Nguyễn',
  'bầu trời',
  'ánh sáng',
  'máy tính',
  'thành phố',
  'quyển sách',
  'mùa thu',
  'công nghệ',
  'dòng sông',
  'học tập',
  'bàn phím',
  'phát triển',
  'quảng nam',
  'tiếng Việt',
  'cửa sổ',
  'vườn cây',
  'đồng hồ',
  'nét chữ',
  'giờ học',
]

export const MOCK_EN_WORDS: readonly string[] = [
  'school',
  'morning',
  'keyboard',
  'sunlight',
  'notebook',
  'river',
  'practice',
  'window',
  'forest',
  'student',
  'library',
  'autumn',
  'language',
  'clarity',
  'pencil',
  'measure',
  'rhythm',
  'garden',
  'screen',
  'focus',
]

export const MOCK_WORDBANKS: Record<'vi' | 'en', WordBank> = {
  vi: { language: 'vi', entries: MOCK_VI_WORDS },
  en: { language: 'en', entries: MOCK_EN_WORDS },
}

export const MOCK_CHAPTERS: readonly LessonChapter[] = [
  {
    id: 'home-row',
    title: 'Chương 01: Làm quen với bàn phím',
    lessons: [
      {
        id: 'home-fj',
        chapterId: 'home-row',
        language: 'en',
        title: 'Hai phím F và J',
        instruction: 'Đặt hai ngón trỏ lên gờ F và J.',
        keys: ['KeyF', 'KeyJ'],
        stages: ['ff jj', 'fj jf', 'ff jj fj jf'],
      },
    ],
  },
]

export const MOCK_KEYBOARD: readonly KeyboardMapping[] = [
  { code: 'KeyF', label: 'F', shifted: 'F', hand: 'left', finger: 'index' },
  { code: 'KeyJ', label: 'J', shifted: 'J', hand: 'right', finger: 'index' },
  {
    code: 'Space',
    label: 'Space',
    shifted: 'Space',
    hand: 'either',
    finger: 'thumb',
  },
]

export function createReadySessionSnapshot(
  language: 'vi' | 'en',
  id = `mock-session-${language}-1`,
): TypingSession {
  const words = language === 'vi' ? MOCK_VI_WORDS : MOCK_EN_WORDS
  const target = words.join(' ').normalize('NFC')
  const graphemes = Array.from(
    new Intl.Segmenter(language, { granularity: 'grapheme' }).segment(target),
  )
  return {
    id,
    phase: 'ready',
    config: { mode: 'test', language },
    target,
    committed: '',
    preview: null,
    caret: 0,
    focused: false,
    remainingMs: 60000,
    metrics: {
      wpm: 0,
      rawWpm: 0,
      cpm: 0,
      accuracy: 0,
      consistency: 0,
      entered: 0,
      correct: 0,
      incorrect: 0,
      extra: 0,
      skipped: 0,
      correctedErrors: 0,
    },
    marks: graphemes.map(() => 'pending'),
    result: null,
  }
}

export function createMidSessionViFixture(): TypingSession {
  const target = MOCK_VI_WORDS.join(' ').normalize('NFC')
  const seg = new Intl.Segmenter('vi', { granularity: 'grapheme' })
  const graphemes = Array.from(seg.segment(target), (s) => s.segment)
  const committed = 'trường Ngu'.normalize('NFC')
  const committedCount = Array.from(seg.segment(committed)).length
  const marks: TypingSession['marks'] = graphemes.map((_, idx) => {
    if (idx < committedCount - 1) return 'correct'
    if (idx === committedCount - 1) return 'incorrect'
    return 'pending'
  })
  return {
    id: 'mock-session-vi-active',
    phase: 'running',
    config: { mode: 'test', language: 'vi' },
    target,
    committed,
    preview: null,
    caret: committedCount,
    focused: true,
    remainingMs: 52000,
    metrics: {
      wpm: 36,
      rawWpm: 40,
      cpm: 180,
      accuracy: 90,
      consistency: 92,
      entered: 10,
      correct: 9,
      incorrect: 1,
      extra: 0,
      skipped: 0,
      correctedErrors: 0,
    },
    marks,
    result: null,
  }
}

export function createExtraCharsViFixture(): TypingSession {
  const target = MOCK_VI_WORDS.join(' ').normalize('NFC')
  const seg = new Intl.Segmenter('vi', { granularity: 'grapheme' })
  const targetGraphemes = Array.from(seg.segment(target), (s) => s.segment)
  const committed = 'trườngxy'.normalize('NFC')
  const marks: TypingSession['marks'] = [
    'correct',
    'correct',
    'correct',
    'correct',
    'correct',
    'correct',
    'extra',
    'extra',
    ...targetGraphemes.slice(6).map(() => 'pending' as const),
  ]
  return {
    id: 'mock-session-vi-extra',
    phase: 'running',
    config: { mode: 'test', language: 'vi' },
    target,
    committed,
    preview: null,
    caret: 8,
    focused: true,
    remainingMs: 49000,
    metrics: {
      wpm: 38,
      rawWpm: 45,
      cpm: 190,
      accuracy: 75,
      consistency: 85,
      entered: 8,
      correct: 6,
      incorrect: 0,
      extra: 2,
      skipped: 0,
      correctedErrors: 0,
    },
    marks,
    result: null,
  }
}

export function createRichResultSamples(): MetricsSample[] {
  const pattern = [
    { wpm: 42, rawWpm: 46, errors: 0 },
    { wpm: 48, rawWpm: 50, errors: 0 },
    { wpm: 45, rawWpm: 52, errors: 1 },
    { wpm: 51, rawWpm: 54, errors: 0 },
    { wpm: 55, rawWpm: 56, errors: 0 },
    { wpm: 52, rawWpm: 58, errors: 2 },
    { wpm: 54, rawWpm: 56, errors: 0 },
    { wpm: 57, rawWpm: 59, errors: 0 },
    { wpm: 53, rawWpm: 56, errors: 1 },
    { wpm: 56, rawWpm: 58, errors: 0 },
    { wpm: 58, rawWpm: 60, errors: 0 },
    { wpm: 54, rawWpm: 56, errors: 0 },
  ]
  return pattern.map((point, index) => ({
    elapsedMs: (index + 1) * 5000,
    ...point,
  }))
}

export function createSampleResult(
  language: Language = 'vi',
  overrides?: Partial<TypingResult>,
): TypingResult {
  return {
    id: `mock-result-${language}-1`,
    config: { mode: 'test', language },
    language,
    endedAt: '2026-11-28T15:00:00.000Z',
    elapsedMs: 60000,
    metrics: {
      wpm: 54,
      rawWpm: 57,
      cpm: 270,
      accuracy: 98.04,
      consistency: 91.4,
      entered: 285,
      correct: 270,
      incorrect: 2,
      extra: 1,
      skipped: 0,
      correctedErrors: 4,
    },
    samples: createRichResultSamples(),
    errorsByCharacter:
      language === 'vi' ? { á: 3, ư: 2, ' ': 1 } : { e: 2, t: 1 },
    ...overrides,
  }
}

export function createPreviousBestFixture(
  language: Language = 'vi',
  wpm = 50,
  accuracy = 97.2,
): PersonalBest {
  return {
    id: `mock-pb-${language}-prev`,
    language,
    endedAt: '2026-11-27T10:00:00.000Z',
    metrics: {
      wpm,
      rawWpm: wpm + 2,
      cpm: wpm * 5,
      accuracy,
      consistency: 90,
      entered: wpm * 5 + 4,
      correct: wpm * 5,
      incorrect: 1,
      extra: 0,
      skipped: 0,
      correctedErrors: 2,
    },
  }
}

export function createFinishedSessionFixture(
  language: Language = 'vi',
  resultOverrides?: Partial<TypingResult>,
): TypingSession {
  const base = createReadySessionSnapshot(language, `mock-finished-${language}`)
  const result = createSampleResult(language, resultOverrides)
  return {
    ...base,
    phase: 'finished',
    focused: false,
    remainingMs: 0,
    metrics: result.metrics,
    result,
  }
}
