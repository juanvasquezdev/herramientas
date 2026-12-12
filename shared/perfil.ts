import { type Almacen, guardar, leer } from './almacen'
import { leerRespaldo } from './archivoDeRespaldo'
import { esLogoGuardado, prepararLogoDeArchivo } from './logo'
import { esObjeto, tieneTextos } from './validar'

/**
 * Los datos de quien usa las herramientas (su empresa o su nombre). Se llenan una vez y
 * los comparten el cotizador y la propuesta, para no escribirlos en cada una.
 */
interface Identidad {
  nombre: string
  correo: string
  telefono: string
}

interface CamposPerfil extends Identidad {
  logo?: string
  nit?: string
  sitio?: string
  colorDocumento?: string
  mostrarCredito?: boolean
}

export const PAQUETES_MARCA = ['esencial', 'temporada', 'navidad'] as const
export type PaqueteMarca = (typeof PAQUETES_MARCA)[number]

export interface Perfil extends CamposPerfil {
  paquete: PaqueteMarca
}

type PerfilCompatible = CamposPerfil & { edicionTemporada?: boolean; paquete?: unknown }

export const CLAVE_PERFIL = 'herramientas:perfil:v4'
const CLAVE_PERFIL_V3 = 'herramientas:perfil:v3'
const CLAVE_PERFIL_V2 = 'herramientas:perfil:v2'
const CLAVE_PERFIL_ANTERIOR = 'herramientas:perfil:v1'

export const LARGOS_PERFIL = { nombre: 120, correo: 254, telefono: 40, nit: 40, sitio: 254 }
const LIMITE_ARCHIVO_MARCA = 1024 * 1024

export function perfilVacio(): Perfil {
  return { nombre: '', correo: '', telefono: '', paquete: 'esencial' }
}

function esIdentidad(dato: unknown): dato is Identidad {
  return tieneTextos(dato, ['nombre', 'correo', 'telefono'])
}

/** El color del título impreso debe dar al menos 4,5:1 sobre blanco. */
export function esColorDocumento(color: unknown): color is string {
  if (typeof color !== 'string' || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)) return false
  const hex = color.slice(1)
  const largo = hex.length === 3 ? [...hex].map((canal) => canal.repeat(2)).join('') : hex
  const pesos = [0.2126, 0.7152, 0.0722]
  const luminancia = pesos.reduce((suma, peso, i) => {
    const canal = Number.parseInt(largo.slice(i * 2, i * 2 + 2), 16) / 255
    const lineal = canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4
    return suma + peso * lineal
  }, 0)
  return 1.05 / (luminancia + 0.05) >= 4.5
}

function esPaqueteMarca(valor: unknown): valor is PaqueteMarca {
  return PAQUETES_MARCA.some((paquete) => paquete === valor)
}

function sonCamposPerfil(
  dato: unknown,
): dato is CamposPerfil & { paquete?: unknown; edicionTemporada?: unknown } {
  return (
    esObjeto(dato) &&
    esIdentidad(dato) &&
    (dato.nit === undefined || typeof dato.nit === 'string') &&
    (dato.sitio === undefined || typeof dato.sitio === 'string') &&
    (dato.logo === undefined || typeof dato.logo === 'string') &&
    (dato.colorDocumento === undefined || typeof dato.colorDocumento === 'string') &&
    (dato.mostrarCredito === undefined || typeof dato.mostrarCredito === 'boolean')
  )
}

function sonCamposCompatibles(dato: unknown): dato is PerfilCompatible {
  return (
    sonCamposPerfil(dato) &&
    (dato.edicionTemporada === undefined || typeof dato.edicionTemporada === 'boolean')
  )
}

function tieneAspectoValido(dato: CamposPerfil): boolean {
  return (
    (dato.logo === undefined || esLogoGuardado(dato.logo)) &&
    (dato.colorDocumento === undefined || esColorDocumento(dato.colorDocumento))
  )
}

function esPerfilCompatible(dato: unknown): dato is PerfilCompatible {
  return sonCamposCompatibles(dato) && tieneAspectoValido(dato)
}

export function esPerfil(dato: unknown): dato is Perfil {
  return sonCamposPerfil(dato) && esPaqueteMarca(dato.paquete) && tieneAspectoValido(dato)
}

type ResultadoArchivoMarca =
  | { ok: true; perfil: Perfil; aviso: string }
  | { ok: false; motivo: string }

