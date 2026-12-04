import { describe, expect, it } from 'vitest'
import * as modelo from './modelo'

const { analisisInicial, CLAVE_GUARDADO, esAnalisis } = modelo

describe('esAnalisis', () => {
  it('solo guarda el descuento vacío o entre 0 y 99', () => {
    const analisis = analisisInicial()
    expect(esAnalisis({ ...analisis, descuentoPromocion: '33,33' })).toBe(true)
    expect(esAnalisis({ ...analisis, descuentoPromocion: '100' })).toBe(false)
    expect(esAnalisis({ ...analisis, descuentoPromocion: 20 })).toBe(false)
  })
  it('acepta un análisis recién creado, también después de pasar por JSON', () => {
    expect(esAnalisis(analisisInicial())).toBe(true)
    expect(esAnalisis(JSON.parse(JSON.stringify(analisisInicial())))).toBe(true)
  })

  it('rechaza un modo que no existe', () => {
    expect(esAnalisis({ ...analisisInicial(), modo: 'otro' })).toBe(false)
  })

  it('rechaza listas de costos vacías o con otra forma', () => {
    expect(esAnalisis({ ...analisisInicial(), variables: [] })).toBe(false)
    expect(
      esAnalisis({ ...analisisInicial(), fijos: [{ id: 'a', nombre: 'Arriendo', monto: 300000 }] }),
    ).toBe(false)
  })

  it('rechaza lo que no es un objeto', () => {
    expect(esAnalisis(null)).toBe(false)
    expect(esAnalisis('texto')).toBe(false)
  })
})

it('conserva un análisis v1 y deja la promoción vacía', () => {
  const { descuentoPromocion: _descuento, ...anterior } = {
    ...analisisInicial(),
    producto: 'Galletas Trebul',
    unidades: '72',
    descuentoPromocion: '',
  }
  const almacen = {
    getItem: (clave: string) =>
      clave === 'herramientas:rentabilidad:v1' ? JSON.stringify(anterior) : null,
    setItem: () => {},
  }
  expect(CLAVE_GUARDADO).toBe('herramientas:rentabilidad:v2')
  expect(modelo.analisisDeArranque(almacen)).toEqual({ ...anterior, descuentoPromocion: '' })
})
