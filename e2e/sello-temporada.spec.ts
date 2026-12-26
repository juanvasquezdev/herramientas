import { campoDe, EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

const herramientas = ['/cotizador', '/propuesta', '/rentabilidad']

test('el sello es opcional y aparece solo al imprimir los tres documentos de temporada', async ({
  page,
}) => {
  await page.goto('/cotizador')
  const temporada = page.getByRole('radio', { name: 'Temporada', exact: true })
  const esencial = page.getByRole('radio', { name: 'Esencial', exact: true })
  await expect(temporada).toBeVisible()
  await expect(esencial).toBeChecked()
  await campoDe(page, 'Tu marca', 'Nombre').fill('Taller Órbita Nébula')
  await campoDe(page, 'Tu marca', 'NIT').fill('00.613-P')
  await campoDe(page, 'Tu marca', 'Color del documento').fill('#243A55')
  await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
  await expect(
    page.getByRole('region', { name: 'Vista previa del encabezado' }).locator('img'),
  ).toBeVisible()
  await temporada.check()

  for (const ruta of herramientas) {
    await page.goto(ruta)
    await expect(temporada).toBeChecked()
    const sello = page.locator('.solo-impresion').getByText('Edición Temporada', { exact: true })
    await expect(sello).toBeHidden()
    await page.emulateMedia({ media: 'print' })
    await expect(sello).toBeVisible()
    const hoja = page.getByRole('article')
    await expect(hoja.locator('.doc-encabezado')).toHaveCSS('border-bottom-style', 'double')
    await expect(hoja.locator('.doc-tipo')).toHaveCSS('color', 'rgb(36, 58, 85)')
    await expect(hoja.getByRole('img', { name: 'Logo' })).toBeVisible()
    await expect(hoja).toContainText('00.613-P')
    await expect(hoja).toContainText('Hecho con H&J Open')
    await page.emulateMedia({ media: 'screen' })
  }

  await page.goto('/diagnostico')
  await expect(temporada).toBeChecked()
  await page.emulateMedia({ media: 'print' })
  const diagnostico = page.getByRole('article')
  await expect(diagnostico).toBeVisible()
  await expect(diagnostico.getByText('Edición Temporada', { exact: true })).toHaveCount(0)
  await page.emulateMedia({ media: 'screen' })
  await esencial.check()

  for (const ruta of herramientas) {
    await page.goto(ruta)
    await expect(esencial).toBeChecked()
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByRole('article')).toBeVisible()
    await expect(page.getByText('Edición Temporada', { exact: true })).toHaveCount(0)
    await page.emulateMedia({ media: 'screen' })
  }
})
