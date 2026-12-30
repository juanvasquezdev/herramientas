import { describe, expect, it } from 'vitest'
import paquete from '../package.json'
import licencias from '../public/licencias.txt?raw'
import { CORREO_DATOS, politicas, VIGENCIA } from './politicas'

function textoDe(ruta: string): string {
  const politica = politicas.find((p) => p.ruta === ruta)
  if (!politica) return ''
  const partes = politica.partes.flatMap((p) => [
    p.titulo,
    ...(p.parrafos ?? []),
    ...(p.puntos ?? []),
  ])
  return [politica.titulo, politica.entrada, ...partes].join('\n')
}

describe('privacidad', () => {
  const texto = textoDe('privacidad')

  // Decreto 1074 de 2015, artículo 2.2.2.25.3.1: lo mínimo que tiene que decir la política.
  it.each([
    ['quién responde', 'Juan José Vásquez'],
    ['el domicilio', 'Cali, Valle del Cauca, Colombia'],
    ['la ley', 'Ley 1581 de 2012'],
    ['los derechos', 'Conocer, actualizar y corregir'],
    ['el plazo de una consulta', '10 días hábiles'],
    ['el plazo de un reclamo', 'máximo 15'],
    ['ante quién quejarse', 'Superintendencia de Industria y Comercio'],
  ])('dice %s', (_, frase) => {
    expect(texto).toContain(frase)
  })

  it('trae el correo y desde cuándo rige', () => {
    expect(CORREO_DATOS).toMatch(/^\S+@\S+\.\S+$/)
    expect(VIGENCIA).toMatch(/\d{1,2} de \w+ de 20\d\d/)
    expect(politicas.some((p) => p.ruta === 'privacidad' && p.partes.some((x) => x.correo))).toBe(
      true,
    )
  })

  it('cuenta lo que se guarda, la cámara y lo único que se le pide a otra empresa', () => {
    for (const frase of ['no usa cookies', 'navegador', 'cámara', 'Google']) {
      expect(texto).toContain(frase)
    }
  })
})

describe('términos', () => {
  it('dice que es una ayuda y no un profesional', () => {
    const texto = textoDe('terminos')
    expect(texto).toContain('factura electrónica')
    expect(texto).toContain('profesional de la salud')
    expect(texto).toContain('leyes de Colombia')
  })
})

describe('licencias de terceros', () => {
  it('nombra cada pieza de otros que se publica con el sitio', () => {
    for (const nombre of Object.keys(paquete.dependencies)) expect(licencias).toContain(nombre)
    for (const marca of ['Apache License', 'MIT License', 'SIL OPEN FONT LICENSE', 'ISC License']) {
      expect(licencias).toContain(marca)
    }
  })
})
