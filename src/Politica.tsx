import { Link } from 'react-router'
import { unir } from '../shared/ui'
import { CORREO_DATOS, type Politica as Datos, politicas, VIGENCIA } from './politicas'
import estilos from './sitio.module.css'

/** La privacidad o los términos: el mismo papel con distinto texto. */
export function Politica({ politica }: { politica: Datos }) {
  const { titulo, entrada, partes } = politica
  return (
    <article className={unir(estilos.inicio, estilos.politica)}>
      <h1 className={estilos.titular}>{titulo}</h1>
      <p className={estilos.politicaEntrada}>{entrada}</p>
      <p className={estilos.vigencia}>{VIGENCIA}</p>
      {partes.map((parte) => (
        <section key={parte.titulo}>
          <h2>{parte.titulo}</h2>
          {parte.parrafos?.map((parrafo) => (
            <p key={parrafo}>{parrafo}</p>
          ))}
          {parte.puntos && (
            <ul>
              {parte.puntos.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          )}
          {parte.correo && (
            <p>
              Correo para todo lo de tus datos:{' '}
              <a href={`mailto:${CORREO_DATOS}`}>{CORREO_DATOS}</a>
            </p>
          )}
          {parte.licencias && (
            <p>
              <a href="/licencias.txt">Licencias de terceros</a>
            </p>
          )}
        </section>
      ))}
      <EnlacesLegales />
    </article>
  )
}

/** Los dos enlaces que van al final de todas las pantallas. */
export function EnlacesLegales({ className }: { className?: string }) {
  return (
    <nav className={unir(estilos.legales, 'no-impresion', className)} aria-label="Políticas">
      {politicas.map(({ ruta, corto }) => (
        <Link key={ruta} to={`/${ruta}`}>
          {corto}
        </Link>
      ))}
    </nav>
  )
}
