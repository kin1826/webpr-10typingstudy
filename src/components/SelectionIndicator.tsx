import { useLayoutEffect, useRef, type CSSProperties } from 'react'

function segmentOffset(index: number) {
  return `${index * 100}%`
}

export function SelectionIndicator({ index }: { index: number }) {
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const previousIndexRef = useRef(index)
  const animationRef = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    const previousIndex = previousIndexRef.current
    previousIndexRef.current = index
    const indicator = indicatorRef.current
    const animation = animationRef.current

    if (
      !indicator?.animate ||
      previousIndex < 0 ||
      index < 0 ||
      previousIndex === index ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      animation?.cancel()
      return
    }

    // Retarget a quick second click from the indicator's current position.
    const running = animation?.playState === 'running'
    const current = running ? getComputedStyle(indicator) : null
    const from = current?.translate || segmentOffset(previousIndex)
    const scale = current?.scale || '1'
    const to = segmentOffset(index)
    animation?.cancel()
    animationRef.current = indicator.animate(
      [
        { translate: from, scale, offset: 0, easing: 'ease-out' },
        {
          translate: from,
          scale: '0.58 0.78',
          offset: 0.24,
          easing: 'ease-in-out',
        },
        { translate: to, scale: '0.58 0.78', offset: 0.72, easing: 'ease-out' },
        { translate: to, scale: '1', offset: 1 },
      ],
      { duration: 250 },
    )
  }, [index])

  return (
    <span
      ref={indicatorRef}
      className="tp-selection-indicator"
      style={{ translate: segmentOffset(index) } as CSSProperties}
      hidden={index < 0}
      aria-hidden="true"
    />
  )
}
