import { test, expect } from '@playwright/test'

test('music card exposes compact native controls and stays within a narrow page', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('.music-card')
  const card = cards.first()
  await expect(cards).toHaveCount(2)
  await expect(card).toBeVisible()
  await expect(card.locator('iframe')).toHaveCount(0)
  await expect(card.locator('audio')).toHaveAttribute('src', '/audio/Quadeca - Hell of a time.opus')
  await expect(page.locator('.music-progress').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /play hell of a time/ })).toBeVisible()
  await page.getByRole('button', { name: 'more details for hell of a time' }).click()
  await expect(page.getByRole('button', { name: 'restart hell of a time' })).toBeVisible()
  const slider = page.getByRole('slider', { name: 'volume level for hell of a time' })
  await expect(slider).toBeVisible()
  await page.getByRole('button', { name: 'mute hell of a time' }).click()
  await expect(slider).toHaveValue('0')
  await page.getByRole('button', { name: 'unmute hell of a time' }).click()
  await expect(slider).not.toHaveValue('0')
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
})


test('about keeps its sections and no longer carries the hobby archives', async ({ page }) => {
  await page.goto('/')
  for (const id of ['currently', 'experience', 'next', 'outside', 'education'])
    await expect(page.locator(`#${id}`)).toBeVisible()
  await expect(page.locator('.hobbies-section, .hobby-collection, .motif-rule')).toHaveCount(0)
  await expect(page.getByText('motion graphics')).toHaveCount(0)
  await expect(page.locator('#outside .link-badge-instagram')).toHaveAttribute('href', 'https://www.instagram.com/cryojs/')
})

test('the song card stays on screen on phones', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    for (const song of ['hell of a time', "c'est la vie"]) {
      await page.getByRole('button', { name: `more details for ${song}` }).click()
      const box = await page.locator('.music-details-popover').boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      await page.keyboard.press('Escape')
    }
  }
})
