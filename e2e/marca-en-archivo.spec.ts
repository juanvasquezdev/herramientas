import { crearRespaldo } from '../shared/archivoDeRespaldo'
import { campoDe, EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

test('el archivo lleva la marca a otro navegador y el SVG se rechaza', async ({
  page,
  browser,
}) => {
  const nombre = 'Órbita Nébula'
  await page.goto('/cotizador')
  const descargar = page.getByRole('button', { name: 'Descargar mi marca' })
  await expect(descargar).toBeVisible()
  await campoDe(page, 'Tu marca', 'Nombre').fill(nombre)
  await campoDe(page, 'Tu marca', 'NIT').fill('00.613-P')
  await page.getByLabel('Logo', { exact: true }).setInputFiles('e2e/marca.png')
  const vista = 'Vista previa del encabezado'
  await expect(page.getByRole('region', { name: vista }).locator('img')).toBeVisible()
  await page.getByRole('radio', { name: 'Navidad', exact: true }).check()
  const [archivo] = await Promise.all([page.waitForEvent('download'), descargar.click()])
  expect(archivo.suggestedFilename()).toBe('marca-orbita-nebula.json')

  const contexto = await browser.newContext()
  try {
    const nueva = await contexto.newPage()
    await nueva.clock.setFixedTime(EN_TEMPORADA)
    const url = new URL('/cotizador', page.url())
    const externas: string[] = []
    nueva.on('request', (solicitud) => {
      const direccion = new URL(solicitud.url())
      if (direccion.protocol.startsWith('http') && direccion.origin !== url.origin) {
        externas.push(direccion.href)
      }
    })
    await nueva.goto(url.href)
    const campo = campoDe(nueva, 'Tu marca', 'Nombre')
    await expect(campo).toHaveValue('')
    const cargar = nueva.getByRole('button', { name: 'Cargar una marca' })
    const [selector] = await Promise.all([nueva.waitForEvent('filechooser'), cargar.click()])
    const ruta = await archivo.path()
    await selector.setFiles(ruta)
    const dialogo = nueva.getByRole('dialog')
    await expect(dialogo).toContainText('Esto reemplaza tu marca actual')
    await expect(dialogo.getByRole('img')).toBeVisible()
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
    await expect(campo).toHaveValue('')
    await nueva.getByLabel('Archivo de marca').setInputFiles(ruta)
    await dialogo.getByRole('button', { name: 'Reemplazar mi marca' }).click()
    const previa = nueva.getByRole('region', { name: vista })
    await expect(previa).toContainText(nombre)
    await expect(previa).toContainText('00.613-P')
    await expect(previa.locator('img')).toBeVisible()
    await expect(nueva.getByRole('radio', { name: 'Navidad', exact: true })).toBeChecked()

    const logo = `data:image/svg+xml;base64,${btoa('<svg><script>void 0</script></svg>')}`
    await nueva.getByLabel('Archivo de marca').evaluate(
      (entrada: HTMLInputElement, contenido) => {
        const archivos = new DataTransfer()
        archivos.items.add(
          new File([contenido], 'marca-invalida.json', { type: 'application/json' }),
        )
        entrada.files = archivos.files
        entrada.dispatchEvent(new Event('change', { bubbles: true }))
      },
      crearRespaldo('perfil', { nombre: 'Otra marca', correo: '', telefono: '', logo }),
    )
    await expect(nueva.getByRole('alert')).toContainText('PNG, JPEG o WebP')
    await expect(dialogo).toBeHidden()
    await nueva.reload()
    await expect(previa).toContainText(nombre)
    await expect(previa.locator('img')).toBeVisible()
    expect(externas).toEqual([])
  } finally {
    await contexto.close()
  }
})
