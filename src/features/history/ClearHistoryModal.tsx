import { useEffect, useRef } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { Language } from '../../contracts'
import { getUIStrings } from '../settings'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ClearHistoryModal({
  open,
  targetLanguage,
  uiLanguage,
  onCancel,
  onConfirm,
}: {
  open: boolean
  targetLanguage: Language
  uiLanguage: Language
  onCancel: () => void
  onConfirm: () => void
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)
  const strings = getUIStrings(uiLanguage)

  useEffect(() => {
    if (!open) return
    cancelBtnRef.current?.focus()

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
        onCancel()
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
      const target = event.target as Node | null
      if (root && target && !root.contains(target)) {
        cancelBtnRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('focusin', handleFocusIn, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('focusin', handleFocusIn, true)
    }
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="tp-guide-backdrop" role="presentation" onClick={onCancel}>
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="tp-clear-history-title"
        aria-describedby="tp-clear-history-desc"
        className="tp-guide-modal"
        style={{ maxWidth: '440px' }}
        data-testid="clear-history-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="tp-guide-header">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              size={20}
              aria-hidden="true"
              style={{ color: 'var(--error)', marginTop: '2px', flexShrink: 0 }}
            />
            <div>
              <h2 id="tp-clear-history-title" className="tp-guide-title">
                {strings.historyClearTitle}
              </h2>
              <p id="tp-clear-history-desc" className="tp-guide-subtitle">
                {targetLanguage === 'en'
                  ? strings.historyClearConfirmBodyEn
                  : strings.historyClearConfirmBodyVi}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={strings.historyClearClose}
            className="tp-icon-btn"
            style={{ width: '32px', height: '32px', flexShrink: 0 }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="tp-guide-footer" style={{ justifyContent: 'flex-end' }}>
          <button
            ref={cancelBtnRef}
            type="button"
            className="tp-study-nav-btn"
            onClick={onCancel}
          >
            {strings.historyClearCancel}
          </button>
          <button
            type="button"
            className="tp-restart-btn tp-danger-btn"
            onClick={onConfirm}
          >
            {strings.historyClearConfirm}
          </button>
        </div>
      </section>
    </div>
  )
}
