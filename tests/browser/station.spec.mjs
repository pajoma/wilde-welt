import { expect, test } from '@playwright/test'

for (const width of [390, 1024]) {
  test('offline expedition ' + width, async ({ page, context }, testInfo) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 768 })
    await page.goto('/')
    const click = (name) =>
      page
        .getByRole('button', { name, exact: typeof name === 'string' })
        .click()
    const text = (value) => expect(page.locator('main')).toContainText(value)
    async function resume(value) {
      await text(value)
      await page.reload()
      await text(value)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width)
    }
    await expect(page.getByRole('heading')).toHaveText(
      'Das Geheimnis unter dem Eis',
    )
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await context.setOffline(true)
    await resume('Geheimnis')
    await page.screenshot({ path: testInfo.outputPath('station.png') })
    await click(/Expedition starten/)
    await resume('Ausweis')
    if (width === 390) {
      await click('Einstellungen')
      await page.getByRole('checkbox').check()
      await click('Schließen')
    }
    await click(/An Bord/)
    await resume('Ahoi')
    if (width === 390) {
      await click(/KI-Demo/)
      await text('Unterwassermikrofon')
    } else await expect(page.getByText(/KI-Demo/)).toHaveCount(0)
    await click(/Aufnahmen öffnen/)
    await resume('Platz schaffen')
    await page.screenshot({ path: testInfo.outputPath('task.png') })
    if (width === 390) {
      await click('6')
      await text('1 übrig')
      await click('8')
      await resume('1 leer')
      await click('Datei 1')
      await click(/Auswahl prüfen/)
      await resume('4 + 3 = 7')
      await click(/Mit Nora/)
    } else await click('7')
    await resume('Alle 7')
    await click(/Weiter/)
    if (width === 390) {
      await click('6')
      await text('Kopien weg')
    }
    await click('5')
    await resume('5 verschiedene')
    await click(/Weiter/)
    if (width === 390) {
      await click('1')
      await text('Fragezeichen')
    }
    await click('2')
    await resume('noch 2 Bilder')
    await click(/Weiter/)
    await resume('Eine Spur')
    await expect(page.locator('body')).not.toContainText('Narwal')
    await click('09:12')
    await resume('Ein Narwal')
    await click(/Ins Forschungsbuch/)
    await click(/12:48/)
    await text('Vergleiche')
    await click(/09:12/)
    await resume('Basiskarte 01')
    await click('Einstellungen')
    await expect(page.locator('dialog')).toContainText('1 Entdeckung')
    await expect(page.locator('dialog')).toContainText(
      'Versuche mit Hilfe · ' + (width === 390 ? 3 : 0),
    )
    await click('Schließen')
    await click(/Neue Aufnahmen/)
    await click(/Aufnahmen öffnen/)
    await text('5 Aufnahmen')
    for (const n of ['8', '7', '3']) {
      await click(n)
      await click(/Weiter/)
    }
    await text('Eine Spur')
    await click('12:48')
    await click(/Ins Forschungsbuch/)
    await click(/12:48/)
    await resume('Basiskarte 01')
    await click('Einstellungen')
    await expect(page.locator('dialog')).toContainText('1 Entdeckung')
  })
}
