import { bindTypingInput } from '../../services/input'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { RotateCcw } from 'lucide-react'
import { useServices } from '../../app/services'
import type { SessionController, TypingSession } from '../../contracts'
import { getUIStrings, useAppSettings } from '../settings'
import { TestResultView } from './TestResultView'
import { TypingPrompt } from './TypingPrompt'
import { playKeystrokeSound } from './typingSound'

const FALLBACK_SESSION: TypingSession = {
  id: 'init',
  phase: 'ready',
  config: { mode: 'test', language: 'vi' },
  target: '',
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
  marks: [],
  result: null,
}

const NOOP_SUBSCRIBE = () => () => {}

export function TestView() {
  const services = useServices()
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  const [controller, setController] = useState<SessionController | null>(null)

  useLayoutEffect(() => {
    const nextController = services.createSession({
      mode: 'test',
      language: settings.language,
    })
    setController(nextController)
    return () => {
      nextController.dispose()
    }
  }, [services, settings.language])

  const subscribe = useCallback(
    (listener: () => void) =>
      controller ? controller.subscribe(listener) : NOOP_SUBSCRIBE(),
    [controller],
  )
  const getSnapshot = useCallback(
    () => (controller ? controller.getSnapshot() : FALLBACK_SESSION),
    [controller],
  )

  const session = useSyncExternalStore(subscribe, getSnapshot)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const keyboardIntentRef = useRef(false)
  const focusPendingRef = useRef(false)
  const savedResultIdsRef = useRef(new Set<string>())
  const lastFeedbackRef = useRef<{
    id: string
    committed: string
    preview: string | null
  } | null>(null)

  const [keyboardFocused, setKeyboardFocused] = useState(false)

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
  }, [controller, settings.showInput, isFinished])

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
    const prev = lastFeedbackRef.current
    const current = {
      id: session.id,
      committed: session.committed,
      preview: session.preview,
    }
    lastFeedbackRef.current = current

    if (!prev || prev.id !== session.id) return
    if (!settings.sound || session.phase === 'finished') return

    const committedChanged = session.committed !== prev.committed
    const previewChanged =
      session.preview !== prev.preview && session.preview !== null
    if (!committedChanged && !previewChanged) return

    playKeystrokeSound(settings.soundProfile)
  }, [
    session.id,
    session.phase,
    session.committed,
    session.preview,
    settings.sound,
    settings.soundProfile,
  ])

  const finishedResult = isFinished ? session.result : null

  const previousBest = useMemo(
    () =>
      finishedResult
        ? services.getPersonalBest(finishedResult.language, finishedResult.id)
        : null,
    [services, finishedResult],
  )

  useEffect(() => {
    if (!finishedResult) return
    if (savedResultIdsRef.current.has(finishedResult.id)) return
    savedResultIdsRef.current.add(finishedResult.id)
    services.saveResult(finishedResult)
  }, [services, finishedResult])

  const remainingSeconds = Math.max(
    0,
    Math.ceil((session.remainingMs ?? 60000) / 1000),
  )

  const errors =
    session.metrics.incorrect + session.metrics.extra + session.metrics.skipped

  const focusInput = () => {
    textareaRef.current?.focus()
  }

  const handleRestart = () => {
    if (!controller) return
    setKeyboardFocused(false)
    if (isFinished) {
      focusPendingRef.current = true
      controller.reset()
    } else {
      controller.reset()
      textareaRef.current?.focus()
    }
  }

  if (isFinished && finishedResult) {
    return (
      <TestResultView
        result={finishedResult}
        previousBest={previousBest}
        onRestart={handleRestart}
      />
    )
  }

  const inputElement = (
    <textarea
      ref={textareaRef}
      aria-label={strings.typingAreaLabel}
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
      onFocus={() => setKeyboardFocused(keyboardIntentRef.current)}
      onBlur={() => setKeyboardFocused(false)}
    />
  )

  return (
    <section className="tp-test-stage" aria-labelledby="tp-test-heading">
      <h1 id="tp-test-heading" className="sr-only">
        {strings.navTest}
      </h1>

      <div className="tp-test-status">
        <p
          className="tp-timer"
          data-phase={session.phase}
          aria-label={`${remainingSeconds}s`}
          data-testid="test-timer"
        >
          {remainingSeconds}
        </p>
        <p className="tp-test-errors" data-testid="test-errors">
          {strings.studyErrorsLabel}{' '}
          <span className="tp-mono-num">{errors}</span>
        </p>
      </div>

      <div
        className="tp-typing-region"
        data-focused={session.focused ? 'true' : 'false'}
        data-keyboard-focus={keyboardFocused ? 'true' : 'false'}
        onClick={focusInput}
      >
        <TypingPrompt
          session={session}
          language={settings.language}
          fontSize={settings.fontSize}
          lines={settings.lines}
        />
        {!settings.showInput ? inputElement : null}
      </div>

      {settings.showInput ? (
        <div className="tp-visible-input-wrap">{inputElement}</div>
      ) : null}

      <div className="tp-focus-slot">
        {!session.focused && !isFinished ? (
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

      <div className="tp-actions">
        <button
          type="button"
          className="tp-restart-btn"
          onClick={handleRestart}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>{strings.restart}</span>
        </button>
        <p className="tp-shortcut-note">{strings.tabHint}</p>
      </div>
    </section>
  )
}
