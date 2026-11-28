import { expect, test } from '@playwright/test'
import { chapters } from '../../src/data/lessons'

test('completes the pilot chapter, retries a lesson and restores progress', async ({
  page,
}) => {
  const { lessons } = chapters[0]
  await page.goto('/study')
  await page.getByRole('button', { name: 'Bắt đầu học' }).first().click()
  const result = page.getByTestId('study-result-view')
  for (const [index, lesson] of lessons.entries()) {
    await expect(
      page.getByRole('heading', { name: lesson.title }),
    ).toBeVisible()
    const target = lesson.stages.join(' ')
    const input = page.locator('textarea')
    if (index === 0) {
      await expect(
        page.locator('[data-key-code="KeyF"] .tp-kbd-badge-dot'),
      ).toBeVisible()
      await expect(
        page.locator('[data-finger-id="left-index"]'),
      ).toHaveAttribute('data-active', 'true')
      await input.focus()
      await page.keyboard.type(target.replace('ffff', 'xxxx'))
      await expect(result.getByText('Chưa đạt 95% độ chính xác')).toBeVisible()
      await result.getByRole('button', { name: 'Học lại' }).click()
    }
    await input.focus()
    await page.keyboard.type(target)
    await expect(
      result.getByText('Hoàn thành bài học', { exact: true }),
    ).toBeVisible()
    const action = index < lessons.length - 1 ? 'Bài tiếp theo' : 'Danh mục'
    await result.getByRole('button', { name: action }).click()
  }
  await page.reload()
  await expect(page.getByText('3/3 bài hoàn thành')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Học lại' })).toHaveCount(3)
})
