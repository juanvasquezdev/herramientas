import { desbordeHorizontal, EN_TEMPORADA, expect, test } from './apoyo'

test.beforeEach(({ page }) => page.clock.setFixedTime(EN_TEMPORADA))

test('H4 conserva cada paquete al recargar y permite elegirlo con el teclado a 390 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cotizador')
  const grupo = page.getByRole('group', { name: 'Paquete de personalización' })
  const esencial = grupo.getByRole('radio', { name: 'Esencial', exact: true })
  const temporada = grupo.getByRole('radio', { name: 'Temporada', exact: true })
  const navidad = grupo.getByRole('radio', { name: 'Navidad', exact: true })
  await expect(esencial).toBeChecked()
  await expect(grupo).toHaveAccessibleDescription(
    'Las ediciones de temporada van hasta el 6 de enero de 2027.',
  )

  for (const paquete of [temporada, navidad, esencial]) {
    await paquete.check()
    await page.reload()
    await expect(paquete).toBeChecked()
  }

  await esencial.focus()
  await page.keyboard.press('ArrowRight')
  await expect(temporada).toBeFocused()
  await expect(temporada).toBeChecked()
  await page.keyboard.press('ArrowDown')
  await expect(navidad).toBeFocused()
  await expect(navidad).toBeChecked()
  await esencial.focus()
  await page.keyboard.press('Space')
  await expect(esencial).toBeChecked()
  expect(await desbordeHorizontal(page)).toBe(0)
})
