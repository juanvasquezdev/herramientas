import { desbordeHorizontal, expect, test } from './apoyo'

for (const ancho of [390, 1440]) {
  test(`diagnóstico calcula, guarda e imprime sin desborde a ${ancho} px`, async ({ page }) => {
    const solicitudes: string[] = []
    page.on('request', (solicitud) => solicitudes.push(solicitud.url()))
    await page.setViewportSize({ width: ancho, height: 840 })
    await page.goto('/diagnostico')
    await expect(page.getByRole('heading', { name: 'Diagnóstico de pérdidas' })).toBeVisible({
      timeout: 2500,
    })
    await page.getByLabel('Ventas del mes').fill('20.000.000')
    await page.getByLabel('Fiado nuevo al mes').fill('1500000')
    await page.getByLabel('% que nunca se cobra').fill('20')
    await page.getByLabel('Faltante promedio de caja por día').fill('40000')
    await page.getByLabel('Días que abre al mes').fill('25')
    await page.getByLabel('Valor del inventario').fill('8000000')
    await page.getByLabel('% que se pierde al mes').fill('2,5')
    await page.getByLabel('Horas a la semana en cuentas a mano').fill('7,5')
    await page.getByLabel('Valor de una hora de trabajo').fill('20000')

    const resultado = page.getByRole('region', { name: 'Resultados del diagnóstico' })
    await expect(resultado).toContainText('$2.149.500')
    await expect(resultado).toContainText('$25.794.000')
    await expect(resultado).toContainText('10,75 %')
    await expect(resultado).toContainText('$1.074.750')
    await expect(resultado.getByRole('listitem').first()).toContainText('Faltantes de caja')
    expect(await desbordeHorizontal(page)).toBeLessThanOrEqual(0)
    const acceso = page
      .getByRole('navigation')
      .getByRole('link', { name: 'Diagnóstico de pérdidas' })
    expect(
      await acceso.evaluate((enlace) => enlace.scrollWidth - enlace.clientWidth),
    ).toBeLessThanOrEqual(0)

    const escenario = page.getByRole('slider', { name: /Si reduces estas pérdidas/ })
    await expect(escenario).toHaveValue('50')
    await escenario.fill('25')
    await page.reload()
    await expect(escenario).toHaveValue('25')
    await expect(resultado).toContainText('$2.149.500')

    await page.getByLabel('Valor de una hora de trabajo').fill('999999999999')
    await expect(resultado).toContainText('$32.475.001.499.968')
    expect(await desbordeHorizontal(page)).toBeLessThanOrEqual(0)
    await page.getByLabel('Valor de una hora de trabajo').fill('20000')

    await page.evaluate(() => {
      window.print = () => document.documentElement.setAttribute('data-imprimio', 'sí')
    })
    await page.getByRole('button', { name: 'Imprimir o PDF' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-imprimio', 'sí')
    await page.emulateMedia({ media: 'print' })
    const hoja = page.getByRole('article')
    await expect(hoja).toBeVisible()
    await expect(hoja).toContainText('Diagnóstico de pérdidas')
    await expect(hoja).toContainText('$2.149.500')
    await expect(hoja).toContainText('25 %')
    await expect(hoja).toContainText('Hecho con H&J Open')
    await expect(page.getByRole('textbox', { name: 'Ventas del mes' })).toBeHidden()
    expect(solicitudes.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(
      true,
    )
  })
}
