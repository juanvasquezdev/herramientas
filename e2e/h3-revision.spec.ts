import type { Page } from '@playwright/test'
import { CLAVE_GUARDADO as CLAVE_COTIZADOR, cotizacionInicial } from '../apps/cotizador/cotizacion'
import { CLAVE_GUARDADO as CLAVE_PROPUESTA, propuestaInicial } from '../apps/propuesta/modelo'
import { analisisInicial, CLAVE_GUARDADO as CLAVE_RENTABILIDAD } from '../apps/rentabilidad/modelo'
import { desbordeHorizontal, EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

const rutas = ['/cotizador', '/rentabilidad', '/propuesta', '/diagnostico']
const cotizacion = {
  ...cotizacionInicial('2026-12-04'),
  items: [
    { id: 'a', descripcion: 'Diseño de etiqueta', cantidad: '1', precio: '10000', descuento: '10' },
    { id: 'b', descripcion: 'Lote de cajas', cantidad: '1', precio: '20000', descuento: '' },
    { id: 'c', descripcion: 'Tarjetas de regalo', cantidad: '1', precio: '30000', descuento: '' },
  ],
  descuentoTotal: { tipo: 'pesos', valor: '5000' },
}
const rentabilidad = {
  ...analisisInicial(),
  producto: 'Paquete de papelería Brumel',
  modo: 'precio',
  variables: [{ id: 'a', nombre: 'Material y empaque', monto: '15000' }],
  fijos: [{ id: 'b', nombre: 'Arriendo', monto: '300000' }],
  precio: '25000',
  comision: '3',
  descuentoPromocion: '20',
}

async function guardarEjemplos(page: Page, filas: number) {
  const items =
    filas === 20
      ? Array.from({ length: filas }, (_, indice) => ({
          id: String(indice),
          descripcion: `Artículo de temporada ${indice + 1}`,
          cantidad: '1',
          precio: '999999999.99',
          descuento: indice % 2 === 0 ? '10' : '',
        }))
      : cotizacion.items
  await page.addInitScript(
    (entradas) => {
      for (const [clave, valor] of entradas) {
        if (localStorage.getItem(clave) === null) localStorage.setItem(clave, JSON.stringify(valor))
      }
    },
    [
      [CLAVE_COTIZADOR, { ...cotizacion, items }],
      [CLAVE_RENTABILIDAD, rentabilidad],
      [
        CLAVE_PROPUESTA,
        {
          ...propuestaInicial('2026-12-04'),
          proyecto: 'Papelería Brumel',
          alcance: 'Diseño y preparación de tres piezas impresas.',
          presupuesto: '1200000',
          entregables: [{ id: 'a', descripcion: 'Propuesta de diseño', plazo: '5 días' }],
        },
      ],
      [
        'herramientas:perfil:v3',
        {
          nombre: 'Taller Órbita Nébula',
          correo: 'contacto@orbita.example',
          telefono: '',
          sitio: 'orbita.example',
          nit: '00.613-P',
          colorDocumento: '#243A55',
          edicionTemporada: true,
        },
      ],
    ] as const,
  )
}

async function comprobarControles(page: Page) {
  const selectores =
    '.ui-boton:not(:disabled), .ui-entrada, .ui-enlace, summary, label:has(input[type=checkbox]), label:has(input[type=radio])'
  const objetivos = page.locator('main').locator(`:is(${selectores}):visible`)
  const cortos = await objetivos.evaluateAll((elementos) =>
    elementos.flatMap((elemento) => {
      const { width, height } = elemento.getBoundingClientRect()
      return width >= 44 && height >= 44
        ? []
        : [`${elemento.getAttribute('aria-label') || elemento.textContent}: ${width} × ${height}`]
    }),
  )
  expect(cortos, 'controles por debajo de 44 px').toEqual([])

  const sinContraste = await page
    .locator('main input[placeholder]:visible')
    .evaluateAll((entradas) => {
      const rgb = (valor: string) => (valor.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
      const luminancia = (color: number[]) =>
        color.reduce((valor, canal, indice) => {
          const srgb = canal / 255
          return (
            valor +
            ([0.2126, 0.7152, 0.0722][indice] ?? 0) *
              (srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4)
          )
        }, 0)
      return entradas.flatMap((entrada) => {
        const marcador = getComputedStyle(entrada, '::placeholder')
        const opacidad = Number(marcador.opacity)
        const fondo = rgb(getComputedStyle(entrada).backgroundColor)
        const tinta = rgb(marcador.color).map(
          (canal, indice) => canal * opacidad + (fondo[indice] ?? 0) * (1 - opacidad),
        )
        const luces = [luminancia(fondo), luminancia(tinta)]
        const contraste = (Math.max(...luces) + 0.05) / (Math.min(...luces) + 0.05)
        return contraste >= 4.5
          ? []
          : [`${entrada.getAttribute('placeholder')}: ${contraste.toFixed(2)}`]
      })
    })
  expect(sinContraste, 'contraste de los ejemplos de los campos').toEqual([])

  const descargar = page.getByRole('button', { name: 'Descargar mi marca' })
  const cargar = page.getByRole('button', { name: 'Cargar una marca' })
  await descargar.focus()
  await page.keyboard.press('Tab')
  await expect(cargar).toBeFocused()
  await expect(cargar).toHaveCSS('outline-style', 'solid')
  await expect(cargar).toHaveCSS('transition-duration', '0s')
  await cargar.blur()
}

for (const ancho of [390, 1360, 1440]) {
  for (const tema of ['claro', 'oscuro'] as const) {
    test(`H3 cabe y responde al teclado a ${ancho} px en tema ${tema}`, async ({
      page,
    }, prueba) => {
      await page.setViewportSize({ width: ancho, height: 920 })
      await page.emulateMedia({
        colorScheme: tema === 'claro' ? 'light' : 'dark',
        reducedMotion: 'reduce',
      })
      await guardarEjemplos(page, 3)
      for (const ruta of rutas) {
        await page.goto(ruta)
        await expect(page.locator('html')).toHaveAttribute('data-tema', tema)
        const descargar = page.getByRole('button', { name: 'Descargar mi marca' })
        await expect(descargar).toBeVisible()
        if (ruta === '/rentabilidad') await page.locator('summary').getByText('Promoción').click()
        expect(await desbordeHorizontal(page), ruta).toBe(0)
        await comprobarControles(page)
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({
          path: prueba.outputPath(`${ruta.slice(1)}-${ancho}-${tema}.png`),
          fullPage: true,
        })
        if (ancho === 1360 && tema === 'claro') {
          await page.evaluate(() => document.fonts.ready.then(() => undefined))
          if (ruta === '/cotizador') {
            await page
              .locator('section')
              .filter({ has: page.getByRole('button', { name: 'Agregar ítem' }) })
              .screenshot({ path: prueba.outputPath('cotizador-descuentos.png') })
            await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
            await expect(
              page.getByRole('region', { name: 'Vista previa del encabezado' }).locator('img'),
            ).toBeVisible()
            await page
              .locator('section')
              .filter({ has: descargar })
              .screenshot({ path: prueba.outputPath('tu-marca-archivo.png') })
          }
          if (ruta === '/rentabilidad') {
            await page
              .locator('details[open]')
              .screenshot({ path: prueba.outputPath('rentabilidad-promocion.png') })
          }
        }
      }
    })
  }
}

test('las tres hojas de temporada salen en carta y el cotizador admite veinte filas', async ({
  page,
}, prueba) => {
  await page.setViewportSize({ width: 680, height: 900 })
  await guardarEjemplos(page, 20)
  for (const ruta of rutas.slice(0, 3)) {
    await page.goto(ruta)
    await expect(page.getByRole('heading', { name: 'Tu marca' })).toBeVisible()
    if (ruta === '/cotizador') {
      await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
      await expect(
        page.getByRole('region', { name: 'Vista previa del encabezado' }).locator('img'),
      ).toBeVisible()
    }
    await page.emulateMedia({ media: 'print' })
    const hoja = page.getByRole('article')
    await expect(hoja.getByText('Edición Temporada', { exact: true })).toBeVisible()
    await expect(hoja.getByRole('img', { name: 'Logo' })).toBeVisible()
    expect(
      await hoja.evaluate((articulo) => articulo.scrollWidth - articulo.clientWidth),
      ruta,
    ).toBe(0)
    if (ruta === '/cotizador') {
      await expect(hoja.locator('tbody tr')).toHaveCount(20)
      await expect(hoja.locator('tbody')).toContainText('$999.999.999,99')
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const pdf = await page.pdf({
      path: prueba.outputPath(`${ruta.slice(1)}-temporada.pdf`),
      preferCSSPageSize: true,
      printBackground: true,
    })
    expect(new TextDecoder().decode(pdf).match(/\/Type\s*\/Page\b/g), ruta).toHaveLength(1)
    await page.emulateMedia({ media: 'screen' })
  }
})
