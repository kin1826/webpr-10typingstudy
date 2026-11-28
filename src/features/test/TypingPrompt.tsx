import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import type { Language, TypingSession, UserSettings } from '../../contracts'
import { buildDisplayWords } from './typingDisplay'

const FONT_SIZE_VARS: Record<UserSettings['fontSize'], string> = {
  1: 'var(--typing-size-1)',
  2: 'var(--typing-size-2)',
  3: 'var(--typing-size-3)',
  4: 'var(--typing-size-4)',
  5: 'var(--typing-size-5)',
}

function Caret({
  caretRef,
  preview,
}: {
  caretRef: React.RefObject<HTMLSpanElement | null>
  preview: string | null
}) {
  return (
    <>
      <span ref={caretRef} className="tp-caret" aria-hidden="true" />
      {preview ? (
        <span className="tp-preview-chip" data-testid="ime-preview">
          {preview}
        </span>
      ) : null}
    </>
  )
}

export function TypingPrompt({
  session,
  language,
  fontSize,
  lines,
}: {
  session: TypingSession
  language: Language
  fontSize: UserSettings['fontSize']
  lines: UserSettings['lines']
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const caretRef = useRef<HTMLSpanElement>(null)
  const [scrollY, setScrollY] = useState(0)

  const { words, totalCount } = useMemo(
    () =>
      buildDisplayWords(
        session.target,
        session.committed,
        session.marks,
        language,
      ),
    [session.target, session.committed, session.marks, language],
  )

  const clampedCaret = Math.max(0, Math.min(session.caret, totalCount))

  useLayoutEffect(() => {
    const viewportEl = viewportRef.current
    const caretEl = caretRef.current
    if (!viewportEl || !caretEl) {
      setScrollY(0)
      return
    }
    const computed = getComputedStyle(viewportEl)
    const rawLineHeight = parseFloat(computed.lineHeight)
    const fallbackLineHeight = parseFloat(computed.fontSize) * 1.8
    const lineHeight =
      Number.isFinite(rawLineHeight) && rawLineHeight > 0
        ? rawLineHeight
        : fallbackLineHeight
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) return

    const currentLine = Math.max(
      0,
      Math.floor((caretEl.offsetTop - 2) / lineHeight),
    )
    const targetScrollLine =
      lines === 1 ? currentLine : Math.max(0, currentLine - (lines - 2))
    setScrollY(Math.round(targetScrollLine * lineHeight))
  }, [clampedCaret, fontSize, lines, words])

  const viewportStyle = {
    '--typing-font-size': FONT_SIZE_VARS[fontSize],
    '--typing-lines': String(lines),
  } as CSSProperties

  return (
    <div
      ref={viewportRef}
      className="tp-typing-viewport"
      style={viewportStyle}
      data-testid="typing-viewport"
    >
      <div
        className="tp-typing-flow"
        style={{ transform: `translateY(-${scrollY}px)` }}
      >
        {words.map((word) => {
          const isLastWord = word.wordIndex === words.length - 1
          const activeWord =
            clampedCaret >= word.startIndex &&
            (word.spaceAfter
              ? clampedCaret <= word.spaceAfter.displayIndex
              : clampedCaret <= totalCount)

          const caretAfterWordLetters =
            word.spaceAfter !== null
              ? clampedCaret === word.spaceAfter.displayIndex
              : isLastWord && clampedCaret >= totalCount

          return (
            <span key={word.wordIndex}>
              <span
                className="tp-word"
                data-active={activeWord ? 'true' : 'false'}
              >
                {word.chars.map((item) => (
                  <span key={item.displayIndex}>
                    {clampedCaret === item.displayIndex ? (
                      <Caret caretRef={caretRef} preview={session.preview} />
                    ) : null}
                    <span className="tp-char" data-mark={item.mark}>
                      {item.char}
                    </span>
                  </span>
                ))}
                {caretAfterWordLetters ? (
                  <Caret caretRef={caretRef} preview={session.preview} />
                ) : null}
              </span>
              {word.spaceAfter ? (
                <span
                  className="tp-char tp-space"
                  data-mark={word.spaceAfter.mark}
                >
                  {' '}
                </span>
              ) : null}
            </span>
          )
        })}
      </div>
    </div>
  )
}
