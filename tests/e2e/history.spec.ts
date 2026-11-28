import { expect, test } from '@playwright/test'

test('filters saved tests and clears only the selected language', async ({
  page,
}) => {
  await page.clock.install()
  for (const language of ['VI', 'EN']) {
    await page.goto('/test')
    await page.getByRole('button', { name: language, exact: true }).click()
    const word = await page.locator('.tp-word').first().innerText()
    await page.locator('textarea').focus()
    await page.keyboard.insertText(word + ' ')
    await page.clock.fastForward(60_000)
    await expect(page.getByTestId('test-result-view')).toBeVisible()
  }

  await page.goto('/history')
  const filter = page.getByRole('group', { name: 'Filter history by language' })
  const vietnamese = filter.getByRole('button', { name: 'Vietnamese' })
  const english = filter.getByRole('button', { name: 'English' })
  const count = page.getByTestId('history-run-count')
  await expect(count).toHaveText('1')
  await vietnamese.click()
  await expect(count).toHaveText('1')

  const clear = page.getByRole('button', { name: 'Clear history' })
  const dialog = page.getByRole('alertdialog')
  await clear.click()
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(clear).toBeFocused()
  await expect(count).toHaveText('1')

  await clear.click()
  await dialog.getByRole('button', { name: 'Clear history' }).click()
  await expect(vietnamese).toBeFocused()
  await expect(page.getByTestId('history-empty-state')).toBeVisible()
  await page.reload()
  await expect(english).toHaveAttribute('aria-pressed', 'true')
  await expect(count).toHaveText('1')
  await vietnamese.click()
  await expect(page.getByTestId('history-empty-state')).toBeVisible()
})
