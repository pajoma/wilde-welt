import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [390, 844],
  [1024, 768],
  [768, 1024],
  [1180, 820],
]) {
  test('offline expedition ' + width, async ({ page, context }, testInfo) => {
    await page.setViewportSize({ width, height })
    const withHints = width === 390 || width === 1024 || width === 768
    await page.goto('/')
    const click = (name) =>
      page
        .getByRole('button', { name, exact: typeof name === 'string' })
        .click()
    async function primary(name) {
      const action = page.locator('main button.primary')
      await expect(action).toHaveAccessibleName(name)
      const bounds = await action.boundingBox()
      expect(bounds.height).toBeGreaterThanOrEqual(width < 761 ? 64 : 72)
      await expect(action).toHaveCSS('background-image', /linear-gradient/)
      await action.click()
    }
    async function fits() {
      if (width < 768) return
      const bubble = await page.locator('.bubble').boundingBox()
      const device = await page.locator('.instrument').boundingBox()
      if (width > height) {
        expect(bubble.x + bubble.width).toBeLessThanOrEqual(device.x)
      } else {
        expect(bubble.y + bubble.height).toBeLessThanOrEqual(device.y)
        expect(device.width).toBeGreaterThan(width * 0.9)
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight),
      ).toBeLessThanOrEqual(height)
    }
    async function checkMax(file) {
      const portrait = page.locator('.speaker img')
      await expect(portrait).toHaveAttribute('alt', 'Max')
      await expect(portrait).toHaveAttribute('src', '/' + file + '.webp')
      await portrait.evaluate((img) => img.decode())
    }
    async function checkArt(name) {
      await checkMax('max-' + name)
      const labels = {
        buoy: 'Bordcomputer',
        studio: 'Kopfhörer',
        camera: 'Unterwasserkamera',
      }
      await expect(page.getByRole('img', { name: labels[name] })).toBeVisible()
      const scene = page.locator('.expedition')
      await expect(scene).toHaveCSS(
        'background-image',
        new RegExp(name + '[.]webp'),
      )
      await expect(scene).toHaveCSS('background-size', 'cover')
      await expect(page.locator('.task-art')).toHaveCount(0)
      await page.evaluate(async (name) => {
        const img = new Image()
        img.src = '/' + name + '.webp'
        await img.decode()
      }, name)
      await fits()
      await page.screenshot({ path: testInfo.outputPath(name + '.png') })
    }
    async function keep(n) {
      if (await page.locator('main .pad').isVisible()) return click(String(n))
      const slider = page.getByRole('slider', { name: 'Aufnahmen behalten' })
      await slider.press('Home')
      for (let i = 0; i < n; i++) await slider.press('ArrowRight')
      await primary(/Aufnahmen behalten/)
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
    await expect(page.locator('.dev-feedback')).toHaveCount(0)
    await expect(page.locator('.speaker img')).toHaveAttribute(
      'alt',
      'Dr. Nora',
    )
    await page.screenshot({ path: testInfo.outputPath('station.png') })
    await primary(/Los geht’s/)
    await resume('Ausweis')
    if (withHints) {
      await click('Einstellungen')
      await page.getByRole('checkbox').check()
      await click('Schließen')
    }
    await primary(/An Bord/)
    await resume('Ahoi')
    await checkMax('max')
    await expect(
      page.getByRole('img', { name: 'Unterwassermikrofon' }),
    ).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('deck.png') })
    if (withHints) {
      await click(/KI-Demo/)
      await text('Unterwassermikrofon')
    } else await expect(page.getByText(/KI-Demo/)).toHaveCount(0)
    await primary(/Mikrofon einschalten/)
    await text('Uns fehlt die Uhrzeit')
    await primary(/Wie finden wir die Uhrzeit/)
    await text('Computer')
    await primary(/Platz schaffen/)
    await resume('Platz schaffen')
    await text('Jede braucht einen Platz')
    await click(/Warum alle Aufnahmen/)
    await resume('Vielleicht ist das Klopfen genau da')
    await expect(page.getByRole('img', { name: 'Funkboje' })).toBeVisible()
    await expect(page.locator('.pad')).toHaveCount(0)
    await primary(/Platz schaffen/)
    await text('Wie viele Plätze')
    await expect(page.locator('.transfer')).toHaveCount(0)
    await expect(page.locator('.speaker img')).toHaveAttribute('alt', 'Max')
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt('buoy')
    if (withHints) {
      await click('6')
      await text('Eine Aufnahme bleibt auf der Boje')
      await expect(page.locator('.task-art')).toHaveCount(0)
      await text('An Bord · 6')
      await text('Auf der Boje · 1')
      await fits()
      await page.screenshot({ path: testInfo.outputPath('transfer.png') })
      await expect(page.locator('.grid')).toHaveCount(0)
      await click('8')
      await resume('Ein Platz bleibt leer')
      await text('Da passt ein Bild hin')
      await fits()
      await click('Kästchen 1')
      await primary(/Prüfen/)
      await resume('4 + 3 = 7')
      await fits()
      await primary(/Mit Nora/)
    } else await click('7')
    await resume('Alle 7')
    await fits()
    await page.screenshot({ path: testInfo.outputPath('next.png') })
    await text('Das habe ich doch schon gehört')
    await primary(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt('studio')
    await text('Nimm 2 Kopien weg.')
    if (withHints) {
      await keep(6)
      await expect(page.locator('.bubble')).toContainText(
        /Kopien weg|Schritt zurück/,
      )
      await text('eine Aufnahme doppelt')
    }
    await keep(5)
    await resume('Noch 5 Aufnahmen')
    await primary(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await checkArt('camera')
    await text('Wir brauchen für jede Aufnahme ein Bild.')
    if (withHints) {
      await click('1')
      await text('3 sind schon da')
      await text('noch kein Bild')
    }
    await click('2')
    await resume('noch 2 Bilder')
    await primary(/Weiter/)
    await expect(page.locator('.grid')).toHaveCount(0)
    await resume('Eine Spur')
    await checkMax('max-camera')
    await page.screenshot({ path: testInfo.outputPath('archive.png') })
    await expect(page.locator('body')).not.toContainText('Narwal')
    await click(/12:48/)
    await text('Das klingt anders')
    await click(/09:12/)
    await resume('Narwale!')
    await text('Vergleichsfoto · Nordkanada')
    await page.locator('figure img').evaluate((img) => img.decode())
    await checkMax('max-discovery')
    await page.screenshot({ path: testInfo.outputPath('discovery.png') })
    await primary(/Ins Forschungsbuch/)
    await click(/12:48/)
    await text('Schau noch mal')
    await click(/09:12/)
    await resume('Seite 1')
    await text('Dr. Kristin Laidre')
    await click('Einstellungen')
    await expect(page.locator('dialog')).toContainText('1 Entdeckung')
    await expect(page.locator('dialog')).toContainText(
      'Versuche mit Hilfe · ' + (withHints ? 3 : 0),
    )
    await click('Schließen')
    await primary(/Neue Aufnahmen/)
    await primary(/Mikrofon einschalten/)
    await text('Uns fehlt die Uhrzeit')
    await primary(/Wie finden wir die Uhrzeit/)
    await text('Computer')
    await primary(/Platz schaffen/)
    await text('5 Aufnahmen')
    for (const n of ['8', '7', '3']) {
      await expect(page.locator('.grid')).toHaveCount(0)
      if (n === '7') {
        await text('Nimm 1 Kopie weg.')
        if (withHints) {
          await keep(6)
          await text('fehlt eine Aufnahme')
        }
        await keep(7)
      } else {
        if (n === '3' && withHints) {
          await click('4')
          await text('holen wir Bilder doppelt')
        }
        await click(n)
      }
      await primary(/Weiter/)
      await expect(page.locator('.grid')).toHaveCount(0)
    }
    await text('Eine Spur')
    await click(/12:48/)
    await primary(/Ins Forschungsbuch/)
    await click(/12:48/)
    await resume('Seite 1')
    await click('Einstellungen')
    await expect(page.locator('dialog')).toContainText('1 Entdeckung')
    await click('Expedition neu starten')
    await resume('Geheimnis')
    await primary(/Los geht’s/)
    await primary(/An Bord/)
    await primary(/Mikrofon einschalten/)
    await text('Uns fehlt die Uhrzeit')
    await primary(/Wie finden wir die Uhrzeit/)
    await text('Computer')
    await primary(/Platz schaffen/)
    await click('Hilfe')
    await expect(page.locator('.grid')).toBeVisible()
    await fits()
    await expect(page.locator('.speaker img')).toHaveAttribute(
      'alt',
      'Dr. Nora',
    )
  })
}
