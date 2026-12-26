import type { CSSProperties } from 'react'
import type { Perfil } from './perfil'
import { usePaqueteVigente } from './vigencia'
import './documento.css'

export const COLORES_NAVIDAD = {
  rojo: '#A61B29',
  pino: '#1E6B45',
  champan: '#8C6B2E',
} as const

const tintaNavidad = {
  '--doc-navidad-rojo': COLORES_NAVIDAD.rojo,
  '--doc-navidad-pino': COLORES_NAVIDAD.pino,
  '--doc-navidad-champan': COLORES_NAVIDAD.champan,
}

function CopoNavidad() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
    >
      <path d="M6 0v12M.8 3l10.4 6M.8 9l10.4-6M4.6 1.5 6 3l1.4-1.5M4.6 10.5 6 9l1.4 1.5" />
    </svg>
  )
}

function AdornosNavidad() {
  return (
    <div className="doc-navidad-adornos" aria-hidden="true">
      <CopoNavidad />
      <svg
        aria-hidden="true"
        width="204"
        height="10"
        viewBox="0 0 204 10"
        fill="none"
        strokeLinecap="round"
      >
        <path
          className="doc-navidad-ramas"
          d="M2 1c30 8 66 6 100 1 34 5 70 7 100-1M16 4l-4-3m8 4 4-4m8 5-4-5m9 5 4-5m8 5-2-5m7 5 6-5m8 4-2-4m8 4 6-4m7 3 5-3m24 3-5-3m16 4-6-4m12 5 2-5m12 5-6-5m12 5 2-5m10 5-4-5m9 5 4-5m8 4-4-4m8 3 4-3"
        />
        <circle className="doc-navidad-esfera" cx="39" cy="7.5" r="2" />
        <circle className="doc-navidad-esfera" cx="83" cy="6" r="2" />
        <circle className="doc-navidad-esfera" cx="121" cy="6" r="2" />
        <circle className="doc-navidad-esfera" cx="165" cy="7.5" r="2" />
      </svg>
      <CopoNavidad />
    </div>
  )
}

interface Props {
  /** Quién emite el documento: la empresa o el atleta. Va grande a la izquierda. */
  marca: string
  /** Una línea bajo la marca: correo y teléfono, o disciplina y entrenador. */
  detalle?: string
  /** COTIZACIÓN, PROPUESTA DE SERVICIOS, REPORTE... */
  tipo: string
  /** Renglones bajo el tipo: número, fecha, validez. Los vacíos se omiten. */
  renglones: Array<string | false | undefined>
  perfil?: Perfil
  admiteTemporada?: boolean
}

/** El encabezado que comparten todos los documentos que se imprimen. */
export function Membrete({ marca, detalle, tipo, renglones, perfil, admiteTemporada }: Props) {
  const { paquete } = usePaqueteVigente(perfil?.paquete)
  const temporada = admiteTemporada && paquete === 'temporada'
  const navidad = admiteTemporada && paquete === 'navidad'
  const color: CSSProperties & { '--doc-color'?: string } = {
    '--doc-color': perfil?.colorDocumento,
    ...(navidad && tintaNavidad),
  }
  return (
    <header
      className={[
        'doc-encabezado',
        perfil && 'doc-encabezado-marca',
        temporada && 'doc-encabezado-temporada',
        navidad && 'doc-encabezado-navidad',
      ]
        .filter(Boolean)
        .join(' ')}
      style={perfil ? color : undefined}
    >
      {navidad && <AdornosNavidad />}
      <div>
        {perfil?.logo && <img className="doc-logo" src={perfil.logo} alt="Logo" />}
        <p className="doc-marca">{marca}</p>
        {perfil?.nit && <p className="doc-suave">NIT {perfil.nit}</p>}
        {perfil?.sitio && <p className="doc-suave">{perfil.sitio}</p>}
        {detalle && <p className="doc-suave">{detalle}</p>}
      </div>
      <div className="doc-derecha">
        <p className="doc-tipo">
          {tipo}
          {navidad && <span className="doc-navidad-edicion">Edición Navidad</span>}
        </p>
        {temporada && (
          <p className="doc-temporada">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 1.5l1.7 8.8L21 12l-7.3 1.7-1.7 8.8-1.7-8.8L3 12l7.3-1.7L12 1.5ZM7 6.5l1.6 1.6m6.8 0L17 6.5m0 11-1.6-1.6m-6.8 0L7 17.5" />
            </svg>
            Edición Temporada
          </p>
        )}
        {renglones.filter(Boolean).map((renglon) => (
          <p key={String(renglon)} className="doc-suave">
            {renglon}
          </p>
        ))}
      </div>
    </header>
  )
}

interface PropsDeMarca extends Pick<Props, 'tipo' | 'renglones' | 'admiteTemporada'> {
  perfil: Perfil
}

export function MembreteDeMarca({ perfil, tipo, renglones, admiteTemporada }: PropsDeMarca) {
  return (
    <Membrete
      marca={perfil.nombre || 'Tu empresa'}
      detalle={[perfil.correo, perfil.telefono].filter(Boolean).join(' · ')}
      perfil={perfil}
      tipo={tipo}
      renglones={renglones}
      admiteTemporada={admiteTemporada}
    />
  )
}

export function CreditoDocumento({
  perfil,
  admiteTemporada,
}: Pick<PropsDeMarca, 'perfil' | 'admiteTemporada'>) {
  const { paquete } = usePaqueteVigente(perfil.paquete)
  const credito = perfil.mostrarCredito !== false
  const navidad = admiteTemporada && paquete === 'navidad'
  if (!credito && !navidad) return null

  return (
    <footer className={credito ? 'doc-credito' : 'doc-pie-sin-credito'}>
      {navidad && (
        <div className="doc-navidad-pie" aria-hidden="true">
          <svg
            aria-hidden="true"
            width="8"
            height="8"
            viewBox="0 0 12 12"
            fill="none"
            stroke={COLORES_NAVIDAD.champan}
          >
            <path d="M6 .8 7 5l4.2 1L7 7l-1 4.2L5 7 .8 6 5 5Z" />
          </svg>
        </div>
      )}
      {credito && 'Hecho con H&J Open'}
    </footer>
  )
}
