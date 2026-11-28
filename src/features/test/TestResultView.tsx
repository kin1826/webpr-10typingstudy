import { Award, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react'
import type { PersonalBest, TypingResult } from '../../contracts'
import { getUIStrings } from '../settings'
import { ResultChart } from './ResultChart'

function compareWithPersonalBest(
  result: TypingResult,
  previousBest: PersonalBest | null,
) {
  if (!previousBest) {
    return {
      status: 'first' as const,
      wpmDelta: 0,
    }
  }
  const currentWpm = result.metrics.wpm
  const bestWpm = previousBest.metrics.wpm
  const wpmDelta = currentWpm - bestWpm
  const isNewBest =
    currentWpm > bestWpm ||
    (currentWpm === bestWpm &&
      result.metrics.accuracy > previousBest.metrics.accuracy)

  return {
    status: isNewBest ? ('new' as const) : ('existing' as const),
    wpmDelta,
  }
}

function getStabilityNote(
  consistency: number,
  strings: ReturnType<typeof getUIStrings>,
): string {
  if (consistency >= 85) return strings.stabilityHigh
  if (consistency >= 65) return strings.stabilityModerate
  return strings.stabilityLow
}

export function TestResultView({
  result,
  previousBest,
  onRestart,
}: {
  result: TypingResult
  previousBest: PersonalBest | null
  onRestart: () => void
}) {
  const strings = getUIStrings(result.language)
  const { metrics } = result
  const pb = compareWithPersonalBest(result, previousBest)
  const languageName =
    result.language === 'en'
      ? strings.resultLanguageEn
      : strings.resultLanguageVi
  const roundedDelta = Math.round(Math.abs(pb.wpmDelta))

  const sortedCharErrors = Object.entries(result.errorsByCharacter)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

  const detailItems = [
    { label: strings.resultRawWpmLabel, value: Math.round(metrics.rawWpm) },
    { label: strings.resultCpmLabel, value: Math.round(metrics.cpm) },
    {
      label: strings.resultConsistencyLabel,
      value: `${metrics.consistency.toFixed(1)}%`,
    },
    { label: strings.resultEnteredLabel, value: metrics.entered },
    { label: strings.resultCorrectLabel, value: metrics.correct },
    { label: strings.resultIncorrectLabel, value: metrics.incorrect },
    { label: strings.resultExtraLabel, value: metrics.extra },
    { label: strings.resultSkippedLabel, value: metrics.skipped },
    { label: strings.resultCorrectedLabel, value: metrics.correctedErrors },
    {
      label: strings.resultDurationLabel,
      value: `${Math.round(result.elapsedMs / 1000)}s`,
    },
  ]

  return (
    <section
      className="tp-result-stage"
      aria-labelledby="tp-result-heading"
      data-testid="test-result-view"
    >
      <h1 id="tp-result-heading" className="sr-only">
        {strings.resultSummary}
      </h1>

      <div className="tp-result-hero">
        <div className="tp-result-primary-pair">
          <div className="tp-hero-stat">
            <span className="tp-hero-label">{strings.resultWpmLabel}</span>
            <span className="tp-hero-value tp-hero-value-accent">
              {Math.round(metrics.wpm)}
            </span>
          </div>

          <div className="tp-hero-stat">
            <span className="tp-hero-label">{strings.resultAccuracyLabel}</span>
            <span className="tp-hero-value">
              {metrics.accuracy.toFixed(1)}%
            </span>
          </div>
        </div>

        <div
          className="tp-pb-box"
          data-pb-status={pb.status}
          data-testid="personal-best-box"
        >
          <div className="tp-pb-header">
            <span className="tp-pb-badge">
              <Award size={15} aria-hidden="true" />
              <span>
                {pb.status === 'first'
                  ? strings.pbFirstTitle
                  : pb.status === 'new'
                    ? strings.pbNewTitle
                    : strings.pbCompareTitle}
              </span>
            </span>
            <span className="tp-pb-lang">{languageName}</span>
          </div>

          {previousBest ? (
            <div className="tp-pb-details">
              <span className="tp-pb-prev">
                {strings.pbPreviousLabel}:{' '}
                <strong className="tp-mono-num">
                  {Math.round(previousBest.metrics.wpm)} WPM
                </strong>{' '}
                ({previousBest.metrics.accuracy.toFixed(1)}%)
              </span>
              <span
                className="tp-pb-delta"
                data-positive={pb.status === 'new' ? 'true' : 'false'}
              >
                {pb.status === 'new' ? (
                  <>
                    <TrendingUp size={14} aria-hidden="true" />
                    <span>
                      +{roundedDelta} WPM {strings.pbDeltaHigher}
                    </span>
                  </>
                ) : pb.wpmDelta < 0 ? (
                  <>
                    <TrendingDown size={14} aria-hidden="true" />
                    <span>
                      -{roundedDelta} WPM {strings.pbDeltaLower}
                    </span>
                  </>
                ) : (
                  <span>{strings.pbDeltaEqual}</span>
                )}
              </span>
            </div>
          ) : (
            <p className="tp-pb-empty">{strings.pbNoPrevious}</p>
          )}
        </div>
      </div>

      <ResultChart samples={result.samples} language={result.language} />

      <div
        className="tp-metric-matrix"
        aria-label={strings.resultSummary}
        data-testid="result-metrics-grid"
      >
        {detailItems.map((item) => (
          <div key={item.label} className="tp-metric-cell">
            <span className="tp-metric-cell-label">{item.label}</span>
            <span className="tp-metric-cell-value">{item.value}</span>
          </div>
        ))}
      </div>

      <div className="tp-result-secondary-row">
        <section
          className="tp-result-card"
          aria-labelledby="tp-stability-heading"
        >
          <h2 id="tp-stability-heading" className="tp-section-heading">
            {strings.stabilityHeading}
          </h2>
          <p className="tp-stability-score">
            {metrics.consistency.toFixed(1)}%
          </p>
          <p className="tp-section-note">
            {getStabilityNote(metrics.consistency, strings)}
          </p>
        </section>

        <section
          className="tp-result-card"
          aria-labelledby="tp-char-errors-heading"
          data-testid="char-errors-section"
        >
          <h2 id="tp-char-errors-heading" className="tp-section-heading">
            {strings.charErrorsHeading}
          </h2>
          <p className="tp-section-note">{strings.charErrorsHint}</p>
          {sortedCharErrors.length === 0 ? (
            <p className="tp-char-errors-empty">{strings.charErrorsEmpty}</p>
          ) : (
            <ul className="tp-char-error-list">
              {sortedCharErrors.map(([char, count]) => (
                <li key={char} className="tp-char-error-item">
                  <span className="tp-char-error-glyph">
                    {char === ' ' ? strings.charSpaceLabel : char}
                  </span>
                  <span className="tp-char-error-count">×{count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="tp-actions">
        <button
          type="button"
          className="tp-restart-btn tp-restart-btn-primary"
          onClick={onRestart}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>{strings.practiceAgain}</span>
        </button>
      </div>
    </section>
  )
}
