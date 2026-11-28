import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ServicesProvider } from '../../src/app/services'
import type { TypePX } from '../../src/contracts'
import { AppRoutes } from '../../src/routes'
import {
  createFinishedSessionFixture,
  createSampleResult,
} from '../mocks/fixtures'
import { createMockTypePX, type MockTypePXOptions } from '../mocks/mockTypePX'

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

function renderResultWithMock(options: MockTypePXOptions) {
  const mock: TypePX = createMockTypePX(options)
  const saveSpy = vi.spyOn(mock, 'saveResult')
  const view = render(
    <ServicesProvider services={mock}>
      <MemoryRouter initialEntries={['/test']}>
        <AppRoutes />
      </MemoryRouter>
    </ServicesProvider>,
  )
  return { mock, saveSpy, ...view }
}

describe('TypePX U02 Result View, Chart, Error Breakdown and PB Comparison', () => {
  it('displays all required metrics, character error breakdown, and chart with samples', () => {
    const { saveSpy } = renderResultWithMock({
      initialSession: createFinishedSessionFixture('vi'),
    })

    expect(screen.getByTestId('test-result-view')).toBeTruthy()
    expect(saveSpy).toHaveBeenCalledTimes(1)

    // Primary hero metrics
    expect(screen.getByText('Tốc độ (WPM)')).toBeTruthy()
    expect(screen.getByText('54')).toBeTruthy()
    expect(screen.getByText('Độ chính xác')).toBeTruthy()
    expect(screen.getByText('98.0%')).toBeTruthy()

    // Secondary metric matrix
    const matrix = screen.getByTestId('result-metrics-grid')
    expect(matrix.textContent).toContain('Raw WPM')
    expect(matrix.textContent).toContain('57')
    expect(matrix.textContent).toContain('CPM')
    expect(matrix.textContent).toContain('270')
    expect(matrix.textContent).toContain('Độ ổn định')
    expect(matrix.textContent).toContain('91.4%')
    expect(matrix.textContent).toContain('Tổng ký tự đã nhập')
    expect(matrix.textContent).toContain('285')
    expect(matrix.textContent).toContain('Ký tự sai')
    expect(matrix.textContent).toContain('Ký tự nhập thừa')
    expect(matrix.textContent).toContain('Lỗi đã sửa')
    expect(matrix.textContent).toContain('60s')

    // Chart canvas rendered (non-empty samples)
    expect(screen.getByTestId('result-chart-canvas')).toBeTruthy()

    // Character error breakdown distinguishes characters rather than physical keys
    const errSection = screen.getByTestId('char-errors-section')
    expect(errSection.textContent).toContain('á')
    expect(errSection.textContent).toContain('×3')
    expect(errSection.textContent).toContain('ư')
    expect(errSection.textContent).toContain('Space')
  })

  it('compares PB strictly within the same language (EN PB does not affect VI)', () => {
    const highEnResult = createSampleResult('en', {
      id: 'en-fast-run',
      metrics: {
        wpm: 95,
        rawWpm: 97,
        cpm: 475,
        accuracy: 99,
        consistency: 95,
        entered: 480,
        correct: 475,
        incorrect: 0,
        extra: 0,
        skipped: 0,
        correctedErrors: 1,
      },
    })

    renderResultWithMock({
      settings: { language: 'vi' },
      history: { en: [highEnResult] },
      initialSession: createFinishedSessionFixture('vi'),
    })

    const pbBox = screen.getByTestId('personal-best-box')
    expect(pbBox.getAttribute('data-pb-status')).toBe('first')
    expect(pbBox.textContent).toContain('Kỷ lục cá nhân đầu tiên')
    expect(pbBox.textContent).not.toContain('95 WPM')
  })

  it('shows New Personal Best delta when beating previous same-language PB', () => {
    const prevVi = createSampleResult('vi', {
      id: 'prev-vi-50',
      metrics: {
        wpm: 50,
        rawWpm: 52,
        cpm: 250,
        accuracy: 97.2,
        consistency: 88,
        entered: 255,
        correct: 250,
        incorrect: 1,
        extra: 0,
        skipped: 0,
        correctedErrors: 2,
      },
    })

    renderResultWithMock({
      settings: { language: 'vi' },
      history: { vi: [prevVi] },
      initialSession: createFinishedSessionFixture('vi'),
    })

    const pbBox = screen.getByTestId('personal-best-box')
    expect(pbBox.getAttribute('data-pb-status')).toBe('new')
    expect(pbBox.textContent).toContain('Kỷ lục cá nhân mới')
    expect(pbBox.textContent).toContain('50 WPM')
    expect(pbBox.textContent).toContain('+4 WPM')
  })

  it('shows comparison below PB and handles empty samples + empty errors gracefully', () => {
    const prevFasterEn = createSampleResult('en', {
      id: 'prev-en-72',
      metrics: {
        wpm: 72,
        rawWpm: 74,
        cpm: 360,
        accuracy: 99.1,
        consistency: 93,
        entered: 365,
        correct: 360,
        incorrect: 0,
        extra: 0,
        skipped: 0,
        correctedErrors: 1,
      },
    })

    renderResultWithMock({
      settings: { language: 'en' },
      history: { en: [prevFasterEn] },
      initialSession: createFinishedSessionFixture('en', {
        samples: [],
        errorsByCharacter: {},
      }),
    })

    const pbBox = screen.getByTestId('personal-best-box')
    expect(pbBox.getAttribute('data-pb-status')).toBe('existing')
    expect(pbBox.textContent).toContain('-18 WPM below previous best')
    expect(screen.getByTestId('chart-empty')).toBeTruthy()
    expect(
      screen.getByText('No missed characters recorded during this test.'),
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Practice again' }))
    expect(screen.getByTestId('test-timer').textContent).toBe('60')
  })
})

