import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Language, TypingResult } from '../../contracts'
import { getUIStrings } from '../settings'

interface TrendPoint {
  order: number
  label: string
  dateLabel: string
  wpm: number
  accuracy: number
}

function formatShortDate(iso: string, language: Language): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function TrendTooltip({
  active,
  payload,
  uiLanguage,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: TrendPoint }>
  uiLanguage: Language
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null
  const strings = getUIStrings(uiLanguage)

  return (
    <div className="tp-chart-tooltip">
      <div className="tp-chart-tooltip-title">
        {strings.historyRunLabel} #{point.order} ({point.dateLabel})
      </div>
      <div className="tp-chart-tooltip-row">
        <span>WPM</span>
        <strong>{Math.round(point.wpm)}</strong>
      </div>
      <div className="tp-chart-tooltip-row">
        <span>{strings.resultAccuracyLabel}</span>
        <strong>{point.accuracy.toFixed(1)}%</strong>
      </div>
    </div>
  )
}

export function ProgressTrendChart({
  results,
  uiLanguage,
}: {
  results: readonly TypingResult[]
  uiLanguage: Language
}) {
  const strings = getUIStrings(uiLanguage)

  // results are newest-first; plot chronologically oldest -> newest
  const chronological = [...results].reverse()
  const data: TrendPoint[] = chronological.map((item, idx) => ({
    order: idx + 1,
    label: `#${idx + 1}`,
    dateLabel: formatShortDate(item.endedAt, uiLanguage),
    wpm: Number(item.metrics.wpm.toFixed(1)),
    accuracy: Number(item.metrics.accuracy.toFixed(1)),
  }))

  return (
    <section
      className="tp-result-card"
      aria-labelledby="tp-history-trend-heading"
      data-testid="history-trend-section"
    >
      <div className="tp-chart-header">
        <h2 id="tp-history-trend-heading" className="tp-section-heading">
          {strings.historyTrendTitle}
        </h2>
        <div className="tp-chart-legend" aria-hidden="true">
          <span className="tp-legend-item">
            <span className="tp-legend-swatch tp-legend-swatch-wpm" />
            WPM
          </span>
          <span className="tp-legend-item">
            <span className="tp-legend-swatch tp-legend-swatch-raw" />
            {strings.resultAccuracyLabel} (%)
          </span>
        </div>
      </div>

      {data.length < 2 ? (
        <p className="tp-chart-empty" data-testid="history-trend-empty">
          {strings.historyTrendNeedMore}
        </p>
      ) : (
        <div className="tp-chart-canvas" data-testid="history-trend-canvas">
          <ResponsiveContainer
            width="100%"
            height={220}
            initialDimension={{ width: 640, height: 220 }}
          >
            <LineChart
              data={data}
              margin={{ top: 10, right: 12, bottom: 4, left: -12 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--border)' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                yAxisId="wpm"
                allowDecimals={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <YAxis yAxisId="acc" orientation="right" domain={[0, 100]} hide />
              <Tooltip content={<TrendTooltip uiLanguage={uiLanguage} />} />
              <Line
                yAxisId="acc"
                type="monotone"
                dataKey="accuracy"
                stroke="var(--text-secondary)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={{ r: 2.5, fill: 'var(--text-secondary)' }}
                isAnimationActive={false}
              />
              <Line
                yAxisId="wpm"
                type="monotone"
                dataKey="wpm"
                stroke="var(--accent)"
                strokeWidth={2.25}
                dot={{ r: 3.5, fill: 'var(--accent)' }}
                activeDot={{ r: 5, fill: 'var(--accent)' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
