import { expect, test } from '@playwright/test'

for (const width of [390, 1024]) {
  test('offline expedition ' + width, async ({ page, context }, testInfo) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 768 })
    await page.goto('/')
    const click = (name) =>
      page
        .getByRole('button', { name, exact: typeof name === 'string' })
        .click()
    async function checkArt(position) {
      const art = page.locator('.task-art')
      await expect(art).toHaveCSS('object-position', '50% ' + position + '%')
      await expect
        .poll(() => art.evaluate((img) => img.naturalWidth))
        .toBeGreaterThan(0)
      await page.screenshot({
        path: testInfo.outputPath('art-' + position + '.png'),
      })
    }
    async function keep(n) {
      const slider = page.getByRole('slider', { name: 'Originale behalten' })
      await slider.press('Home')
      for (let i = 0; i < n; i++) await slider.press('ArrowRight')
      await click(/Originale sichern/)
    }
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
    await expect(page.locator('.speaker img')).toHaveAttribute(
      'alt',
      'Dr. Nora',
    )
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
    await click(/Mikrofon einschalten/)
    await text('Uhrzeit fehlt')
    await click(/Wie finden wir die Uhrzeit/)
    await text('Bordcomputer')
    await click(/Speicher aufteilen/)
    await resume('Platz schaffen')
    await text('für die Bilder')
    await click(/Warum alle Aufnahmen/)
    await resume('Genau die fehlende Aufnahme')
    await expect(page.locator('.pad')).toHaveCount(0)
    await click(/Speicher aufteilen/)
    await text('Wie viele Plätze')
    await expect(page.locator('.transfer')).toHaveCount(0)
    await expect(page.locator('.speaker img')).toHaveAttribute('alt', 'Max')
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt(0)
    if (width === 390) {
      await click('6')
      await text('Die letzte Abendaufnahme bleibt auf der Boje')
      await expect(page.locator('.task-art')).toHaveCount(0)
      await text('An Bord · 6')
      await text('Auf der Boje · 1')
      await page.screenshot({ path: testInfo.outputPath('transfer.png') })
      await expect(page.locator('.grid')).toHaveCount(0)
      await click('8')
      await resume('Ein Platz bleibt leer')
      await text('für ein Kamerabild')
      await click('Datei 1')
      await click(/Auswahl prüfen/)
      await resume('4 + 3 = 7')
      await click(/Mit Nora/)
    } else await click('7')
    await resume('Alle 7')
    await text('Klopfen suchen')
    await click(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt(50)
    if (width === 390) {
      await keep(6)
      await text('Kopien weg')
      await text('doppelt ins Buch')
    }
    await keep(5)
    await resume('5 verschiedene')
    await click(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt(100)
    if (width === 390) {
      await click('1')
      await text('schon Bilder')
      await text('ohne Bild')
    }
    await click('2')
    await resume('noch 2 Bilder')
    await click(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await resume('Eine Spur')
    await page.screenshot({ path: testInfo.outputPath('archive.png') })
    await expect(page.locator('body')).not.toContainText('Narwal')
    await click(/12:48/)
    await text('anderer Rhythmus')
    await click(/09:12/)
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
    await click(/Mikrofon einschalten/)
    await text('Uhrzeit fehlt')
    await click(/Wie finden wir die Uhrzeit/)
    await text('Bordcomputer')
    await click(/Speicher aufteilen/)
    await text('5 Aufnahmen')
    for (const n of ['8', '7', '3']) {
      await expect(page.locator('.grid')).toHaveCount(0)
      if (n === '7') {
        if (width === 390) {
          await keep(6)
          await text('Original fehlen')
        }
        await keep(7)
      } else {
        if (n === '3' && width === 390) {
          await click('4')
          await text('zweimal an')
        }
        await click(n)
      }
      await click(/Weiter/)
      await expect(page.locator('.grid')).toHaveCount(0)
    }
    await text('Eine Spur')
    await click(/12:48/)
    await click(/Ins Forschungsbuch/)
    await click(/12:48/)
    await resume('Basiskarte 01')
    await click('Einstellungen')
    await expect(page.locator('dialog')).toContainText('1 Entdeckung')
    await click('Expedition neu starten')
    await resume('Geheimnis')
    await click(/Expedition starten/)
    await click(/An Bord/)
    await click(/Mikrofon einschalten/)
    await text('Uhrzeit fehlt')
    await click(/Wie finden wir die Uhrzeit/)
    await text('Bordcomputer')
    await click(/Speicher aufteilen/)
    await click('Hilfe')
    await expect(page.locator('.grid')).toBeVisible()
    await expect(page.locator('.speaker img')).toHaveAttribute(
      'alt',
      'Dr. Nora',
    )
  })
}
