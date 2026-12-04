import { expect, test } from './apoyo'

for (const ancho of [390, 1360, 1440]) {
  test(`las cifras de rentabilidad caben en sus tarjetas a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    await page.goto('/rentabilidad')
    const costo = page.getByLabel('Costos por unidad: valor del costo 1')
    const fijos = page.getByLabel('Costos fijos al mes: valor del costo 1')
    const unidades = page.getByLabel('Unidades que vendes al mes')
    const indicadores = page.locator('.ui-indicador')
    await costo.fill('900')
    await fijos.fill('300000')
    await unidades.fill('100')
    await expect(indicadores).toContainText([
      '$5.571,43',
      '$1.671,43',
      '65 unidades',
      '$167.142,86',
    ])

    await costo.fill('699999999.99')
    await fijos.fill('0')
    await unidades.fill('1')
    await expect(indicadores.first()).toContainText('$999.999.999,99')
    await expect(indicadores.last()).toContainText('Vendiendo 1 unidad.', { timeout: 2500 })
    await page.evaluate(() => document.fonts.ready.then(() => undefined))

    for (const tarjeta of await indicadores.all()) {
      const { anchoUtil, anchoContenido, cifras, rotulo } = await tarjeta.evaluate((elemento) => ({
        anchoUtil: elemento.clientWidth,
        anchoContenido: elemento.scrollWidth,
        cifras: Array.from(elemento.querySelectorAll<HTMLElement>('.ui-indicador-valor')).map(
          (valor) => ({ anchoUtil: valor.clientWidth, anchoContenido: valor.scrollWidth }),
        ),
        rotulo: elemento.textContent,
      }))
      expect(anchoContenido, rotulo).toBeLessThanOrEqual(anchoUtil)
      for (const cifra of cifras) {
        expect(cifra.anchoContenido, rotulo).toBeLessThanOrEqual(cifra.anchoUtil)
      }
    }
  })
}
