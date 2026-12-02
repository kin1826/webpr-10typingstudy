// Hợp đồng v1. Thời gian tính bằng ms, chỉ số accuracy/consistency theo %.
export type Language = 'vi' | 'en'
export interface WordBank {
  language: Language
  entries: readonly string[]
}
export interface Lesson {
  id: string
  chapterId: string
  language: Language
  title: string
  instruction: string
  keys: string[]
  stages: string[]
}
export interface LessonChapter {
  id: string
  title: string
  lessons: Lesson[]
}
export type Finger = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb'
export interface KeyboardMapping {
  code: string
  label: string
  shifted: string
  hand: 'left' | 'right' | 'either'
  finger: Finger
}
export interface LessonProgress {
  lessonId: string
  attempts: number
  bestAccuracy: number
  status: 'in-progress' | 'completed'
}
export type SessionConfig =
  { mode: 'test'; language: Language } | { mode: 'study'; lessonId: string }
export type InputAction =
  | { type: 'composition'; value: string }
  | { type: 'commit'; value: string }
  | { type: 'focus'; focused: boolean }
export interface TypingMetrics {
  wpm: number
  rawWpm: number
  cpm: number
  accuracy: number
  consistency: number
  entered: number
  correct: number
  incorrect: number
  extra: number
  skipped: number
  correctedErrors: number
}
export interface MetricsSample {
  elapsedMs: number
  wpm: number
  rawWpm: number
  errors: number
}
export interface TypingResult {
  id: string
  config: SessionConfig | { mode: 'test'; language: Language; format: 'words' }
  language: Language
  endedAt: string
  elapsedMs: number
  metrics: TypingMetrics
  samples: MetricsSample[]
  errorsByCharacter: Record<string, number>
}
export interface TypingSession {
  id: string
  phase: 'ready' | 'running' | 'finished'
  config: SessionConfig
  target: string
  committed: string
  preview: string | null
  caret: number
  focused: boolean
  remainingMs: number | null
  metrics: TypingMetrics
  marks: ('pending' | 'correct' | 'incorrect' | 'extra' | 'skipped')[]
  result: TypingResult | null
}
export interface SessionController {
  getSnapshot(): TypingSession
  subscribe(listener: () => void): () => void
  dispatch(action: InputAction): void
  reset(): void
  dispose(): void
}
export interface UserSettings {
  language: Language
  theme: 'light' | 'dark'
  sound: boolean
  soundProfile: 'blue' | 'red'
  fontSize: 1 | 2 | 3 | 4 | 5
  lines: 1 | 2 | 3 | 4 | 5
  showInput: boolean
}
export type PersonalBest = Pick<
  TypingResult,
  'id' | 'language' | 'metrics' | 'endedAt'
>
export interface Stored<T> {
  schemaVersion: 1
  data: T
}
export type StorageIssue =
  'invalid' | 'unavailable' | 'quota' | 'unsupported-version'
export interface TypePX {
  createSession(config: SessionConfig): SessionController
  getSettings(): UserSettings
  updateSettings(patch: Partial<UserSettings>): void
  getLessons(): readonly LessonChapter[]
  getKeyboard(): readonly KeyboardMapping[]
  getProgress(): readonly LessonProgress[]
  saveProgress(result: TypingResult): void
  getHistory(language: Language): readonly TypingResult[]
  saveResult(result: TypingResult): void
  getPersonalBest(language: Language, excludeId?: string): PersonalBest | null
  clearHistory(language: Language): void
  getStorageIssue(): StorageIssue | null
}
// Ranh giới dữ liệu dự kiến, sẽ duyệt lại khi mở milestone Games.
export interface GameConfig {
  game: 'letter-rain' | 'typing-race'
  source: { lessonId: string } | { language: Language } | { keys: string[] }
}
export interface GameResult {
  id: string
  config: GameConfig
  elapsedMs: number
  score: number
}

// Adapter trình duyệt của Codex. UI gọi hàm cleanup khi unmount hoặc đổi phiên.
export type BindTypingInput = (
  element: HTMLTextAreaElement,
  session: SessionController,
  studyLanguage?: Language,
) => () => void
