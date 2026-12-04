import { desbordeHorizontal, expect, test } from './apoyo'

test('promoción compara precios, ganancias y unidades y se imprime', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/rentabilidad')
  await page.getByLabel('Costos por unidad: valor del costo 1').fill('15000')
  await page.getByLabel('Costos fijos al mes: valor del costo 1').fill('300000')
  await page.getByLabel('Unidades que vendes al mes').fill('100')
  await page.getByLabel('Comisión por venta (%)').fill('3')
  const abrir = page.locator('summary').getByText('Promoción')
  await expect(abrir).toBeVisible()
  const descuento = page.getByLabel('Descuento de la promoción (%)')
  await expect(descuento).toBeHidden()
  await abrir.click()
  await page.getByRole('button', { name: '2 x 1' }).click()
  await expect(descuento).toHaveValue('50')
  await page.getByRole('button', { name: '3 x 2' }).click()
  await expect(descuento).toHaveValue('33,33')

  await page.getByRole('radio', { name: 'Ya tengo un precio' }).check()
  const precio = page.getByLabel('Precio al que vendes')
  await precio.fill('25000')
  await abrir.click()
  await descuento.fill('20')
  const seccion = page.locator('details').filter({ has: abrir })
  await expect(seccion).toContainText('211 unidades')
  await expect(seccion).toContainText('$140.000,00')
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('heading', { name: 'Promoción', exact: true })).toBeVisible()
  await expect(page.getByRole('article')).toContainText('211 unidades')
  await page.emulateMedia({ media: 'screen' })

  await precio.fill('999999999.99')
  for (const width of [390, 1360, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(seccion).toContainText('$799.999.999,99')
    expect(await desbordeHorizontal(page)).toBe(0)
    const indicadores = seccion.locator('.ui-indicador')
    await expect(indicadores.first()).toBeVisible()
    expect(
      await indicadores.evaluateAll((cajas) =>
        cajas.every((caja) => caja.scrollWidth <= caja.clientWidth),
      ),
    ).toBe(true)
  }
})
