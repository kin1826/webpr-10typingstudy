import type { Finger, Language } from '../../contracts'
import { getUIStrings } from '../../features/settings'
import {
  FINGER_CODE_NUMBER,
  FINGER_COLOR_VAR,
  type ExpectedKeyTarget,
} from './fingerTokens'

interface FingerGeometry {
  id: string
  hand: 'left' | 'right'
  finger: Finger
  d: string
  tipCx: number
  tipCy: number
  labelX: number
  labelY: number
}

const LEFT_FINGERS: readonly FingerGeometry[] = [
  {
    id: 'left-pinky',
    hand: 'left',
    finger: 'pinky',
    d: 'M24 102 L24 54 C24 46 36 46 36 54 L36 102 Z',
    tipCx: 30,
    tipCy: 54,
    labelX: 30,
    labelY: 36,
  },
  {
    id: 'left-ring',
    hand: 'left',
    finger: 'ring',
    d: 'M44 96 L44 36 C44 28 57 28 57 36 L57 96 Z',
    tipCx: 50.5,
    tipCy: 36,
    labelX: 50.5,
    labelY: 19,
  },
  {
    id: 'left-middle',
    hand: 'left',
    finger: 'middle',
    d: 'M65 94 L65 26 C65 18 79 18 79 26 L79 94 Z',
    tipCx: 72,
    tipCy: 26,
    labelX: 72,
    labelY: 10,
  },
  {
    id: 'left-index',
    hand: 'left',
    finger: 'index',
    d: 'M87 96 L87 38 C87 30 101 30 101 38 L101 96 Z',
    tipCx: 94,
    tipCy: 38,
    labelX: 94,
    labelY: 21,
  },
  {
    id: 'left-thumb',
    hand: 'left',
    finger: 'thumb',
    d: 'M105 112 L134 94 C141 90 148 100 140 106 L112 126 Z',
    tipCx: 135,
    tipCy: 99,
    labelX: 146,
    labelY: 88,
  },
]

const RIGHT_FINGERS: readonly FingerGeometry[] = [
  {
    id: 'right-thumb',
    hand: 'right',
    finger: 'thumb',
    d: 'M255 112 L226 94 C219 90 212 100 220 106 L248 126 Z',
    tipCx: 225,
    tipCy: 99,
    labelX: 214,
    labelY: 88,
  },
  {
    id: 'right-index',
    hand: 'right',
    finger: 'index',
    d: 'M259 96 L259 38 C259 30 273 30 273 38 L273 96 Z',
    tipCx: 266,
    tipCy: 38,
    labelX: 266,
    labelY: 21,
  },
  {
    id: 'right-middle',
    hand: 'right',
    finger: 'middle',
    d: 'M281 94 L281 26 C281 18 295 18 295 26 L295 94 Z',
    tipCx: 288,
    tipCy: 26,
    labelX: 288,
    labelY: 10,
  },
  {
    id: 'right-ring',
    hand: 'right',
    finger: 'ring',
    d: 'M303 96 L303 36 C303 28 316 28 316 36 L316 96 Z',
    tipCx: 309.5,
    tipCy: 36,
    labelX: 309.5,
    labelY: 19,
  },
  {
    id: 'right-pinky',
    hand: 'right',
    finger: 'pinky',
    d: 'M324 102 L324 54 C324 46 336 46 336 54 L336 102 Z',
    tipCx: 330,
    tipCy: 54,
    labelX: 330,
    labelY: 36,
  },
]

const ALL_FINGERS = [...LEFT_FINGERS, ...RIGHT_FINGERS]

function isFingerRecommended(
  item: FingerGeometry,
  expected: ExpectedKeyTarget | null,
): boolean {
  const mapping = expected?.mapping
  if (!mapping) return false
  if (expected?.shiftCode === 'ShiftLeft' && item.id === 'left-pinky')
    return true
  if (expected?.shiftCode === 'ShiftRight' && item.id === 'right-pinky')
    return true
  if (mapping.finger !== item.finger) return false
  if (mapping.hand === 'either') return true
  return mapping.hand === item.hand
}

