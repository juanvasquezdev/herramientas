import { expect, it } from 'vitest'
import * as documento from './documento'
import { esColorDocumento } from './perfil'

it('mantiene la paleta de Navidad con contraste WCAG AA sobre blanco', () => {
  expect(documento).toHaveProperty('COLORES_NAVIDAD', {
    rojo: '#A61B29',
    pino: '#1E6B45',
    champan: '#8C6B2E',
  })
  for (const [nombre, color] of Object.entries(documento.COLORES_NAVIDAD)) {
    expect(esColorDocumento(color), `${nombre} ${color}: al menos 4,5:1`).toBe(true)
  }
})
