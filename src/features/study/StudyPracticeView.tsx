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
} from '../../contracts'
import { getUIStrings, useAppSettings } from '../settings'
import { TypingPrompt, playKeystrokeSound } from '../test'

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

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const keyboardIntentRef = useRef(false)
  const focusPendingRef = useRef(false)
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

  const focusInput = () => {
    textareaRef.current?.focus()
  }

  const handleRestart = () => {
    if (!controller) return
    setKeyboardFocused(false)
    setPressedCodes(new Set())
    setWrongCode(null)
    if (isFinished) {
      focusPendingRef.current = true
      controller.reset()
    } else {
      controller.reset()
      textareaRef.current?.focus()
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
      rows={settings.showInput ? 1 : 3}
      disabled={!controller || isFinished}
      className={settings.showInput ? 'tp-visible-input' : 'tp-hidden-input'}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onFocus={() => setKeyboardFocused(keyboardIntentRef.current)}
      onBlur={() => {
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
      <div className="tp-study-topbar">
        <button
          type="button"
          className="tp-study-nav-btn"
          onClick={onBackToCatalog}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{strings.studyBackToCatalog}</span>
        </button>

        <div className="tp-study-topbar-actions">
          <button
            type="button"
            className="tp-study-nav-btn"
            disabled={!previousLesson}
            onClick={() =>
              previousLesson && onNavigateLesson(previousLesson.id)
            }
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{strings.studyPrevLesson}</span>
          </button>
          <button
            type="button"
            className="tp-study-nav-btn"
            disabled={!nextLesson}
            onClick={() => nextLesson && onNavigateLesson(nextLesson.id)}
          >
            <span>{strings.studyNextLesson}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="tp-restart-btn"
            onClick={handleRestart}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>{strings.restart}</span>
          </button>
        </div>
      </div>

      <div
        className="tp-study-mobile-notice"
        role="note"
        data-testid="study-mobile-notice"
      >
        <Keyboard size={16} aria-hidden="true" className="shrink-0" />
        <span>{strings.studyMobileNotice}</span>
      </div>

      <header className="tp-study-lesson-header">
        <div className="tp-study-lesson-heading-group">
          <span className="tp-study-chapter-tag">{chapterTitle}</span>
          <h1 id="tp-study-lesson-heading" className="tp-study-title">
            {lesson.title}
          </h1>
          <p className="tp-study-subtitle">{lesson.instruction}</p>
        </div>
        <div className="tp-study-key-chips" aria-label={strings.studyKeysLabel}>
          {lesson.keys.map((code) => (
            <span
              key={code}
              className="tp-study-key-chip"
              data-bump={code === 'KeyF' || code === 'KeyJ' ? 'true' : 'false'}
            >
              {keyLabelByCode.get(code) ?? code}
            </span>
          ))}
        </div>
      </header>

      <div className="tp-study-telemetry" data-testid="study-live-stats">
        <div className="tp-study-progress-block">
          <div className="tp-study-progress-row">
            <span>{strings.studyProgressLabel}</span>
            <strong className="tp-mono-num">{progressPercent}%</strong>
          </div>
          <div
            className="tp-progress-track"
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

        <div className="tp-study-metric-pills">
          <div className="tp-study-stat-item">
            <span className="tp-study-stat-label">WPM</span>
            <strong className="tp-study-stat-value">
              {Math.round(session.metrics.wpm)}
            </strong>
          </div>
          <div className="tp-study-stat-item">
            <span className="tp-study-stat-label">
              {strings.resultAccuracyLabel}
            </span>
            <strong className="tp-study-stat-value">
              {session.metrics.entered === 0
                ? '100%'
                : `${session.metrics.accuracy.toFixed(1)}%`}
            </strong>
          </div>
          <div className="tp-study-stat-item">
            <span className="tp-study-stat-label">
              {strings.studyErrorsLabel}
            </span>
            <strong
              className="tp-study-stat-value"
              style={{
                color: errorTotal > 0 ? 'var(--error)' : 'var(--text-primary)',
              }}
            >
              {errorTotal}
            </strong>
          </div>
        </div>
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
              lines={settings.lines}
            />
            {!settings.showInput ? inputElement : null}
          </div>

          {settings.showInput ? (
            <div className="tp-visible-input-wrap">{inputElement}</div>
          ) : null}

          <div className="tp-focus-slot">
            {!session.focused ? (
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

          <VirtualKeyboard
            keyboard={keyboard}
            lessonKeys={lesson.keys}
            expected={expectedKey}
            pressedCodes={pressedCodes}
            wrongCode={wrongCode}
            language={settings.language}
          />

          <HandGuideSvg expected={expectedKey} language={settings.language} />
        </>
      )}
    </section>
  )
}
