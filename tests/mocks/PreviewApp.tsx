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
