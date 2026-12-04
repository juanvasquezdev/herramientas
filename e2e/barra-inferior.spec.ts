import type { Locator, Page } from '@playwright/test'
import { expect, test } from './apoyo'

async function centroLibre(control: Locator) {
  return control.evaluate((elemento) => {
    const { x, y, width, height } = elemento.getBoundingClientRect()
    const alCentro = document.elementFromPoint(x + width / 2, y + height / 2)
    return elemento.contains(alCentro)
  })
}

async function bajarHasta(page: Page, control: Locator) {
  await control.evaluate((elemento) => elemento.scrollIntoView({ block: 'end' }))
  expect(await centroLibre(control), 'al bajar hasta el control').toBe(true)

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  expect(await centroLibre(control), 'al final de la herramienta').toBe(true)
}

test.use({ viewport: { width: 390, height: 740 }, reducedMotion: 'reduce' })

test('la barra deja tocar el total de una cotización de dos ítems', async ({ page }) => {
  await page.goto('/cotizador')
  await page.getByLabel('Precio del ítem 1').fill('500')
  await page.getByRole('button', { name: 'Agregar ítem' }).click()
  await page.getByLabel('Precio del ítem 2').fill('900')
  const total = page.getByRole('definition').filter({ hasText: '$1.666,00' })
  await bajarHasta(page, total)
})

test('la barra deja tocar el último control de precio y rentabilidad', async ({ page }) => {
  await page.goto('/rentabilidad')
  await bajarHasta(page, page.getByRole('button', { name: 'Cargar copia', exact: true }))
})
