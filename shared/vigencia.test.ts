import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearRespaldo } from './archivoDeRespaldo'
import { CreditoDocumento, MembreteDeMarca } from './documento'
import { leerArchivoMarca, type Perfil, perfilVacio } from './perfil'
import { temporadaVigente } from './vigencia'

const ULTIMO_MINUTO = new Date('2027-01-06T23:59:00-05:00')
const MEDIANOCHE = new Date('2027-01-07T00:00:00-05:00')

const marca = (paquete: Perfil['paquete']): Perfil => ({
  ...perfilVacio(),
  nombre: 'Taller Lumirama',
  nit: '00.481-L',
  paquete,
})

const hoja = (paquete: Perfil['paquete'], mostrarCredito = true) => {
  const perfil = { ...marca(paquete), mostrarCredito }
  return (
    renderToStaticMarkup(
      createElement(MembreteDeMarca, {
        perfil,
        tipo: 'COTIZACIÓN',
        renglones: [],
        admiteTemporada: true,
      }),
    ) + renderToStaticMarkup(createElement(CreditoDocumento, { perfil, admiteTemporada: true }))
  )
}

describe('la vigencia de las ediciones de temporada', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('termina a la medianoche de Bogotá del 7 de enero de 2027', () => {
    expect(temporadaVigente(ULTIMO_MINUTO.getTime())).toBe(true)
    expect(temporadaVigente(MEDIANOCHE.getTime() - 1)).toBe(true)
    expect(temporadaVigente(MEDIANOCHE.getTime())).toBe(false)
  })

  it.each([
    ['temporada', 'Edición Temporada'],
    ['navidad', 'Edición Navidad'],
  ] as const)('imprime %s el último minuto y Esencial desde la medianoche', (paquete, sello) => {
    vi.setSystemTime(ULTIMO_MINUTO)
    expect(hoja(paquete)).toContain(sello)

    vi.setSystemTime(MEDIANOCHE)
    expect(hoja(paquete)).toBe(hoja('esencial'))
    expect(hoja(paquete)).toContain('00.481-L')
    expect(hoja(paquete, false)).toBe(hoja('esencial', false))
  })

  it.each(['temporada', 'navidad'] as const)(
    'un archivo de marca con %s se sigue leyendo igual después del cierre',
    async (paquete) => {
      vi.setSystemTime(MEDIANOCHE)
      const archivo = new File([crearRespaldo('perfil', marca(paquete))], 'marca-ejemplo.json')
      expect(await leerArchivoMarca(archivo)).toMatchObject({
        ok: true,
        perfil: marca(paquete),
        aviso: '',
      })
    },
  )
})
