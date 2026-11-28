import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronRight,
  History,
  Trash2,
} from 'lucide-react'
import { useServices } from '../../app/services'
import type { Language, TypingResult } from '../../contracts'
import { getUIStrings, useAppSettings } from '../settings'
import { ResultChart } from '../test'
import { ClearHistoryModal } from './ClearHistoryModal'
import { ProgressTrendChart } from './ProgressTrendChart'

const FILTER_LANGUAGES: readonly Language[] = ['vi', 'en']

function formatRunDate(iso: string, language: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function HistoryView() {
  const services = useServices()
  const { settings } = useAppSettings()
  const strings = getUIStrings(settings.language)

  const [filterLang, setFilterLang] = useState<Language>(settings.language)
  const [refreshTick, setRefreshTick] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const clearBtnRef = useRef<HTMLButtonElement>(null)
  const activeFilterRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef(false)

  const results = useMemo(() => {
    void refreshTick
    return services.getHistory(filterLang)
  }, [services, filterLang, refreshTick])

  const personalBest = useMemo(() => {
    void refreshTick
    return services.getPersonalBest(filterLang)
  }, [services, filterLang, refreshTick])

  const storageIssue = useMemo(() => {
    void refreshTick
    return services.getStorageIssue()
  }, [services, refreshTick])

  useEffect(() => {
    setExpandedId(null)
  }, [filterLang])

  const aggregatedCharErrors = useMemo(() => {
    const totals = new Map<string, number>()
    for (const run of results) {
      for (const [ch, count] of Object.entries(run.errorsByCharacter)) {
        if (count > 0) {
          totals.set(ch, (totals.get(ch) ?? 0) + count)
        }
      }
    }
    return Array.from(totals.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )
  }, [results])

  const summary = useMemo(() => {
    if (results.length === 0) {
      return { avgWpm: 0, avgAccuracy: 0 }
    }
    const totalWpm = results.reduce((sum, item) => sum + item.metrics.wpm, 0)
    const totalAcc = results.reduce(
      (sum, item) => sum + item.metrics.accuracy,
      0,
    )
    return {
      avgWpm: Math.round(totalWpm / results.length),
      avgAccuracy: totalAcc / results.length,
    }
  }, [results])

  const handleCloseConfirm = useCallback(() => {
    restoreFocusRef.current = true
    setConfirmOpen(false)
  }, [])

  const handleConfirmClear = useCallback(() => {
    services.clearHistory(filterLang)
    restoreFocusRef.current = true
    setConfirmOpen(false)
    setExpandedId(null)
    setRefreshTick((t) => t + 1)
  }, [services, filterLang])

  useEffect(() => {
    if (confirmOpen || !restoreFocusRef.current) return
    restoreFocusRef.current = false
    const target = results.length
      ? clearBtnRef.current
      : activeFilterRef.current
    target?.focus()
  }, [confirmOpen, results.length])

  const renderRunDetails = (run: TypingResult) => {
    const charErrors = Object.entries(run.errorsByCharacter)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

    const detailItems = [
      { label: 'WPM', value: Math.round(run.metrics.wpm) },
      {
        label: strings.resultRawWpmLabel,
        value: Math.round(run.metrics.rawWpm),
      },
      { label: strings.resultCpmLabel, value: Math.round(run.metrics.cpm) },
      {
        label: strings.resultConsistencyLabel,
        value: `${run.metrics.consistency.toFixed(1)}%`,
      },
      { label: strings.resultEnteredLabel, value: run.metrics.entered },
      { label: strings.resultCorrectLabel, value: run.metrics.correct },
      { label: strings.resultIncorrectLabel, value: run.metrics.incorrect },
      { label: strings.resultExtraLabel, value: run.metrics.extra },
      { label: strings.resultSkippedLabel, value: run.metrics.skipped },
      {
        label: strings.resultCorrectedLabel,
        value: run.metrics.correctedErrors,
      },
    ]

    return (
      <div
        className="tp-history-detail"
        data-testid={`history-detail-${run.id}`}
      >
        <div className="tp-metric-matrix">
          {detailItems.map((item) => (
            <div key={item.label} className="tp-metric-cell">
              <span className="tp-metric-cell-label">{item.label}</span>
              <span className="tp-metric-cell-value">{item.value}</span>
            </div>
          ))}
        </div>

        <ResultChart samples={run.samples} language={settings.language} />

        <div className="tp-result-card">
          <h3 className="tp-section-heading">{strings.charErrorsHeading}</h3>
          <p className="tp-section-note">{strings.charErrorsHint}</p>
          {charErrors.length === 0 ? (
            <p className="tp-char-errors-empty">{strings.charErrorsEmpty}</p>
          ) : (
            <ul className="tp-char-error-list">
              {charErrors.map(([char, count]) => (
                <li key={char} className="tp-char-error-item">
                  <span className="tp-char-error-glyph">
                    {char === ' ' ? strings.charSpaceLabel : char}
                  </span>
                  <span className="tp-char-error-count">×{count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  return (
    <section
      className="tp-history-stage"
      aria-labelledby="tp-history-heading"
      data-testid="history-view"
    >
      <header className="tp-history-header">
        <div>
          <h1 id="tp-history-heading" className="tp-study-title">
            {strings.historyHeading}
          </h1>
          <p className="tp-study-subtitle">{strings.historySubtitle}</p>
        </div>

        <div className="tp-history-toolbar">
          <div
            role="group"
            aria-label={strings.historyFilterLabel}
            className="tp-lang-group"
          >
            {FILTER_LANGUAGES.map((lang) => {
              const active = filterLang === lang
              return (
                <button
                  key={lang}
                  type="button"
                  ref={active ? activeFilterRef : undefined}
                  aria-pressed={active}
                  onClick={() => setFilterLang(lang)}
                  className="tp-lang-btn tp-history-filter-btn"
                >
                  {lang === 'vi'
                    ? strings.resultLanguageVi
                    : strings.resultLanguageEn}
                </button>
              )
            })}
          </div>

          <button
            ref={clearBtnRef}
            type="button"
            className="tp-study-nav-btn tp-history-clear-btn"
            disabled={results.length === 0}
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>{strings.historyClearBtn}</span>
          </button>
        </div>
      </header>

      {storageIssue ? (
        <div
          role="status"
          className="tp-study-notice"
          data-testid="history-storage-warning"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{strings.historyStorageWarning}</span>
          </span>
        </div>
      ) : null}

      <div className="tp-history-summary-grid" data-testid="history-summary">
        <div className="tp-metric-cell">
          <span className="tp-metric-cell-label">{strings.historyPbLabel}</span>
          <span
            className="tp-metric-cell-value"
            style={{ color: personalBest ? 'var(--accent)' : undefined }}
            data-testid="history-pb-value"
          >
            {personalBest
              ? `${Math.round(personalBest.metrics.wpm)} WPM`
              : strings.studyNoScoreYet}
          </span>
          {personalBest ? (
            <span className="tp-history-subvalue">
              {personalBest.metrics.accuracy.toFixed(1)}%
            </span>
          ) : null}
        </div>

        <div className="tp-metric-cell">
          <span className="tp-metric-cell-label">
            {strings.historyTotalRunsLabel}
          </span>
          <span
            className="tp-metric-cell-value"
            data-testid="history-run-count"
          >
            {results.length}
          </span>
        </div>

        <div className="tp-metric-cell">
          <span className="tp-metric-cell-label">
            {strings.historyAvgWpmLabel}
          </span>
          <span className="tp-metric-cell-value">
            {results.length > 0 ? summary.avgWpm : '—'}
          </span>
        </div>

        <div className="tp-metric-cell">
          <span className="tp-metric-cell-label">
            {strings.historyAvgAccLabel}
          </span>
          <span className="tp-metric-cell-value">
            {results.length > 0 ? `${summary.avgAccuracy.toFixed(1)}%` : '—'}
          </span>
        </div>
      </div>

      {results.length === 0 ? (
        <section className="tp-history-empty" data-testid="history-empty-state">
          <History
            size={28}
            aria-hidden="true"
            style={{ color: 'var(--text-secondary)' }}
          />
          <h2 className="tp-section-heading">{strings.historyEmptyTitle}</h2>
          <p className="tp-section-note">{strings.historyEmptySubtitle}</p>
          <Link
            to="/test"
            className="tp-restart-btn tp-restart-btn-primary no-underline"
          >
            {strings.historyGoTest}
          </Link>
        </section>
      ) : (
        <>
          <ProgressTrendChart
            results={results}
            uiLanguage={settings.language}
          />

          <section
            className="tp-result-card"
            aria-labelledby="tp-history-errors-heading"
            data-testid="history-char-errors"
          >
            <h2 id="tp-history-errors-heading" className="tp-section-heading">
              {strings.historyErrorsSummaryTitle}
            </h2>
            <p className="tp-section-note">
              {strings.historyErrorsSummaryHint}
            </p>
            {aggregatedCharErrors.length === 0 ? (
              <p className="tp-char-errors-empty">{strings.charErrorsEmpty}</p>
            ) : (
              <ul className="tp-char-error-list">
                {aggregatedCharErrors.map(([char, count]) => (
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

          <section
            className="tp-history-list-section"
            aria-labelledby="tp-history-list-heading"
          >
            <h2 id="tp-history-list-heading" className="tp-section-heading">
              {strings.historyListTitle}
            </h2>

            <ol className="tp-history-list" data-testid="history-runs-list">
              {results.map((run) => {
                const isPb = personalBest?.id === run.id
                const expanded = expandedId === run.id
                return (
                  <li
                    key={run.id}
                    className="tp-history-run-item"
                    data-run-id={run.id}
                  >
                    <div className="tp-history-run-row">
                      <div className="tp-history-run-primary">
                        <span className="tp-history-run-wpm">
                          {Math.round(run.metrics.wpm)} WPM
                        </span>
                        <span className="tp-history-run-acc">
                          {run.metrics.accuracy.toFixed(1)}%
                        </span>
                        {isPb ? (
                          <span className="tp-history-pb-tag">
                            <Award size={12} aria-hidden="true" />
                            <span>{strings.historyPbTag}</span>
                          </span>
                        ) : null}
                      </div>

                      <div className="tp-history-run-meta">
                        <span>
                          Raw:{' '}
                          <strong className="tp-mono-num">
                            {Math.round(run.metrics.rawWpm)}
                          </strong>
                        </span>
                        <span>
                          {strings.studyErrorsLabel}:{' '}
                          <strong className="tp-mono-num">
                            {run.metrics.incorrect + run.metrics.extra}
                          </strong>
                        </span>
                        <span className="tp-history-run-date">
                          {formatRunDate(run.endedAt, settings.language)}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-expanded={expanded}
                        className="tp-study-nav-btn"
                        onClick={() =>
                          setExpandedId((prev) =>
                            prev === run.id ? null : run.id,
                          )
                        }
                      >
                        {expanded ? (
                          <ChevronDown size={15} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={15} aria-hidden="true" />
                        )}
                        <span>
                          {expanded
                            ? strings.historyHideDetails
                            : strings.historyViewDetails}
                        </span>
                      </button>
                    </div>

                    {expanded ? renderRunDetails(run) : null}
                  </li>
                )
              })}
            </ol>
          </section>
        </>
      )}

      <ClearHistoryModal
        open={confirmOpen}
        targetLanguage={filterLang}
        uiLanguage={settings.language}
        onCancel={handleCloseConfirm}
        onConfirm={handleConfirmClear}
      />
    </section>
  )
}