export function HandGuideSvg({
  expected,
  language,
}: {
  expected: ExpectedKeyTarget | null
  language: Language
}) {
  const strings = getUIStrings(language)
  const mapping = expected?.mapping ?? null

  const handText = mapping
    ? mapping.hand === 'left'
      ? strings.studyHandLeft
      : mapping.hand === 'right'
        ? strings.studyHandRight
        : strings.studyHandEither
    : null

  const keyLabel = mapping
    ? mapping.code === 'Space'
      ? strings.charSpaceLabel
      : expected?.character || mapping.label
    : null

  const fingerText = mapping ? strings.studyFingers[mapping.finger] : null

  return (
    <section
      className="tp-hands-wrap"
      aria-label={strings.studyHandsLabel}
      data-testid="hand-guide"
    >
      <div className="tp-hands-guidance" data-testid="hand-guidance-banner">
        {mapping && handText && fingerText && keyLabel ? (
          <>
            <span
              className="tp-hand-finger-pill"
              style={{
                borderColor: FINGER_COLOR_VAR[mapping.finger],
              }}
            >
              <span
                className="tp-hand-finger-num"
                style={{ borderColor: FINGER_COLOR_VAR[mapping.finger] }}
              >
                {FINGER_CODE_NUMBER[mapping.finger]}
              </span>
              <span>
                {handText} — {fingerText}
              </span>
            </span>
            <span className="tp-hand-key-callout">
              {strings.studyTargetKeyPrefix}:{' '}
              <strong className="tp-mono-num">{keyLabel}</strong>
              {mapping.code === 'KeyF' || mapping.code === 'KeyJ'
                ? ` (${strings.studyTactileBumpHint})`
                : ''}
              {expected?.shiftCode ? `, ${strings.studyShiftHint}` : ''}
            </span>
          </>
        ) : null}
      </div>

      <svg
        viewBox="0 0 360 154"
        className="tp-hands-svg"
        role="img"
        aria-label={
          mapping && handText && fingerText
            ? `${handText} ${fingerText}`
            : strings.studyHandsLabel
        }
      >
        {/* Left palm */}
        <path
          d="M24 98 C24 88 102 88 106 102 L114 126 C110 140 94 146 65 146 C38 146 24 134 24 114 Z"
          className="tp-hand-palm"
        />
        {/* Right palm */}
        <path
          d="M336 98 C336 88 258 88 254 102 L246 126 C250 140 266 146 295 146 C322 146 336 134 336 114 Z"
          className="tp-hand-palm"
        />

        {ALL_FINGERS.map((item) => {
          const active = isFingerRecommended(item, expected)
          const color = FINGER_COLOR_VAR[item.finger]
          return (
            <g
              key={item.id}
              data-finger-id={item.id}
              data-active={active ? 'true' : 'false'}
              className="tp-hand-finger"
            >
              <path
                d={item.d}
                style={{
                  fill: active ? color : 'var(--surface)',
                  stroke: active ? 'var(--text-primary)' : color,
                }}
                strokeWidth={active ? 2.25 : 1.5}
              />
              {active ? (
                <circle
                  cx={item.tipCx}
                  cy={item.tipCy}
                  r={7.5}
                  fill="none"
                  stroke="var(--text-primary)"
                  strokeWidth={1.75}
                  strokeDasharray="2 2"
                />
              ) : null}
              <text
                x={item.labelX}
                y={item.labelY}
                textAnchor="middle"
                className={
                  active ? 'tp-hand-num-label is-active' : 'tp-hand-num-label'
                }
              >
                {FINGER_CODE_NUMBER[item.finger]}
              </text>
            </g>
          )
        })}
      </svg>
    </section>
  )
}
