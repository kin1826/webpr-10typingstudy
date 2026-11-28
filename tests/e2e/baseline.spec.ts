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
