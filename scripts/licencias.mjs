/**
 * Escribe public/licencias.txt: las licencias de lo que hicieron otros y se publica con el sitio.
 *
 * Se corre a mano cuando entra una dependencia nueva: `node scripts/licencias.mjs`.
 * src/politicas.test.ts falla si falta alguna.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const raiz = new URL('..', import.meta.url)
const leer = (ruta) => readFileSync(new URL(ruta, raiz), 'utf8')
const { packages } = JSON.parse(leer('package-lock.json'))

const publicadas = Object.entries(packages).filter(
  ([ruta, paquete]) => ruta && !paquete.dev && !paquete.optional && !ruta.includes('/@types/'),
)

const textos = publicadas.map(([ruta, paquete]) => {
  const nombre = ruta.replace('node_modules/', '')
  const archivo = readdirSync(new URL(`${ruta}/`, raiz)).find((a) => /^licen[cs]e/i.test(a))
  // MediaPipe no trae el texto en su paquete: se usa el de la misma licencia que trae TypeScript.
  const respaldo = paquete.license === 'Apache-2.0' ? 'node_modules/typescript/LICENSE' : undefined
  const origen = archivo ? `${ruta}/${archivo}` : respaldo
  if (!origen) return `${nombre}\nLicencia ${paquete.license}`
  return `${nombre}\nLicencia ${paquete.license}\n\n${leer(origen).trim()}`
})

const entrada =
  'H&J Open usa estas piezas de otros autores. Cada una conserva su propia licencia.\nEl resto del sitio es de Juan José Vásquez, con todos los derechos reservados.'
const separador = `\n\n${'-'.repeat(80)}\n\n`
writeFileSync(
  new URL('public/licencias.txt', raiz),
  `${[entrada, ...textos].join(separador).replaceAll('\r\n', '\n')}\n`,
)
console.log(`${textos.length} piezas en public/licencias.txt`)
