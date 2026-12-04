const LADO_MAXIMO = 480
const LIMITE_LOGO = 200 * 1024
const PREFIJO_PNG = 'data:image/png;base64,'
const FIRMA_PNG = [137, 80, 78, 71, 13, 10, 26, 10]

export async function prepararLogoDeArchivo(logo: string): Promise<string> {
  if (logo.length > LIMITE_LOGO) throw new Error('El logo de la marca supera los 200 KB.')
  const [, tipo, base64] =
    /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(logo) ?? []
  if (!tipo || !base64 || base64.length % 4 !== 0) {
    throw new Error('El logo del archivo debe ser una imagen PNG, JPEG o WebP.')
  }
  const datos = Uint8Array.from(atob(base64), (caracter) => caracter.charCodeAt(0))
  return prepararLogo(new File([datos], 'logo', { type: tipo }))
}

/** El canvas guarda siempre un PNG. Se comprueban su estructura y su tamaño al leerlo. */
export function esLogoGuardado(logo: unknown): logo is string {
  if (typeof logo !== 'string' || logo.length > LIMITE_LOGO || !logo.startsWith(PREFIJO_PNG))
    return false

  const base64 = logo.slice(PREFIJO_PNG.length)
  if (base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return false

  const datos = Uint8Array.from(atob(base64), (caracter) => caracter.charCodeAt(0))
  if (datos.length < 45 || !FIRMA_PNG.every((byte, i) => datos[i] === byte)) return false
  const png = new DataView(datos.buffer)
  if (png.getUint32(8) !== 13 || png.getUint32(12) !== 0x49484452) return false // IHDR
  const ancho = png.getUint32(16)
  const alto = png.getUint32(20)
  if (ancho < 1 || alto < 1 || ancho > LADO_MAXIMO || alto > LADO_MAXIMO) return false

  let tienePixeles = false
  for (let inicio = 33; inicio + 12 <= datos.length; ) {
    const largo = png.getUint32(inicio)
    const tipo = png.getUint32(inicio + 4)
    const fin = inicio + largo + 12
    if (fin > datos.length) return false
    if (tipo === 0x49444154 && largo > 0) tienePixeles = true // IDAT
    if (tipo === 0x49454e44) return tienePixeles && largo === 0 && fin === datos.length // IEND
    inicio = fin
  }
  return false
}

async function formatoPermitido(archivo: File): Promise<boolean> {
  const firma = new Uint8Array(await archivo.slice(0, 12).arrayBuffer())
  switch (archivo.type) {
    case 'image/png':
      return FIRMA_PNG.every((byte, i) => firma[i] === byte)
    case 'image/jpeg':
      return firma[0] === 0xff && firma[1] === 0xd8 && firma[2] === 0xff
    case 'image/webp':
      return (
        String.fromCharCode(...firma.slice(0, 4)) === 'RIFF' &&
        String.fromCharCode(...firma.slice(8, 12)) === 'WEBP'
      )
    default:
      return false
  }
}

export async function prepararLogo(archivo: File): Promise<string> {
  if (!(await formatoPermitido(archivo))) throw new Error('Elige una imagen PNG, JPEG o WebP.')

  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error('No pudimos abrir esa imagen. Prueba con otro archivo.')
  })
  try {
    const lienzo = document.createElement('canvas')
    const contexto = lienzo.getContext('2d')
    if (!contexto) throw new Error('Este navegador no pudo preparar el logo.')

    let escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
    while (true) {
      lienzo.width = Math.max(1, Math.round(imagen.width * escala))
      lienzo.height = Math.max(1, Math.round(imagen.height * escala))
      contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
      const logo = lienzo.toDataURL('image/png')
      if (logo.startsWith(PREFIJO_PNG) && logo.length <= LIMITE_LOGO) return logo
      if (lienzo.width === 1 && lienzo.height === 1)
        throw new Error('No pudimos preparar el logo para guardarlo.')
      escala *= 0.75
    }
  } finally {
    imagen.close()
  }
}
