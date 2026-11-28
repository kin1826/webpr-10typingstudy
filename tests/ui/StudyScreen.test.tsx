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

describe('TypePX U03 Study Catalog, Practice, Virtual Keyboard and Hand Guide', () => {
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

    const kbd = screen.getByTestId('virtual-keyboard')
    const keyF = kbd.querySelector('[data-key-code="KeyF"]')!
    const keyJ = kbd.querySelector('[data-key-code="KeyJ"]')!
    const keySpace = kbd.querySelector('[data-key-code="Space"]')!

    expect(keyF.getAttribute('data-tactile-bump')).toBe('true')
    expect(keyJ.getAttribute('data-tactile-bump')).toBe('true')
    expect(keyF.getAttribute('data-in-lesson')).toBe('true')
    expect(keySpace.getAttribute('data-in-lesson')).toBe('true')

    // First expected character in intro-space ("f j fj jf...") is 'f' -> KeyF + left-index finger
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
    fireEvent.focus(input)

    // Physical key press on wrong key 'KeyD' marks KeyD wrong and pressed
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

    // Type 'f', next expected key becomes ' ' -> Space + thumb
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
    const saveSpy = vi.spyOn(mock, 'saveProgress')

    const input = screen.getByLabelText(
      'Vùng nhập bài luyện gõ 10 ngón',
    ) as HTMLTextAreaElement
    fireEvent.focus(input)
    typeIntoElement(input, 'ff jj ff jj ff jj')

    expect(screen.getByTestId('study-result-view')).toBeTruthy()
    expect(saveSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Hoàn thành bài học')).toBeTruthy()

    const progress = mock.getProgress().find((p) => p.lessonId === 'intro-fj')
    expect(progress?.status).toBe('completed')
    expect(progress?.attempts).toBe(1)
    expect(progress?.bestAccuracy).toBe(100)

    // Retry lesson returns directly to practice and keeps focus
    fireEvent.click(screen.getByRole('button', { name: 'Học lại' }))
    expect(screen.getByLabelText('Vùng nhập bài luyện gõ 10 ngón')).toBe(
      document.activeElement,
    )

    // Navigate to next lesson and back to catalog
    fireEvent.click(screen.getByRole('button', { name: 'Bài tiếp theo' }))
    expect(
      screen.getByRole('heading', { name: 'Luân phiên hai ngón trỏ' }),
    ).toBeTruthy()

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
