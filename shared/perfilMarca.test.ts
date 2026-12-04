import { describe, expect, it } from 'vitest'
import type { Almacen } from './almacen'
import { CLAVE_PERFIL, esPerfil, perfilDeArranque, perfilVacio } from './perfil'

const empresa = { nombre: 'Taller Zafranova', correo: 'hola@example.invalid', telefono: '555 0101' }
const png =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY2cAAAAASUVORK5CYII='

function almacenCon(datos: Record<string, unknown>): Almacen {
  return {
    getItem: (clave) => (Object.hasOwn(datos, clave) ? JSON.stringify(datos[clave]) : null),
    setItem: () => {},
  }
}

describe('perfil v2', () => {
  it('lee el perfil de marca guardado y lo antepone al anterior', () => {
    const marca = {
      ...empresa,
      nit: '00.482-Q',
      sitio: 'zafranova.example',
      colorDocumento: '#235',
      logo: png,
      mostrarCredito: false,
    }
    const almacen = almacenCon({
      'herramientas:perfil:v2': marca,
      'herramientas:perfil:v1': perfilVacio(),
    })
    expect(CLAVE_PERFIL).toBe('herramientas:perfil:v2')
    expect(esPerfil(marca)).toBe(true)
    expect(perfilDeArranque(almacen)).toEqual(marca)
  })

  it('rescata la v1 antes que la empresa del cotizador viejo', () => {
    const almacen = almacenCon({
      'herramientas:perfil:v1': empresa,
      'herramientas:cotizador:v1': { empresa: { nombre: 'Otra', contacto: '', telefono: '' } },
    })
    expect(perfilDeArranque(almacen)).toEqual(empresa)
  })

  it('rescata también la empresa del cotizador viejo', () => {
    const almacen = almacenCon({
      'herramientas:cotizador:v1': {
        empresa: { nombre: empresa.nombre, contacto: empresa.correo, telefono: empresa.telefono },
      },
    })
    expect(perfilDeArranque(almacen)).toEqual(empresa)
    expect(perfilDeArranque(almacenCon({}))).toEqual(perfilVacio())
  })

  it('rechaza los campos opcionales de tipo incorrecto', () => {
    expect(esPerfil({ ...empresa, nit: 123 })).toBe(false)
    expect(esPerfil({ ...empresa, sitio: {} })).toBe(false)
    expect(esPerfil({ ...empresa, mostrarCredito: 'no' })).toBe(false)
  })

  it('rechaza texto, SVG y una imagen falsa con prefijo PNG', () => {
    const svg = 'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4='
    for (const logo of [
      'texto',
      `data:image/svg+xml;base64,${svg}`,
      `data:image/png;base64,${svg}`,
    ]) {
      expect(esPerfil({ ...empresa, logo }), logo).toBe(false)
    }
  })

  it('rechaza logos de más de 200 KiB en el almacenamiento', () => {
    const logo = png.replace('=', 'AAAA'.repeat(52_000))
    expect(esPerfil({ ...empresa, logo })).toBe(false)
  })

  it('acepta solo hexadecimales con contraste AA sobre blanco', () => {
    expect(esPerfil({ ...empresa, colorDocumento: '#767676' })).toBe(true)
    expect(esPerfil({ ...empresa, colorDocumento: '#777777' })).toBe(false)
    expect(esPerfil({ ...empresa, colorDocumento: '#fff' })).toBe(false)
    expect(esPerfil({ ...empresa, colorDocumento: 'red' })).toBe(false)
  })
})
