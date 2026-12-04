import { centavosAPesos, pesosACentavos } from '../../shared/dinero'
import { esDecimalEntreCeroY, fraccionPositiva, redondearDivision } from '../../shared/numero'
import type { DescuentoTotal, Item } from './cotizacion'

/**
 * Las cuentas de la cotización. Son funciones puras (entra un dato, sale un número) para
 * poder probarlas sin abrir el navegador.
 */

export interface Totales {
  subtotal: number
  descuento: number
  descuentoTopado: boolean
  base: number
  impuesto: number
  total: number
}

/** Precio de una unidad. Vacío o negativo cuenta como 0. */
export function precioUnitario(item: Pick<Item, 'precio'>): number {
  return centavosAPesos(pesosACentavos(item.precio))
}

type ValoresItem = Pick<Item, 'cantidad' | 'precio'> & Partial<Pick<Item, 'descuento'>>

export function porcentajeDeDescuento(valor: string | undefined): number {
  return esDecimalEntreCeroY(valor, 100) ? Number(valor.replace(',', '.')) : 0
}

function centavosItem(item: ValoresItem): bigint {
  const cantidad = fraccionPositiva(item.cantidad)
  const precio = fraccionPositiva(item.precio)
  const descuento = fraccionPositiva(porcentajeDeDescuento(item.descuento))
  return redondearDivision(
    cantidad.numerador * precio.numerador * (100n * descuento.denominador - descuento.numerador),
    cantidad.denominador * precio.denominador * descuento.denominador,
  )
}

/** Cantidad por precio menos el descuento de la línea, redondeada a centavos. */
export function totalItem(item: ValoresItem): number {
  return centavosAPesos(centavosItem(item))
}

function aplicarPorcentaje(centavos: bigint, porcentaje: string | number): bigint {
  const { numerador, denominador } = fraccionPositiva(porcentaje)
  return redondearDivision(centavos * numerador, 100n * denominador)
}

/**
 * Subtotal, impuesto y total. Cada paso se redondea a centavos para que lo que se ve en
 * pantalla sume exacto con lo que sale en el PDF.
 */
export function calcularTotales(
  items: readonly ValoresItem[],
  porcentajeImpuesto: string | number,
  descuentoTotal?: DescuentoTotal,
): Totales {
  const subtotal = items.reduce((suma, item) => suma + centavosItem(item), 0n)
  const solicitado =
    descuentoTotal?.tipo === 'pesos'
      ? pesosACentavos(esDecimalEntreCeroY(descuentoTotal.valor) ? descuentoTotal.valor : '')
      : aplicarPorcentaje(subtotal, porcentajeDeDescuento(descuentoTotal?.valor))
  const descuentoTopado = solicitado > subtotal
  const descuento = descuentoTopado ? subtotal : solicitado
  const base = subtotal - descuento
  const impuesto = aplicarPorcentaje(base, porcentajeImpuesto)

  return {
    subtotal: centavosAPesos(subtotal),
    descuento: centavosAPesos(descuento),
    descuentoTopado,
    base: centavosAPesos(base),
    impuesto: centavosAPesos(impuesto),
    total: centavosAPesos(base + impuesto),
  }
}