export async function leerArchivoMarca(
  archivo: Pick<File, 'size' | 'text'>,
): Promise<ResultadoArchivoMarca> {
  if (archivo.size > LIMITE_ARCHIVO_MARCA) {
    return { ok: false, motivo: 'El archivo de marca supera el límite de 1 MB.' }
  }
  const texto = await archivo.text().catch(() => null)
  if (texto === null) return { ok: false, motivo: 'No pudimos leer el archivo de marca.' }
  const respaldo = leerRespaldo(texto, 'perfil', sonCamposCompatibles)
  if (!respaldo.ok) return respaldo
  const datos = respaldo.datos
  try {
    const logo = datos.logo === undefined ? undefined : await prepararLogoDeArchivo(datos.logo)
    const colorDocumento = esColorDocumento(datos.colorDocumento) ? datos.colorDocumento : undefined
    const avisos = []
    let paquete: PaqueteMarca = 'esencial'
    if (esPaqueteMarca(datos.paquete)) {
      paquete = datos.paquete
    } else if (datos.paquete !== undefined) {
      avisos.push('No reconocimos el paquete del archivo. Usaremos el paquete Esencial.')
    } else if (datos.edicionTemporada === true) {
      paquete = 'temporada'
    }
    if (datos.colorDocumento && !colorDocumento) {
      avisos.push(
        'El color de la marca no tiene suficiente contraste. Usaremos negro en el documento.',
      )
    }
    return {
      ok: true,
      perfil: {
        nombre: datos.nombre.trim().slice(0, LARGOS_PERFIL.nombre),
        correo: datos.correo.trim().slice(0, LARGOS_PERFIL.correo),
        telefono: datos.telefono.trim().slice(0, LARGOS_PERFIL.telefono),
        nit: datos.nit?.trim().slice(0, LARGOS_PERFIL.nit),
        sitio: datos.sitio?.trim().slice(0, LARGOS_PERFIL.sitio),
        mostrarCredito: datos.mostrarCredito,
        paquete,
        colorDocumento,
        logo,
      },
      aviso: avisos.join(' '),
    }
  } catch (error) {
    return {
      ok: false,
      motivo: error instanceof Error ? error.message : 'No pudimos abrir el archivo de marca.',
    }
  }
}

/**
 * La primera versión del cotizador guardaba estos datos dentro de la cotización, con el
 * correo en un campo llamado "contacto". Si alguien ya los había llenado, se rescatan.
 */
export function perfilDelCotizadorViejo(dato: unknown): Perfil | null {
  if (!esObjeto(dato) || !esObjeto(dato.empresa)) return null
  const { nombre, contacto, telefono } = dato.empresa
  if (typeof nombre !== 'string' || typeof contacto !== 'string' || typeof telefono !== 'string')
    return null
  return { nombre, correo: contacto, telefono, paquete: 'esencial' }
}

/** El perfil con el que arranca alguien que todavía no tiene uno guardado. */
export function perfilDeArranque(almacen: Almacen | null): Perfil {
  const actual = leer<Perfil | null>(almacen, CLAVE_PERFIL, null, esPerfil)
  if (actual) return actual
  const v3 = leer<PerfilCompatible | null>(almacen, CLAVE_PERFIL_V3, null, esPerfilCompatible)
  if (v3) {
    const { edicionTemporada, ...marca } = v3
    return { ...marca, paquete: edicionTemporada === true ? 'temporada' : 'esencial' }
  }
  const v2 = leer<PerfilCompatible | null>(almacen, CLAVE_PERFIL_V2, null, esPerfilCompatible)
  if (v2) {
    const { edicionTemporada: _anterior, ...marca } = v2
    return { ...marca, paquete: 'esencial' }
  }

  const anterior = leer<Identidad | null>(almacen, CLAVE_PERFIL_ANTERIOR, null, esIdentidad)
  if (anterior) {
    const { nombre, correo, telefono } = anterior
    return { nombre, correo, telefono, paquete: 'esencial' }
  }

  const viejo = leer<unknown>(almacen, 'herramientas:cotizador:v1', null)
  return perfilDelCotizadorViejo(viejo) ?? perfilVacio()
}

export function guardarPerfil(almacen: Almacen | null, perfil: Perfil) {
  if (guardar(almacen, CLAVE_PERFIL, perfil)) return { perfil, aviso: '' }
  if (perfil.logo) {
    const { logo: _logo, ...sinLogo } = perfil
    if (guardar(almacen, CLAVE_PERFIL, sinLogo)) {
      return {
        perfil: sinLogo,
        aviso: 'No hay espacio para guardar el logo. Los demás datos de tu marca sí se guardaron.',
      }
    }
  }
  return {
    perfil,
    aviso:
      'El navegador no pudo guardar tu marca. Revisa si tiene espacio y permite guardar datos.',
  }
}
