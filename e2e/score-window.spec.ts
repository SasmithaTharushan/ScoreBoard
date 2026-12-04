import { expect, test } from '@playwright/test'

test('scores can be followed in a separate window that updates live', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Continue in demo mode' }).click()
  await page.fill('#ta', 'Lions')
  await page.fill('#tb', 'Tigers')
  await page.getByRole('button', { name: 'Create match & start scoring' }).click()
  await expect(page).toHaveURL(/\/score$/)

  const opened = page.waitForEvent('popup')
  await page.getByRole('button', { name: 'Score window' }).click()
  const scores = await opened
  await expect(scores).toHaveURL(/\/tv$/)
  await expect(scores.getByText('No balls bowled yet')).toBeVisible()

  await page.getByRole('button', { name: '6', exact: true }).click()
  await expect(scores.getByText('6/0')).toBeVisible()

  const closed = scores.waitForEvent('close')
  await scores.getByRole('button', { name: 'Close window' }).click()
  await closed
})
