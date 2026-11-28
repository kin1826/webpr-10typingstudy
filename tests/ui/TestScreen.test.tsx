import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { ServicesProvider } from '../../src/app/services'
import type { TypePX } from '../../src/contracts'
import { AppRoutes } from '../../src/routes'
import {
  createMidSessionViFixture,
  createSampleResult,
} from '../mocks/fixtures'
import { createMockTypePX, type MockTypePXOptions } from '../mocks/mockTypePX'

afterEach(() => {
  cleanup()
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

describe('TypePX U01 Shell and Test Screen', () => {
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

  it('updates Settings and keeps the same buffer when toggling showInput', () => {
    const { mock } = renderWithMock(['/test'], {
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

    const switches = screen.getAllByRole('switch')
    fireEvent.click(switches[1])
    expect(mock.getSettings().showInput).toBe(true)

    const visibleInput = screen.getByPlaceholderText(
      'Gõ trực tiếp từ đang hiện ở trên...',
    ) as HTMLTextAreaElement
    expect(visibleInput.value).toBe('trường Ngu')
  })

  it('renders correct, incorrect, and finished result metrics from mock snapshots', () => {
    const { container } = renderWithMock(['/test'], {
      initialSession: createMidSessionViFixture(),
    })
    expect(container.querySelectorAll('[data-mark="correct"]').length).toBe(9)
    expect(container.querySelectorAll('[data-mark="incorrect"]').length).toBe(1)

    cleanup()

    const finishedSession = {
      ...createMidSessionViFixture(),
      phase: 'finished' as const,
      remainingMs: 0,
      result: createSampleResult('vi'),
    }
    renderWithMock(['/test'], { initialSession: finishedSession })
    expect(screen.getByLabelText('Kết quả lượt gõ')).toBeTruthy()
    expect(screen.getByText('98.0%')).toBeTruthy()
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

  it('resets session when clicking Làm lại', () => {
    renderWithMock(['/test'], {
      initialSession: createMidSessionViFixture(),
    })
    expect(screen.getByTestId('test-timer').textContent).toBe('52')
    fireEvent.click(screen.getByRole('button', { name: 'Làm lại' }))
    expect(screen.getByTestId('test-timer').textContent).toBe('60')
  })
})
