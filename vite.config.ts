import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import vercel from './vercel.json' with { type: 'json' }

export default defineConfig({
  plugins: [react()],
  // La vista previa manda las mismas cabeceras que el sitio publicado: así las pruebas de punta
  // a punta corren con ellas y se nota si una herramienta pide algo que no está permitido.
  preview: {
    headers: Object.fromEntries(
      vercel.headers.flatMap((regla) => regla.headers.map(({ key, value }) => [key, value])),
    ),
  },
  test: {
    // Las pruebas son de lógica pura, así que no necesitan simular un navegador.
    environment: 'node',
    include: ['apps/**/*.test.ts', 'shared/**/*.test.ts', 'src/**/*.test.ts'],
  },
})
