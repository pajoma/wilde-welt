import { expect, test } from '@playwright/test'

for (const [width, height] of [
  [390, 844],
  [768, 1024],
  [1024, 768],
]) {
  test(
    'offline research questions ' + width,
    async ({ page, context }, info) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready
      })
      await context.setOffline(true)
      const click = (name) =>
        page.getByRole('button', { name, exact: true }).click()
      async function fits() {
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width)
        if (width >= 768)
          expect(
            await page.evaluate(() => document.documentElement.scrollHeight),
          ).toBeLessThanOrEqual(height)
      }
      await click('Forscherfragen')
      await expect(page.locator('.question')).toContainText('3 Enten')
      await fits()
      await page.screenshot({ path: info.outputPath('start.png') })
      await click('4')
      await click('Prüfen')
      await expect(page.locator('.notice')).toContainText('Starte bei 3')
      await page.reload()
      await expect(page.locator('.notice')).toContainText('Starte bei 3')
      await fits()
      await click('5')
      await click('Prüfen')
      await expect(page.locator('main')).toContainText('fünf Enten')
      await click('Nächste Frage →')
      await expect(page.locator('.question')).toContainText('volle Reihe')
      await click('8')
      await click('Prüfen')
      await click('Nächste Frage →')
      await expect(page.locator('.question')).toContainText('3 Enten')
      await click('Zurück zur Station')
      await click('Einstellungen')
      await page
        .getByLabel('Lernziel für Forscherfragen')
        .selectOption('shapes')
      await click('Forscherfragen starten')
      await click('Kreis')
      await click('Quadrat')
      await fits()
      await click('Lösung mit Nora ansehen')
      await expect(page.locator('.answer')).toHaveText('Dreieck')
      await click('Nächste Frage →')
      await click('Kreis')
      await expect(page.locator('.answer')).toHaveText('Kreis')
      await click('Einstellungen')
      await page
        .getByLabel('Lernziel für Forscherfragen')
        .selectOption('million')
      await click('Forscherfragen starten')
      await click('300005')
      await click('Nächste Frage →')
      for (const digit of '199999') await click(digit)
      await click('Prüfen')
      await expect(page.locator('.answer')).toHaveText('199999')
      await click('Zurück zur Station')
      await click('Forscherfragen')
      await expect(page.locator('.answer')).toHaveText('199999')
    },
  )
}

test('a changing set of values after help is restored offline', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  await click('Einstellungen')
  await page.getByLabel('Lernziel für Forscherfragen').selectOption('add-ten')
  await click('Forscherfragen starten')
  await click('Hilfe')
  await click('7')
  await click('Prüfen')
  await expect(page.locator('main')).toContainText('4 + 3 = 7')
  await click('Nächste Frage →')
  await expect(page.locator('.question')).toContainText('Im Wasser')
  await page.reload()
  await expect(page.locator('.question')).toContainText('An Land')
  await click('6')
  await click('Prüfen')
  await expect(page.locator('.answer')).toHaveText('6')
})

test('finish exactly ten questions and resume the next round offline', async ({
  page,
  context,
}) => {
  const { startPractice, respond, currentExercise } = await import(
    '../../apps/web/practice.ts'
  )
  const { solution } = await import(
    '../../packages/learning-engine/practice.ts'
  )
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  await click('Forscherfragen')
  let state = startPractice('station')
  for (let n = 1; n <= 10; n++) {
    await expect(page.locator('.practice small')).toHaveText(
      'Frage ' + n + ' von 10 · Runde 1 von 3',
    )
    const { task } = currentExercise(state)
    const answer = solution(task)
    if (task.options) await click(answer)
    else {
      for (const digit of String(answer)) await click(digit)
      await click('Prüfen')
    }
    await expect(page.locator('.answer')).toHaveText(String(answer))
    state = respond(state, answer)
    if (n === 10) break
    await click('Nächste Frage →')
    state = startPractice('station', state.history)
  }
  await page.reload()
  await expect(page.locator('.practice small')).toContainText(
    'Runde geschafft!',
  )
  await expect(page.getByText('Nächste Frage →')).toHaveCount(0)
  await click('Neue Runde starten →')
  await expect(page.locator('.practice small')).toHaveText(
    'Frage 1 von 10 · Runde 2 von 3',
  )
})
