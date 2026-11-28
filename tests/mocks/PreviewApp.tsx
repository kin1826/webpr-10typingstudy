import { BrowserRouter } from 'react-router'
import { ServicesProvider } from '../../src/app/services'
import { AppRoutes } from '../../src/routes'
import { createFinishedSessionFixture, createSampleResult } from './fixtures'
import { createMockTypePX, type MockTypePXOptions } from './mockTypePX'

function resolvePreviewOptions(options?: MockTypePXOptions): MockTypePXOptions {
  if (options) return options
  if (typeof window === 'undefined') return {}

  const params = new URLSearchParams(window.location.search)
  const theme = params.get('theme') === 'dark' ? 'dark' : 'light'
  const language = params.get('lang') === 'en' ? 'en' : 'vi'
  const view = params.get('view')
  const progress =
    params.get('progress') === 'demo'
      ? [
          {
            lessonId: 'intro-fj',
            attempts: 2,
            bestAccuracy: 97.5,
            status: 'completed' as const,
          },
          {
            lessonId: 'intro-alternate',
            attempts: 1,
            bestAccuracy: 88,
            status: 'in-progress' as const,
          },
        ]
      : undefined

  if (view === 'history') {
    const viRuns = [
      createSampleResult('vi', {
        id: 'mock-vi-hist-3',
        endedAt: '2026-11-29T01:40:00.000Z',
        metrics: {
          wpm: 62,
          rawWpm: 64,
          cpm: 310,
          accuracy: 98.5,
          consistency: 93.1,
          entered: 318,
          correct: 310,
          incorrect: 1,
          extra: 0,
          skipped: 0,
          correctedErrors: 2,
        },
        errorsByCharacter: { á: 2, ệ: 1 },
      }),
      createSampleResult('vi', {
        id: 'mock-vi-hist-2',
        endedAt: '2026-11-28T19:15:00.000Z',
        metrics: {
          wpm: 54,
          rawWpm: 57,
          cpm: 270,
          accuracy: 97.4,
          consistency: 90.2,
          entered: 280,
          correct: 270,
          incorrect: 2,
          extra: 1,
          skipped: 0,
          correctedErrors: 4,
        },
        errorsByCharacter: { á: 3, ư: 2, ' ': 1 },
      }),
      createSampleResult('vi', {
        id: 'mock-vi-hist-1',
        endedAt: '2026-11-28T14:10:00.000Z',
        metrics: {
          wpm: 48,
          rawWpm: 51,
          cpm: 240,
          accuracy: 95.8,
          consistency: 87.5,
          entered: 252,
          correct: 240,
          incorrect: 3,
          extra: 0,
          skipped: 0,
          correctedErrors: 3,
        },
        errorsByCharacter: { á: 2, ư: 2, ễ: 1 },
      }),
    ]
    const enRuns = [
      createSampleResult('en', {
        id: 'mock-en-hist-2',
        endedAt: '2026-11-29T00:30:00.000Z',
        metrics: {
          wpm: 68,
          rawWpm: 70,
          cpm: 340,
          accuracy: 98.9,
          consistency: 94.0,
          entered: 345,
          correct: 340,
          incorrect: 1,
          extra: 0,
          skipped: 0,
          correctedErrors: 1,
        },
        errorsByCharacter: { e: 1 },
      }),
      createSampleResult('en', {
        id: 'mock-en-hist-1',
        endedAt: '2026-11-28T16:00:00.000Z',
        metrics: {
          wpm: 61,
          rawWpm: 64,
          cpm: 305,
          accuracy: 97.6,
          consistency: 91.2,
          entered: 315,
          correct: 305,
          incorrect: 2,
          extra: 0,
          skipped: 0,
          correctedErrors: 2,
        },
        errorsByCharacter: { t: 2, e: 1 },
      }),
    ]
    return {
      settings: { theme, language },
      history: { vi: viRuns, en: enRuns },
    }
  }

  if (view === 'result') {
    const prevResult = createSampleResult(language, {
      id: `mock-prev-${language}`,
      metrics: {
        wpm: 50,
        rawWpm: 53,
        cpm: 250,
        accuracy: 97.2,
        consistency: 89.5,
        entered: 260,
        correct: 250,
        incorrect: 1,
        extra: 0,
        skipped: 0,
        correctedErrors: 2,
      },
    })
    return {
      settings: { theme, language },
      history: { [language]: [prevResult] },
      initialSession: createFinishedSessionFixture(language),
    }
  }

  return {
    settings: { theme, language },
    progress,
  }
}

export function MockPreviewApp({ options }: { options?: MockTypePXOptions }) {
  const services = createMockTypePX(resolvePreviewOptions(options))
  return (
    <ServicesProvider services={services}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ServicesProvider>
  )
}
