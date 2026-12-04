import { type Almacen, leer } from '../../shared/almacen'
import { nuevoId } from '../../shared/id'
import { esDecimalEntreCeroY, formatearNumero } from '../../shared/numero'
import { esListaDe, esUnoDe, tieneTextos } from '../../shared/validar'

/** Lo que la persona escribe en la calculadora. Las cuentas están en calculo.ts. */

export interface Costo {
  id: string
  nombre: string
  // Texto y no número: es lo que hay escrito en el campo, que puede estar vacío.
  monto: string
}

/**
 * margen: "quiero ganar tanto, ¿a cómo vendo?".
 * precio: "ya vendo a tanto, ¿cuánto me queda?".
 */
export type Modo = 'margen' | 'precio'
const MODOS: readonly Modo[] = ['margen', 'precio']

export interface Analisis {
  producto: string
  variables: Costo[]
  fijos: Costo[]
  unidades: string
  comision: string
  modo: Modo
  margen: string
  precio: string
  descuentoPromocion: string
}

export const CLAVE_GUARDADO = 'herramientas:rentabilidad:v2'
const CLAVE_V1 = 'herramientas:rentabilidad:v1'
export const MAX_DESCUENTO_PROMOCION = 99

export function costoVacio(): Costo {
  return { id: nuevoId(), nombre: '', monto: '' }
}

export function analisisInicial(): Analisis {
  return {
    producto: '',
    variables: [costoVacio()],
    fijos: [costoVacio()],
    unidades: '100',
    comision: '0',
    modo: 'margen',
    margen: '30',
    precio: '',
    descuentoPromocion: '',
  }
}

const esCosto = (dato: unknown) => tieneTextos(dato, ['id', 'nombre', 'monto'])

export function describirUnidades(cantidad: number): string {
  return `${formatearNumero(cantidad)} ${cantidad === 1 ? 'unidad' : 'unidades'}`
}

function esBaseAnalisis(dato: unknown): dato is Omit<Analisis, 'descuentoPromocion'> {
  if (!tieneTextos(dato, ['producto', 'unidades', 'comision', 'margen', 'precio'])) return false
  const analisis = dato as Record<string, unknown>
  return (
    esUnoDe(analisis.modo, MODOS) &&
    esListaDe(analisis.variables, esCosto, 1) &&
    esListaDe(analisis.fijos, esCosto, 1)
  )
}

export function esAnalisis(dato: unknown): dato is Analisis {
  return (
    esBaseAnalisis(dato) &&
    'descuentoPromocion' in dato &&
    esDecimalEntreCeroY(dato.descuentoPromocion, MAX_DESCUENTO_PROMOCION)
  )
}

export function migrarAnalisis(dato: unknown): Analisis | null {
  if (!esBaseAnalisis(dato) || 'descuentoPromocion' in dato) return null
  return { ...dato, descuentoPromocion: '' }
}

export function analisisDeArranque(almacen: Almacen | null): Analisis {
  return migrarAnalisis(leer<unknown>(almacen, CLAVE_V1, null)) ?? analisisInicial()
}
