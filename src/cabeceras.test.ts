import { describe, expect, it } from 'vitest'
import pagina from '../index.html?raw'
import vercel from '../vercel.json'

const lista = 'headers' in vercel ? vercel.headers : []
const cabeceras = new Map(lista.flatMap((regla) => regla.headers).map((c) => [c.key, c.value]))
const politica = cabeceras.get('Content-Security-Policy') ?? ''

/** Los permisos de una directiva: `connect-src 'self' https://…` da `["'self'", 'https://…']`. */
function permisos(directiva: string): string[] {
  const parte = politica.split(';').find((p) => p.trim().split(' ')[0] === directiva)
  return parte ? parte.trim().split(' ').slice(1) : []
}

async function huella(texto: string): Promise<string> {
  const bytes = new TextEncoder().encode(texto.replaceAll('\r\n', '\n'))
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return `'sha256-${btoa(String.fromCharCode(...resumen))}'`
}

describe('las cabeceras del sitio publicado', () => {
  it('van en todas las direcciones', () => {
    expect(lista[0]?.source).toBe('/(.*)')
    expect(cabeceras.get('X-Content-Type-Options')).toBe('nosniff')
    expect(cabeceras.get('X-Frame-Options')).toBe('DENY')
    expect(cabeceras.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(cabeceras.get('Cross-Origin-Opener-Policy')).toBe('same-origin')
  })

  it('la cámara es solo para este sitio y lo demás queda apagado', () => {
    const permitido = cabeceras.get('Permissions-Policy') ?? ''
    expect(permitido).toContain('camera=(self)')
    for (const apagado of ['microphone=()', 'geolocation=()', 'payment=()', 'usb=()']) {
      expect(permitido).toContain(apagado)
    }
  })

  it('nada corre ni se conecta si no está en la lista', () => {
    expect(permisos('default-src')).toEqual(["'none'"])
    expect(permisos('frame-ancestors')).toEqual(["'none'"])
    expect(politica).not.toContain("'unsafe-inline'")
    expect(politica).not.toContain("'unsafe-eval'")
    // El modelo de postura y de gestos sale de aquí. Las mediciones de uso que esa pieza le
    // manda a Google van a otra dirección, y por eso no salen.
    expect(permisos('connect-src')).toEqual(["'self'", 'https://storage.googleapis.com'])
  })

  it('el único guion escrito en la página es el del tema, con su huella', async () => {
    const guiones = [...pagina.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((g) => g[1] ?? '')
    expect(guiones).toHaveLength(1)
    expect(permisos('script-src')).toEqual([
      "'self'",
      "'wasm-unsafe-eval'",
      await huella(guiones[0] ?? ''),
    ])
  })
})
