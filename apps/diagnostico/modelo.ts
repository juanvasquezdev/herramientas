import { aNumero } from '../../shared/numero'
import { esObjeto } from '../../shared/validar'

export const CAMPOS = {
  ventas: { etiqueta: 'Ventas del mes', tipo: 'pesos' },
  fiado: { etiqueta: 'Fiado nuevo al mes', tipo: 'pesos' },
  fiadoNoCobrado: { etiqueta: '% que nunca se cobra', tipo: 'porcentaje' },
  faltante: { etiqueta: 'Faltante promedio de caja por día', tipo: 'pesos' },
  dias: { etiqueta: 'Días que abre al mes', tipo: 'dias' },
  inventario: { etiqueta: 'Valor del inventario', tipo: 'pesos' },
  inventarioPerdido: { etiqueta: '% que se pierde al mes', tipo: 'porcentaje' },
  horas: { etiqueta: 'Horas a la semana en cuentas a mano', tipo: 'horas' },
  valorHora: { etiqueta: 'Valor de una hora de trabajo', tipo: 'pesos' },
} as const

export type CampoDiagnostico = keyof typeof CAMPOS
export type Entradas = Record<CampoDiagnostico, string>

export const CLAVES_CAMPOS = Object.keys(CAMPOS) as CampoDiagnostico[]
export const CLAVE_DIAGNOSTICO = 'herramientas:diagnostico:v1'
const TOPE_PESOS = 999_999_999_999
const LIMITES = { pesos: TOPE_PESOS, porcentaje: 100, dias: 31, horas: TOPE_PESOS }

export interface DatosDiagnostico {
  entradas: Entradas
  reduccion: number
}

export function diagnosticoInicial(): DatosDiagnostico {
  return {
    entradas: {
      ventas: '',
      fiado: '',
      fiadoNoCobrado: '',
      faltante: '',
      dias: '',
      inventario: '',
      inventarioPerdido: '',
      horas: '',
      valorHora: '',
    },
    reduccion: 50,
  }
}

/** Devuelve centésimas exactas, 0 si se dejó vacío o null si el dato no es válido. */
export function leerEntrada(campo: CampoDiagnostico, texto: string): bigint | null {
  if (texto.length > 24) return null
  const tipo = CAMPOS[campo].tipo
  const entrada = texto.trim()
  if (!entrada) return 0n

  const agrupado = /^\d{1,3}(?:\.\d{3}){1,3}(?:,\d{1,2})?$/
  const normal =
    (tipo === 'pesos' || tipo === 'horas') && agrupado.test(entrada)
      ? entrada.replaceAll('.', '')
      : entrada
  const patron = tipo === 'dias' ? /^\d{1,2}$/ : /^\d{1,12}(?:[.,]\d{1,2})?$/
  if (!patron.test(normal) || aNumero(normal) > LIMITES[tipo]) return null

  const [entera = '0', decimal = ''] = normal.split(/[.,]/)
  return BigInt(entera) * 100n + BigInt(decimal.padEnd(2, '0'))
}

export function esReduccion(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0 && valor <= 100
}

export function esDiagnostico(dato: unknown): dato is DatosDiagnostico {
  if (!esObjeto(dato) || !esReduccion(dato.reduccion) || !esObjeto(dato.entradas)) return false
  const entradas = dato.entradas
  return CLAVES_CAMPOS.every((campo) => {
    const valor = entradas[campo]
    return typeof valor === 'string' && leerEntrada(campo, valor) !== null
  })
}
