import type { CSSProperties } from 'react'
import type { Perfil } from './perfil'
import './documento.css'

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
  const temporada = admiteTemporada && perfil?.paquete === 'temporada'
  const color: CSSProperties & { '--doc-color'?: string } = {
    '--doc-color': perfil?.colorDocumento,
  }
  return (
    <header
      className={[
        'doc-encabezado',
        perfil && 'doc-encabezado-marca',
        temporada && 'doc-encabezado-temporada',
      ]
        .filter(Boolean)
        .join(' ')}
      style={perfil ? color : undefined}
    >
      <div>
        {perfil?.logo && <img className="doc-logo" src={perfil.logo} alt="Logo" />}
        <p className="doc-marca">{marca}</p>
        {perfil?.nit && <p className="doc-suave">NIT {perfil.nit}</p>}
        {perfil?.sitio && <p className="doc-suave">{perfil.sitio}</p>}
        {detalle && <p className="doc-suave">{detalle}</p>}
      </div>
      <div className="doc-derecha">
        <p className="doc-tipo">{tipo}</p>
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

export function CreditoDocumento({ perfil }: { perfil: Perfil }) {
  return perfil.mostrarCredito === false ? null : (
    <footer className="doc-credito">Hecho con H&J Open</footer>
  )
}
