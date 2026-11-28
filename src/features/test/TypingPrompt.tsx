import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import type { Language, TypingSession, UserSettings } from '../../contracts'
import { graphemes, lockedWordPrefix } from '../../core/typing/text'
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
      {preview ? (
        <span className="tp-preview-chip" data-testid="ime-preview">
          {preview}
        </span>
      ) : null}
      <span ref={caretRef} className="tp-caret-anchor" aria-hidden="true" />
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
  const [caret, setCaret] = useState({ x: 0, y: 0, line: 0, scrollY: 0 })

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

  // The adapter supplies a full textarea snapshot, including earlier words.
  const draft = session.preview?.slice(
    lockedWordPrefix(session.committed).length,
  )
  const draftLength = draft ? graphemes(draft).length : 0

  useLayoutEffect(() => {
    const viewportEl = viewportRef.current
    const caretEl = caretRef.current
    if (!viewportEl || !caretEl) return

    function measure(viewport: HTMLElement, anchor: HTMLElement) {
      const lineHeight = parseFloat(getComputedStyle(viewport).lineHeight)
      if (!(lineHeight > 0)) return
      const x = anchor.offsetLeft
      const y = anchor.offsetTop
      const line = Math.max(0, Math.floor((y - 2) / lineHeight))
      const firstLine = lines === 1 ? line : Math.max(0, line - (lines - 2))
      const scrollY = Math.round(firstLine * lineHeight)
      setCaret((previous) =>
        previous.x === x &&
        previous.y === y &&
        previous.scrollY === scrollY &&
        previous.line === line
          ? previous
          : { x, y, line, scrollY },
      )
    }

    measure(viewportEl, caretEl)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measure(viewportEl, caretEl))
    observer.observe(viewportEl)
    return () => observer.disconnect()
  }, [clampedCaret, fontSize, lines, words, session.preview])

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
        style={{ transform: `translateY(${-caret.scrollY}px)` }}
      >
        <span
          key={`${session.id}-${caret.line}`}
          className="tp-caret"
          aria-hidden="true"
          style={{ transform: `translate(${caret.x}px, ${caret.y}px)` }}
        />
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
                {activeWord && draft !== undefined ? (
                  <Caret caretRef={caretRef} preview={draft} />
                ) : null}
                {word.chars.slice(activeWord ? draftLength : 0).map((item) => (
                  <span key={item.displayIndex}>
                    {draft === undefined &&
                    clampedCaret === item.displayIndex ? (
                      <Caret caretRef={caretRef} preview={session.preview} />
                    ) : null}
                    <span className="tp-char" data-mark={item.mark}>
                      {item.char}
                    </span>
                  </span>
                ))}
                {draft === undefined && caretAfterWordLetters ? (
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
