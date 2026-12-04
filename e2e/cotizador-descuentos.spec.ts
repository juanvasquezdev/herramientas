import { desbordeHorizontal, expect, test } from './apoyo'

test('la cotización aplica descuentos antes del impuesto y los muestra en el PDF', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cotizador')
  await expect(page.getByLabel('Desc. % del ítem 1')).toBeVisible()
  await page.getByLabel('Precio del ítem 1').fill('10000')
  for (const [indice, precio] of [
    [2, '20000'],
    [3, '30000'],
  ] as const) {
    await page.getByRole('button', { name: 'Agregar ítem' }).click()
    await page.getByLabel(`Precio del ítem ${indice}`).fill(precio)
  }
  await page.getByLabel('Desc. % del ítem 1').fill('10')
  await page.getByLabel('Tipo de descuento total').selectOption('pesos')
  await page.getByLabel('Descuento total en pesos').fill('5000')
  // 9.000 + 20.000 + 30.000 − 5.000 = 54.000. Con 19 %: 64.260.
  await expect(page.locator('dl:visible')).toContainText('$64.260,00')
  expect(await desbordeHorizontal(page)).toBe(0)
  await page.reload()
  await expect(page.getByLabel('Descuento total en pesos')).toHaveValue('5000')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.doc-totales')).toContainText('$64.260,00')
  const columna = page.getByRole('columnheader', { name: 'Desc.' })
  await expect(columna).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await page.getByLabel('Desc. % del ítem 1').fill('')
  await page.emulateMedia({ media: 'print' })
  await expect(columna).toHaveCount(0)
})
