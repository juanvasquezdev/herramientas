import { describe, expect, it } from 'vitest'
import { calcularDiagnostico } from './calculo'
import { diagnosticoInicial, esDiagnostico, leerEntrada } from './modelo'

const datos = {
  ...diagnosticoInicial(),
  entradas: {
    ventas: '20.000.000',
    fiado: '1500000',
    fiadoNoCobrado: '20',
    faltante: '40000',
    dias: '25',
    inventario: '8000000',
    inventarioPerdido: '2,5',
    horas: '7,5',
    valorHora: '20000',
  },
}

describe('calcularDiagnostico', () => {
  it.each([
    ['fiado', 300000n],
    ['caja', 1000000n],
    ['inventario', 200000n],
    ['tiempo', 649500n],
  ])('calcula la fuga de %s', (id, monto) => {
    const fuga = calcularDiagnostico(datos).fugas.find((fuga) => fuga.id === id)
    expect(fuga?.monto).toBe(monto)
  })

  it('ordena las fugas y calcula el mes, el año y el porcentaje sobre ventas', () => {
    const resultado = calcularDiagnostico(datos)
    expect(resultado.fugas.map((fuga) => fuga.id)).toEqual([
      'caja',
      'tiempo',
      'fiado',
      'inventario',
    ])
    expect(resultado.mensual).toBe(2149500n)
    expect(resultado.anual).toBe(25794000n)
    expect(resultado.porcentajeVentas).toBe(1075n)
  })

  it.each([
    [0, 2149500n, 25794000n],
    [50, 1074750n, 12897000n],
    [100, 0n, 0n],
  ])('calcula lo que queda si se reduce la pérdida en %i %%', (reduccion, mes, anio) => {
    const resultado = calcularDiagnostico({ ...datos, reduccion })
    expect(resultado.escenarioMensual).toBe(mes)
    expect(resultado.escenarioAnual).toBe(anio)
  })

  it('da cero cuando los campos están vacíos y omite la proporción sin ventas', () => {
    const resultado = calcularDiagnostico(diagnosticoInicial())
    expect(resultado.fugas.map((fuga) => fuga.monto)).toEqual([0n, 0n, 0n, 0n])
    expect(resultado.mensual).toBe(0n)
    expect(resultado.anual).toBe(0n)
    expect(resultado.porcentajeVentas).toBeNull()
  })

  it('redondea a pesos una sola vez por fuga, incluso con decimales', () => {
    const entradas = {
      ...diagnosticoInicial().entradas,
      fiado: '5,05',
      fiadoNoCobrado: '10',
      faltante: '0,10',
      dias: '5',
      horas: '0,01',
      valorHora: '100',
    }
    expect(calcularDiagnostico({ ...datos, entradas }).mensual).toBe(6n)
  })

  it('mantiene exactas las cifras más allá del entero seguro de JavaScript', () => {
    const entradas = { ...diagnosticoInicial().entradas, horas: '2000', valorHora: '999999999999' }
    expect(calcularDiagnostico({ ...datos, entradas }).anual).toBe(103919999999896080n)
  })
})

describe('validación del diagnóstico', () => {
  it('rechaza negativos, porcentajes superiores a 100 y números parciales', () => {
    expect(leerEntrada('fiado', '-12')).toBeNull()
    expect(leerEntrada('fiadoNoCobrado', '100,01')).toBeNull()
    expect(leerEntrada('inventarioPerdido', '20abc')).toBeNull()
    expect(leerEntrada('horas', '2e2')).toBeNull()
    expect(leerEntrada('dias', '32')).toBeNull()
    expect(leerEntrada('dias', '2,5')).toBeNull()
  })

  it('respeta el tope de 999.999.999.999 pesos', () => {
    expect(leerEntrada('ventas', '999.999.999.999')).toBe(99999999999900n)
    expect(leerEntrada('ventas', '999.999.999.999,01')).toBeNull()
    expect(leerEntrada('ventas', '1000000000000')).toBeNull()
  })

  it('valida el escenario y todas las entradas que se leen del navegador', () => {
    expect(esDiagnostico(datos)).toBe(true)
    expect(esDiagnostico({ ...datos, entradas: { ...datos.entradas, inventario: '-2' } })).toBe(
      false,
    )
    expect(esDiagnostico({ ...datos, reduccion: 101 })).toBe(false)
    expect(esDiagnostico({ ...datos, reduccion: 20.5 })).toBe(false)
    expect(esDiagnostico({ ...datos, entradas: { ventas: 1 } })).toBe(false)
  })
})
