import { useMemo } from 'react'
import type { KeyboardMapping, Language } from '../../contracts'
import { getUIStrings } from '../../features/settings'
import {
  FINGER_COLOR_VAR,
  QWERTY_ROWS,
  type ExpectedKeyTarget,
} from './fingerTokens'

export function VirtualKeyboard({
  keyboard,
  lessonKeys,
  expected,
  pressedCodes,
  wrongCode,
  language,
}: {
  keyboard: readonly KeyboardMapping[]
  lessonKeys: readonly string[]
  expected: ExpectedKeyTarget | null
  pressedCodes: ReadonlySet<string>
  wrongCode: string | null
  language: Language
}) {
  const strings = getUIStrings(language)

  const mappingByCode = useMemo(() => {
    const map = new Map<string, KeyboardMapping>()
    for (const item of keyboard) {
      map.set(item.code, item)
    }
    return map
  }, [keyboard])

  const lessonKeySet = useMemo(() => new Set(lessonKeys), [lessonKeys])

  return (
    <section
      className="tp-kbd-wrap"
      aria-label={strings.studyKeyboardLabel}
      data-testid="virtual-keyboard"
    >
      <div className="tp-kbd-board">
        {QWERTY_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={
              rowIndex === QWERTY_ROWS.length - 1
                ? 'tp-kbd-row tp-kbd-row-space'
                : 'tp-kbd-row'
            }
          >
            {row.map((slot) => {
              const mapping = mappingByCode.get(slot.code)
              const finger = mapping?.finger
              const isTarget =
                expected?.mapping?.code === slot.code ||
                expected?.shiftCode === slot.code
              const isInLesson = lessonKeySet.has(slot.code)
              const isPressed = pressedCodes.has(slot.code)
              const isWrong = wrongCode === slot.code

              const state = isWrong
                ? 'wrong'
                : isTarget
                  ? 'target'
                  : isPressed
                    ? 'pressed'
                    : isInLesson
                      ? 'lesson'
                      : 'idle'

              const label =
                slot.code === 'Space'
                  ? strings.charSpaceLabel
                  : (mapping?.label ?? slot.fallbackLabel)
              const shifted =
                mapping &&
                !slot.isModifier &&
                mapping.shifted !== mapping.label &&
                !/^Key[A-Z]$/.test(slot.code)
                  ? mapping.shifted
                  : null

              const fingerColor = finger ? FINGER_COLOR_VAR[finger] : undefined

              return (
                <div
                  key={slot.code}
                  data-key-code={slot.code}
                  data-key-state={state}
                  data-pressed={isPressed ? 'true' : 'false'}
                  data-in-lesson={isInLesson ? 'true' : 'false'}
                  data-tactile-bump={slot.tactileBump ? 'true' : 'false'}
                  data-finger={finger ?? 'none'}
                  style={{
                    flexGrow: slot.widthUnits,
                    flexBasis: 0,
                    ['--key-finger-color' as string]: fingerColor,
                  }}
                  className="tp-kbd-key"
                  aria-label={
                    slot.tactileBump
                      ? `${label} (${strings.studyTactileBumpHint})`
                      : label
                  }
                >
                  {shifted ? (
                    <span className="tp-kbd-shifted" aria-hidden="true">
                      {shifted}
                    </span>
                  ) : null}
                  <span className="tp-kbd-label">{label}</span>
                  {slot.tactileBump ? (
                    <span className="tp-kbd-bump" aria-hidden="true" />
                  ) : null}
                  {isTarget ? (
                    <span className="tp-kbd-badge-dot" aria-hidden="true" />
                  ) : null}
                  {isWrong ? (
                    <span className="tp-kbd-badge-wrong" aria-hidden="true">
                      ×
                    </span>
                  ) : null}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="tp-kbd-legend">
        <span className="tp-kbd-legend-item">
          <span className="tp-kbd-swatch tp-kbd-swatch-target" />
          {strings.studyLegendNext}
        </span>
        <span className="tp-kbd-legend-item">
          <span className="tp-kbd-swatch tp-kbd-swatch-lesson" />
          {strings.studyLegendLesson}
        </span>
        <span className="tp-kbd-legend-item">
          <span className="tp-kbd-swatch tp-kbd-swatch-pressed" />
          {strings.studyLegendPressed}
        </span>
        <span className="tp-kbd-legend-item">
          <span className="tp-kbd-swatch tp-kbd-swatch-wrong" />
          {strings.studyLegendWrong}
        </span>
      </div>
    </section>
  )
}

