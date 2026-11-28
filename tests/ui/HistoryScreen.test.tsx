import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ServicesProvider } from '../../src/app/services'
import type { TypePX } from '../../src/contracts'
import { AppRoutes } from '../../src/routes'
import { createSampleResult } from '../mocks/fixtures'
import { createMockTypePX, type MockTypePXOptions } from '../mocks/mockTypePX'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

function renderHistory(
  initialEntries: string[] = ['/history'],
  options?: MockTypePXOptions,
) {
  const mock: TypePX = createMockTypePX(options)
  const view = render(
    <StrictMode>
      <ServicesProvider services={mock}>
        <MemoryRouter initialEntries={initialEntries}>
          <AppRoutes />
        </MemoryRouter>
      </ServicesProvider>
    </StrictMode>,
  )
  return { mock, ...view }
}

describe('TypePX U04 History, Personal Best, Progress Trend, Error Stats and Clear Confirmation', () => {
  it('navigates to History from header link and renders empty state when no runs exist', () => {
    renderHistory(['/test'])
    fireEvent.click(screen.getByRole('link', { name: 'Lịch sử' }))
    expect(screen.getByTestId('history-view')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Lịch sử' })).toBeTruthy()
    expect(screen.getByTestId('history-empty-state')).toBeTruthy()
    expect(screen.getByTestId('history-pb-value').textContent).toBe('Chưa có')
    expect(
      (screen.getByRole('button', { name: 'Xóa lịch sử' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })

  it('filters VI/EN history and PB independently, shows trend chart and character errors', () => {
    const viRun1 = createSampleResult('vi', {
      id: 'vi-run-1',
      endedAt: '2026-11-28T10:00:00.000Z',
      metrics: {
        wpm: 46,
        rawWpm: 49,
        cpm: 230,
        accuracy: 96.2,
        consistency: 88,
        entered: 240,
        correct: 230,
        incorrect: 3,
        extra: 0,
        skipped: 0,
        correctedErrors: 2,
      },
      errorsByCharacter: { á: 2, ư: 1 },
    })
    const viRun2 = createSampleResult('vi', {
      id: 'vi-run-2',
      endedAt: '2026-11-28T12:00:00.000Z',
      metrics: {
        wpm: 58,
        rawWpm: 60,
        cpm: 290,
        accuracy: 98.4,
        consistency: 93,
        entered: 295,
        correct: 290,
        incorrect: 1,
        extra: 0,
        skipped: 0,
        correctedErrors: 3,
      },
      errorsByCharacter: { á: 3, ' ': 1 },
    })
    const enRun1 = createSampleResult('en', {
      id: 'en-run-1',
      endedAt: '2026-11-28T14:00:00.000Z',
      metrics: {
        wpm: 72,
        rawWpm: 75,
        cpm: 360,
        accuracy: 99.1,
        consistency: 94,
        entered: 365,
        correct: 360,
        incorrect: 1,
        extra: 0,
        skipped: 0,
        correctedErrors: 1,
      },
      errorsByCharacter: { q: 2 },
    })

    renderHistory(['/history'], {
      settings: { language: 'vi' },
      history: { vi: [viRun2, viRun1], en: [enRun1] },
    })

    // Vietnamese summary & trend chart (>= 2 runs)
    expect(screen.getByTestId('history-pb-value').textContent).toBe('58 WPM')
    expect(screen.getByTestId('history-run-count').textContent).toBe('2')
    expect(screen.getByTestId('history-trend-canvas')).toBeTruthy()

    // Aggregated character mistakes (á = 2 + 3 = 5) + non-physical-key disclaimer
    const charErrors = screen.getByTestId('history-char-errors')
    expect(charErrors.textContent).toContain('á')
    expect(charErrors.textContent).toContain('×5')
    expect(charErrors.textContent).toContain('không suy diễn phím vật lý')

    // Expand run details to review per-run metrics & sample chart
    const detailBtns = screen.getAllByRole('button', { name: 'Xem chi tiết' })
    fireEvent.click(detailBtns[0])
    expect(screen.getByTestId('history-detail-vi-run-2')).toBeTruthy()

    // Switch filter to English
    fireEvent.click(screen.getByRole('button', { name: 'Tiếng Anh' }))
    expect(screen.getByTestId('history-pb-value').textContent).toBe('72 WPM')
    expect(screen.getByTestId('history-run-count').textContent).toBe('1')
    expect(screen.getByTestId('history-trend-empty')).toBeTruthy()
    expect(screen.getByTestId('history-char-errors').textContent).toContain('q')
  })

  it('requires confirmation before clearing only the selected language history and updates PB', () => {
    const viRun = createSampleResult('vi', { id: 'vi-clear-1' })
    const enRun = createSampleResult('en', { id: 'en-keep-1' })

    const { mock } = renderHistory(['/history'], {
      settings: { language: 'vi' },
      history: { vi: [viRun], en: [enRun] },
    })

    const clearBtn = screen.getByRole('button', { name: 'Xóa lịch sử' })
    fireEvent.click(clearBtn)

    const modal = screen.getByTestId('clear-history-modal')
    expect(modal.textContent).toContain('chỉ xóa toàn bộ kết quả Test')
    expect(modal.textContent).toContain('Tiếng Việt')

    // Trap Tab inside confirmation modal
    const cancelBtn = screen.getByRole('button', { name: 'Hủy' })
    const confirmBtn = screen.getByRole('button', { name: 'Xác nhận xóa' })
    const closeIconBtn = screen.getByRole('button', {
      name: 'Đóng hộp xác nhận',
    })
    expect(document.activeElement).toBe(cancelBtn)
    fireEvent.keyDown(cancelBtn, { key: 'Tab' })
    expect(document.activeElement).toBe(confirmBtn)
    fireEvent.keyDown(confirmBtn, { key: 'Tab' })
    expect(document.activeElement).toBe(closeIconBtn)

    // Cancel preserves VI history
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByTestId('clear-history-modal')).toBeNull()
    expect(screen.getByTestId('history-run-count').textContent).toBe('1')

    // Confirm clears VI only, leaving EN intact
    fireEvent.click(screen.getByRole('button', { name: 'Xóa lịch sử' }))
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận xóa' }))

    expect(screen.getByTestId('history-empty-state')).toBeTruthy()
    expect(screen.getByTestId('history-pb-value').textContent).toBe('Chưa có')
    expect(mock.getHistory('vi')).toHaveLength(0)
    expect(mock.getHistory('en')).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: 'Tiếng Anh' }))
    expect(screen.getByTestId('history-run-count').textContent).toBe('1')
    expect(screen.getByTestId('history-pb-value').textContent).toBe('54 WPM')
  })

  it('displays storage issue notice when getStorageIssue returns a non-null issue', () => {
    renderHistory(['/history'], { storageIssue: 'quota' })
    expect(screen.getByTestId('history-storage-warning')).toBeTruthy()
  })
})
