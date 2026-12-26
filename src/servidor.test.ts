import { resolveConfig } from 'vite'
import { describe, expect, it } from 'vitest'
import paquete from '../package.json'

/** Lo que Vite entiende como "solo este equipo". Sin `host` usa localhost. */
const SOLO_ESTE_EQUIPO = [undefined, false, 'localhost', '127.0.0.1', '::1']

describe('el servidor de desarrollo', () => {
  it('escucha solo en este equipo si nadie pide otra cosa', async () => {
    const { server, preview } = await resolveConfig({}, 'serve')
    expect(SOLO_ESTE_EQUIPO).toContain(server.host)
    expect(SOLO_ESTE_EQUIPO).toContain(preview.host)
    expect(paquete.scripts.dev).toBe('vite')
    expect(paquete.scripts.preview).toBe('vite preview')
  })

  it('se abre a la red solo con el comando del celular', () => {
    expect(paquete.scripts).toHaveProperty('dev:celular', 'vite --host')
  })
})
