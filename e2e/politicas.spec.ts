import { test as sinVigilante } from '@playwright/test'
import { herramientas } from '../src/herramientas'
import { politicas } from '../src/politicas'
import { desbordeHorizontal, expect, test } from './apoyo'

for (const { ruta, titulo, partes } of politicas) {
  test(`${titulo}: se llega desde el inicio y cabe en un celular`, async ({ page }) => {
    await page.goto('/')
    const enlace = page
      .getByRole('navigation', { name: 'Políticas' })
      .getByRole('link', { name: ruta === 'privacidad' ? 'Privacidad' : 'Términos' })
    expect(await enlace.evaluate((e: HTMLElement) => e.offsetHeight)).toBeGreaterThanOrEqual(44)
    await enlace.click()
    await expect(page).toHaveURL(new RegExp(`/${ruta}$`))
    await expect(page).toHaveTitle(`${titulo} · H&J Open`)
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(partes.length)

    await page.setViewportSize({ width: 390, height: 844 })
    expect(await desbordeHorizontal(page)).toBeLessThanOrEqual(0)
  })
}

test('cada herramienta enlaza las políticas y ninguna deja cookies', async ({ page, context }) => {
  for (const { ruta } of herramientas) {
    await page.goto(`/${ruta}`)
    const enlaces = page.getByRole('navigation', { name: 'Políticas' }).getByRole('link')
    await expect(enlaces).toHaveText(['Privacidad', 'Términos'])
  }
  expect(await context.cookies()).toEqual([])
})

test('las licencias de terceros se pueden abrir', async ({ page }) => {
  await page.goto('/terminos')
  const enlace = page.getByRole('link', { name: 'Licencias de terceros' })
  const respuesta = await page.request.get((await enlace.getAttribute('href')) ?? '')
  expect(await respuesta.text()).toContain('Apache License')
})

// Usa la `test` de Playwright porque el bloqueo se ve como un error en la consola, y aquí es lo esperado.
sinVigilante(
  'el navegador bloquea lo que no está en la lista y deja pasar la detección',
  async ({ page }) => {
    await page.goto('/gestos')
    const bloqueado = await page.evaluate(
      () =>
        new Promise<string>((resolver) => {
          document.addEventListener('securitypolicyviolation', (e) =>
            resolver(`${e.violatedDirective} ${new URL(e.blockedURI).host}`),
          )
          fetch('https://odml.pa.googleapis.com/v1/log', { method: 'POST' }).catch(() => undefined)
        }),
    )
    expect(bloqueado).toBe('connect-src odml.pa.googleapis.com')

    // El programa que detecta la mano y la postura es WebAssembly: tiene que poder arrancar.
    const arranca = await page.evaluate(async () => {
      const vacio = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])
      return (await WebAssembly.compile(vacio)) instanceof WebAssembly.Module
    })
    expect(arranca).toBe(true)
  },
)
