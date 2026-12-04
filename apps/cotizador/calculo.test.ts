import { describe, expect, it } from 'vitest'
import { calcularTotales, precioUnitario, totalItem } from './calculo'

describe('totalItem', () => {
  it.each([
    ['0', 1000],
    ['10', 900],
    ['100', 0],
    ['', 1000],
    ['-1', 1000],
    ['101', 1000],
  ])('aplica un descuento de línea de %s %% solo si es válido', (descuento, esperado) => {
    const item = { cantidad: '2', precio: '500', descuento }
    expect(totalItem(item)).toBe(esperado)
  })

  it('redondea la línea descontada a centavos incluso cerca de mil millones', () => {
    const item = { cantidad: '1', precio: '999999999,95', descuento: '10' }
    expect(totalItem(item)).toBe(899999999.96)
  })
  it('multiplica cantidad por precio', () => {
    expect(totalItem({ cantidad: '3', precio: '25000' })).toBe(75000)
  })

  it('cuenta un campo vacío como 0', () => {
    expect(totalItem({ cantidad: '', precio: '25000' })).toBe(0)
    expect(totalItem({ cantidad: '2', precio: '' })).toBe(0)
  })

  it('cuenta como 0 lo que no es número', () => {
    expect(totalItem({ cantidad: 'dos', precio: '1000' })).toBe(0)
  })

  it('no deja pasar negativos', () => {
    expect(totalItem({ cantidad: '-2', precio: '1000' })).toBe(0)
    expect(totalItem({ cantidad: '2', precio: '-1000' })).toBe(0)
  })

  it('acepta cantidades con decimales', () => {
    expect(totalItem({ cantidad: '1.5', precio: '80000' })).toBe(120000)
  })
})

describe('precioUnitario', () => {
  it('devuelve el precio como número', () => {
    expect(precioUnitario({ precio: '25000' })).toBe(25000)
  })

  it('cuenta vacío y negativo como 0', () => {
    expect(precioUnitario({ precio: '' })).toBe(0)
    expect(precioUnitario({ precio: '-500' })).toBe(0)
  })
})

describe('calcularTotales', () => {
  it.each([
    ['porcentaje', '10', 90, 810, 153.9, 963.9],
    ['pesos', '100', 100, 800, 152, 952],
    ['pesos', '950', 900, 0, 0, 0],
    ['porcentaje', '101', 0, 900, 171, 1071],
    ['porcentaje', '', 0, 900, 171, 1071],
    ['pesos', '-10', 0, 900, 171, 1071],
  ] as const)(
    'aplica el descuento total (%s %s) antes del impuesto',
    (tipo, valor, descuento, base, impuesto, total) => {
      const items = [{ cantidad: '1', precio: '1000', descuento: '10' }]
      expect(calcularTotales(items, '19', { tipo, valor })).toMatchObject({
        subtotal: 900,
        descuento,
        base,
        impuesto,
        total,
        descuentoTopado: tipo === 'pesos' && valor === '950',
      })
    },
  )
  it('suma las líneas y aplica el 19 %', () => {
    const items = [
      { cantidad: '1', precio: '800000' },
      { cantidad: '2', precio: '100000' },
    ]

    expect(calcularTotales(items, '19')).toMatchObject({
      subtotal: 1000000,
      impuesto: 190000,
      total: 1190000,
    })
  })

  it('con impuesto en 0 el total es el subtotal', () => {
    expect(calcularTotales([{ cantidad: '4', precio: '2500' }], '0')).toMatchObject({
      subtotal: 10000,
      impuesto: 0,
      total: 10000,
    })
  })

  it('trata el impuesto vacío o negativo como 0', () => {
    const items = [{ cantidad: '1', precio: '5000' }]

    expect(calcularTotales(items, '').impuesto).toBe(0)
    expect(calcularTotales(items, '-19').impuesto).toBe(0)
  })

  it('redondea el impuesto a centavos', () => {
    // 999 * 19 % = 189,81
    expect(calcularTotales([{ cantidad: '1', precio: '999' }], '19')).toMatchObject({
      subtotal: 999,
      impuesto: 189.81,
      total: 1188.81,
    })
  })

  it('no arrastra errores de coma flotante al sumar', () => {
    // 0.1 + 0.2 en JavaScript da 0.30000000000000004
    const items = [
      { cantidad: '1', precio: '0.1' },
      { cantidad: '1', precio: '0.2' },
    ]

    expect(calcularTotales(items, '0').subtotal).toBe(0.3)
  })

  it('una lista sin valores da todo en 0', () => {
    expect(calcularTotales([{ cantidad: '1', precio: '' }], '19')).toMatchObject({
      subtotal: 0,
      impuesto: 0,
      total: 0,
    })
  })
})
