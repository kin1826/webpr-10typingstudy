import { expect, test } from '@playwright/test'
import { chapters } from '../../src/data/lessons'

test('completes the pilot chapter, retries a lesson and restores progress', async ({
  page,
}) => {
  const { lessons } = chapters[0]
  await page.goto('/study')
  await page.getByRole('button', { name: 'Bắt đầu học' }).first().click()
  const result = page.getByTestId('study-result-view')
  const guide = page.getByTestId('study-guide-modal')

  for (const [index, lesson] of lessons.entries()) {
    await expect(
      page.getByRole('heading', { name: lesson.title, exact: true }),
    ).toBeVisible()
    await expect(guide).toBeVisible()

    if (index === 0) {
      // Tab and Shift+Tab remain trapped inside the open guide modal
      const startBtn = guide.getByRole('button', { name: 'Bắt đầu gõ' })
      const closeBtn = guide.getByRole('button', { name: 'Đóng hướng dẫn' })
      await expect(startBtn).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(closeBtn).toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await expect(startBtn).toBeFocused()
      await startBtn.click()
    } else if (index === 1) {
      await page.keyboard.press('Escape')
    } else {
      await guide.getByRole('button', { name: 'Bắt đầu gõ' }).click()
    }

    await expect(guide).toBeHidden()
    const input = page.locator('textarea')
    await expect(input).toBeFocused()

    const target = lesson.stages.join(' ')
    const progress = page.getByRole('progressbar', { name: 'Tiến độ' })
    if (index === 0) {
      await expect(
        page.locator('[data-key-code="KeyF"] .tp-kbd-badge-dot'),
      ).toBeVisible()
      await expect(
        page.locator('[data-finger-id="left-index"]'),
      ).toHaveAttribute('data-active', 'true')

      // Type fff, move caret left once, re-open and close guide -> caret stays at index 2
      await page.keyboard.type('fff')
      await page.keyboard.press('ArrowLeft')
      await page.getByRole('button', { name: 'Hướng dẫn' }).click()
      await expect(guide).toBeVisible()
      await guide.getByRole('button', { name: 'Bắt đầu gõ' }).click()
      await expect(guide).toBeHidden()
      await expect(input).toBeFocused()
      const selection = await input.evaluate((el) => {
        const textarea = el as HTMLTextAreaElement
        return { start: textarea.selectionStart, end: textarea.selectionEnd }
      })
      expect(selection).toEqual({ start: 2, end: 2 })

      await expect(progress).toHaveAttribute('aria-valuenow', '0')
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Space')
      await expect(progress).toHaveAttribute('aria-valuenow', '1')
      await expect(page.locator('.tp-char[data-mark=skipped]')).toHaveCount(1)
      await page.keyboard.press('Backspace')
      await expect(input).toHaveValue('fff ')
      await expect(progress).toHaveAttribute('aria-valuenow', '1')

      await page.getByRole('button', { name: 'Làm lại' }).click()
      await expect(input).toBeFocused()
      await page.keyboard.insertText(target.replace(/[fj]/gu, 'x') + ' ')
      await expect(result.getByText('Chưa đạt 95% độ chính xác')).toBeVisible()
      await result.getByRole('button', { name: 'Học lại' }).click()
      await expect(input).toBeFocused()
    }

    await page.keyboard.insertText(target)
    await expect(progress).toHaveAttribute('aria-valuenow', '99')
    await expect(result).toHaveCount(0)
    await page.keyboard.press('Space')
    await expect(
      result.getByText('Hoàn thành bài học', { exact: true }),
    ).toBeVisible()
    await expect(progress).toHaveAttribute('aria-valuenow', '100')
    const action = index < lessons.length - 1 ? 'Bài tiếp theo' : 'Danh mục'
    await result.getByRole('button', { name: action }).click()
  }
  await page.reload()
  await expect(page.getByText('3/3 bài hoàn thành')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Học lại' })).toHaveCount(3)
})

test('commits a ViKey rewrite as one group in a Vietnamese lesson', async ({
  page,
}) => {
  await page.goto('/study/vietnamese-combined')
  await expect(page.getByRole('button', { name: 'Bắt đầu gõ' })).toBeFocused()
  await page.keyboard.press('Escape')
  const input = page.locator('textarea')
  await expect(input).toBeFocused()
  await page.keyboard.insertText('quye')
  for (const [count, replacement] of [
    [1, 'ê'],
    [2, 'yể'],
  ] as const) {
    await page.keyboard.insertText('\u202f')
    for (let index = 0; index <= count; index += 1) {
      await page.keyboard.press('Backspace')
    }
    await page.keyboard.insertText(replacement)
  }
  await page.keyboard.insertText('n')
  await expect(input).toHaveValue('quyển')
  await page.keyboard.press('Space')
  await expect(input).toHaveValue('quyển ')
  await expect(
    page.getByRole('progressbar', { name: 'Tiến độ' }),
  ).toHaveAttribute('aria-valuenow', '1')
})
