import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Keyboard,
  RotateCcw,
} from 'lucide-react'
import { useServices } from '../../app/services'
import {
  HandGuideSvg,
  VirtualKeyboard,
  getNextTargetCharacter,
  resolveExpectedKey,
} from '../../components/keyboard'
import type {
  KeyboardMapping,
  Lesson,
  LessonProgress,
  SessionController,
  TypingSession,
  UserSettings,
} from '../../contracts'
import { getUIStrings, useAppSettings } from '../settings'
import { TypingPrompt, playKeystrokeSound } from '../test'
import { StudyGuideModal } from './StudyGuideModal'

const FALLBACK_STUDY_SESSION: TypingSession = {
  id: 'study-init',
  phase: 'ready',
  config: { mode: 'study', lessonId: '' },
  target: '',
  committed: '',
  preview: null,
  caret: 0,
  focused: false,
  remainingMs: null,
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
  marks: [],
  result: null,
}

const IGNORED_PHYSICAL_CODES = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'CapsLock',
  'Tab',
  'Escape',
  'Backspace',
])

const NOOP_SUBSCRIBE = () => () => {}

export function StudyPracticeView({
  lesson,
  chapterTitle,
  previousLesson,
  nextLesson,
  keyboard,
  progress,
  bindTypingInput,
  onNavigateLesson,
  onBackToCatalog,
  onProgressUpdated,
  onInvalidLesson,
}: {
  lesson: Lesson
  chapterTitle: string
  previousLesson: Lesson | null
  nextLesson: Lesson | null
  keyboard: readonly KeyboardMapping[]
  progress: LessonProgress | undefined
  bindTypingInput: (
    element: HTMLTextAreaElement,
    session: SessionController,
  ) => () => void
  onNavigateLesson: (lessonId: string) => void
  onBackToCatalog: () => void
  onProgressUpdated: () => void
  onInvalidLesson: () => void
}) {
  const services = useServices()
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  const [controller, setController] = useState<SessionController | null>(null)
  const [pressedCodes, setPressedCodes] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  const [wrongCode, setWrongCode] = useState<string | null>(null)
  const [keyboardFocused, setKeyboardFocused] = useState(false)
  const [guideOpen, setGuideOpen] = useState(true)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const keyboardIntentRef = useRef(false)
  const focusPendingRef = useRef(false)
  const restoreGuideFocusRef = useRef(false)
  const lastSelectionRef = useRef<{
    start: number
    end: number
    direction: 'forward' | 'backward' | 'none'
  } | null>(null)
  const guideReturnSelectionRef = useRef<{
    start: number
    end: number
    direction: 'forward' | 'backward' | 'none'
  } | null>(null)
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const savedResultIdsRef = useRef(new Set<string>())
  const lastFeedbackRef = useRef<{
    id: string
    committed: string
    preview: string | null
    incorrect: number
    extra: number
  } | null>(null)

  useLayoutEffect(() => {
    let created: SessionController
    try {
      created = services.createSession({
        mode: 'study',
        lessonId: lesson.id,
      })
    } catch {
      onInvalidLesson()
      return
    }
    setController(created)
    setPressedCodes(new Set())
    setWrongCode(null)
    lastSelectionRef.current = null
    guideReturnSelectionRef.current = null
    restoreGuideFocusRef.current = false
    setGuideOpen(true)
    onProgressUpdated()
    return () => {
      created.dispose()
    }
  }, [services, lesson.id, onInvalidLesson, onProgressUpdated])

  const subscribe = useCallback(
    (listener: () => void) =>
      controller ? controller.subscribe(listener) : NOOP_SUBSCRIBE(),
    [controller],
  )
  const getSnapshot = useCallback(
    () => (controller ? controller.getSnapshot() : FALLBACK_STUDY_SESSION),
    [controller],
  )

  const session = useSyncExternalStore(subscribe, getSnapshot)
  const isFinished = session.phase === 'finished'

  useEffect(() => {
    const element = textareaRef.current
    if (!controller || !element || isFinished) return
    const unbind = bindTypingInput(element, controller)
    if (focusPendingRef.current) {
      focusPendingRef.current = false
      element.focus()
    }
    return unbind
  }, [controller, bindTypingInput, settings.showInput, isFinished])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        keyboardIntentRef.current = true
      }
    }
    const handlePointerDown = () => {
      keyboardIntentRef.current = false
    }
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current !== null) {
        clearTimeout(wrongTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const prev = lastFeedbackRef.current
    const current = {
      id: session.id,
      committed: session.committed,
      preview: session.preview,
      incorrect: session.metrics.incorrect,
      extra: session.metrics.extra,
    }
    lastFeedbackRef.current = current

    if (!prev || prev.id !== session.id) return
    if (!settings.sound || session.phase === 'finished') return

    const committedChanged = session.committed !== prev.committed
    const previewChanged =
      session.preview !== prev.preview && session.preview !== null
    if (!committedChanged && !previewChanged) return

    const isError =
      session.metrics.incorrect > prev.incorrect ||
      session.metrics.extra > prev.extra
    playKeystrokeSound(isError)
  }, [
    session.id,
    session.phase,
    session.committed,
    session.preview,
    session.metrics.incorrect,
    session.metrics.extra,
    settings.sound,
  ])

  const finishedResult = isFinished ? session.result : null

  useEffect(() => {
    if (!finishedResult) return
    if (savedResultIdsRef.current.has(finishedResult.id)) return
    savedResultIdsRef.current.add(finishedResult.id)
    services.saveProgress(finishedResult)
    onProgressUpdated()
  }, [services, finishedResult, onProgressUpdated])

  const expectedChar = useMemo(
    () => getNextTargetCharacter(session, lesson.language),
    [session, lesson.language],
  )

  const expectedKey = useMemo(
    () => resolveExpectedKey(expectedChar, keyboard),
    [expectedChar, keyboard],
  )

  const keyLabelByCode = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of keyboard) {
      map.set(
        item.code,
        item.code === 'Space' ? strings.charSpaceLabel : item.label,
      )
    }
    return map
  }, [keyboard, strings.charSpaceLabel])

  const totalChars = Math.max(1, session.marks.length)
  const completedCount = session.marks.filter((m) => m !== 'pending').length
  const progressPercent = isFinished
    ? 100
    : Math.min(100, Math.round((completedCount / totalChars) * 100))
  const errorTotal = session.metrics.incorrect + session.metrics.extra
  const studyLines = Math.min(settings.lines, 2) as UserSettings['lines']

  const clearWrongSoon = () => {
    if (wrongTimerRef.current !== null) {
      clearTimeout(wrongTimerRef.current)
    }
    wrongTimerRef.current = setTimeout(() => {
      setWrongCode(null)
    }, 360)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    const code = event.code
    if (code) {
      setPressedCodes((prev) => {
        if (prev.has(code)) return prev
        const next = new Set(prev)
        next.add(code)
        return next
      })
    }

    if (
      !code ||
      IGNORED_PHYSICAL_CODES.has(code) ||
      event.nativeEvent.isComposing ||
      event.key === 'Process' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return
    }

    if (lesson.language === 'en' && expectedKey?.mapping) {
      if (code === expectedKey.mapping.code) {
        setWrongCode(null)
      } else {
        setWrongCode(code)
        clearWrongSoon()
      }
    }
  }

  const handleKeyUp = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    const code = event.code
    if (!code) return
    setPressedCodes((prev) => {
      if (!prev.has(code)) return prev
      const next = new Set(prev)
      next.delete(code)
      return next
    })
  }

  const captureSelection = useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) return
    const start = el.selectionStart ?? el.value.length
    const end = el.selectionEnd ?? el.value.length
    const direction = el.selectionDirection ?? 'none'
    lastSelectionRef.current = { start, end, direction }
  }, [])

  const focusInput = useCallback(() => {
    textareaRef.current?.focus()
  }, [])

  const handleOpenGuide = useCallback(() => {
    const el = textareaRef.current
    if (el && document.activeElement === el) {
      captureSelection(el)
    }
    guideReturnSelectionRef.current = lastSelectionRef.current
    setGuideOpen(true)
  }, [captureSelection])

  const handleCloseGuide = useCallback(() => {
    restoreGuideFocusRef.current = true
    keyboardIntentRef.current = false
    setGuideOpen(false)
  }, [])

  useEffect(() => {
    if (guideOpen || isFinished || !restoreGuideFocusRef.current) return
    restoreGuideFocusRef.current = false
    const el = textareaRef.current
    if (!el) return
    const saved = guideReturnSelectionRef.current
    guideReturnSelectionRef.current = null
    el.focus()
    if (saved) {
      const len = el.value.length
      const start = Math.max(0, Math.min(saved.start, len))
      const end = Math.max(0, Math.min(saved.end, len))
      el.setSelectionRange(start, end, saved.direction)
      lastSelectionRef.current = { start, end, direction: saved.direction }
    }
  }, [guideOpen, isFinished])

  const handleRestart = () => {
    if (!controller) return
    setKeyboardFocused(false)
    setPressedCodes(new Set())
    setWrongCode(null)
    lastSelectionRef.current = null
    guideReturnSelectionRef.current = null
    if (isFinished) {
      focusPendingRef.current = true
      controller.reset()
    } else {
      controller.reset()
      focusInput()
    }
  }

  const inputElement = (
    <textarea
      ref={textareaRef}
      aria-label={strings.studyInputAreaLabel}
      placeholder={
        settings.showInput ? strings.typingInputPlaceholder : undefined
      }
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      rows={settings.showInput ? 1 : 2}
      disabled={!controller || isFinished}
      className={settings.showInput ? 'tp-visible-input' : 'tp-hidden-input'}
      onKeyDown={handleKeyDown}
      onKeyUp={(event) => {
        captureSelection(event.currentTarget)
        handleKeyUp(event)
      }}
      onSelect={(event) => captureSelection(event.currentTarget)}
      onFocus={() => setKeyboardFocused(keyboardIntentRef.current)}
      onBlur={(event) => {
        captureSelection(event.currentTarget)
        setKeyboardFocused(false)
        setPressedCodes(new Set())
        setWrongCode(null)
      }}
    />
  )

  const passed = (finishedResult?.metrics.accuracy ?? 0) >= 95

  return (
    <section
      className="tp-study-stage"
      aria-labelledby="tp-study-lesson-heading"
      data-testid="study-practice-view"
    >
      <header className="tp-study-compact-bar">
        <div className="tp-study-compact-left">
          <button
            type="button"
            className="tp-study-nav-btn"
            onClick={onBackToCatalog}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{strings.studyBackToCatalog}</span>
          </button>

          <div className="tp-study-title-cluster">
            <span className="tp-study-chapter-tag">{chapterTitle}</span>
            <h1 id="tp-study-lesson-heading" className="tp-study-compact-title">
              {lesson.title}
            </h1>
          </div>

          <div
            className="tp-study-key-chips"
            aria-label={strings.studyKeysLabel}
          >
            {lesson.keys.map((code) => (
              <span
                key={code}
                className="tp-study-key-chip"
                data-bump={
                  code === 'KeyF' || code === 'KeyJ' ? 'true' : 'false'
                }
              >
                {keyLabelByCode.get(code) ?? code}
              </span>
            ))}
          </div>
        </div>

        <div className="tp-study-compact-right">
          <div className="tp-study-inline-stats" data-testid="study-live-stats">
            <div className="tp-study-inline-progress">
              <span className="tp-study-inline-label">
                {strings.studyProgressLabel}
              </span>
              <strong className="tp-mono-num text-xs">
                {progressPercent}%
              </strong>
              <div
                className="tp-progress-track tp-progress-track-compact"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={strings.studyProgressLabel}
              >
                <div
                  className="tp-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="tp-study-inline-stat">
              <span className="tp-study-inline-label">WPM</span>
              <strong className="tp-study-inline-val">
                {Math.round(session.metrics.wpm)}
              </strong>
            </div>

            <div className="tp-study-inline-stat">
              <span className="tp-study-inline-label">
                {strings.resultAccuracyLabel}
              </span>
              <strong className="tp-study-inline-val">
                {session.metrics.entered === 0
                  ? '100%'
                  : `${session.metrics.accuracy.toFixed(1)}%`}
              </strong>
            </div>

            <div className="tp-study-inline-stat">
              <span className="tp-study-inline-label">
                {strings.studyErrorsLabel}
              </span>
              <strong
                className="tp-study-inline-val"
                style={{
                  color:
                    errorTotal > 0 ? 'var(--error)' : 'var(--text-primary)',
                }}
              >
                {errorTotal}
              </strong>
            </div>
          </div>

          <div className="tp-study-compact-actions">
            {!isFinished ? (
              <button
                type="button"
                className="tp-study-nav-btn"
                onClick={handleOpenGuide}
              >
                <BookOpen size={15} aria-hidden="true" />
                <span>{strings.studyGuideButton}</span>
              </button>
            ) : null}
            <button
              type="button"
              className="tp-study-nav-btn"
              disabled={!previousLesson}
              aria-label={strings.studyPrevLesson}
              title={strings.studyPrevLesson}
              onClick={() =>
                previousLesson && onNavigateLesson(previousLesson.id)
              }
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span className="tp-study-btn-label">
                {strings.studyPrevLesson}
              </span>
            </button>
            <button
              type="button"
              className="tp-study-nav-btn"
              disabled={!nextLesson}
              aria-label={strings.studyNextLesson}
              title={strings.studyNextLesson}
              onClick={() => nextLesson && onNavigateLesson(nextLesson.id)}
            >
              <span className="tp-study-btn-label">
                {strings.studyNextLesson}
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="tp-study-nav-btn"
              onClick={handleRestart}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>{strings.restart}</span>
            </button>
          </div>
        </div>
      </header>

      <div
        className="tp-study-mobile-notice"
        role="note"
        data-testid="study-mobile-notice"
      >
        <Keyboard size={16} aria-hidden="true" className="shrink-0" />
        <span>{strings.studyMobileNotice}</span>
      </div>

      {isFinished && finishedResult ? (
        <section
          className="tp-result-card tp-study-result-panel"
          data-passed={passed ? 'true' : 'false'}
          data-testid="study-result-view"
        >
          <div className="tp-study-result-head">
            <div className="tp-study-result-badge">
              {passed ? (
                <CheckCircle2
                  size={20}
                  aria-hidden="true"
                  style={{ color: 'var(--success-text)' }}
                />
              ) : (
                <RotateCcw
                  size={20}
                  aria-hidden="true"
                  style={{ color: 'var(--accent)' }}
                />
              )}
              <div>
                <h2 className="tp-section-heading">
                  {passed ? strings.studyPassTitle : strings.studyRetryTitle}
                </h2>
                <p className="tp-section-note">
                  {passed
                    ? strings.studyPassSubtitle
                    : strings.studyRetrySubtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="tp-metric-matrix">
            <div className="tp-metric-cell">
              <span className="tp-metric-cell-label">
                {strings.resultAccuracyLabel}
              </span>
              <span className="tp-metric-cell-value">
                {finishedResult.metrics.accuracy.toFixed(1)}%
              </span>
            </div>
            <div className="tp-metric-cell">
              <span className="tp-metric-cell-label">WPM</span>
              <span className="tp-metric-cell-value">
                {Math.round(finishedResult.metrics.wpm)}
              </span>
            </div>
            <div className="tp-metric-cell">
              <span className="tp-metric-cell-label">
                {strings.studyErrorsLabel}
              </span>
              <span className="tp-metric-cell-value">
                {finishedResult.metrics.incorrect +
                  finishedResult.metrics.extra}
              </span>
            </div>
            <div className="tp-metric-cell">
              <span className="tp-metric-cell-label">
                {strings.studyAttemptsLabel}
              </span>
              <span className="tp-metric-cell-value">
                {progress?.attempts ?? 1}
              </span>
            </div>
            <div className="tp-metric-cell">
              <span className="tp-metric-cell-label">
                {strings.studyBestAccuracyLabel}
              </span>
              <span className="tp-metric-cell-value">
                {`${Math.max(progress?.bestAccuracy ?? 0, finishedResult.metrics.accuracy).toFixed(1)}%`}
              </span>
            </div>
          </div>

          <div className="tp-study-result-actions">
            <button
              type="button"
              className={
                passed
                  ? 'tp-restart-btn'
                  : 'tp-restart-btn tp-restart-btn-primary'
              }
              onClick={handleRestart}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>{strings.studyRetryLesson}</span>
            </button>
            {nextLesson ? (
              <button
                type="button"
                className={
                  passed
                    ? 'tp-restart-btn tp-restart-btn-primary'
                    : 'tp-restart-btn'
                }
                onClick={() => onNavigateLesson(nextLesson.id)}
              >
                <span>{strings.studyNextLesson}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              className="tp-study-nav-btn"
              onClick={onBackToCatalog}
            >
              <span>{strings.studyBackToCatalog}</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="tp-study-prompt-block">
            <div
              className="tp-typing-region"
              data-focused={session.focused ? 'true' : 'false'}
              data-keyboard-focus={keyboardFocused ? 'true' : 'false'}
              onClick={focusInput}
            >
              <TypingPrompt
                session={session}
                language={lesson.language}
                fontSize={settings.fontSize}
                lines={studyLines}
              />
              {!settings.showInput ? inputElement : null}
            </div>

            {settings.showInput ? (
              <div className="tp-visible-input-wrap tp-study-visible-input-wrap">
                {inputElement}
              </div>
            ) : null}

            <div className="tp-focus-slot tp-study-focus-slot">
              {!session.focused && !guideOpen ? (
                <button
                  type="button"
                  tabIndex={-1}
                  className="tp-focus-hint"
                  onClick={focusInput}
                >
                  {strings.blurHint}
                </button>
              ) : null}
            </div>
          </div>

          <VirtualKeyboard
            keyboard={keyboard}
            lessonKeys={lesson.keys}
            expected={expectedKey}
            pressedCodes={pressedCodes}
            wrongCode={wrongCode}
            language={settings.language}
          />

          <HandGuideSvg expected={expectedKey} language={settings.language} />

          <StudyGuideModal
            open={guideOpen}
            lesson={lesson}
            keyboard={keyboard}
            language={settings.language}
            onClose={handleCloseGuide}
          />
        </>
      )}
    </section>
  )
}
