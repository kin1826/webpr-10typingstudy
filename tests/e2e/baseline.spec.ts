import { expect, test } from '@playwright/test'

test('production entry opens Test and supports a Study deep link', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/test$/)
  await expect(
    page.getByRole('heading', { name: 'Test', exact: true }),
  ).toBeVisible()
  await page.goto('/study')
  await expect(
    page.getByRole('heading', { name: 'Study', exact: true }),
  ).toBeVisible()
})

for (const language of ['vi', 'en']) {
  test(`completes and persists a real ${language} session`, async ({
    page,
  }) => {
    await page.clock.install()
    await page.goto('/')
    await page
      .getByRole('button', { name: language.toUpperCase(), exact: true })
      .click()
    const input = page.locator('textarea')
    const word = await page.locator('.tp-word').first().innerText()
    await input.focus()
    await page.keyboard.insertText(word + ' ')
    await page.keyboard.press('Backspace')
    await expect(input).toHaveValue(word + ' ')
    await input.blur()
    await page.clock.fastForward(60_000)
    await expect(page.getByTestId('test-result-view')).toBeVisible()
    const history = () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('typepx:history') || '{}').data,
      )
    await expect.poll(history).toHaveLength(1)
    const [result] = await history()
    expect(result).toMatchObject({
      language,
      elapsedMs: 60_000,
      metrics: { accuracy: 100, correct: Array.from(word).length + 1 },
    })
    expect(result.samples).toHaveLength(60)
    await page.reload()
    await expect(page.getByTestId('test-timer')).toHaveText('60')
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    expect(await history()).toEqual([result])
  })
}

test('renders only the active Vietnamese composition and accepts its final NFC text', async ({
  page,
}) => {
  await page.goto('/test')
  const firstWord = await page.locator('.tp-word').first().innerText()
  const input = page.locator('textarea')
  await input.focus()
  await page.keyboard.insertText(firstWord + ' ')
  const ime = await page.context().newCDPSession(page)
  for (const draft of ['tru', 'trươ', 'trường'.normalize('NFD')]) {
    await ime.send('Input.imeSetComposition', {
      text: draft,
      selectionStart: draft.length,
      selectionEnd: draft.length,
    })
    await expect(page.getByTestId('ime-preview')).toHaveText(
      draft.normalize('NFC'),
    )
  }
  await ime.send('Input.insertText', { text: 'trường' })
  await expect(page.getByTestId('ime-preview')).toHaveCount(0)
  expect((await input.inputValue()).normalize('NFC')).toBe(
    firstWord + ' trường',
  )
})
