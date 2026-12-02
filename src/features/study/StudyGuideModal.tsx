import { useEffect, useMemo, useRef } from 'react'
import { X } from 'lucide-react'
import { FINGER_CODE_NUMBER, FINGER_COLOR_VAR } from '../../components/keyboard'
import type { KeyboardMapping, Language, Lesson } from '../../contracts'
import { getUIStrings } from '../settings'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function StudyGuideModal({
  open,
  lesson,
  keyboard,
  language,
  onClose,
}: {
  open: boolean
  lesson: Lesson
  keyboard: readonly KeyboardMapping[]
  language: Language
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const startBtnRef = useRef<HTMLButtonElement>(null)
  const strings = getUIStrings(language)

  useEffect(() => {
    if (!open) return
    startBtnRef.current?.focus()

    const getFocusables = () => {
      const root = dialogRef.current
      if (!root) return []
      return Array.from(
        root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.getAttribute('aria-hidden') !== 'true')
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
        return
      }

      if (event.key === 'Tab') {
        const focusables = getFocusables()
        if (focusables.length === 0) {
          event.preventDefault()
          return
        }
        event.preventDefault()
        event.stopPropagation()
        const active = document.activeElement as HTMLElement | null
        const index = active ? focusables.indexOf(active) : -1
        const nextIndex = event.shiftKey
          ? index <= 0
            ? focusables.length - 1
            : index - 1
          : index === -1 || index >= focusables.length - 1
            ? 0
            : index + 1
        focusables[nextIndex]?.focus()
      }
    }

    const handleFocusIn = (event: FocusEvent) => {
      const root = dialogRef.current
      if (!root) return
      const target = event.target as Node | null
      if (target && !root.contains(target)) {
        startBtnRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('focusin', handleFocusIn, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('focusin', handleFocusIn, true)
    }
  }, [open, onClose])

  const keyGuidanceList = useMemo(() => {
    const byCode = new Map(keyboard.map((item) => [item.code, item]))
    return lesson.keys.map((code) => {
      const mapping = byCode.get(code)
      const label =
        code === 'Space' ? strings.charSpaceLabel : (mapping?.label ?? code)
      const handText = !mapping
        ? null
        : mapping.hand === 'left'
          ? strings.studyHandLeft
          : mapping.hand === 'right'
            ? strings.studyHandRight
            : strings.studyHandEither
      const fingerText = mapping ? strings.studyFingers[mapping.finger] : null
      return {
        code,
        label,
        finger: mapping?.finger ?? null,
        handText,
        fingerText,
        bump: code === 'KeyF' || code === 'KeyJ',
      }
    })
  }, [
    keyboard,
    lesson.keys,
    strings.charSpaceLabel,
    strings.studyFingers,
    strings.studyHandEither,
    strings.studyHandLeft,
    strings.studyHandRight,
  ])

  if (!open) return null

  const usesFj = lesson.keys.includes('KeyF') || lesson.keys.includes('KeyJ')
  const exampleStage = lesson.stages[0] ?? ''

  return (
    <div className="tp-guide-backdrop" role="presentation" onClick={onClose}>
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tp-guide-title"
        className="tp-guide-modal"
        data-testid="study-guide-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="tp-guide-header">
          <div>
            <h2 id="tp-guide-title" className="tp-guide-title">
              {strings.studyGuideTitlePrefix}
            </h2>
            <p className="tp-guide-lesson-name">{lesson.title}</p>
            <p className="tp-guide-subtitle">{lesson.instruction}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.studyGuideClose}
            className="tp-icon-btn"
            style={{ width: '34px', height: '34px', flexShrink: 0 }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <ol className="tp-guide-steps">
          <li className="tp-guide-step">
            <span className="tp-guide-step-num" aria-hidden="true">
              1
            </span>
            <div className="tp-guide-step-body">
              <strong className="tp-guide-step-title">
                {strings.studyGuideStep1Title}
              </strong>
              <p className="tp-guide-step-text">
                {usesFj
                  ? strings.studyGuideStep1BodyFj
                  : strings.studyGuideStep1BodyGeneral}
              </p>
            </div>
          </li>

          <li className="tp-guide-step">
            <span className="tp-guide-step-num" aria-hidden="true">
              2
            </span>
            <div className="tp-guide-step-body">
              <strong className="tp-guide-step-title">
                {strings.studyGuideStep2Title}
              </strong>
              <ul className="tp-guide-key-list">
                {keyGuidanceList.map((item) => (
                  <li key={item.code} className="tp-guide-key-row">
                    <span
                      className="tp-study-key-chip"
                      data-bump={item.bump ? 'true' : 'false'}
                    >
                      {item.label}
                    </span>
                    {item.finger && item.handText && item.fingerText ? (
                      <span className="tp-guide-key-finger">
                        <span
                          className="tp-hand-finger-num"
                          style={{
                            borderColor: FINGER_COLOR_VAR[item.finger],
                          }}
                        >
                          {FINGER_CODE_NUMBER[item.finger]}
                        </span>
                        <span>
                          {item.handText} — {item.fingerText}
                        </span>
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </li>

          {exampleStage ? (
            <li className="tp-guide-step">
              <span className="tp-guide-step-num" aria-hidden="true">
                3
              </span>
              <div className="tp-guide-step-body">
                <strong className="tp-guide-step-title">
                  {strings.studyGuideStep3Title}
                </strong>
                <p className="tp-guide-step-text">
                  {strings.studyGuideConfirmGroups}{' '}
                  {strings.studyGuideStep3Prefix}
                </p>
                <code className="tp-guide-example" data-testid="guide-example">
                  {exampleStage}
                </code>
              </div>
            </li>
          ) : null}
        </ol>

        <div className="tp-guide-footer">
          <span className="tp-guide-esc-hint">{strings.studyGuideEscHint}</span>
          <button
            ref={startBtnRef}
            type="button"
            className="tp-restart-btn tp-restart-btn-primary"
            onClick={onClose}
          >
            {strings.studyGuideStart}
          </button>
        </div>
      </section>
    </div>
  )
}
