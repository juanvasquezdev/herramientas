import type { Page } from '@playwright/test'
import { CLAVE_GUARDADO, cotizacionInicial } from '../apps/cotizador/cotizacion'
import { CLAVE_PERFIL, type PaqueteMarca, perfilVacio } from '../shared/perfil'
import { EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

const rutas = ['/cotizador', '/propuesta', '/rentabilidad']
const paquetes = [
  ['esencial', 'Esencial'],
  ['temporada', 'Temporada'],
  ['navidad', 'Navidad'],
] as const

async function prepararCotizador(page: Page, cantidad: number) {
  const ejemplos = [
    { descripcion: 'Diseño de etiquetas', cantidad: '2', precio: '180000', descuento: '10' },
    { descripcion: 'Cajas para obsequios', cantidad: '12', precio: '28000', descuento: '' },
    { descripcion: 'Tarjetas impresas', cantidad: '20', precio: '8000', descuento: '' },
  ]
  const items = Array.from({ length: cantidad }, (_, indice) => ({
    ...(cantidad === 20
      ? {
          descripcion: `Artículo de temporada ${indice + 1}`,
          cantidad: '1',
          precio: '999999999.99',
          descuento: indice % 2 === 0 ? '10' : '',
        }
      : ejemplos[indice]),
    id: String(indice),
  }))
  await page.addInitScript(
    ({ cotizacion, marca }) => {
      for (const [clave, valor] of [cotizacion, marca]) {
        if (localStorage.getItem(clave) === null) localStorage.setItem(clave, JSON.stringify(valor))
      }
    },
    {
      cotizacion: [
        CLAVE_GUARDADO,
        {
          ...cotizacionInicial('2026-12-14'),
          numero: 'COT-0014',
          cliente: { nombre: 'Proyecto Junquivia', empresa: '', email: '' },
          items,
          descuentoTotal: { tipo: 'pesos', valor: '5000' },
        },
      ],
      marca: [
        CLAVE_PERFIL,
        {
          ...perfilVacio(),
          nombre: 'Taller Lumirama',
          nit: '00.481-L',
          sitio: 'lumirama.example',
          correo: 'hola@lumirama.example',
          colorDocumento: '#243A55',
        },
      ],
    } as const,
  )
  await page.setViewportSize({ width: 680, height: 900 })
  await page.goto('/cotizador')
  await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
  await expect(
    page.getByRole('region', { name: 'Vista previa del encabezado' }).locator('img'),
  ).toBeVisible()
}

async function pdfCarta(page: Page, paquete: PaqueteMarca, path?: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const pdf = await page.pdf({ path, format: 'Letter', preferCSSPageSize: true })
  const contenido = new TextDecoder().decode(pdf)
  const paginas = contenido.match(/\/Type\s*\/Page\b/g) ?? []
  expect(contenido, paquete).toMatch(/\/MediaBox\s*\[0 0 612 792\]/)
  expect(paginas, paquete).not.toHaveLength(0)
  return paginas.length
}

test('Navidad decora solo las tres hojas compatibles y conserva la marca', async ({ page }) => {
  await prepararCotizador(page, 3)
  await page.getByRole('radio', { name: 'Navidad', exact: true }).check()
  for (const ruta of rutas) {
    await page.goto(ruta)
    const hoja = page.locator('.solo-impresion .doc')
    const sello = page.getByText('Edición Navidad', { exact: true })
    await expect(sello.filter({ visible: true })).toHaveCount(1)
    await expect(
      page
        .getByRole('region', { name: 'Vista previa del encabezado' })
        .getByText('Edición Navidad'),
    ).toBeVisible()
    await expect(hoja).toBeHidden()
    await page.emulateMedia({ media: 'print' })
    await expect(hoja.getByText('Edición Navidad', { exact: true })).toBeVisible()
    await expect(hoja.getByText('Edición Temporada', { exact: true })).toHaveCount(0)
    await expect(hoja.locator('.doc-tipo')).toHaveCSS('color', 'rgb(36, 58, 85)')
    const encabezado = hoja.locator('.doc-encabezado')
    await expect(encabezado).toHaveCSS('border-bottom-color', 'rgb(166, 27, 41)')
    expect(await encabezado.evaluate((e) => getComputedStyle(e, '::after').borderBottomColor)).toBe(
      'rgb(30, 107, 69)',
    )
    await expect(hoja.locator('.doc-navidad-adornos svg')).toHaveCount(3)
    await expect(hoja.locator('.doc-navidad-pie')).toBeVisible()
    await expect(hoja.getByRole('img', { name: 'Logo' })).toBeVisible()
    await expect(hoja).toContainText('00.481-L')
    await expect(hoja).toContainText('Hecho con H&J Open')
    expect(await hoja.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
    await page.emulateMedia({ media: 'screen' })
  }

  await page.goto('/diagnostico')
  await expect(page.getByRole('radio', { name: 'Navidad', exact: true })).toBeChecked()
  await page.emulateMedia({ media: 'print' })
  const diagnostico = page.getByRole('article')
  await expect(diagnostico).toBeVisible()
  await expect(diagnostico.getByText('Edición Navidad', { exact: true })).toHaveCount(0)
  await expect(diagnostico.locator('.doc-navidad-pie')).toHaveCount(0)
})

test('el Cotizador de 20 ítems conserva las páginas carta con Navidad', async ({ page }) => {
  await prepararCotizador(page, 20)
  const hoja = page.locator('.solo-impresion .doc')
  await page.emulateMedia({ media: 'print' })
  await expect(hoja.locator('tbody tr')).toHaveCount(20)
  const esencial = await pdfCarta(page, 'esencial')
  await page.emulateMedia({ media: 'screen' })
  await page.getByRole('radio', { name: 'Navidad', exact: true }).check()
  await page.emulateMedia({ media: 'print' })
  await expect(hoja.getByText('Edición Navidad', { exact: true })).toBeVisible()
  await expect(hoja.locator('tbody tr')).toHaveCount(20)
  await expect(hoja.locator('tbody')).toContainText('$999.999.999,99')
  expect(await pdfCarta(page, 'navidad')).toBe(esencial)
})

test('la cotización de muestra sale en una página carta con cada paquete', async ({
  page,
}, prueba) => {
  await prepararCotizador(page, 3)
  const hoja = page.locator('.solo-impresion .doc')
  for (const [paquete, nombre] of paquetes) {
    await page.getByRole('radio', { name: nombre, exact: true }).check()
    await page.emulateMedia({ media: 'print' })
    await expect(hoja).toBeVisible()
    if (paquete === 'esencial') {
      await expect(hoja.getByText(/^Edición/)).toHaveCount(0)
    } else {
      await expect(hoja.getByText(`Edición ${nombre}`, { exact: true })).toBeVisible()
    }
    expect(await pdfCarta(page, paquete, prueba.outputPath(`cotizador-${paquete}.pdf`))).toBe(1)
    await page.emulateMedia({ media: 'screen' })
  }
})
