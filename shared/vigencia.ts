import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import type { PaqueteMarca } from './perfil'

/**
 * Las ediciones de temporada van hasta el 6 de enero de 2027, inclusive, en hora de Bogotá.
 * Es un instante fijo (Colombia no cambia de hora), así que no depende de la zona del equipo.
 */
const FIN_TEMPORADA = Date.parse('2027-01-07T00:00:00-05:00')

/** setTimeout no admite esperas de más de unos 24 días: si falta más, se vuelve a programar. */
const ESPERA_MAXIMA = 2_147_483_647

export function temporadaVigente(ahora: number = Date.now()): boolean {
  return ahora < FIN_TEMPORADA
}

const EVENTOS_AL_VOLVER = ['focus', 'pageshow'] as const

/** Avisa cuando se acaba la temporada con la página abierta. */
function escucharCierre(avisar: () => void): () => void {
  let espera: ReturnType<typeof setTimeout> | undefined
  function programar() {
    const falta = FIN_TEMPORADA - Date.now()
    if (falta <= 0) avisar()
    else espera = setTimeout(programar, Math.min(falta, ESPERA_MAXIMA))
  }
  // Un equipo suspendido atrasa el reloj de la página; se revisa al volver y al imprimir.
  // Al imprimir, la hoja tiene que quedar lista antes de que el navegador la tome.
  const alImprimir = () => flushSync(avisar)

  programar()
  for (const evento of EVENTOS_AL_VOLVER) window.addEventListener(evento, avisar)
  window.addEventListener('beforeprint', alImprimir)
  return () => {
    clearTimeout(espera)
    for (const evento of EVENTOS_AL_VOLVER) window.removeEventListener(evento, avisar)
    window.removeEventListener('beforeprint', alImprimir)
  }
}

const vigenteAhora = () => temporadaVigente()

/**
 * El paquete con el que se muestra una marca hoy. Después de la temporada todas salen como
 * Esencial, pero lo guardado no cambia: esto se calcula solo al mostrar.
 */
export function usePaqueteVigente(paquete: PaqueteMarca = 'esencial') {
  const vigente = useSyncExternalStore(escucharCierre, vigenteAhora, vigenteAhora)
  return { vigente, paquete: vigente ? paquete : ('esencial' as const) }
}
