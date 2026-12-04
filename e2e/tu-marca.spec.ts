import { CLAVE_PERFIL } from '../shared/perfil'
import { campoDe, expect, test } from './apoyo'

const archivoLogo = 'e2e/marca.png'
const nombre = 'Taller Zafranova'

test('la marca del cotizador aparece en las hojas y se puede quitar', async ({ page }) => {
  await page.goto('/cotizador')
  await expect(page.getByRole('heading', { name: 'Tu marca' })).toBeVisible({ timeout: 2500 })
  await campoDe(page, 'Tu marca', 'Nombre').fill(nombre)
  await campoDe(page, 'Tu marca', 'NIT').fill('00.482-Q')
  await campoDe(page, 'Tu marca', 'Sitio web').fill('zafranova.example')
  await page.getByLabel('Logo', { exact: true }).setInputFiles(archivoLogo)
  const vistaPrevia = page.getByRole('region', { name: 'Vista previa del encabezado' })
  const logo = vistaPrevia.getByRole('img', { name: 'Logo' })
  await expect(logo).toBeVisible()
  await expect
    .poll(() =>
      logo.evaluate((elemento: HTMLImageElement) => ({
        lado: Math.max(elemento.naturalWidth, elemento.naturalHeight),
        reducido:
          elemento.src.startsWith('data:image/png;base64,') && elemento.src.length <= 204800,
      })),
    )
    .toEqual({ lado: 480, reducido: true })
  await expect(vistaPrevia).toContainText(nombre)
  await expect(vistaPrevia).toContainText('00.482-Q')

  const credito = page.getByRole('checkbox', { name: /Mostrar.*Hecho con H&J Open/ })
  await expect(credito).toBeChecked()
  const color = campoDe(page, 'Tu marca', 'Color del documento')
  await color.fill('#fff')
  await expect(color).toHaveAttribute('aria-invalid', 'true')
  await color.fill('#243A55')
  await credito.uncheck()

  await page.goto('/rentabilidad')
  await expect(page.getByRole('button', { name: 'Imprimir o PDF' })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  const hoja = page.getByRole('article')
  await expect(hoja.getByRole('img', { name: 'Logo' })).toBeVisible()
  await expect(hoja).toContainText(nombre)
  await expect(hoja).toContainText('zafranova.example')
  await expect(hoja).toContainText('Punto de equilibrio')
  await expect(hoja.getByText('Hecho con H&J Open')).toHaveCount(0)
  await expect(hoja.getByText('Precio y rentabilidad', { exact: true })).toHaveCSS(
    'color',
    'rgb(36, 58, 85)',
  )

  await page.goto('/propuesta')
  await expect(hoja.getByRole('img', { name: 'Logo' })).toBeVisible()
  await expect(hoja).toContainText('00.482-Q')
  await page.emulateMedia({ media: 'screen' })
  await page.getByRole('button', { name: 'Quitar logo' }).click()
  await expect(vistaPrevia.getByRole('img')).toHaveCount(0)
  await page.reload()
  await expect(vistaPrevia.getByRole('img')).toHaveCount(0)
  await expect(campoDe(page, 'Tu marca', 'Nombre')).toHaveValue(nombre)
})

test('si el logo no cabe en el navegador, los datos de la marca sí se guardan', async ({
  page,
}) => {
  await page.addInitScript((clavePerfil) => {
    const guardar = Storage.prototype.setItem
    Storage.prototype.setItem = function (clave, valor) {
      if (clave === clavePerfil && JSON.parse(valor).logo) {
        throw new DOMException('Sin espacio para el logo', 'QuotaExceededError')
      }
      guardar.call(this, clave, valor)
    }
  }, CLAVE_PERFIL)
  await page.goto('/cotizador')
  await expect(page.getByRole('heading', { name: 'Tu marca' })).toBeVisible({ timeout: 2500 })
  await campoDe(page, 'Tu marca', 'Nombre').fill(nombre)
  await page.getByLabel('Logo', { exact: true }).setInputFiles(archivoLogo)
  await expect(page.getByRole('alert')).toContainText('No hay espacio para guardar el logo')
  await page.reload()
  await expect(campoDe(page, 'Tu marca', 'Nombre')).toHaveValue(nombre)
  await expect(page.getByRole('img', { name: 'Logo' })).toHaveCount(0)
})
