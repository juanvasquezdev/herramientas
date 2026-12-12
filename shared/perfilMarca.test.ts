import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Almacen } from './almacen'
import { crearRespaldo } from './archivoDeRespaldo'
import { CLAVE_PERFIL, esPerfil, leerArchivoMarca, perfilDeArranque, perfilVacio } from './perfil'

const empresa = {
  ...perfilVacio(),
  nombre: 'Taller Zafranova',
  correo: 'hola@example.invalid',
  telefono: '555 0101',
}
const png =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY2cAAAAASUVORK5CYII='

function almacenCon(datos: Record<string, unknown>): Almacen {
  return {
    getItem: (clave) => (Object.hasOwn(datos, clave) ? JSON.stringify(datos[clave]) : null),
    setItem: () => {},
  }
}

describe('perfil v4', () => {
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
      'herramientas:perfil:v4': marca,
      'herramientas:perfil:v1': perfilVacio(),
    })
    expect(CLAVE_PERFIL).toBe('herramientas:perfil:v4')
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

describe('paquetes de personalización', () => {
  const identidad = { nombre: empresa.nombre, correo: empresa.correo, telefono: empresa.telefono }

  it('empieza en Esencial y rechaza paquetes desconocidos', () => {
    expect(perfilVacio()).toHaveProperty('paquete', 'esencial')
    expect(esPerfil({ ...empresa, paquete: 'otro' })).toBe(false)
  })

  it.each([
    [true, 'temporada'],
    [false, 'esencial'],
    [undefined, 'esencial'],
  ])('migra el sello v3 (%s) a %s conservando la marca', (edicionTemporada, paquete) => {
    const marca = { ...identidad, logo: png, colorDocumento: '#235', mostrarCredito: false }
    const almacen = almacenCon({ 'herramientas:perfil:v3': { ...marca, edicionTemporada } })
    expect(perfilDeArranque(almacen)).toEqual({ ...marca, paquete })
  })

  it('migra el perfil v2 con sus datos y su logo al paquete Esencial', () => {
    const anterior = { ...identidad, logo: png, colorDocumento: '#235', mostrarCredito: false }
    const almacen = almacenCon({ 'herramientas:perfil:v2': anterior })
    expect(perfilDeArranque(almacen)).toEqual({ ...anterior, paquete: 'esencial' })
  })

  it('migra el perfil v1 al paquete Esencial', () => {
    expect(perfilDeArranque(almacenCon({ 'herramientas:perfil:v1': identidad }))).toEqual({
      ...identidad,
      paquete: 'esencial',
    })
  })

  it('conserva Navidad cuando se carga un archivo nuevo', async () => {
    const datos = { ...identidad, paquete: 'navidad' }
    const archivo = new File([crearRespaldo('perfil', datos)], 'marca-ejemplo.json')
    expect(await leerArchivoMarca(archivo)).toMatchObject({ ok: true, perfil: datos })
  })

  it('carga un archivo viejo con el sello activado como Temporada', async () => {
    const datos = { ...identidad, edicionTemporada: true }
    const archivo = new File([crearRespaldo('perfil', datos)], 'marca-temporada.json')
    expect(await leerArchivoMarca(archivo)).toMatchObject({
      ok: true,
      perfil: { ...identidad, paquete: 'temporada' },
      aviso: '',
    })
  })

  it('carga un archivo anterior al sello como Esencial', async () => {
    const archivo = new File([crearRespaldo('perfil', identidad)], 'marca-anterior.json')
    expect(await leerArchivoMarca(archivo)).toMatchObject({ ok: true, perfil: empresa })
  })

  it('carga un paquete desconocido como Esencial y conserva el aviso de contraste', async () => {
    const datos = { ...identidad, paquete: 'otro', colorDocumento: '#fff' }
    const archivo = new File([crearRespaldo('perfil', datos)], 'marca-futura.json')
    const resultado = await leerArchivoMarca(archivo)
    expect(resultado).toMatchObject({
      ok: true,
      perfil: { ...identidad, paquete: 'esencial' },
      aviso: expect.stringContaining('Esencial'),
    })
    expect(resultado).toHaveProperty('aviso', expect.stringContaining('contraste'))
  })
})

describe('archivo de marca', () => {
  const archivo = (datos: unknown, herramienta = 'perfil') =>
    new File([crearRespaldo(herramienta, datos)], 'marca-ejemplo.json', {
      type: 'application/json',
    })

  afterEach(() => vi.unstubAllGlobals())

  it('recupera un perfil completo y vuelve a dibujar su logo', async () => {
    const marca = {
      ...empresa,
      nit: '00.482-Q',
      sitio: 'zafranova.example',
      colorDocumento: '#235',
      logo: png,
      mostrarCredito: false,
    }
    const cerrar = vi.fn()
    const decodificar = vi.fn().mockResolvedValue({ width: 1, height: 1, close: cerrar })
    const dibujar = vi.fn()
    vi.stubGlobal('createImageBitmap', decodificar)
    vi.stubGlobal('document', {
      createElement: () => ({
        getContext: () => ({ drawImage: dibujar }),
        toDataURL: () => png,
      }),
    })
    expect(await leerArchivoMarca(archivo(marca))).toEqual({
      ok: true,
      perfil: marca,
      aviso: '',
    })
    expect(decodificar).toHaveBeenCalledWith(expect.objectContaining({ type: 'image/png' }))
    expect(dibujar).toHaveBeenCalledOnce()
    expect(cerrar).toHaveBeenCalledOnce()
  })

  it('rechaza una copia de otro tipo y un JSON dañado', async () => {
    expect(await leerArchivoMarca(archivo(empresa, 'cotizador'))).toMatchObject({
      ok: false,
      motivo: expect.stringContaining('otra herramienta'),
    })
    expect(await leerArchivoMarca(new File(['{ roto'], 'marca-rota.json'))).toMatchObject({
      ok: false,
    })
  })

  it('rechaza más de 1 MB antes de llamar a text()', async () => {
    const text = vi.fn().mockResolvedValue(crearRespaldo('perfil', empresa))
    expect(await leerArchivoMarca({ size: 1024 * 1024 + 1, text })).toMatchObject({
      ok: false,
      motivo: expect.stringContaining('1 MB'),
    })
    expect(text).not.toHaveBeenCalled()
  })

  it.each([
    ['SVG con script', `data:image/svg+xml;base64,${btoa('<svg><script>void 0</script></svg>')}`],
    ['texto como imagen', `data:image/png;base64,${btoa('Esto es texto')}`],
    ['PNG con encabezado válido que el navegador no puede abrir', png],
    ['logo mayor a 200 KB', `data:image/png;base64,${'AAAA'.repeat(52_000)}`],
  ])('rechaza %s', async (_caso, logo) => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('Imagen dañada')))
    expect(await leerArchivoMarca(archivo({ ...empresa, logo }))).toMatchObject({
      ok: false,
      motivo: expect.stringMatching(/imagen|200 KB/),
    })
  })

  it('cambia un color sin contraste por negro y acorta los textos importados', async () => {
    const resultado = await leerArchivoMarca(
      archivo({ ...empresa, nombre: 'A'.repeat(500), colorDocumento: '#fff' }),
    )
    expect(resultado).toMatchObject({
      ok: true,
      aviso: expect.stringContaining('negro'),
      perfil: { nombre: 'A'.repeat(120), colorDocumento: undefined },
    })
  })
})
