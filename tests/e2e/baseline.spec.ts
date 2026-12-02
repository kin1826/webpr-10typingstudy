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
    await page.goto('/test')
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

test('keeps native caret during a Vietnamese delete-and-insert rewrite', async ({
  page,
}) => {
  await page.goto('/test')
  await page.getByRole('button', { name: 'Mở cài đặt bài kiểm tra' }).click()
  await page.getByRole('switch', { name: 'Hiển thị vùng nhập' }).click()
  await page.keyboard.press('Escape')
  const input = page.locator('textarea.tp-visible-input')
  const firstWord = await page.locator('.tp-word').first().innerText()
  const prefix = firstWord + ' '
  await input.focus()
  await page.keyboard.insertText(prefix + 'thanh')
  await input.evaluate(
    (element, offset) =>
      (element as HTMLTextAreaElement).setSelectionRange(offset, offset),
    prefix.length + 3,
  )
  await page.keyboard.press('Backspace')
  await expect(input).toHaveValue(prefix + 'thnh')
  await page.keyboard.insertText('à')
  await expect(input).toHaveValue(prefix + 'thành')

  await input.evaluate((element) =>
    (element as HTMLTextAreaElement).setSelectionRange(0, 1),
  )
  await page.keyboard.insertText('x')
  await expect(input).toHaveValue(prefix + 'thành')
})

test('replays the ViKey marker and Backspace sequence for quyển and sách', async ({
  page,
}) => {
  await page.goto('/test')
  const input = page.locator('textarea')
  const firstWord = await page.locator('.tp-word').first().innerText()
  const prefix = firstWord + ' '
  await input.focus()

  async function replaceTail(
    marker: string,
    count: number,
    replacement: string,
  ) {
    await page.keyboard.insertText(marker)
    for (let index = 0; index <= count; index += 1) {
      await page.keyboard.press('Backspace')
    }
    await page.keyboard.insertText(replacement)
  }

  await page.keyboard.insertText(prefix + 'quye')
  await replaceTail('\u202f', 1, 'ê')
  await replaceTail('\u202f', 2, 'yể')
  await page.keyboard.insertText('n')
  await expect(input).toHaveValue(prefix + 'quyển')

  for (let index = 0; index < 'quyển'.length; index += 1) {
    await page.keyboard.press('Backspace')
  }
  await page.keyboard.insertText('sach')
  await replaceTail('\u200c', 3, 'ách')
  await expect(input).toHaveValue(prefix + 'sách')
})

for (const language of ['VI', 'EN']) {
  test(`keeps serving ${language} words above 500 WPM until time expires`, async ({
    page,
  }) => {
    await page.clock.install()
    await page.goto('/test')
    await page.getByRole('button', { name: language, exact: true }).click()
    const input = page.locator('textarea')
    const words = page.locator('.tp-word')
    await input.focus()

    const batchSize = 22
    const batches = 30
    let expectedText = ''
    for (let batch = 0; batch < batches; batch += 1) {
      const start = batch * batchSize
      const upcoming = (await words.allTextContents()).slice(
        start,
        start + batchSize,
      )
      expect(upcoming).toHaveLength(batchSize)
      const text = upcoming.join(' ') + ' '
      expectedText += text
      await page.keyboard.insertText(text)
      await expect(input).toHaveValue(expectedText)
      await page.clock.fastForward(1_900)
    }

    await expect(words.nth(batches * batchSize)).toHaveAttribute(
      'data-active',
      'true',
    )
    await expect(page.getByTestId('test-result-view')).toHaveCount(0)
    await page.clock.fastForward(3_000)
    await expect(page.getByTestId('test-result-view')).toBeVisible()
    const correct = new Intl.Segmenter().segment(expectedText)
    const metrics = await page.evaluate(() => {
      const history = JSON.parse(
        localStorage.getItem('typepx:history') ?? '{}',
      ).data
      return history[0].metrics
    })
    expect(metrics.correct).toBe(Array.from(correct).length)
    expect(metrics.accuracy).toBe(100)
    expect(metrics.wpm).toBeGreaterThan(500)
  })
}

test('scores only words sealed with Space in the 60-second Test', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/test')
  await expect(page.getByTestId('test-timer')).toHaveText('60')
  const errors = page.getByTestId('test-errors')
  const input = page.locator('textarea')
  const [first, second] = await page.locator('.tp-word').allTextContents()
  await input.focus()
  await page.keyboard.insertText('!')
  await expect(errors).toHaveText('Số lỗi 0')
  await page.keyboard.press('Backspace')
  await page.keyboard.insertText(first)
  await page.keyboard.press('Space')
  await expect(errors).toHaveText('Số lỗi 0')

  await page.keyboard.insertText('!'.repeat(second.length))
  await expect(errors).toHaveText('Số lỗi 0')
  await page.keyboard.press('Space')
  await expect(errors).toHaveText(`Số lỗi ${second.length}`)
  await page.keyboard.insertText('!')
  await page.clock.fastForward(60_000)
  await expect(page.getByTestId('test-result-view')).toBeVisible()
  await page.goto('/history')
  await page.reload()
  await expect(page.getByTestId('history-run-count')).toHaveText('1')
  const [saved] = await page.evaluate(
    () => JSON.parse(localStorage.getItem('typepx:history') ?? '{}').data,
  )
  expect(saved.elapsedMs).toBe(60_000)
  expect(saved.metrics).toMatchObject({
    correct: first.length + 2,
    incorrect: second.length,
    correctedErrors: 0,
  })
  expect(saved.errorsByCharacter).toEqual({ '!': second.length })
})
