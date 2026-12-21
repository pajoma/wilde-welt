import { test, expect } from '@playwright/test'

for (const width of [390, 1024]) {
  test('station fits viewport ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 })
    await page.goto('/')
    await expect(page.getByRole('heading')).toHaveText('Das Geheimnis unter dem Eis')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
