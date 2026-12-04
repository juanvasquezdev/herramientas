import { type Almacen, guardar, leer } from './almacen'
import { esLogoGuardado } from './logo'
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

export interface Perfil extends Identidad {
  logo?: string
  nit?: string
  sitio?: string
  colorDocumento?: string
  mostrarCredito?: boolean
}

export const CLAVE_PERFIL = 'herramientas:perfil:v2'
const CLAVE_PERFIL_ANTERIOR = 'herramientas:perfil:v1'

export function perfilVacio(): Perfil {
  return { nombre: '', correo: '', telefono: '' }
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

export function esPerfil(dato: unknown): dato is Perfil {
  return (
    esObjeto(dato) &&
    esIdentidad(dato) &&
    (dato.nit === undefined || typeof dato.nit === 'string') &&
    (dato.sitio === undefined || typeof dato.sitio === 'string') &&
    (dato.logo === undefined || esLogoGuardado(dato.logo)) &&
    (dato.colorDocumento === undefined || esColorDocumento(dato.colorDocumento)) &&
    (dato.mostrarCredito === undefined || typeof dato.mostrarCredito === 'boolean')
  )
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
  return { nombre, correo: contacto, telefono }
}

/** El perfil con el que arranca alguien que todavía no tiene uno guardado. */
export function perfilDeArranque(almacen: Almacen | null): Perfil {
  const actual = leer<Perfil | null>(almacen, CLAVE_PERFIL, null, esPerfil)
  if (actual) return actual

  const anterior = leer<Identidad | null>(almacen, CLAVE_PERFIL_ANTERIOR, null, esIdentidad)
  if (anterior) {
    const { nombre, correo, telefono } = anterior
    return { nombre, correo, telefono }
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
