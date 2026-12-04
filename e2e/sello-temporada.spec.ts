import { campoDe, expect, test } from './apoyo'

const herramientas = ['/cotizador', '/propuesta', '/rentabilidad']

test('el sello es opcional y aparece solo al imprimir los tres documentos de temporada', async ({
  page,
}) => {
  await page.goto('/cotizador')
  const casilla = page.getByRole('checkbox', { name: 'Edición Temporada en mis documentos' })
  await expect(casilla).toBeVisible()
  await expect(casilla).not.toBeChecked()
  await campoDe(page, 'Tu marca', 'Nombre').fill('Taller Órbita Nébula')
  await campoDe(page, 'Tu marca', 'NIT').fill('00.613-P')
  await campoDe(page, 'Tu marca', 'Color del documento').fill('#243A55')
  await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
  await expect(
    page.getByRole('region', { name: 'Vista previa del encabezado' }).getByRole('img'),
  ).toBeVisible()
  await casilla.check()

  for (const ruta of herramientas) {
    await page.goto(ruta)
    await expect(casilla).toBeChecked()
    const sello = page.getByText('Edición Temporada', { exact: true })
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
  await expect(casilla).toBeChecked()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('article')).toBeVisible()
  await expect(page.getByText('Edición Temporada', { exact: true })).toHaveCount(0)
  await page.emulateMedia({ media: 'screen' })
  await casilla.uncheck()

  for (const ruta of herramientas) {
    await page.goto(ruta)
    await expect(casilla).not.toBeChecked()
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByRole('article')).toBeVisible()
    await expect(page.getByText('Edición Temporada', { exact: true })).toHaveCount(0)
    await page.emulateMedia({ media: 'screen' })
  }
})
