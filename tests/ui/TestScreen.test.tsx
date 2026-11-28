import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ServicesProvider } from '../../src/app/services'
import type { TypePX } from '../../src/contracts'
import { AppRoutes } from '../../src/routes'
import {
  createExtraCharsViFixture,
  createFinishedSessionFixture,
  createMidSessionViFixture,
} from '../mocks/fixtures'
import { createMockTypePX, type MockTypePXOptions } from '../mocks/mockTypePX'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('lang')
})

function renderWithMock(
  initialEntries: string[] = ['/'],
  options?: MockTypePXOptions,
) {
  const mock: TypePX = createMockTypePX(options)
  const view = render(
    <ServicesProvider services={mock}>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </ServicesProvider>,
  )
  return { mock, ...view }
}

function typeIntoElement(element: HTMLTextAreaElement, nextValue: string) {
  element.value = nextValue
  element.setSelectionRange(nextValue.length, nextValue.length)
  fireEvent.input(element, { inputType: 'insertText', data: nextValue })
}

describe('TypePX U02 Interactive Test, StrictMode, Sound and Settings', () => {
  it('opens Test from root, shows timer 60 and Vietnamese words including trường Nguyễn', async () => {
    renderWithMock(['/'])
    expect(await screen.findByRole('heading', { name: 'Test' })).toBeTruthy()
    expect(screen.getByTestId('test-timer').textContent).toBe('60')
    expect(screen.getByTestId('typing-viewport').textContent).toContain(
      'trường Nguyễn',
    )
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('toggles Light/Dark theme and updates DOM data-theme + mock settings', () => {
    const { mock } = renderWithMock(['/test'])
    const themeBtn = screen.getByRole('button', {
      name: 'Chuyển sang giao diện tối',
    })
    fireEvent.click(themeBtn)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(mock.getSettings().theme).toBe('dark')

    const toLightBtn = screen.getByRole('button', {
      name: 'Chuyển sang giao diện sáng',
    })
    fireEvent.click(toLightBtn)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(mock.getSettings().theme).toBe('light')
  })

  it('switches language VI/EN and recreates the Test session buffer', () => {
    const { mock } = renderWithMock(['/test'])
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(mock.getSettings().language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByTestId('typing-viewport').textContent).toContain(
      'keyboard',
    )
    expect(screen.getByRole('button', { name: 'Restart' })).toBeTruthy()
  })

  it('focuses typing textarea, toggles blur prompt, and blocks paste', () => {
    renderWithMock(['/test'])
    const input = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement

    expect(
      screen.getByText('Bấm vào đây hoặc nhấn Tab để tiếp tục.'),
    ).toBeTruthy()

    fireEvent.focus(input)
    expect(
      screen.queryByText('Bấm vào đây hoặc nhấn Tab để tiếp tục.'),
    ).toBeNull()

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true })
    input.dispatchEvent(pasteEvent)
    expect(pasteEvent.defaultPrevented).toBe(true)

    fireEvent.blur(input)
    expect(
      screen.getByText('Bấm vào đây hoặc nhấn Tab để tiếp tục.'),
    ).toBeTruthy()
  })

  it('survives React StrictMode mount/cleanup/remount and keeps bindTypingInput responsive', () => {
    const mock = createMockTypePX()
    const createSpy = vi.spyOn(mock, 'createSession')

    const { unmount } = render(
      <StrictMode>
        <ServicesProvider services={mock}>
          <MemoryRouter initialEntries={['/test']}>
            <AppRoutes />
          </MemoryRouter>
        </ServicesProvider>
      </StrictMode>,
    )

    const createdControllers = createSpy.mock.results.map((r) => r.value)
    expect(createdControllers.length).toBeGreaterThanOrEqual(1)
    const activeController = createdControllers[createdControllers.length - 1]
    const disposeSpy = vi.spyOn(activeController, 'dispose')

    const input = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement
    fireEvent.focus(input)
    typeIntoElement(input, 'trường')

    const snap = activeController.getSnapshot()
    expect(snap.phase).toBe('running')
    expect(snap.committed).toBe('trường')
    expect(snap.caret).toBe(6)

    unmount()
    expect(disposeSpy).toHaveBeenCalled()
  })

  it('renders extra characters and positions caret cleanly after extra input', () => {
    const { container } = renderWithMock(['/test'], {
      initialSession: createExtraCharsViFixture(),
    })

    const extraChars = container.querySelectorAll('[data-mark="extra"]')
    expect(extraChars.length).toBe(2)
    expect(
      Array.from(extraChars)
        .map((el) => el.textContent)
        .join(''),
    ).toBe('xy')

    const activeWords = container.querySelectorAll('[data-active="true"]')
    expect(activeWords.length).toBe(1)
    expect(activeWords[0].textContent).toBe('trườngxy')
  })

  it('locks words after committed Space and prevents editing earlier words', () => {
    renderWithMock(['/test'])
    const input = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement

    fireEvent.focus(input)
    typeIntoElement(input, 'trường ')
    expect(input.value).toBe('trường ')

    // Attempt to alter locked word before Space
    typeIntoElement(input, 'truong ')
    expect(input.value).toBe('trường ')
  })

  it('updates all Settings controls and preserves buffer when toggling showInput', () => {
    const { mock, container } = renderWithMock(['/test'], {
      initialSession: createMidSessionViFixture(),
    })

    const settingsBtn = screen.getByRole('button', {
      name: 'Mở cài đặt bài kiểm tra',
    })
    fireEvent.click(settingsBtn)
    expect(screen.getByRole('dialog', { name: 'Cài đặt Test' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Cỡ chữ: Lớn' }))
    expect(mock.getSettings().fontSize).toBe(4)

    const lineGroup = screen.getByRole('group', { name: 'Số dòng hiển thị' })
    fireEvent.click(lineGroup.querySelectorAll('button')[4])
    expect(mock.getSettings().lines).toBe(5)

    const soundSwitch = screen.getByRole('switch', {
      name: 'Âm thanh gõ phím',
    })
    fireEvent.click(soundSwitch)
    expect(mock.getSettings().sound).toBe(true)

    const showInputSwitch = screen.getByRole('switch', {
      name: 'Hiển thị vùng nhập',
    })
    fireEvent.click(showInputSwitch)
    expect(mock.getSettings().showInput).toBe(true)

    const visibleInput = screen.getByPlaceholderText(
      'Gõ trực tiếp từ đang hiện ở trên...',
    ) as HTMLTextAreaElement
    expect(visibleInput.value).toBe('trường Ngu')
    expect(container.querySelectorAll('[data-mark="correct"]').length).toBe(9)
    expect(container.querySelectorAll('[data-mark="incorrect"]').length).toBe(1)
  })

  it('plays keystroke sound only when sound is enabled and valid input commits', () => {
    const oscStart = vi.fn()
    const FakeAudioContext = vi.fn().mockImplementation(function (
      this: unknown,
    ) {
      return {
        state: 'running',
        currentTime: 0,
        destination: {},
        resume: vi.fn(),
        createOscillator: () => ({
          type: 'sine',
          frequency: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
          start: oscStart,
          stop: vi.fn(),
        }),
        createGain: () => ({
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
        }),
      }
    })
    vi.stubGlobal('AudioContext', FakeAudioContext)

    renderWithMock(['/test'], { settings: { sound: false } })
    const input = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement

    fireEvent.focus(input)
    typeIntoElement(input, 't')
    expect(oscStart).not.toHaveBeenCalled()

    // Enable sound in Settings and type valid next char
    fireEvent.click(
      screen.getByRole('button', { name: 'Mở cài đặt bài kiểm tra' }),
    )
    fireEvent.click(screen.getByRole('switch', { name: 'Âm thanh gõ phím' }))
    fireEvent.click(screen.getByRole('button', { name: 'Đóng cài đặt' }))

    const inputAfter = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement
    fireEvent.focus(inputAfter)
    typeIntoElement(inputAfter, 'tr')
    expect(oscStart).toHaveBeenCalledTimes(1)

    // Resetting session must not emit a spurious keystroke click
    fireEvent.click(screen.getByRole('button', { name: 'Làm lại' }))
    expect(oscStart).toHaveBeenCalledTimes(1)
  })

  it('transitions to Result screen on timeout, renders chart & metrics, and resets back to focused Test', () => {
    vi.useFakeTimers()
    const { mock } = renderWithMock(['/test'], { durationMs: 2000 })

    const input = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement
    fireEvent.focus(input)
    typeIntoElement(input, 'trường')

    act(() => {
      vi.advanceTimersByTime(2300)
    })

    expect(screen.getByTestId('test-result-view')).toBeTruthy()
    expect(mock.getHistory('vi').length).toBe(1)

    fireEvent.click(screen.getByRole('button', { name: 'Luyện tập lại' }))
    expect(screen.getByTestId('test-timer').textContent).toBe('2')
    const resetInput = screen.getByLabelText(
      'Vùng nhập văn bản kiểm tra tốc độ gõ',
    ) as HTMLTextAreaElement
    expect(document.activeElement).toBe(resetInput)
  })

  it('navigates between Test, Study, and Games shells', () => {
    renderWithMock(['/test'])
    fireEvent.click(screen.getByRole('link', { name: 'Study' }))
    expect(screen.getByRole('heading', { name: 'Study' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'Games' }))
    expect(screen.getByRole('heading', { name: 'Games' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'Test' }))
    expect(screen.getByRole('heading', { name: 'Test' })).toBeTruthy()
  })

  it('resets active mid-session back to ready timer when clicking Làm lại', () => {
    renderWithMock(['/test'], {
      initialSession: createMidSessionViFixture(),
    })
    expect(screen.getByTestId('test-timer').textContent).toBe('52')
    fireEvent.click(screen.getByRole('button', { name: 'Làm lại' }))
    expect(screen.getByTestId('test-timer').textContent).toBe('60')
  })

  it('renders finished result screen directly when initialSession is finished', () => {
    renderWithMock(['/test'], {
      initialSession: createFinishedSessionFixture('vi'),
    })
    expect(screen.getByTestId('test-result-view')).toBeTruthy()
    expect(screen.getByText('98.0%')).toBeTruthy()
  })
})
