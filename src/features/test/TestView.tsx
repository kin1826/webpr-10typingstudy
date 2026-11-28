import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type DragEvent,
} from 'react'
import { RotateCcw } from 'lucide-react'
import { useServices } from '../../app/services'
import { getUIStrings, useAppSettings } from '../settings'
import { TypingPrompt } from './TypingPrompt'

export function TestView() {
  const services = useServices()
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  const controller = useMemo(
    () => services.createSession({ mode: 'test', language: settings.language }),
    [services, settings.language],
  )

  useEffect(() => {
    return () => {
      controller.dispose()
    }
  }, [controller])

  const session = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
  )

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const keyboardIntentRef = useRef(false)
  const composingRef = useRef(false)
  const [keyboardFocused, setKeyboardFocused] = useState(false)
  const [draftValue, setDraftValue] = useState(session.committed)

  useEffect(() => {
    if (!composingRef.current) {
      setDraftValue(session.committed)
    }
  }, [session.committed, session.id])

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

  const remainingSeconds = Math.max(
    0,
    Math.ceil((session.remainingMs ?? 60000) / 1000),
  )

  const focusInput = () => {
    textareaRef.current?.focus()
  }

  const handlePasteOrDrop = (
    event: ClipboardEvent<HTMLTextAreaElement> | DragEvent<HTMLTextAreaElement>,
  ) => {
    event.preventDefault()
  }

  const handleRestart = () => {
    composingRef.current = false
    controller.reset()
    setDraftValue('')
    textareaRef.current?.focus()
  }

  const inputElement = (
    <textarea
      ref={textareaRef}
      value={draftValue}
      aria-label={strings.typingAreaLabel}
      placeholder={
        settings.showInput ? strings.typingInputPlaceholder : undefined
      }
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      rows={settings.showInput ? 1 : 3}
      disabled={session.phase === 'finished'}
      className={settings.showInput ? 'tp-visible-input' : 'tp-hidden-input'}
      onPaste={handlePasteOrDrop}
      onDrop={handlePasteOrDrop}
      onFocus={() => {
        setKeyboardFocused(keyboardIntentRef.current)
        controller.dispatch({ type: 'focus', focused: true })
      }}
      onBlur={() => {
        setKeyboardFocused(false)
        controller.dispatch({ type: 'focus', focused: false })
      }}
      onCompositionStart={(event) => {
        composingRef.current = true
        controller.dispatch({
          type: 'composition',
          value: event.currentTarget.value,
        })
      }}
      onCompositionUpdate={(event) => {
        controller.dispatch({
          type: 'composition',
          value: event.currentTarget.value,
        })
      }}
      onCompositionEnd={(event) => {
        composingRef.current = false
        const val = event.currentTarget.value
        setDraftValue(val)
        controller.dispatch({ type: 'commit', value: val })
      }}
      onChange={(event) => {
        const val = event.currentTarget.value
        setDraftValue(val)
        if (composingRef.current) {
          controller.dispatch({ type: 'composition', value: val })
        } else {
          controller.dispatch({ type: 'commit', value: val })
        }
      }}
    />
  )

  return (
    <section className="tp-test-stage" aria-labelledby="tp-test-heading">
      <h1 id="tp-test-heading" className="sr-only">
        {strings.navTest}
      </h1>

      <p
        className="tp-timer"
        data-phase={session.phase}
        aria-label={`${remainingSeconds}s`}
        data-testid="test-timer"
      >
        {remainingSeconds}
      </p>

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
        {!session.focused && session.phase !== 'finished' ? (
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

      {session.phase === 'finished' && session.result ? (
        <section
          aria-label={strings.resultSummary}
          className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4"
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div>
            <div
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              WPM
            </div>
            <div
              className="text-2xl font-semibold"
              style={{
                fontFamily: 'var(--font-mono)',
                fontVariantNumeric: 'tabular-nums',
                color: 'var(--accent)',
              }}
            >
              {Math.round(session.result.metrics.wpm)}
            </div>
          </div>
          <div>
            <div
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              Accuracy
            </div>
            <div
              className="text-2xl font-semibold"
              style={{
                fontFamily: 'var(--font-mono)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {session.result.metrics.accuracy.toFixed(1)}%
            </div>
          </div>
          <div>
            <div
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              CPM
            </div>
            <div
              className="text-2xl font-semibold"
              style={{
                fontFamily: 'var(--font-mono)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {Math.round(session.result.metrics.cpm)}
            </div>
          </div>
          <div>
            <div
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              Consistency
            </div>
            <div
              className="text-2xl font-semibold"
              style={{
                fontFamily: 'var(--font-mono)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {Math.round(session.result.metrics.consistency)}%
            </div>
          </div>
        </section>
      ) : null}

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
