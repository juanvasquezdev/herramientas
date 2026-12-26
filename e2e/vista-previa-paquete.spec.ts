import { campoDe, desbordeHorizontal, EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

const nombre = 'Taller Lumirama'
const paquetes = ['Esencial', 'Temporada', 'Navidad'] as const

for (const ancho of [390, 1360]) {
  for (const tema of ['light', 'dark'] as const) {
    test(`la vista previa responde al paquete a ${ancho} px en ${tema}`, async ({
      page,
    }, prueba) => {
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
      await page.goto('/cotizador')
      const vistaDe = (paquete: string) =>
        page.getByRole('region', { name: `Vista previa del encabezado con el paquete ${paquete}` })
      await expect(vistaDe('Esencial')).toBeVisible()

      await campoDe(page, 'Tu marca', 'Nombre').fill(nombre)
      await campoDe(page, 'Tu marca', 'NIT').fill('00.481-L')
      await campoDe(page, 'Tu marca', 'Sitio web').fill('lumirama.example')
      await campoDe(page, 'Tu marca', 'Correo').fill('hola@lumirama.example')
      await campoDe(page, 'Tu marca', 'Color del documento').fill('#243A55')
      await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
      await expect(vistaDe('Esencial').locator('img')).toBeVisible()

      for (const paquete of paquetes) {
        await page.getByRole('radio', { name: paquete, exact: true }).check()
        const vista = vistaDe(paquete)
        await expect(vista.getByRole('heading')).toHaveText(
          `Vista previa del encabezado con el paquete ${paquete}`,
        )
        await expect(vista).toContainText(nombre)
        await expect(vista.locator('.doc-tipo')).toHaveCSS('color', 'rgb(36, 58, 85)')
        await expect(vista.locator('img')).toBeVisible()
        await expect(vista.getByRole('img')).toHaveCount(0)
        if (paquete === 'Esencial') {
          await expect(vista.getByText(/^Edición/)).toHaveCount(0)
        } else {
          await expect(vista.getByText(`Edición ${paquete}`, { exact: true })).toBeVisible()
        }
        expect(await vista.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
        expect(await desbordeHorizontal(page)).toBe(0)
      }
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      await vistaDe('Navidad').screenshot({
        path: prueba.outputPath(`previa-${ancho}-${tema}.png`),
      })
      if (ancho === 1360 && tema === 'light') {
        await page.setViewportSize({ width: ancho, height: 1350 })
        await page
          .locator('section.ui-tarjeta')
          .filter({ has: page.getByRole('heading', { name: 'Tu marca', exact: true }) })
          .screenshot({ path: prueba.outputPath('tu-marca-archivo.png') })
      }
      await campoDe(page, 'Tu marca', 'Nombre').fill('L'.repeat(120))
      await campoDe(page, 'Tu marca', 'Sitio web').fill(`${'a'.repeat(246)}.example`)
      const encabezado = vistaDe('Navidad').locator('.doc-encabezado')
      expect(await encabezado.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
      expect(await desbordeHorizontal(page)).toBe(0)
    })
  }
}
