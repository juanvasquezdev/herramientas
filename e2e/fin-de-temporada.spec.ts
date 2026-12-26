import type { Page } from '@playwright/test'
import { crearRespaldo } from '../shared/archivoDeRespaldo'
import { CLAVE_PERFIL, type PaqueteMarca, perfilVacio } from '../shared/perfil'
import { expect, test } from './apoyo'

const ULTIMO_MINUTO = '2027-01-06T23:59:00-05:00'
const MEDIANOCHE = '2027-01-07T00:00:00-05:00'
const hojas = ['/cotizador', '/propuesta', '/rentabilidad']
const ediciones = [
  ['temporada', 'Temporada'],
  ['navidad', 'Navidad'],
] as const

const marca = (paquete: PaqueteMarca) => ({
  ...perfilVacio(),
  nombre: 'Taller Lumirama',
  nit: '00.481-L',
  colorDocumento: '#243A55',
  paquete,
})

async function guardarMarca(page: Page, paquete: PaqueteMarca) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (localStorage.getItem(clave) === null) localStorage.setItem(clave, valor)
    },
    [CLAVE_PERFIL, JSON.stringify(marca(paquete))] as const,
  )
}

const marcaGuardada = (page: Page) =>
  page.evaluate((clave) => JSON.parse(localStorage.getItem(clave) ?? 'null'), CLAVE_PERFIL)

const paquetesDe = (page: Page) =>
  page.getByRole('group', { name: 'Paquete de personalización' }).getByRole('radio')

const vistaDe = (page: Page, paquete: string) =>
  page.getByRole('region', { name: `Vista previa del encabezado con el paquete ${paquete}` })

const hojaDe = (page: Page) => page.locator('.solo-impresion .doc')

/** La tarjeta, la vista previa y la hoja sin nada de temporada, con la marca completa. */
async function esperarEsencial(page: Page) {
  await expect(paquetesDe(page)).toHaveCount(1)
  await expect(page.getByRole('radio', { name: 'Esencial', exact: true })).toBeChecked()
  await expect(page.getByText(/^Las ediciones/)).toHaveCount(0)
  await expect(vistaDe(page, 'Esencial')).toContainText('Taller Lumirama')
  await expect(page.getByText(/^Edición (Temporada|Navidad)$/)).toHaveCount(0)
  await page.emulateMedia({ media: 'print' })
  const hoja = hojaDe(page)
  await expect(hoja).toBeVisible()
  await expect(hoja).toContainText('00.481-L')
  await expect(hoja.locator('.doc-tipo')).toHaveCSS('color', 'rgb(36, 58, 85)')
  await expect(
    hoja.locator('.doc-encabezado-temporada, .doc-encabezado-navidad, .doc-navidad-pie'),
  ).toHaveCount(0)
  await page.emulateMedia({ media: 'screen' })
}

async function esperarEdicion(page: Page, nombre: string) {
  await expect(paquetesDe(page)).toHaveCount(3)
  await expect(page.getByText(/^Las ediciones/)).toHaveCount(2)
  await expect(page.getByRole('radio', { name: nombre, exact: true })).toBeChecked()
  await expect(vistaDe(page, nombre).getByText(`Edición ${nombre}`)).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(hojaDe(page).getByText(`Edición ${nombre}`, { exact: true })).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
}

// La fecha es la de Bogotá: el equipo puede ir un día adelante o atrás y no cambia nada.
for (const zona of ['America/Bogota', 'Asia/Tokyo', 'America/Los_Angeles']) {
  test.describe(`con el equipo en ${zona}`, () => {
    test.use({ timezoneId: zona })

    for (const [paquete, nombre] of ediciones) {
      test(`${nombre} sale hasta el 6 de enero a las 11:59 p. m. de Bogotá`, async ({ page }) => {
        await page.clock.setFixedTime(new Date(ULTIMO_MINUTO))
        await guardarMarca(page, paquete)
        for (const ruta of hojas) {
          await page.goto(ruta)
          await esperarEdicion(page, nombre)
        }
      })

      test(`${nombre} sale como Esencial desde la medianoche de Bogotá`, async ({ page }) => {
        await page.clock.setFixedTime(new Date(MEDIANOCHE))
        await guardarMarca(page, paquete)
        for (const ruta of hojas) {
          await page.goto(ruta)
          await esperarEsencial(page)
        }
        expect(await marcaGuardada(page)).toEqual(marca(paquete))
      })
    }
  })
}

test('una pantalla abierta a la medianoche pasa a Esencial sin recargar', async ({ page }) => {
  await page.clock.install({ time: new Date(ULTIMO_MINUTO) })
  await guardarMarca(page, 'navidad')
  await page.goto('/cotizador')
  await esperarEdicion(page, 'Navidad')
  await page.clock.runFor(61_000)
  await esperarEsencial(page)
  expect(await marcaGuardada(page)).toEqual(marca('navidad'))
})

test('si el equipo despierta después del cierre, la hoja sale limpia al imprimir', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(ULTIMO_MINUTO))
  await guardarMarca(page, 'navidad')
  await page.goto('/cotizador')
  await esperarEdicion(page, 'Navidad')
  await page.clock.setFixedTime(new Date(MEDIANOCHE))
  await page.evaluate(() => {
    window.print = () => {
      window.dispatchEvent(new Event('beforeprint'))
      document.body.dataset.impreso = document.querySelector('.solo-impresion')?.textContent ?? ''
    }
  })
  await page.getByRole('button', { name: 'Exportar PDF' }).click()
  const impreso = await page.evaluate(() => document.body.dataset.impreso)
  expect(impreso).toContain('Taller Lumirama')
  expect(impreso).not.toContain('Edición')
})

test('después del cierre se edita, se exporta y se carga una marca de temporada sin perder nada', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(MEDIANOCHE))
  await guardarMarca(page, 'temporada')
  await page.goto('/cotizador')
  await page.getByLabel('Teléfono', { exact: true }).fill('555 0101')
  const editada = { ...marca('temporada'), telefono: '555 0101' }
  expect(await marcaGuardada(page)).toEqual(editada)

  const [archivo] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Descargar mi marca' }).click(),
  ])
  await page.evaluate((clave) => localStorage.removeItem(clave), CLAVE_PERFIL)
  await page.getByLabel('Archivo de marca').setInputFiles(await archivo.path())
  const dialogo = page.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Reemplazar mi marca' }).click()
  await expect(dialogo).toBeHidden()
  await esperarEsencial(page)
  expect(await marcaGuardada(page)).toEqual(editada)

  const navidad = { ...marca('navidad'), nombre: 'Taller Lumirama Dos' }
  await page.getByLabel('Archivo de marca').evaluate(
    (entrada: HTMLInputElement, contenido) => {
      const archivos = new DataTransfer()
      archivos.items.add(new File([contenido], 'marca-navidad.json', { type: 'application/json' }))
      entrada.files = archivos.files
      entrada.dispatchEvent(new Event('change', { bubbles: true }))
    },
    crearRespaldo('perfil', navidad),
  )
  await dialogo.getByRole('button', { name: 'Reemplazar mi marca' }).click()
  await expect(dialogo).toBeHidden()
  await esperarEsencial(page)
  expect(await marcaGuardada(page)).toEqual(navidad)
})
