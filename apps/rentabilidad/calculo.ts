import { centavosAPesos, pesosACentavos } from '../../shared/dinero'
import {
  aPositivo,
  esDecimalEntreCeroY,
  fraccionPositiva,
  redondear,
  redondearDivision,
} from '../../shared/numero'
import { type Analisis, type Costo, MAX_DESCUENTO_PROMOCION } from './modelo'

/**
 * Las cuentas de la calculadora. Funciones puras: entra lo escrito, salen números.
 *
 * El margen siempre es sobre el precio de venta (de cada $100 que cobro, cuántos me
 * quedan), que es como lo piensa quien vende. No es el recargo sobre el costo.
 */

interface ResultadoNormal {
  /** Lo que cuesta producir una unidad, sin contar costos fijos. */
  costoVariable: number
  costosFijos: number
  /** La parte de los costos fijos que le toca a cada unidad. */
  fijoPorUnidad: number
  costoPorUnidad: number
  precio: number
  comisionPorUnidad: number
  gananciaPorUnidad: number
  /** Porcentaje del precio que queda como ganancia. */
  margen: number
  /** Unidades que hay que vender al mes para no perder. null si con este precio nunca se llega. */
  equilibrioUnidades: number | null
  gananciaMensual: number
  ventasMensuales: number
  /** El margen pedido más la comisión dan 100 % o más: no hay precio que alcance. */
  margenImposible: boolean
  /** Hay costos fijos pero no unidades para repartirlos. */
  fijosSinRepartir: boolean
}

export function sumarCostos(costos: ReadonlyArray<Pick<Costo, 'monto'>>): number {
  return redondear(costos.reduce((suma, costo) => suma + aPositivo(costo.monto), 0))
}

function calcularNormal(analisis: Analisis): ResultadoNormal {
  const costoVariable = sumarCostos(analisis.variables)
  const costosFijos = sumarCostos(analisis.fijos)
  const unidades = aPositivo(analisis.unidades)
  const comision = aPositivo(analisis.comision)

  // Sin unidades no se puede repartir el costo fijo: se deja en 0 y se avisa, en vez de dividir por cero.
  const fijoPorUnidad = unidades > 0 ? costosFijos / unidades : 0
  const costoPorUnidad = costoVariable + fijoPorUnidad

  let precio = aPositivo(analisis.precio)
  let margenImposible = false
  if (analisis.modo === 'margen') {
    // precio = costo + comisión + ganancia, y las dos últimas son porcentajes del precio.
    // Despejando: precio = costo / (1 - margen - comisión).
    const loQueQuedaParaCostos = 1 - (aPositivo(analisis.margen) + comision) / 100
    margenImposible = loQueQuedaParaCostos <= 0
    precio = margenImposible ? 0 : costoPorUnidad / loQueQuedaParaCostos
  }

  const comisionPorUnidad = (precio * comision) / 100
  const gananciaPorUnidad = precio - costoPorUnidad - comisionPorUnidad

  // Lo que deja cada venta para pagar costos fijos. El punto de equilibrio sale de aquí,
  // no de la ganancia por unidad (que ya trae descontados los fijos).
  const contribucion = precio - costoVariable - comisionPorUnidad
  let equilibrioUnidades: number | null = null
  if (costosFijos === 0) equilibrioUnidades = 0
  else if (contribucion > 0)
    equilibrioUnidades = Math.ceil(redondear(costosFijos / contribucion, 6))

  return {
    costoVariable,
    costosFijos,
    fijoPorUnidad: redondear(fijoPorUnidad),
    costoPorUnidad: redondear(costoPorUnidad),
    precio: redondear(precio),
    comisionPorUnidad: redondear(comisionPorUnidad),
    gananciaPorUnidad: redondear(gananciaPorUnidad),
    margen: precio > 0 ? redondear((gananciaPorUnidad / precio) * 100, 1) : 0,
    equilibrioUnidades,
    gananciaMensual: redondear(contribucion * unidades - costosFijos),
    ventasMensuales: redondear(precio * unidades),
    margenImposible,
    fijosSinRepartir: costosFijos > 0 && unidades === 0,
  }
}

interface ResultadoPromocion {
  descuento: number
  precio: number
  contribucion: number
  gananciaPorUnidad: number
  margen: number
  gananciaMensual: number | null
  unidadesParaIgualar: number | null
  aumentoUnidades: number | null
}

export interface Resultado extends ResultadoNormal {
  promocion: ResultadoPromocion | null
}

function calcularPromocion(analisis: Analisis, normal: ResultadoNormal): ResultadoPromocion | null {
  const textoDescuento = analisis.descuentoPromocion
  if (
    normal.precio <= 0 ||
    textoDescuento === '' ||
    !esDecimalEntreCeroY(textoDescuento, MAX_DESCUENTO_PROMOCION)
  )
    return null

  const precioNormal = pesosACentavos(normal.precio)
  const costoVariable = pesosACentavos(normal.costoVariable)
  const costoFijoPorUnidad = pesosACentavos(normal.fijoPorUnidad)
  const descuento = fraccionPositiva(textoDescuento)
  const comision = fraccionPositiva(analisis.comision)
  const unidades = fraccionPositiva(analisis.unidades)
  const sinRebaja = descuento.numerador === 0n
  const cien = 100n * descuento.denominador
  const precio = redondearDivision(precioNormal * (cien - descuento.numerador), cien)
  const comisionPromo = redondearDivision(precio * comision.numerador, 100n * comision.denominador)
  const contribucionNormal = precioNormal - pesosACentavos(normal.comisionPorUnidad) - costoVariable
  const contribucion = sinRebaja ? contribucionNormal : precio - comisionPromo - costoVariable
  const gananciaPorUnidad = contribucion - costoFijoPorUnidad
  const margen = precio > 0n ? Number(redondearDivision(gananciaPorUnidad * 1000n, precio)) / 10 : 0

  let gananciaMensual = null
  let unidadesParaIgualar = null
  let aumentoUnidades = null
  if (unidades.numerador > 0n) {
    gananciaMensual = sinRebaja
      ? normal.gananciaMensual
      : centavosAPesos(
          redondearDivision(contribucion * unidades.numerador, unidades.denominador) -
            pesosACentavos(normal.costosFijos),
        )
    if (contribucion > 0n) {
      const objetivo = unidades.numerador * contribucionNormal
      const porVenta = unidades.denominador * contribucion
      // División entera hacia arriba: una fracción de unidad no alcanza la meta.
      const meta = objetivo > 0n ? (objetivo + porVenta - 1n) / porVenta : 0n
      unidadesParaIgualar = Number(meta)
      const adicionales = meta * unidades.denominador - unidades.numerador
      aumentoUnidades = Number(redondearDivision(adicionales * 10000n, unidades.numerador)) / 100
    }
  }

  return {
    descuento: aPositivo(textoDescuento),
    precio: centavosAPesos(precio),
    contribucion: centavosAPesos(contribucion),
    gananciaPorUnidad: sinRebaja ? normal.gananciaPorUnidad : centavosAPesos(gananciaPorUnidad),
    margen: sinRebaja ? normal.margen : margen,
    gananciaMensual,
    unidadesParaIgualar,
    aumentoUnidades,
  }
}

export function calcular(analisis: Analisis): Resultado {
  const normal = calcularNormal(analisis)
  return { ...normal, promocion: calcularPromocion(analisis, normal) }
}
