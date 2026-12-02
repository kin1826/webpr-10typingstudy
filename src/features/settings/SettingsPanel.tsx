import { useEffect, useRef } from 'react'
import { Eye, EyeOff, X } from 'lucide-react'
import { SelectionIndicator } from '../../components/SelectionIndicator'
import { playKeystrokeSound } from '../test/typingSound'
import type { UserSettings } from '../../contracts'
import { getUIStrings } from './strings'

const SCALE_STEPS = [1, 2, 3, 4, 5] as const

export function SettingsPanel({
  id,
  open,
  settings,
  onUpdate,
  onClose,
}: {
  id: string
  open: boolean
  settings: UserSettings
  onUpdate: (patch: Partial<UserSettings>) => void
  onClose: () => void
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const strings = getUIStrings(settings.language)

  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <div
        className="tp-settings-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <section
        id={id}
        role="dialog"
        aria-label={strings.settingsTitle}
        className="tp-settings-panel"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            className="m-0 text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {strings.settingsTitle}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={strings.settingsClose}
            className="tp-icon-btn"
            style={{ width: '32px', height: '32px' }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="tp-settings-field-label">
              {strings.settingSound}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.sound}
              aria-label={strings.settingSound}
              onClick={() => {
                if (!settings.sound)
                  void playKeystrokeSound(settings.soundProfile)
                onUpdate({ sound: !settings.sound })
              }}
              className="tp-segmented tp-sound-switch"
            >
              <SelectionIndicator index={settings.sound ? 1 : 0} />
              <span aria-hidden="true">{strings.off}</span>
              <span aria-hidden="true">{strings.on}</span>
            </button>
          </div>

          <label className="flex items-center justify-between gap-3">
            <span className="tp-settings-field-label">
              {strings.settingSoundProfile}
            </span>
            <select
              className="tp-settings-select"
              value={settings.soundProfile}
              onChange={(event) => {
                const soundProfile =
                  event.target.value === 'red' ? 'red' : 'blue'
                if (settings.sound) void playKeystrokeSound(soundProfile)
                onUpdate({ soundProfile })
              }}
            >
              <option value="blue">{strings.soundProfileNames[0]}</option>
              <option value="red">{strings.soundProfileNames[1]}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              {strings.settingFontSize}
            </span>
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              {strings.fontSizeNames[settings.fontSize - 1]}
            </span>
          </div>
          <div
            role="group"
            aria-label={strings.settingFontSize}
            className="grid grid-cols-5 gap-1.5"
          >
            {SCALE_STEPS.map((step) => {
              const active = settings.fontSize === step
              return (
                <button
                  key={step}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${strings.settingFontSize}: ${strings.fontSizeNames[step - 1]}`}
                  onClick={() => onUpdate({ fontSize: step })}
                  className="py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius-button)',
                    border: active
                      ? '1px solid var(--accent)'
                      : '1px solid var(--border)',
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                    color: active
                      ? 'var(--accent-contrast)'
                      : 'var(--text-primary)',
                  }}
                >
                  {step}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              {strings.settingLines}
            </span>
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              {settings.lines} {strings.lineUnit}
            </span>
          </div>
          <div
            role="group"
            aria-label={strings.settingLines}
            className="grid grid-cols-5 gap-1.5"
          >
            {SCALE_STEPS.map((lineCount) => {
              const active = settings.lines === lineCount
              return (
                <button
                  key={lineCount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ lines: lineCount })}
                  className="py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius-button)',
                    border: active
                      ? '1px solid var(--accent)'
                      : '1px solid var(--border)',
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                    color: active
                      ? 'var(--accent-contrast)'
                      : 'var(--text-primary)',
                  }}
                >
                  {lineCount}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--text-secondary-strong)' }}
            >
              {strings.settingShowInput}
            </span>
            <span
              className="text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              {strings.settingShowInputHint}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showInput}
            aria-label={strings.settingShowInput}
            onClick={() => onUpdate({ showInput: !settings.showInput })}
            className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            style={{
              borderRadius: 'var(--radius-button)',
              border: '1px solid var(--border)',
              backgroundColor: settings.showInput
                ? 'var(--accent)'
                : 'var(--bg)',
              color: settings.showInput
                ? 'var(--accent-contrast)'
                : 'var(--text-primary)',
            }}
          >
            {settings.showInput ? (
              <Eye size={14} aria-hidden="true" />
            ) : (
              <EyeOff size={14} aria-hidden="true" />
            )}
            <span>{settings.showInput ? strings.on : strings.off}</span>
          </button>
        </div>
      </section>
    </>
  )
}
