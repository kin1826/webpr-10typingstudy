import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ServicesProvider } from '../../src/app/services'
import type { TypePX } from '../../src/contracts'
import { AppRoutes } from '../../src/routes'
import { createMockTypePX, type MockTypePXOptions } from '../mocks/mockTypePX'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

function renderStudy(
  initialEntries: string[] = ['/study'],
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

function typeIntoElement(element: HTMLTextAreaElement, nextValue: string) {
  element.value = nextValue
  element.setSelectionRange(nextValue.length, nextValue.length)
  fireEvent.input(element, { inputType: 'insertText', data: nextValue })
}

describe('TypePX U03 Study Catalog, Practice, Guide Modal, Virtual Keyboard and Hand Guide', () => {
  it('renders chapter catalog with lesson status, attempts, best accuracy, and free selection', () => {
    renderStudy(['/study'], {
      progress: [
        {
          lessonId: 'intro-fj',
          attempts: 2,
          bestAccuracy: 97.5,
          status: 'completed',
        },
        {
          lessonId: 'intro-alternate',
          attempts: 1,
          bestAccuracy: 88,
          status: 'in-progress',
        },
      ],
    })

    expect(screen.getByTestId('study-catalog')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Study' })).toBeTruthy()
    expect(
      screen.getByText('Chương 01: Làm quen gờ F, J và Space'),
    ).toBeTruthy()
    expect(screen.getByText('1/3 bài hoàn thành')).toBeTruthy()
    expect(screen.getByText('97.5%')).toBeTruthy()
    expect(screen.getByText('88.0%')).toBeTruthy()

    // Student or teacher can jump straight into lesson 3 without completing lesson 2
    const lesson3Buttons = screen.getAllByRole('button', {
      name: 'Bắt đầu học',
    })
    fireEvent.click(lesson3Buttons[0])
    expect(screen.getByTestId('study-practice-view')).toBeTruthy()
    expect(
      screen.getByRole('heading', { name: 'Phối hợp F, J và Space' }),
    ).toBeTruthy()
    // Guide modal auto-opens when entering a lesson
    expect(screen.getByTestId('study-guide-modal')).toBeTruthy()
  })

  it('auto-opens lesson guide with concrete steps + example, closes with Bắt đầu gõ or Esc, and focuses textarea', () => {
    renderStudy(['/study/intro-space'])

    const modal = screen.getByTestId('study-guide-modal')
    expect(modal.textContent).toContain('Đặt tay đúng vị trí')
    expect(modal.textContent).toContain('Ngón dùng cho từng phím')
    expect(modal.textContent).toContain('Tay trái — Ngón trỏ')
    expect(modal.textContent).toContain('Ngón cái')
    expect(screen.getByTestId('guide-example').textContent).toBe('f j fj jf')

    // Closing with "Bắt đầu gõ" focuses the typing input immediately
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))
    expect(screen.queryByTestId('study-guide-modal')).toBeNull()
    const input = screen.getByLabelText(
      'Vùng nhập bài luyện gõ 10 ngón',
    ) as HTMLTextAreaElement
    expect(document.activeElement).toBe(input)

    // Long lesson instruction is kept inside guide modal, not duplicated on practice screen
    expect(
      screen.queryByText(
        'Dùng ngón trỏ gõ F, J và ngón cái gõ phím Space giữa các cụm.',
      ),
    ).toBeNull()

    // Type partway, open guide via "Hướng dẫn", close via Escape -> preserves progress & resumes typing
    typeIntoElement(input, 'f ')
    expect(screen.getByTestId('study-live-stats').textContent).toContain('12%')

    fireEvent.click(screen.getByRole('button', { name: 'Hướng dẫn' }))
    expect(screen.getByTestId('study-guide-modal')).toBeTruthy()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByTestId('study-guide-modal')).toBeNull()
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe('f ')
    expect(screen.getByTestId('study-live-stats').textContent).toContain('12%')

    // Continue typing seamlessly from exact spot
    typeIntoElement(input, 'f j')
    expect(input.value).toBe('f j')
  })

  it('traps Tab and Shift+Tab inside the guide modal without escaping to background page', () => {
    renderStudy(['/study/intro-fj'])

    const modal = screen.getByTestId('study-guide-modal')
    const startBtn = screen.getByRole('button', { name: 'Bắt đầu gõ' })
    const closeBtn = screen.getByRole('button', { name: 'Đóng hướng dẫn' })

    expect(document.activeElement).toBe(startBtn)

    // Tab from last button wraps inside modal to close button
    fireEvent.keyDown(startBtn, { key: 'Tab' })
    expect(document.activeElement).toBe(closeBtn)
    expect(modal.contains(document.activeElement)).toBe(true)

    // Tab again cycles back to Bắt đầu gõ
    fireEvent.keyDown(closeBtn, { key: 'Tab' })
    expect(document.activeElement).toBe(startBtn)

    // Shift+Tab wraps backward to close button
    fireEvent.keyDown(startBtn, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(closeBtn)
    expect(modal.contains(document.activeElement)).toBe(true)
  })

  it('restores collapsed caret or selection range after closing guide via button or Escape', () => {
    renderStudy(['/study/intro-fj'])
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    const input = screen.getByLabelText(
      'Vùng nhập bài luyện gõ 10 ngón',
    ) as HTMLTextAreaElement
    typeIntoElement(input, 'fff')

    // Move caret back 1 position (index 2) then open Hướng dẫn and close with Bắt đầu gõ
    input.setSelectionRange(2, 2)
    fireEvent.select(input)
    fireEvent.blur(input)
    fireEvent.click(screen.getByRole('button', { name: 'Hướng dẫn' }))
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    expect(document.activeElement).toBe(input)
    expect(input.selectionStart).toBe(2)
    expect(input.selectionEnd).toBe(2)

    // Also preserve a non-empty selection range when closing via Escape
    input.setSelectionRange(1, 3, 'backward')
    fireEvent.select(input)
    fireEvent.blur(input)
    fireEvent.click(screen.getByRole('button', { name: 'Hướng dẫn' }))
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(document.activeElement).toBe(input)
    expect(input.selectionStart).toBe(1)
    expect(input.selectionEnd).toBe(3)
    expect(input.selectionDirection).toBe('backward')
  })

  it('redirects unknown lessonId back to catalog with clear notice', () => {
    renderStudy(['/study/non-existent-lesson'])
    expect(screen.getByTestId('study-catalog')).toBeTruthy()
    expect(screen.getByTestId('study-notice').textContent).toContain(
      'Không tìm thấy bài học được yêu cầu',
    )
  })

  it('highlights F/J tactile bumps, expected key, recommended finger SVG, physical press, and wrong key', () => {
    const { container } = renderStudy(['/study/intro-space'])
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    const kbd = screen.getByTestId('virtual-keyboard')
    const keyF = kbd.querySelector('[data-key-code="KeyF"]')!
    const keyJ = kbd.querySelector('[data-key-code="KeyJ"]')!
    const keySpace = kbd.querySelector('[data-key-code="Space"]')!

    expect(keyF.getAttribute('data-tactile-bump')).toBe('true')
    expect(keyJ.getAttribute('data-tactile-bump')).toBe('true')
    expect(keyF.getAttribute('data-in-lesson')).toBe('true')
    expect(keySpace.getAttribute('data-in-lesson')).toBe('true')

    expect(keyF.getAttribute('data-key-state')).toBe('target')
    const hands = screen.getByTestId('hand-guide')
    expect(
      hands
        .querySelector('[data-finger-id="left-index"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
    expect(screen.getByTestId('hand-guidance-banner').textContent).toContain(
      'Tay trái — Ngón trỏ',
    )

    const input = screen.getByLabelText(
      'Vùng nhập bài luyện gõ 10 ngón',
    ) as HTMLTextAreaElement

    fireEvent.keyDown(input, { code: 'KeyD', key: 'd' })
    expect(
      kbd
        .querySelector('[data-key-code="KeyD"]')
        ?.getAttribute('data-key-state'),
    ).toBe('wrong')
    expect(
      kbd.querySelector('[data-key-code="KeyD"]')?.getAttribute('data-pressed'),
    ).toBe('true')
    fireEvent.keyUp(input, { code: 'KeyD', key: 'd' })

    fireEvent.keyDown(input, { code: 'KeyF', key: 'f' })
    typeIntoElement(input, 'f')
    fireEvent.keyUp(input, { code: 'KeyF', key: 'f' })

    expect(keySpace.getAttribute('data-key-state')).toBe('target')
    expect(
      container
        .querySelector('[data-finger-id="right-thumb"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
    expect(screen.getByTestId('hand-guidance-banner').textContent).toContain(
      'Ngón cái',
    )
  })

  it('highlights opposite Shift key and finger when lesson requires uppercase letter', () => {
    renderStudy(['/study/shift-lesson'], {
      chapters: [
        {
          id: 'shift-ch',
          title: 'Chương Shift',
          lessons: [
            {
              id: 'shift-lesson',
              chapterId: 'shift-ch',
              language: 'en',
              title: 'Chữ hoa F',
              instruction: 'Giữ Shift phải để gõ F hoa.',
              keys: ['KeyF', 'ShiftRight'],
              stages: ['F'],
            },
          ],
        },
      ],
    })

    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    const kbd = screen.getByTestId('virtual-keyboard')
    const hands = screen.getByTestId('hand-guide')
    expect(
      kbd
        .querySelector('[data-key-code="KeyF"]')
        ?.getAttribute('data-key-state'),
    ).toBe('target')
    expect(
      kbd
        .querySelector('[data-key-code="ShiftRight"]')
        ?.getAttribute('data-key-state'),
    ).toBe('target')
    expect(
      hands
        .querySelector('[data-finger-id="left-index"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
    expect(
      hands
        .querySelector('[data-finger-id="right-pinky"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
  })

  it('completes lesson, saves progress idempotently, supports retry and navigation between lessons', () => {
    const { mock } = renderStudy(['/study/intro-fj'])
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    const saveSpy = vi.spyOn(mock, 'saveProgress')
    const input = screen.getByLabelText(
      'Vùng nhập bài luyện gõ 10 ngón',
    ) as HTMLTextAreaElement
    typeIntoElement(input, 'ff jj ff jj ff jj ')

    expect(screen.getByTestId('study-result-view')).toBeTruthy()
    expect(saveSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Hoàn thành bài học')).toBeTruthy()

    const progress = mock.getProgress().find((p) => p.lessonId === 'intro-fj')
    expect(progress?.status).toBe('completed')
    expect(progress?.attempts).toBe(1)
    expect(progress?.bestAccuracy).toBe(100)

    fireEvent.click(screen.getByRole('button', { name: 'Học lại' }))
    expect(screen.getByLabelText('Vùng nhập bài luyện gõ 10 ngón')).toBe(
      document.activeElement,
    )

    // Navigating to next lesson opens that lesson's guide automatically
    fireEvent.click(screen.getByRole('button', { name: 'Bài tiếp theo' }))
    expect(
      screen.getByRole('heading', { name: 'Luân phiên hai ngón trỏ' }),
    ).toBeTruthy()
    expect(screen.getByTestId('study-guide-modal')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu gõ' }))

    fireEvent.click(screen.getByRole('button', { name: 'Danh mục' }))
    expect(screen.getByTestId('study-catalog')).toBeTruthy()
    expect(screen.getByText('1/3 bài hoàn thành')).toBeTruthy()
  })

  it('handles empty lesson catalog cleanly without throwing', () => {
    renderStudy(['/study'], { chapters: [] })
    expect(screen.getByTestId('study-empty-catalog')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Study' })).toBeTruthy()
  })
})
