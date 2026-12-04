import { fraccionPositiva, redondearDivision } from './numero'

export function pesosACentavos(valor: string | number): bigint {
  const { numerador, denominador } = fraccionPositiva(valor)
  return redondearDivision(numerador * 100n, denominador)
}

export function centavosAPesos(centavos: bigint): number {
  return Number(centavos / 100n) + Number(centavos % 100n) / 100
}

const formato = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formatoCorto = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/** El signo va antes del peso: -$1.700,00 y no $-1.700,00. */
function conSigno(valor: number | bigint, formato: Intl.NumberFormat): string {
  if (typeof valor === 'bigint') {
    const negativo = valor < 0n
    return `${negativo ? '-' : ''}$${formato.format(negativo ? -valor : valor)}`
  }
  const texto = formato.format(Math.abs(valor))
  // Un valor que se redondea a cero (-0,001) no lleva signo.
  const esNegativo = valor < 0 && /[1-9]/.test(texto)
  return `${esNegativo ? '-' : ''}$${texto}`
}

/** 1190000 -> "$1.190.000,00" */
export function formatearDinero(valor: number): string {
  return conSigno(valor, formato)
}

/** 1190000.4 -> "$1.190.000". Para tableros donde los centavos estorban. */
export function formatearDineroCorto(valor: number | bigint): string {
  return conSigno(valor, formatoCorto)
}
