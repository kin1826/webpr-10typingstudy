import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Language, MetricsSample } from '../../contracts'
import { getUIStrings } from '../settings'

interface ChartPoint {
  second: number
  wpm: number
  rawWpm: number
  errors: number
  errorMarkerY: number | null
}

function formatSamples(samples: readonly MetricsSample[]): ChartPoint[] {
  return samples.map((sample) => {
    const wpm = Number(sample.wpm.toFixed(1))
    const rawWpm = Number(sample.rawWpm.toFixed(1))
    return {
      second: Math.max(1, Math.round(sample.elapsedMs / 1000)),
      wpm,
      rawWpm,
      errors: sample.errors,
      errorMarkerY: sample.errors > 0 ? wpm : null,
    }
  })
}

function ChartTooltip({
  active,
  payload,
  language,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ChartPoint }>
  language: Language
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null
  const strings = getUIStrings(language)

  return (
    <div className="tp-chart-tooltip">
      <div className="tp-chart-tooltip-title">
        {strings.chartSecondPrefix} {point.second}s
      </div>
      <div className="tp-chart-tooltip-row">
        <span>{strings.chartLegendWpm}</span>
        <strong>{Math.round(point.wpm)}</strong>
      </div>
      <div className="tp-chart-tooltip-row">
        <span>{strings.chartLegendRaw}</span>
        <strong>{Math.round(point.rawWpm)}</strong>
      </div>
      {point.errors > 0 ? (
        <div className="tp-chart-tooltip-row" style={{ color: 'var(--error)' }}>
          <span>{strings.chartErrorsTooltip}</span>
          <strong>{point.errors}</strong>
        </div>
      ) : null}
    </div>
  )
}

export function ResultChart({
  samples,
  language,
}: {
  samples: readonly MetricsSample[]
  language: Language
}) {
  const strings = getUIStrings(language)
  const data = formatSamples(samples)

  return (
    <section
      className="tp-result-card"
      aria-labelledby="tp-chart-heading"
      data-testid="result-chart-section"
    >
      <div className="tp-chart-header">
        <h2 id="tp-chart-heading" className="tp-section-heading">
          {strings.chartTitle}
        </h2>
        <div className="tp-chart-legend" aria-hidden="true">
          <span className="tp-legend-item">
            <span className="tp-legend-swatch tp-legend-swatch-wpm" />
            {strings.chartLegendWpm}
          </span>
          <span className="tp-legend-item">
            <span className="tp-legend-swatch tp-legend-swatch-raw" />
            {strings.chartLegendRaw}
          </span>
          <span className="tp-legend-item">
            <span className="tp-legend-dot" />
            {strings.chartLegendErrors}
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="tp-chart-empty" data-testid="chart-empty">
          {strings.chartEmpty}
        </p>
      ) : (
        <div className="tp-chart-canvas" data-testid="result-chart-canvas">
          <ResponsiveContainer
            width="100%"
            height={220}
            initialDimension={{ width: 640, height: 220 }}
          >
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 12, bottom: 4, left: -12 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="second"
                tickFormatter={(value) => `${value}s`}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--border)' }}
                tickLine={false}
                minTickGap={28}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                type="monotone"
                dataKey="rawWpm"
                name={strings.chartLegendRaw}
                stroke="var(--text-secondary)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 3, fill: 'var(--text-secondary)' }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="wpm"
                name={strings.chartLegendWpm}
                stroke="var(--accent)"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4, fill: 'var(--accent)' }}
                isAnimationActive={false}
              />
              <Scatter
                dataKey="errorMarkerY"
                name={strings.chartLegendErrors}
                fill="var(--error)"
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
