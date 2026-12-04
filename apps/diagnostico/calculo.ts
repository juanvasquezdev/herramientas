import { type CampoDiagnostico, type DatosDiagnostico, esReduccion, leerEntrada } from './modelo'

export interface Fuga {
  id: 'fiado' | 'caja' | 'inventario' | 'tiempo'
  nombre: string
  monto: bigint
}

export interface ResultadoDiagnostico {
  fugas: Fuga[]
  mensual: bigint
  anual: bigint
  /** Centésimas de un punto porcentual, o null si no hay ventas. */
  porcentajeVentas: bigint | null
  escenarioMensual: bigint
  escenarioAnual: bigint
}

function redondear(numerador: bigint, denominador: bigint): bigint {
  return (numerador + denominador / 2n) / denominador
}

export function calcularDiagnostico({
  entradas,
  reduccion,
}: DatosDiagnostico): ResultadoDiagnostico {
  const valor = (campo: CampoDiagnostico) => leerEntrada(campo, entradas[campo]) ?? 0n
  const fugas: Fuga[] = [
    {
      id: 'fiado',
      nombre: 'Fiado sin cobrar',
      monto: redondear(valor('fiado') * valor('fiadoNoCobrado'), 1_000_000n),
    },
    {
      id: 'caja',
      nombre: 'Faltantes de caja',
      monto: redondear(valor('faltante') * valor('dias'), 10_000n),
    },
    {
      id: 'inventario',
      nombre: 'Pérdidas de inventario',
      monto: redondear(valor('inventario') * valor('inventarioPerdido'), 1_000_000n),
    },
    {
      id: 'tiempo',
      nombre: 'Cuentas a mano',
      // 433/100 semanas al mes, con las horas y el valor de la hora también en centésimas.
      monto: redondear(valor('horas') * valor('valorHora') * 433n, 1_000_000n),
    },
  ]
  fugas.sort((a, b) => (a.monto > b.monto ? -1 : a.monto < b.monto ? 1 : 0))

  const mensual = fugas.reduce((suma, fuga) => suma + fuga.monto, 0n)
  const ventas = valor('ventas')
  const escenario = esReduccion(reduccion) ? reduccion : 50
  const escenarioMensual = redondear(mensual * BigInt(100 - escenario), 100n)
  return {
    fugas,
    mensual,
    anual: mensual * 12n,
    porcentajeVentas: ventas > 0n ? redondear(mensual * 1_000_000n, ventas) : null,
    escenarioMensual,
    escenarioAnual: escenarioMensual * 12n,
  }
}

export function formatearProporcion(centesimas: bigint): string {
  const entera = (centesimas / 100n).toLocaleString('es-CO')
  const decimal = (centesimas % 100n).toString().padStart(2, '0').replace(/0+$/, '')
  return `${entera}${decimal ? `,${decimal}` : ''} %`
}
